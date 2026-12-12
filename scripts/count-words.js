#!/usr/bin/env node
/**
 * Counts the prose words in the app's text per file and locale, and lists the
 * entries that exceed the word budgets of AGENTS.md ("Writing Rules"). Budgets
 * only warn: the exit code is 0 either way.
 *
 * File counts are string literals of four words or more in
 * voynich-svelte/src, so they are approximate. Strings outside an `en` or `de`
 * property count as "other" (mostly German source text).
 *
 * Usage (repository root):
 *   node scripts/count-words.js          # 20 largest files and entries over budget
 *   node scripts/count-words.js --all    # every file
 */

import { readdirSync, readFileSync } from 'fs';
import { createRequire } from 'module';
import { dirname, join, relative, resolve } from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = resolve(ROOT, 'voynich-svelte/src');
const SECTIONS = resolve(SRC, 'lib/components/sections');
const acorn = createRequire(resolve(ROOT, 'voynich-svelte/package.json'))('acorn');
const ALL = process.argv.includes('--all');

/** Words per entry and locale. */
const BUDGET = {
  question: 20,
  result: 60,
  method: 50,
  openProblem: 220,
  intro: 40,
  note: 40,
  api: 40,
  changelog: 20,
};

/** Archived model and legal pages: counted, but not held to the budgets. */
const NO_BUDGET = /\/(archive|lexicon|grammar|methodology|legal)\/|\/(backtest|cut|gibberish)[.-]/;

/** @param {string} text */
const words = (text) => String(text ?? '').replace(/<[^>]+>/g, ' ').split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

/** @param {string} dir @returns {string[]} */
const jsFiles = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
  const path = join(dir, entry.name);
  if (entry.isDirectory()) return jsFiles(path);
  return entry.name.endsWith('.js') ? [path] : [];
});

/** @type {{ file: string, en: number, de: number, other: number }[]} */
const files = [];
/** @type {{ where: string, kind: keyof typeof BUDGET, n: number }[]} */
const over = [];

/** @param {string} where @param {keyof typeof BUDGET} kind @param {number} n */
const check = (where, kind, n) => { if (n > BUDGET[kind]) over.push({ where, kind, n }); };

for (const path of jsFiles(SRC)) {
  const file = relative(SRC, path);
  const ast = acorn.parse(readFileSync(path, 'utf8'), { ecmaVersion: 'latest', sourceType: 'module' });
  const count = { file, en: 0, de: 0, other: 0 };
  const budgeted = !NO_BUDGET.test(path);

  /** @param {any} node @param {'en'|'de'|'other'} locale @param {string} key nearest property name */
  const walk = (node, locale, key) => {
    if (node.type === 'Property') {
      const name = String(node.key.name ?? node.key.value);
      walk(node.value, name === 'en' || name === 'de' ? name : locale, name === 'en' || name === 'de' ? key : name);
      return;
    }
    let text = null;
    if (node.type === 'Literal' && typeof node.value === 'string') text = node.value;
    if (node.type === 'TemplateLiteral') text = node.quasis.map((/** @type {any} */ q) => q.value.cooked).join(' ');
    if (text !== null) {
      const n = words(text);
      if (n >= 4) count[locale] += n;
      if (budgeted) {
        const where = `${file} · ${key} (${locale})`;
        if (/^intro(Html)?$/.test(key)) check(where, 'intro', n);
        if (/^(note|noteHtml|[a-z]+Note)$/.test(key) && key !== 'methodNote') check(where, 'note', n);
        if (key === 'descHtml') check(where, 'api', n);
        if (key === 'changelog' && locale !== 'other') check(where, 'changelog', n);
      }
    }
    for (const value of Object.values(node)) {
      for (const child of Array.isArray(value) ? value : [value]) {
        if (child && typeof child.type === 'string') walk(child, locale, key);
      }
    }
  };
  walk(ast, 'other', '');
  if (count.en + count.de + count.other) files.push(count);
}

/** @param {string} path relative to the sections folder */
const load = (path) => import(pathToFileURL(resolve(SECTIONS, path)).href);

const { MODEL_COMPARISON_CONTENT } = await load('validierung/model-comparison.content.js');
for (const locale of /** @type {const} */ (['en', 'de'])) {
  for (const [id, test] of Object.entries(MODEL_COMPARISON_CONTENT[locale].tests)) {
    check(`test register · ${id} · question (${locale})`, 'question', words(test.question));
    check(`test register · ${id} · result (${locale})`, 'result', words(test.result));
    check(`test register · ${id} · method (${locale})`, 'method', words(test.method));
  }
}

const { MANUSCRIPT_PROBLEMS } = await load('validierung/open-problems.data.js');
for (const problem of MANUSCRIPT_PROBLEMS) {
  for (const locale of /** @type {const} */ (['en', 'de'])) {
    const text = locale === 'en' ? problem.en ?? problem : problem;
    // The closed method disclosure is outside the budget.
    const parts = [
      text.problem,
      ...(problem.findings ?? []).flatMap((f) => [
        f[locale],
        f.key?.value[locale],
        f.key?.label[locale],
        f.bars?.caption[locale],
        ...(f.bars?.rows ?? []).map((r) => r.label[locale]),
      ]),
      ...(problem.open ?? []).map((q) => q[locale]),
    ];
    check(`open problem · ${problem.id} (${locale})`, 'openProblem', parts.reduce((sum, t) => sum + words(t), 0));
  }
}

files.sort((a, b) => (b.en + b.de + b.other) - (a.en + a.de + a.other));
const total = files.reduce((t, f) => ({ en: t.en + f.en, de: t.de + f.de, other: t.other + f.other }), { en: 0, de: 0, other: 0 });
const row = (/** @type {(string|number)[]} */ ...cells) => cells.map((c, i) => (i ? String(c).padStart(7) : String(c).padEnd(62))).join('');

console.log(row('file', 'en', 'de', 'other'));
for (const f of ALL ? files : files.slice(0, 20)) console.log(row(f.file.replace('lib/components/sections/', ''), f.en, f.de, f.other));
console.log(row(`total (${files.length} files)`, total.en, total.de, total.other));

console.log(`\n${over.length} entries over budget`);
for (const o of over.sort((a, b) => b.n / BUDGET[b.kind] - a.n / BUDGET[a.kind])) {
  console.log(`⚠ ${o.n} > ${BUDGET[o.kind]}  ${o.where.replace('lib/components/sections/', '')}`);
}

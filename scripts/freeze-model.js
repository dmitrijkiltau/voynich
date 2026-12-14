#!/usr/bin/env node
/**
 * Freezes the Hebrew reading model as a snapshot: lexicon (as maintained plus
 * the derived stars, candidate and hapax flags), grammar rules, character
 * mapping, prefix and suffix tables and the backwards-test predictions, with a
 * SHA-256 checksum over the content. The snapshot is the fixed key any later
 * test against held-out folios or control texts must use (OP15, OP17): a
 * reading pipeline that keeps changing cannot be tested.
 *
 * The data modules rely on Vite features (#lib subpath import, import.meta.glob over the
 * folio JSONs), so they are loaded through Vite's module loader in-process: no
 * HTTP server is started and no port is opened.
 *
 * Output: workfiles/voynich_model_snapshot_<version>.json (older snapshots stay).
 *
 * Usage:
 *   node scripts/freeze-model.js          # dry-run: prints counts and checksum
 *   node scripts/freeze-model.js --write  # write the snapshot
 *   node scripts/freeze-model.js --verify # compare the current model with the newest stored snapshot
 */

import { readFileSync, writeFileSync, readdirSync } from 'fs';
import { createHash } from 'crypto';
import { resolve, dirname } from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __dir = dirname(fileURLToPath(import.meta.url));
const ROOT  = resolve(__dir, '..');
const APP   = resolve(ROOT, 'voynich-svelte');
const OUT   = resolve(ROOT, 'workfiles');
const WRITE = process.argv.includes('--write');
const VERIFY = process.argv.includes('--verify');

const version = JSON.parse(readFileSync(resolve(APP, 'package.json'), 'utf8')).version;
const target  = resolve(OUT, `voynich_model_snapshot_${version}.json`);

process.chdir(APP);
const { createServer } = await import(pathToFileURL(resolve(APP, 'node_modules/vite/dist/node/index.js')).href);
const vite = await createServer({
  root: APP,
  configFile: resolve(APP, 'vite.config.js'),
  logLevel: 'error',
  appType: 'custom',
  server: { middlewareMode: true, hmr: false, watch: null },
});

/** @type {Record<string, any>} */
let model;
try {
  const lib = await vite.ssrLoadModule('/src/lib/components/sections/archive/model.js');
  const grammar = await vite.ssrLoadModule('/src/lib/components/sections/grammar/grammar.data.js');
  const lexiconData = await vite.ssrLoadModule('/src/lib/components/sections/lexicon/lexicon.data.js');
  const backtest = await vite.ssrLoadModule('/src/lib/components/sections/validierung/backtest.data.js');

  /** Stable key order so the checksum does not depend on object construction. */
  const sort = (/** @type {any} */ v) => {
    if (Array.isArray(v)) return v.map(sort);
    if (v && typeof v === 'object') return Object.fromEntries(Object.keys(v).sort().map(k => [k, sort(v[k])]));
    return v;
  };

  model = sort({
    lexicon: lib.LEXICON.map((/** @type {any} */ e) => ({
      eva: e.eva, heb: e.heb, de: e.de, morph: e.morph ?? null, layer: e.layer ?? null,
      confidenceStars: e.confidenceStars, candidate: e.candidate, hapax: e.hapax,
      readingStatus: e.readingStatus, rulesApplied: e.rulesApplied, folioCount: e.folioCount,
    })),
    aliases: lexiconData.LEXICON_ALIASES,
    rules: lib.RULES.map((/** @type {any} */ r) => ({
      id: r.id, status: r.status, confidenceStars: r.confidenceStars, corpus: r.corpus ?? null,
      focus: r.focus, syntax: r.syntax, tokens: r.tokens ?? null, notes: r.notes ?? null,
    })),
    retiredRules: lib.RETIRED_RULES,
    mapping: lib.MAPPING,
    prefixes: grammar.GRAMMAR_PREFIXES,
    suffixes: grammar.GRAMMAR_SUFFIXES,
    verbParadigm: grammar.VERB_PARADIGM,
    backtest: backtest.TESTED.map((/** @type {any} */ t) => ({ type: t.type, pred: t.pred, heb: t.heb, checks: t.checks ?? null, result: t.result ?? null })),
  });
} finally {
  await vite.close();
}

const content = JSON.stringify(model);
const sha256 = createHash('sha256').update(content).digest('hex');
const snapshot = {
  version,
  frozen: new Date().toISOString().slice(0, 10),
  sha256,
  note: 'Frozen Hebrew reading model. Any test of readings against held-out folios or control texts must cite this checksum; a changed model is a new snapshot, not a re-run.',
  counts: {
    lexicon: model.lexicon.length,
    lexiconR43: model.lexicon.filter((/** @type {any} */ e) => !e.candidate).length,
    rules: model.rules.length,
    mapping: model.mapping.length,
    prefixes: model.prefixes.length,
    suffixes: model.suffixes.length,
    backtest: model.backtest.length,
  },
  model,
};

console.log(`${WRITE ? '' : '[dry-run] '}model ${version}: ${Object.entries(snapshot.counts).map(([k, v]) => `${k} ${v}`).join(', ')}`);
console.log(`sha256 ${sha256}`);

if (VERIFY) {
  // Newest by version number (9.9.0 sorts before 9.15.0), not necessarily the current app version.
  const newest = readdirSync(OUT)
    .filter(f => /^voynich_model_snapshot_[\d.]+\.json$/.test(f))
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
    .at(-1);
  if (!newest) { console.error(`No snapshot in ${OUT}`); process.exit(1); }
  const stored = JSON.parse(readFileSync(resolve(OUT, newest), 'utf8'));
  const label = `${stored.version} (frozen ${stored.frozen})`;
  if (stored.sha256 !== sha256) {
    console.error(`Model drifted from snapshot ${label}: stored ${stored.sha256}, current ${sha256}`);
    process.exit(1);
  }
  console.log(`Matches snapshot ${label}.`);
} else if (WRITE) {
  writeFileSync(target, JSON.stringify(snapshot, null, 1) + '\n');
  console.log(`Written ${target}`);
} else {
  console.log('Run with --write to freeze, --verify to compare with the newest stored snapshot.');
}

#!/usr/bin/env node
/**
 * check-corpus.js: guards the single corpus base (spec: scripts/CORPUS.md).
 *
 *   node scripts/check-corpus.js
 *
 * Fails (exit 1) when
 *   1. workfiles/voynich_corpus.tsv or its manifest differs from a fresh build of
 *      voynich-svelte/src/lib/corpus.js (run node scripts/export-workfiles.js --write);
 *   2. an app module outside the allow list derives loci or paragraphs from the folio
 *      JSONs itself instead of reading CORPUS, or classifies loci by their letter;
 *   3. a Python script outside the allow list reads voynich_konsens.tsv or
 *      voynich_folio_meta.json instead of corpus.py;
 *   4. a frozen file changed;
 *   5. a kit copy of corpus.py or stolfi.py differs from scripts/audit_tools/.
 */
import { createHash } from 'crypto';
import { readFileSync, readdirSync, lstatSync, existsSync } from 'fs';
import { dirname, join, relative, resolve } from 'path';
import { fileURLToPath } from 'url';
import { loadCorpus } from './workfiles/load-api.js';
import { corpusRows, viewSummary, CORPUS_FILE, MANIFEST_FILE } from './workfiles/corpus.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const APP = join(ROOT, 'voynich-svelte');
const SRC = join(APP, 'src');
const WORKFILES = join(ROOT, 'workfiles');

/**
 * Files pinned by frozen, pre-registered test packages: never modified or regenerated.
 * @type {Record<string, string>}
 */
const FROZEN = {
  'workfiles/voynich_konsens.tsv': 'e6da9270d193bd46dc6c696427b66354599efb94cc08f9ba613cabb3aeb0142e',
  'workfiles/voynich_folio_meta.json': '3630e11e29c2f6b1dab045b3e713df655dd0cae027ea3ac7d278cdb139eabd61',
  'scripts/audit_tools/stolfi.py': 'fe3aae2a9d27556e42c90f245dc4bc5d799732830f652ba2260d78ca4fb4f245',
  'scripts/hypothesis_tests/word_order_paths.py': 'ebed3ec9bff70bf11f8f47a6f4902639b2a3d6aa32b2266049bbbb091072bc22',
  'scripts/hypothesis_tests/head_removal_test/head_removal.py': '0c5b1050bbb4f097dcf448aabaa6491f1fd94f49cf4eb50305072bb4577c04a9',
  'scripts/hypothesis_tests/mechanism_test/mech.py': '48aa9b85f7de22c04b6f08ff2b512a6c08cf57807a3f7e2273a78a76ffd13ca4',
};

/**
 * App modules that may derive loci from the folio JSONs. Each one either builds the base,
 * renders a single page, or belongs to the archived model.
 */
const APP_ALLOWED = new Set([
  // the base itself and the helpers it is built from
  'lib/corpus.js', 'lib/locus-classes.data.js', 'lib/eva-utils.js', 'lib/token-index.js', 'lib/folio-index.js',
  // one page at a time, for display (no corpus statistics)
  'lib/components/pages/FolioPage.svelte',
  'lib/components/sections/folios/FolioDetail.svelte',
  'lib/components/sections/folios/FolioPreview.svelte',
  'lib/components/sections/folios/FolioTextLayer.svelte',
  'lib/components/sections/folios/folio.markdown.js',
  'routes/+error.svelte',
  // archived model, not developed further
  'lib/components/sections/archive/TranslatorSection.svelte',
  'lib/components/sections/archive/translator.data.js',
  'lib/components/sections/lexicon/lexicon.meta.js',
  'lib/components/sections/validierung/backtest.runner.js',
  'lib/lexicon-lookup.js',
]);

/** Second-base patterns in app code. */
const APP_PATTERNS = [
  { re: /deriveParagraphInfo\(|boundaryFlags\(/, what: 'derives loci from the folio JSONs' },
  { re: /transcriptions\??\.paragraphs/, what: 'reads transcription loci directly' },
  { re: /\/\^\[?L|startsWith\(['"][PLT]['"]\)|LABEL_REGISTERS/, what: 'classifies loci by letter (use cls/role from CORPUS)' },
];

/** Python scripts that may read the frozen workfiles: frozen packages, pinned readers, archive. */
const PY_ALLOWED = new Set([
  'scripts/audit_tools/stolfi.py',
  'scripts/audit_tools/rule_controls.py', // archived model
  'scripts/audit_tools/hapax_name_test.py', // load_corpus() is stream A of the frozen head-removal test
  'scripts/entropy_validation/stolfi.py',
  'scripts/slot_validation/stolfi.py',
  'scripts/word_length_validation/stolfi.py',
  'scripts/hypothesis_tests/equal_size_test/common.py',
  'scripts/hypothesis_tests/equal_size_test/freeze.py',
  'scripts/hypothesis_tests/equal_size_test/run_test.py',
  'scripts/hypothesis_tests/head_removal_test/head_removal.py',
  'scripts/hypothesis_tests/image_coupling_test/freeze.py',
  'scripts/hypothesis_tests/image_coupling_test/image_features.py',
  'scripts/hypothesis_tests/language_split_test/split.py',
  'scripts/hypothesis_tests/mechanism_test/freeze.py',
  'scripts/hypothesis_tests/mechanism_test/mech.py',
  'scripts/hypothesis_tests/mechanism_test/run_test.py',
  'scripts/hypothesis_tests/page_repetition_test/run_test.py',
  'scripts/hypothesis_tests/reversible_code_test/freeze.py',
  'scripts/hypothesis_tests/reversible_code_test/run_test.py',
  'scripts/hypothesis_tests/reversible_code_test_2/freeze.py',
  'scripts/hypothesis_tests/reversible_code_test_2/run_test.py',
  'scripts/hypothesis_tests/word_order_paths.py',
]);
const PY_PATTERN = /voynich_konsens|konsens\.tsv|voynich_folio_meta\.json|load_konsens\(|konsens_path\(/;

const KITS = ['entropy_validation', 'slot_validation', 'word_length_validation'];
const KIT_FILES = ['corpus.py', 'stolfi.py'];

/** @type {string[]} */
const errors = [];
const sha = (/** @type {Buffer | string} */ b) => createHash('sha256').update(b).digest('hex');

/**
 * @param {string} dir
 * @param {(name: string) => boolean} keep
 * @returns {string[]}
 */
function walk(dir, keep) {
  /** @type {string[]} */
  const out = [];
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === 'folios' || name.startsWith('.')) continue;
    const p = join(dir, name);
    const st = lstatSync(p);
    if (st.isSymbolicLink()) continue; // e.g. hypothesis_tests/entkit links to a kit
    if (st.isDirectory()) out.push(...walk(p, keep));
    else if (keep(name)) out.push(p);
  }
  return out;
}

// 4. frozen files (before anything else: a failed build must not hide them)
for (const [rel, want] of Object.entries(FROZEN)) {
  const p = join(ROOT, rel);
  if (!existsSync(p)) errors.push(`frozen file missing: ${rel}`);
  else if (sha(readFileSync(p)) !== want) errors.push(`frozen file changed: ${rel} (restore it with git checkout)`);
}

// 2. app modules
for (const file of walk(SRC, (n) => /\.(js|svelte)$/.test(n))) {
  const rel = relative(SRC, file);
  if (APP_ALLOWED.has(rel)) continue;
  // Code only: a comment naming a helper is no second base.
  const text = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  for (const { re, what } of APP_PATTERNS) {
    if (re.test(text)) errors.push(`src/${rel} ${what}: read CORPUS or corpusView() from $lib/corpus.js`);
  }
}

// 3. Python scripts
for (const file of walk(join(ROOT, 'scripts'), (n) => n.endsWith('.py'))) {
  const rel = relative(ROOT, file);
  if (PY_ALLOWED.has(rel)) continue;
  if (PY_PATTERN.test(readFileSync(file, 'utf8'))) errors.push(`${rel} reads a frozen workfile: use corpus.py`);
}

// 5. kit copies
for (const kit of KITS) {
  for (const name of KIT_FILES) {
    const src = join(ROOT, 'scripts/audit_tools', name);
    const dst = join(ROOT, 'scripts', kit, name);
    if (!existsSync(dst) || sha(readFileSync(src)) !== sha(readFileSync(dst))) {
      errors.push(`scripts/${kit}/${name} differs from scripts/audit_tools/${name}: run python3 scripts/sync-kits.py`);
    }
  }
}

// 1. exported base against a fresh build
const { corpus, views } = await loadCorpus(APP);
const fresh = corpusRows(corpus);
const exported = readFileSync(join(WORKFILES, CORPUS_FILE), 'utf8').split('\n').filter((l) => l && !l.startsWith('#'));
if (fresh.join('\n') !== exported.join('\n')) {
  const i = fresh.findIndex((row, k) => row !== exported[k]);
  errors.push(`${CORPUS_FILE} is stale (first difference at row ${i + 1}: ${(fresh[i] ?? exported[i] ?? '').split('\t')[0]}): run node scripts/export-workfiles.js --write`);
}
const manifest = JSON.parse(readFileSync(join(WORKFILES, MANIFEST_FILE), 'utf8'));
for (const [name, want] of Object.entries(viewSummary(views))) {
  const got = manifest.views?.[name];
  if (!got || got.sha256 !== want.sha256 || got.loci !== want.loci || got.tokens !== want.tokens) {
    errors.push(`${MANIFEST_FILE}: view ${name} is stale: run node scripts/export-workfiles.js --write`);
  }
}

if (errors.length) {
  for (const e of errors) console.error(`✗ ${e}`);
  console.error(`${errors.length} problem(s) with the corpus base`);
  process.exit(1);
}
const text = viewSummary(views).text;
console.log(`corpus base OK: ${corpus.length} loci, view text ${text.loci} loci / ${text.tokens} tokens, ${Object.keys(FROZEN).length} frozen files unchanged`);

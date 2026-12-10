#!/usr/bin/env node
/**
 * Exports the transcriptions as compact collection files into workfiles/ (repository root),
 * generated from the app's own folio API handler (consensus identical to /api/folio/:id):
 *
 *   voynich_corpus.tsv            the corpus base: one line per locus with class, role,
 *                                 paragraph and consensus tokens (spec scripts/CORPUS.md)
 *   voynich_corpus.manifest.json  per-view locus and token counts and stream hashes
 *   voynich_wordfreq.json         word counts of the views 'all' and 'text'
 *   voynich_folios.json           per-folio metadata, no transcription text
 *   voynich_layers_*.tsv          all transcriber layers, split by quire group
 *
 * The handler is loaded through Vite's module loader in-process: no HTTP server is
 * started and no port is opened. The files are checked against the API response
 * (loci and layer lines per folio) before anything is written.
 *
 * voynich_konsens.tsv and voynich_folio_meta.json (export 9.16.0) are frozen: the
 * pre-registered test packages check their hashes. They are never written or removed here.
 *
 * Usage:
 *   node scripts/export-workfiles.js                  # dry-run
 *   node scripts/export-workfiles.js --write          # write workfiles/
 *   node scripts/export-workfiles.js --write --only=corpus,meta,layers
 */

import { writeFileSync, mkdirSync, readdirSync, unlinkSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { loadApiFolios } from './workfiles/load-api.js';
import { buildCorpus, CORPUS_FILE, MANIFEST_FILE, WORDFREQ_FILE } from './workfiles/corpus.js';
import { buildFolioMeta, META_FILE } from './workfiles/folio-meta.js';
import { buildLayers, LAYER_GROUPS } from './workfiles/layers.js';

const __dir = dirname(fileURLToPath(import.meta.url));
const ROOT  = resolve(__dir, '..');
const APP   = resolve(ROOT, 'voynich-svelte');
const OUT   = resolve(ROOT, 'workfiles');
const DRY   = !process.argv.includes('--write');

const ALL = ['corpus', 'meta', 'layers'];
const onlyArg = process.argv.find(a => a.startsWith('--only='));
const only = onlyArg ? onlyArg.slice('--only='.length).split(',').filter(Boolean) : ALL;
const unknown = only.filter(o => !ALL.includes(o));
if (unknown.length || !only.length) {
  console.error(`Unknown --only value(s): ${unknown.join(', ') || '(empty)'}; allowed: ${ALL.join(', ')}`);
  process.exit(1);
}

const { version, folios, unregistered, duplicates, corpus, views } = await loadApiFolios(APP);
const meta = { version, date: new Date().toISOString().slice(0, 10) };

/** @type {Map<string, string>} */
const files = new Map();
/** @type {string[]} */
const warnings = [];

// Single pass over the API data: build everything, then cross-check against the API shape.
const built  = buildCorpus(corpus, views, meta);
const layers = buildLayers(folios, meta);
/** @type {Map<string, number>} */
const corpusLoci = new Map();
for (const l of corpus) corpusLoci.set(l.folio, (corpusLoci.get(l.folio) ?? 0) + 1);

for (const { id, data } of folios) {
  if (data.lacuna) continue;
  const raw = data.transcription?.paragraphs ?? {};
  const rawLoci = Object.keys(raw).length;
  const rawLayers = Object.values(raw).reduce((n, v) => n + Object.keys(/** @type {object} */ (v)).length, 0);
  if (rawLoci && (corpusLoci.get(id) ?? 0) !== rawLoci) {
    warnings.push(`${id}: corpus has ${corpusLoci.get(id) ?? 0} loci, transcription has ${rawLoci}`);
  }
  if ((layers.layers.get(id) ?? 0) !== rawLayers) {
    warnings.push(`${id}: layers export has ${layers.layers.get(id) ?? 0} lines, transcription has ${rawLayers}`);
  }
}
for (const id of unregistered) warnings.push(`${id}: JSON exists but is in no quire (layers go to the last-resort file)`);
for (const d of duplicates) warnings.push(`${d}: unregistered duplicate, skipped`);

if (only.includes('corpus')) {
  files.set(CORPUS_FILE, built.corpus);
  files.set(MANIFEST_FILE, built.manifest);
  files.set(WORDFREQ_FILE, built.wordfreq);
}
if (only.includes('meta'))    files.set(META_FILE, buildFolioMeta(folios, meta));
if (only.includes('layers'))  for (const [f, c] of layers.files) files.set(f, c);

const lacunae = folios.filter(f => f.data.lacuna).length;
console.log(`API ${version}: ${folios.length} folios (${lacunae} lacunae), ${corpusLoci.size} in the corpus base`);
for (const [name, content] of files) {
  console.log(`${DRY ? '[dry-run] ' : ''}workfiles/${name}: ${content.split('\n').length - 1} lines, ${(Buffer.byteLength(content) / 1024).toFixed(0)} KB`);
}
for (const w of warnings) console.warn(`warning: ${w}`);

if (DRY) {
  console.log('Run with --write to apply.');
} else {
  mkdirSync(OUT, { recursive: true });
  for (const [name, content] of files) writeFileSync(resolve(OUT, name), content);
  // A full export replaces earlier output (e.g. renamed layer files); partial runs keep the rest.
  if (only.length === ALL.length) {
    const keep = new Set(files.keys());
    for (const f of readdirSync(OUT)) {
      if ((f === META_FILE || LAYER_GROUPS.some(g => g.file === f) || /^voynich_layers_.*\.tsv$/.test(f)) && !keep.has(f)) {
        unlinkSync(resolve(OUT, f));
        console.log(`remove workfiles/${f}`);
      }
    }
  }
  console.log('Done.');
}

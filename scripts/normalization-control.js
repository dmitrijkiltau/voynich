#!/usr/bin/env node
/**
 * Control run for the OP-A normalisation (edge-normalize.utils.js): how many word forms
 * does the normalisation rewrite in the manuscript, and how many in Markov-2 text with the
 * same line structure; and does the segmentation check (segmentation-grammar.js) change or
 * separate from the control, before and after.
 *
 * Control text: for every manuscript line (lines with at least two certain tokens, no label
 * or marginalia loci) the same number of words, drawn from an order-2 glyph Markov model
 * trained on the manuscript words. The control has no line-position dependence by
 * construction, so it shows what the confinement criterion finds in position-free text with
 * the manuscript's glyph statistics. All counts are plain token counts over these lines (not
 * the paragraph-deduplicated TOKEN_INDEX counts of the app's default segmentation view).
 *
 * Like export-system.js it loads the app modules through Vite's in-process module loader;
 * no server is started.
 *
 * Usage:  node scripts/normalization-control.js [--seeds 10] [--seed 42] [--json]
 */
import { resolve, dirname } from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? Number(process.argv[i + 1]) : fallback;
};
const SEEDS = arg('seeds', 10);
const SEED = arg('seed', 42);
const JSON_OUT = process.argv.includes('--json');

const APP = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'voynich-svelte');
process.chdir(APP);
const { createServer } = await import(pathToFileURL(resolve(APP, 'node_modules/vite/dist/node/index.js')).href);
const vite = await createServer({
  root: APP,
  configFile: resolve(APP, 'vite.config.js'),
  logLevel: 'error',
  appType: 'custom',
  server: { middlewareMode: true, hmr: false, watch: null },
});

const V = '/src/lib/components/sections/validierung/';
try {
  const edge = await vite.ssrLoadModule(V + 'edge-check.utils.js');
  const norm = await vite.ssrLoadModule(V + 'edge-normalize.utils.js');
  const seg = await vite.ssrLoadModule(V + 'segmentation.utils.js');
  const random = await vite.ssrLoadModule(V + 'random-text.utils.js');
  const grammar = await vite.ssrLoadModule('/src/lib/components/sections/archive/segmentation-grammar.js');

  const count = (lines) => {
    const m = new Map();
    for (const l of lines) for (const w of l) m.set(w, (m.get(w) ?? 0) + 1);
    return m;
  };
  const hapaxShare = (m) => [...m.values()].filter((n) => n === 1).length / m.size;
  const segmentation = (m) => {
    const c = seg.buildAffixCandidates(seg.trainBPE(m, 250).segmented, m);
    const r = grammar.compareToGrammar(c, { minBranchingFactor: 5, minSupport: 10 });
    return { matchRate: r.matchRate, novel: r.novelPrefixes.length + r.novelSuffixes.length };
  };
  const measure = (lines) => {
    const normalization = norm.buildEdgeNormalization(edge.edgeStatsFromLines(lines));
    const raw = count(lines);
    const after = norm.applyNormalization(raw, normalization);
    let changed = 0;
    for (const form of normalization.keys()) changed += raw.get(form);
    const tokens = [...raw.values()].reduce((a, b) => a + b, 0);
    return {
      tokens, forms: normalization.size, changedShare: changed / tokens,
      types: [raw.size, after.size], hapaxShare: [hapaxShare(raw), hapaxShare(after)],
      segmentation: [segmentation(raw), segmentation(after)],
      examples: [...normalization].slice(0, 8).map(([f, v]) => `${f}→${v.stem}`),
    };
  };

  const lines = edge.corpusLines();
  const manuscript = measure(lines);
  const model = random.trainMarkov2(Object.fromEntries([...count(lines)].map(([w, c]) => [w, { count: c }])));
  const controls = [];
  for (let k = 0; k < SEEDS; k++) {
    const rng = random.createRng(SEED + 100 * k);
    controls.push(measure(lines.map((l) => l.map(() => random.generateMarkov2Word(model, rng) || 'a'))));
  }

  const out = { params: { seeds: SEEDS, seed: SEED }, manuscript, controls };
  if (JSON_OUT) {
    console.log(JSON.stringify(out, null, 1));
  } else {
    const range = (f) => `${Math.min(...controls.map(f))} to ${Math.max(...controls.map(f))}`;
    const pct = (x) => (x * 100).toFixed(2);
    console.log(`Lines ${lines.length}, tokens ${manuscript.tokens}; control = order-2 glyph Markov, ${SEEDS} runs`);
    console.log(`rewritten forms:        manuscript ${manuscript.forms}, control ${range((c) => c.forms)}`);
    console.log(`tokens rewritten (%):   manuscript ${pct(manuscript.changedShare)}, control ${range((c) => pct(c.changedShare))}`);
    console.log(`types raw -> normalised: manuscript ${manuscript.types.join(' -> ')}`);
    console.log(`segmentation match raw/normalised: manuscript ${manuscript.segmentation.map((s) => pct(s.matchRate)).join(' / ')} %; control raw ${range((c) => pct(c.segmentation[0].matchRate))} %`);
    console.log(`examples: ${manuscript.examples.join(', ')}`);
  }
} finally {
  await vite.close();
}

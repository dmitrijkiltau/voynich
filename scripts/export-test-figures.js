#!/usr/bin/env node
/**
 * Writes the chart data of the controlled tests (validation page, "Controlled
 * tests") from the committed result files in scripts/hypothesis_tests/ to
 * voynich-svelte/src/lib/components/sections/validierung/test-figures.data.js.
 *
 * The first seven tests of the register are not listed here: their values
 * already live in model-comparison.data.js (see test-figures.utils.js).
 *
 * Usage (repository root):
 *   node scripts/export-test-figures.js          # report whether the file is out of date
 *   node scripts/export-test-figures.js --write  # write the file
 */

import { existsSync, readFileSync, writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TESTS = resolve(ROOT, 'scripts/hypothesis_tests');
const TARGET = resolve(ROOT, 'voynich-svelte/src/lib/components/sections/validierung/test-figures.data.js');
const WRITE = process.argv.includes('--write');

/** @param {string} path relative to scripts/hypothesis_tests */
const load = (path) => JSON.parse(readFileSync(resolve(TESTS, path), 'utf8'));

/** Six significant digits are far beyond every display precision. */
const num = (x) => {
  if (!Number.isFinite(x)) throw new Error(`Not a number in a result file: ${x}`);
  return Number(x.toPrecision(6));
};

/** @param {string} entity @param {number} value @param {object} [extra] */
const point = (entity, value, { lo, hi, ...rest } = {}) => ({
  entity,
  value: num(value),
  ...(lo === undefined ? {} : { lo: num(lo), hi: num(hi) }),
  ...rest,
});

/** @param {string} id @param {object[]} points @param {boolean} [emphasis] */
const row = (id, points, emphasis = false) => ({ id, ...(emphasis ? { emphasis } : {}), points });

/** @param {string} id @param {number} step @param {number} digits @param {object[]} rows @param {object} [extra] */
const figure = (id, step, digits, rows, extra = {}) => ({ id, step, digits, ...extra, rows });

const mean = (values) => values.reduce((a, b) => a + b, 0) / values.length;

/** All natural reference texts of a result as named dots of one row. */
const naturalPoints = (entries, value) =>
  Object.entries(entries)
    .filter(([key]) => key !== 'naibbe')
    .map(([key, entry]) => point('natural', value(entry), { name: key }));

function mechanismTest() {
  const r = load('mechanism_test/result.json');
  const runs = ['M1', 'M2', 'M3', 'markov2', 'naibbe_latin'];
  const entity = { markov2: 'control', naibbe_latin: 'cipher' };
  const plot = (id, key, step) => figure(id, step, 3, [
    row('voynich-b', [point('voynich', r.reference_B[key])], true),
    ...runs.map((run) => row(run, [point(entity[run] ?? 'model', mean(r.runs[run].map((x) => x[key])))])),
  ]);
  return [plot('hapax', 'hapax_share', 0.05), plot('alpha', 'zipf_alpha', 0.1)];
}

function equalSize() {
  const r = load('equal_size_test/result.json').by_size['30000'];
  const plot = (id, voynich, key, step) => figure(id, step, 3, [
    row('voynich', [point('voynich', voynich)], true),
    row('natural-all', naturalPoints(r.natural, (t) => t[key].median)),
    row('naibbe_latin', [point('cipher', r.controls.naibbe_latin[key].median)]),
    row('markov2', [point('control', r.controls.markov2[key].median)]),
  ]);
  return [plot('hapax', r.voynich.hapax_share, 'hapax_share', 0.1), plot('alpha', r.voynich.alpha, 'alpha', 0.2)];
}

function languageSplit() {
  const { strata } = load('language_split_test/result.json');
  const plot = (id, key, step) => figure(id, step, 3, ['full', 'herbal', 'A_subject', 'B_subject'].map((s) => {
    const [lo, hi] = strata[s].delta_range[key];
    return row(s, [point('voynich', strata[s].delta[key], { lo, hi })]);
  }), { marker: 0 });
  return [plot('h2', 'H2', 0.1), plot('posmi', 'posMI', 0.05)];
}

function headRemoval() {
  const r = load('head_removal_test/result.json');
  const b = r.B;
  const n = b.null_hapax;
  return [
    figure('hapax', 0.01, 3, [
      row('all-tokens', [point('voynich', b.full30.hapax)], true),
      row('without-heads', [point('model', b.flow30.hapax)]),
      row('random-removal', [point('control', n.median, { lo: n.q025, hi: n.q975 })]),
      row('natural-top', [point('natural', b.full30.hapax - b.rules.gap_to_natural_top)]),
    ]),
    figure('position', 0.1, 3, ['para_start', 'line_first', 'middle', 'line_last'].map((key) => {
      const p = r.exploratory_line_position_B[key];
      return row(key, [
        point('voynich', p.observed),
        point('shuffle', (p.shuffle_lo + p.shuffle_hi) / 2, { lo: p.shuffle_lo, hi: p.shuffle_hi }),
      ]);
    })),
  ];
}

function wordCodebook() {
  const r = load('word_codebook_test/result.json');
  const plot = (id, key, step, digits) => figure(id, step, digits, [
    row('voynich', [point('voynich', r.manuscript[key])], true),
    row('natural-all', naturalPoints(r.natural, (t) => t[key])),
    row('naibbe_latin', [point('cipher', r.naibbe[key])]),
  ]);
  return [plot('repeats', 'rep1', 0.002, 4), plot('order', 'G4', 0.25, 3)];
}

function copyMechanism() {
  const r = load('copy_mechanism_test/result.json');
  const plot = (id, key, step, digits) => figure(id, step, digits, [
    row('voynich-test', [point('voynich', r.manuscript_test_half[key])], true),
    ...['S', 'E', 'L'].map((m) => {
      const t = r.models[m].table[key];
      return row(`copy-${m}`, [point(m === 'S' ? 'control' : 'model', t.mean, { lo: t.min, hi: t.max })]);
    }),
  ]);
  return [plot('repeats', 'rep1', 0.002, 4), plot('order', 'G4', 0.05, 3)];
}

function slotDependency() {
  const r = load('slot_dependency_test/result.json');
  return [
    figure('pairs', 0.05, 3, ['l1-f2', 'l1-l2', 'f1-f2', 'f1-l2'].map((pair) =>
      row(pair, [point('voynich', r.manuscript_all[pair].excess)])), { marker: 0 }),
    figure('boundary', 0.05, 3, [
      row('voynich', [point('voynich', r.manuscript_all['l1-f2'].excess)], true),
      row('natural-all', naturalPoints(r.natural, (t) => t['l1-f2'].excess)),
      row('naibbe_latin', [point('cipher', r.natural.naibbe['l1-f2'].excess)]),
    ], { marker: 0 }),
  ];
}

function lineOrderModel() {
  const { models } = load('line_order_model_test/result.json');
  return [figure('closed', 20, 0, ['V1', 'V2', 'V3', 'V4'].map((m) => row(m, [
    point('model', 100 * models[m].closed_share.G3, { measure: 'g3' }),
    point('model', 100 * models[m].closed_share.G4, { measure: 'g4' }),
  ])), { domain: [0, 100] })];
}

function sectionReplication() {
  const split = load('section_replication_test/section_split/result.json').results;
  const hands = load('section_replication_test/replication_a_b/result.json').results;
  const share = (id, source) => row(id, [point('voynich', source.point.yq_share)]);
  return [figure('yq', 0.1, 3, [
    share('lang-a', split.A),
    share('lang-b', split.B),
    share('hand-1', hands.H1),
    share('hand-2', hands.H2),
    share('herbal-a', split.AH),
    share('herbal-b', split.BH),
    share('bio-b', split.Bbio),
  ])];
}

const SUBSETS = { A: 'lang-a', B: 'lang-b', H1: 'hand-1', H2: 'hand-2' };

function replicationIntervals() {
  const { results } = load('section_replication_test/replication_intervals/result.json');
  const plot = (id, key, step, marker) => figure(id, step, 3, Object.entries(SUBSETS).map(([k, id_]) => {
    const s = results[k].primary.summary[key];
    return row(id_, [point('voynich', s.point, { lo: s.lo, hi: s.hi })]);
  }), { marker });
  return [plot('e1', 'E1', 0.5, 0), plot('yq', 'yq_share', 0.1, 0.2)];
}

function replicationContrasts() {
  const { results } = load('section_replication_test/replication_contrasts/result.json');
  const plot = (id, line, rest, step, digits) => figure(id, step, digits, Object.entries(SUBSETS).map(([k, id_]) => {
    const s = results[k].sample_primary.summary;
    return row(id_, [[line, 'line'], [rest, 'rest']].map(([key, entity]) =>
      point(entity, s[key].point, { lo: s[key].lo, hi: s[key].hi })));
  }), { marker: 0 });
  return [plot('repeats', 'LP_r', 'RS_r', 0.002, 4), plot('order', 'LP_h', 'RS_h', 0.05, 3)];
}

function sectionGenerator() {
  const r = load('section_generator_test/result.json');
  const ids = ['M0', 'M1', 'M2', 'M3'];
  const plot = (id, key, step) => figure(id, step, 3, [
    row('voynich-test', [point('voynich', r.manuscript_test[key])], true),
    ...ids.map((m) => {
      const t = r.models[m].table[key];
      return row(`gen-${m}`, [point('model', t.mean, { lo: t.lo, hi: t.hi })]);
    }),
  ]);
  return [
    figure('section', 0.05, 3, ids.map((m) => row(`gen-${m}`, [point('model', r.models[m].section_error)])), { marker: 0 }),
    plot('alpha', 'zipf_alpha', 0.02),
    plot('order', 'G4', 0.05),
  ];
}

function edgeGenerator() {
  const r = load('edge_generator_test/result.json');
  const rows = [['enr_para_start', 'para_start'], ['enr_line_first', 'line_first'], ['enr_line_last', 'line_last'], ['enr_middle', 'middle']];
  return [figure('edges', 0.5, 2, rows.map(([key, id]) => row(id, [
    point('voynich', r.manuscript_test[key]),
    ...['E0', 'E1', 'E2'].map((m) => {
      const t = r.models[m].table[key];
      return point(m, t.mean, { lo: t.lo, hi: t.hi });
    }),
  ])), { marker: 1 })];
}

function scribalLines() {
  const r = load('scribal_line_test/result.json');
  const prose = Object.values(r.texts).filter((t) => t.primary);
  const plot = (id, key, step) => {
    const v = r.summary[key].voynich;
    return figure(id, step, 2, [
      row('voynich-windows', [point('voynich', v.median, { lo: v.min, hi: v.max })], true),
      row('prose-all', prose.map((t) => point('natural', t.as_written[key], { name: t.title }))),
    ], { marker: 1 });
  };
  return [plot('rep', 'rep', 0.5), plot('line', 'line', 0.5), plot('last', 'E_last', 0.2), plot('first', 'E_first', 0.1)];
}

function localRepetition() {
  const r = load('local_repetition_test/result.json');
  const rows = ['d1', 'd2', 'd3_5', 'd6_10', 'd11_20', 'd21_50', 'd51_200'];
  return [figure('distance', 0.5, 2, rows.map((key) => row(key, [
    point('voynich', r.manuscript_test[key]),
    ...['F', 'G'].map((m) => {
      const t = r.models[m].table[key];
      return point(m, t.mean, { lo: t.lo, hi: t.hi });
    }),
  ])), { marker: 1 })];
}

function imageCoupling() {
  const { results } = load('image_coupling_test/result.json');
  const power = load('image_coupling_test/power.json').planted;
  return [
    figure('r', 0.05, 3, ['primary', 'secondary_colour_shares', 'secondary_within_gathering'].map((key) => {
      const t = results[key];
      return row(key, [
        point('synthetic', t.synthetic_mean, { lo: t.synthetic_lo, hi: t.synthetic_hi }),
        point('voynich', t.r),
      ]);
    }), { marker: 0 }),
    figure('power', 25, 0, Object.entries(power)
      .sort(([a], [b]) => Number(a) - Number(b))
      .map(([share, p]) => row(`planted-${Number(share) * 100}`, [point('model', 100 * p.power)])), { domain: [0, 100] }),
  ];
}

/** Row id of each manuscript part used by the page repetition and syllable code tests. */
const PART_ROWS = {
  'herbal/A': 'herbal-a', 'text/B': 'text-b', 'biological/B': 'bio-b', 'unlabelled/B': 'nosection-b', 'herbal/B': 'herbal-b',
};

function pageRepetition() {
  const { parts } = load('page_repetition_test/result.json');
  const groups = [['prose', ['A']], ['chapters', ['B']], ['cipher', ['C1', 'C2']]];
  const mark = (entity) => (entity === 'cipher' ? { measure: 'outline' } : {});
  const median = (values) => {
    const s = [...values].sort((a, b) => a - b);
    return (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2;
  };
  const samples = (part, arms, key) => arms.flatMap((a) => part.arms[a].samples.map((x) => x[key]));
  const distance = figure('distance', 0.5, 2, ['d1', 'd2', 'd3_5', 'd6_10', 'd11_20'].map((key) => row(key,
    Object.entries(PART_ROWS).flatMap(([name, id]) => [
      ...groups.map(([entity, arms]) => point(entity, median(samples(parts[name], arms, key)), mark(entity))),
      point('voynich', parts[name].manuscript[key], { name: id }),
    ]))), { marker: 1 });
  // the frozen rule compares the manuscript with the highest sample of an arm
  const highest = (key, step) => figure(key, step, 2, Object.entries(PART_ROWS).map(([name, id]) => {
    const { point: value, lo, hi } = parts[name].intervals[key];
    return row(id, [
      ...groups.map(([entity, arms]) => point(entity, Math.max(...samples(parts[name], arms, key)), mark(entity))),
      point('voynich', value, { lo, hi }),
    ]);
  }), { marker: 1 });
  return [distance, highest('rep', 0.5), highest('line', 2), highest('page', 1), highest('near', 0.5)];
}

function syllableCode() {
  const { parts } = load('syllable_code_test/result.json');
  const codes = [['syllable', 'S1'], ['syllablePos', 'S2'], ['words', 'W']];
  // the frozen rule compares the manuscript with the highest sample of any text under a code
  const highest = (part, code, key) => Math.max(...Object.entries(part.combinations)
    .filter(([id]) => id.split('/')[1] === code)
    .map(([, c]) => c.measures[key].max));
  const plot = (key, step, digits, extra) => figure(key, step, digits, Object.entries(PART_ROWS).map(([name, id]) => {
    const { point: value, lo, hi } = parts[name].manuscript[key];
    return row(id, [
      ...codes.map(([entity, code]) => point(entity, highest(parts[name], code, key))),
      point('voynich', value, { lo, hi }),
    ]);
  }), extra);
  return [plot('hapax', 0.1, 3), plot('rep', 0.5, 2, { marker: 1 })];
}

const FIGURES = {
  'mechanism-test': mechanismTest(),
  'equal-size': equalSize(),
  'language-split': languageSplit(),
  'head-removal': headRemoval(),
  'word-codebook': wordCodebook(),
  'copy-mechanism': copyMechanism(),
  'slot-dependency': slotDependency(),
  'line-order-model': lineOrderModel(),
  'section-replication': sectionReplication(),
  'replication-intervals': replicationIntervals(),
  'replication-contrasts': replicationContrasts(),
  'section-generator': sectionGenerator(),
  'edge-generator': edgeGenerator(),
  'scribal-lines': scribalLines(),
  'local-repetition': localRepetition(),
  'image-coupling': imageCoupling(),
  'page-repetition': pageRepetition(),
  'syllable-code': syllableCode(),
};

/** One figure row per line keeps the generated file readable and diffs small. */
function render(figures) {
  const lines = Object.entries(figures).map(([test, list]) => {
    const blocks = list.map(({ rows, ...head }) =>
      `\t\t{ ...${JSON.stringify(head)}, rows: [\n${rows.map((r) => `\t\t\t${JSON.stringify(r)},`).join('\n')}\n\t\t] },`);
    return `\t'${test}': [\n${blocks.join('\n')}\n\t],`;
  });
  return [
    '// Generated by `node scripts/export-test-figures.js --write` from the result',
    '// files in scripts/hypothesis_tests/. Do not edit by hand. Labels live in',
    '// test-figures.content.js.',
    '',
    "/** @type {Partial<Record<import('./model-comparison.data.js').TestId, import('./test-figures.utils.js').FigureData[]>>} */",
    'export const TEST_FIGURES = {',
    ...lines,
    '};',
    '',
  ].join('\n');
}

const next = render(FIGURES);
const current = existsSync(TARGET) ? readFileSync(TARGET, 'utf8') : '';

if (next === current) {
  console.log('Test figures are up to date.');
} else if (WRITE) {
  writeFileSync(TARGET, next);
  console.log(`Wrote ${TARGET}`);
} else {
  console.log('Test figures are out of date. Run: node scripts/export-test-figures.js --write');
  process.exitCode = 1;
}

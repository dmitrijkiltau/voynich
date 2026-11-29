import { STATS, getStats } from './index.js';
import { MANUSCRIPT_PROBLEMS } from './components/sections/validierung/open-problems.data.js';
import { openProblemsContent } from './components/sections/validierung/open-problems.content.js';
import { analyzeHapax, hapaxPositionRows, hapaxFormRows, hapaxVerdictParts } from './components/sections/validierung/hapax.utils.js';
import { hapaxContent } from './components/sections/validierung/hapax.content.js';
import { FAMILIES, METRICS, MODELS, READING_TESTS, READING_TEXTS, TEST_REGISTER } from './components/sections/validierung/model-comparison.data.js';
import { modelComparisonContent } from './components/sections/validierung/model-comparison.content.js';
import { docChrome } from './components/sections/decipherment/doc.chrome.js';
import { findingsLines } from './components/sections/decipherment/system-findings.js';
import { findingsContent } from './components/sections/decipherment/system-findings.content.js';
import { pick, fmtDate } from './i18n/messages.js';
import { stripHtml, tbl, problemEntries } from './markdown-utils.js';

/**
 * Hapax check block of the validation protocols: position shares against the
 * shuffle control, distance to frequent types against the Markov-2 control, finding.
 * @param {'en'|'de'} locale
 * @param {string} heading
 */
function hapaxBlock(locale, heading) {
  const HC = hapaxContent(locale);
  const r = analyzeHapax();
  /** @param {number} x @param {number} [d] */
  const nf = (x, d = 1) => x.toLocaleString(locale, { minimumFractionDigits: d, maximumFractionDigits: d });
  /** @param {number} x */
  const pct = (x) => `${nf(x * 100)} %`;
  const { verdict, startsNote } = hapaxVerdictParts(r);
  return [
    heading,
    '',
    HC.intro,
    '',
    HC.note(r.params.seed, r.params.shuffles),
    '',
    `### ${HC.position.title}`,
    '',
    tbl(HC.position.columns, hapaxPositionRows(r).map(row => [
      HC.position.rows[row.key], row.n, pct(row.share), pct(row.control),
      row.lo == null ? `≤ ${pct(row.hi)}` : `${nf(row.lo * 100)}–${nf(row.hi * 100)} %`,
      HC.position.verdicts[row.verdict],
    ])),
    `_${HC.position.note}_`,
    '',
    `### ${HC.form.title}`,
    '',
    HC.form.intro(r.params.frequent, r.params.cap),
    '',
    tbl(HC.form.columns, hapaxFormRows(r).map(row => [
      HC.form.rows[row.key], nf(row.hapax, 2), nf(row.other, 2), nf(row.hapax - row.other, 2), row.n,
    ])),
    `_${HC.form.note}_`,
    '',
    `### ${HC.verdict.title}`,
    '',
    `${HC.verdict[verdict]}${startsNote ? ` ${HC.verdict[startsNote]}` : ''}`,
    '',
    HC.classes,
    '',
  ];
}

/**
 * Open problems about the manuscript (those every model has to explain), with heading and intro.
 * @param {'en'|'de'} locale
 * @param {string} heading
 */
function manuscriptProblemsBlock(locale, heading) {
  return [heading, '', openProblemsContent(locale).intro, '', ...problemEntries(locale, MANUSCRIPT_PROBLEMS)];
}

/**
 * The system document's body (changes of this release, then the findings) as Markdown.
 * The document page renders this same text.
 * @param {'en'|'de'} [locale]
 */
export function generateFindingsMarkdown(locale = 'de') {
  return [
    `## ${docChrome(locale).changesTitle(STATS.version)}`,
    '',
    ...STATS.changelog.map((change) => `- ${pick(change, locale)}`),
    '',
    ...findingsLines(locale, { tbl, stripHtml, hapaxBlock, manuscriptProblemsBlock }),
  ].join('\n');
}

/**
 * Generate the system document as Markdown.
 * @param {'en'|'de'} [locale]
 */
export function generateMarkdown(locale = 'de') {
  const L = docChrome(locale);
  const C = findingsContent(locale);
  const date = getStats(locale).date;
  const sections = Object.values(C.sections).map((title, i) => `${i + 1}. ${title}`);

  return [
    `# ${L.title}`,
    `**${L.subtitle(STATS.version, date)}**`,
    '',
    L.languages(STATS.foliosAll),
    '',
    C.intro,
    '',
    '---',
    '',
    `## ${L.toc}`,
    '',
    ...[L.changesTitle(STATS.version), ...sections].map((item) => `- ${item}`),
    '',
    '---',
    '',
    generateFindingsMarkdown(locale),
    '---',
    '',
    `${L.title} · Version ${STATS.version} · ${date}`,
    '',
    `_${L.docNote}_`,
  ].join('\n');
}

/**
 * Model comparison as Markdown: findings, the six statistics per model and the reading
 * tests against controls, the same data the validation page shows.
 * @param {'en'|'de'} locale
 * @param {string} heading
 */
function modelComparisonBlock(locale, heading) {
  const C = modelComparisonContent(locale);
  const models = /** @type {Record<string, string>} */ (C.models);
  /** @param {number | null} x @param {number} digits */
  const nf = (x, digits) =>
    x == null ? '–' : x.toLocaleString(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits });
  return [
    heading,
    '',
    stripHtml(C.intro),
    '',
    `### ${C.findingsTitle}`,
    '',
    ...Object.values(C.findings).map((finding) => `- ${stripHtml(finding)}`),
    '',
    `### ${C.statsTitle}`,
    '',
    C.statsCaption,
    '',
    tbl([C.modelColumn, ...METRICS.map((m) => C.metrics[m.id])], FAMILIES.flatMap((family) =>
      MODELS.filter((m) => m.family === family).map((m) => [models[m.id], ...METRICS.map((metric) => nf(m.values[metric.id], metric.digits))]))),
    stripHtml(C.statsNote),
    '',
    `### ${C.readingTitle}`,
    '',
    stripHtml(C.readingIntro),
    '',
    tbl([C.readingColumn, ...READING_TEXTS.map((text) => C.readingTexts[text])], READING_TESTS.map((test) => [
      C.readingMetrics[test.id],
      ...READING_TEXTS.map((text) => {
        const v = test.values[text];
        return v == null ? '–' : `${nf(v, test.digits)}${test.unit ? ` ${test.unit}` : ''}`;
      }),
    ])),
    stripHtml(C.readingNote),
    '',
  ];
}

/**
 * Register of the controlled tests as Markdown.
 * @param {'en'|'de'} locale
 * @param {string} heading
 */
function testRegisterBlock(locale, heading) {
  const C = modelComparisonContent(locale);
  return [
    heading,
    '',
    stripHtml(C.registerIntro),
    '',
    tbl(C.registerColumns, TEST_REGISTER.map((test) => {
      const T = C.tests[test.id];
      const meta = [fmtDate(test.date, locale)];
      if (test.preregistered) meta.push(C.preregistered);
      if (test.hash) meta.push(`${C.hashLabel} ${[test.hash].flat().map((hash) => `${hash}…`).join(', ')}`);
      return [`${stripHtml(T.title)} (${meta.join(' · ')})`, stripHtml(T.question), stripHtml(T.result), C.verdicts[test.verdict]];
    })),
    stripHtml(C.methodNote),
    '',
  ];
}

/**
 * Generate the validation-protocols document as Markdown.
 * @param {'en'|'de'} [locale]
 */
export function generateValidationMarkdown(locale = 'de') {
  const L = docChrome(locale);
  const C = modelComparisonContent(locale);
  const date = getStats(locale).date;

  return [
    `# ${L.validationTitle}`,
    `**${L.validationSubtitle(STATS.version, date)}**`,
    '',
    '---',
    '',
    ...modelComparisonBlock(locale, `## I. ${C.title}`),
    ...testRegisterBlock(locale, `## II. ${C.registerTitle}`),
    ...hapaxBlock(locale, `## III. ${hapaxContent(locale).title}`),
    ...manuscriptProblemsBlock(locale, `## IV. ${findingsContent(locale).sections.problems}`),
    '---',
    '',
    L.validationFooter(STATS.version, date),
    '',
  ].join('\n');
}

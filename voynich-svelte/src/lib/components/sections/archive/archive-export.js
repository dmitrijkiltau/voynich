/**
 * Markdown exports of the archived Hebrew reading model: its system document and its
 * validation protocols. Documentation only, not evidence. The exports about the
 * manuscript live in $lib/markdown-export.js.
 */
import { MAPPING, PREFIXES, RULES, LEXICON, RETIRED_RULES } from '$lib/components/sections/archive/model.js';
import { MODEL_STATS, getModelStats, resolveModelProblem } from '$lib/components/sections/archive/model-stats.js';
import { GRAMMAR_PREFIXES_DISPLAY as GRAMMAR_PREFIXES, GRAMMAR_SUFFIXES, VERB_PARADIGM } from '../grammar/grammar.data.js';
import { TESTED, STATS as BACKTEST_STATS, localizedTest } from '../validierung/backtest.data.js';
import { runChecks, deriveCheckCorpus, deriveBacktestStats } from '../validierung/backtest.runner.js';
import { CLASSES } from '../methodology/word-classes.data.js';
import { CONCLUSION, comparisonRows } from '../grammar/language-comparison.data.js';
import { FOLIOS as LANG_A_FOLIOS } from '../folios/language-a.meta.js';
import { STAR_TYPES, FOLIOS as STAR_FOLIOS } from '../methodology/margin-stars.data.js';
import { refsForLocale } from './references.data.js';
import { CONFIDENCE_SCALE, ANCHOR_FOLIOS } from '../methodology/methodology.data.js';
import { ARCHIVED_PROBLEMS } from '../validierung/open-problems.data.js';
import { getLexiconRules } from '../lexicon/lexicon.data.js';
import { NEIGHBOR_INDEX } from '../lexicon/lexicon.meta.js';
import { op5Verdict } from '../validierung/cut.utils.js';
import { computeRuleCoverage } from '../validierung/cut-generative.utils.js';
import { SEQUENTIAL_FORMALIZED_RULES } from '../validierung/cut-sequential.utils.js';
import { RELEASE_RUN, THRESHOLDS, controlVerdict, gibberishProtocolLevel } from '../validierung/validation.data.js';
import { releaseCut, releaseBacktestNull } from '../validierung/protocol.cache.js';
import { summaryContent } from './summary.content.js';
import { methodologyContent } from '../methodology/methodology.content.js';
import { referencesContent } from './references.content.js';
import { wordClassesContent } from '../methodology/word-classes.content.js';
import { pick } from '$lib/i18n/messages.js';
import { _gibberish, _gibberishControls, _ALIAS_REVERSE, _numI, _numII, _pctI, _pctII, _totalFp, _ragDe, _ragContext, _allLexEntries, _positionProfile } from '$lib/mapping-data.js';
import { stripHtml, tbl, problemEntries } from '$lib/markdown-utils.js';
import { archiveDocChrome } from './archive-doc.chrome.js';

// The same seeded CUT run as the validation overview and the check's first run.
const CUT_SEED = RELEASE_RUN.seed;
const { phase1: _cut, controls: _cutControls, generative: _cutGenerative, sequential: _cutSequential } = releaseCut(LEXICON);
const _backtestNull = releaseBacktestNull();

/**
 * Null-rate block of the backwards test: predictions against random strings of
 * equal length, with the control verdict.
 * @param {import('./archive-doc.chrome.js').ArchiveDocChrome} L
 */
function nullRateBlock(L) {
  const n = _backtestNull;
  const classes = /** @type {const} */ ([['typeI', L.nullClassI], ['typeII', L.nullClassII], ['all', L.nullClassAll]]);
  const verdictLabel = (/** @type {'evidence'|'descriptive'} */ v) => (v === 'evidence' ? L.verdictEvidence : L.verdictDescriptive);
  const best = Math.max(n.typeI.unigram, n.typeI.markov);
  const verdict = n.typeI.verdict === 'evidence' ? L.nullVerdictEvidence(n.typeI.observed, best) : L.nullVerdictDescriptive(n.typeI.observed, best);
  return [
    `### ${L.nullTitle}`,
    '',
    L.nullIntro(n.draws, n.seed, THRESHOLDS.controlMargin),
    '',
    tbl([L.colNullClass, L.colNullObserved, L.colNullUnigram, L.colNullMarkov, L.colNullVerdict],
      classes.map(([key, label]) => [label, `${n[key].observed} %`, `${n[key].unigram} %`, `${n[key].markov} %`, verdictLabel(n[key].verdict)])),
    '',
    verdict,
    '',
  ];
}

/**
 * Gibberish controls: the same protocol on Markov-2 and Naibbe text, next to the generator.
 * @param {import('./archive-doc.chrome.js').ArchiveDocChrome} L
 */
function gibberishControlsBlock(L) {
  const g = _gibberish;
  const c = _gibberishControls;
  const row = (/** @type {string} */ label, /** @type {{ mean: number, sd: number, min: number, max: number }} */ r, /** @type {string} */ share) =>
    [label, `${r.mean.toFixed(1)} %`, `±${r.sd.toFixed(1)} %`, `${r.min}–${r.max} %`, share];
  return [
    `### ${L.gibberishControlsTitle}`,
    '',
    tbl([L.colControlText, L.colFpMean, L.colFpSd, L.colFpRange, L.colLexiconShare], [
      row(L.controlRows.generator, g, `${c.generatorLexiconShare.toFixed(1)} %`),
      row(L.controlRows.markov, c.markov, `${c.markov.lexiconShare.toFixed(1)} %`),
      row(L.controlRows.naibbe, c.naibbe, `${c.naibbe.lexiconShare.toFixed(1)} %`),
    ]),
    '',
    `_${L.gibberishControlsNote}_`,
    '',
  ];
}

/**
 * CUT controls: phase 1 after reading collapse on Markov-2 and Naibbe samples of
 * the same size, with the control verdict on the exclusivity rate.
 * @param {import('./archive-doc.chrome.js').ArchiveDocChrome} L
 */
function cutControlsBlock(L) {
  const rows = /** @type {const} */ ([['voynich', _cut], ['markov', _cutControls.markov], ['naibbe', _cutControls.naibbe]]);
  const best = Math.max(_cutControls.markov.exclusivityRate, _cutControls.naibbe.exclusivityRate);
  const verdict = controlVerdict(_cut.exclusivityRate, [best]) === 'evidence'
    ? L.cutControlVerdictEvidence(_cut.exclusivityRate, best)
    : L.cutControlVerdictDescriptive(_cut.exclusivityRate, best);
  return [
    `### ${L.cutControlsTitle}`,
    '',
    L.cutControlsIntro,
    '',
    tbl([L.colControlText, L.colCoverageShort, L.colExclusivityShort, L.colTopGapCollapsed, L.colReadableShort],
      rows.map(([id, r]) => [L.controlRows[id], `${r.coverage} %`, `${r.exclusivityRate} %`, String(r.topGapMedianCollapsed), String(r.readableSampleSize)])),
    '',
    verdict,
    '',
  ];
}

/**
 * Gibberish protocol verdict line, with the per-run abort threshold in force.
 * @param {import('./archive-doc.chrome.js').ArchiveDocChrome} L
 */
function gibberishVerdictLine(L) {
  const r = _gibberish;
  const rates = r.runs.map(run => run.fpRate);
  const over = rates.filter(x => x > THRESHOLDS.gibberish.abort).length;
  const level = gibberishProtocolLevel(r.mean, rates);
  const mean = r.mean.toFixed(1) === '-0.0' ? '0.0' : r.mean.toFixed(1);
  if (level === 'fail') return r.mean > THRESHOLDS.gibberish.abort ? L.verdictFail(mean) : L.verdictRunsFail(mean, over, rates.length);
  return level === 'warn' ? L.verdictWarn(mean) : L.verdictOk(mean);
}

/** Sheol statistics counted live from the corpus (sheol and shol side by side). */
function sheolRows(/** @type {import('./archive-doc.chrome.js').ArchiveDocChrome} */ L) {
  const a = _positionProfile('sheol'), b = _positionProfile('shol');
  return [
    [L.rowTotal, String(a.count), String(b.count)],
    [L.rowLineEnd, a.pct(a.lineEnd), b.pct(b.lineEnd)],
    [L.rowParagraphEnd, a.pct(a.paragraphEnd), b.pct(b.paragraphEnd)],
    [L.rowLineStart, a.pct(a.lineStart), b.pct(b.lineStart)],
    [L.rowLineMid, a.pct(a.medial), b.pct(b.medial)],
  ];
}

const _ROM = ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV'];
/** @type {Array<keyof import('./archive-doc.chrome.js').ArchiveDocChrome['sections']>} */
const _SECTIONS = [
  'abstract', 'methodology', 'mapping', 'lexicon', 'grammar', 'rules',
  'backwardsTest', 'gibberish', 'references', 'wordClasses', 'languageA',
  'marginStars', 'cut', 'openProblems',
];

/**
 * System document of the archived Hebrew reading model as Markdown.
 * @param {'en'|'de'} [locale]
 */
export function generateArchiveMarkdown(locale = 'de') {
  const L = archiveDocChrome(locale);
  const SC = summaryContent(locale);
  const MC = methodologyContent(locale);
  const RC = referencesContent(locale);
  const WC = wordClassesContent(locale);

  const refs = refsForLocale(locale);

  const s = /** @type {string[]} */([]);
  const line = (t = '') => s.push(t);
  const h = (/** @type {number} */ n, /** @type {string} */ t) => s.push(`${'#'.repeat(n)} ${t}`);

  // ── Title ──────────────────────────────────────────────────────
  h(1, L.title);
  line(`**${L.subtitle(MODEL_STATS.version, getModelStats(locale).date)}**`);
  line();
  line(L.languages(MODEL_STATS.foliosAll));
  line();
  line('---');
  line();

  // ── Status & TOC ───────────────────────────────────────────────
  line(`> ${L.archiveStatus}`);
  line();
  h(2, L.toc);
  line();
  for (const item of _SECTIONS.map((id, i) => `${_ROM[i]}. ${L.sections[id]}`)) line(`- ${item}`);
  line();
  line('---');
  line();

  // ── I. Zusammenfassung ─────────────────────────────────────────
  h(2, `I. ${SC.title}`);
  line();
  line(SC.abstract);
  line();
  line(SC.hypothesis);
  line();
  h(3, L.keyFindings);
  line();
  s.push(tbl([L.sumProp, L.sumValue], [
    [L.identifiedLanguage, L.mishnaHebrew],
    [L.textType, L.textTypeValue],
    [L.analyzedFolios, MODEL_STATS.foliosAll],
    [L.confirmedWords, L.confirmedWordsValue(MODEL_STATS.lexicon, MODEL_STATS.lexiconAll, MODEL_STATS.lexiconHapax)],
    [L.backtestRow, L.backtestRowValue(_numI, _pctI, _numII, _pctII, _backtestNull.typeI.markov)],
    [L.langAAnchor, `${MODEL_STATS.foliosA}: 10/10 Sprache-A-Ankerwörter je Folio: 100 % (Quires A+B vollständig, Quire C bC1–bC4, Quire D bD1+bD2+bD3+bD4)`],
    [L.grammarRulesRow, `${RULES.length} (${L.grammarRulesRowValue(MODEL_STATS.validatedRules, RULES.length - MODEL_STATS.validatedRules)})`],
    [L.controlRow, L.controlRowValue],
  ]));
  line();

  // ── II. Methodik ───────────────────────────────────────────────
  h(2, `II. ${MC.title}`);
  line();
  h(3, MC.backwardsTest.title);
  line();
  line(MC.backwardsTest.description);
  line();
  h(3, MC.confidence.title);
  line();
  s.push(tbl(
    [MC.confidence.confidenceStars, MC.confidence.label, MC.confidence.criteria],
    CONFIDENCE_SCALE.map(c => [c.confidenceStars, c.label, c.criteria])));
  line();
  h(3, MC.anchorFolios.title);
  line();
  for (const anchor of ANCHOR_FOLIOS) {
    line(`**${anchor.folio} · ${anchor.subtitle}:** ${anchor.desc}`);
    if (anchor.eva) line(`\`${anchor.eva}\` = ${anchor.heb} ${anchor.gloss}`);
    line();
  }

  // ── III. Zeichenmapping ────────────────────────────────────────
  h(2, `III. ${L.mappingTitle}`);
  line();
  line(L.mappingIntro);
  line();
  for (const m of MAPPING) {
    h(3, L.mappingEntryTitle(m.eva));
    line();
    line(`- **${L.evaChar}:** ${m.eva}`);
    line(`- **${L.hebChar}:** ${m.heb}`);
    line(`- **${L.colNameFn}:** ${m.name}`);
    line();
  }
  line(L.morphPrefixesNote);
  line();
  for (const p of PREFIXES) {
    h(3, L.morphPrefixTitle(p.eva));
    line();
    line(`- **${L.evaPrefix}:** ${p.eva}`);
    line(`- **${L.hebrewCol}:** ${p.heb}`);
    line(`- **${L.meaningFn}:** ${p.de}`);
    line();
  }
  line(L.r2ext);
  line();

  // ── IV. Lexikon ────────────────────────────────────────────────
  h(2, `IV. ${L.lexiconTitle(MODEL_STATS.lexiconAll)}`);
  line();
  line(L.lexiconIntro);
  line();

  for (const e of _allLexEntries) {
    const typLabel = e._kind + (e.candidate && e.confidenceStars === 3 ? ' (R43 Kandidat)' : '') + (e.hapax ? ` · ${L.hapaxKind}` : '');
    h(3, L.lexiconEntryTitle(e.eva));
    line();
    line(`- **${L.wordEva}:** ${e.eva}`);
    line(`- **${L.hebrewEquivalent}:** ${e.heb}`);
    line(`- **${L.typCol}:** ${typLabel}`);
    if (e.morph) line(`- **${L.morphology}:** ${e.morph}`);
    line(`- **${L.meaningCol}:** ${_ragDe(e)}`);
    line(`- **${L.linguisticContext}:** ${_ragContext(e)}`);
    line(`- **${L.layerCol}:** ${e.layer || L.notAssigned}`);
    line(`- **${L.anchorStatus}:** ${e.isAnchor ? L.anchorTypeI : L.noAnchor}`);
    line(`- **${L.folioRef}:** ${e.evidence || e.anchorFolio || '—'}`);
    if (_ALIAS_REVERSE[e.eva]?.length) line(`- **${L.aliasesCol}:** ${_ALIAS_REVERSE[e.eva].join(', ')}`);
    line(`- **${L.relatedRules}:** ${getLexiconRules(e).join(', ') || '—'}`);
    line(`- **${L.confidenceCol}:** ${e.confidenceStars}`);
    line(`- **${L.readingStatus}:** ${L.readingStatusUntested}`);
    if (e.corpusType) line(`- **${L.corpusCol}:** ${e.corpusType}${e.corpusNote ? ` (${e.corpusNote})` : ''}`);
    const nn = NEIGHBOR_INDEX[e.eva];
    if (nn) {
      const leftStr = Object.entries(nn.left).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([w, c]) => `${w} (×${c})`).join(', ');
      const rightStr = Object.entries(nn.right).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([w, c]) => `${w} (×${c})`).join(', ');
      line(`- **${L.leftNeighbors}:** ${leftStr || '—'}`);
      line(`- **${L.rightNeighbors}:** ${rightStr || '—'}`);
    }
    line();
  }

  // ── V. Grammatik ──────────────────────────────────────────────
  h(2, `V. ${L.grammarTitle}`);
  line();
  line(L.prefixSystemNote);
  line();
  for (const r of GRAMMAR_PREFIXES) {
    h(3, L.grammarPrefixTitle(r.eva));
    line();
    line(`- **${L.evaPrefix}:** ${r.eva}`);
    line(`- **${L.hebrewCol}:** ${r.heb}`);
    line(`- **${L.fnCol}:** ${r.fn}`);
    line(`- **${L.exampleEva}:** ${r.ex_eva || '—'}`);
    line(`- **${L.exampleHeb}:** ${r.ex_heb || '—'}`);
    line(`- **${L.confidenceCol}:** ${r.confidenceStars}`);
    line();
  }
  line(L.suffixSystemNote);
  line();
  for (const r of GRAMMAR_SUFFIXES) {
    h(3, L.grammarSuffixTitle(r.eva));
    line();
    line(`- **${L.evaSuffix}:** ${r.eva}`);
    line(`- **${L.hebrewCol}:** ${r.heb}`);
    line(`- **${L.fnCol}:** ${r.fn}`);
    line(`- **${L.confidenceCol}:** ${r.confidenceStars}`);
    line();
  }
  line(`**${L.verbParadigmTitle}**`);
  line();
  for (const r of VERB_PARADIGM) {
    h(3, L.verbParadigmEntryTitle(r.eva));
    line();
    line(`- **${L.evaCol}:** ${r.eva}`);
    line(`- **${L.hebrewCol}:** ${r.heb}`);
    line(`- **${L.meaningCol}:** ${r.de}`);
    line(`- **${L.firstAttestation}:** ${r.folio}`);
    if (r.negative) line(`- **${L.prognosisType}:** ${L.negativePrognosis}`);
    line(`- **${L.statusCol}:** ${r.candidate ? L.r43Candidate : L.confirmedCol}`);
    line(`- **${L.confidenceCol}:** ${r.confidenceStars}`);
    line();
  }
  h(3, L.prognosisSchemas);
  line();
  line(L.quireA('plant'));
  line();
  line(L.quireT);
  line();

  // ── VI. Grammatikregeln ───────────────────────────────────────
  h(2, `VI. ${L.sections.rules}`);
  line();
  const candidates = RULES.length - MODEL_STATS.validatedRules;
  const fiveStars = RULES.filter(r => r.confidenceStars === 5).length;
  const ratio = candidates > 0 ? (MODEL_STATS.validatedRules / candidates).toFixed(2).replace('.', ',') : '—';
  line(L.rulesIntro(RULES.length, MODEL_STATS.validatedRules, candidates, fiveStars, ratio));
  line();
  for (const r of RULES) {
    h(3, L.ruleTitle(r.id));
    line();
    line(`- **${L.ruleId}:** ${r.id}`);
    line(`- **${L.statusCol}:** ${r.status === 'kandidat' ? L.ruleStatusCandidate : L.ruleStatusValidated}`);
    if (r.control) line(`- **${L.ruleControl}:** ${L.ruleControlText(r.control)}`);
    line(`- **${L.nameFocus}:** ${stripHtml(r.focus)}`);
    line(`- **${L.formalSyntax}:** ${stripHtml(r.syntax)}`);
    {
      const _evByFolio = new Map();
      for (const ev of r.folioEvidence) {
        const list = _evByFolio.get(ev.folio);
        if (list) list.push(ev.note);
        else _evByFolio.set(ev.folio, [ev.note]);
      }
      const _evParts = [];
      let _idx = 0;
      for (const [folio, notes] of _evByFolio) {
        if (_idx < 20) {
          const joined = notes.join('; ');
          const limited = notes.length <= 3 ? joined : notes.slice(0, 3).join('; ') + ' …';
          _evParts.push(`${folio}: ${stripHtml(limited)}`);
        } else {
          _evParts.push(folio);
        }
        _idx++;
      }
      if (r.notes) _evParts.push(stripHtml(r.notes));
      line(`- **${L.empiricalEvidence}:** ${_evParts.join(' · ')}`);
    }
    line(`- **${L.confidenceCol}:** ${r.confidenceStars}`);
    if (r.corpus) line(`- **${L.corpusCol}:** ${r.corpus}`);
    line();
  }
  line(`**${L.retiredRules}**`);
  line();
  for (const rr of RETIRED_RULES) {
    line(`- **${rr.id}:** ${rr.reason}`);
  }
  line();

  // ── VII. Rückwärtstest ────────────────────────────────────────
  h(2, `VII. ${L.backtestTitle}`);
  line();
  line(L.backtestIntro(MODEL_STATS.backtestTotal));
  line();
  s.push(tbl([L.colCategory, L.colResult], deriveBacktestStats(TESTED, BACKTEST_STATS, locale).statRows.map(st => [st.label, st.num])));
  line();
  for (const l of nullRateBlock(L)) line(l);
  line(`**${L.typeI(_numI, _pctI)}**`);
  line();
  for (const t of TESTED.filter(t => t.type === 'I').map(t => localizedTest(t, locale))) {
    h(3, L.backtestEntryI(t.pred));
    line();
    line(`- **${L.predictionEva}:** ${t.pred}`);
    line(`- **${L.hebrewCol}:** ${t.heb}`);
    const resultI = t.result ?? runChecks(t.checks, locale).map(r => `${r.pass === true ? '✓' : r.pass === false ? '✗' : '…'} ${r.message}`).join('; ');
    const snapshotI = t.result ? L.snapshot : '';
    line(`- **${L.finding}:** ${resultI}${snapshotI}`);
    line(`- **${L.colContext}:** ${t.context}`);
    line(`- **${L.colClass}:** ${L.typeIClass}`);
    const corpusI = t.corpus ?? deriveCheckCorpus(t.checks);
    if (corpusI) line(`- **${L.corpusCol}:** ${corpusI}`);
    line();
  }
  line(`**${L.typeII(_numII, _pctII)}**`);
  line();
  for (const t of TESTED.filter(t => t.type === 'II').map(t => localizedTest(t, locale))) {
    h(3, L.backtestEntryII(t.pred));
    line();
    line(`- **${L.predictionEva}:** ${t.pred}`);
    line(`- **${L.hebrewCol}:** ${t.heb}`);
    line(`- **${L.finding}:** ${t.result ?? runChecks(t.checks, locale).map(r => `${r.pass === true ? '✓' : r.pass === false ? '✗' : '…'} ${r.message}`).join('; ')}`);
    line(`- **${L.colContext}:** ${t.context}`);
    line(`- **${L.colClass}:** ${L.typeIIClass}`);
    const corpusII = t.corpus ?? deriveCheckCorpus(t.checks);
    if (corpusII) line(`- **${L.corpusCol}:** ${corpusII}`);
    line();
  }

  // ── VIII. Gibberish-Test ────────────────────────────────────────────
  h(2, `VIII. ${L.gibberishTitle}`);
  line();
  line(L.gibberishIntro);
  line();
  line(L.gibberishSeed);
  line();
  line(L.gibberishParams);
  line();

  {
    const r = _gibberish;
    const overAbbruch = r.runs.filter(r => r.fpRate > 15).length;
    const inWarnzone = r.runs.filter(r => r.fpRate > 10 && r.fpRate <= 15).length;
    const inZielkorr = r.runs.filter(r => r.fpRate <= 10).length;
    const abstandRaw = r.mean - 15;
    const abstand = (abstandRaw >= 0 ? '+' : '') + abstandRaw.toFixed(1);
    const deltaH_total = +(r.meanGraphH - 3.6).toFixed(3);
    const deltaH_bias = +(r.meanGraphH_raw - 3.6).toFixed(3);
    const deltaH_grammatik = +(deltaH_total - deltaH_bias).toFixed(3);
    const entropyAligned = Math.abs(deltaH_grammatik) <= 0.2;

    h(3, L.protocolTitle);
    line();
    s.push(tbl(
      [L.colRun, L.colWords, L.colFpRate, '★★★ FP', L.colLexHits, L.cappedCol, L.colInvalid, 'D1', 'D2'],
      r.runs.map(run => [run.run, run.total, `${run.fpRate} %`, run.passed, run.lexhits, run.capped, run.invalid, run.d1count, run.d2count]),
    ));
    line();

    h(3, L.descStats);
    line();
    s.push(tbl([L.colMetric, L.colValue], [
      [L.mean, `${r.mean.toFixed(1)} %`],
      [L.stdDev, `±${r.sd.toFixed(1)} %`],
      [L.minimum, `${r.min} %`],
      [L.maximum, `${r.max} %`],
      [L.runsOverAbort, `${overAbbruch} / 10`],
      [L.runsInWarn, `${inWarnzone} / 10`],
      [L.runsInTarget, `${inZielkorr} / 10`],
      [L.distanceMean, `${abstand} PP`],
    ]));
    line();

    h(3, L.entropyBenchmark);
    line();
    s.push(tbl([L.colMetric, L.colValue], [
      [L.hSynthetic, `${r.meanGraphH.toFixed(2)} bit`],
      [L.hSyntheticRaw, `${r.meanGraphH_raw.toFixed(2)} bit`],
      [L.hManuscript, '3.60 bit'],
      [L.hWord, `${r.meanWordH.toFixed(2)} bit`],
      [L.deltaHTotalRow, `${deltaH_total >= 0 ? '+' : ''}${deltaH_total} bit`],
      [L.deltaHBiasRow, `${deltaH_bias >= 0 ? '+' : ''}${deltaH_bias} bit`],
      [L.deltaHGrammarRow, `${deltaH_grammatik >= 0 ? '+' : ''}${deltaH_grammatik} bit`],
      [L.entropyBand, entropyAligned ? L.yes : L.no],
      [L.h2Synthetic, `${r.meanGraphH2.toFixed(2)} bit`],
      [L.h2Manuscript, '2.122 bit'],
      [L.deltaH2Row, `${(+r.meanGraphH2 - 2.122) >= 0 ? '+' : ''}${(+r.meanGraphH2 - 2.122).toFixed(3)} bit`],
    ]));
    line();

    h(3, L.genValidation);
    line();
    s.push(tbl([L.colMetric, L.colGenerated, L.colLexicon, L.colDelta], [
      [L.meanWordLength, r.genValidation.genMeanLength.toFixed(2), r.genValidation.lexiconMeanLength.toFixed(2), `${r.genValidation.lengthDelta >= 0 ? '+' : ''}${r.genValidation.lengthDelta.toFixed(2)}`],
      [L.hGrapheme, `${r.genValidation.genEntropy.toFixed(3)} bit`, `${r.genValidation.lexiconEntropy.toFixed(3)} bit`, `${r.genValidation.entropyDelta >= 0 ? '+' : ''}${r.genValidation.entropyDelta.toFixed(3)} bit`],
    ]));
    line();
    line(L.genNote);
    line();

    for (const l of gibberishControlsBlock(L)) line(l);

    h(3, L.verdict);
    line();
    line(gibberishVerdictLine(L));
    if (entropyAligned) {
      line(L.entropyOk(String(deltaH_grammatik)));
    } else {
      line(L.entropyPending(String(deltaH_grammatik)));
    }
  }
  line();

  // ── IX. Referenz-Sequenzen ───────────────────────────────────
  h(2, `IX. ${L.refsTitle}`);
  line();
  line(RC.intro);
  line();
  for (const ref of refs) {
    const badge = ('badge' in ref && ref.badge) ? ` (${ref.badge})` : '';
    h(3, L.refEntryTitle(ref.id, ref.folio, ref.title, badge));
    line();
    if (ref.sides) {
      for (const side of ref.sides) {
        line(`**EVA:** \`${side.eva}\``);
        line(`Heb: ${side.heb}`);
        line(side.de);
        line();
      }
    } else {
      line(`EVA: \`${ref.eva}\``);
      line(`Heb: ${ref.heb}`);
      line(ref.de);
      line();
    }
    const starsStr = ref.confidenceStars ? ` ${ref.confidenceStars}` : '';
    line(`_${ref.note}${starsStr}_`);
    line();
  }

  // ── X. Wortklassen ───────────────────────────────────────────
  h(2, `X. ${L.wordClassesTitle}`);
  line();
  line(WC.intro);
  line();
  for (const c of CLASSES) {
    h(3, L.classEntryTitle(c.cls));
    line();
    line(`- **${L.colClass}:** ${c.cls}`);
    line(`- **${L.colExampleWords}:** ${c.words}`);
    line(`- **${L.colSynFn}:** ${c.fn}`);
    line();
  }

  // ── XI. Sprache A ──────────────────────────────────────────────
  h(2, `XI. ${L.languageATitle(MODEL_STATS.foliosA)}`);
  line();
  line(`**${pick(CONCLUSION.verdict, locale)}** ${pick(CONCLUSION.summary, locale)} ${pick(CONCLUSION.unity, locale)}`);
  line();
  for (const c of comparisonRows(locale)) {
    h(3, L.comparisonEntryTitle(c.feature));
    line();
    line(`- **${L.colFeature}:** ${c.feature}`);
    line(`- **${L.colLangA}:** ${c.langA}`);
    line(`- **${L.colLangB}:** ${c.langB}`);
    if (c.note) line(`- ${c.note}`);
    line();
  }
  for (const f of LANG_A_FOLIOS) {
    h(3, L.langAFolioTitle(f.folio));
    line();
    line(`- **${L.colFolio}:** ${f.folio}`);
    line(`- **${L.colPlant}:** ${f.plant}`);
    line(`- **${L.colSignals}:** ${f.signal}`);
    line(`- **${L.confidenceCol}:** ${f.confidenceStars}`);
    line();
  }

  // ── XII. Randsterne ────────────────────────────────────────────
  h(2, `XII. ${L.marginStarsTitle}`);
  line();
  for (const st of STAR_TYPES) {
    h(3, L.starTypeTitle(st.type));
    line();
    line(`- **${L.typeDesignation}:** ${st.type}`);
    line(`- **${L.colMorphology}:** ${st.morph}`);
    line(`- **${L.fnMeaning}:** ${st.fn}`);
    line(`- **${L.confidenceCol}:** ${st.confidenceStars}`);
    line();
  }
  for (const f of STAR_FOLIOS) {
    h(3, L.starFolioTitle(f.folio));
    line();
    line(`- **${L.colFolio}:** ${f.folio}`);
    line(`- **${L.colPrinciple}:** ${f.principle}`);
    line(`- **${L.colNote}:** ${f.note}`);
    line();
  }

  // ── XIII. CUT-Test ──────────────────────────────────────────────
  h(2, `XIII. ${L.cutTitle}`);
  line();
  line(L.cutIntro);
  line();
  line(L.cutSeed(CUT_SEED, _cut.sampleSize, _cut.distinctTypeCount));
  line();

  h(3, L.phase1Title);
  line();
  s.push(tbl([L.colMetric, L.colValue], [
    [L.colTopGap, String(_cut.topGapMedian)],
    [L.colTop1Quote, `${_cut.top1Quote} %`],
    [L.colAmbiguity, String(_cut.ambiguityIndex)],
    [L.colN, String(_cut.sampleSize)],
    [L.colDistinctTypes, String(_cut.distinctTypeCount)],
  ]));
  line();

  h(3, L.phase1CollapsedTitle);
  line();
  s.push(tbl([L.colMetric, L.colValue], [
    [L.colCoverage, `${_cut.coverage} %`],
    [L.colExclusivity, `${_cut.exclusivityRate} %`],
    [L.colTopGapCollapsed, String(_cut.topGapMedianCollapsed)],
    [L.colTop1Collapsed, `${_cut.top1QuoteCollapsed} %`],
    [L.colReadable, String(_cut.readableSampleSize)],
  ]));
  line();
  line(L.cutSampleNote(CUT_SEED, _cut.sampleSize, THRESHOLDS.cutExclusivity.minSampleSize));
  line();
  for (const l of cutControlsBlock(L)) line(l);

  if (_cut.hotspotRules.length) {
    h(3, L.hotspotRules);
    line();
    s.push(tbl([L.colRule, L.colFrequency], _cut.hotspotRules.map(r => [r.id, r.count])));
    line();
  }

  h(3, L.phase1Finding);
  line();
  {
    const cutVerdict = op5Verdict(_cut.topGapMedian, _cut.sampleSize);
    if (cutVerdict === 'fail') {
      line(L.phase1VerdictFail(_cut.topGapMedian));
    } else if (cutVerdict === 'warn') {
      line(L.phase1VerdictWarn(_cut.topGapMedian));
    } else {
      line(L.phase1VerdictOk(_cut.topGapMedian, _cut.sampleSize));
    }
  }
  line();

  h(3, L.phase2Title);
  line();
  {
    const coverage = computeRuleCoverage(RULES);
    line(L.phase2Coverage(coverage.rulesFormalized.join(', '), coverage.rulesFormalized.length, coverage.rulesTotal));
    line();
    s.push(tbl([L.colMetric, L.colValue], [
      [L.colRejectRate, `${_cutGenerative.rejectRate} %`],
      [L.colOfR41, String(_cutGenerative.r41RejectCount)],
      [L.colOfR65, String(_cutGenerative.r65RejectCount)],
      [L.colMeanBranch, String(_cutGenerative.meanBranchCount)],
      [L.colTokensBranching, String(_cutGenerative.tokensWithBranching)],
      [L.colTruncated, String(_cutGenerative.truncatedCount)],
    ]));
    line();
  }

  h(3, L.phase2bTitle);
  line();
  line(L.phase2bIntro(SEQUENTIAL_FORMALIZED_RULES.join(', '), SEQUENTIAL_FORMALIZED_RULES.length, RULES.length));
  line();
  s.push(tbl([L.colMetric, L.colValue], [
    [L.colParagraphs, String(_cutSequential.paragraphCount)],
    [L.colTokens, String(_cutSequential.tokenCount)],
    [L.colR19Hits, String(_cutSequential.intensificationCount)],
  ]));
  line();

  // ── XIV. Probleme des archivierten Modells ────────────────────
  h(2, `XIV. ${L.openProblemsTitle}`);
  line();
  line(L.openProblemsIntro);
  line();
  for (const l of problemEntries(locale, ARCHIVED_PROBLEMS, resolveModelProblem)) line(l);
  // ── XV. Scheol-Verteilungsstatistik ────────────────────────────
  h(2, `XV. ${L.scheolTitle}`);
  line();
  line(L.scheolIntro);
  line();
  s.push(tbl([L.colStructPos, L.colSheol, L.colShol], sheolRows(L)));
  line();

  // ── Footer ─────────────────────────────────────────────────────
  line('---');
  line();
  line(`${L.title} · Version ${MODEL_STATS.version} · ${getModelStats(locale).date}`);
  line(L.footerStats(MODEL_STATS.lexicon, MODEL_STATS.rules, getModelStats(locale).backtestFraction));
  line();
  line(`_${L.docNote}_`);

  return s.join('\n');
}

/**
 * Validation protocols of the archived model as Markdown.
 * @param {'en'|'de'} [locale]
 */
export function generateArchiveValidationMarkdown(locale = 'de') {
  const L = archiveDocChrome(locale);

  const s = /** @type {string[]} */([]);
  const line = (t = '') => s.push(t);
  const h = (/** @type {number} */ n, /** @type {string} */ t) => s.push(`${'#'.repeat(n)} ${t}`);

  h(1, L.validationTitle);
  line(`**${L.validationSubtitle(MODEL_STATS.version, getModelStats(locale).date)}**`);
  line();
  line('---');
  line();

  // ── I. Rückwärtstest ──────────────────────────────────────────
  h(2, `I. ${L.backtestTitle}`);
  line();
  line(L.backtestDescription(MODEL_STATS.backtestTotal));
  line();
  s.push(tbl([L.colCategory, L.colResult], deriveBacktestStats(TESTED, BACKTEST_STATS, locale).statRows.map(st => [st.label, st.num])));
  line();
  for (const l of nullRateBlock(L)) line(l);
  line(`**${L.typeI(_numI, _pctI)}**`);
  line();
  for (const t of TESTED.filter(t => t.type === 'I').map(t => localizedTest(t, locale))) {
    h(3, L.backtestEntryI(t.pred));
    line();
    line(`- **${L.predictionEva}:** ${t.pred}`);
    line(`- **${L.hebrewCol}:** ${t.heb}`);
    const resultI = t.result ?? runChecks(t.checks, locale).map(r => `${r.pass === true ? '✓' : r.pass === false ? '✗' : '…'} ${r.message}`).join('; ');
    const snapshotI = t.result ? L.snapshot : '';
    line(`- **${L.finding}:** ${resultI}${snapshotI}`);
    line(`- **${L.colContext}:** ${t.context}`);
    line(`- **${L.colClass}:** ${L.typeIClass}`);
    const corpusI = t.corpus ?? deriveCheckCorpus(t.checks);
    if (corpusI) line(`- **${L.corpusCol}:** ${corpusI}`);
    line();
  }
  line(`**${L.typeII(_numII, _pctII)}**`);
  line();
  for (const t of TESTED.filter(t => t.type === 'II').map(t => localizedTest(t, locale))) {
    h(3, L.backtestEntryII(t.pred));
    line();
    line(`- **${L.predictionEva}:** ${t.pred}`);
    line(`- **${L.hebrewCol}:** ${t.heb}`);
    line(`- **${L.finding}:** ${t.result ?? runChecks(t.checks, locale).map(r => `${r.pass === true ? '✓' : r.pass === false ? '✗' : '…'} ${r.message}`).join('; ')}`);
    line(`- **${L.colContext}:** ${t.context}`);
    line(`- **${L.colClass}:** ${L.typeIIClass}`);
    const corpusII = t.corpus ?? deriveCheckCorpus(t.checks);
    if (corpusII) line(`- **${L.corpusCol}:** ${corpusII}`);
    line();
  }

  // ── II. Gibberish-Test ────────────────────────────────────────
  h(2, `II. ${L.gibberishTitle}`);
  line();
  line(L.gibberishIntro);
  line();
  line(L.gibberishSeed);
  line();
  line(L.gibberishParams);
  line();

  {
    const r = _gibberish;
    const overAbbruch = r.runs.filter(r => r.fpRate > 15).length;
    const inWarnzone = r.runs.filter(r => r.fpRate > 10 && r.fpRate <= 15).length;
    const inZielkorr = r.runs.filter(r => r.fpRate <= 10).length;
    const abstandRaw = r.mean - 15;
    const abstand = (abstandRaw >= 0 ? '+' : '') + abstandRaw.toFixed(1);

    h(3, L.protocolTitle);
    line();
    s.push(tbl(
      [L.colRun, L.colWords, L.colFpRate, '★★★ FP', L.colLexHits, L.cappedCol, L.colInvalid, 'D1', 'D2'],
      r.runs.map(run => [run.run, run.total, `${run.fpRate} %`, run.passed, run.lexhits, run.capped, run.invalid, run.d1count, run.d2count]),
    ));
    line();

    h(3, L.descStats);
    line();
    s.push(tbl([L.colMetric, L.colValue], [
      [L.mean, `${r.mean.toFixed(1)} %`],
      [L.stdDev, `±${r.sd.toFixed(1)} %`],
      [L.minimum, `${r.min} %`],
      [L.maximum, `${r.max} %`],
      [L.runsOverAbort, `${overAbbruch} / 10`],
      [L.runsInWarn, `${inWarnzone} / 10`],
      [L.runsInTarget, `${inZielkorr} / 10`],
      [L.distanceMean, `${abstand} PP`],
    ]));
    line();

    for (const l of gibberishControlsBlock(L)) line(l);

    h(3, L.verdict);
    line();
    line(gibberishVerdictLine(L));
  }
  line();

  // ── III. CUT-Test ─────────────────────────────────────────────
  h(2, `III. ${L.cutTitle}`);
  line();
  line(L.cutIntro);
  line();
  line(L.cutSeedShort(CUT_SEED, _cut.sampleSize, _cut.distinctTypeCount));
  line();

  h(3, L.phase1Title);
  line();
  s.push(tbl([L.colMetric, L.colValue], [
    [L.colTopGap, String(_cut.topGapMedian)],
    [L.colTop1Quote, `${_cut.top1Quote} %`],
    [L.colAmbiguity, String(_cut.ambiguityIndex)],
    [L.colN, String(_cut.sampleSize)],
    [L.colDistinctTypes, String(_cut.distinctTypeCount)],
  ]));
  line();

  h(3, L.phase1CollapsedTitle);
  line();
  s.push(tbl([L.colMetric, L.colValue], [
    [L.colCoverage, `${_cut.coverage} %`],
    [L.colExclusivity, `${_cut.exclusivityRate} %`],
    [L.colTopGapCollapsed, String(_cut.topGapMedianCollapsed)],
    [L.colTop1Collapsed, `${_cut.top1QuoteCollapsed} %`],
    [L.colReadable, String(_cut.readableSampleSize)],
  ]));
  line();
  line(L.cutSampleNote(CUT_SEED, _cut.sampleSize, THRESHOLDS.cutExclusivity.minSampleSize));
  line();
  for (const l of cutControlsBlock(L)) line(l);

  if (_cut.hotspotRules.length) {
    h(3, L.hotspotRules);
    line();
    s.push(tbl([L.colRule, L.colFrequency], _cut.hotspotRules.map(r => [r.id, r.count])));
    line();
  }

  h(3, L.phase1Finding);
  line();
  {
    const cutVerdict = op5Verdict(_cut.topGapMedian, _cut.sampleSize);
    if (cutVerdict === 'fail') {
      line(L.phase1VerdictFail(_cut.topGapMedian));
    } else if (cutVerdict === 'warn') {
      line(L.phase1VerdictWarn(_cut.topGapMedian));
    } else {
      line(L.phase1VerdictOk(_cut.topGapMedian, _cut.sampleSize));
    }
  }
  line();

  h(3, L.phase2Title);
  line();
  {
    const coverage = computeRuleCoverage(RULES);
    line(L.phase2Coverage(coverage.rulesFormalized.join(', '), coverage.rulesFormalized.length, coverage.rulesTotal));
    line();
    s.push(tbl([L.colMetric, L.colValue], [
      [L.colRejectRate, `${_cutGenerative.rejectRate} %`],
      [L.colOfR41, String(_cutGenerative.r41RejectCount)],
      [L.colOfR65, String(_cutGenerative.r65RejectCount)],
      [L.colMeanBranch, String(_cutGenerative.meanBranchCount)],
      [L.colTokensBranching, String(_cutGenerative.tokensWithBranching)],
      [L.colTruncated, String(_cutGenerative.truncatedCount)],
    ]));
    line();
  }

  h(3, L.phase2bTitle);
  line();
  line(L.phase2bIntro(SEQUENTIAL_FORMALIZED_RULES.join(', '), SEQUENTIAL_FORMALIZED_RULES.length, RULES.length));
  line();
  s.push(tbl([L.colMetric, L.colValue], [
    [L.colParagraphs, String(_cutSequential.paragraphCount)],
    [L.colTokens, String(_cutSequential.tokenCount)],
    [L.colR19Hits, String(_cutSequential.intensificationCount)],
  ]));
  line();

  // ── IV. Probleme des archivierten Modells ─────────────────────
  h(2, `IV. ${L.openProblemsTitle}`);
  line();
  line(L.openProblemsIntroShort);
  line();
  for (const l of problemEntries(locale, ARCHIVED_PROBLEMS, resolveModelProblem)) line(l);

  // ── Footer ─────────────────────────────────────────────────────
  line('---');
  line();
  line(L.validationFooter(MODEL_STATS.version, getModelStats(locale).date));
  line();

  return s.join('\n');
}

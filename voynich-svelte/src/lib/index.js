import { version } from '../../package.json';
import { MAPPING, PREFIXES } from './components/sections/methodology/mapping.data.js';
import { LEXICON as _RAW_LEXICON, STEM_WORDS as _RAW_STEM_WORDS } from './components/sections/lexicon/lexicon.data.js';
import { FOLIO_PAGES, LACUNA } from './components/sections/folios/folio.data.js';
import { totals as _folioTotals } from './components/sections/folios/folio-register.data.js';
import { RULES as _RAW_RULES, RETIRED_RULES } from './components/sections/grammar/grammar-rules.data.js';
import { COMPARISON, CONCLUSION } from './components/sections/grammar/language-comparison.data.js';
import { FOLIOS } from './components/sections/folios/language-a.meta.js';
import { TESTED, STATS as BACKTEST_STATS } from './components/sections/validierung/backtest.data.js';
import { deriveBacktestStats } from './components/sections/validierung/backtest.runner.js';
import { MANUSCRIPT_PROBLEMS, localizedProblem } from './components/sections/validierung/open-problems.data.js';
import { getLexiconMeta, getRuleMeta, CONSECUTIVE_TOKENS, FOLIO_LANG, FOLIO_IDS, WORD_INDEX, buildFolioRangeStr,
         citedFoliosFromNotes, checkRuleEvidenceDrift, getRuleEvidenceFromFolios,
         R8_AUGE_TOKENS, countBankClusterOccurrences } from './components/sections/lexicon/lexicon.meta.js';
import { computeRuleCoverage, computeTotalRuleCoverage } from './components/sections/validierung/cut-generative.utils.js';
import { RULE_CONTROLS, controlVerdict } from './components/sections/validierung/rule-controls.data.js';
import { SEQUENTIAL_FORMALIZED_RULES } from './components/sections/validierung/cut-sequential.utils.js';
import { buildEdgeStats, runEdgeCheck, edgeCandidateSummary } from './components/sections/validierung/edge-check.utils.js';
import { getDefaultSegmentationResult } from './components/sections/validierung/segmentation.cache.js';
import { formatSegmentationMatch } from './components/sections/validierung/segmentation.utils.js';
import { MODEL_COUNT, TEST_COUNT, PREREGISTERED_COUNT } from './components/sections/validierung/model-comparison.data.js';
import { RELEASE_RUN } from './components/sections/validierung/validation.data.js';
import { releaseCut, releaseGibberish, releaseBacktestNull } from './components/sections/validierung/protocol.cache.js';
import { compareRuleIds } from './eva-utils.js';
import { dateLabel } from './i18n/messages.js';

// Computed once, eagerly, at module load — same live BPE/Trie segmentation comparison
// /api/segmentation exposes, so R65.notes' {{SEG_MATCH}} placeholder (below) can never
// drift from the grammar table's actual size again (see e.g. the -t suffix drift this
// caught). Costs ~3s once per server start; deliberately not deferred, since R65's
// evidence is otherwise read directly off RULES (rule.notes) in multiple places that
// don't each know to trigger/await the segmentation cache themselves.
const _segMatch = formatSegmentationMatch(getDefaultSegmentationResult().comparison);

// DEV-only drift guard: R66.syntax (grammar-rules.data.js) cites a hand-counted corpus
// total ("… von 2 111 Vorkommen …") for its c-Bank-Ligatur clusters (BANK_CLUSTERS,
// gibberish.utils.js) — warn if the live corpus count drifts far from that, the same
// role checkRuleEvidenceDrift plays for folio citations below. Not auto-substituted into
// the rule text itself — see countBankClusterOccurrences' own comment for why.
if (import.meta.env?.DEV) {
	const r66 = _RAW_RULES.find(r => r.id === 'R66');
	const cited = r66?.syntax.match(/von ([\d ]+) Vorkommen/);
	if (cited) {
		const citedTotal = parseInt(cited[1].replace(/\s/g, ''), 10);
		const liveTotal = countBankClusterOccurrences();
		if (Math.abs(liveTotal - citedTotal) / citedTotal > 0.1) {
			console.warn(
				`[RULES] R66: zitierte Korpusgröße (${citedTotal} Vorkommen) driftet von der ` +
				`live berechneten Zahl (${liveTotal}) um mehr als 10 % ab. Text ggf. veraltet.`
			);
		}
	}
}

// Enrich RULES with auto-derived folio metadata (folioIds, folioCount, r43).
// confidenceStars stays manual — rule confidence reflects structural validation depth,
// not token frequency (unlike lexicon entries).
export const RULES = _RAW_RULES.map((/** @type {any} */ rule) => {
	const meta = getRuleMeta(rule);
	const folioEvidence = getRuleEvidenceFromFolios(rule.id);
	const notes = rule.notes ? rule.notes.replaceAll('{{SEG_MATCH}}', _segMatch) : rule.notes;
	const notesFolioCount = citedFoliosFromNotes(notes).length;
	const status = rule.candidate ? 'kandidat' : 'validiert';

	if (import.meta.env?.DEV && rule.tokens?.length) {
		const { missingFromComputed } = checkRuleEvidenceDrift(rule, meta.folioIds);
		if (missingFromComputed.length) {
			console.warn(
				`[RULES] ${rule.id}: notes zitiert ${missingFromComputed.join(', ')}, ` +
				`Token-Index/iconographic.rules findet diese Folio(s) (noch) nicht: ` +
				`Folio-JSON fehlt oder Tokens matchen nicht.`
			);
		}
	}

	// Folio-sourced notes first (most granular), then leftover `notes` for not-yet-migrated
	// folios / non-iconographic rules. Empty-string folio notes are membership-only → skipped.
	const folioText = folioEvidence.filter(e => e.note).map(e => `${e.folio}: ${e.note}`);
	const evidence = [...folioText, notes].filter(Boolean).join('; ');

	return {
		...rule,
		notes,
		status,
		r43: meta.r43,
		folioIds: meta.folioIds,
		folioCount: meta.folioCount,
		notesFolioCount,
		folioEvidence,
		evidence,
		control: RULE_CONTROLS[rule.id] ? { stats: RULE_CONTROLS[rule.id], verdict: controlVerdict(RULE_CONTROLS[rule.id]) } : null,
	};
});

// eva → rule IDs that list it in their diagnostic `tokens` array. Single source of
// truth for diagnostic-token citations: RULES' tokens arrays (grammar-rules.data.js) —
// lexicon.data.js must not duplicate these in rulesApplied.
const _TOKEN_RULES = /** @type {Map<string, string[]>} */ (new Map());
for (const rule of _RAW_RULES) {
	for (const tok of rule.tokens ?? []) {
		if (!_TOKEN_RULES.has(tok)) _TOKEN_RULES.set(tok, []);
		/** @type {string[]} */ (_TOKEN_RULES.get(tok)).push(rule.id);
	}
}

// Merge folio-derived metadata into each lexicon entry.
// Manual values in components/sections/lexicon/lexicon.data.js act as fallbacks/overrides:
// - isAnchor        → always from Typ-I backtest
// - anchorFolio     → always computed first-occurrence
// - evidence        → always computed string
// - confidenceStars → max(manual, confFloor) — computed can only raise, never lower
// - candidate       → always computed, based on R43 membership in rulesApplied (candidate = !R43)
// - readingStatus   → status of the Hebrew gloss, separate from the stars: the stars measure
//                   how densely the token is attested in the corpus, not whether the reading is
//                   right. 'untested' for every entry until a gloss passes a control test (OP15).
// - hapax           → the token occurs exactly once in the corpus: an unverifiable single reading,
//                   listed as its own class and counted in no figure.
// - rulesApplied    → auto-appended (never removed): R2 when eva contains 'o', R8 when in
//                   R8_AUGE_TOKENS (-iin suffix + עין in heb, see lexicon.meta.js), R19 when
//                   consecutive in corpus, R41 when morph contains a prefix morpheme (/\b[a-z]+-\s*\+/),
//                   R43 when ≥2 folio JSONs contain the token (meta.r43), plus every rule whose
//                   diagnostic `tokens` array contains the eva (_TOKEN_RULES); sorted numerically,
//                   manual rules preserved.
export const LEXICON = _RAW_LEXICON.map((/** @type {any} */ entry) => {
	const hasR40 = (entry.rulesApplied ?? []).includes('R40');
	const hasR41 = !!(entry.morph && /\b[a-z]+-\s*\+/.test(entry.morph));
	const meta = getLexiconMeta(entry.eva, { hasR40, hasR41 });
	const rules = new Set(/** @type {string[]} */ (entry.rulesApplied ?? []));
	if (entry.eva.includes('o')) rules.add('R2');
	if (R8_AUGE_TOKENS.has(entry.eva)) rules.add('R8');
	if (hasR41) rules.add('R41');
	if (CONSECUTIVE_TOKENS.has(entry.eva)) rules.add('R19');
	if (meta.r43) rules.add('R43');
	for (const id of _TOKEN_RULES.get(entry.eva) ?? []) rules.add(id);
	return {
		...entry,
		isAnchor: meta.isAnchor,
		anchorFolio: meta.computedAnchorFolio,
		folioCount: meta.folioCount,
		evidence: meta.computedEvidence,
		confidenceStars: Math.max(entry.confidenceStars ?? 0, meta.confFloor),
		candidate: !rules.has('R43'),
		readingStatus: /** @type {'untested'} */ ('untested'),
		hapax: (WORD_INDEX[entry.eva]?.count ?? 0) === 1,
		corpusType: meta.corpusType,
		corpusNote: Math.max(entry.confidenceStars ?? 0, meta.confFloor) >= 3 ? meta.corpusNote : null,
		rulesApplied: [...rules].sort(compareRuleIds),
	};
});

const _stemSet = new Set(_RAW_STEM_WORDS.map((/** @type {any} */ e) => e.eva));

// Enriched subsets of LEXICON (isAnchor, r43, evidence already merged)
export const STEM_WORDS = LEXICON.filter((/** @type {any} */ e) => _stemSet.has(e.eva));
export const LEXICON_DERIVED = LEXICON.filter((/** @type {any} */ e) => !_stemSet.has(e.eva));

export { MAPPING, PREFIXES, FOLIO_PAGES, LACUNA, COMPARISON, FOLIOS, CONCLUSION, RETIRED_RULES };

export { toStars, isConf5, starRating } from './star-utils.js';

const _aFolios  = FOLIO_IDS.filter(id => FOLIO_LANG[id] === 'A');
const _bFolios  = FOLIO_IDS.filter(id => FOLIO_LANG[id] === 'B');
const _abFolios = FOLIO_IDS.filter(id => FOLIO_LANG[id] === null);

const { numI: _btNumI, numII: _btNumII, pctI: _btPctI, pctII: _btPctII } =
  deriveBacktestStats(TESTED, BACKTEST_STATS);
const _compact     = (/** @type {string} */ n) => n.replace(/ /g, '');
const _pct         = (/** @type {number} */ p) => `${Math.round(p)}%`;
// Same seeded runs as the validation overview and each check's first run.
const _gibberishMean = releaseGibberish(LEXICON).protocol.mean.toFixed(1);
const _cutRun = releaseCut(LEXICON);
const _cutPhase1 = _cutRun.phase1;
const _backtestNull = releaseBacktestNull();
const _gibberishRate = {
  de: `${_gibberishMean.replace('.', ',')} % (Seed ${RELEASE_RUN.seed})`,
  en: `${_gibberishMean}% (seed ${RELEASE_RUN.seed})`,
};
const _cutTopGapMedian = {
  de: `${_cutPhase1.topGapMedian} (Seed ${RELEASE_RUN.seed}, N=${_cutPhase1.sampleSize})`,
  en: `${_cutPhase1.topGapMedian} (seed ${RELEASE_RUN.seed}, N=${_cutPhase1.sampleSize})`,
};

/** @type {Array<{ de: string, en: string }>} */
export const FOLIO_SECTIONS = [
  { de: 'Kräuter A',     en: 'Herbal A' },
  { de: 'Kräuter B',     en: 'Herbal B' },
  { de: 'Astronomisch',  en: 'Astronomical' },
  { de: 'Zodiak',        en: 'Zodiac' },
  { de: 'Biologisch',    en: 'Biological' },
  { de: 'Pharmazeutisch', en: 'Pharmaceutical' },
  { de: 'Rezepte',       en: 'Recipes' },
];

export const PAGE_KICKER = `Voynich-Manuskript · Version ${version}`;

export const STATS = {
  version,
  // Separate each change on a new line and keep only the new changes since the last release.
  changelog: [
    {
      de: 'Validierung: Sprache A gegen B bei gleichem Thema (Folio-Permutation, vorregistrierter Test): der H2-Unterschied folgt überwiegend dem Thema, offener Punkt OP16 aktualisiert',
      en: 'Validation: Language A versus B on the same subject (folio permutation, pre-registered test): the H2 difference mainly follows the subject, open problem OP16 updated',
    },
    {
      de: 'Validierung: Hapax-Anteil und Zipf α bei gleicher Tokenzahl und zusammenhängenden Fenstern gegen 13 natürliche Referenztexte, Naibbe und Markov-2 (vorregistrierter Test, offener Punkt OP16 aktualisiert)',
      en: 'Validation: hapax share and Zipf α at equal token count and contiguous windows against 13 natural reference texts, Naibbe and Markov-2 (pre-registered test, open problem OP16 updated)',
    },
    {
      de: 'Validierung: Edge-Check und Segmentierung modellunabhängig auf dem ganzen Korpus (mit Kontrollen: gemischte Zeilenpositionen, Markov-2 und Naibbe); Abgleich mit der Affix-Tabelle bleibt im Archiv',
      en: 'Validation: edge check and segmentation model-independent on the whole corpus (with controls: shuffled line positions, Markov-2 and Naibbe); the comparison with the affix table stays in the archive',
    },
    {
      de: 'Systemdokument zweigeteilt: Teil A modellunabhängig, Teil B archiviertes hebräisches Lesemodell (Status: nicht gestützt); Seite und Markdown aus derselben Quelle',
      en: 'System document split in two: Part A model-independent, Part B archived Hebrew reading model (status: not supported); page and Markdown from the same source',
    },
    {
      de: 'Validierung: Tests des archivierten Modells in Übersicht und Seitenleiste markiert, Untertitel und Fußzeile angepasst',
      en: 'Validation: tests of the archived model marked in the overview and sidebar, subtitle and footer updated',
    },
    {
      de: 'llms.txt: Projektrahmen, Abschnitt „Archiviertes Modell“, neue Statistik; Folio-Links repariert',
      en: 'llms.txt: project framing, “Archived model” section, new statistics; folio links fixed',
    },
    {
      de: 'Neuer Check „Hapax“ (OP16) mit Kontrollen und Endpunkt /api/hapax',
      en: 'New “Hapax” check (OP16) with controls and the /api/hapax endpoint',
    },
    {
      de: 'Regelbelege gegen Markov-2-Kontrolltext je Currier-Klasse auf Regelseite und im Systemdokument',
      en: 'Rule evidence against Markov-2 control text per Currier class on the rule page and in the system document',
    },
    {
      de: 'OP-A-Normalisierung als optionale Vorstufe der Segmentierung (/api/segmentation?normalize=true)',
      en: 'OP-A normalisation as an optional step before segmentation (/api/segmentation?normalize=true)',
    },
    {
      de: 'Lexikon: nächster häufiger Typ bei Einzelbelegen, Kontexte an die Zeilenende-Zählung angepasst',
      en: 'Lexicon: nearest frequent type for single attestations, contexts aligned with the line-end count',
    },
    {
      de: 'Folio-Felder „Inhalt“ und „Pharmakologie“ ausgeblendet, stattdessen botanische Bestimmung',
      en: 'Folio fields “content” and “pharmacology” hidden, botanical identification shown instead',
    },
    {
      de: 'Modell-Snapshot mit Prüfsumme und Hapax-Anteil je Transkriptor-Layer in Arbeitsdateien und Audit-Werkzeugen',
      en: 'Model snapshot with checksum and hapax share per transcriber layer in workfiles and audit tools',
    },
  ],
  date: dateLabel('de'),
  lexicon: LEXICON.filter((/** @type {any} */ e) => !e.candidate).length,
  lexiconAll: LEXICON.length,
  lexiconHapax: LEXICON.filter((/** @type {any} */ e) => e.hapax).length,
  rules: RULES.length,
  validatedRules: RULES.filter(r => !r.candidate).length,
  backtest: '100%',
  backtestFraction: `Typ I: ${_compact(_btNumI)} (${_pct(_btPctI)}) · Typ II: ${_compact(_btNumII)} (${_pct(_btPctII)})`,
  backtestTotal: String(TESTED.length),
  backtestPctI: _btPctI,
  backtestPctII: _btPctII,
  // Null rate of the backwards test (release seed): random strings of the predictions'
  // lengths that exist as corpus types, see backtest-null.utils.js.
  backtestNull: _backtestNull,
  // Control texts of the release CUT run (exclusivity after reading collapse).
  cutExclusivity: _cutPhase1.exclusivityRate,
  cutExclusivityMarkov: _cutRun.controls.markov.exclusivityRate,
  cutExclusivityNaibbe: _cutRun.controls.naibbe.exclusivityRate,
  cutReadable: _cutPhase1.readableSampleSize,
  cutSampleSize: _cutPhase1.sampleSize,
  cutTopGapMedianCollapsed: _cutPhase1.topGapMedianCollapsed,
  gibberishRate: _gibberishRate.de,
  cutTopGapMedian: _cutTopGapMedian.de,
  // Union of Phase 2 (per-token) and Phase 2b (sequence-based, R19) formalized rules —
  // the system-wide total, distinct from Phase 2's own in-section badge (cut.content.js
  // phase2.coverageLabel), which intentionally stays scoped to its own 15 rules.
  cutRuleCoverage: computeTotalRuleCoverage(SEQUENTIAL_FORMALIZED_RULES, RULES),
  // Phase 2 alone (per-token rules), as OP5 states it.
  cutPhase2Coverage: (() => {
    const { rulesFormalized, rulesTotal } = computeRuleCoverage(RULES);
    return `${rulesFormalized.length}/${rulesTotal}`;
  })(),
  edgeMergeCandidates: (() => {
    const stats = buildEdgeStats();
    const rows = runEdgeCheck([...stats.keys()], stats);
    return String(edgeCandidateSummary(rows).mergeCandidateCount);
  })(),
  foliosA: buildFolioRangeStr(_aFolios),
  foliosB: buildFolioRangeStr(_bFolios),
  foliosAB: buildFolioRangeStr(_abFolios),
  foliosAll: buildFolioRangeStr(FOLIO_IDS),
  foliosAnalyzed: _folioTotals.totalDone + _folioTotals.totalConfirmed,
  foliosTotal: _folioTotals.totalAnalyzable,
  folioCoverage: Math.round(_folioTotals.pctAnalyzed),
  openProblemsCount: MANUSCRIPT_PROBLEMS.length,
};

/** @param {'en'|'de'} [_locale] @returns {string} */
export function pageKicker(_locale) {
  return `Voynich Manuscript Research Framework · Version ${version}`;
}

/** @param {'en'|'de'} locale @param {string} title @returns {string} */
export function pageTitle(locale, title) {
  return `${title} · Voynich Manuscript Research Framework ${version}`;
}

/** @param {'en'|'de'} locale @returns {string} */
export function pageFooterSubtitle(locale) {
  const s = getStats(locale);
  return locale === 'de'
    ? `${MODEL_COUNT} Modellvarianten · ${TEST_COUNT} kontrollierte Tests (${PREREGISTERED_COUNT} vorregistriert) · ${s.foliosAnalyzed} Folios analysiert`
    : `${MODEL_COUNT} model variants · ${TEST_COUNT} controlled tests (${PREREGISTERED_COUNT} pre-registered) · ${s.foliosAnalyzed} folios analyzed`;
}

/** @param {'en'|'de'} locale @returns {typeof STATS & { backtestFraction: string, gibberishRate: string, cutTopGapMedian: string }} */
export function getStats(locale) {
  if (locale === 'de') return STATS;
  return {
    ...STATS,
    date: dateLabel('en'),
    backtestFraction: `Type I: ${_compact(_btNumI)} (${_pct(_btPctI)}) · Type II: ${_compact(_btNumII)} (${_pct(_btPctII)})`,
    gibberishRate: _gibberishRate.en,
    cutTopGapMedian: _cutTopGapMedian.en,
  };
}

/**
 * Open problem in the requested locale with its live placeholders filled in;
 * the one place that resolves them, for the page, the exports and llms.txt.
 * @param {import('./components/sections/validierung/open-problems.data.js').OpenProblem} problem
 * @param {'en'|'de'} locale
 */
export function resolveOpenProblem(problem, locale) {
  const s = getStats(locale);
  /** @param {string} text */
  const fill = (text) => text
    .replaceAll('{{RULE_COUNT}}', String(s.rules))
    .replaceAll('{{LEXIKON_COUNT}}', String(s.lexicon))
    .replaceAll('{{LEXIKON_ALL}}', String(s.lexiconAll))
    .replaceAll('{{CUT_TOPGAP_MEDIAN}}', s.cutTopGapMedian)
    .replaceAll('{{CUT_RULE_COVERAGE}}', s.cutRuleCoverage)
    .replaceAll('{{CUT_PHASE2_COVERAGE}}', s.cutPhase2Coverage)
    .replaceAll('{{EDGE_MERGE_CANDIDATES}}', s.edgeMergeCandidates)
    .replaceAll('{{CUT_SAMPLE}}', String(s.cutSampleSize))
    .replaceAll('{{CUT_READABLE}}', String(s.cutReadable))
    .replaceAll('{{CUT_EXCLUSIVITY}}', String(s.cutExclusivity))
    .replaceAll('{{CUT_EXCLUSIVITY_MARKOV}}', String(s.cutExclusivityMarkov))
    .replaceAll('{{CUT_EXCLUSIVITY_NAIBBE}}', String(s.cutExclusivityNaibbe))
    .replaceAll('{{CUT_TOPGAP_COLLAPSED}}', String(s.cutTopGapMedianCollapsed))
    .replaceAll('{{BACKTEST_NULL_MARKOV}}', String(s.backtestNull.typeI.markov))
    .replaceAll('{{BACKTEST_NULL_UNIGRAM}}', String(s.backtestNull.typeI.unigram));
  const p = localizedProblem(problem, locale);
  return { ...p, problem: fill(p.problem), hypothesis: fill(p.hypothesis) };
}

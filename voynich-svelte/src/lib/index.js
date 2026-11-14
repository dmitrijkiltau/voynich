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
import { OPEN_PROBLEMS, localizedProblem } from './components/sections/validierung/open-problems.data.js';
import { getLexiconMeta, getRuleMeta, CONSECUTIVE_TOKENS, FOLIO_LANG, FOLIO_IDS, WORD_INDEX, buildFolioRangeStr,
         citedFoliosFromNotes, checkRuleEvidenceDrift, getRuleEvidenceFromFolios,
         R8_AUGE_TOKENS, countBankClusterOccurrences } from './components/sections/lexicon/lexicon.meta.js';
import { computeRuleCoverage, computeTotalRuleCoverage } from './components/sections/validierung/cut-generative.utils.js';
import { RULE_CONTROLS, controlVerdict } from './components/sections/validierung/rule-controls.data.js';
import { SEQUENTIAL_FORMALIZED_RULES } from './components/sections/validierung/cut-sequential.utils.js';
import { buildEdgeStats, runEdgeCheck, edgeCandidateSummary } from './components/sections/validierung/edge-check.utils.js';
import { getDefaultSegmentationResult } from './components/sections/validierung/segmentation.cache.js';
import { formatSegmentationMatch } from './components/sections/validierung/segmentation.utils.js';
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
      de: 'Rückwärtstest: Nullrate ergänzt (zufällige Unigramm- und Markov-2-Strings gleicher Länge, Seed 42); Trefferquoten gelten nur als Beleg, wenn sie die Nullrate um mindestens 5 Prozentpunkte übertreffen',
      en: 'Backwards test: null rate added (random unigram and Markov-2 strings of equal length, seed 42); hit rates count as evidence only when they exceed the null rate by at least 5 percentage points',
    },
    {
      de: 'Jede Kennzahl neben ihren Kontrollen: CUT-Exklusivität und Gibberish-FP-Rate auf Markov-2 und Naibbe im Systemdokument, Urteil „Beschreibung, kein Beleg“, wenn das Manuskript nicht trennt',
      en: 'Every figure next to its controls: CUT exclusivity and gibberish FP rate on Markov-2 and Naibbe in the system document, verdict "description, not evidence" when the manuscript does not separate',
    },
    {
      de: 'Zwei Achsen im Lexikon: Sterne messen die Belegdichte des Tokens, der Lesungsstatus der hebräischen Glosse wird getrennt geführt (alle Einträge: ungetestet); Einzelbelege (Hapax) als eigene Klasse markiert',
      en: 'Two axes in the lexicon: stars measure how densely the token is attested, the status of the Hebrew gloss is kept separately (all entries: untested); single attestations (hapax) marked as their own class',
    },
    {
      de: 'Gibberish-Test: Abbruchschwelle gilt je Lauf; mehr als 20 % der Läufe über 15 % lassen das Protokoll durchfallen (Seed 42: 3 von 10)',
      en: 'Gibberish test: the abort threshold applies per run; more than 20% of runs above 15% fail the protocol (seed 42: 3 of 10)',
    },
    {
      de: 'OP-A zurückgeführt: R3 und R4 (y-/t- als Imperfekt-Präfixe) auf Kandidaten ★★ herabgestuft, Präfixe y-, t-, p- in der Grammatiktabelle auf ★★',
      en: 'OP-A fed back: R3 and R4 (y-/t- as imperfect prefixes) downgraded to candidates ★★, prefixes y-, t-, p- in the grammar table to ★★',
    },
    {
      de: 'R6 und R17 (sheol/shol am Zeilenende) auf Kandidaten ★★ herabgestuft: Korpuszählung ergibt 4 % am Phrasenende (alle Tokens 14 %), nicht über 85 %',
      en: 'R6 and R17 (sheol/shol at line end) downgraded to candidates ★★: corpus count gives 4% at phrase end (all tokens 14%), not over 85%',
    },
    {
      de: 'CUT-Release-Lauf mit N=2000 (Seed 42): Systemdokument und OP5 zitieren dieselbe Stichprobe, mindestens 1000 analysierbare Tokens',
      en: 'CUT release run with N=2000 (seed 42): system document and OP5 cite the same sample, at least 1000 analyzable tokens',
    },
    {
      de: 'Systemdokument: Kernbefunde, Mapping-Einleitung, Lexikonüberschrift, Entropie-Befund, Scheol-Statistik (live gezählt) und Einleitung der offenen Probleme an den Stand der Kontrolltests angepasst; Regelstatus „belegt“ statt „validiert“',
      en: 'System document: key findings, mapping intro, lexicon heading, entropy finding, Sheol statistics (counted live) and the open-problems intro aligned with the control tests; rule status "attested" instead of "validated"',
    },
    {
      de: 'Neuer Check „Hapax“ in der Validierung (OP16): Hapax-Anteil in Labels und am Absatzanfang gegen Positions-Shuffle, Abstand zu häufigen Typen gegen Markov-2-Kontrolle, Galerie der Namenskandidaten und Tabelle aller Hapaxe in der Voynich-Schrift; dazu der Endpunkt /api/hapax',
      en: 'New "Hapax" check in the validation (OP16): hapax share in labels and at paragraph starts against a position shuffle, distance to frequent types against a Markov-2 control, gallery of name candidates and table of all hapaxes in the Voynich script; plus the /api/hapax endpoint',
    },
    {
      de: 'Lexikon-Einzelbelege im Fließtext: nächster häufiger Typ im Eintrag, wenn die Form ihn eindeutig bestimmt (Editierabstand 1 bis 2); Prüfung gegen Markov-2-Kontrolle',
      en: 'Lexicon single attestations in running text: nearest frequent type shown in the entry when form determines it uniquely (edit distance 1 to 2); checked against the Markov-2 control',
    },
    {
      de: 'Automatische Regelbelege gegen Markov-2-Kontrolltext je Currier-Klasse (20 Läufe): R15, R19 und R52a trennen, R6 und R9 liegen unter der Kontrolle, die übrigen neun Muster sind Beschreibung, kein Beleg; Anzeige auf der Regelseite und im Systemdokument',
      en: 'Automatic rule evidence against Markov-2 control text per Currier class (20 runs): R15, R19 and R52a separate, R6 and R9 fall below the control, the other nine patterns are description, not evidence; shown on the rule page and in the system document',
    },
    {
      de: 'OP-A-Normalisierung als opt-in Vorstufe der Segmentierung (/api/segmentation?normalize=true): 54 Randallograph-Formen, 1,89 % der Tokens, gegen 0 bis 2 Formen in Markov-2-Text; Übereinstimmung der Segmentierung mit der Grammatiktabelle 100 auf 95,7 %, ohne Trennung vom Kontrolltext',
      en: 'OP-A normalisation as an opt-in step before segmentation (/api/segmentation?normalize=true): 54 edge-allograph forms, 1.89% of tokens, against 0 to 2 forms in Markov-2 text; segmentation match with the grammar table 100 to 95.7%, no separation from the control text',
    },
    {
      de: 'Lexikontexte an die Zeilenende-Zählung angepasst: „Zeilenabschluss häufig“ (ar) und „Scheol-Block“ (sheeol, chotchy) entfernt, Positionsanteile als Hinweis; R6-Marker im Übersetzer als Kandidat gekennzeichnet',
      en: 'Lexicon contexts aligned with the line-end count: "frequent line end" (ar) and "Sheol block" (sheeol, chotchy) removed, position shares given as a note; R6 flag in the translator marked as a candidate',
    },
    {
      de: 'Folio-Felder „Inhalt“ und „Pharmakologie“ (setzen eine Lesung voraus) in der App ausgeblendet: Register, Vorschau, Bildbetrachter, Bifolio-Ansicht und Folio-Markdown zeigen die botanische Bestimmung statt des Inhaltslabels',
      en: 'Folio fields "content" and "pharmacology" (which presuppose a reading) hidden in the app: register, preview, image viewer, bifolio view and folio Markdown show the botanical identification instead of the content label',
    },
    {
      de: 'Systemdokument zweigeteilt: Teil A (modellunabhängig: Modellvergleich, Entropie, Positionsbindung, Randglyphen, Hapax-Check, Bildbeschreibungen) vor Teil B (hebräisches Lesemodell mit Status); Seite und Markdown-Export aus derselben Quelle',
      en: 'System document split in two: Part A (model-independent: model comparison, entropy, positional binding, edge glyphs, hapax check, image descriptions) before Part B (Hebrew reading model with status); page and Markdown export from the same source',
    },
    {
      de: 'Modell-Snapshot mit Prüfsumme (Lexikon, Regeln, Mapping, Rückwärtstest) und Hapax-Anteil je Transkriptor-Layer (OP16 Schritt 1) in den Arbeitsdateien und Audit-Werkzeugen',
      en: 'Model snapshot with checksum (lexicon, rules, mapping, backwards test) and hapax share per transcriber layer (OP16 step 1) in the workfiles and audit tools',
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
    const rows = runEdgeCheck(LEXICON.map((/** @type {any} */ e) => e.eva), stats);
    return String(edgeCandidateSummary(rows).mergeCandidateCount);
  })(),
  foliosA: buildFolioRangeStr(_aFolios),
  foliosB: buildFolioRangeStr(_bFolios),
  foliosAB: buildFolioRangeStr(_abFolios),
  foliosAll: buildFolioRangeStr(FOLIO_IDS),
  foliosAnalyzed: _folioTotals.totalDone + _folioTotals.totalConfirmed,
  foliosTotal: _folioTotals.totalAnalyzable,
  folioCoverage: Math.round(_folioTotals.pctAnalyzed),
  openProblemsCount: OPEN_PROBLEMS.length,
};

export const PAGE_FOOTER_SUBTITLE =
  `Lexikon: ${STATS.lexicon} Einträge · Grammatikregeln: ${STATS.rules} · Rückwärtstest: ${STATS.backtestFraction}`;

/** @param {'en'|'de'} locale @returns {string} */
export function pageKicker(locale) {
  return locale === 'de'
    ? `Voynich-Manuskript · Version ${version}`
    : `Voynich Manuscript · Version ${version}`;
}

/** @param {'en'|'de'} locale @param {string} title @returns {string} */
export function pageTitle(locale, title) {
  return locale === 'de'
    ? `${title} · Voynich Entzifferungssystem ${version}`
    : `${title} · Voynich Manuscript Decipherment System ${version}`;
}

/** @param {'en'|'de'} locale @returns {string} */
export function pageFooterSubtitle(locale) {
  const s = getStats(locale);
  return locale === 'de'
    ? `Lexikon: ${s.lexicon} Einträge · Grammatikregeln: ${s.rules} · Rückwärtstest: ${s.backtestFraction}`
    : `Lexicon: ${s.lexicon} entries · Grammar rules: ${s.rules} · Backwards test: ${s.backtestFraction}`;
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

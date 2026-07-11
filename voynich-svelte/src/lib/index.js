import { version } from '../../package.json';
import { MAPPING, PREFIXES } from './components/sections/methodology/mapping.data.js';
import { LEXICON as _RAW_LEXICON, STEM_WORDS as _RAW_STEM_WORDS } from './components/sections/lexicon/lexicon.data.js';
import { FOLIO_PAGES, LACUNA } from './components/sections/folios/folio.data.js';
import { totals as _folioTotals } from './components/sections/folios/folio-register.data.js';
import { RULES as _RAW_RULES, RETIRED_RULES } from './components/sections/grammar/grammar-rules.data.js';
import { COMPARISON, CONCLUSION } from './components/sections/folios/language-a.data.js';
import { FOLIOS } from './components/sections/folios/language-a.meta.js';
import { TESTED, STATS as BACKTEST_STATS } from './components/sections/validierung/backtest.data.js';
import { deriveBacktestStats } from './components/sections/validierung/backtest.runner.js';
import { OPEN_PROBLEMS } from './components/sections/validierung/open-problems.data.js';
import { getLexiconMeta, getRuleMeta, CONSECUTIVE_TOKENS, FOLIO_LANG, FOLIO_IDS, buildFolioRangeStr,
         citedFoliosFromNotes, checkRuleEvidenceDrift, getRuleEvidenceFromFolios } from './components/sections/lexicon/lexicon.meta.js';
import { computeRuleCoverage } from './components/sections/validierung/cut-generative.utils.js';
import { buildEdgeStats, runEdgeCheck, edgeCandidateSummary } from './components/sections/validierung/edge-check.utils.js';
import { compareRuleIds } from './eva-utils.js';

// Enrich RULES with auto-derived folio metadata (folioIds, folioCount, r43).
// confidenceStars stays manual — rule confidence reflects structural validation depth,
// not token frequency (unlike lexicon entries).
export const RULES = _RAW_RULES.map((/** @type {any} */ rule) => {
	const meta = getRuleMeta(rule);
	const folioEvidence = getRuleEvidenceFromFolios(rule.id);
	const notesFolioCount = citedFoliosFromNotes(rule.notes).length;
	const status = rule.candidate ? 'kandidat' : 'validiert';

	if (import.meta.env?.DEV && rule.tokens?.length) {
		const { missingFromComputed } = checkRuleEvidenceDrift(rule, meta.folioIds);
		if (missingFromComputed.length) {
			console.warn(
				`[RULES] ${rule.id}: notes zitiert ${missingFromComputed.join(', ')}, ` +
				`Token-Index/iconographic.rules findet diese Folio(s) (noch) nicht — ` +
				`Folio-JSON fehlt oder Tokens matchen nicht.`
			);
		}
	}

	// Folio-sourced notes first (most granular), then leftover `notes` for not-yet-migrated
	// folios / non-iconographic rules. Empty-string folio notes are membership-only → skipped.
	const folioText = folioEvidence.filter(e => e.note).map(e => `${e.folio}: ${e.note}`);
	const evidence = [...folioText, rule.notes].filter(Boolean).join('; ');

	return {
		...rule,
		status,
		r43: meta.r43,
		folioIds: meta.folioIds,
		folioCount: meta.folioCount,
		notesFolioCount,
		folioEvidence,
		evidence,
	};
});

// Merge folio-derived metadata into each lexicon entry.
// Manual values in components/sections/lexicon/lexicon.data.js act as fallbacks/overrides:
// - isAnchor        → always from Typ-I backtest
// - anchorFolio     → always computed first-occurrence
// - evidence        → always computed string
// - confidenceStars → max(manual, confFloor) — computed can only raise, never lower
// - candidate       → always computed, based on R43 membership in rulesApplied (candidate = !R43)
// - rulesApplied    → auto-appended (never removed): R2 when eva contains 'o', R19 when consecutive
//                   in corpus, R41 when morph contains a prefix morpheme (/\b[a-z]+-\s*\+/),
//                   R43 when ≥2 folio JSONs contain the token (meta.r43); sorted numerically,
//                   manual rules preserved.
export const LEXICON = _RAW_LEXICON.map((/** @type {any} */ entry) => {
	const hasR40 = (entry.rulesApplied ?? []).includes('R40');
	const hasR41 = !!(entry.morph && /\b[a-z]+-\s*\+/.test(entry.morph));
	const meta = getLexiconMeta(entry.eva, { hasR40, hasR41 });
	const rules = new Set(/** @type {string[]} */ (entry.rulesApplied ?? []));
	if (entry.eva.includes('o')) rules.add('R2');
	if (hasR41) rules.add('R41');
	if (CONSECUTIVE_TOKENS.has(entry.eva)) rules.add('R19');
	if (meta.r43) rules.add('R43');
	return {
		...entry,
		isAnchor: meta.isAnchor,
		anchorFolio: meta.computedAnchorFolio,
		folioCount: meta.folioCount,
		evidence: meta.computedEvidence,
		confidenceStars: Math.max(entry.confidenceStars ?? 0, meta.confFloor),
		candidate: !rules.has('R43'),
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

export const FOLIO_SECTIONS = ['Kräuter A', 'Kräuter B', 'Astronomisch', 'Zodiak', 'Biologisch', 'Pharmazeutisch', 'Rezepte'];

export const PAGE_KICKER = `Voynich-Manuskript · Version ${version}`;

/** @param {string} title */
export function pageTitle(title) {
  return `${title} — Voynich Entzifferungssystem ${version}`;
}

export const STATS = {
  version,
  // Separate each change on a new line and keep only the new changes since the last release.
  changelog: [
    'Folio-Layout-Typ auf sprechende Werte umgestellt (vertical/horizontal-bilateral/horizontal-multi/irregular statt A–D), inkl. Korrektur mehrerer Folio-Datensätze (textfreie Zonen, veraltete Layout-Referenzen im Beschreibungstext)',
    'TOTUS-Hinweis (Ganzpflanzen-Präparat) wird automatisch aus den textfreien Zonen abgeleitet — in Ansicht, Markdown-Export und API',
    'Folio-JSON-API liefert jetzt denselben kompilierten Stand wie Ansicht und Markdown-Export (automatisch abgeleitete, numerisch sortierte Regelbelege) statt Rohdaten; overlays entfernt',
    'Lexikon-Einzeleintrags-API liefert jetzt zusätzlich Frequenz-, Segmentierungs-, Regel-Zitat-, Rückwärtstest- und Alias-Daten zum Eintrag',
    'r43-Feld entfernt — R43-Status wird ausschließlich über rulesApplied abgebildet',
  ],
  date: 'Juli 2026',
  lexicon: LEXICON.filter((/** @type {any} */ e) => !e.candidate).length,
  rules: RULES.length,
  validatedRules: RULES.filter(r => !r.candidate).length,
  backtest: '100%',
  backtestFraction: `Typ I: ${_compact(_btNumI)} (${_pct(_btPctI)}) · Typ II: ${_compact(_btNumII)} (${_pct(_btPctII)})`,
  backtestTotal: String(TESTED.length),
  gibberishRate: '8,6 % (Seed 42)',
  cutTopGapMedian: '7 (Seed 42, N=300)',
  cutRuleCoverage: (() => {
    const c = computeRuleCoverage(RULES);
    return `${c.rulesFormalized.length}/${c.rulesTotal}`;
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

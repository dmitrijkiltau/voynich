/**
 * Data of the archived Hebrew reading model: lexicon, grammar rules and mapping. Its
 * figures are in model-stats.js. Import it from archived pages, archived endpoints
 * and the archive toggle only (there with a dynamic import); everything model-independent
 * comes from $lib.
 */
import { compareRuleIds } from '$lib/eva-utils.js';
import { WORD_INDEX } from '$lib/token-index.js';
import { MAPPING, PREFIXES } from '../methodology/mapping.data.js';
import { LEXICON as _RAW_LEXICON, STEM_WORDS as _RAW_STEM_WORDS } from '../lexicon/lexicon.data.js';
import { getLexiconMeta, getRuleMeta, CONSECUTIVE_TOKENS, citedFoliosFromNotes, checkRuleEvidenceDrift, getRuleEvidenceFromFolios, R8_AUGE_TOKENS, countBankClusterOccurrences } from '../lexicon/lexicon.meta.js';
import { RULES as _RAW_RULES, RETIRED_RULES } from '../grammar/grammar-rules.data.js';
import { RULE_CONTROLS, controlVerdict } from '../validierung/rule-controls.data.js';
import { getDefaultGrammarComparison, formatSegmentationMatch } from './segmentation-grammar.js';

// Computed once, eagerly, at module load — same live BPE/Trie segmentation comparison
// /api/segmentation exposes, so R65.notes' {{SEG_MATCH}} placeholder (below) can never
// drift from the grammar table's actual size again (see e.g. the -t suffix drift this
// caught). Costs ~3s once per server start; deliberately not deferred, since R65's
// evidence is otherwise read directly off RULES (rule.notes) in multiple places that
// don't each know to trigger/await the segmentation cache themselves.
const _segMatch = formatSegmentationMatch(getDefaultGrammarComparison());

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
				`Token-Index/archive.rules findet diese Folio(s) (noch) nicht: ` +
				`Folio-JSON fehlt oder Tokens matchen nicht.`
			);
		}
	}

	// Folio-sourced notes first (most granular), then leftover `notes` for not-yet-migrated
	// folios / rules without folio notes. Empty-string folio notes are membership-only → skipped.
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

export { MAPPING, PREFIXES, RETIRED_RULES };

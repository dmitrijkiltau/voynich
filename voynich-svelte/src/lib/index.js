import { MAPPING, PREFIXES } from './mapping-data.js';
import { LEXICON as _RAW_LEXICON, STEM_WORDS as _RAW_STEM_WORDS } from './lexicon-data.js';
import { FOLIO_PAGES, LACUNA } from './folio-data.js';
import { RULES, RULES_CHANGELOG } from './grammar-rules-data.js';
import { COMPARISON, FOLIOS, CONCLUSION } from './language-a-data.js';
import { TESTED, STATS as BACKTEST_STATS } from './backtest-data.js';
import { deriveBacktestStats } from './backtest-runner.js';
import { getLexiconMeta, CONSECUTIVE_TOKENS, FOLIO_LANG, FOLIO_IDS, buildFolioRangeStr } from './lexicon-meta.js';

// Merge folio-derived metadata into each lexicon entry.
// Manual values in lexicon-data.js act as fallbacks/overrides:
// - isAnchor        → always from Typ-I backtest
// - r43             → always computed (≥2 folio JSONs contain the token)
// - anchorFolio     → always computed first-occurrence
// - evidence        → always computed string
// - confidenceStars → max(manual, confFloor) — computed can only raise, never lower
// - candidate       → always computed, based on r43 status (candidate = !r43)
// - rulesApplied    → auto-appended (never removed): R2 when eva contains 'o', R19 when consecutive
//                   in corpus, R41 when morph contains a prefix morpheme (/\b[a-z]+-\s*\+/),
//                   R43 when r43 is met; sorted numerically; manual rules preserved
const _ruleNum = (/** @type {string} */ r) => parseInt(r.slice(1));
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
		r43: meta.r43,
		anchorFolio: meta.computedAnchorFolio,
		folioCount: meta.folioCount,
		evidence: meta.computedEvidence,
		confidenceStars: Math.max(entry.confidenceStars ?? 0, meta.confFloor),
		candidate: !meta.r43,
		corpusType: meta.corpusType,
		corpusNote: Math.max(entry.confidenceStars ?? 0, meta.confFloor) >= 3 ? meta.corpusNote : null,
		rulesApplied: [...rules].sort((a, b) => _ruleNum(a) - _ruleNum(b)),
	};
});

const _stemSet = new Set(_RAW_STEM_WORDS.map((/** @type {any} */ e) => e.eva));

// Enriched subsets of LEXICON (isAnchor, r43, evidence already merged)
export const STEM_WORDS = LEXICON.filter((/** @type {any} */ e) => _stemSet.has(e.eva));
export const LEXICON_DERIVED = LEXICON.filter((/** @type {any} */ e) => !_stemSet.has(e.eva));

export { MAPPING, PREFIXES, FOLIO_PAGES, LACUNA, RULES, RULES_CHANGELOG, COMPARISON, FOLIOS, CONCLUSION };

/** Returns true when a stars string represents 5-star confidence (★★★★★). */
export const isConf5 = (/** @type {string} */ stars) => stars.slice(0, 5) === '★★★★★';

const _aFolios  = FOLIO_IDS.filter(id => FOLIO_LANG[id] === 'A');
const _bFolios  = FOLIO_IDS.filter(id => FOLIO_LANG[id] === 'B');
const _abFolios = FOLIO_IDS.filter(id => FOLIO_LANG[id] === null);

const { numI: _btNumI, numII: _btNumII, pctI: _btPctI, pctII: _btPctII } =
  deriveBacktestStats(TESTED, BACKTEST_STATS);
const _compact = (/** @type {string} */ n) => n.replace(/ /g, '');
const _pct     = (/** @type {number} */ p) => `${Math.round(p)}%`;
export const STATS = {
  version: '9.0',
  // Separate each change on a new line and keep only the new changes since the last release.
  changelog: [
    'Register-Dimension eingeführt: Jeder Lexikoneintrag (≥★★★) trägt jetzt `corpusType` (A / B / AB) und `corpusNote` (A-dominant / B-dominant) — abgeleitet aus den Folio-JSONs über `FOLIO_LANG`.',
    'Register-sensitive Konfidenzberechnung: B-exklusive Tokens können 5★ nicht allein durch Foliozahl erreichen; Kreuzregister-AB-Tokens erhalten bei erfülltem R43 sofort 4★.',
    'Alle 41 Grammatikregeln mit `corpus`-Tags (A / B / AB) versehen; farbige Badges in der UI (blau = Sprache A, grün = Sprache B, gold = AB).',
    'Backtest register-sensitiv: `deriveCheckCorpus()` leitet das Folio-Register automatisch aus den Check-Folio-Nummern ab (≤f32 → A, ≥f41 → B); Korpus-Badges in der Backtest-Tabelle; zwei check-lose Typ-I-Einträge mit explizitem `corpus`-Feld versehen.',
    'Markdown-Export um Register-Felder erweitert: `corpusType` / `corpusNote` bei Lexikoneinträgen, `corpus` bei Grammatikregeln und Backtest-Einträgen.',
    'Backtest-Checks weiter automatisiert und manuelle Fehler korrigiert; f8v Folio-Metadaten und Lexikoneinträge ergänzt.',
  ],
  date: 'Juni 2026',
  lexicon: LEXICON.filter((/** @type {any} */ e) => !e.candidate).length,
  rules: RULES.length,
  validatedRules: 40,
  backtest: '100%',
  backtestFraction: `Typ I: ${_compact(_btNumI)} (${_pct(_btPctI)}) · Typ II: ${_compact(_btNumII)} (${_pct(_btPctII)})`,
  backtestTotal: String(TESTED.length),
  gibberishRate: '7,2 %',
  foliosA: buildFolioRangeStr(_aFolios),
  foliosB: buildFolioRangeStr(_bFolios),
  foliosAB: buildFolioRangeStr(_abFolios),
  foliosAll: buildFolioRangeStr(FOLIO_IDS),
};

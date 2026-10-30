/**
 * Automated backtest constraint runner.
 * Evaluates BacktestCheck predicates against folio transcription JSONs (eager-loaded).
 *
 * Constraint types (require):
 *   'exists'     — word appears at least once anywhere in the folio
 *   'lineEnd'    — word appears immediately before a '-' line-continuation marker
 *   'lineStart'  — word is first in a paragraph OR immediately follows a 'lineEnd' token
 *   'colophon'   — word appears immediately before a '=' colophon marker
 *   'plant'      — word appears immediately before a '{plant}' annotation
 *   'terminal'   — word is the last token of at least one paragraph
 *   'consecutive'— word appears twice in direct succession (R36/R19 Verdopplungsformel)
 *   'count'      — word appears at least `min` times in the folio (default min: 1)
 *   'paragraph'  — word appears in the paragraph specified by `para`
 *
 * Match modes (default: 'exact'):
 *   'exact'    — token.word === check.word
 *   'suffix'   — token.word ends with check.word
 *   'prefix'   — token.word starts with check.word
 *   'contains' — token.word includes check.word
 */

import { deriveParagraphInfo, folioSlug } from '$lib/eva-utils.js';
import { FOLIO_LANG } from '../lexicon/lexicon.meta.js';

/**
 * @typedef {{
 *   folio: string,
 *   word: string,
 *   require: 'exists' | 'lineEnd' | 'lineStart' | 'colophon' | 'plant' | 'terminal' | 'consecutive' | 'count' | 'paragraph',
 *   match?: 'exact' | 'suffix' | 'prefix' | 'contains',
 *   min?: number,
 *   para?: string,
 * }} BacktestCheck
 *
 * @typedef {{ pass: boolean | null, found: number, message: string }} CheckResult
 */

/**
 * Derive the corpus ('A', 'B', 'AB', or null) from a set of BacktestChecks.
 * Returns null when there are no checks or all folios are unclassified by Currier.
 * For entries without checks, set an explicit `corpus` field on the TESTED entry.
 * @param {BacktestCheck[] | undefined} checks
 * @returns {'A' | 'B' | 'AB' | null}
 */
export function deriveCheckCorpus(checks) {
	if (!checks?.length) return null;
	let hasA = false, hasB = false;
	for (const c of checks) {
		const lang = FOLIO_LANG[c.folio];
		if (lang === 'A') hasA = true;
		else if (lang === 'B') hasB = true;
	}
	if (hasA && hasB) return 'AB';
	if (hasA) return 'A';
	if (hasB) return 'B';
	return null;
}

const _folioModules = /** @type {Record<string, any>} */ (
	import.meta.glob('../../../folios/*.json', { eager: true })
);

/**
 * @param {string} tok
 * @param {string} target
 * @param {NonNullable<BacktestCheck['match']>} mode
 */
function wordMatches(tok, target, mode) {
	switch (mode) {
		case 'suffix':   return tok.endsWith(target);
		case 'prefix':   return tok.startsWith(target);
		case 'contains': return tok.includes(target);
		default:         return tok === target;
	}
}

/** Wording of the check messages and stat rows per locale. */
const LABELS = {
	de: {
		lineEnd: 'Zeilenende', lineStart: 'Zeilenanfang', colophon: 'Kolophon', plant: 'Pflanzenmarker',
		terminal: 'Paragraphenende', consecutive: 'Dopplung', exists: 'Beleg',
		paragraph: (/** @type {string | undefined} */ p) => `Paragr. ${p}`,
		count: (/** @type {number} */ min) => `≥${min}× Beleg`,
		noJson: 'kein JSON',
		belowThreshold: (/** @type {number} */ min) => `unter Schwelle ${min}`,
		notAttested: 'nicht belegt',
		typeI: 'Typ I: Genuine Vorhersagen (Prä-Analyse-Anker, eingefroren)',
		typeII: 'Typ II: Interne Kohärenz (post-hoc-Entdeckungen)',
		failsII: 'Fehlschläge (Typ II)',
		falsePositives: 'Falsch-positiv (gesamt)',
	},
	en: {
		lineEnd: 'line end', lineStart: 'line start', colophon: 'colophon', plant: 'plant marker',
		terminal: 'paragraph end', consecutive: 'doubling', exists: 'attestation',
		paragraph: (/** @type {string | undefined} */ p) => `para. ${p}`,
		count: (/** @type {number} */ min) => `≥${min}× attestation`,
		noJson: 'no JSON',
		belowThreshold: (/** @type {number} */ min) => `below threshold ${min}`,
		notAttested: 'not attested',
		typeI: 'Type I: genuine predictions (pre-analysis anchors, frozen)',
		typeII: 'Type II: internal coherence (post-hoc discoveries)',
		failsII: 'Failures (Type II)',
		falsePositives: 'False positives (total)',
	},
};

/**
 * Run a single BacktestCheck against the eager-loaded folio JSONs.
 * Returns `pass: null` when the folio JSON is not yet available.
 * @param {BacktestCheck} check
 * @param {'en'|'de'} [locale]
 * @returns {CheckResult}
 */
export function runCheck(check, locale = 'de') {
	const { folio, word, require: req, match: mode = 'exact', min = 1, para: targetPara } = check;
	const L = LABELS[locale] ?? LABELS.de;
	const slug = folioSlug(folio);
	const mod = _folioModules[`../../../folios/${slug}.json`];
	if (!mod) return { pass: null, found: 0, message: `${folio}: ${L.noJson}` };

	const data = /** @type {any} */ (mod.default ?? mod);
	const paragraphs = /** @type {Record<string, Record<string, string>>} */ (
		data?.transcriptions?.paragraphs ?? {}
	);

	let found = 0;
	for (const [para, variants] of Object.entries(paragraphs)) {
		if (req === 'paragraph' && para !== targetPara) continue;
		const info = deriveParagraphInfo(para, variants);
		for (let i = 0; i < info.tokens.length; i++) {
			const tok = info.tokens[i];
			if (!wordMatches(tok.word, word, mode)) continue;
			const ok =
				req === 'lineEnd'    ? tok.postMarkers.includes('lineEnd')
			  : req === 'colophon'  ? tok.postMarkers.includes('colophon')
			  : req === 'plant'     ? tok.postMarkers.includes('plant')
			  : req === 'lineStart' ? (i === 0 || info.tokens[i - 1].postMarkers.includes('lineEnd'))
			  : req === 'terminal'  ? (i === info.tokens.length - 1)
			  : req === 'consecutive' ? (i > 0 && wordMatches(info.tokens[i - 1].word, word, mode))
			  : /* exists | count | paragraph */ true;
			if (ok) found++;
		}
	}

	const pass = req === 'count' ? found >= min : found > 0;

	const reqLabel =
		req === 'paragraph' ? L.paragraph(targetPara)
	  : req === 'count'     ? L.count(min)
	  : L[req];

	const modeStr = mode !== 'exact' ? ` (${mode})` : '';
	const message = pass
		? `${found}× ${reqLabel} in ${folio}${modeStr}`
		: req === 'count'
		  ? `${found}× in ${folio}, ${L.belowThreshold(min)}${modeStr}`
		  : `0× ${reqLabel} in ${folio}${modeStr}, ${L.notAttested}`;

	return { pass, found, message };
}

/**
 * Run all checks for a TESTED entry.
 * @param {BacktestCheck[] | undefined} checks
 * @param {'en'|'de'} [locale]
 * @returns {CheckResult[]}
 */
export function runChecks(checks, locale = 'de') {
	if (!checks?.length) return [];
	return checks.map((c) => runCheck(c, locale));
}

/**
 * Outcome of one backtest prediction. Entries with `checks` pass when every
 * check passes and fail when any check fails (otherwise a check is still
 * pending); entries without checks follow the ✓/✗ of their snapshot `result`.
 * @param {any} t
 * @param {CheckResult[]} auto
 * @returns {'pass' | 'fail' | 'pending'}
 */
export function predictionStatus(t, auto) {
	if (!auto.length) return t.result?.startsWith('✓') ? 'pass' : 'fail';
	if (auto.every(r => r.pass === true)) return 'pass';
	return auto.some(r => r.pass === false) ? 'fail' : 'pending';
}

/**
 * @typedef {{ t: any, auto: CheckResult[] }} TestedWithAuto
 * @typedef {{ label: string, en?: string, pct: number, num: string, color: string }} StatRow
 */

/**
 * Derive pass/fail statistics from a TESTED array and a list of manual stat rows.
 * Entries with `checks` pass when every check passes; entries without checks pass
 * when their `result` field starts with '✓'.
 *
 * @param {any[]} tested
 * @param {StatRow[]} manualStats  — rows to splice between Typ II and Falsch-positiv
 * @param {'en'|'de'} [locale]
 * @returns {{
 *   typeIWithAuto:  TestedWithAuto[],
 *   typeIIWithAuto: TestedWithAuto[],
 *   numI: string, numII: string,
 *   pctI: number, pctII: number,
 *   totalFp: number,
 *   statRows: StatRow[],
 * }}
 */
export function deriveBacktestStats(tested, manualStats, locale = 'de') {
	const L = LABELS[locale] ?? LABELS.de;
	/** @param {any} t @param {CheckResult[]} auto */
	const passes = (t, auto) => predictionStatus(t, auto) === 'pass';

	const typeIWithAuto  = tested.filter(t => t.type === 'I') .map(t => ({ t, auto: runChecks(t.checks, locale) }));
	const typeIIWithAuto = tested.filter(t => t.type === 'II').map(t => ({ t, auto: runChecks(t.checks, locale) }));

	const passI   = typeIWithAuto .filter(({ t, auto }) => passes(t, auto)).length;
	const passII  = typeIIWithAuto.filter(({ t, auto }) => passes(t, auto)).length;
	const failI   = typeIWithAuto .filter(({ auto }) => auto.some(r => r.pass === false)).length;
	const failII  = typeIIWithAuto.filter(({ auto }) => auto.some(r => r.pass === false)).length;

	const pctI  = typeIWithAuto.length  > 0 ? Math.round(passI  / typeIWithAuto.length  * 100) : 0;
	const pctII = typeIIWithAuto.length > 0 ? Math.round(passII / typeIIWithAuto.length * 100) : 0;
	const numI  = `${passI} / ${typeIWithAuto.length}`;
	const numII = `${passII} / ${typeIIWithAuto.length}`;

	const statRows = /** @type {StatRow[]} */ ([
		{ label: L.typeI,  pct: pctI,  num: numI,  color: 'var(--gold)'  },
		{ label: L.typeII, pct: pctII, num: numII, color: 'var(--green)' },
		...manualStats.map(({ en, ...row }) => (locale === 'en' && en ? { ...row, label: en } : row)),
		{ label: L.failsII, pct: 0, num: String(failII), color: 'var(--gold)' },
		{ label: L.falsePositives, pct: 0, num: '0', color: 'var(--gold)' },
	]);

	return { typeIWithAuto, typeIIWithAuto, numI, numII, pctI, pctII, totalFp: failI + failII, statRows };
}

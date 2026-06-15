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

import { deriveParagraphInfo, folioSlug } from './eva-utils.js';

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

const _folioModules = /** @type {Record<string, any>} */ (
	import.meta.glob('./folios/*.json', { eager: true })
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

/**
 * Run a single BacktestCheck against the eager-loaded folio JSONs.
 * Returns `pass: null` when the folio JSON is not yet available.
 * @param {BacktestCheck} check
 * @returns {CheckResult}
 */
export function runCheck(check) {
	const { folio, word, require: req, match: mode = 'exact', min = 1, para: targetPara } = check;
	const slug = folioSlug(folio);
	const mod = _folioModules[`./folios/${slug}.json`];
	if (!mod) return { pass: null, found: 0, message: `${folio}: kein JSON` };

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
		req === 'lineEnd'    ? 'Zeilenende'
	  : req === 'lineStart'  ? 'Zeilenanfang'
	  : req === 'colophon'   ? 'Kolophon'
	  : req === 'plant'      ? 'Pflanzenmarker'
	  : req === 'terminal'   ? 'Paragraphenende'
	  : req === 'consecutive'? 'Dopplung'
	  : req === 'paragraph'  ? `Paragr. ${targetPara}`
	  : req === 'count'      ? `≥${min}× Beleg`
	  : 'Beleg';

	const modeStr = mode !== 'exact' ? ` (${mode})` : '';
	const message = pass
		? `${found}× ${reqLabel} in ${folio}${modeStr}`
		: req === 'count'
		  ? `${found}× in ${folio} — unter Schwelle ${min}${modeStr}`
		  : `0× ${reqLabel} in ${folio}${modeStr} — nicht belegt`;

	return { pass, found, message };
}

/**
 * Run all checks for a TESTED entry.
 * @param {BacktestCheck[] | undefined} checks
 * @returns {CheckResult[]}
 */
export function runChecks(checks) {
	if (!checks?.length) return [];
	return checks.map(runCheck);
}

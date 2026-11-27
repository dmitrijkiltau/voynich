/**
 * Folio ids of the transcribed corpus: Currier language class per folio, the sorted id
 * list and compact range strings. Reads the folio JSONs only, no token work.
 */
import { folioSortId } from './eva-utils.js';

const _folioModules = /** @type {Record<string, any>} */ (
	import.meta.glob('./folios/*.json', { eager: true })
);

/** Maps folio ID → Currier language class: 'A', 'B', or null (unclassified by Currier). */
export const FOLIO_LANG = /** @type {Record<string, 'A' | 'B' | null>} */ ({});

for (const mod of Object.values(_folioModules)) {
	const data = /** @type {any} */ (mod.default ?? mod);
	if (!data?.transcriptions?.paragraphs) continue;
	// languageClass is Currier's classification ("A", "B", "AB"); absent where Currier left it unclassified
	const langClass = /** @type {string | undefined} */ (data.languageClass);
	FOLIO_LANG[data.folio] = langClass === 'A' || langClass === 'AB' ? 'A' // treat AB as A for corpus split
	                       : langClass === 'B'                        ? 'B'
	                       :                                            null;
}

/** Extended sort key: handles multi-page suffixes (f67r1, f67r2 …) and places non-numeric IDs last. */
export function extFolioOrder(/** @type {string} */ id) {
	const m = folioSortId(id).match(/^f(\d+)([rv])(\d*)$/);
	if (!m) return 999999;
	return parseInt(m[1]) * 10000 + (m[2] === 'r' ? 0 : 5000) + parseInt(m[3] || '0');
}

/** Sorted list of all loaded folio IDs (those with transcription paragraphs). */
export const FOLIO_IDS = /** @type {string[]} */ (
	Object.keys(FOLIO_LANG).sort((a, b) => extFolioOrder(a) - extFolioOrder(b))
);

/**
 * Convert a sorted list of folio IDs into a compact range string.
 * Adjacent folio numbers (same or +1) are collapsed into "first–last".
 * A simple r+v pair of the same folio is written as "fNr/v".
 * @param {string[]} ids
 * @returns {string}
 */
export function buildFolioRangeStr(/** @type {string[]} */ ids) {
	if (!ids.length) return '';
	/** @type {string[][]} */
	const runs = [];
	let run = [ids[0]];
	for (let i = 1; i < ids.length; i++) {
		const prev = ids[i - 1];
		const curr = ids[i];
		const pn = parseInt((folioSortId(prev).match(/^f(\d+)/) ?? [])[1] ?? 'NaN');
		const cn = parseInt((folioSortId(curr).match(/^f(\d+)/) ?? [])[1] ?? 'NaN');
		if (!isNaN(pn) && !isNaN(cn) && cn <= pn + 1) {
			run.push(curr);
		} else {
			runs.push(run);
			run = [curr];
		}
	}
	runs.push(run);
	return runs.map(r => {
		if (r.length === 1) return r[0];
		const m0 = r[0].match(/^f(\d+)([rv])(\d*)$/);
		const mN = r[r.length - 1].match(/^f(\d+)([rv])(\d*)$/);
		if (r.length === 2 && m0 && mN && m0[1] === mN[1] && m0[2] === 'r' && mN[2] === 'v' && !m0[3] && !mN[3]) {
			return `f${m0[1]}r/v`;
		}
		return `${r[0]}–${r[r.length - 1]}`;
	}).join(', ');
}

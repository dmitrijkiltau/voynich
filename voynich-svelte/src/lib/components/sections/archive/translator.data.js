import { FOLIO_PAGES } from '../folios/folio.data.js';
import { folioSlug } from '$lib/eva-utils.js';

/**
 * Example EVA sequences shown as quick-fill buttons in the translator tool.
 * Folio labels are locale-independent (manuscript references), so this data
 * is not part of {@link translatorContent}.
 * @typedef {{ label: string, text: string }} TranslatorExample
 * @type {TranslatorExample[]}
 */
export const EXAMPLES = [
	{ label: 'f103r P.23', text: 'daiin sheckhy lchedy chckhy shol' },
	{ label: 'f57r P.5',   text: 'qokcho daiin cheeodam' },
	{ label: 'f57r P.9',   text: 'sar al daiindy qokaiin taiir' },
	{ label: 'f103r P.17', text: 'or aiin sheol daiin' },
	{ label: 'f103r P.42', text: 'tshey sheol chalal' },
	{ label: 'f6v/f7v',    text: 'lor lshol kaiim' },
	{ label: 'f13r P.1',   text: 'torshor opchy shol dy qopchy shol' },
	{ label: 'f20r P.13',  text: 'chor chor cheey tchey' },
	{ label: 'f77r P.21',  text: 'cheeol daiin sheol' },
	{ label: 'f21r P.7',   text: 'shoeor cheor chokeody cho cthor shy' },
	{ label: 'f21v P.6',   text: 'sho tsho chotshol chol todaiin daiin' },
	{ label: 'f72r1 R1',   text: 'otam otam chotam daiin sheol' },
	{ label: 'f23r P.6',   text: 'tshol daiidal daiin dal' },
	{ label: 'f23v P.6',   text: 'tshol otshor olsar' },
];

// ── Loadable folios ─────────────────────────────────────────────────────────
// Folio JSONs are eager-loaded once and shared by the translator page and the
// homepage launcher, so both only offer folios that actually carry text.

const _folios = /** @type {Record<string, any>} */ (
	import.meta.glob('../../../folios/*.json', { eager: true })
);

/**
 * Raw folio JSON for a page ID, or null if no file exists.
 * @param {string} pageId
 * @returns {any}
 */
export function getLocalFolioData(pageId) {
	const mod = _folios[`../../../folios/${folioSlug(pageId)}.json`];
	return mod ? (mod.default ?? mod) : null;
}

/** @param {string} pageId */
function hasTranscription(pageId) {
	const paras = getLocalFolioData(pageId)?.transcriptions?.paragraphs;
	return Boolean(paras) && Object.keys(paras).some(id => !/^L/i.test(id));
}

/**
 * FOLIO_PAGES reduced to folios with a loadable transcription; empty quires
 * are dropped.
 * @type {Array<{ q: string, label: { de: string, en: string }, pages: string[] }>}
 */
export const LOADABLE_FOLIO_GROUPS = FOLIO_PAGES
	.map(g => ({ ...g, pages: g.pages.filter(hasTranscription) }))
	.filter(g => g.pages.length > 0);

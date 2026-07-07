import { json } from '@sveltejs/kit';
import { LACUNA } from '$lib';
import { deriveParagraphInfo, folioSlug } from '$lib/eva-utils.js';
import { version } from '../../../../../package.json';

const _folioModules = /** @type {Record<string, any>} */ (
	import.meta.glob('../../../../lib/folios/*.json', { eager: true })
);

/**
 * @param {any} data
 * @returns {import('$lib/eva-utils.js').ParagraphInfo[] | null}
 */
function extractParaInfos(data) {
	const paras = data?.transcriptions?.paragraphs;
	if (!paras) return null;

	/** @param {string} k @returns {[string, number, number]} */
	function parseKey(k) {
		const dot = k.indexOf('.');
		const pre  = dot >= 0 ? k.slice(0, dot) : k;
		const line = dot >= 0 ? parseInt(k.slice(dot + 1), 10) : 0;
		const m = pre.match(/^([A-Za-z]+)(\d*)$/);
		return [m?.[1] ?? pre, parseInt(m?.[2] || '0', 10), line];
	}

	return Object.entries(paras)
		.filter(([id]) => !/^L/i.test(id))
		.sort(([a], [b]) => {
			const [la, na, ia] = parseKey(a);
			const [lb, nb, ib] = parseKey(b);
			return la.localeCompare(lb) || na - nb || ia - ib;
		})
		.map(([id, variants]) => deriveParagraphInfo(id, /** @type {Record<string, string>} */ (variants)));
}

export function GET({ params }) {
	const slug = params.slug.toLowerCase();

	if (LACUNA.has(slug)) {
		return json({ version, folio: slug, lacuna: true }, {
			headers: { 'Access-Control-Allow-Origin': '*' },
		});
	}

	const key = `../../../../lib/folios/${folioSlug(slug)}.json`;
	const mod = _folioModules[key];
	if (!mod) {
		return json({ error: 'not found' }, { status: 404, headers: { 'Access-Control-Allow-Origin': '*' } });
	}

	const data = /** @type {any} */ (mod.default ?? mod);
	const paragraphs = extractParaInfos(data);

	return json({
		version,
		folio: slug,
		lacuna: false,
		registerType: data.registerType ?? null,
		languageClass: data.languageClass ?? null,
		writerHand: data.writerHand ?? null,
		scanUrl: data.scanUrl ?? null,
		overlays: data.overlays ?? null,
		analysis: data.analysis ?? null,
		iconographic: data.iconographic ?? null,
		transcription: data.transcriptions ?? null,
		paragraphs,
	}, {
		headers: { 'Access-Control-Allow-Origin': '*' },
	});
}

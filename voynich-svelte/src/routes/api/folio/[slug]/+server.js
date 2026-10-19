import { json } from '@sveltejs/kit';
import { LACUNA } from '$lib';
import { deriveParagraphInfo, tokenSigners, folioSlug, deriveTotusNote, compareRuleIds } from '$lib/eva-utils.js';
import { computeFolioReadability } from '$lib/lexicon-lookup.js';
import { mergeAutoRuleEvidence } from '$lib/components/sections/lexicon/lexicon.meta.js';
import { version } from '../../../../../package.json';

const _folioModules = /** @type {Record<string, any>} */ (
	import.meta.glob('../../../../lib/folios/*.json', { eager: true })
);

// Slugs are matched case-insensitively ("fros" → fRos.json).
const _folioModulesByKey = new Map(Object.entries(_folioModules).map(([k, mod]) => [k.toLowerCase(), mod]));

/**
 * Consensus paragraphs, each token enriched with its presence-based agreement:
 * `signers` (siglen reading it), `agreedCount` and `citable` (strict majority,
 * agreedCount > totalCount / 2 — ties are not citable).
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
		.map(([id, raw]) => {
			const variants = /** @type {Record<string, string>} */ (raw);
			const info = deriveParagraphInfo(id, variants);
			const signers = tokenSigners(info, variants);
			return {
				...info,
				tokens: info.tokens.map((tok, i) => ({
					...tok,
					signers: signers[i],
					agreedCount: signers[i].length,
					citable: signers[i].length > info.totalCount / 2,
				})),
			};
		});
}

export function GET({ params }) {
	const slug = params.slug.toLowerCase();

	if (LACUNA.has(slug)) {
		return json({ version, folio: slug, lacuna: true }, {
			headers: { 'Access-Control-Allow-Origin': '*' },
		});
	}

	const key = `../../../../lib/folios/${folioSlug(slug)}.json`;
	const mod = _folioModulesByKey.get(key);
	if (!mod) {
		return json({ error: 'not found' }, { status: 404, headers: { 'Access-Control-Allow-Origin': '*' } });
	}

	const data = /** @type {any} */ (mod.default ?? mod);
	const paragraphs = extractParaInfos(data);

	// Compile the same derived state as the UI and markdown export: merge in
	// auto-derived rule evidence (manual entries win) and the TOTUS layout note.
	let iconographic = mergeAutoRuleEvidence(data.iconographic ?? {}, data.folio);
	const totusNote = iconographic ? deriveTotusNote(iconographic.textFreeZones) : null;
	if (totusNote) {
		iconographic = { ...iconographic, layoutStructure: [iconographic.layoutStructure, totusNote].filter(Boolean).join(' ') };
	}
	if (iconographic?.rules) {
		iconographic = {
			...iconographic,
			rules: Object.fromEntries(Object.entries(iconographic.rules).sort(([a], [b]) => compareRuleIds(a, b))),
		};
	}

	return json({
		version,
		folio: slug,
		lacuna: false,
		page: data.page ?? null,
		leaves: data.leaves ?? null,
		panels: data.panels ?? null,
		bifolio: data.bifolio ?? null,
		quire: data.quire ?? null,
		registerType: data.registerType ?? null,
		languageClass: data.languageClass ?? null,
		writerHand: data.writerHand ?? null,
		subsets: data.subsets ?? null,
		subject: data.subject ?? null,
		colors: data.colors ?? null,
		voynichNuLastEdited: data.voynichNuLastEdited ?? null,
		scanUrl: data.scanUrl ?? null,
		starSide: data.starSide ?? 'left',
		stars: data.stars ?? null,
		analysis: data.analysis ?? null,
		iconographic: iconographic ?? null,
		transcription: data.transcriptions ?? null,
		paragraphs,
		readability: computeFolioReadability(data),
	}, {
		headers: { 'Access-Control-Allow-Origin': '*' },
	});
}

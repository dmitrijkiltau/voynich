import { json } from '@sveltejs/kit';
import { LACUNA } from '$lib';
import { folioSlug, deriveTotusNote } from '$lib/eva-utils.js';
import { corpusPage } from '$lib/corpus.js';
import { version } from '../../../../../package.json';

const _folioModules = /** @type {Record<string, any>} */ (
	import.meta.glob('../../../../lib/folios/*.json', { eager: true })
);

// Slugs are matched case-insensitively ("fros" → fRos.json).
const _folioModulesByKey = new Map(Object.entries(_folioModules).map(([k, mod]) => [k.toLowerCase(), mod]));

/**
 * Consensus loci of the corpus base (scripts/CORPUS.md), every class, in page order.
 * Each locus carries its class, role and paragraph; each token its presence-based
 * agreement: `signers` (siglen reading it), `agreedCount` and `citable` (strict
 * majority, agreedCount > totalCount / 2; ties are not citable).
 * @param {any} data
 */
function extractParaInfos(data) {
	const loci = corpusPage(data.folio);
	if (!loci.length) return null;
	return loci.map((l) => ({
		...l.info,
		class: l.cls,
		role: l.role,
		paragraph: l.paragraph,
		tokens: l.info.tokens.map((tok, i) => ({
			...tok,
			signers: l.signers[i],
			agreedCount: l.signers[i].length,
			citable: l.signers[i].length > l.totalCount / 2,
		})),
	}));
}

export async function GET({ params, url }) {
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

	// Compile the same derived state as the UI and markdown export: the TOTUS layout note.
	let iconographic = data.iconographic ?? null;
	const totusNote = iconographic ? deriveTotusNote(iconographic.textFreeZones) : null;
	if (totusNote) {
		iconographic = { ...iconographic, layoutStructure: [iconographic.layoutStructure, totusNote].filter(Boolean).join(' ') };
	}
	// The archived model is part of the response only on request (?archive=1).
	let archive;
	if (url.searchParams.get('archive') === '1') {
		const { buildFolioArchive } = await import('$lib/components/sections/lexicon/lexicon.meta.js');
		archive = buildFolioArchive(data, data.folio);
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
		imageAnalysis: data.imageAnalysis ?? null,
		analysis: data.analysis ?? null,
		iconographic,
		transcription: data.transcriptions ?? null,
		paragraphs,
		...(archive === undefined ? {} : { archive }),
	}, {
		headers: { 'Access-Control-Allow-Origin': '*' },
	});
}

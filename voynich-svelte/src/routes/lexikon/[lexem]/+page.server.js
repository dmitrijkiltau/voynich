import { LEXICON } from '$lib/index.js';
import { error } from '@sveltejs/kit';

/**
 * @typedef {{ eva: string, type: string, de: string, morph?: ?string }} NetEntry
 */

/** @type {import('./$types').PageServerLoad} */
export function load({ params }) {
	const { lexem } = params;
	const idx = LEXICON.findIndex(e => e.eva === lexem);

	if (idx === -1) {
		error(404, `Lexem "${lexem}" nicht gefunden`);
	}

	const entry = LEXICON[idx];
	const prev = idx > 0 ? LEXICON[idx - 1] : null;
	const next = idx < LEXICON.length - 1 ? LEXICON[idx + 1] : null;

	/** @type {NetEntry[]} */
	const outgoing = entry.relatedTo
		? entry.relatedTo.eva.split('+')
			.map((/** @type {string} */ part) => part.trim())
			.flatMap((/** @type {string} */ eva) => {
				const target = LEXICON.find(e => e.eva === eva);
				return target ? [{ eva, type: entry.relatedTo.type, de: target.de, morph: target.morph ?? null }] : [];
			})
		: [];

	/** @type {NetEntry[]} */
	const incoming = LEXICON.filter(
		e => e.relatedTo?.eva === entry.eva && e.eva !== entry.eva
	).map(e => ({
		eva: e.eva,
		type: e.relatedTo.type,
		de: e.de,
		morph: e.morph ?? null,
	}));

	const firstSet = new Set();
	outgoing.forEach(e => firstSet.add(e.eva));
	incoming.forEach(e => firstSet.add(e.eva));

	const lexiconMap = /** @type {Record<string, any>} */ ({});
	LEXICON.forEach(e => { lexiconMap[e.eva] = e; });

	/** @type {{ eva: string, de: string }[]} */
	const secondDegree = [];
	const seen = new Set([entry.eva]);
	firstSet.forEach(eva => seen.add(eva));

	for (const eva of firstSet) {
		const rel = lexiconMap[eva];
		if (!rel) continue;
		if (rel.relatedTo && !seen.has(rel.relatedTo.eva)) {
			seen.add(rel.relatedTo.eva);
			const t = lexiconMap[rel.relatedTo.eva];
			secondDegree.push({ eva: rel.relatedTo.eva, de: t?.de ?? '' });
		}
		for (const e of LEXICON) {
			if (e.relatedTo?.eva === eva && !seen.has(e.eva)) {
				seen.add(e.eva);
				secondDegree.push({ eva: e.eva, de: e.de });
			}
		}
	}

	return {
		entry,
		prev: prev ? { href: '/lexikon/' + prev.eva, label: prev.eva, subtitle: prev.de } : null,
		next: next ? { href: '/lexikon/' + next.eva, label: next.eva, subtitle: next.de } : null,
		outgoing,
		incoming,
		secondDegree,
	};
}

import { LEXICON } from '$lib/index.js';
import { error } from '@sveltejs/kit';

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

	return {
		entry,
		prev: prev ? { href: '/lexikon/' + prev.eva, label: prev.eva, subtitle: prev.de } : null,
		next: next ? { href: '/lexikon/' + next.eva, label: next.eva, subtitle: next.de } : null,
	};
}

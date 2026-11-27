import { json } from '@sveltejs/kit';
import { LEXICON } from '$lib/components/sections/archive/model.js';
import { computeLexiconStats } from '$lib/components/sections/archive/gibberish.utils.js';
import { version } from '../../../../../package.json';

/** Statistics over the lexicon's word types (one per entry), not over the token corpus. */
export function GET() {
	const stats = computeLexiconStats(LEXICON);
	return json({ version, basis: 'lexicon', stats }, {
		headers: { 'Access-Control-Allow-Origin': '*' },
	});
}

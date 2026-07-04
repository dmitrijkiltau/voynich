import { json } from '@sveltejs/kit';
import { LEXICON } from '$lib';
import { computeCorpusStats } from '$lib/components/sections/home/gibberish.utils.js';
import { version } from '../../../../../package.json';

export function GET() {
	const stats = computeCorpusStats(LEXICON);
	return json({ version, stats }, {
		headers: { 'Access-Control-Allow-Origin': '*' },
	});
}

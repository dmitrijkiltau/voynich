import { json } from '@sveltejs/kit';
import { LEXICON } from '$lib/components/sections/archive/model.js';
import { analyzeWord } from '$lib/components/sections/archive/gibberish.utils.js';
import { version } from '../../../../../package.json';

export function GET({ url }) {
	const word = url.searchParams.get('word');
	if (!word) {
		return json({ error: 'word parameter is required' }, { status: 400 });
	}

	const result = analyzeWord(word, LEXICON);
	return json({ version, word: result }, {
		headers: { 'Access-Control-Allow-Origin': '*' },
	});
}

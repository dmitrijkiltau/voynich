import { json } from '@sveltejs/kit';
import { lookupWord, r6Prognosis } from '$lib/lexicon-lookup.js';
import { stripPrefixes, checkR41, checkR65, analyzeRoot, CONSONANT_SET, LARYNGEAL_SET } from '$lib/components/sections/home/gibberish.utils.js';
import { version } from '../../../../package.json';

/**
 * @param {string} word
 * @returns {{ r41: { valid: boolean, reason?: string }, r65: { valid: boolean, reason?: string }, r40: string | null, d1: boolean, d2: boolean, rootCons: number | null, prefixes: string[], root: string } | null}
 */
function checkWordGrammar(word) {
	const w = word.toLowerCase().trim();
	if (lookupWord(w)) return null;
	const r65 = checkR65(w);
	const { prefixes, root } = stripPrefixes(w);
	if (!prefixes.length && r65.valid) return null;
	if (!prefixes.length) {
		return { r41: { valid: true }, r65, r40: null, d1: false, d2: false, rootCons: null, prefixes: [], root: w };
	}
	const r41 = checkR41(prefixes, root);
	let r40 = null;
	let d1 = false;
	let d2 = false;
	let rootCons = null;
	if (r41.valid) {
		const { count, tokens } = analyzeRoot(root);
		rootCons = count;
		r40 = count <= 3 ? 'cap' : 'pass';
		d1 = tokens.some((t, i) => i > 0 && CONSONANT_SET.has(t) && t === tokens[i - 1]);
		d2 = tokens.some((t, i) => i > 0 && LARYNGEAL_SET.has(t) && LARYNGEAL_SET.has(tokens[i - 1]));
	}
	return { r41, r65, r40, d1, d2, rootCons, prefixes, root };
}

export function GET({ url }) {
	const text = url.searchParams.get('text');
	if (!text) {
		return json({ error: 'text parameter is required' }, { status: 400, headers: { 'Access-Control-Allow-Origin': '*' } });
	}

	const paragraphs = text.split('\n').map(s => s.trim()).filter(Boolean);

	const paraResults = paragraphs.map(para => {
		const words = para.split(/[\s·,.]+/).map(s => s.trim()).filter(Boolean);
		const results = words.map(w => {
			// Strukturmarker abtrennen: '-' = Zeilenende, '=' = Kolophon (wie im UI-Translator)
			let word = w;
			/** @type {string[]} */
			const postMarkers = [];
			while (word.endsWith('-') || word.endsWith('=')) {
				if (word.endsWith('-')) {
					word = word.slice(0, -1);
					if (!postMarkers.includes('lineEnd')) postMarkers.push('lineEnd');
				}
				if (word.endsWith('=')) {
					word = word.slice(0, -1);
					if (!postMarkers.includes('colophon')) postMarkers.push('colophon');
				}
			}
			return {
				word,
				postMarkers,
				lookup: lookupWord(word),
				grammar: checkWordGrammar(word),
				r6: r6Prognosis(word, postMarkers),
			};
		});
		const knownCount = results.filter(r => r.lookup).length;
		return { raw: para, words: results, knownCount, totalCount: words.length };
	});

	return json({
		version,
		input: text,
		paragraphs: paraResults,
	}, {
		headers: { 'Access-Control-Allow-Origin': '*' },
	});
}

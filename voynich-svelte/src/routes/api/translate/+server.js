import { json } from '@sveltejs/kit';
import { LEXICON, PREFIXES } from '$lib';
import { LEXICON_ALIASES, getLexiconKind } from '$lib/components/sections/lexicon/lexicon.data.js';
import { stripPrefixes, checkR41, analyzeRoot, CONSONANT_SET, LARYNGEAL_SET } from '$lib/components/sections/home/gibberish.utils.js';
import { version } from '../../../../package.json';

/**
 * @param {string} eva
 * @returns {any | undefined}
 */
function lexLookup(eva) {
	return LEXICON.find(e => e.eva === eva)
		?? LEXICON.find(e => e.eva === LEXICON_ALIASES[eva]);
}

/**
 * @param {string} w
 * @returns {any | null}
 */
function lookupWord(w) {
	const wl = w.toLowerCase().trim();

	const direct = lexLookup(wl);
	if (direct) {
		return {
			...direct,
			eva: wl,
			kind: getLexiconKind(direct),
			matchType: 'found',
		};
	}
	for (const pre of PREFIXES) {
		if (wl.startsWith(pre.eva) && wl.length > pre.eva.length) {
			const rest = wl.slice(pre.eva.length);
			const base = lexLookup(rest);
			if (base) {
				return {
					eva: w,
					heb: pre.heb + base.heb,
					de: pre.de + ' + ' + base.de,
					kind: getLexiconKind(base),
					matchType: 'prefix',
				};
			}
		}
	}
	return null;
}

/**
 * @param {string} word
 * @returns {{ r41: { valid: boolean, reason?: string }, r40: string | null, d1: boolean, d2: boolean, rootCons: number | null, prefixes: string[], root: string } | null}
 */
function checkWordGrammar(word) {
	const w = word.toLowerCase().trim();
	if (LEXICON.some(e => e.eva === w)) return null;
	const { prefixes, root } = stripPrefixes(w);
	if (!prefixes.length) return null;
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
	return { r41, r40, d1, d2, rootCons, prefixes, root };
}

export function GET({ url }) {
	const text = url.searchParams.get('text');
	if (!text) {
		return json({ error: 'text parameter is required' }, { status: 400, headers: { 'Access-Control-Allow-Origin': '*' } });
	}

	const paragraphs = text.split('\n').map(s => s.trim()).filter(Boolean);

	const paraResults = paragraphs.map(para => {
		const words = para.split(/[\s·,.]+/).map(s => s.trim()).filter(Boolean);
		const results = words.map(w => ({
			word: w,
			lookup: lookupWord(w),
			grammar: checkWordGrammar(w),
		}));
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

import { json } from '@sveltejs/kit';
import { MAPPING, PREFIXES } from '$lib/components/sections/archive/model.js';
import { version } from '../../../../package.json';

const ALEF_BET = [...'אבגדהוזחטיכלמנסעפצקרשת'];

/** Vowel signs a full encoding of vocalized Hebrew needs. */
const VOWEL_SIGNS = {
	qamats: 'ָ',
	shva: 'ְ',
	'hataf patach': 'ֲ',
	'hataf segol': 'ֱ',
	'hataf qamats': 'ֳ',
	qubbuts: 'ֻ',
	shuruq: 'וּ',
};

// Gaps of the table, derived from MAPPING itself so they stay current.
const TABLE_TEXT = MAPPING.map((/** @type {{ heb: string }} */ m) => m.heb).join(' ');
const MISSING_LETTERS = ALEF_BET.filter((letter) => !TABLE_TEXT.includes(letter));
const MISSING_VOWELS = Object.entries(VOWEL_SIGNS).filter(([, sign]) => !TABLE_TEXT.includes(sign)).map(([name]) => name);

/**
 * The table belongs to the Hebrew reading model, one of several models the
 * project tests. It is neither complete nor reversible: the lexicon follows
 * further rules that are not in the table.
 */
const STATUS = {
	model: 'Hebrew reading model',
	complete: MISSING_LETTERS.length === 0 && MISSING_VOWELS.length === 0,
	reversible: false,
	missingLetters: MISSING_LETTERS,
	missingVowels: MISSING_VOWELS,
	note: 'Not complete or reversible: the lexicon follows further rules. Hebrew and Aramaic text encoded with this table reaches neither the manuscript\'s conditional entropy nor its positional binding; see /validation?check=model-comparison and OP17.',
};

/** @param {URL} url */
function parseFilter(url) {
	return url.searchParams.get('group') || null;
}

export function GET({ url }) {
	const group = parseFilter(url);
	let mapping = MAPPING;
	if (group) {
		mapping = MAPPING.filter((/** @type {{ group?: string }} */ m) => m.group === group);
	}
	return json({ version, status: STATUS, mapping, prefixes: PREFIXES }, {
		headers: { 'Access-Control-Allow-Origin': '*' },
	});
}

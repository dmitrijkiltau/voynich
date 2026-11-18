import { DEFAULT_LOCALE } from './locales.js';

/**
 * Per-locale route slugs. Dynamic segments (folio ids, EVA lexemes, rule IDs)
 * are language-neutral and never appear here.
 *
 * `slug` values are raw path segments; `file` variants cover the markdown
 * routes (e.g. /decipherment-system.md vs /de/voynich-entzifferungssystem.md).
 */

/** @type {Record<string, { en: string, de: string }>} */
const SLUGS = {
	lexicon: { en: 'lexicon', de: 'lexikon' },
	grammar: { en: 'grammar', de: 'grammatik' },
	methodology: { en: 'methodology', de: 'methodik' },
	validation: { en: 'validation', de: 'validierung' },
	system: { en: 'decipherment-system', de: 'voynich-entzifferungssystem' },
	translator: { en: 'translator', de: 'uebersetzer' },
	archive: { en: 'archive', de: 'archiv' },
	imprint: { en: 'imprint', de: 'impressum' },
	privacy: { en: 'privacy', de: 'datenschutz' },
};

/** @type {Record<string, { en: string, de: string }>} */
const FILES = {
	validation: { en: 'validation.md', de: 'validierung.md' },
	system: { en: 'decipherment-system.md', de: 'voynich-entzifferungssystem.md' },
};

// Every slug (in any language) → canonical key. Used to translate a path that
// may already contain a foreign-language segment into the target locale.
/** @type {Record<string, string>} */
const SEGMENT_TO_KEY = {};
for (const [key, pair] of Object.entries(SLUGS)) {
	SEGMENT_TO_KEY[pair.en] = key;
	SEGMENT_TO_KEY[pair.de] = key;
}
for (const [key, pair] of Object.entries(FILES)) {
	SEGMENT_TO_KEY[pair.en] = key;
	SEGMENT_TO_KEY[pair.de] = key;
}

/** @type {Set<string>} */
const FILE_KEYS = new Set(Object.keys(FILES));

/**
 * @param {string} canonical
 * @param {'en'|'de'} locale
 * @param {boolean} isFile
 * @returns {string}
 */
function pathFor(canonical, locale, isFile) {
	if (isFile) return FILES[canonical]?.[locale] ?? canonical;
	return SLUGS[canonical]?.[locale] ?? canonical;
}

/**
 * Localized href for a raw path. German paths get the /de/ prefix; known
 * route slugs are translated into the target locale; unknown/dynamic segments
 * (folio ids, EVA words, rule IDs, /api/* endpoints, asset paths) are kept.
 *
 * @param {'en'|'de'} locale
 * @param {string} path e.g. "/lexikon/koldm#notes" or "/"
 * @returns {string}
 */
export function linkFor(locale, path) {
	const raw = String(path ?? '/');
	if (raw.startsWith('http') || raw.startsWith('#')) return raw;

	const [pathAndQuery, hash = ''] = raw.split('#');
	const [pathPart, query = ''] = pathAndQuery.split('?');
	const clean = pathPart || '/';
	const segments = clean.split('/').filter(Boolean);

	// Drop a leading locale prefix (in any language) so paths from the other
	// tree translate cleanly.
	if (segments[0] === 'de' || segments[0] === 'en') segments.shift();

	const translated = segments.map((seg) => {
		const key = SEGMENT_TO_KEY[seg];
		if (!key) return seg;
		// Known file routes keep their extension; unknown files (api.md) are language-neutral.
		return pathFor(key, locale, seg.endsWith('.md') && FILE_KEYS.has(key));
	});

	const prefix = locale === 'de' ? '/de' : '';
	const joined = translated.length ? '/' + translated.join('/') : '/';
	const out = prefix + joined + (query ? `?${query}` : '');
	return hash ? `${out}#${hash}` : out;
}

/**
 * True when the given pathname belongs to the German tree.
 * @param {string} [pathname]
 * @returns {boolean}
 */
export function isDePath(pathname) {
	const p = String(pathname ?? '');
	return p === '/de' || p.startsWith('/de/');
}

/** @param {string} pathname */
export function localeFromPath(pathname) {
	return isDePath(pathname) ? 'de' : DEFAULT_LOCALE;
}

/**
 * Language-neutral copy of a localized path: strips the locale prefix and
 * canonicalizes all known slugs to their canonical English form. Used to look
 * up a route's canonical identity regardless of locale.
 * @param {string} pathname
 * @returns {string}
 */
export function canonicalize(pathname) {
	const [pathPart, hash = ''] = String(pathname ?? '/').split('#');
	const segments = pathPart.split('/').filter(Boolean);
	if (segments[0] === 'de' || segments[0] === 'en') segments.shift();
	const canonical = segments.map((seg) => {
		const key = SEGMENT_TO_KEY[seg];
		if (!key) return seg;
		return pathFor(key, DEFAULT_LOCALE, seg.endsWith('.md') && FILE_KEYS.has(key));
	});
	const joined = canonical.length ? '/' + canonical.join('/') : '/';
	return hash ? `${joined}#${hash}` : joined;
}

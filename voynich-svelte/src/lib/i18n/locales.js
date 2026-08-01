/**
 * Locale configuration. English is the default language; German is served
 * under the /de/ path prefix (see link.js / hooks.server.js).
 */

export const DEFAULT_LOCALE = 'en';

/** @type {string[]} */
export const SUPPORTED_LOCALES = ['en', 'de'];

/** @type {Record<string, { code: string, label: string, htmlLang: string }>} */
export const LOCALE_META = {
	en: { code: 'en', label: 'English', htmlLang: 'en' },
	de: { code: 'de', label: 'Deutsch', htmlLang: 'de' },
};

/** @param {string} [locale] @returns {boolean} */
export function isSupported(locale) {
	return typeof locale === 'string' && SUPPORTED_LOCALES.includes(locale);
}

/**
 * Normalize an arbitrary language tag to a supported locale.
 * "de-AT", "de" → 'de'; everything else → 'en'.
 * @param {string} [tag]
 * @returns {'en'|'de'}
 */
export function normalizeLocale(tag) {
	const l = String(tag ?? '').toLowerCase().trim();
	if (l.startsWith('de')) return 'de';
	return DEFAULT_LOCALE;
}

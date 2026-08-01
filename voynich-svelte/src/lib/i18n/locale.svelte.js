import { DEFAULT_LOCALE, normalizeLocale } from './locales.js';
import { linkFor } from './link.js';
import { t } from './messages.js';

/**
 * Reactive current-locale store (module-level $state).
 * The root layout syncs this from $page.data.locale (set by hooks /
 * +layout.server.js); components read it reactively and use `link()` for
 * localized hrefs.
 */

/** @type {'en'|'de'} */
let _locale = $state(DEFAULT_LOCALE);

/** @param {string} l */
export function setLocale(l) {
	_locale = normalizeLocale(l);
}

/** @returns {'en'|'de'} */
export function getLocale() {
	return _locale;
}

/**
 * Localized href for the current locale. See link.js.
 * @param {string} path
 * @returns {string}
 */
export function link(path) {
	return linkFor(_locale, path);
}

/**
 * Translate a message key for the current locale. Shorthand for
 * `t(getLocale(), key, vars)`.
 * @param {string} key
 * @param {Record<string, string | number>} [vars]
 * @returns {string}
 */
export function tt(key, vars) {
	return t(_locale, key, vars);
}

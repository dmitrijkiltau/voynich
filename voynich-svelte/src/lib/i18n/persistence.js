import { browser } from '$app/environment';
import { DEFAULT_LOCALE, isSupported, normalizeLocale } from './locales.js';
import { isDePath } from './link.js';

export const LOCALE_COOKIE = 'voynich_lang';
export const LOCALE_STORAGE_KEY = 'voynich_lang';
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year

/**
 * Resolve the locale for a request/visit.
 * Precedence: URL path (/de/...) → stored preference → Accept-Language → default.
 *
 * @param {{ pathname?: string, cookie?: ?string, acceptLanguage?: ?string }} input
 * @returns {'en'|'de'}
 */
export function resolveLocale({ pathname, cookie, acceptLanguage } = {}) {
	if (isDePath(pathname)) return 'de';
	const stored = normalizeLocale(cookie ?? undefined);
	if (stored !== DEFAULT_LOCALE) return stored;
	const al = String(acceptLanguage ?? '').toLowerCase();
	if (al.startsWith('de')) return 'de';
	return DEFAULT_LOCALE;
}

/** @returns {string | null} */
export function getStoredLocale() {
	if (!browser) return null;
	try {
		const ls = localStorage.getItem(LOCALE_STORAGE_KEY);
		if (ls && isSupported(ls)) return ls;
	} catch {
		// ignore storage errors
	}
	const match = document.cookie.split('; ').find((c) => c.startsWith(LOCALE_COOKIE + '='));
	if (match) {
		const value = decodeURIComponent(match.split('=')[1]);
		if (isSupported(value)) return value;
	}
	return null;
}

/**
 * Persist the language preference (localStorage + cookie for SSR consistency).
 * @param {'en'|'de'} locale
 */
export function persistLocale(locale) {
	if (!browser) return;
	try {
		localStorage.setItem(LOCALE_STORAGE_KEY, locale);
	} catch {
		// ignore storage errors
	}
	document.cookie = `${LOCALE_COOKIE}=${encodeURIComponent(locale)}; path=/; max-age=${COOKIE_MAX_AGE}; samesite=lax`;
}

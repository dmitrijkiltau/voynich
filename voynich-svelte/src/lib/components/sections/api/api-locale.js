/**
 * `?locale=en|de` of the API routes that return texts and labels; default `en`.
 * @param {URL} url
 * @returns {'en'|'de'|null} null for any other value (answer with 400)
 */
export function apiLocale(url) {
	const locale = url.searchParams.get('locale') ?? 'en';
	return locale === 'en' || locale === 'de' ? locale : null;
}

export const LOCALE_ERROR = { error: 'locale must be en or de' };

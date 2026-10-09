import { linkFor, isDePath } from '$lib/i18n/link.js';
import { LOCALE_COOKIE, resolveLocale } from '$lib/i18n/persistence.js';

/**
 * @param {string} header Raw Cookie header.
 * @param {string} name
 * @returns {string | null}
 */
function parseCookie(header, name) {
	const m = String(header ?? '').match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
	return m ? decodeURIComponent(m[1]) : null;
}

/** @param {Request} request */
function isGermanBrowser(request) {
	return String(request.headers.get('accept-language') ?? '').toLowerCase().startsWith('de');
}

// Old German root slugs are now served under /de/. Permanent redirects keep
// existing bookmarks and external links working.
const OLD_ROOT_REDIRECTS = [
	['/lexikon', '/de/lexikon'],
	['/grammatik', '/de/grammatik'],
	['/methodik', '/de/methodik'],
	['/validierung', '/de/validierung'],
	['/voynich-entzifferungssystem', '/de/voynich-entzifferungssystem'],
	['/voynich-entzifferungssystem.md', '/de/voynich-entzifferungssystem.md'],
	['/validierung.md', '/de/validierung.md'],
];

// Paths that have a German twin under /de/. /api/* JSON endpoints and static
// assets stay language-neutral at the root and are excluded.
const KNOWN_PAGE_PREFIXES = [
	'/folios', '/lexicon', '/lexikon', '/grammar', '/grammatik',
	'/methodology', '/methodik', '/validation', '/validierung',
	'/decipherment-system', '/voynich-entzifferungssystem', '/api', '/folio', '/bifolio',
];
const KNOWN_PAGE_EXACT = [
	'/api.md', '/validation.md', '/validierung.md',
	'/decipherment-system.md', '/voynich-entzifferungssystem.md', '/llms.txt',
];

/** @param {string} path */
function isKnownPage(path) {
	if (path === '/') return true;
	if (path.startsWith('/api/')) return false; // JSON endpoints stay at root
	if (path.startsWith('/folios/images/') || path.startsWith('/folios/thumbs/')) return false;
	if (/\.(png|jpe?g|webp|gif|svg|ico|woff2?|css|js|xml)$/i.test(path)) return false;
	if (KNOWN_PAGE_EXACT.includes(path)) return true;
	return KNOWN_PAGE_PREFIXES.some((p) => path === p || path.startsWith(p + '/'));
}

/** @type {import('@sveltejs/kit').Handle} */
export async function handle({ event, resolve }) {
	const url = event.url;
	const path = url.pathname;
	const cookieHeader = event.request.headers.get('cookie') ?? '';
	const cookie = parseCookie(cookieHeader, LOCALE_COOKIE);

	// Renamed sitemap endpoint keeps the old URL working.
	if (path === '/lexikon-sitemap.xml') {
		return new Response(null, { status: 301, headers: { location: '/lexicon-sitemap.xml' } });
	}

	// 1) Old German root slugs → permanent redirect to the /de/ tree.
	for (const [from, to] of OLD_ROOT_REDIRECTS) {
		if (path === from) {
			return new Response(null, { status: 301, headers: { location: to + url.search } });
		}
		if (path.startsWith(from + '/')) {
			return new Response(null, { status: 301, headers: { location: to + path.slice(from.length) + url.search } });
		}
	}

	// 2) First-visit detection: German browser without a stored preference is
	//    routed to the /de/ twin (and the preference is persisted for SSR).
	if (!cookie && !isDePath(path) && isGermanBrowser(event.request) && isKnownPage(path)) {
		const target = linkFor('de', path);
		if (target !== path) {
			return new Response(null, {
				status: 307,
				headers: {
					location: target + url.search,
					'set-cookie': `${LOCALE_COOKIE}=de; path=/; max-age=31536000; samesite=lax`,
				},
			});
		}
	}

	event.locals.locale = resolveLocale({
		pathname: path,
		cookie,
		acceptLanguage: event.request.headers.get('accept-language'),
	});

	const response = await resolve(event);
	if (event.locals.locale) response.headers.set('content-language', event.locals.locale);
	return response;
}

import { json } from '@sveltejs/kit';
import { API_CATEGORIES } from '$lib/components/sections/api/api.data.js';
import { suggestApiPath } from '$lib/components/sections/api/api-suggest.js';

/** Documented endpoint paths, the same list the API docs show. */
const PATTERNS = API_CATEGORIES.flatMap((category) => category.endpoints.map((endpoint) => endpoint.path));

/**
 * Unknown /api/* paths answer with a JSON 404 instead of the HTML error page,
 * like every other API error, plus the closest documented endpoint. Real
 * endpoints are more specific routes and always take precedence over this
 * rest parameter.
 * @type {import('./$types').RequestHandler}
 */
export function fallback({ url }) {
	const didYouMean = suggestApiPath(url.pathname, PATTERNS);
	return json(
		{
			error: `Unknown API endpoint: ${url.pathname}`,
			...(didYouMean ? { didYouMean } : {}),
			docs: '/api.md',
		},
		{ status: 404, headers: { 'Access-Control-Allow-Origin': '*' } },
	);
}

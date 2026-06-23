import { LEXICON } from '$lib/index.js';

/** @type {import('./$types').RequestHandler} */
export function GET({ url }) {
	const origin = url.origin;
	const lastmod = new Date().toISOString().slice(0, 10);

	const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${LEXICON.map(
	(entry) => `  <url>
    <loc>${origin}/lexikon/${entry.eva}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.5</priority>
  </url>`
).join('\n')}
</urlset>
`;

	return new Response(body, {
		headers: {
			'content-type': 'application/xml; charset=utf-8',
			'Access-Control-Allow-Origin': '*'
		},
	});
}

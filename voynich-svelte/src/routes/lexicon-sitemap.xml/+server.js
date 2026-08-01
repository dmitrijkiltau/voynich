import { LEXICON } from '$lib/index.js';

/**
 * Lexicon sitemap — one entry per lexem (language-neutral EVA slug), with both
 * language URLs marked via hreflang alternates.
 * @type {import('./$types').RequestHandler}
 */
export function GET({ url }) {
	const origin = url.origin;
	const lastmod = new Date().toISOString().slice(0, 10);

	const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${LEXICON.map(
	(entry) => `  <url>
    <loc>${origin}/lexicon/${entry.eva}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.5</priority>
    <xhtml:link rel="alternate" hreflang="en" href="${origin}/lexicon/${entry.eva}" />
    <xhtml:link rel="alternate" hreflang="de" href="${origin}/de/lexikon/${entry.eva}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${origin}/lexicon/${entry.eva}" />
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

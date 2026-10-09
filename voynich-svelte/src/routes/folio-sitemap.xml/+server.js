import { BIFOLIOS } from '$lib/components/sections/folios/bifolio.server.js';

/**
 * Folio sitemap — one entry per folio and per bifolio (language-neutral
 * slugs), with both language URLs marked via hreflang alternates.
 */
const folioModules = import.meta.glob('../../lib/folios/*.json', { eager: true });

/** @type {string[]} */
const folioSlugs = Object.keys(folioModules)
	.map((p) => p.split('/').pop()?.replace('.json', '') ?? '')
	.filter(Boolean);

/** @type {string[]} */
const paths = [...folioSlugs.map((slug) => `/folio/${slug}`), ...BIFOLIOS.map((b) => `/bifolio/${b.id}`)];

/** @type {import('./$types').RequestHandler} */
export function GET({ url }) {
	const origin = url.origin;
	const lastmod = new Date().toISOString().slice(0, 10);

	const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${paths
	.map(
		(path) => `  <url>
    <loc>${origin}${path}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.6</priority>
    <xhtml:link rel="alternate" hreflang="en" href="${origin}${path}" />
    <xhtml:link rel="alternate" hreflang="de" href="${origin}/de${path}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${origin}${path}" />
  </url>`
	)
	.join('\n')}
</urlset>
`;

	return new Response(body, {
		headers: {
			'content-type': 'application/xml; charset=utf-8',
			'Access-Control-Allow-Origin': '*'
		},
	});
}

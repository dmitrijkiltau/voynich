/** @type {import('./$types').RequestHandler} */
export function GET({ url }) {
	const origin = url.origin;
	const lastmod = new Date().toISOString().slice(0, 10);

	const sitemaps = [
		`${origin}/pages-sitemap.xml`,
		`${origin}/folio-sitemap.xml`,
		`${origin}/lexicon-sitemap.xml`,
	];

	const body = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemaps
	.map(
		(loc) => `  <sitemap>
    <loc>${loc}</loc>
    <lastmod>${lastmod}</lastmod>
  </sitemap>`
	)
	.join('\n')}
</sitemapindex>
`;

	return new Response(body, {
		headers: {
			'content-type': 'application/xml; charset=utf-8',
			'Access-Control-Allow-Origin': '*'
		},
	});
}

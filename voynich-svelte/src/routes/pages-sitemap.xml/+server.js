/**
 * Page sitemap — bilingual (EN root, DE under /de/), each pair marked with
 * hreflang alternates and a canonical link.
 * @type {import('./$types').RequestHandler}
 */
export function GET({ url }) {
	const origin = url.origin;
	const lastmod = new Date().toISOString().slice(0, 10);

	/** @type {Array<{ en: string, de: string, changefreq: string, priority: string }>} */
	const pagePairs = [
		{ en: '/', de: '/de', changefreq: 'daily', priority: '1.0' },
		{ en: '/folios', de: '/de/folios', changefreq: 'daily', priority: '0.9' },
		{ en: '/translator', de: '/de/uebersetzer', changefreq: 'weekly', priority: '0.9' },
		{ en: '/lexicon', de: '/de/lexikon', changefreq: 'weekly', priority: '0.9' },
		{ en: '/grammar', de: '/de/grammatik', changefreq: 'weekly', priority: '0.8' },
		{ en: '/methodology', de: '/de/methodik', changefreq: 'weekly', priority: '0.8' },
		{ en: '/validation', de: '/de/validierung', changefreq: 'weekly', priority: '0.8' },
		{ en: '/archive', de: '/de/archiv', changefreq: 'monthly', priority: '0.5' },
		{ en: '/decipherment-system', de: '/de/voynich-entzifferungssystem', changefreq: 'daily', priority: '0.8' },
		{ en: '/decipherment-system.md', de: '/de/voynich-entzifferungssystem.md', changefreq: 'daily', priority: '0.7' },
		{ en: '/validation.md', de: '/de/validierung.md', changefreq: 'weekly', priority: '0.7' },
		{ en: '/api', de: '/de/api', changefreq: 'daily', priority: '0.6' },
		{ en: '/api.md', de: '/de/api.md', changefreq: 'daily', priority: '0.6' },
		{ en: '/llms.txt', de: '/de/llms.txt', changefreq: 'daily', priority: '0.6' },
	];

	/** @type {(p: { en: string, de: string, changefreq: string, priority: string }) => string} */
	const page = (p) =>
		`  <url>
    <loc>${origin}${p.en}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority}</priority>
    <xhtml:link rel="alternate" hreflang="en" href="${origin}${p.en}" />
    <xhtml:link rel="alternate" hreflang="de" href="${origin}${p.de}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${origin}${p.en}" />
  </url>`;

	const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${pagePairs.map(page).join('\n')}
</urlset>
`;

	return new Response(body, {
		headers: {
			'content-type': 'application/xml; charset=utf-8',
			'Access-Control-Allow-Origin': '*'
		},
	});
}

import { generateArchiveMarkdown } from '$lib/components/sections/archive/archive-export.js';

export function GET() {
	const md = generateArchiveMarkdown('en');
	return new Response(md, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Content-Disposition': 'inline; filename="archive-system.md"',
			'Access-Control-Allow-Origin': '*',
			'X-Robots-Tag': 'noindex, follow',
		},
	});
}

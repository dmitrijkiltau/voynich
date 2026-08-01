import { generateMarkdown } from '$lib/markdown-export.js';

export function GET() {
	const md = generateMarkdown('en');
	return new Response(md, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Content-Disposition': 'inline; filename="decipherment-system.md"',
			'Access-Control-Allow-Origin': '*',
		},
	});
}

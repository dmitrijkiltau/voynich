import { generateMarkdown } from '$lib/markdown-export.js';

export function GET() {
	const md = generateMarkdown('de');
	return new Response(md, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Content-Disposition': 'inline; filename="voynich-entzifferungssystem.md"',
			'Access-Control-Allow-Origin': '*',
		},
	});
}

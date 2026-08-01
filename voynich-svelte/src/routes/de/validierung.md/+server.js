import { generateValidationMarkdown } from '$lib/markdown-export.js';

export function GET() {
	const md = generateValidationMarkdown('de');
	return new Response(md, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Content-Disposition': 'inline; filename="validierung.md"',
			'Access-Control-Allow-Origin': '*',
		},
	});
}

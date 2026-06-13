import { generateMarkdown } from '$lib/markdown-export.js';
import { renderMarkdown } from '$lib/render-markdown.js';

export function load() {
	const md = generateMarkdown();
	const { html, headings } = renderMarkdown(md);
	return { html, headings };
}

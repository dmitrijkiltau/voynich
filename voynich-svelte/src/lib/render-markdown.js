import { Marked } from 'marked';

/** @param {string} text — raw heading text (may contain HTML from marked inline parsing) */
export function slugify(text) {
	return text
		.replace(/<[^>]+>/g, '')
		.toLowerCase()
		.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
		.replace(/[→←↑↓·•★☆✦—–]/g, '-')
		.replace(/[^a-z0-9-]/g, '')
		.replace(/-+/g, '-')
		.replace(/^-+|-+$/g, '');
}

/**
 * Render markdown to HTML, injecting anchor links into headings.
 * Returns { html, headings } where headings is the ordered list of
 * { depth, text, id } objects for building a nav.
 * @param {string} md
 * @returns {{ html: string, headings: Array<{depth: number, text: string, id: string}> }}
 */
export function renderMarkdown(md) {
	/** @type {Array<{depth: number, text: string, id: string}>} */
	const headings = [];
	/** @type {Record<string, number>} */
	const idCount = {};

	const instance = new Marked({
		renderer: {
			link({ href, title: t, text }) {
				const isExternal = href?.startsWith('http');
				const titleAttr = t ? ` title="${t}"` : '';
				const target = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
				return `<a href="${href}"${titleAttr}${target}>${text}</a>`;
			},
			heading({ text, depth }) {
				const stripped = text.replace(/<[^>]+>/g, '').replace(/\s*\([^)]*\)/g, '').trim();
				const base = slugify(stripped);
				const id = idCount[base] ? `${base}-${idCount[base]++}` : (idCount[base] = 1, base);
				headings.push({ depth, text: stripped, id });
				return `<h${depth} id="${id}"><a class="anchor" href="#${id}" aria-hidden="true">#</a>${text}</h${depth}>\n`;
			},
		},
	});

	// Wide tables scroll inside their own box instead of widening the page on small screens.
	const html = String(instance.parse(md))
		.replaceAll('<table>', '<div class="table-wrap"><table>')
		.replaceAll('</table>', '</table></div>');
	return { html, headings };
}

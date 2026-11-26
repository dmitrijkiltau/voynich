import { buildDocumentData } from '$lib/voynich-document.data.js';
import { generatePartAMarkdown } from '$lib/markdown-export.js';
import { renderMarkdown } from '$lib/render-markdown.js';
import { localeFromPath } from '$lib/i18n/link.js';

/**
 * Part A (model-independent findings) is rendered from the same Markdown the export
 * serves, one level down: the page title is the h1, the parts are h2, their sections h3
 * and the entries inside a section h4.
 */
export function load({ url }) {
  const locale = localeFromPath(url.pathname);
  const md = generatePartAMarkdown(locale).replace(/^(#{1,3}) /gm, '#$1 ');
  return { ...buildDocumentData(locale), partAHtml: renderMarkdown(md).html };
}

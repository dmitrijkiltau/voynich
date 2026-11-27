import { STATS, getStats } from '$lib/index.js';
import { generateFindingsMarkdown } from '$lib/markdown-export.js';
import { findingsContent } from '$lib/components/sections/decipherment/system-findings.content.js';
import { renderMarkdown } from '$lib/render-markdown.js';
import { localeFromPath } from '$lib/i18n/link.js';

/**
 * System document page loader, shared by /decipherment-system and
 * /de/voynich-entzifferungssystem (both route files re-export `load`). The body is
 * rendered from the same Markdown the export serves; the page title is the h1, the
 * document's sections are h2.
 * @param {{ url: URL }} event
 */
export function load({ url }) {
  const locale = localeFromPath(url.pathname);
  const { html, headings } = renderMarkdown(generateFindingsMarkdown(locale));
  return {
    version: STATS.version,
    date: getStats(locale).date,
    foliosAll: STATS.foliosAll,
    intro: findingsContent(locale).intro,
    html,
    toc: headings.filter((h) => h.depth === 2).map((h) => ({ id: h.id, label: h.text })),
  };
}

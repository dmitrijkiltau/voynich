import { buildArchiveDocumentData } from '$lib/components/sections/archive/archive-document.data.js';
import { localeFromPath } from '$lib/i18n/link.js';

/**
 * Archive system document loader, shared by /archive/system and /de/archiv/system
 * (both route files re-export `load`).
 * @param {{ url: URL }} event
 */
export function load({ url }) {
  return buildArchiveDocumentData(localeFromPath(url.pathname));
}

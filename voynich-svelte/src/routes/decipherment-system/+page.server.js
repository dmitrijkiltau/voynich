import { buildDocumentData } from '$lib/voynich-document.data.js';
import { localeFromPath } from '$lib/i18n/link.js';

export function load({ url }) {
  return buildDocumentData(localeFromPath(url.pathname));
}

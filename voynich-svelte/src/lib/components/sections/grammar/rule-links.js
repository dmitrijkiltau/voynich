import { linkFor } from '$lib/i18n/link.js';
import { RULES } from './grammar-rules.data.js';

const RULE_IDS = new Set(RULES.map((/** @type {{ id: string }} */ r) => r.id));

/**
 * Turns rule-code mentions (e.g. "R45", "R52a") into links to their detail
 * page — only for known ids, so an unrecognized "R…" token is left as plain
 * text rather than becoming a dead link.
 * @param {string | undefined} text
 * @param {'en'|'de'} locale
 * @returns {string}
 */
export function linkifyRules(text, locale) {
  if (!text) return '';
  return text.replace(/\bR\d+[a-z]?\b/g, (id) =>
    RULE_IDS.has(id) ? `<a class="rule-link" href="${linkFor(locale, `/grammar/${id}`)}">${id}</a>` : id
  );
}

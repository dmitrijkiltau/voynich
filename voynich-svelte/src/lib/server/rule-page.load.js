import { LEXICON, RULES } from '$lib/index.js';
import { error } from '@sveltejs/kit';
import { getLexiconRules } from '$lib/components/sections/lexicon/lexicon.data.js';
import { buildEvidenceRows } from '$lib/components/sections/grammar/grammar.meta.js';
import { linkFor } from '$lib/i18n/link.js';
import { t } from '$lib/i18n/messages.js';

/**
 * Grammar rule page loader, shared by /grammar/[rule] and /de/grammatik/[rule]
 * (both route files re-export `load`).
 */

/** @param {string} html */
function stripTags(html) {
	return html.replace(/<[^>]+>/g, '');
}

/** @param {import('@sveltejs/kit').ServerLoadEvent<{ rule: string }>} event */
export function load({ params, locals }) {
	const { rule: ruleId } = params;
	const locale = locals.locale;
	const idx = RULES.findIndex((/** @type {{ id: string }} */ r) => r.id === ruleId);

	if (idx === -1) {
		error(404, t(locale, 'rulePage.notFoundId', { id: ruleId }));
	}

	const rule = RULES[idx];
	const prev = idx > 0 ? RULES[idx - 1] : null;
	const next = idx < RULES.length - 1 ? RULES[idx + 1] : null;

	const citingLexicon = LEXICON.filter((/** @type {any} */ e) => getLexiconRules(e).includes(rule.id));

	const evidenceRows = buildEvidenceRows(rule.folioEvidence);
	const evidenceRowCount = evidenceRows.reduce((n, g) => n + Math.max(1, g.rows.length), 0);

	return {
		rule,
		prev: prev ? { href: linkFor(locale, '/grammar/' + prev.id), label: prev.id, subtitle: stripTags(prev.focus) } : null,
		next: next ? { href: linkFor(locale, '/grammar/' + next.id), label: next.id, subtitle: stripTags(next.focus) } : null,
		citingLexicon,
		evidenceRows,
		evidenceRowCount,
		manualEvidenceNote: rule.notes || null,
	};
}

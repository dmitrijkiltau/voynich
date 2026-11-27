import { LEXICON, RULES } from '$lib/components/sections/archive/model.js';
import { error } from '@sveltejs/kit';
import { getLexiconRules } from '$lib/components/sections/lexicon/lexicon.data.js';
import { buildEvidenceRows, ruleRefs } from '$lib/components/sections/grammar/grammar.meta.js';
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

/** @type {Set<string>} */
const RULE_IDS = new Set(RULES.map((/** @type {any} */ r) => r.id));

/** @param {any} rule */
const ruleText = (rule) => [rule.focus, rule.syntax, rule.notes].join(' ');

/** rule id → ids of the rules its own text mentions (computed once per server start). */
const MENTIONS = new Map(RULES.map((/** @type {any} */ r) => [r.id, ruleRefs(ruleText(r)).filter(id => id !== r.id && RULE_IDS.has(id))]));

/**
 * Rules related to `rule`: ones its text mentions, ones whose text mentions it,
 * and ones sharing diagnostic tokens. Ordered by rule id.
 * @param {any} rule
 */
function relatedRules(rule) {
	const tokens = new Set(rule.tokens ?? []);
	/** @type {Map<string, { id: string, focus: string, mentions: boolean, mentionedBy: boolean, tokens: string[] }>} */
	const related = new Map();
	const get = (/** @type {any} */ other) => {
		if (!related.has(other.id)) related.set(other.id, { id: other.id, focus: stripTags(other.focus), mentions: false, mentionedBy: false, tokens: [] });
		return /** @type {NonNullable<ReturnType<typeof related.get>>} */ (related.get(other.id));
	};
	for (const other of RULES) {
		if (other.id === rule.id) continue;
		if (MENTIONS.get(rule.id)?.includes(other.id)) get(other).mentions = true;
		if (MENTIONS.get(other.id)?.includes(rule.id)) get(other).mentionedBy = true;
		const shared = (other.tokens ?? []).filter((/** @type {string} */ tok) => tokens.has(tok));
		if (shared.length) get(other).tokens = shared;
	}
	return [...related.values()].sort((a, b) => RULES.findIndex((/** @type {any} */ r) => r.id === a.id) - RULES.findIndex((/** @type {any} */ r) => r.id === b.id));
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

	// Only what the entry table shows — R43 alone is cited by 400+ entries.
	const citingLexicon = LEXICON
		.filter((/** @type {any} */ e) => getLexiconRules(e).includes(rule.id))
		.map((/** @type {any} */ e) => ({ eva: e.eva, heb: e.heb ?? '', de: e.de ?? '', stars: e.confidenceStars ?? 0, candidate: !!e.candidate }))
		.sort((a, b) => a.eva.localeCompare(b.eva));

	const evidenceRows = buildEvidenceRows(rule.folioEvidence);
	const evidenceRowCount = evidenceRows.reduce((n, g) => n + Math.max(1, g.rows.length), 0);

	return {
		// Only the fields the page renders: folioEvidence / evidence would ship the same
		// citations a second and third time next to evidenceRows.
		rule: {
			id: rule.id,
			corpus: rule.corpus ?? null,
			focus: rule.focus,
			syntax: rule.syntax,
			notes: rule.notes ?? '',
			confidenceStars: rule.confidenceStars ?? 0,
			status: rule.status,
			r43: rule.r43,
			folioCount: rule.folioCount,
			tokens: rule.tokens ?? [],
		},
		prev: prev ? { href: linkFor(locale, '/grammar/' + prev.id), label: prev.id, subtitle: stripTags(prev.focus) } : null,
		next: next ? { href: linkFor(locale, '/grammar/' + next.id), label: next.id, subtitle: stripTags(next.focus) } : null,
		position: { index: idx, total: RULES.length },
		related: relatedRules(rule),
		citingLexicon,
		evidenceRows,
		evidenceRowCount,
		manualEvidenceNote: rule.notes || null,
	};
}

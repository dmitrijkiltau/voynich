export const CORPUS_CHIPS = /** @type {Array<{ corpus: 'A' | 'B' | 'AB', variant: 'blue' | 'green' | 'gold' }>} */ ([
  { corpus: 'A',  variant: 'blue'  },
  { corpus: 'B',  variant: 'green' },
  { corpus: 'AB', variant: 'gold'  },
]);

export const CITATION_LIMIT     = 4;
export const FOLIO_DISPLAY_LIMIT = 15;

/**
 * Replace semicolons outside of parentheses with line breaks.
 * @param {string} syntax
 * @returns {string}
 */
export function parseSyntax(syntax) {
	let depth = 0;
	let result = '';
	for (let char of syntax) {
		if (char === '(') depth++;
		else if (char === ')') depth--;
		else if (char === ';' && depth === 0) {
			result += '<br>';
			continue;
		}
		result += char;
	}
	return result;
}

/** Rule ids as they appear in rule prose: R40, R52a … */
export const RULE_REF_RE = /\bR\d+[a-z]?\b/g;

/**
 * Rule ids mentioned in a rule text (HTML allowed), in order of first mention.
 * @param {string | null | undefined} text
 * @returns {string[]}
 */
export function ruleRefs(text) {
	return [...new Set(String(text ?? '').replace(/<[^>]+>/g, ' ').match(RULE_REF_RE) ?? [])];
}

/**
 * Turns rule ids mentioned in rule prose (HTML allowed) into links. Only text
 * outside tags and outside existing links is touched; unknown ids and `selfId`
 * stay plain text.
 * @param {string | null | undefined} html
 * @param {(id: string) => string | null} hrefFor link target, or null for ids that should stay plain
 * @param {string} [selfId]
 * @returns {string}
 */
export function linkRuleRefs(html, hrefFor, selfId = '') {
	let inLink = 0;
	return String(html ?? '').split(/(<[^>]+>)/).map((part) => {
		if (part.startsWith('<')) {
			if (/^<a[\s>]/i.test(part)) inLink++;
			else if (/^<\/a>/i.test(part)) inLink = Math.max(0, inLink - 1);
			return part;
		}
		if (inLink) return part;
		return part.replace(RULE_REF_RE, (id) => {
			const href = id === selfId ? null : hrefFor(id);
			return href ? `<a class="rule-ref" href="${href}">${id}</a>` : id;
		});
	}).join('');
}

/**
 * Split a string on top-level "; " separators (semicolons not nested inside
 * parentheses) — same depth-tracking approach as parseSyntax(), but collects
 * segments instead of inserting line breaks.
 * @param {string} s
 * @returns {string[]}
 */
function splitTopLevel(s) {
	let depth = 0;
	let current = '';
	const out = [];
	for (const char of s) {
		if (char === '(') depth++;
		else if (char === ')') depth--;
		else if (char === ';' && depth === 0) {
			out.push(current.trim());
			current = '';
			continue;
		}
		current += char;
	}
	if (current.trim()) out.push(current.trim());
	return out.filter(Boolean);
}

// Position label: short, no whitespace/colon, must contain a digit — rejects long
// prose clauses (manual notes) that happen to contain an early colon.
const SUBCITATION_LABEL_RE = /^([^\s:]{1,8}):\s*([\s\S]+)$/;
const SUBCITATION_RATIO_RE = /^([\s\S]*?)\s*\((\d+)\s*\/\s*(\d+)\)\s*$/;

/** @typedef {{ label?: string, text: string, agreed?: number, total?: number }} SubCitation */

/**
 * Parse one top-level sub-citation chunk into an optional short position label
 * (e.g. "P1.5", "T1.6"), the citation text, and an optional agreed/total
 * transcriber-agreement ratio. Tolerant of the `<label>: <text> (<agreed>/<total>)`
 * shape produced by several AUTO_RULE_EVIDENCE templates (R11, R58, R15, R19);
 * degrades gracefully to `{ text: chunk }` for other templates and for free-form
 * manual per-folio notes.
 * @param {string} chunk
 * @returns {SubCitation}
 */
export function parseSubCitation(chunk) {
	let rest = chunk;
	let label;
	const m = chunk.match(SUBCITATION_LABEL_RE);
	if (m && /\d/.test(m[1])) {
		label = m[1];
		rest = m[2];
	}
	const r = rest.match(SUBCITATION_RATIO_RE);
	if (r) return { label, text: r[1], agreed: +r[2], total: +r[3] };
	return { label, text: rest };
}

/** @typedef {{ folio: string, rows: SubCitation[], quality: 'strong'|'mixed'|'weak'|null }} FolioEvidenceGroup */

/**
 * Classify a folio's overall transcriber-agreement quality from its parsed rows'
 * agreed/total ratios (rows without a ratio are ignored). Used only for accent
 * styling of the folio's evidence card.
 * @param {SubCitation[]} rows
 * @returns {'strong'|'mixed'|'weak'|null}
 */
function folioQuality(rows) {
	const ratios = rows.filter(r => r.total).map(r => /** @type {number} */ (r.agreed) / /** @type {number} */ (r.total));
	if (!ratios.length) return null;
	const avg = ratios.reduce((a, b) => a + b, 0) / ratios.length;
	return avg >= 0.8 ? 'strong' : avg >= 0.5 ? 'mixed' : 'weak';
}

/**
 * Build per-folio evidence rows from raw folioEvidence pairs. Each folio's note
 * is split into its top-level sub-citations and parsed individually; a folio with
 * an empty note (membership-only evidence) yields an empty rows[] so the caller
 * can still render a bare folio row.
 * @param {{ folio: string, note: string }[]} folioEvidence
 * @returns {FolioEvidenceGroup[]}
 */
export function buildEvidenceRows(folioEvidence) {
	return folioEvidence.map(({ folio, note }) => {
		const rows = note ? splitTopLevel(note).map(parseSubCitation) : [];
		return { folio, rows, quality: folioQuality(rows) };
	});
}

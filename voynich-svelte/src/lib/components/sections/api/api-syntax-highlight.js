/**
 * Minimal, dependency-free syntax highlighting for the API doc code blocks.
 * Escapes HTML first, then wraps tokens in classed spans (tok-key, tok-string,
 * tok-number, tok-bool, tok-null, tok-comment).
 */

/** @param {string} raw */
function escapeHtml(raw) {
	return raw.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** @param {string} json */
export function highlightJson(json) {
	const escaped = escapeHtml(json);
	return escaped.replace(
		/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(?:true|false)\b|\bnull\b|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g,
		(match) => {
			if (/^"/.test(match)) {
				return `<span class="${/:$/.test(match) ? 'tok-key' : 'tok-string'}">${match}</span>`;
			}
			if (/^(?:true|false)$/.test(match)) return `<span class="tok-bool">${match}</span>`;
			if (match === 'null') return `<span class="tok-null">${match}</span>`;
			return `<span class="tok-number">${match}</span>`;
		}
	);
}

/** @param {string} code */
export function highlightBash(code) {
	const escaped = escapeHtml(code);
	return escaped
		.split('\n')
		.map((line) => {
			const commentIdx = line.indexOf('#');
			const body = commentIdx === -1 ? line : line.slice(0, commentIdx);
			const comment = commentIdx === -1 ? '' : line.slice(commentIdx);
			const withStrings = body
				.replace(/'([^']*)'/g, '<span class="tok-string">\'$1\'</span>')
				.replace(/"([^"]*)"/g, '<span class="tok-string">"$1"</span>')
				.replace(/^(\s*)(curl)\b/, '$1<span class="tok-key">$2</span>');
			return comment ? `${withStrings}<span class="tok-comment">${comment}</span>` : withStrings;
		})
		.join('\n');
}

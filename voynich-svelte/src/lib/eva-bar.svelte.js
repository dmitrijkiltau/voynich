let _text = $state('');
let _hidden = $state(false);

export const evaBar = {
	get text() { return _text; },
	set text(v) { _text = v; },
	get hidden() { return _hidden; },
	set hidden(v) { _hidden = v; },
	/** @param {string} word */
	insert(word) {
		const cur = _text;
		_text = cur + (cur && !cur.endsWith(' ') ? ' ' : '') + word + ' ';
	},
	/** @param {string} ch — append without word-boundary spaces (graphemes compose words) */
	insertChar(ch) {
		_text += ch;
	},
};

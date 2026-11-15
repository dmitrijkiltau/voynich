let _text = $state('');

export const evaBar = {
	get text() { return _text; },
	set text(v) { _text = v; },
};

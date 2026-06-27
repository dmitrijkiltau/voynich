let _open = $state(false);
/** @type {'lexicon' | 'rule' | null} */
let _type = $state(null);
/** @type {any} */
let _data = $state(null);
let _title = $state('');

export const contextPanel = {
	get open() { return _open; },
	get type() { return _type; },
	get data() { return _data; },
	get title() { return _title; },

	/** @param {{ eva: string, heb: string, de: string, confidenceStars?: number, morph?: string, rulesApplied?: string[], evidence?: string, corpusType?: string, folioCount?: number, anchorFolio?: string, layer?: string, register?: string, textFunc?: string, candidate?: boolean, note?: string, relatedTo?: { type: string, eva: string } }} entry */
	openLexicon(entry) {
		_type = 'lexicon';
		_data = entry;
		_title = entry.eva;
		_open = true;
	},

	/** @param {{ id: string, focus: string, syntax: string, evidence?: string, notes?: string, confidenceStars: number, corpus?: string, r43?: boolean, folioCount?: number, tokens?: string[] }} rule */
	openRule(rule) {
		_type = 'rule';
		_data = rule;
		_title = rule.id;
		_open = true;
	},

	close() {
		_open = false;
	},
};

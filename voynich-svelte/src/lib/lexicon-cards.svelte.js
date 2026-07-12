import { untrack } from 'svelte';

const STORAGE_KEY = 'lexiconPinnedCards';

/** @returns {any[]} */
function readPinned() {
	try {
		const raw = sessionStorage.getItem(STORAGE_KEY);
		return raw ? JSON.parse(raw) : [];
	} catch { return []; }
}

function persistPinned() {
	try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(_cards.filter(c => c.pinned).map(c => c.entry))); }
	catch { /* silent */ }
}

let _seq = 0;

/** @type {{ id: number, entry: any, pinned: boolean }[]} */
let _cards = $state(readPinned().map(entry => ({ id: ++_seq, entry, pinned: true })));

export const lexiconCards = {
	get all() { return _cards; },

	/** @param {{ eva: string }} entry */
	open(entry) {
		if (_cards.some(c => c.entry.eva === entry.eva)) return;
		_cards = [..._cards, { id: ++_seq, entry, pinned: false }];
	},

	/** @param {number} id */
	close(id) {
		_cards = _cards.filter(c => c.id !== id);
		persistPinned();
	},

	/** @param {number} id */
	togglePin(id) {
		_cards = _cards.map(c => c.id === id ? { ...c, pinned: !c.pinned } : c);
		persistPinned();
	},

	/** Drop all unpinned cards — call when the folio context changes. */
	pruneUnpinned() {
		_cards = untrack(() => _cards.filter(c => c.pinned));
	},
};

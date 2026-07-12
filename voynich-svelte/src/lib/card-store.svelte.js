import { untrack } from 'svelte';

/**
 * Creates a floating-card store: pinnable, multi-instance, sessionStorage-backed.
 * @param {{ storageKey: string, getKey: (item: any) => string }} options
 */
export function createCardStore({ storageKey, getKey }) {
	/** @returns {any[]} */
	function readPinned() {
		try {
			const raw = sessionStorage.getItem(storageKey);
			return raw ? JSON.parse(raw) : [];
		} catch { return []; }
	}

	function persistPinned() {
		try { sessionStorage.setItem(storageKey, JSON.stringify(_cards.filter(c => c.pinned).map(c => c.entry))); }
		catch { /* silent */ }
	}

	let _seq = 0;

	/** @type {{ id: number, entry: any, pinned: boolean }[]} */
	let _cards = $state(readPinned().map(entry => ({ id: ++_seq, entry, pinned: true })));

	return {
		get all() { return _cards; },

		/** @param {any} entry */
		open(entry) {
			if (_cards.some(c => getKey(c.entry) === getKey(entry))) return;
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

		/** Drop all unpinned cards — call when the surrounding context changes. */
		pruneUnpinned() {
			_cards = untrack(() => _cards.filter(c => c.pinned));
		},
	};
}

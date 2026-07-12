import { createCardStore } from './card-store.svelte.js';

export const lexiconCards = createCardStore({
	storageKey: 'lexiconPinnedCards',
	getKey: entry => entry.eva,
});

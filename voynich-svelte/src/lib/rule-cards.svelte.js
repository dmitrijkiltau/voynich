import { createCardStore } from './card-store.svelte.js';

export const ruleCards = createCardStore({
	storageKey: 'rulePinnedCards',
	getKey: rule => rule.id,
});

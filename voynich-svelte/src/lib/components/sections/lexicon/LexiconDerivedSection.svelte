<script>
	import { LEXICON_DERIVED } from '$lib';
	import { getLocale } from '$lib/i18n/locale.svelte.js';
	import { lexiconContent } from './lexicon.content.js';
	import { lexiconDerivedContent } from './lexicon-derived.content.js';
	import LexiconListSection from './LexiconListSection.svelte';

	let { onInsert } = $props();

	const C = $derived(lexiconContent(getLocale()));
	const S = $derived(lexiconDerivedContent(getLocale()));

	const TABLES = $derived.by(() => [
		{
			id: 'derived',
			title: C.tables.derived,
			rows: LEXICON_DERIVED.filter((/** @type {any} */ e) => !e.candidate),
			sortCols: [
				{ key: 'eva',             label: C.columns.eva },
				{ key: 'confidenceStars', label: C.columns.confidenceStars },
			],
		},
		{
			id: 'derived-candidates',
			title: C.tables.derivedCandidates,
			rows: LEXICON_DERIVED.filter((/** @type {any} */ e) => e.candidate),
			sortCols: [
				{ key: 'eva',             label: C.columns.eva },
				{ key: 'confidenceStars', label: C.columns.confidenceStars },
			],
		},
	]);

	/** @param {any} entry @param {string} chip */
	function matchChipFn(entry, chip) {
		if (!chip) return true;
		if (chip === 'op-/of-') {
			return String(entry.morph ?? '').includes('o- + p-') || String(entry.morph ?? '').includes('o- + f-');
		}
		if (chip.startsWith('-')) return entry.eva.endsWith(chip.slice(1));
		return String(entry.morph ?? '').startsWith(chip);
	}

	/** @param {any} entry */
	function searchFields(entry) {
		return [entry.eva, entry.morph, entry.heb, entry.de, entry.evidence, entry.register, entry.textFunc, entry.note, entry.relatedTo?.eva];
	}
</script>

<LexiconListSection
	sectionId="lexicon-derived"
	title={S.title}
	tables={TABLES}
	isDerived={true}
	{onInsert}
	{matchChipFn}
	{searchFields}
/>

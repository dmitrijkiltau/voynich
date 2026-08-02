<script>
	import { STEM_WORDS } from '$lib';
	import { getLocale } from '$lib/i18n/locale.svelte.js';
	import { lexiconContent } from './lexicon.content.js';
	import { lexiconStemsContent } from './lexicon-stems.content.js';
	import LexiconListSection from './LexiconListSection.svelte';

	let { onInsert } = $props();

	const C = $derived(lexiconContent(getLocale()));
	const S = $derived(lexiconStemsContent(getLocale()));

	const TABLES = $derived.by(() => [
		{
			id: 'stems',
			title: C.tables.stems,
			rows: STEM_WORDS.filter((/** @type {any} */ e) => !e.candidate),
			sortCols: [
				{ key: 'eva',             label: C.columns.eva },
				{ key: 'layer',           label: C.columns.layer },
				{ key: 'confidenceStars', label: C.columns.confidenceStars },
			],
		},
		{
			id: 'stems-candidates',
			title: C.tables.stemsCandidates,
			rows: STEM_WORDS.filter((/** @type {any} */ e) => e.candidate),
			sortCols: [
				{ key: 'eva',             label: C.columns.eva },
				{ key: 'layer',           label: C.columns.layer },
				{ key: 'confidenceStars', label: C.columns.confidenceStars },
			],
		},
	]);

	/** @param {any} entry @param {string} chip */
	function matchChipFn(entry, chip) {
		if (!chip) return true;
		if (chip === 'op-/of-') {
			return entry.eva.startsWith('op') || entry.eva.startsWith('of');
		}
		if (chip.startsWith('-')) return entry.eva.endsWith(chip.slice(1));
		return entry.eva.startsWith(chip.replace(/-$/, ''));
	}

	/** @param {any} entry */
	function searchFields(entry) {
		return [entry.eva, entry.heb, entry.de, entry.layer, entry.anchorFolio, entry.register, entry.textFunc, entry.note, entry.relatedTo?.eva];
	}
</script>

<LexiconListSection
	sectionId="lexicon-stems"
	title={S.title}
	tables={TABLES}
	isDerived={false}
	{onInsert}
	{matchChipFn}
	{searchFields}
	useLayerFilter
/>

<script>
	import Section from '$lib/components/Section.svelte';
	import StatGrid from '$lib/components/StatGrid.svelte';
	import MethodDisclosure from './MethodDisclosure.svelte';
	import { getLocale } from '$lib/i18n/locale.svelte.js';
	import { corpusSources } from './corpora.data.js';

	/**
	 * @typedef {Object} Props
	 * @property {string} id
	 * @property {string} title
	 * @property {string} intro - HTML
	 * @property {Array<{value: string, label: string}>} headline
	 * @property {string} methodNote
	 * @property {string} downloadHref
	 * @property {{title: string, downloadLabel: string, downloadNote: string, sourcesTitle: string}} reproduction
	 * @property {import('./corpora.data.js').CorpusKey[]} sourceKeys - reference corpora (corpora.data.js)
	 * @property {import('svelte').Snippet} [children] - the per-metric table blocks (differ per section)
	 */
	/** @type {Props} */
	let { id, title, intro, headline, methodNote, downloadHref, reproduction, sourceKeys, children } = $props();

	const sources = $derived(corpusSources(sourceKeys, getLocale()));
</script>

<Section {id}>
	<h2>{title}</h2>
	<p>{@html intro}</p>

	<StatGrid columns={4} items={headline} small tone="light" />

	{@render children?.()}

	<MethodDisclosure text={methodNote} />

	<h3>{reproduction.title}</h3>
	<a class="ref-download" href={downloadHref} download>
		{reproduction.downloadLabel}
	</a>
	<p class="ref-note">{reproduction.downloadNote}</p>

	<details class="ref-sources-wrap">
		<summary class="lbl-xs ref-sources-title disclosure">{reproduction.sourcesTitle} ({sources.length})</summary>
		<ul class="ref-sources">
			{#each sources as s (s.name)}
				<li><a href={s.href} target="_blank" rel="noopener noreferrer">{s.name}</a> · {s.license}</li>
			{/each}
		</ul>
	</details>
</Section>

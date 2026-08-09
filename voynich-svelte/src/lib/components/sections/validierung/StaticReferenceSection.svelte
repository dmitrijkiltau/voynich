<script>
	import Section from '$lib/components/Section.svelte';
	import StatGrid from '$lib/components/StatGrid.svelte';

	/**
	 * @typedef {Object} Props
	 * @property {string} id
	 * @property {string} title
	 * @property {string} intro - HTML
	 * @property {Array<{value: string, label: string}>} headline
	 * @property {string} methodNote
	 * @property {string} downloadHref
	 * @property {{title: string, downloadLabel: string, downloadNote: string, sourcesTitle: string}} reproduction
	 * @property {Array<{name: string, href: string, license: string}>} sources
	 * @property {import('svelte').Snippet} [children] - the per-metric table blocks (differ per section)
	 */
	/** @type {Props} */
	let { id, title, intro, headline, methodNote, downloadHref, reproduction, sources, children } = $props();
</script>

<Section {id}>
	<h2>{title}</h2>
	<p>{@html intro}</p>

	<StatGrid columns={4} items={headline} small tone="light" />

	{@render children?.()}

	<p class="ref-method">{methodNote}</p>

	<h3>{reproduction.title}</h3>
	<a class="ref-download" href={downloadHref} download>
		{reproduction.downloadLabel}
	</a>
	<p class="ref-note">{reproduction.downloadNote}</p>

	<span class="lbl-xs ref-sources-title">{reproduction.sourcesTitle}</span>
	<ul class="ref-sources">
		{#each sources as s (s.name)}
			<li><a href={s.href} target="_blank" rel="noopener noreferrer">{s.name}</a> — {s.license}</li>
		{/each}
	</ul>
</Section>

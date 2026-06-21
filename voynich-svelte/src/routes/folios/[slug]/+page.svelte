<script>
	import MarkdownPage from '$lib/components/MarkdownPage.svelte';
	import PageNav from '$lib/components/PageNav.svelte';
	import { STATS } from '$lib';

	let { data } = $props();
</script>

<svelte:head>
	<title>Folio {data.folioId} · Voynich Mapping {STATS.version}</title>
	<meta name="description" content="Voynich-Manuskript Folio {data.folioId} — Transkription, Übersetzung und Analyse." />
</svelte:head>

<MarkdownPage
	html={data.html}
	headings={data.headings}
	title="Folio {data.folioId}"
	subtitle="Voynich-Manuskript · Register"
	mdUrl="/folio/{data.slug}.md"
/>

<div class="page-nav-wrap">
	<PageNav prev={data.prev} next={data.next} />
</div>

<style>
	.page-nav-wrap {
		max-width: var(--content-max);
		margin: 0 auto;
		padding: 0 1.5rem 4rem;
	}
</style>

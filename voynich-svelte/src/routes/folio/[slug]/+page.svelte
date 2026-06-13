<script>
	import MarkdownPage from '$lib/components/MarkdownPage.svelte';

	let { data } = $props();
</script>

<MarkdownPage
	html={data.html}
	headings={data.headings}
	title="Folio {data.folioId}"
	subtitle="Voynich-Manuskript"
	mdUrl="/folio/{data.slug}.md"
/>

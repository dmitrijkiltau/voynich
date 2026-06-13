<script>
	import MarkdownPage from '$lib/components/MarkdownPage.svelte';
	import { STATS } from '$lib';

	let { data } = $props();
</script>

<MarkdownPage
	html={data.html}
	headings={data.headings}
	title="EVA → Hebräisch"
	subtitle="Formales Mapping-Dokument v{STATS.version}"
	mdUrl="/voynich-mapping.md"
/>

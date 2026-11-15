<script>
	import { page } from '$app/stores';
	import { linkFor } from '$lib/i18n/link.js';
	import { isArchivedPath } from '$lib/components/nav.data.js';

	const canonical = $derived.by(() => {
		const u = $page.url;
		return u.origin + u.pathname + u.search;
	});

	/** @param {'en'|'de'} l */
	function twin(l) {
		const u = $page.url;
		return u.origin + linkFor(l, u.pathname) + u.search;
	}

	const en = $derived(twin('en'));
	const de = $derived(twin('de'));
	const archived = $derived(isArchivedPath($page.url.pathname));
</script>

<svelte:head>
	{#if archived}
		<meta name="robots" content="noindex, follow" />
	{/if}
	<link rel="canonical" href={canonical} />
	<link rel="alternate" hreflang="en" href={en} />
	<link rel="alternate" hreflang="de" href={de} />
	<link rel="alternate" hreflang="x-default" href={en} />
</svelte:head>

<script>
	import { page } from '$app/stores';
	import InfoCard from '$lib/components/InfoCard.svelte';
	import { isArchivedPath, isArchiveHubPath } from '$lib/components/nav.data.js';
	import { archiveContent } from '$lib/components/sections/archive/archive.content.js';
	import { getLocale } from '$lib/i18n/locale.svelte.js';

	/**
	 * Short red notice at the top of every archived page (Hebrew reading model).
	 * Renders nothing elsewhere and on the archive hub itself, which explains the
	 * archiving in full. Placed once in each page shell.
	 *
	 * @type {{ dark?: boolean }}
	 */
	let { dark = false } = $props();

	const show = $derived(isArchivedPath($page.url.pathname) && !isArchiveHubPath($page.url.pathname));
	const N = $derived(archiveContent(getLocale()).notice);
</script>

{#if show}
	<aside class="archive-notice" aria-label={N.title}>
		<div class="content-width">
			<InfoCard tone="red" size="sm" title={N.title} {dark}>
				<p>{N.text}</p>
				<p><a href={N.hubHref}>{N.hubLabel}</a> · <a href={N.comparisonHref}>{N.comparisonLabel}</a></p>
			</InfoCard>
		</div>
	</aside>
{/if}

<style>
	.archive-notice {
		padding: 1.5rem 2.5rem 0;

		@media (max-width: 1200px) { padding-inline: 1.8rem; }
		@media (max-width: 480px) { padding-inline: 1rem; }
	}
</style>

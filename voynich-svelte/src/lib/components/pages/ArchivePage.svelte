<script>
	import { pageKicker, pageTitle } from '$lib';
	import { getLocale, tt } from '$lib/i18n/locale.svelte.js';
	import PageShell from '$lib/components/PageShell.svelte';
	import Section from '$lib/components/Section.svelte';
	import InfoCard from '$lib/components/InfoCard.svelte';
	import { resolveModelProblem } from '$lib/components/sections/archive/model-stats.js';
	import OpenProblemsSection from '$lib/components/sections/validierung/OpenProblemsSection.svelte';
	import { archiveContent } from '$lib/components/sections/archive/archive.content.js';

	const C = $derived(archiveContent(getLocale()));
</script>

<svelte:head>
	<title>{pageTitle(getLocale(), tt('page.archive.title'))}</title>
	<meta name="description" content={tt('page.archive.desc')} />
</svelte:head>

<PageShell
	headerKicker={pageKicker(getLocale())}
	headerTitle={tt('page.archive.title')}
	headerSubtitle={tt('page.archive.subtitle')}
	footerSubtitle={tt('page.archive.footer')}
>
	<Section>
		<p>{C.lead}</p>

		<div class="archive-grid">
			{#each C.cards as card (card.href)}
				<InfoCard title={card.title} tone="red">
					<p>{card.desc}</p>
					<p>
						<a href={card.href}>{card.linkLabel}</a>
						{#if card.mdHref}· <a href={card.mdHref} data-sveltekit-reload>{card.mdLabel}</a>{/if}
					</p>
				</InfoCard>
			{/each}
		</div>
	</Section>

	<Section>
		<h2>{C.whyTitle}</h2>
		<p>{C.why}</p>
		<p><a href={C.whyLink}>{C.whyLinkLabel}</a></p>
	</Section>

	<OpenProblemsSection scope="archive" resolve={resolveModelProblem} />
</PageShell>

<style>
	.archive-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
		gap: 1.2rem;
		margin-block: 1.5rem 0;
	}
</style>

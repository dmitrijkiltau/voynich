<script>
	import { getStats, pageKicker, pageTitle } from '$lib';
	import { getLocale, tt } from '$lib/i18n/locale.svelte.js';
	import PageShell from '$lib/components/PageShell.svelte';
	import MethodologySection from '$lib/components/sections/methodology/MethodologySection.svelte';
	import MappingSection from '$lib/components/sections/methodology/MappingSection.svelte';
	import { evaBar } from '$lib/eva-bar.svelte.js';
	import WordClassesSection from '$lib/components/sections/methodology/WordClassesSection.svelte';
	import MarginStarsSection from '$lib/components/sections/methodology/MarginStarsSection.svelte';
	import { METHODOLOGY_INTRO as C } from '$lib/components/sections/methodology/methodology-intro.content.js';
	import InfoCard from '$lib/components/InfoCard.svelte';
	import { getSectionNavItems } from '$lib/components/nav.data.js';

	const S = $derived(getStats(getLocale()));
	const navItems = $derived(getSectionNavItems(getLocale(), '/methodology'));

	let activeSection = $state('methodology');
</script>

<svelte:head>
	<title>{pageTitle(getLocale(), tt('page.methodology.title'))}</title>
	<meta name="description" content={tt('page.methodology.desc')} />
</svelte:head>

<PageShell
	bind:activeSection
	{navItems}
	headerKicker={pageKicker(getLocale())}
	headerTitle={tt('page.methodology.title')}
	headerSubtitle={tt('page.methodology.subtitle')}
	footerSubtitle={tt('page.methodology.footer', {
		lexicon: S.lexicon,
		rules: S.rules,
		backtest: S.backtestFraction,
	})}
>
	<section class="methodik-intro">
		<p>{C.lead}</p>

		<div class="intro-grid">
			{#each C.blocks as item (item.title)}
				<InfoCard title={item.title} tone="red">
					<p>{@html item.desc}</p>
				</InfoCard>
			{/each}
		</div>
	</section>

	<MethodologySection />
	<MappingSection onInsert={evaBar.insertChar} />
	<WordClassesSection />
	<MarginStarsSection />
</PageShell>

<style>
	.methodik-intro {
		margin-bottom: 3rem;
		padding-bottom: 2rem;
	}

	.methodik-intro > p {
		font-family: var(--font-serif);
		font-size: var(--text-base);
		color: var(--ink);
		line-height: 1.65;
		margin-bottom: 1.2rem;
	}

	.intro-grid {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 1.2rem;

		@container (max-width: 768px) {
			grid-template-columns: 1fr;
		}
	}
</style>

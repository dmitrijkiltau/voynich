<script>
	import { STATS, PAGE_KICKER, pageTitle } from '$lib';
	import PageShell from '$lib/components/PageShell.svelte';
	import MethodologySection from '$lib/components/sections/methodology/MethodologySection.svelte';
	import MappingSection from '$lib/components/sections/methodology/MappingSection.svelte';
	import { evaBar } from '$lib/eva-bar.svelte.js';
	import WordClassesSection from '$lib/components/sections/methodology/WordClassesSection.svelte';
	import MarginStarsSection from '$lib/components/sections/methodology/MarginStarsSection.svelte';
	import { METHODOLOGY_INTRO as C } from '$lib/components/sections/methodology/methodology-intro.content.js';
	import CardAccent from '$lib/components/CardAccent.svelte';
	import { getSectionNavItems } from '$lib/components/nav.data.js';

	const navItems = getSectionNavItems('/methodik');

	let activeSection = $state('methodology');
</script>

<svelte:head>
	<title>{pageTitle('Methodik & Zeichenmapping')}</title>
	<meta
		name="description"
		content="Methodik und Zeichenmapping des Voynich-Manuskripts: EVA → Hebräisch-Aramäisch. Konfidenzskala, Anker-Folios, Wortklassen, Randsterne und vollständiges EVA-Zeichenmapping."
	/>
</svelte:head>

<PageShell
	bind:activeSection
	{navItems}
	headerKicker={PAGE_KICKER}
	headerTitle="Methodik & Zeichenmapping"
	headerSubtitle="EVA → Hebräisch-Aramäisch — Grundlagen & formales Mapping"
	footerSubtitle="Lexikon: {STATS.lexicon} Einträge · {STATS.rules} Grammatikregeln · {STATS.backtestFraction} Rückwärtstest-Übereinstimmung"
>
	<section class="methodik-intro">
		<p>{C.lead}</p>

		<div class="intro-grid">
			{#each C.blocks as item (item.title)}
				<CardAccent title={item.title}>
					<p>{@html item.desc}</p>
				</CardAccent>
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

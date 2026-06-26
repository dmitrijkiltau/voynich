<script>
	import { STATS } from '$lib';
	import PageShell from '$lib/components/PageShell.svelte';
	import MethodologySection from '$lib/components/sections/methodology/MethodologySection.svelte';
	import MappingSection from '$lib/components/sections/methodology/MappingSection.svelte';
	import { evaBar } from '$lib/eva-bar.svelte.js';
	import BacktestSection from '$lib/components/sections/methodology/BacktestSection.svelte';
	import WordClassesSection from '$lib/components/sections/methodology/WordClassesSection.svelte';
	import MarginStarsSection from '$lib/components/sections/methodology/MarginStarsSection.svelte';
	import OpenProblemsSection from '$lib/components/sections/methodology/OpenProblemsSection.svelte';
	import { METHODOLOGY_INTRO as C } from '$lib/components/sections/methodology/methodology-intro.content.js';
	import Box from '$lib/components/Box.svelte';

	const navItems = [
		{ id: 'methodology',    label: 'Methodik' },
		{ id: 'mapping',        label: 'Zeichenmapping' },
		{ id: 'backwards-test', label: 'Rückwärtstest' },
		{ id: 'word-classes',   label: 'Wortklassen-System' },
		{ id: 'margin-stars',   label: 'Randstern-System' },
		{ id: 'open-problems',  label: 'Offene Probleme' },
	];

	let activeSection = $state('methodology');
	let menuOpen      = $state(false);
</script>

<svelte:head>
	<title>Methodik & Zeichenmapping — Voynich Mapping {STATS.version}</title>
	<meta
		name="description"
		content="Methodik und Zeichenmapping des Voynich-Manuskripts: EVA → Hebräisch-Aramäisch. Rückwärtstest-Prinzip, Konfidenzskala, Anker-Folios und vollständiges EVA-Zeichenmapping."
	/>
</svelte:head>

<PageShell
	bind:activeSection
	bind:menuOpen
	{navItems}
	stats={STATS}
	headerKicker="Voynich-Manuskript · Version {STATS.version}"
	headerTitle="Methodik & Zeichenmapping"
	headerSubtitle="EVA → Hebräisch-Aramäisch — Grundlagen & formales Mapping"
	footerSubtitle="Lexikon: {STATS.lexicon} Einträge · {STATS.rules} Grammatikregeln · {STATS.backtestFraction} Rückwärtstest-Übereinstimmung"
>
	<div class="methodik-intro">
		<p>{C.lead}</p>

		<div class="intro-grid">
			{#each C.blocks as item (item.title)}
				<div class="intro-item">
					<h3>{item.title}</h3>
					<p>{@html item.desc}</p>
				</div>
			{/each}
		</div>

		<p class="intro-outro">{C.outro}</p>

		<Box variant="hl" title="Korrekturen in v{STATS.version}">
			<ul>
				{#each STATS.changelog as change, index (index)}
					<li>{change}</li>
				{/each}
			</ul>
		</Box>
	</div>

	<MethodologySection />
	<MappingSection onInsert={evaBar.insert} />
	<BacktestSection />
	<WordClassesSection />
	<MarginStarsSection />
	<OpenProblemsSection />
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

		& .intro-item {
			padding: 1rem 1.2rem;
			margin-bottom: .8rem;
			background: var(--parch-d);
			border-left: 3px solid var(--red);
			border-radius: var(--radius);

			& h3 {
				font-family: var(--font-display);
				font-size: var(--text-md);
				font-weight: 400;
				color: var(--red);
				margin: 0 0 .35rem;
			}

			& p {
				font-family: var(--font-serif);
				font-size: var(--text-sm);
				color: var(--ink);
				line-height: 1.55;
				margin: 0;
			}
		}
	}

	.intro-outro {
		max-width: 680px;
		font-family: var(--font-serif);
		font-size: var(--text-sm);
		color: var(--ink-f);
		font-style: italic;
		margin-top: .5rem;
	}
</style>

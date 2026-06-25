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
	<div class="section" id="methodology">
		<MethodologySection />
	</div>

	<div class="section" id="mapping">
		<MappingSection onInsert={evaBar.insert} />
	</div>

	<BacktestSection />
	<WordClassesSection />
	<MarginStarsSection />
	<OpenProblemsSection />
</PageShell>

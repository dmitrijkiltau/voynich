<script>
	import { STATS, RULES } from '$lib';
	import PageShell from '$lib/components/PageShell.svelte';
	import GrammarRulesSection from '$lib/components/sections/grammar/GrammarRulesSection.svelte';
	import GrammarSection from '$lib/components/sections/grammar/GrammarSection.svelte';

	const navItems = [
		{ id: 'grammar',       label: 'Grammatik' },
		{ id: 'grammar-rules', label: 'Grammatikregeln' },
	];

	let activeSection = $state('grammar');
	let menuOpen      = $state(false);
</script>

<svelte:head>
	<title>Grammatik — Voynich Mapping {STATS.version}</title>
	<meta name="description" content="Grammatikregeln des Voynich-Manuskripts: Präfix-System, Suffix-System, Verb-Paradigma und formale Grammatikregeln (R1–R59)." />
</svelte:head>

<PageShell
	bind:activeSection
	bind:menuOpen
	{navItems}
	stats={STATS}
	headerKicker="Voynich-Manuskript · Version {STATS.version}"
	headerTitle="Grammatik"
	headerSubtitle="{RULES.length} Regeln ({RULES.filter(r => !r.candidate).length} validiert)"
	footerSubtitle="Lexikon: {STATS.lexicon} Einträge · Grammatikregeln: {STATS.rules} · Rückwärtstest: {STATS.backtestFraction}"
>
	<GrammarSection />
	<GrammarRulesSection />
</PageShell>

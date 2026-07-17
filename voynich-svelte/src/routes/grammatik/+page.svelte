<script>
	import { RULES, PAGE_KICKER, pageTitle } from '$lib';
	import PageShell from '$lib/components/PageShell.svelte';
	import GrammarRulesSection from '$lib/components/sections/grammar/GrammarRulesSection.svelte';
	import GrammarSection from '$lib/components/sections/grammar/GrammarSection.svelte';
	import { getSectionNavItems } from '$lib/components/nav.data.js';

	const navItems = getSectionNavItems('/grammatik');

	let activeSection = $state('grammar');
</script>

<svelte:head>
	<title>{pageTitle('Grammatik')}</title>
	<meta name="description" content="Grammatikregeln des Voynich-Manuskripts: Präfix-System, Suffix-System, Verb-Paradigma und formale Grammatikregeln (R1–R{RULES.length})." />
</svelte:head>

<PageShell
	bind:activeSection
	{navItems}
	headerKicker={PAGE_KICKER}
	headerTitle="Grammatik"
	headerSubtitle="{RULES.length} Regeln ({RULES.filter(r => !r.candidate).length} validiert)"
	wide
>
	<GrammarSection />
	<GrammarRulesSection />
</PageShell>

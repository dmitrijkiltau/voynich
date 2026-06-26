<script>
	import { STATS } from '$lib';
	import PageShell from '$lib/components/PageShell.svelte';
	import HeroSection from '$lib/components/sections/home/HeroSection.svelte';
	import ThreePillarsSection from '$lib/components/sections/home/ThreePillarsSection.svelte';
	import TranslatorSection from '$lib/components/sections/home/TranslatorSection.svelte';
	import ReferencesSection from '$lib/components/sections/home/ReferencesSection.svelte';
	import GibberishSection from '$lib/components/sections/home/GibberishSection.svelte';
	import { evaBar } from '$lib/eva-bar.svelte.js';

	$effect(() => {
		const el = document.querySelector('#translator-tool .eva-input');
		if (!el) return;
		const obs = new IntersectionObserver(
			([entry]) => { evaBar.hidden = entry.isIntersecting; },
			{ threshold: 0.05 }
		);
		obs.observe(el);
		return () => obs.disconnect();
	});
</script>

<svelte:head>
	<title>Entzifferungsanalyse des Voynich-Manuskripts: EVA → Hebräisch-Aramäisch — Voynich Mapping {STATS.version}</title>
	<meta
		name="description"
		content="Formales Zeichenmapping des Voynich-Manuskripts (EVA → Mischna-Hebräisch / Jüdisch-Aramäisch): {STATS.lexicon} bestätigte Lexeme, {STATS.rules} Grammatikregeln, Rückwärtstest {STATS.backtest}. Transparenter, falsifizierbarer Entzifferungsansatz."
	/>
</svelte:head>

{#snippet hero()}
	<HeroSection />
{/snippet}

<PageShell
	showSidebar={false}
	{hero}
	footerSubtitle="Lexikon: {STATS.lexicon} Einträge · Grammatikregeln: {STATS.rules} · Rückwärtstest: {STATS.backtestFraction}"
	footerDisclaimer="Dieses Mapping ist ein Forschungshilfsmittel. Alle Übersetzungen sind Hypothesen und laden zur Falsifikation ein.<br>Konfidenzbewertungen beziehen sich auf Konsistenz im vorliegenden Korpus."
>
	<ThreePillarsSection />

	<TranslatorSection bind:input={evaBar.text} />

	<ReferencesSection onInsert={evaBar.insert} />

	<GibberishSection />
</PageShell>

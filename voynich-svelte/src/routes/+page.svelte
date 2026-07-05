<script>
	import { STATS, pageTitle } from '$lib';
	import PageShell from '$lib/components/PageShell.svelte';
	import HeroSection from '$lib/components/sections/home/HeroSection.svelte';
	import SummarySection from '$lib/components/sections/home/SummarySection.svelte';
	import ThreePillarsSection from '$lib/components/sections/home/ThreePillarsSection.svelte';
	import TranslatorSection from '$lib/components/sections/home/TranslatorSection.svelte';
	import ReferencesSection from '$lib/components/sections/home/ReferencesSection.svelte';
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
	<title>{pageTitle('Entzifferungsanalyse des Voynich-Manuskripts: EVA → Hebräisch-Aramäisch')}</title>
	<meta
		name="description"
		content="Formales Zeichenmapping des Voynich-Manuskripts (EVA → Mischna-Hebräisch / Jüdisch-Aramäisch): {STATS.lexicon} bestätigte Lexeme, {STATS.rules} Grammatikregeln, Rückwärtstest {STATS.backtest}. Transparenter, falsifizierbarer Entzifferungsansatz."
	/>
</svelte:head>

{#snippet hero()}
	<HeroSection />
{/snippet}

<PageShell
	{hero}
>
	<TranslatorSection bind:input={evaBar.text} />
	<ThreePillarsSection />
	<ReferencesSection onInsert={evaBar.insert} />
	<SummarySection />
</PageShell>

<script>
	import { STATS, pageTitle } from '$lib';
	import PageShell from '$lib/components/PageShell.svelte';
	import HeroSection from '$lib/components/sections/home/HeroSection.svelte';
	import StatsBarSection from '$lib/components/sections/home/StatsBarSection.svelte';
	import ManuscriptOverviewSection from '$lib/components/sections/home/ManuscriptOverviewSection.svelte';
	import HistorySection from '$lib/components/sections/home/HistorySection.svelte';
	import AssumptionsSection from '$lib/components/sections/home/AssumptionsSection.svelte';
	import TranslatorLauncherSection from '$lib/components/sections/home/TranslatorLauncherSection.svelte';
	import ReferencesSection from '$lib/components/sections/home/ReferencesSection.svelte';
	import MethodicalCareSection from '$lib/components/sections/home/MethodicalCareSection.svelte';
	import ExploreMoreSection from '$lib/components/sections/home/ExploreMoreSection.svelte';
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
	<title>{pageTitle('de', 'Entzifferungsanalyse des Voynich-Manuskripts: EVA → Hebräisch-Aramäisch')}</title>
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
	<StatsBarSection />
	<ManuscriptOverviewSection />
	<HistorySection />
	<AssumptionsSection />
	<ReferencesSection onInsert={evaBar.insert} />
	<TranslatorLauncherSection bind:input={evaBar.text} />
	<MethodicalCareSection />
	<ExploreMoreSection />
</PageShell>

<script>
	import { pageTitle } from '$lib';
	import { getLocale, tt } from '$lib/i18n/locale.svelte.js';
	import PageShell from '$lib/components/PageShell.svelte';
	import HeroSection from '$lib/components/sections/home/HeroSection.svelte';
	import StatsBarSection from '$lib/components/sections/home/StatsBarSection.svelte';
	import OpenProblemsTeaserSection from '$lib/components/sections/home/OpenProblemsTeaserSection.svelte';
	import ManuscriptOverviewSection from '$lib/components/sections/home/ManuscriptOverviewSection.svelte';
	import HistorySection from '$lib/components/sections/home/HistorySection.svelte';
	import AssumptionsSection from '$lib/components/sections/home/AssumptionsSection.svelte';
	import MethodicalCareSection from '$lib/components/sections/home/MethodicalCareSection.svelte';
	import ExploreMoreSection from '$lib/components/sections/home/ExploreMoreSection.svelte';
</script>

<svelte:head>
	<title>{pageTitle(getLocale(), tt('page.home.title'))}</title>
	<meta name="description" content={tt('page.home.desc')} />
</svelte:head>

{#snippet hero()}
	<HeroSection />
{/snippet}

<PageShell
	{hero}
>
	<StatsBarSection />
	<OpenProblemsTeaserSection />
	<ManuscriptOverviewSection />
	<HistorySection />
	<AssumptionsSection />
	<MethodicalCareSection />
	<ExploreMoreSection />
</PageShell>

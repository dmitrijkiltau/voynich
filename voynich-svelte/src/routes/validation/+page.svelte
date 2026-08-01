<script>
	import { getStats, pageTitle } from '$lib';
	import { getLocale, tt } from '$lib/i18n/locale.svelte.js';
	import PageShell from '$lib/components/PageShell.svelte';
	import BacktestSection from '$lib/components/sections/validierung/BacktestSection.svelte';
	import CutSection from '$lib/components/sections/validierung/CutSection.svelte';
	import SegmentationSection from '$lib/components/sections/validierung/SegmentationSection.svelte';
	import EdgeCheckSection from '$lib/components/sections/validierung/EdgeCheckSection.svelte';
	import GibberishSection from '$lib/components/sections/validierung/GibberishSection.svelte';
	import WordLengthSection from '$lib/components/sections/validierung/WordLengthSection.svelte';
	import EntropySection from '$lib/components/sections/validierung/EntropySection.svelte';
	import OpenProblemsSection from '$lib/components/sections/validierung/OpenProblemsSection.svelte';
	import { getSectionNavItems } from '$lib/components/nav.data.js';

	const S = $derived(getStats(getLocale()));
	const navItems = $derived(getSectionNavItems(getLocale(), '/validation'));

	let activeSection = $state('backwards-test');
</script>

<svelte:head>
	<title>{pageTitle(getLocale(), tt('page.validation.title'))}</title>
	<meta name="description" content={tt('page.validation.desc')} />
</svelte:head>

<PageShell
	bind:activeSection
	{navItems}
	headerKicker={tt('page.validation.kicker')}
	headerTitle={tt('page.validation.title')}
	headerSubtitle={tt('page.validation.subtitle')}
	footerSubtitle={tt('page.validation.footer', {
		backtest: S.backtestFraction,
		lexicon: S.lexicon,
		rules: S.rules,
	})}
>
	<BacktestSection />
	<CutSection />
	<SegmentationSection />
	<EdgeCheckSection />
	<GibberishSection />
	<WordLengthSection />
	<EntropySection />
	<OpenProblemsSection />
</PageShell>

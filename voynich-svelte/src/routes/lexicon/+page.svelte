<script>
	import { getStats, pageKicker, pageTitle } from '$lib';
	import { getLocale, tt } from '$lib/i18n/locale.svelte.js';
	import PageShell from '$lib/components/PageShell.svelte';
	import LexiconFilterSection from '$lib/components/sections/lexicon/LexiconFilterSection.svelte';
	import LexiconStemsSection from '$lib/components/sections/lexicon/LexiconStemsSection.svelte';
	import LexiconDerivedSection from '$lib/components/sections/lexicon/LexiconDerivedSection.svelte';
	import FrequencySection from '$lib/components/sections/lexicon/FrequencySection.svelte';
	import { evaBar } from '$lib/eva-bar.svelte.js';
	import { getSectionNavItems } from '$lib/components/nav.data.js';

	const S = $derived(getStats(getLocale()));
	const navItems = $derived(getSectionNavItems(getLocale(), '/lexicon'));

	let activeSection = $state('lexicon-filter');
</script>

<svelte:head>
	<title>{pageTitle(getLocale(), tt('page.lexicon.title'))}</title>
	<meta name="description" content={tt('page.lexicon.desc')} />
</svelte:head>

<PageShell
	bind:activeSection
	{navItems}
	headerKicker={pageKicker(getLocale())}
	headerTitle={tt('page.lexicon.title')}
	headerSubtitle={tt('page.lexicon.subtitle', { count: S.lexicon })}
	wide
>
	<LexiconFilterSection />
	<LexiconStemsSection onInsert={evaBar.insert} />
	<LexiconDerivedSection onInsert={evaBar.insert} />
	<FrequencySection />
</PageShell>

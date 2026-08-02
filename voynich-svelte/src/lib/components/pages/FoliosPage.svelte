<script>
	import { pageTitle } from '$lib';
	import { totals } from '$lib/components/sections/folios/folio-register.data.js';
	import { getLocale, tt } from '$lib/i18n/locale.svelte.js';
	import PageShell from '$lib/components/PageShell.svelte';
	import FolioRegisterSection from '$lib/components/sections/folios/FolioRegisterSection.svelte';
  import LanguageASection from '$lib/components/sections/folios/LanguageASection.svelte';
	import { getSectionNavItems } from '$lib/components/nav.data.js';

	const navItems = $derived(getSectionNavItems(getLocale(), '/folios'));

	let activeSection = $state('folio-register');
</script>

<svelte:head>
	<title>{pageTitle(getLocale(), tt('page.folios.title'))}</title>
	<meta name="description" content={tt('page.folios.desc')} />
</svelte:head>

<PageShell
	bind:activeSection
	{navItems}
	headerKicker={tt('page.folios.kicker', { n: totals.totalAnalyzable })}
	headerTitle={tt('page.folios.title')}
	headerSubtitle={tt('page.folios.subtitle')}
	footerSubtitle={tt('page.folios.footer', {
		confirmed: totals.totalConfirmed,
		partial: totals.totalPartial,
		none: totals.totalNone,
	})}
>
	<FolioRegisterSection />
	<LanguageASection />
</PageShell>

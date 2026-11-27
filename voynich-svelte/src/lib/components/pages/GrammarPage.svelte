<script>
	import { pageKicker, pageTitle } from '$lib';
	import { RULES } from '$lib/components/sections/archive/model.js';
	import { getLocale, tt } from '$lib/i18n/locale.svelte.js';
	import PageShell from '$lib/components/PageShell.svelte';
	import GrammarRulesSection from '$lib/components/sections/grammar/GrammarRulesSection.svelte';
	import GrammarSection from '$lib/components/sections/grammar/GrammarSection.svelte';
	import LanguageComparisonSection from '$lib/components/sections/grammar/LanguageComparisonSection.svelte';
	import { getSectionNavItems } from '$lib/components/nav.data.js';

	const navItems = $derived(getSectionNavItems(getLocale(), '/grammar'));

	let activeSection = $state('grammar');
</script>

<svelte:head>
	<title>{pageTitle(getLocale(), tt('page.grammar.title'))}</title>
	<meta name="description" content={tt('page.grammar.desc')} />
</svelte:head>

<PageShell
	bind:activeSection
	{navItems}
	headerKicker={pageKicker(getLocale())}
	headerTitle={tt('page.grammar.title')}
	headerSubtitle={tt('page.grammar.subtitle', {
		rules: RULES.length,
		validated: RULES.filter((/** @type {any} */ r) => !r.candidate).length,
	})}
>
	<GrammarSection />
	<GrammarRulesSection />
	<LanguageComparisonSection />
</PageShell>

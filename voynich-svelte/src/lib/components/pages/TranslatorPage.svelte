<script>
	import { MODEL_STATS } from '$lib/components/sections/archive/model-stats.js';
	import { pageTitle } from '$lib';
	import { getLocale, tt } from '$lib/i18n/locale.svelte.js';
	import ToolShell from '$lib/components/ToolShell.svelte';
	import TranslatorSection from '$lib/components/sections/archive/TranslatorSection.svelte';
	import { evaBar } from '$lib/eva-bar.svelte.js';
</script>

<svelte:head>
	<title>{pageTitle(getLocale(), tt('page.translator.title'))}</title>
	<meta name="description" content={tt('page.translator.desc')} />
</svelte:head>

<ToolShell
	title={tt('page.translator.title')}
	subtitle={tt('page.translator.subtitle', { lexicon: MODEL_STATS.lexicon })}
>
	<TranslatorSection bind:input={evaBar.text} />
</ToolShell>

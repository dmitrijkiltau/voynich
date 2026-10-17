<script>
	import { pageTitle } from '$lib';
	import { totals } from '$lib/components/sections/folios/folio-register.data.js';
	import { getLocale, tt } from '$lib/i18n/locale.svelte.js';
	import ToolShell from '$lib/components/ToolShell.svelte';
	import FolioRegisterSection from '$lib/components/sections/folios/FolioRegisterSection.svelte';

	/** Filter/view toolbar supplied by the register, rendered in the bar. @type {import('svelte').Snippet | undefined} */
	let toolbar = $state();
</script>

<svelte:head>
	<title>{pageTitle(getLocale(), tt('page.folios.title'))}</title>
	<meta name="description" content={tt('page.folios.desc')} />
</svelte:head>

<ToolShell
	title={tt('page.folios.title')}
	actions={toolbar}
	footerSubtitle={tt('page.folios.footer', {
		confirmed: totals.totalConfirmed,
		partial: totals.totalPartial,
		none: totals.totalNone,
	})}
>
	<FolioRegisterSection bind:toolbar />
</ToolShell>

<script>
	import { page } from '$app/state';
	import { getStats, pageTitle } from '$lib';
	import { getLocale, link, tt } from '$lib/i18n/locale.svelte.js';
	import ToolShell from '$lib/components/ToolShell.svelte';
	import LexiconBrowserSection from '$lib/components/sections/lexicon/LexiconBrowserSection.svelte';
	import FrequencySection from '$lib/components/sections/lexicon/FrequencySection.svelte';
	import PositionProfileSection from '$lib/components/sections/lexicon/PositionProfileSection.svelte';
	import { lexiconContent } from '$lib/components/sections/lexicon/lexicon.content.js';
	import { evaBar } from '$lib/eva-bar.svelte.js';

	const S = $derived(getStats(getLocale()));
	const C = $derived(lexiconContent(getLocale()));

	const VIEWS = /** @type {const} */ (['entries', 'frequencies', 'positions']);

	/** `?view=frequencies` / `?view=positions` switch to the corpus statistics; the entry browser is the default. */
	const view = $derived(VIEWS.find((v) => v === page.url.searchParams.get('view')) ?? 'entries');

	/** Search toolbar supplied by the browser, rendered in the bar. @type {import('svelte').Snippet | undefined} */
	let toolbar = $state();
	/** Filter controls supplied by the positions view, rendered in the bar. @type {import('svelte').Snippet | undefined} */
	let positionsToolbar = $state();
</script>

<svelte:head>
	<title>{pageTitle(getLocale(), tt('page.lexicon.title'))}</title>
	<meta name="description" content={tt('page.lexicon.desc')} />
</svelte:head>

{#snippet actions()}
	<nav class="lx-views" aria-label={C.views.label}>
		<a href={link('/lexicon')} aria-current={view === 'entries' ? 'page' : undefined} data-sveltekit-noscroll>{C.views.entries}</a>
		<a href={link('/lexicon?view=frequencies')} aria-current={view === 'frequencies' ? 'page' : undefined} data-sveltekit-noscroll>{C.views.frequencies}</a>
		<a href={link('/lexicon?view=positions')} aria-current={view === 'positions' ? 'page' : undefined} data-sveltekit-noscroll>{C.views.positions}</a>
	</nav>
	{#if view === 'entries'}{@render toolbar?.()}{/if}
	{#if view === 'positions'}{@render positionsToolbar?.()}{/if}
{/snippet}

<ToolShell
	title={tt('page.lexicon.title')}
	subtitle={tt('page.lexicon.subtitle', { count: S.lexicon })}
	{actions}
>
	{#if view === 'entries'}
		<LexiconBrowserSection bind:toolbar onInsert={evaBar.insert} />
	{:else if view === 'frequencies'}
		<FrequencySection />
	{:else}
		<PositionProfileSection bind:toolbar={positionsToolbar} />
	{/if}
</ToolShell>

<style>
	/* Auto margin pins the switch to the start of the bar's actions, so it stays put when the search toolbar is absent. */
	.lx-views {
		display: inline-flex;
		margin-right: auto;
		border: 1px solid var(--dark-border);
		border-radius: var(--radius-full);
		overflow: hidden;

		& a {
			padding: 2px 12px;
			font-family: var(--font-smallcaps);
			font-size: var(--text-xs);
			letter-spacing: .05em;
			color: var(--dark-text-mid);
			text-decoration: none;
			transition: background var(--t-fast), color var(--t-fast);

			&:hover { color: var(--dark-text); }

			&[aria-current='page'] {
				color: var(--dark-text);
				background: color-mix(in srgb, var(--gold) 28%, var(--dark-surface));
			}

			& + a { border-left: 1px solid var(--dark-border); }
		}
	}
</style>

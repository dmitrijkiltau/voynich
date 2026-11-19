<script>
	import { pageTitle } from '$lib';
	import { getLocale } from '$lib/i18n/locale.svelte.js';
	import { linkFor } from '$lib/i18n/link.js';
	import PageShell from '$lib/components/PageShell.svelte';
	import Section from '$lib/components/Section.svelte';
	import { LEGAL_CONTENT } from '$lib/components/sections/legal/legal.content.js';

	/** @type {{ kind: 'imprint'|'privacy' }} */
	let { kind } = $props();

	const C = $derived(LEGAL_CONTENT[kind][getLocale()]);
	const navItems = $derived(
		C.sections.filter((s) => s.title).map((s) => ({ id: s.id, label: s.title ?? '' })),
	);
	/** Internal links in the content are written in German/English-neutral form and localized here. */
	const localize = (/** @type {string} */ html) =>
		html.replace(/href="(\/[^"]*)"/g, (_m, p) => `href="${linkFor(getLocale(), p)}"`);

	let activeSection = $state('');
</script>

<svelte:head>
	<title>{pageTitle(getLocale(), C.title)}</title>
	<meta name="description" content={C.desc} />
	<meta name="robots" content="noindex, follow" />
</svelte:head>

<PageShell
	bind:activeSection
	{navItems}
	headerTitle={C.title}
>
	{#each C.sections as section (section.id)}
		<Section id={section.id} title={section.title} position="left" class="legal-section">
			{#each section.paragraphs as paragraph, i (i)}
				<p>{@html localize(paragraph)}</p>
			{/each}
		</Section>
	{/each}

	{#if C.updated}
		<Section class="legal-section">
			<p class="legal-updated">{C.updated}</p>
		</Section>
	{/if}
</PageShell>

<style>
	:global(.legal-section) {
		max-width: 48rem;

		& p {
			font-family: var(--font-serif);
			font-size: var(--text-base);
			color: var(--ink);
			line-height: 1.65;
			margin-bottom: 1rem;
		}
	}

	:global(.legal-section .legal-updated) {
		font-family: var(--font-ui);
		font-size: var(--text-sm);
		color: var(--ink-f);
	}

	:global(.legal-section a) {
		color: var(--red);
		text-underline-offset: 2px;

		&:hover { color: var(--red-dk); }
	}
</style>

<script>
	import { getStats, pageTitle } from '$lib';
	import { getLocale, tt } from '$lib/i18n/locale.svelte.js';
	import { onMount } from 'svelte';
	import PageFooter from '$lib/components/PageFooter.svelte';
	import Section from '$lib/components/Section.svelte';
	import ValidationSidebar from '$lib/components/sections/validierung/ValidationSidebar.svelte';
	import BacktestSection from '$lib/components/sections/validierung/BacktestSection.svelte';
	import CutSection from '$lib/components/sections/validierung/CutSection.svelte';
	import SegmentationSection from '$lib/components/sections/validierung/SegmentationSection.svelte';
	import EdgeCheckSection from '$lib/components/sections/validierung/EdgeCheckSection.svelte';
	import GibberishSection from '$lib/components/sections/validierung/GibberishSection.svelte';
	import WordLengthSection from '$lib/components/sections/validierung/WordLengthSection.svelte';
	import SlotGrammarSection from '$lib/components/sections/validierung/SlotGrammarSection.svelte';
	import EntropySection from '$lib/components/sections/validierung/EntropySection.svelte';
	import ZipfSection from '$lib/components/sections/validierung/ZipfSection.svelte';
	import OpenProblemsSection from '$lib/components/sections/validierung/OpenProblemsSection.svelte';
	import DataTable from '$lib/components/DataTable.svelte';
	import { getSectionNavItems } from '$lib/components/nav.data.js';
	import { sidebar } from '$lib/sidebar.svelte.js';
	import { restoreScrollFromHash, scrollToSection, watchSectionScroll } from '$lib/section-scrollspy.svelte.js';

	/** @typedef {{ level: 'pass'|'warn'|'fail'|'neutral'|'pending', label: string }} ValidationStatus */

	const S = $derived(getStats(getLocale()));
	const navItems = $derived(getSectionNavItems(getLocale(), '/validation'));

	// Word-Length, Slot-Grammar and Entropy expose no runtime verdict (static
	// reference tables) — default them to a neutral badge referencing their open
	// problem instead of leaving them stuck on "pending".
	/** @type {Record<string, ValidationStatus>} */
	let statuses = $state({
		'word-length': { level: 'neutral', label: 'OP1' },
		'slot-grammar': { level: 'neutral', label: 'OP2' },
		'entropy': { level: 'neutral', label: 'OP3' },
	});

	const items = $derived(navItems.map((item) => ({
		...item,
		status: statuses[item.id] ?? { level: 'pending', label: tt('val.status.pending') },
	})));

	const summaryCounts = $derived.by(() => {
		const counts = { pass: 0, warn: 0, fail: 0, neutral: 0, pending: 0 };
		for (const item of items) counts[item.status.level]++;
		return counts;
	});

	const filteredItems = $derived.by(() => {
		const q = sidebar.filter.trim().toLowerCase();
		if (!q) return items;
		return items.filter((item) => item.label.toLowerCase().includes(q));
	});

	const visibleIds = $derived(new Set(filteredItems.map((item) => item.id)));

	/** @param {string} id */
	function statusHandler(id) {
		return (/** @type {ValidationStatus} */ status) => { statuses[id] = status; };
	}

	/** @param {string} id */
	function selectSection(id) {
		scrollToSection(id, 'val-overview');
	}

	$effect(() => {
		sidebar.page = 'validation';
		sidebar.onSelect = selectSection;
		return () => { sidebar.page = null; };
	});

	$effect(() => {
		sidebar.items = filteredItems;
	});

	onMount(restoreScrollFromHash);

	watchSectionScroll(() => navItems.map((item) => item.id), 'val-overview');
</script>

<svelte:head>
	<title>{pageTitle(getLocale(), tt('page.validation.title'))}</title>
	<meta name="description" content={tt('page.validation.desc')} />
</svelte:head>

<div class="val-shell">
	<aside class="val-sidebar" aria-label={tt('page.validation.title')}>
		<ValidationSidebar items={filteredItems} activeSection={sidebar.active} bind:filterText={sidebar.filter} onSelect={selectSection} />
	</aside>

	<main class="val-main">
		<Section id="val-overview">
			<h1 class="overview-title">{tt('page.validation.title')}</h1>
			<p class="overview-sub">{tt('page.validation.subtitle')}</p>

			<p class="overview-intro">{tt('val.overview.intro')}</p>

			<div class="overview-summary">
				<span class="sum-item">{items.length} {tt('val.overview.checksLabel')}</span>
				{#if summaryCounts.pass}<span class="sum-item sum-pass">{summaryCounts.pass} {tt('val.status.pass')}</span>{/if}
				{#if summaryCounts.warn}<span class="sum-item sum-warn">{summaryCounts.warn} {tt('val.status.warn')}</span>{/if}
				{#if summaryCounts.fail}<span class="sum-item sum-fail">{summaryCounts.fail} {tt('val.status.fail')}</span>{/if}
			</div>

			<h2 class="ov-h">{tt('val.overview.legendTitle')}</h2>
			<DataTable class="val-legend-table">
				<tbody>
					<tr><td><span class="legend-badge legend-badge--pass">{tt('val.status.pass')}</span></td><td>{tt('val.overview.legend.pass')}</td></tr>
					<tr><td><span class="legend-badge legend-badge--warn">{tt('val.status.warn')}</span></td><td>{tt('val.overview.legend.warn')}</td></tr>
					<tr><td><span class="legend-badge legend-badge--fail">{tt('val.status.fail')}</span></td><td>{tt('val.overview.legend.fail')}</td></tr>
					<tr><td><span class="legend-badge legend-badge--neutral">—</span></td><td>{tt('val.overview.legend.neutral')}</td></tr>
				</tbody>
			</DataTable>

			<p class="overview-footer">{tt('page.validation.footer', {
				backtest: S.backtestFraction,
				lexicon: S.lexicon,
				rules: S.rules,
			})}</p>
		</Section>

		{#if !filteredItems.length}
			<p class="no-results">{tt('val.noResults', { q: sidebar.filter })}</p>
		{:else}
			{#if visibleIds.has('backwards-test')}<BacktestSection onStatus={statusHandler('backwards-test')} />{/if}
			{#if visibleIds.has('cut')}<CutSection onStatus={statusHandler('cut')} />{/if}
			{#if visibleIds.has('segmentation')}<SegmentationSection onStatus={statusHandler('segmentation')} />{/if}
			{#if visibleIds.has('edge-check')}<EdgeCheckSection onStatus={statusHandler('edge-check')} />{/if}
			{#if visibleIds.has('gibberish')}<GibberishSection onStatus={statusHandler('gibberish')} />{/if}
			{#if visibleIds.has('word-length')}<WordLengthSection />{/if}
			{#if visibleIds.has('slot-grammar')}<SlotGrammarSection />{/if}
			{#if visibleIds.has('entropy')}<EntropySection />{/if}
			{#if visibleIds.has('zipf')}<ZipfSection onStatus={statusHandler('zipf')} />{/if}
			{#if visibleIds.has('open-problems')}<OpenProblemsSection onStatus={statusHandler('open-problems')} />{/if}
		{/if}

		<PageFooter />
	</main>
</div>

<style>
	.val-shell {
		display: grid;
		grid-template-columns: var(--sidebar-w) 1fr;
		min-height: 100dvh;

		@media (max-width: 768px) {
			grid-template-columns: 1fr;
		}
	}

	.val-sidebar {
		position: sticky;
		top: var(--nav-h);
		height: calc(100dvh - var(--nav-h));
		background: var(--parch-l);
		border-right: 1px solid var(--border);
		z-index: var(--z-sidebar);

		@media (max-width: 768px) {
			display: none;
		}
	}

	.val-main {
		min-width: 0;

		/* Anchor-jump breathing room — Section itself doesn't set this. */
		:global(.section-outer) {
			scroll-margin-top: 1.5rem;
		}
	}

	.overview-summary {
		display: flex;
		flex-wrap: wrap;
		gap: .5rem;
		margin-bottom: 1.6rem;
	}

	.sum-item {
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .06em;
		padding: .18rem .55rem;
		background: var(--parch-l);
		border: 1px solid var(--border);
		border-radius: var(--radius-full);
		color: var(--ink-l);
	}

	.sum-pass { color: var(--green); border-color: color-mix(in srgb, var(--green) 30%, transparent); }
	.sum-warn { color: var(--gold);  border-color: color-mix(in srgb, var(--gold) 35%, transparent); }
	.sum-fail { color: var(--red);   border-color: color-mix(in srgb, var(--red) 30%, transparent); }

	.ov-h {
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .12em;
		text-transform: uppercase;
		color: var(--ink-f);
		margin-bottom: .5rem;
	}

	.legend-badge {
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		font-weight: 700;
		letter-spacing: .04em;
	}

	.legend-badge--pass    { color: var(--green); }
	.legend-badge--warn    { color: var(--gold); }
	.legend-badge--fail    { color: var(--red); }
	.legend-badge--neutral { color: var(--ink-f); font-weight: 400; }
</style>

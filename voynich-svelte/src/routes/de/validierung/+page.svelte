<script>
	import { getStats, pageTitle } from '$lib';
	import { getLocale, tt } from '$lib/i18n/locale.svelte.js';
	import { onMount } from 'svelte';
	import PageFooter from '$lib/components/PageFooter.svelte';
	import ValidationSidebar from '$lib/components/sections/validierung/ValidationSidebar.svelte';
	import BacktestSection from '$lib/components/sections/validierung/BacktestSection.svelte';
	import CutSection from '$lib/components/sections/validierung/CutSection.svelte';
	import SegmentationSection from '$lib/components/sections/validierung/SegmentationSection.svelte';
	import EdgeCheckSection from '$lib/components/sections/validierung/EdgeCheckSection.svelte';
	import GibberishSection from '$lib/components/sections/validierung/GibberishSection.svelte';
	import WordLengthSection from '$lib/components/sections/validierung/WordLengthSection.svelte';
	import EntropySection from '$lib/components/sections/validierung/EntropySection.svelte';
	import OpenProblemsSection from '$lib/components/sections/validierung/OpenProblemsSection.svelte';
	import { getSectionNavItems } from '$lib/components/nav.data.js';
	import { sidebar } from '$lib/sidebar.svelte.js';

	/** @typedef {{ level: 'pass'|'warn'|'fail'|'neutral'|'pending', label: string }} ValidationStatus */

	const S = $derived(getStats(getLocale()));
	const navItems = $derived(getSectionNavItems(getLocale(), '/validation'));

	// Word-Length and Entropy expose no runtime verdict (static reference tables) —
	// default them to a neutral badge instead of leaving them stuck on "pending".
	/** @type {Record<string, ValidationStatus>} */
	let statuses = $state({
		'word-length': { level: 'neutral', label: '—' },
		'entropy': { level: 'neutral', label: '—' },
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
	function scrollToSection(id) {
		sidebar.active = id;
		history.replaceState(null, '', id ? `#${id}` : window.location.pathname);
		document.getElementById(id || 'val-overview')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
	}

	$effect(() => {
		sidebar.page = 'validation';
		sidebar.onSelect = scrollToSection;
		return () => { sidebar.page = null; };
	});

	$effect(() => {
		sidebar.items = filteredItems;
	});

	onMount(() => {
		const hash = window.location.hash.slice(1);
		if (hash) {
			sidebar.active = hash;
			requestAnimationFrame(() => {
				document.getElementById(hash)?.scrollIntoView({ block: 'start' });
			});
		}
	});

	$effect(() => {
		const ids = navItems.map((item) => item.id);
		const targets = /** @type {HTMLElement[]} */ (
			['val-overview', ...ids].map((id) => document.getElementById(id)).filter(Boolean)
		);
		if (!targets.length) return;

		// Deterministic scrollspy — see ApiSidebar/routes/api/+page.svelte for the
		// same last-section-past-the-line approach.
		function updateActive() {
			const navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 0;
			const line = navH + 32;
			let current = targets[0];
			for (const el of targets) {
				if (el.getBoundingClientRect().top - line <= 0) current = el;
				else break;
			}
			sidebar.active = current.id === 'val-overview' ? '' : current.id;
			const hash = current.id === 'val-overview' ? '' : `#${current.id}`;
			if (window.location.hash !== hash) history.replaceState(null, '', hash || window.location.pathname);
		}

		let ticking = false;
		function onScroll() {
			if (ticking) return;
			ticking = true;
			requestAnimationFrame(() => {
				updateActive();
				ticking = false;
			});
		}

		updateActive();
		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('resize', onScroll);
		return () => {
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('resize', onScroll);
		};
	});
</script>

<svelte:head>
	<title>{pageTitle(getLocale(), tt('page.validation.title'))}</title>
	<meta name="description" content={tt('page.validation.desc')} />
</svelte:head>

<div class="val-shell">
	<aside class="val-sidebar" aria-label={tt('page.validation.title')}>
		<ValidationSidebar items={filteredItems} activeSection={sidebar.active} bind:filterText={sidebar.filter} onSelect={scrollToSection} />
	</aside>

	<main class="val-main">
		<section class="val-overview" id="val-overview">
			<div class="lbl-xs overview-kicker">{tt('page.validation.kicker')}</div>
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
			<table class="dt val-legend-table">
				<tbody>
					<tr><td><span class="legend-badge legend-badge--pass">{tt('val.status.pass')}</span></td><td>{tt('val.overview.legend.pass')}</td></tr>
					<tr><td><span class="legend-badge legend-badge--warn">{tt('val.status.warn')}</span></td><td>{tt('val.overview.legend.warn')}</td></tr>
					<tr><td><span class="legend-badge legend-badge--fail">{tt('val.status.fail')}</span></td><td>{tt('val.overview.legend.fail')}</td></tr>
					<tr><td><span class="legend-badge legend-badge--neutral">—</span></td><td>{tt('val.overview.legend.neutral')}</td></tr>
				</tbody>
			</table>

			<p class="overview-footer">{tt('page.validation.footer', {
				backtest: S.backtestFraction,
				lexicon: S.lexicon,
				rules: S.rules,
			})}</p>
		</section>

		{#if !filteredItems.length}
			<p class="no-results">{tt('val.noResults', { q: sidebar.filter })}</p>
		{:else}
			{#if visibleIds.has('backwards-test')}<BacktestSection onStatus={statusHandler('backwards-test')} />{/if}
			{#if visibleIds.has('cut')}<CutSection onStatus={statusHandler('cut')} />{/if}
			{#if visibleIds.has('segmentation')}<SegmentationSection onStatus={statusHandler('segmentation')} />{/if}
			{#if visibleIds.has('edge-check')}<EdgeCheckSection onStatus={statusHandler('edge-check')} />{/if}
			{#if visibleIds.has('gibberish')}<GibberishSection onStatus={statusHandler('gibberish')} />{/if}
			{#if visibleIds.has('word-length')}<WordLengthSection />{/if}
			{#if visibleIds.has('entropy')}<EntropySection />{/if}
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
		background: var(--parch-d);
		border-right: 1px solid var(--border);
		z-index: var(--z-sidebar);

		@media (max-width: 768px) {
			display: none;
		}
	}

	.val-main {
		min-width: 0;
		padding: 3rem 3.5rem 2rem;
		max-width: calc(var(--content-max) + 7rem);

		@media (max-width: 1100px) { padding: 2rem 2rem 1.5rem; }
		@media (max-width: 768px)  { padding: 1.5rem 1rem 1rem; }
	}

	.val-overview {
		scroll-margin-top: 1.5rem;
		margin-bottom: 2.5rem;

		& .overview-kicker {
			letter-spacing: .22em;
			margin-bottom: .6rem;
		}

		& .overview-title {
			font-family: var(--font-display);
			font-size: var(--text-2xl);
			font-weight: 400;
			line-height: 1.2;
			color: var(--red);
			margin: 0 0 .3rem;
		}

		& .overview-sub {
			font-family: var(--font-smallcaps);
			font-size: var(--text-xs);
			letter-spacing: .08em;
			color: var(--ink-f);
			margin-bottom: 1.4rem;
		}

		& .overview-intro {
			font-size: var(--text-sm);
			color: var(--ink-l);
			line-height: 1.7;
			margin-bottom: 1.2rem;
		}

		& .overview-footer {
			font-size: var(--text-xs);
			color: var(--ink-f);
			margin-top: 1rem;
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
		background: var(--parch-d);
		border: 1px solid var(--border);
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

	.val-legend-table {
		font-size: var(--text-xs);
		width: 100%;

		& td {
			padding: .35rem .6rem .35rem 0;
			vertical-align: top;
			line-height: 1.6;
			color: var(--ink-l);
		}

		& td:first-child {
			white-space: nowrap;
			width: 4.5rem;
		}
	}

	.legend-badge {
		font-family: var(--font-mono);
		font-size: .6875rem;
		font-weight: 700;
		letter-spacing: .04em;
	}

	.legend-badge--pass    { color: var(--green); }
	.legend-badge--warn    { color: var(--gold); }
	.legend-badge--fail    { color: var(--red); }
	.legend-badge--neutral { color: var(--ink-f); font-weight: 400; }

	.no-results {
		font-size: var(--text-xs);
		color: var(--ink-f);
		font-style: italic;
		padding: 1rem 0;
	}

	:global(.val-main .section + .section) {
		margin-top: 3rem;
		padding-top: 3rem;
		border-top: 1px solid var(--parch-dk);
	}
</style>

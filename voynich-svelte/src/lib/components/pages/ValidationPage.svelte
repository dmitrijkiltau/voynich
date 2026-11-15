<script>
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import { LEXICON, STATS, pageTitle } from '$lib';
	import { getLocale, link, tt } from '$lib/i18n/locale.svelte.js';
	import ToolShell from '$lib/components/ToolShell.svelte';
	import ToolDossier from '$lib/components/ToolDossier.svelte';
	import ToolPager from '$lib/components/ToolPager.svelte';
	import ValidationBoard from '$lib/components/sections/validierung/ValidationBoard.svelte';
	import ModelComparisonSection from '$lib/components/sections/validierung/ModelComparisonSection.svelte';
	import BacktestSection from '$lib/components/sections/validierung/BacktestSection.svelte';
	import CutSection from '$lib/components/sections/validierung/CutSection.svelte';
	import SegmentationSection from '$lib/components/sections/validierung/SegmentationSection.svelte';
	import EdgeCheckSection from '$lib/components/sections/validierung/EdgeCheckSection.svelte';
	import GibberishSection from '$lib/components/sections/validierung/GibberishSection.svelte';
	import WordLengthSection from '$lib/components/sections/validierung/WordLengthSection.svelte';
	import SlotGrammarSection from '$lib/components/sections/validierung/SlotGrammarSection.svelte';
	import EntropySection from '$lib/components/sections/validierung/EntropySection.svelte';
	import ZipfSection from '$lib/components/sections/validierung/ZipfSection.svelte';
	import HapaxSection from '$lib/components/sections/validierung/HapaxSection.svelte';
	import OpenProblemsSection from '$lib/components/sections/validierung/OpenProblemsSection.svelte';
	import {
		ARCHIVED_CHECKS, CHECK_GROUPS, CHECK_SCALES, RELEASE_RUN, THRESHOLDS, backtestLevel, zipfLevel, zoneLevel,
	} from '$lib/components/sections/validierung/validation.data.js';
	import { op5Verdict } from '$lib/components/sections/validierung/cut.utils.js';
	import { releaseCut, releaseGibberish, gibberishHeadlineRate } from '$lib/components/sections/validierung/protocol.cache.js';
	import { getDefaultSegmentationResult } from '$lib/components/sections/validierung/segmentation.cache.js';
	import { MANUSCRIPT_PROBLEMS } from '$lib/components/sections/validierung/open-problems.data.js';
	import { MODELS } from '$lib/components/sections/validierung/model-comparison.data.js';
	import { WORD_LENGTH_CONTENT } from '$lib/components/sections/validierung/word-length.content.js';
	import { SLOT_GRAMMAR_CONTENT } from '$lib/components/sections/validierung/slot-grammar.content.js';
	import { ENTROPY_CONTENT } from '$lib/components/sections/validierung/entropy.content.js';
	import { getSectionNavItems } from '$lib/components/nav.data.js';
	import { sidebar } from '$lib/sidebar.svelte.js';

	/** @typedef {import('$lib/components/sections/validierung/validation.data.js').ValidationStatus} ValidationStatus */

	/**
	 * `manuscript`: the model-independent checks (/validation). `archive`: the tests
	 * of the archived Hebrew reading model (/archive/validation).
	 * @type {{ scope?: 'manuscript'|'archive' }}
	 */
	let { scope = 'manuscript' } = $props();

	const archive = $derived(scope === 'archive');
	const base = $derived(archive ? '/archive/validation' : '/validation');

	const navItems = $derived(getSectionNavItems(getLocale(), base));

	/**
	 * Reference audits without a runtime verdict: their lead figure and the open
	 * problem they address.
	 * @type {Record<string, { op: string, headline: { value: string, label: string } }>}
	 */
	const REFERENCE = {
		'word-length': { op: 'OP1', headline: WORD_LENGTH_CONTENT.headline[0] },
		'slot-grammar': { op: 'OP2', headline: SLOT_GRAMMAR_CONTENT.headline[0] },
		'entropy': { op: 'OP3', headline: ENTROPY_CONTENT.headline[0] },
	};

	/** @param {'pass'|'warn'|'fail'} level */
	const verdict = (level) => ({ level, label: tt(`val.status.${level}`) });

	/**
	 * Overview values before a check has run in this session: verdicts derived
	 * from the current data files, the seeded protocol run that each check also
	 * shows when opened, the lead figure for reference audits. Built lazily, so a
	 * page only computes the checks it lists (the protocol runs are the costly ones).
	 * @type {Record<string, () => ValidationStatus>}
	 */
	const STATUS_BUILDERS = {
		'model-comparison': () => {
			const models = MODELS.length - 1;
			return { level: 'neutral', label: `${models}`, value: models, display: `${models}`, source: 'reference' };
		},
		'backwards-test': () => ({
			...verdict(backtestLevel(STATS.backtestPctI, STATS.backtestPctII)),
			value: STATS.backtestPctI, display: `${STATS.backtestPctI} %`, source: 'data',
		}),
		'cut': () => {
			const cutRun = releaseCut(LEXICON).phase1;
			const cut = op5Verdict(cutRun.topGapMedian, cutRun.sampleSize);
			return {
				...verdict(cut === 'ok' ? 'pass' : cut),
				value: cutRun.topGapMedian, display: String(cutRun.topGapMedian), source: 'seeded',
			};
		},
		'gibberish': () => {
			// The check's verdict follows the highest rate of generator and controls.
			const gibberishRate = gibberishHeadlineRate(releaseGibberish(LEXICON));
			return {
				...verdict(zoneLevel(THRESHOLDS.gibberish, gibberishRate)),
				value: gibberishRate, display: `${gibberishRate.toFixed(1)} %`, source: 'seeded',
			};
		},
		'segmentation': () => {
			const count = getDefaultSegmentationResult().salientCount;
			return { level: 'neutral', label: `${count}`, value: count, display: `${count}`, source: 'data' };
		},
		'segmentation-grammar': () => {
			const segPct = Math.round(getDefaultSegmentationResult().comparison.matchRate * 100);
			return {
				...verdict(zoneLevel(THRESHOLDS.segmentation, segPct)),
				value: segPct, display: `${segPct} %`, source: 'data',
			};
		},
		'edge-check': () => {
			const edge = Number(STATS.edgeMergeCandidates);
			return { level: 'neutral', label: `${edge}`, value: edge, display: `${edge}`, source: 'data' };
		},
		...Object.fromEntries(Object.entries(REFERENCE).map(([id, r]) => [
			id, () => /** @type {ValidationStatus} */ ({ level: 'neutral', label: r.op, display: r.headline.value, source: 'reference' }),
		])),
		'hapax': () => {
			const hapaxShare = /** @type {number} */ (MODELS[0].values.hapax);
			return {
				level: 'neutral', label: 'OP16', value: hapaxShare,
				display: hapaxShare.toLocaleString(getLocale(), { minimumFractionDigits: 3 }), source: 'reference',
			};
		},
		'open-problems': () => {
			const open = MANUSCRIPT_PROBLEMS.filter((p) => p.status === 'offen').length;
			return { level: 'neutral', label: `${open}`, value: open, display: `${open}`, source: 'data' };
		},
	};

	/** @returns {Record<string, ValidationStatus>} */
	const initialStatuses = () => Object.fromEntries(navItems.map((item) => [item.id, STATUS_BUILDERS[item.id]?.()]).filter(([, status]) => status));

	/** Results of checks run (or fetched) in this session — override the initial values. @type {Record<string, ValidationStatus>} */
	let computed = $state({});

	/** @type {Record<string, ValidationStatus>} */
	const statuses = $derived({ ...initialStatuses(), ...computed });

	/** @param {string} id */
	function statusHandler(id) {
		return (/** @type {ValidationStatus} */ status) => { computed[id] = { ...status, source: 'live' }; };
	}

	/** @type {ValidationStatus} */
	const PENDING = $derived({ level: 'pending', label: tt('val.status.pending') });

	const items = $derived(navItems.map((item) => ({
		...item,
		status: statuses[item.id] ?? PENDING,
	})));

	/** @param {string} id */
	const checkHref = (id) => link(`${base}?check=${id}`);

	const boardGroups = $derived(CHECK_GROUPS.map((group) => ({
		id: group.id,
		label: tt(`val.group.${group.id}`),
		items: group.checks.flatMap((id) => {
			const item = items.find((i) => i.id === id);
			if (!item) return [];
			return [{
				id,
				label: item.label,
				href: checkHref(id),
				status: item.status,
				caption: REFERENCE[id]?.headline.label ?? tt(`val.metric.${id}`),
				source: tt(`val.source.${item.status.source ?? 'pending'}`, { seed: RELEASE_RUN.seed }),
				scale: CHECK_SCALES[id],
			}];
		}),
	})).filter((group) => group.items.length));

	const VERDICT_LEVELS = /** @type {const} */ (['pass', 'warn', 'fail']);
	const LEGEND_LEVELS = /** @type {const} */ ([...VERDICT_LEVELS, 'neutral']);

	const summaryCounts = $derived.by(() => {
		const counts = { pass: 0, warn: 0, fail: 0, neutral: 0, pending: 0 };
		for (const item of items) counts[item.status.level]++;
		return counts;
	});

	// A legacy `#id` anchor (old links, copied section links) selects its check
	// too — only after hydration, since the server never sees the hash.
	let mounted = $state(false);

	/** Selected check from `?check=` (or a legacy anchor); empty = overview. */
	const activeId = $derived.by(() => {
		const id = page.url.searchParams.get('check') ?? (mounted ? page.url.hash.slice(1) : '');
		return navItems.some((item) => item.id === id) ? id : '';
	});
	const activeIndex = $derived(navItems.findIndex((item) => item.id === activeId));
	const activeItem = $derived(navItems[activeIndex]);
	const pageName = $derived(tt(archive ? 'page.archive-validation.title' : 'page.validation.title'));
	const prevItem = $derived(navItems[activeIndex - 1]);
	const nextItem = $derived(activeIndex >= 0 ? navItems[activeIndex + 1] : undefined);

	onMount(() => {
		mounted = true;

		// A legacy `#id` anchor of an archived check belongs to the archive page now.
		const legacy = page.url.hash.slice(1);
		if (!archive && !page.url.searchParams.has('check') && ARCHIVED_CHECKS.includes(legacy)) {
			goto(link(`/archive/validation?check=${legacy}`), { replaceState: true });
			return;
		}

		if (archive) return;

		// Zipf's verdict needs the corpus curve from the API; fetch it once so the
		// board has a value without opening the check.
		fetch('/api/zipf')
			.then((res) => (res.ok ? res.json() : null))
			.then((data) => {
				const v = data?.series?.voynich;
				if (!v || computed.zipf) return;
				const label = `α ${v.alpha.toFixed(2)}`;
				computed.zipf = { level: zipfLevel(v.alpha, v.r2), label, value: v.alpha, display: label, source: 'data' };
			})
			.catch(() => { /* the board keeps the pending state */ });
	});

	// The header's burger menu renders the check list on mobile.
	$effect(() => {
		sidebar.page = 'validation';
		sidebar.onSelect = (id) => goto(id ? checkHref(id) : link(base));
		return () => { sidebar.page = null; };
	});

	$effect(() => {
		const q = sidebar.filter.trim().toLowerCase();
		sidebar.items = q ? items.filter((item) => item.label.toLowerCase().includes(q)) : items;
	});

	$effect(() => {
		sidebar.active = activeId;
	});
</script>

<svelte:head>
	<title>{pageTitle(getLocale(), activeItem ? `${activeItem.label} · ${pageName}` : pageName)}</title>
	<meta name="description" content={tt(archive ? 'page.archive-validation.desc' : 'page.validation.desc')} />
</svelte:head>

{#snippet pager()}
	<ToolPager
		backHref={link(base)}
		backLabel={tt('val.sidebar.overview')}
		prev={prevItem ? { href: checkHref(prevItem.id), label: prevItem.label } : null}
		next={nextItem ? { href: checkHref(nextItem.id), label: nextItem.label } : null}
		position="{activeIndex + 1} / {navItems.length}"
		positionTitle={tt('val.pager.position', { n: activeIndex + 1, total: navItems.length })}
	/>
{/snippet}

<ToolShell
	title={pageName}
	subtitle={activeItem?.label ?? tt(archive ? 'val.overview.subtitle.archive' : 'val.overview.subtitle', { count: navItems.length })}
	actions={activeItem ? pager : undefined}
>
	{#if activeItem}
		<ToolDossier>
			{#snippet side()}
				<div class="val-side">
					<ValidationBoard groups={boardGroups} {activeId} compact />
				</div>
			{/snippet}

			<div class="val-sheet">
				{#if activeId === 'model-comparison'}<ModelComparisonSection />
				{:else if activeId === 'backwards-test'}<BacktestSection onStatus={statusHandler('backwards-test')} />
				{:else if activeId === 'cut'}<CutSection onStatus={statusHandler('cut')} />
				{:else if activeId === 'gibberish'}<GibberishSection onStatus={statusHandler('gibberish')} />
				{:else if activeId === 'segmentation'}<SegmentationSection onStatus={statusHandler('segmentation')} />
				{:else if activeId === 'segmentation-grammar'}<SegmentationSection grammar onStatus={statusHandler('segmentation-grammar')} />
				{:else if activeId === 'edge-check'}<EdgeCheckSection onStatus={statusHandler('edge-check')} />
				{:else if activeId === 'slot-grammar'}<SlotGrammarSection />
				{:else if activeId === 'word-length'}<WordLengthSection />
				{:else if activeId === 'entropy'}<EntropySection />
				{:else if activeId === 'zipf'}<ZipfSection onStatus={statusHandler('zipf')} />
				{:else if activeId === 'hapax'}<HapaxSection />
				{:else if activeId === 'open-problems'}<OpenProblemsSection onStatus={statusHandler('open-problems')} />
				{/if}
			</div>
		</ToolDossier>
	{:else}
		<div class="val-overview">
			<p class="val-intro">{tt(archive ? 'val.overview.intro.archive' : 'val.overview.intro')}</p>
			<p class="val-intro">
				<a href={link(archive ? '/validation' : '/archive/validation')}>{tt(archive ? 'val.overview.toManuscript' : 'val.overview.toArchive')}</a>
			</p>

			<div class="val-summary">
				{#each VERDICT_LEVELS as level (level)}
					{#if summaryCounts[level]}
						<span class="val-pill val-pill--{level}">{summaryCounts[level]} {tt(`val.status.${level}`)}</span>
					{/if}
				{/each}
			</div>

			<ValidationBoard groups={boardGroups} />

			<section class="val-legend" aria-labelledby="val-legend-title">
				<h2 id="val-legend-title" class="val-legend-title">{tt('val.overview.legendTitle')}</h2>
				<dl>
					{#each LEGEND_LEVELS as level (level)}
						<div class="val-legend-row">
							<dt class="val-legend-badge val-legend-badge--{level}">{level === 'neutral' ? '—' : tt(`val.status.${level}`)}</dt>
							<dd>{tt(`val.overview.legend.${level}`)}</dd>
						</div>
					{/each}
				</dl>
			</section>
		</div>
	{/if}
</ToolShell>

<style>
	.val-overview {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
		padding: 1.25rem 2.5rem 2rem;
		color: var(--dark-text);

		@media (max-width: 1200px) { padding-inline: 1.8rem; }
		@media (max-width: 900px) { padding: 1rem; }
	}

	.val-intro {
		margin: 0;
		max-width: 60rem;
		font-size: var(--text-sm);
		line-height: 1.6;
		color: var(--dark-text-dim);
	}

	.val-summary {
		display: flex;
		flex-wrap: wrap;
		gap: .5rem;
	}

	.val-pill {
		padding: .18rem .6rem;
		border: 1px solid var(--dark-border);
		border-radius: var(--radius-full);
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		font-weight: 700;
		letter-spacing: .04em;
		color: var(--dark-text-dim);

		&.val-pill--pass { color: color-mix(in srgb, var(--green) 55%, var(--dark-text)); }
		&.val-pill--warn { color: color-mix(in srgb, var(--gold) 75%, var(--dark-text)); }
		&.val-pill--fail { color: color-mix(in srgb, var(--red) 70%, var(--dark-text)); }
	}

	.val-legend {
		padding-top: 1rem;
		border-top: 1px solid var(--dark-border);

		& dl {
			display: grid;
			grid-template-columns: repeat(auto-fill, minmax(18rem, 1fr));
			gap: .4rem 1.5rem;
			margin: 0;
		}
	}

	.val-legend-title {
		margin: 0 0 .5rem;
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		font-weight: 400;
		letter-spacing: .12em;
		text-transform: uppercase;
		color: var(--dark-text-dim);
	}

	.val-legend-row {
		display: flex;
		align-items: baseline;
		gap: .6rem;

		& dd {
			margin: 0;
			font-size: var(--text-xs);
			line-height: 1.45;
			color: var(--dark-text-mid);
		}
	}

	.val-legend-badge {
		flex-shrink: 0;
		min-width: 2.6rem;
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		font-weight: 700;
		letter-spacing: .04em;
		white-space: nowrap;

		&.val-legend-badge--pass { color: color-mix(in srgb, var(--green) 55%, var(--dark-text)); }
		&.val-legend-badge--warn { color: color-mix(in srgb, var(--gold) 75%, var(--dark-text)); }
		&.val-legend-badge--fail { color: color-mix(in srgb, var(--red) 70%, var(--dark-text)); }
		&.val-legend-badge--neutral { color: var(--dark-text-dim); font-weight: 400; }
	}

	/* The board list duplicates the bar's pager and the burger menu on narrow screens. */
	.val-side {
		@media (max-width: 900px) { display: none; }
		@media print { display: none; }
	}

	/*
	 * The checks keep their parchment styling (tables, protocols, print layout)
	 * on a light sheet inside the dark tool frame.
	 */
	.val-sheet {
		min-width: 0;
		border: 1px solid var(--dark-border);
		border-radius: var(--radius-md);
		background: var(--parch);
		color: var(--ink);

		& :global(section.section-outer) {
			padding-inline: 1.8rem;
			border-bottom: none;

			@media (max-width: 480px) { padding-inline: 1rem; }
		}

		@media print {
			border: none;
			background: none;
		}
	}
</style>

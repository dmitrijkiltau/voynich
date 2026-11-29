<script>
	import { MANUSCRIPT_PROBLEMS, ARCHIVED_PROBLEMS } from './open-problems.data.js';
	import { resolveOpenProblem } from '$lib/index.js';
	import Section from '$lib/components/Section.svelte';
	import InfoCard from '$lib/components/InfoCard.svelte';
	import ProblemMatrix from './ProblemMatrix.svelte';
	import { slide } from 'svelte/transition';
	import { openProblemsContent } from './open-problems.content.js';
	import { modelComparisonContent } from './model-comparison.content.js';
	import { getLocale, link } from '$lib/i18n/locale.svelte.js';

	/**
	 * `scope` picks the list: findings about the manuscript (validation page) or
	 * the problems of the archived Hebrew reading model (archive page).
	 * The archive passes `resolve` (resolveModelProblem), which fills the model's figures.
	 * @type {{
	 *   scope?: 'manuscript'|'archive',
	 *   resolve?: typeof resolveOpenProblem,
	 *   onStatus?: (status: import('./validation.data.js').ValidationStatus) => void,
	 * }}
	 */
	let { scope = 'manuscript', resolve = resolveOpenProblem, onStatus } = $props();

	const archived = $derived(scope === 'archive');
	const items = $derived(archived ? ARCHIVED_PROBLEMS : MANUSCRIPT_PROBLEMS);

	/** The archive starts collapsed, the validation page opens every unresolved entry. @type {Record<string, boolean>} */
	let openState = $state(
		Object.fromEntries([...MANUSCRIPT_PROBLEMS, ...ARCHIVED_PROBLEMS].map(p => [p.id, p.scope !== 'hebrew-model' && p.status !== 'gelöst']))
	);

	$effect(() => {
		const open = items.filter(p => p.status === 'offen').length;
		onStatus?.({ level: 'neutral', label: `${open}`, value: open, display: `${open}` });
	});

	const locale = $derived(getLocale());
	const C = $derived(openProblemsContent(locale));
	const chrome = $derived(archived ? C.archived : C);
	/** @type {Record<string, { title: string }>} */
	const tests = $derived(modelComparisonContent(locale).tests);

	/** Working hypotheses longer than this start collapsed. */
	const HYPOTHESIS_COLLAPSE_CHARS = 1000;
	/** @type {Record<string, string>} */
	const severityLabels = $derived(C.severity);
	/** @type {Record<string, string>} */
	const statusLabels = $derived(C.status);

	/** Matrix filter; null = any. @type {string | null} */
	let severityFilter = $state(null);
	/** @type {string | null} */
	let statusFilter = $state(null);

	const visibleProblems = $derived(items.filter((p) =>
		(severityFilter == null || p.severity === severityFilter) && (statusFilter == null || p.status === statusFilter)));

	/** Matrix axes: only values that occur, in the order of their labels. */
	const severityAxis = $derived(Object.entries(/** @type {Record<string, string>} */ (C.severityShort))
		.filter(([key]) => items.some((p) => p.severity === key))
		.map(([key, label]) => ({ key, label })));
	const statusAxis = $derived(Object.entries(statusLabels)
		.filter(([key]) => items.some((p) => p.status === key))
		.map(([key, label]) => ({ key, label })));

	/** @param {string} id */
	function toggle(id) {
		openState[id] = !openState[id];
	}
</script>

<Section id="open-problems">
	<h2>{chrome.title}</h2>
	<p>{chrome.intro}</p>

	<div class="open-problems">
		{#if archived}
			<InfoCard tone="red" title={C.archived.auditNote.title} class="audit-note">
				<p>{@html C.archived.auditNote.textHtml}</p>
			</InfoCard>
		{/if}

		<ProblemMatrix
			items={items}
			severities={severityAxis}
			statuses={statusAxis}
			bind:severity={severityFilter}
			bind:status={statusFilter}
			labels={C.matrix}
		/>

		<p class="filter-state" aria-live="polite">
			{C.matrix.showing(visibleProblems.length, items.length)}
			{#if severityFilter != null || statusFilter != null}
				<button type="button" class="filter-reset" onclick={() => { severityFilter = null; statusFilter = null; }}>{C.matrix.showAll}</button>
			{/if}
		</p>

		<div class="problem-list">
			{#each visibleProblems as problem (problem.id)}
				{@const p = resolve(problem, locale)}
				{@const hypothesis = p.hypothesis ?? ''}
				<div class="problem-card" class:moratorium={p.status === 'moratorium'} class:is-closed={!openState[p.id]}>
					<button class="problem-header" onclick={() => toggle(p.id)} aria-expanded={openState[p.id]}>
						<span class="problem-id">{p.id}</span>
						<span class="problem-title">{p.title}</span>
						<span class="badge severity-{p.severity}">{severityLabels[p.severity] ?? p.severity}</span>
						<span class="badge status-{p.status}">{statusLabels[p.status] ?? p.status}</span>
						<span class="chevron" class:open={openState[p.id]}></span>
					</button>
					{#if openState[p.id]}
						<div class="problem-body-wrap" transition:slide={{ duration: 180 }}>
							<p class="problem-body">{p.problem}</p>
							{#if p.findings}
								{#if p.findings.length}
									<p class="hyp-label">{C.findingsLabel}</p>
								{/if}
								<ul class="problem-points">
									{#each p.findings as finding (finding.text)}
										<li>
											{finding.text}
											{#if finding.tests.length}
												<span class="finding-tests">
													{C.testsLabel}
													{#each finding.tests as id, i (id)}{#if i > 0} · {/if}<a href="{link('/validation?check=tests')}#test-{id}">{tests[id].title}</a>{/each}
												</span>
											{/if}
										</li>
									{/each}
								</ul>
								{#if p.open}
									<p class="hyp-label">{C.openLabel}</p>
									<ul class="problem-points">
										{#each p.open as question (question)}
											<li>{question}</li>
										{/each}
									</ul>
								{/if}
								{#if p.method}
									<details class="problem-method">
										<summary class="hyp-label disclosure">{C.methodLabel}</summary>
										<p>{p.method}</p>
									</details>
								{/if}
							{:else if hypothesis.length > HYPOTHESIS_COLLAPSE_CHARS}
								<details class="problem-hyp">
									<summary class="hyp-label disclosure">{C.workingHypothesisLabel}</summary>
									{hypothesis}
								</details>
							{:else}
								<div class="problem-hyp">
									<span class="hyp-label">{C.workingHypothesisLabel}</span>
									{hypothesis}
								</div>
							{/if}
							{#if p.id === 'OP4'}
								<div class="op4-cta">
									<strong>{C.op4CtaTitle}</strong>
									{@html C.op4CtaHtml}
								</div>
							{/if}
							{#if p.id === 'OP1'}
								<p class="op1-link">{@html C.op1LinkHtml}</p>
							{/if}
							{#if p.id === 'OP2'}
								<p class="op1-link">{@html C.op2LinkHtml}</p>
							{/if}
							{#if p.id === 'OP3'}
								<p class="op1-link">{@html C.op3LinkHtml}</p>
							{/if}
							{#if p.id === 'OP-A'}
								<p class="op1-link">{@html C.opALinkHtml}</p>
							{/if}
							{#if p.id === 'OP16'}
								<p class="op1-link">{@html C.op16LinkHtml}</p>
							{/if}
						</div>
					{/if}
				</div>
			{/each}
		</div>
	</div>
</Section>

<style>
	:global(.audit-note) {
		margin-bottom: 1.5rem;
	}
	:global(.audit-note) p { margin: 0; font-size: var(--text-xs); }

	.filter-state {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: .3rem .9rem;
		margin: 0 0 1rem;
		font-size: var(--text-xs);
		color: var(--ink-f);
	}

	.filter-reset {
		padding: 0;
		border: none;
		background: none;
		font: inherit;
		color: var(--ink-l);
		text-decoration: underline;
		cursor: pointer;

		&:hover,
		&:focus-visible { color: var(--ink); }
	}

	.problem-list {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		margin-bottom: 1.5rem;
	}

	.problem-card {
		border: 1px solid var(--parch-dk);
		border-left: 3px solid var(--red);
		padding: .9rem 1.1rem;
		background: var(--glass-sm);

		&.moratorium {
			border-left-color: var(--gold);
		}

		&.is-closed {
			background: var(--glass-xs);

			& .problem-header {
				margin-bottom: 0;
			}
		}

		& .problem-header {
			appearance: none;
			background: none;
			border: none;
			padding: 0;
			font: inherit;
			color: inherit;
			text-align: left;
			width: 100%;
			cursor: pointer;
			display: flex;
			flex-wrap: wrap;
			align-items: center;
			gap: .4rem .6rem;
			margin-bottom: .5rem;

			&:focus-visible {
				outline: 2px solid var(--gold);
				outline-offset: 3px;
			}
		}

		& .chevron {
			margin-left: auto;
			flex-shrink: 0;
			width: .45rem;
			height: .45rem;
			border-right: 1.5px solid var(--ink-f);
			border-bottom: 1.5px solid var(--ink-f);
			transform: rotate(-45deg);
			transition: transform 180ms ease;

			&.open {
				transform: rotate(45deg);
			}
		}

		& .problem-id {
			font-family: var(--font-mono);
			font-size: var(--text-mono);
			color: var(--ink-f);
			background: var(--parch-dk);
			padding: .1rem .35rem;
		}

		& .problem-title {
			font-weight: 600;
			font-size: var(--text-base);
			flex: 1;
			min-width: 120px;
		}

		& .badge {
			font-family: var(--font-smallcaps);
			font-size: var(--text-xs);
			letter-spacing: .07em;
			padding: .15rem .45rem;
		}

		& .severity-hoch            { background: color-mix(in srgb, var(--red) 12%, transparent); color: var(--red); }
		& .severity-mittel          { background: color-mix(in srgb, var(--gold) 18%, transparent); color: color-mix(in srgb, var(--gold) 80%, var(--ink)); }
		& .severity-strukturell     { background: color-mix(in srgb, var(--ink-f) 12%, transparent); color: var(--ink-f); }
		& .severity-niedrig-mittel  { background: color-mix(in srgb, var(--gold) 10%, transparent); color: color-mix(in srgb, var(--gold) 70%, var(--ink)); }

		& .status-offen      { background: color-mix(in srgb, var(--red) 10%, transparent); color: var(--red); }
		& .status-ausstehend { background: color-mix(in srgb, var(--gold) 12%, transparent); color: color-mix(in srgb, var(--gold) 80%, var(--ink)); }
		& .status-moratorium { background: color-mix(in srgb, var(--gold) 18%, transparent); color: color-mix(in srgb, var(--gold) 80%, var(--ink)); }
		& .status-gelöst     { background: color-mix(in srgb, var(--green) 12%, transparent); color: color-mix(in srgb, var(--green) 80%, var(--ink)); }
		& .status-geschlossen  { background: color-mix(in srgb, var(--green) 12%, transparent); color: color-mix(in srgb, var(--green) 80%, var(--ink)); }
		& .status-teilweise-offen { background: color-mix(in srgb, var(--gold) 14%, transparent); color: color-mix(in srgb, var(--gold) 80%, var(--ink)); }
		& .status-geprüft\/entlastet { background: color-mix(in srgb, var(--green) 10%, transparent); color: color-mix(in srgb, var(--green) 70%, var(--ink)); }

		& .problem-body {
			font-size: var(--text-xs);
			color: var(--ink);
			margin-bottom: .5rem;
		}

		& .problem-hyp {
			font-size: var(--text-xs);
			color: var(--ink-f);
			border-left: 2px solid var(--parch-dk);
			padding-left: .7rem;
		}
	}

	details.problem-hyp {
		margin-top: .3rem;
	}


	.hyp-label {
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .08em;
		color: var(--ink-f);
		margin-right: .3rem;
	}

	.problem-points {
		margin: .3rem 0 .8rem;
		font-size: var(--text-xs);
		color: var(--ink);
		line-height: 1.55;

		& li + li { margin-top: .3rem; }
	}

	.finding-tests {
		display: block;
		color: var(--ink-f);
	}

	.problem-method {
		font-size: var(--text-xs);
		color: var(--ink-f);

		& p { margin: .4rem 0 0; }
	}

	.op1-link {
		margin-top: .5rem;
		font-size: var(--text-xs);
	}

	.op4-cta {
		margin-top: 1rem;
		padding: .8rem 1rem;
		background: color-mix(in srgb, var(--gold) 8%, transparent);
		border: 1px solid var(--gold);
		font-size: var(--text-sm);
		color: var(--ink);
		line-height: 1.55;

		& strong {
			display: block;
			font-family: var(--font-display);
			font-size: var(--text-base);
			color: var(--red);
			margin-bottom: .4rem;
		}
	}
</style>

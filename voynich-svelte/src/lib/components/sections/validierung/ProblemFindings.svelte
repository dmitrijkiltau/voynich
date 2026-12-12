<script>
	import FindingBars from './FindingBars.svelte';
	import { openProblemsContent } from './open-problems.content.js';
	import { modelComparisonContent } from './model-comparison.content.js';
	import { getLocale, link } from '$lib/i18n/locale.svelte.js';

	/**
	 * Findings (with links to their tests) and open questions of one open problem.
	 * @type {{ problem: Pick<import('./open-problems.data.js').ResolvedOpenProblem, 'findings' | 'open'> }}
	 */
	let { problem } = $props();

	const C = $derived(openProblemsContent(getLocale()));
	/** @type {Record<string, { title: string }>} */
	const tests = $derived(modelComparisonContent(getLocale()).tests);
	/** A list with figures is set as ruled rows instead of bullets. */
	const hasFigures = $derived(problem.findings.some((f) => f.key || f.bars));
</script>

{#if problem.findings.length}
	<p class="problem-label">{C.findingsLabel}</p>
	<ul class="problem-points" class:problem-points--figures={hasFigures}>
		{#each problem.findings as finding, f (f)}
			<li>
				{#if finding.key}
					<p class="finding-key">
						<strong class="finding-value">{finding.key.value}</strong>
						<span class="finding-label">{finding.key.label}</span>
					</p>
				{/if}
				{#if finding.bars}
					<FindingBars bars={finding.bars} />
				{/if}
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
{/if}
{#if problem.open}
	<p class="problem-label">{C.openLabel}</p>
	<ul class="problem-points">
		{#each problem.open as question (question)}
			<li>{question}</li>
		{/each}
	</ul>
{/if}

<style>
	.problem-label {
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

	.problem-points--figures {
		padding-left: 0;

		/* Opt out of the global prose-list marker (app.css `ul li`). */
		& > li {
			list-style: none;
			padding: .7rem 0;
			margin: 0;
			border-top: 1px dotted var(--parch-dk);

			&::before { content: none; }
		}
	}

	.finding-key {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: .2rem .8rem;
		margin: 0 0 .25rem;
	}

	.finding-value {
		flex: 0 0 8rem;
		font-family: var(--font-display);
		font-size: var(--text-lg);
		line-height: 1.25;
		color: var(--red);
	}

	.finding-label {
		flex: 1 1 14rem;
		font-weight: 600;
	}

	.finding-tests {
		display: block;
		color: var(--ink-f);
	}
</style>

<script>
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
</script>

{#if problem.findings.length}
	<p class="problem-label">{C.findingsLabel}</p>
	<ul class="problem-points">
		{#each problem.findings as finding (finding.text)}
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

	.finding-tests {
		display: block;
		color: var(--ink-f);
	}
</style>

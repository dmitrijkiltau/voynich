<script>
	import { isConf5, toStars, starRating } from '$lib';
	import InfoCard from '$lib/components/InfoCard.svelte';
	import Eva from '$lib/components/Eva.svelte';
	import { GRAMMAR_PREFIXES_DISPLAY as GRAMMAR_PREFIXES, GRAMMAR_SUFFIXES, VERB_PARADIGM } from './grammar.data.js';
	import { GRAMMAR_DETAIL } from './grammar-detail.data.js';
	import { GRAMMAR_CONTENT as C } from './grammar.content.js';
	import { RULES } from './grammar-rules.data.js';

	/** @type {{ id: 'prefix' | 'suffix' | 'schemata', label: string, count: number }[]} */
	const TABS = [
		{ id: 'prefix', label: C.tabs.prefix, count: GRAMMAR_PREFIXES.length },
		{ id: 'suffix', label: C.tabs.suffix, count: GRAMMAR_SUFFIXES.length },
		{ id: 'schemata', label: C.tabs.schemata, count: 2 },
	];

	/** @type {'prefix' | 'suffix' | 'schemata'} */
	let activeTab = $state('prefix');

	/** Focuses and activates the tab at `index`, wrapping around the ends (WAI-ARIA tablist pattern). @param {number} index */
	function focusTab(index) {
		const wrapped = (index + TABS.length) % TABS.length;
		activeTab = TABS[wrapped].id;
		document.getElementById(`grammar-tab-${TABS[wrapped].id}`)?.focus();
	}

	/** @param {KeyboardEvent} e */
	function onTabKeydown(e) {
		const current = TABS.findIndex(t => t.id === activeTab);
		if (e.key === 'ArrowRight') focusTab(current + 1);
		else if (e.key === 'ArrowLeft') focusTab(current - 1);
		else if (e.key === 'Home') focusTab(0);
		else if (e.key === 'End') focusTab(TABS.length - 1);
		else return;
		e.preventDefault();
	}

	/**
	 * Splits a Kernfunktion string on its "gloss — elaboration" convention so
	 * the grid row can show just the short gloss while the detail panel shows
	 * the rest, instead of the same text appearing in both places.
	 * @param {string} [fn]
	 * @returns {{ short: string, rest: string }}
	 */
	function splitFn(fn) {
		if (!fn) return { short: '', rest: '' };
		const i = fn.indexOf(' — ');
		return i === -1 ? { short: fn, rest: '' } : { short: fn.slice(0, i), rest: fn.slice(i + 3) };
	}

	/**
	 * Build the expandable detail panel for a grid row: merges the
	 * GRAMMAR_DETAIL override (grammar-detail.data.js) with a default derived
	 * from the base entry (example from ex_eva/ex_heb/de, content from the
	 * elaboration half of fn — see splitFn).
	 * @param {{ eva: string, de?: string, fn?: string, ex_eva?: string, ex_heb?: string }} row
	 * @returns {{
	 *   short: string,
	 *   example: { eva: string, heb: string, de: string } | null,
	 *   stats: { label: string, lines: string[] }[],
	 *   content: string,
	 * }}
	 */
	function buildDetail(row) {
		const ov = GRAMMAR_DETAIL[row.eva];
		const { short, rest } = splitFn(row.fn);
		const example = ov?.example
			?? (row.ex_eva && row.ex_heb ? { eva: row.ex_eva, heb: row.ex_heb, de: row.de ?? '' } : null);
		return { short, example, stats: ov?.stats ?? [], content: ov?.content ?? rest };
	}

	const RULE_IDS = new Set(RULES.map((/** @type {{ id: string }} */ r) => r.id));

	/**
	 * Turns rule-code mentions (e.g. "R45", "R52a") into links to their
	 * detail page — only for known ids, so an unrecognized "R…" token is
	 * left as plain text rather than becoming a dead link.
	 * @param {string} [text]
	 * @returns {string}
	 */
	function linkifyRules(text) {
		if (!text) return '';
		return text.replace(/\bR\d+[a-z]?\b/g, (id) =>
			RULE_IDS.has(id) ? `<a class="rule-link" href="/grammatik/${id}">${id}</a>` : id
		);
	}
</script>

<section class="section" id="grammar">
	<div class="section-inner wide">
		<h2>{C.title}</h2>
		<p>{C.intro}</p>

		<div class="tabs" role="tablist" aria-label={C.title} tabindex="-1" onkeydown={onTabKeydown}>
			{#each TABS as tab (tab.id)}
				<button
					class="tab {activeTab === tab.id ? 'active' : ''}"
					role="tab"
					id="grammar-tab-{tab.id}"
					aria-selected={activeTab === tab.id}
					aria-controls="grammar-panel-{tab.id}"
					tabindex={activeTab === tab.id ? 0 : -1}
					onclick={() => (activeTab = tab.id)}
				>{tab.label} <span class="tab-count">{tab.count}</span></button>
			{/each}
		</div>

		<div
			class="tab-panel"
			id="grammar-panel-prefix"
			role="tabpanel"
			aria-labelledby="grammar-tab-prefix"
			hidden={activeTab !== 'prefix'}
		>
			<div class="data-grid grid-5">
				<div class="grid-header">
					<div>{C.columns.eva}</div>
					<div>{C.columns.heb}</div>
					<div>{C.columns.fn}</div>
					<div>{C.columns.example}</div>
					<div>{C.columns.confidence}</div>
				</div>

				{#each GRAMMAR_PREFIXES as row (row.eva)}
					{@const detail = buildDetail(row)}
					<details class="row">
						<summary>
							<div class="cell cell-eva"><Eva>{row.eva}</Eva></div>
							<div class="cell cell-heb"><span class="heb-sm">{row.heb}</span></div>
							<div class="cell cell-fn">{@html linkifyRules(detail.short)}</div>
							<div class="cell cell-ex">{#if row.ex_eva}<Eva>{row.ex_eva}</Eva>{:else}—{/if}</div>
							<div class="cell cell-conf"><span class={isConf5(row.confidenceStars) ? 'conf5' : 'conf'} title={starRating(row.confidenceStars)}>{toStars(row.confidenceStars)}</span></div>
						</summary>
						<div class="row-details">
							{#if detail.stats.length}
								<div class="detail-stats">
									{#each detail.stats as block (block.label)}
										<span class="detail-label">{block.label}</span>
										<dl class="detail-list">
											{#each block.lines as line (line)}
												<div>{line}</div>
											{/each}
										</dl>
									{/each}
								</div>
							{/if}
							{#if detail.content}
								<div class="detail-content">{@html linkifyRules(detail.content)}</div>
							{/if}
							{#if detail.example}
								<div class="detail-example-col">
									<span class="detail-label">{C.detail.example}</span>
									<div class="detail-example">
										<span class="heb-sm">{detail.example.heb}</span>
										<div class="detail-example-de">{detail.example.de}</div>
									</div>
								</div>
							{/if}
						</div>
					</details>
				{/each}
			</div>

			<InfoCard tone="gold" title={C.verbParadigm.title} class="reveal">
				<p style="margin-bottom:.5rem;font-size:var(--text-xs)">{@html C.verbParadigm.intro}</p>
				<div class="table-wrap">
					<table class="dt" style="margin-top:.4rem">
						<thead>
							<tr>
								<th>{C.columns.evaPrefix}</th>
								<th>{C.columns.heb}</th>
								<th>{C.columns.de}</th>
								<th>{C.columns.folio}</th>
								<th>{C.columns.confidence}</th>
							</tr>
						</thead>
						<tbody>
							{#each VERB_PARADIGM as row (row.eva)}
								<tr class={row.negative ? 'row-negative' : row.candidate ? 'row-candidate' : ''}>
									<td><Eva>{row.eva}</Eva></td>
									<td><span class="heb-sm">{row.heb}</span></td>
									<td class="meaning">{row.de}</td>
									<td>{row.folio}</td>
									<td><span class={isConf5(row.confidenceStars) ? 'conf5' : 'conf'} title={starRating(row.confidenceStars)}>{toStars(row.confidenceStars)}</span></td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
				<div class="legend">
					<span class="legend-item legend-negative">{C.verbParadigm.legend.negative}</span>
					<span class="legend-item legend-candidate">{C.verbParadigm.legend.candidate}</span>
				</div>
			</InfoCard>
		</div>

		<div
			class="tab-panel"
			id="grammar-panel-suffix"
			role="tabpanel"
			aria-labelledby="grammar-tab-suffix"
			hidden={activeTab !== 'suffix'}
		>
			<div class="data-grid grid-4">
				<div class="grid-header">
					<div>{C.columns.eva}</div>
					<div>{C.columns.heb}</div>
					<div>{C.columns.fn}</div>
					<div>{C.columns.confidence}</div>
				</div>

				{#each GRAMMAR_SUFFIXES as row (row.eva)}
					<div class="row row-static">
						<div class="cell cell-eva"><Eva>{row.eva}</Eva></div>
						<div class="cell cell-heb"><span class="heb-sm">{row.heb}</span></div>
						<div class="cell cell-fn">{@html linkifyRules(row.fn)}</div>
						<div class="cell cell-conf"><span class={isConf5(row.confidenceStars) ? 'conf5' : 'conf'} title={starRating(row.confidenceStars)}>{toStars(row.confidenceStars)}</span></div>
					</div>
				{/each}
			</div>
		</div>

		<div
			class="tab-panel"
			id="grammar-panel-schemata"
			role="tabpanel"
			aria-labelledby="grammar-tab-schemata"
			hidden={activeTab !== 'schemata'}
		>
			<InfoCard tone="gold" title={C.prognosisA.title} class="reveal">
				<p style="margin-bottom:.5rem;font-size:var(--text-xs)">{C.prognosisA.intro}</p>
				<div class="schema">
					<div class="schema-step">
						<span class="heb-sm">דָּם·כְּהִי·חַם</span>
						<span class="lbl-xs lbl">{@html C.prognosisA.steps.symptom}</span>
					</div>
					<span class="schema-arrow">‡</span>
					<div class="schema-step" style="background:color-mix(in srgb, var(--blue) 6%, transparent);border-color:var(--blue)">
						<span class="heb-sm">{'{'+'plant}'}</span>
						<span class="lbl-xs lbl">{@html C.prognosisA.steps.separator}</span>
					</div>
					<span class="schema-arrow">‡</span>
					<div class="schema-step">
						<span class="heb-sm">שַׂם·חֲקַר</span>
						<span class="lbl-xs lbl">{@html C.prognosisA.steps.therapy}</span>
					</div>
					<span class="schema-arrow">→</span>
					<div class="schema-step" style="background:color-mix(in srgb, var(--red) 8%, transparent);border-color:var(--red)">
						<span class="heb-sm">שְאוֹל·אוֹר</span>
						<span class="lbl-xs lbl">{@html C.prognosisA.steps.prognosis}</span>
					</div>
					<span class="schema-arrow">→</span>
					<div class="schema-step" style="background:color-mix(in srgb, var(--gold) 8%, transparent)">
						<span class="heb-sm">= / קַיָּם</span>
						<span class="lbl-xs lbl">{@html C.prognosisA.steps.colon}</span>
					</div>
				</div>
			</InfoCard>

			<InfoCard tone="gold" title={C.prognosisT.title} class="reveal">
				<p style="margin-bottom:.5rem;font-size:var(--text-xs)">{C.prognosisT.intro}</p>
				<div class="schema">
					<div class="schema-step">
						<span class="heb-sm">דִּין</span>
						<span class="lbl-xs lbl">{@html C.prognosisT.steps.verdict}</span>
					</div>
					<span class="schema-arrow">→</span>
					<div class="schema-step">
						<span class="heb-sm">שֶׁ+Symptom</span>
						<span class="lbl-xs lbl">{@html C.prognosisT.steps.condition}</span>
					</div>
					<span class="schema-arrow">→</span>
					<div class="schema-step">
						<span class="heb-sm">כְּהִי · דַּל · דָּם</span>
						<span class="lbl-xs lbl">{@html C.prognosisT.steps.finding}</span>
					</div>
					<span class="schema-arrow">→</span>
					<div class="schema-step">
						<span class="heb-sm">לְכְּדֵי</span>
						<span class="lbl-xs lbl">{@html C.prognosisT.steps.goal}</span>
					</div>
					<span class="schema-arrow">→</span>
					<div class="schema-step" style="background:color-mix(in srgb, var(--red) 8%, transparent);border-color:var(--red)">
						<span class="heb-sm">שְׁאוֹל · אוֹר</span>
						<span class="lbl-xs lbl">{@html C.prognosisT.steps.prognosis}</span>
					</div>
				</div>
			</InfoCard>
		</div>
	</div>
</section>

<style>
	/* ── Tabs ─────────────────────────────────────────── */

	.tabs {
		display: flex;
		gap: .25rem;
		border-bottom: 2px solid var(--parch-d);
		margin-bottom: 1rem;
	}

	.tab {
		padding: .5rem 1rem;
		background: none;
		border: none;
		border-bottom: 2px solid transparent;
		margin-bottom: -2px;
		font-family: var(--font-ui);
		font-size: var(--text-base);
		font-weight: 600;
		color: var(--ink-f);
		cursor: pointer;
		transition: color var(--t-fast), border-color var(--t-fast);

		&:hover {
			color: var(--ink);
		}

		&.active {
			color: var(--ink);
			border-bottom-color: var(--red);
		}

		&:focus-visible {
			outline: 2px solid var(--red);
			outline-offset: -2px;
		}
	}

	.tab-count {
		font-size: var(--text-2xs);
		font-weight: 600;
		color: var(--ink-f);
		opacity: .7;
	}

	.tab-panel {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;

		&[hidden] {
			display: none;
		}
	}

	/* ── Data grid ────────────────────────────────────── */

	.data-grid {
		display: flex;
		flex-direction: column;
		border-top: 2px solid var(--parch-d);
	}

	.grid-header {
		display: grid;
		gap: 1rem;
		padding: .75rem 1rem;
		font-family: var(--font-smallcaps);
		font-size: var(--text-2xs);
		text-transform: uppercase;
		letter-spacing: .08em;
		color: var(--ink-f);
		font-weight: 600;
	}

	.grid-5 .grid-header,
	.grid-5 details.row > summary {
		grid-template-columns: 5.5rem 6.25rem 1fr 7rem 4.5rem;
	}

	.grid-4 .grid-header,
	.grid-4 .row-static {
		grid-template-columns: 5.5rem 6.25rem 1fr 4.5rem;
	}

	/* Header labels mirror their column's data alignment (eva/example/conf left, heb right). */
	.grid-5 .grid-header > :nth-child(1),
	.grid-4 .grid-header > :nth-child(1),
	.grid-5 .grid-header > :nth-child(4),
	.grid-5 .grid-header > :nth-child(5),
	.grid-4 .grid-header > :nth-child(4) {
		text-align: left;
	}

	.grid-5 .grid-header > :nth-child(2),
	.grid-4 .grid-header > :nth-child(2) {
		text-align: right;
	}

	details.row,
	.row-static {
		border-bottom: 1px solid var(--border);
	}

	details.row {
		transition: background var(--t-fast);

		&:hover {
			background: var(--parch-l);
		}

		&[open] {
			background: var(--parch-50);
			box-shadow: var(--shadow-md);
			margin: .5rem 0;
			border: 1px solid var(--border);
			border-radius: var(--radius-md);
		}
	}

	.row-static {
		display: grid;
		gap: 1rem;
		padding: 1rem;
		align-items: center;
	}

	summary {
		display: grid;
		position: relative;
		gap: 1rem;
		padding: 1rem 2rem 1rem 1rem;
		align-items: center;
		cursor: pointer;
		list-style: none;

		&::-webkit-details-marker {
			display: none;
		}

		&::after {
			content: '';
			position: absolute;
			right: .9rem;
			top: 50%;
			width: .45rem;
			height: .45rem;
			border-right: 2px solid var(--ink-f);
			border-bottom: 2px solid var(--ink-f);
			transform: translateY(-65%) rotate(-45deg);
			transition: transform var(--t-fast);
		}

		&:focus-visible {
			outline: 2px solid var(--red);
			outline-offset: -2px;
		}
	}

	details.row[open] summary::after {
		transform: translateY(-35%) rotate(45deg);
	}

	.cell-eva {
		text-align: left;
	}

	.cell-heb {
		text-align: right;
		font-family: var(--font-hebrew);
		font-size: var(--text-base);
		font-weight: 600;
		color: var(--red);
	}

	.cell-fn {
		color: var(--ink);
		overflow-wrap: anywhere;

		& :global(.rule-link) {
			font-weight: 600;
			white-space: nowrap;
		}
	}

	.cell-ex {
		text-align: left;
	}

	.cell-conf {
		text-align: left;
		white-space: nowrap;
	}

	/* Nudge the stars away from the expand chevron reserved in summary's padding. */
	summary .cell-conf {
		padding-right: .35rem;
	}

	/* ── Expandable detail panel ──────────────────────── */

	.row-details {
		/* Right padding matches summary's (which reserves room for the chevron) so the
		   shared 1fr column resolves to the same width and columns 4–5 stay aligned. */
		padding: 0 2rem 1.25rem 1rem;
		display: grid;
		grid-template-columns: 5.5rem 6.25rem 1fr 7rem 4.5rem;
		gap: 1rem;
		font-size: var(--text-xs);
		color: var(--ink-f);
	}

	.detail-stats {
		grid-column: 1 / 3;
		display: flex;
		flex-direction: column;
		gap: .1rem;
	}

	.detail-example-col {
		grid-column: 4 / 6;
		display: flex;
		flex-direction: column;
		gap: .1rem;
	}

	.detail-label {
		display: block;
		font-family: var(--font-smallcaps);
		font-size: var(--text-2xs);
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: .08em;
		color: var(--ink-f);
		margin: .35rem 0 .25rem;

		&:first-child {
			margin-top: 0;
		}
	}

	.detail-example-de {
		color: var(--ink);
		font-size: var(--text-xs);
		margin-top: .2rem;
	}

	.detail-list {
		margin: 0 0 .75rem;
		display: flex;
		flex-direction: column;
		gap: .15rem;
		line-height: 1.4;
	}

	.detail-content {
		grid-column: 3 / 4;
		line-height: 1.6;
		color: var(--ink-l);

		& :global(code) {
			word-break: break-word;
		}

		& :global(.rule-link) {
			font-weight: 600;
			white-space: nowrap;
		}
	}

	/* ── Verb paradigm ────────────────────────────────── */

	.row-negative td {
		color: var(--red);
	}

	.row-candidate {
		opacity: .55;
		font-style: italic;
	}

	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: .25rem 1.25rem;
		margin-top: .75rem;
		font-size: var(--text-2xs);
		color: var(--ink-f);
	}

	.legend-item {
		display: flex;
		align-items: center;
		gap: .4rem;

		&::before {
			content: '';
			display: inline-block;
			width: .6rem;
			height: .6rem;
			border-radius: var(--radius-full);
		}
	}

	.legend-negative::before {
		background: var(--red);
	}

	.legend-candidate::before {
		background: var(--ink-f);
		opacity: .55;
	}

	/* ── Responsive ───────────────────────────────────── */

	@media (max-width: var(--bp-md)) {
		.grid-header {
			display: none;
		}

		.grid-5 details.row > summary,
		.grid-4 .row-static {
			display: flex;
			flex-wrap: wrap;
			gap: .3rem .75rem;
		}

		.grid-5 .cell-fn,
		.grid-4 .cell-fn {
			flex-basis: 100%;
		}

		.grid-5 .cell-ex {
			flex-basis: 100%;
			text-align: left;
		}

		.row-details {
			grid-template-columns: 1fr;
			gap: .75rem;
			padding: 0 1rem 1.25rem;
		}

		.detail-stats,
		.detail-content,
		.detail-example-col {
			grid-column: 1;
		}
	}

	@media print {
		.tabs {
			display: none;
		}

		.tab-panel[hidden] {
			display: block !important;
		}

		details.row[open] {
			box-shadow: none;
		}
	}
</style>

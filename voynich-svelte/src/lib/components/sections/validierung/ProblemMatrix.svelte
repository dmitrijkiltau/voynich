<script>
	/** @typedef {{ key: string, label: string }} MatrixAxis */

	/**
	 * Severity × status count grid for the open problems that doubles as their
	 * filter: a row header filters by severity, a column header by status, a
	 * cell by both; selecting the active choice again clears it. Cells are
	 * shaded by count (one hue, light → dark) and always print their number.
	 *
	 * @type {{
	 *   items: { severity: string, status: string }[],
	 *   severities: MatrixAxis[],
	 *   statuses: MatrixAxis[],
	 *   severity: string | null,
	 *   status: string | null,
	 *   labels: {
	 *     caption: string,
	 *     corner: string,
	 *     cell: (n: number, severity: string, status: string) => string,
	 *   },
	 * }}
	 */
	let {
		items,
		severities,
		statuses,
		severity = $bindable(null),
		status = $bindable(null),
		labels,
	} = $props();

	/** @param {string | null} sv @param {string | null} st */
	const count = (sv, st) => items.filter((i) => (sv == null || i.severity === sv) && (st == null || i.status === st)).length;

	const max = $derived(Math.max(1, ...severities.flatMap((sv) => statuses.map((st) => count(sv.key, st.key)))));
	const filtering = $derived(severity != null || status != null);

	/** @param {string | null} sv @param {string | null} st */
	function select(sv, st) {
		const same = severity === sv && status === st;
		severity = same ? null : sv;
		status = same ? null : st;
	}

	/** @param {string} sv @param {string} st */
	const inFilter = (sv, st) => (severity == null || severity === sv) && (status == null || status === st);
</script>

<figure class="pm">
	<figcaption class="lbl-xs">{labels.caption}</figcaption>
	<div class="table-wrap">
		<table class="pm-table">
			<thead>
				<tr>
					<th scope="col" class="pm-corner">{labels.corner}</th>
					{#each statuses as st (st.key)}
						<th scope="col">
							<button
								type="button"
								class="pm-head"
								aria-pressed={status === st.key && severity == null}
								onclick={() => select(null, st.key)}
							>{st.label} <span class="pm-sum">{count(null, st.key)}</span></button>
						</th>
					{/each}
				</tr>
			</thead>
			<tbody>
				{#each severities as sv (sv.key)}
					<tr>
						<th scope="row">
							<button
								type="button"
								class="pm-head"
								aria-pressed={severity === sv.key && status == null}
								onclick={() => select(sv.key, null)}
							>{sv.label} <span class="pm-sum">{count(sv.key, null)}</span></button>
						</th>
						{#each statuses as st (st.key)}
							{@const n = count(sv.key, st.key)}
							<td>
								{#if n}
									<button
										type="button"
										class="pm-cell"
										class:is-out={filtering && !inFilter(sv.key, st.key)}
										style:--pm-share={n / max}
										aria-pressed={severity === sv.key && status === st.key}
										aria-label={labels.cell(n, sv.label, st.label)}
										onclick={() => select(sv.key, st.key)}
									>{n}</button>
								{:else}
									<span class="pm-empty" aria-hidden="true">·</span>
								{/if}
							</td>
						{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
</figure>

<style>
	.pm {
		margin: 0 0 .75rem;
	}

	.pm-table {
		margin-top: .4rem;
		border-collapse: separate;
		border-spacing: 2px;

		& th,
		& td {
			padding: 0;
			text-align: center;
			vertical-align: middle;
		}

		& th[scope='row'] {
			text-align: left;
		}

		& .pm-corner {
			padding-right: .6rem;
			text-align: left;
		}
	}

	.pm-corner {
		font-family: var(--font-smallcaps);
		font-size: var(--text-2xs);
		font-weight: 400;
		letter-spacing: .06em;
		color: var(--ink-f);
		white-space: nowrap;
	}

	.pm-head {
		width: 100%;
		padding: .25rem .5rem;
		border: 1px solid transparent;
		border-radius: var(--radius-sm);
		background: none;
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .04em;
		color: var(--ink-l);
		white-space: nowrap;
		cursor: pointer;

		&:hover,
		&:focus-visible {
			border-color: var(--parch-dk);
			color: var(--ink);
		}

		&[aria-pressed='true'] {
			border-color: var(--ink);
			color: var(--ink);
		}
	}

	.pm-sum {
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		color: var(--ink-f);
	}

	/* One hue, light → dark with the count; the number is always printed. */
	.pm-cell {
		width: 100%;
		min-width: 3rem;
		height: 2rem;
		border: 2px solid transparent;
		border-radius: var(--radius-sm);
		background: color-mix(in srgb, var(--chart-pos-3) calc(12% + var(--pm-share) * 40%), var(--parch));
		font-family: var(--font-mono);
		font-size: var(--text-sm);
		font-weight: 700;
		color: var(--ink);
		cursor: pointer;
		transition: opacity var(--t-fast), border-color var(--t-fast);

		&:hover,
		&:focus-visible {
			border-color: var(--ink-f);
		}

		&[aria-pressed='true'] {
			border-color: var(--ink);
		}

		&.is-out {
			opacity: .35;
		}
	}

	.pm-empty {
		display: grid;
		place-items: center;
		height: 2rem;
		color: var(--ink-f);
	}
</style>

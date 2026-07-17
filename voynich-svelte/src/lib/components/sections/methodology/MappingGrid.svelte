<script>
	let { MAPPING, onInsert = undefined } = $props();

	/** @type {Record<string, string>} */
	const GROUP_LABELS = {
		cons:     'Konsonanten',
		vowel:    'Vokalmarker',
		digraph:  'Digraphen',
		compound: 'Ligaturen & Composite',
	};

	const GROUP_ORDER = ['cons', 'vowel', 'digraph', 'compound'];

	/** @type {Map<string, typeof MAPPING>} */
	const grouped = $derived(
		GROUP_ORDER.reduce((m, g) => {
			const entries = (/** @type {Array<{group: string}>} */ (MAPPING)).filter(e => e.group === g);
			if (entries.length) m.set(g, entries);
			return m;
		}, new Map())
	);
</script>

<div class="mgrid-wrap">
	{#each grouped as [group, entries] ('mapping-group-' + group)}
		<div class="group">
			<div class="group-label lbl-xs">{GROUP_LABELS[group] ?? group}</div>
			<div class="mgrid">
				{#each entries as m (m.eva)}
					<button
						class="mcell"
						class:clickable={!!onInsert}
						role={onInsert ? 'button' : undefined}
						tabindex={onInsert ? 0 : undefined}
						title={onInsert ? `In Eingabe einfügen: ${m.eva}` : undefined}
						onclick={onInsert ? () => onInsert(m.eva) : undefined}
						onkeydown={onInsert ? (e) => (e.key === 'Enter' || e.key === ' ') && onInsert(m.eva) : undefined}
					>
						<span class="e">{m.eva}</span>
						<span class="arr">→</span>
						<span class="h">{m.heb}</span>
						<span class="g">{m.name}</span>
					</button>
				{/each}
			</div>
		</div>
	{/each}
</div>

<style>
	.mgrid-wrap {
		flex: 1 1 360px;
		display: flex;
		flex-direction: column;
		gap: 1.2rem;
		margin: .8rem 0;
	}

	.group-label {
		letter-spacing: .14em;
		color: var(--ink-f);
		margin-bottom: .4rem;
		padding-bottom: .25rem;
		border-bottom: 1px solid var(--border);
	}

	.mgrid {
		container-type: inline-size;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(175px, 1fr));
		gap: .38rem;
	}

	.mcell {
		display: flex;
		align-items: center;
		gap: .45rem;
		padding: .32rem .55rem;
		background: var(--glass-md);
		border: 1px solid var(--parch-dk);
		font-size: var(--text-sm);
		transition: background var(--t-norm), border-color var(--t-norm);

		&.clickable {
			cursor: pointer;
		}

		&:hover {
			background: color-mix(in srgb, var(--parch) 70%, transparent);
			border-color: var(--border);
		}

		& .e {
			font-family: var(--font-mono);
			color: var(--ink-eva);
			font-size: var(--text-sm);
			min-width: 3rem;
			background: var(--tint-xs);
			padding: .05rem .2rem;
		}

		& .arr { color: var(--border); font-size: var(--text-xs); }

		& .h {
			font-family: var(--font-hebrew);
			font-size: var(--text-md);
			color: var(--blue);
			min-width: 2rem;
			text-align: center;
		}

		& .g {
			color: var(--ink-l);
			font-style: italic;
			font-size: var(--text-sm);
			min-width: 0;
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
		}
	}
</style>

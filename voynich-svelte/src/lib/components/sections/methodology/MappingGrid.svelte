<script>
	let { MAPPING, onInsert = undefined } = $props();

	let copiedEva = $state('');
	/** @type {ReturnType<typeof setTimeout> | undefined} */
	let copyTimer;

	/** @param {{ eva: string, heb: string }} m */
	async function copyHeb(m) {
		try {
			await navigator.clipboard.writeText(m.heb);
			copiedEva = m.eva;
			clearTimeout(copyTimer);
			copyTimer = setTimeout(() => { copiedEva = ''; }, 1200);
		} catch { /* clipboard unavailable */ }
	}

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
					<div class="mcell">
						{#if onInsert}
							<button class="e" title={`In Eingabe einfügen: ${m.eva}`} onclick={() => onInsert(m.eva)}>{m.eva}</button>
						{:else}
							<span class="e">{m.eva}</span>
						{/if}
						<span class="arr">→</span>
						<button
							class="h"
							class:copied={copiedEva === m.eva}
							title={`Kopieren: ${m.heb}`}
							onclick={() => copyHeb(m)}
						>{copiedEva === m.eva ? '✓' : m.heb}</button>
						<span class="g">{m.name}</span>
					</div>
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
		border-radius: var(--radius-md);
		font-size: var(--text-xs);

		& .e {
			font-family: var(--font-mono);
			color: var(--ink-eva);
			font-size: var(--text-sm);
			min-width: 3rem;
			text-align: left;
			background: var(--tint-xs);
			border: 1px solid transparent;
			padding: .05rem .2rem;
			transition: background var(--t-norm), border-color var(--t-norm);
		}

		& button.e {
			cursor: pointer;

			&:hover {
				background: var(--tint-xs);
				border-color: var(--border);
			}
		}

		& .arr { color: var(--border); font-size: var(--text-xs); }

		& .h {
			font-family: var(--font-hebrew);
			font-size: var(--text-base);
			color: var(--blue);
			min-width: 2rem;
			text-align: center;
			background: transparent;
			border: 1px solid transparent;
			padding: 0 .15rem;
			cursor: pointer;
			transition: background var(--t-norm), border-color var(--t-norm);

			&:hover {
				background: var(--tint-xs);
				border-color: var(--border);
			}

			&.copied {
				color: var(--green);
				font-family: var(--font-mono);
				font-size: var(--text-sm);
			}
		}

		& .g {
			color: var(--ink-l);
			font-style: italic;
			font-size: var(--text-xs);
			min-width: 0;
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
		}
	}
</style>

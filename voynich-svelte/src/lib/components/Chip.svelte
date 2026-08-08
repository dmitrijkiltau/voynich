<script>
	/**
	 * @type {{
	 *   variant?: 'default' | 'red' | 'blue' | 'green' | 'gold',
	 *   corpus?: 'A' | 'B' | 'AB',
	 *   mono?: boolean,
	 *   dark?: boolean,
	 *   title?: string,
	 *   children: import('svelte').Snippet,
	 * }}
	 */
	let {
		variant = 'default',
		corpus = undefined,
		mono = false,
		dark = false,
		title = '',
		children,
	} = $props();

	const chipClass = () => `chip--${(corpus && (corpus === 'A' ? 'blue' : corpus === 'B' ? 'green' : 'gold')) ?? variant}`;
</script>

<span
	class="chip {chipClass()}"
	class:chip--mono={mono}
	class:chip--dark={dark}
	{title}
>{@render children()}</span>

<style>
	/* ── Base (meta-badge foundation) ─────────────── */

	.chip {
		min-width: 28px;
		display: grid;
		place-content: center;
		padding: .3rem .4rem 0.2rem;
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .04em;
		line-height: 1;
		white-space: nowrap;
		border: 1px solid var(--parch-dk);
		border-radius: var(--radius-full);
		background: var(--parch-l);
		color: var(--ink-l);

		&.chip--mono { font-family: var(--font-mono); }

		/* ── Variant colors ──────────────────────────── */

		&.chip--red {
			background: color-mix(in srgb, var(--red) 10%, var(--parch-d));
			border-color: color-mix(in srgb, var(--red) 30%, transparent);
			color: var(--red);
			font-weight: 600;
		}

		&.chip--blue {
			background: color-mix(in srgb, var(--blue) 10%, var(--parch-d));
			border-color: color-mix(in srgb, var(--blue) 30%, transparent);
			color: var(--blue);
			font-weight: 600;
		}

		&.chip--green {
			background: color-mix(in srgb, var(--green) 10%, var(--parch-d));
			border-color: color-mix(in srgb, var(--green) 30%, transparent);
			color: var(--green);
			font-weight: 600;
		}

		&.chip--gold {
			background: color-mix(in srgb, var(--gold) 12%, var(--parch-d));
			border-color: color-mix(in srgb, var(--gold) 35%, transparent);
			color: var(--gold);
			font-weight: 600;
		}

		/* ── Dark surface variant ───────────────────────── */

		&.chip--dark {
			background: var(--dark-surface);
			border-color: var(--dark-border);
			color: var(--dark-text-dim);
			font-weight: 400;

			&.chip--red {
				background: color-mix(in srgb, var(--red) 18%, var(--dark-surface));
				border-color: color-mix(in srgb, var(--red) 45%, transparent);
				color: color-mix(in srgb, var(--red) 62%, var(--dark-text));
				font-weight: 600;
			}

			&.chip--blue {
				background: color-mix(in srgb, var(--blue) 18%, var(--dark-surface));
				border-color: color-mix(in srgb, var(--blue) 45%, transparent);
				color: color-mix(in srgb, var(--blue) 65%, var(--dark-text));
				font-weight: 600;
			}

			&.chip--green {
				background: color-mix(in srgb, var(--green) 20%, var(--dark-surface));
				border-color: color-mix(in srgb, var(--green) 45%, transparent);
				color: color-mix(in srgb, var(--green) 62%, var(--dark-text));
				font-weight: 600;
			}

			&.chip--gold {
				background: color-mix(in srgb, var(--gold) 22%, var(--dark-surface));
				border-color: color-mix(in srgb, var(--gold) 55%, transparent);
				color: color-mix(in srgb, var(--gold) 70%, var(--dark-text));
				font-weight: 600;
			}
		}
	}
</style>

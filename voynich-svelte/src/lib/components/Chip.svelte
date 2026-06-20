<script>
  import { folioSlug } from '$lib/eva-utils';

	/**
	 * @type {{
	 *   variant?: 'default' | 'red' | 'blue' | 'green' | 'gold',
	 *   corpus?: 'A' | 'B' | 'AB',
	 *   register?: string,
	 *   active?: boolean,
	 *   disabled?: boolean,
	 *   mono?: boolean,
	 *   title?: string,
	 *   href?: string,
	 *   target?: string,
	 *   onclick?: () => void,
	 *   children: import('svelte').Snippet,
	 * }}
	 */
	let {
		variant = 'default',
		corpus = undefined,
		register = undefined,
		active = false,
		disabled = false,
		mono = false,
		title = '',
		href = '',
		target = '',
		onclick = undefined,
		children,
	} = $props();

	const chipClass = () => `chip--${(corpus && (corpus === 'A' ? 'blue' : corpus === 'B' ? 'green' : 'gold')) ?? variant}`;
</script>

{#if href || (register && register.startsWith('f'))}
<a
	type="button"
	href={(register && ('#register-' + folioSlug(register))) ?? href}
	target={target}
	class="chip {chipClass()}"
	class:chip--mono={mono}
	class:chip--active={active}
	{title}
>{@render children()}</a>
{:else if onclick}
<button
	type="button"
	class="chip {chipClass()}"
	class:chip--mono={mono}
	class:chip--active={active}
	{disabled}
	{title}
	{onclick}
>{@render children()}</button>
{:else}
<span
	class="chip {chipClass()}"
	class:chip--mono={mono}
	{title}
>{@render children()}</span>
{/if}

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
		border-radius: var(--radius-md);
		background: var(--parch-d);
		color: var(--ink-l);
	}

	a.chip {
		text-decoration: none;
	}

	.chip--mono { font-family: var(--font-mono); }

	/* ── Interactive ─────────────────────────────── */

	button.chip, a.chip {
		background: rgba(255, 255, 255, .45);
		cursor: pointer;
		transition: all var(--t-fast);

		&:hover {
			background: rgba(255, 255, 255, .9);
			border-color: var(--border);
			color: var(--ink);
		}

		&:focus-visible {
			outline: 2px solid var(--red);
			outline-offset: 1px;
		}

		&:disabled {
			opacity: .3;
			cursor: not-allowed;
			pointer-events: none;
		}
	}

	/* ── Variant colors ──────────────────────────── */

	.chip--red {
		background: color-mix(in srgb, var(--red) 10%, var(--parch-d));
		border-color: color-mix(in srgb, var(--red) 30%, transparent);
		color: var(--red);
		font-weight: 600;
	}

	.chip--blue {
		background: color-mix(in srgb, var(--blue) 10%, var(--parch-d));
		border-color: color-mix(in srgb, var(--blue) 30%, transparent);
		color: var(--blue);
		font-weight: 600;
	}

	.chip--green {
		background: color-mix(in srgb, var(--green) 10%, var(--parch-d));
		border-color: color-mix(in srgb, var(--green) 30%, transparent);
		color: var(--green);
		font-weight: 600;
	}

	.chip--gold {
		background: color-mix(in srgb, var(--gold) 12%, var(--parch-d));
		border-color: color-mix(in srgb, var(--gold) 35%, transparent);
		color: var(--gold);
		font-weight: 600;
	}

	/* ── Active states (buttons only) ───────────── */

	button.chip--active, a.chip--active {
		background: var(--red) !important;
		border-color: var(--red) !important;
		color: white !important;
	}

	button.chip--blue.chip--active {
		background: var(--blue) !important;
		border-color: var(--blue) !important;
	}

	button.chip--green.chip--active {
		background: var(--green) !important;
		border-color: var(--green) !important;
	}

	button.chip--gold.chip--active {
		background: var(--gold) !important;
		border-color: var(--gold) !important;
	}
</style>

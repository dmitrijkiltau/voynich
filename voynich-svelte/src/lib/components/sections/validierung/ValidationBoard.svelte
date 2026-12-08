<script>
	import { tt } from '$lib/i18n/locale.svelte.js';
	import ThresholdScale from './ThresholdScale.svelte';

	/**
	 * @typedef {Object} BoardItem
	 * @property {string} id
	 * @property {string} label
	 * @property {string} href
	 * @property {import('./validation.data.js').ValidationStatus} status
	 * @property {string} caption - what the headline value measures
	 * @property {string} source - where the value comes from (live run, snapshot, …)
	 * @property {boolean} [archived] - the check tests the archived Hebrew reading model
	 * @property {import('./validation.data.js').ThresholdScale} [scale]
	 *
	 * @typedef {{ id: string, label: string, items: BoardItem[] }} BoardGroup
	 */

	/**
	 * Verdict board of the validation page, on dark surfaces: one tile per check
	 * (verdict, headline value, threshold scale) grouped by what the checks test.
	 * `compact` renders the same groups as a slim list for the check views' side
	 * column, with the current check highlighted.
	 *
	 * @type {{
	 *   groups: BoardGroup[],
	 *   activeId?: string,
	 *   compact?: boolean,
	 * }}
	 */
	let { groups, activeId = '', compact = false } = $props();
</script>

<nav class="vb" class:vb--compact={compact} aria-label={tt('val.board.label')}>
	{#each groups as group (group.id)}
		<div class="vb-group">
			<h2 class="vb-group-title">{group.label}</h2>
			<ul class="vb-items">
				{#each group.items as item (item.id)}
					{@const level = item.status.level}
					<li>
						<a
							class="vb-item vb-item--{level}"
							href={item.href}
							aria-current={item.id === activeId ? 'page' : undefined}
						>
							{#if compact}
								<span class="vb-dot" aria-hidden="true"></span>
								<span class="vb-name">{item.label}</span>
								{#if item.archived}
									<span class="vb-tag" title={tt('val.archived.tag')}>{tt('val.archived.short')}</span>
								{/if}
								<span class="vb-row-value">{item.status.display ?? item.status.label}</span>
							{:else}
								<span class="vb-head">
									<span class="vb-name">{item.label}</span>
									<!-- Checks without a verdict label themselves with their value: show it once. -->
									{#if item.status.label !== item.status.display}
										<span class="vb-badge">{item.status.label}</span>
									{/if}
								</span>
								{#if item.archived}<span class="vb-tag">{tt('val.archived.tag')}</span>{/if}
								<span class="vb-value">{item.status.display ?? '—'}</span>
								<span class="vb-caption">{item.caption}</span>
								<span class="vb-foot">
									{#if item.scale}<ThresholdScale scale={item.scale} value={item.status.value} />{/if}
									<span class="vb-source">{item.source}</span>
								</span>
							{/if}
						</a>
					</li>
				{/each}
			</ul>
		</div>
	{/each}
</nav>

<style>
	.vb {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
		color: var(--dark-text);

		&.vb--compact {
			gap: 1rem;
		}
	}

	.vb-group-title {
		margin: 0 0 .55rem;
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		font-weight: 400;
		letter-spacing: .12em;
		text-transform: uppercase;
		color: var(--dark-text-dim);

		.vb--compact & {
			margin-bottom: .3rem;
			font-size: var(--text-2xs);
		}
	}

	.vb-items {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
		gap: .75rem;
		margin: 0;
		padding: 0;
		list-style: none;

		.vb--compact & {
			grid-template-columns: minmax(0, 1fr);
			gap: 1px;
		}
	}

	/* Verdict colour, shared by badge, dot and the tile's accent edge. */
	.vb-item {
		--vb-accent: var(--dark-text-mid);

		&.vb-item--pass { --vb-accent: color-mix(in srgb, var(--green) 55%, var(--dark-text)); }
		&.vb-item--warn { --vb-accent: color-mix(in srgb, var(--gold) 75%, var(--dark-text)); }
		&.vb-item--fail { --vb-accent: color-mix(in srgb, var(--red) 70%, var(--dark-text)); }
		&.vb-item--neutral { --vb-accent: var(--dark-text-dim); }

		display: flex;
		flex-direction: column;
		gap: .2rem;
		height: 100%;
		padding: .8rem .9rem .7rem;
		border: 1px solid var(--dark-border);
		border-left: 3px solid var(--vb-accent);
		border-radius: var(--radius-md);
		background: var(--dark-surface);
		color: inherit;
		text-decoration: none;
		transition: border-color var(--t-fast), background var(--t-fast);

		&:hover,
		&:focus-visible {
			background: color-mix(in srgb, var(--dark-text) 4%, var(--dark-surface));
			border-color: color-mix(in srgb, var(--gold) 45%, var(--dark-border));
			border-left-color: var(--vb-accent);
		}

		.vb--compact & {
			flex-direction: row;
			align-items: center;
			gap: .55rem;
			padding: .35rem .6rem;
			border: none;
			border-radius: var(--radius-sm);
			background: none;

			&:hover,
			&:focus-visible {
				background: color-mix(in srgb, var(--dark-text) 6%, transparent);
			}

			&[aria-current='page'] {
				background: color-mix(in srgb, var(--gold) 16%, transparent);

				& .vb-name { color: var(--dark-text); }
			}
		}
	}

	.vb-head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: .75rem;
	}

	.vb-name {
		min-width: 0;
		font-family: var(--font-smallcaps);
		font-size: var(--text-sm);
		letter-spacing: .04em;
		color: var(--dark-text);

		.vb--compact & {
			flex: 1;
			overflow: hidden;
			font-size: var(--text-xs);
			color: var(--dark-text-dim);
			white-space: nowrap;
			text-overflow: ellipsis;
		}
	}

	/* Marks the checks that test the archived Hebrew reading model. */
	.vb-tag {
		flex-shrink: 0;
		font-family: var(--font-smallcaps);
		font-size: var(--text-2xs);
		letter-spacing: .08em;
		text-transform: uppercase;
		color: var(--dark-text-mid);

		.vb--compact & {
			padding: .05rem .4rem;
			border: 1px solid var(--dark-border);
			border-radius: var(--radius-full);
			color: var(--dark-text-dim);
			white-space: nowrap;
		}
	}

	.vb-badge {
		flex-shrink: 0;
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		font-weight: 700;
		letter-spacing: .04em;
		white-space: nowrap;
		color: var(--vb-accent);
	}

	.vb-value {
		margin-top: .2rem;
		font-family: var(--font-mono);
		font-size: var(--text-lg);
		line-height: 1.2;
		color: var(--dark-text);
	}

	.vb-caption {
		font-size: var(--text-xs);
		line-height: 1.4;
		color: var(--dark-text-dim);
	}

	/* Pushes the scale and source line to the tile bottom, so tiles in a row align. */
	.vb-foot {
		display: block;
		margin-top: auto;
		padding-top: .35rem;
	}

	.vb-source {
		display: block;
		font-family: var(--font-smallcaps);
		font-size: var(--text-2xs);
		letter-spacing: .06em;
		color: var(--dark-text-mid);
	}

	.vb-dot {
		flex-shrink: 0;
		width: .5rem;
		height: .5rem;
		border-radius: var(--radius-full);
		background: var(--vb-accent);
	}

	.vb-row-value {
		flex-shrink: 0;
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		color: var(--vb-accent);
	}

	/* Opt out of the global prose-list marker and spacing (app.css `ul li`). */
	.vb-items > li {
		margin: 0;

		&::before { content: none; }
	}
</style>

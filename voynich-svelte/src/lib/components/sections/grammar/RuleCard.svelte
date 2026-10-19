<script>
	import Chip from '$lib/components/Chip.svelte';
	import { toStars } from '$lib';
	import { parseSyntax } from './grammar.meta.js';
	import { link } from '$lib/i18n/locale.svelte.js';

	/**
	 * @type {{
	 *   rule: {
	 *     id: string, corpus?: 'A' | 'B' | 'AB', focus: string, syntax: string,
	 *     confidenceStars?: number, status?: string, folioCount?: number,
	 *   },
	 * }}
	 */
	let { rule } = $props();
</script>

<div class="rule-tile" role="article">
	<div class="rule-strip">
		<div class="rule-strip-left">
			<a class="rule-id-chip" href={link('/grammar/' + rule.id)}>{rule.id}</a>
			{#if rule.corpus}<Chip corpus={rule.corpus}>{rule.corpus}</Chip>{/if}
			{#if rule.status === 'kandidat'}<Chip variant="gold">Kandidat</Chip>{/if}
		</div>
		<span class="rule-conf {rule.confidenceStars === 5 ? 'conf5' : ''}">{toStars(rule.confidenceStars ?? 0)}</span>
	</div>

	<div class="rule-tile-body">
		<div class="rule-tile-focus">{@html rule.focus}</div>
		<p class="rule-tile-syntax">{@html parseSyntax(rule.syntax)}</p>
	</div>

	<div class="rule-tile-foot">
		{#if rule.folioCount}
			<span class="rule-evidence">{rule.folioCount} {rule.folioCount === 1 ? 'Folio' : 'Folios'}</span>
		{:else}
			<span></span>
		{/if}
	</div>
</div>

<style>
	.rule-tile {
		height: 100%;
		background: var(--parch);
		border: 1px solid var(--parch-dk);
		display: flex;
		flex-direction: column;
		break-inside: avoid;
		box-shadow: var(--shadow-md);
		transition: border-color var(--t-fast), box-shadow var(--t-fast) ease;

		@media screen {
			&:hover {
				border-color: var(--border);
				box-shadow: var(--shadow-lg);
			}
		}

		& .rule-strip {
			display: flex;
			align-items: center;
			justify-content: space-between;
			gap: .4rem;
			flex-wrap: wrap;
			row-gap: .2rem;
			padding: .4rem .6rem;
			background: color-mix(in srgb, var(--parch-d) 70%, transparent);
			border-bottom: 1px solid var(--parch-dk);
		}

		& .rule-strip-left {
			display: flex;
			align-items: center;
			gap: .28rem;
			flex-wrap: wrap;
			row-gap: .2rem;
		}

		& .rule-id-chip {
			font-family: var(--font-mono);
			font-size: var(--text-mono);
			font-weight: 700;
			letter-spacing: .02em;
			color: var(--parch);
			background: var(--red);
			padding: .15rem .5rem .05rem;
			text-decoration: none;
			transition: opacity var(--t-fast);

			&:hover, &:focus-visible {
				opacity: .8;
				outline: none;
			}
		}

		& .rule-conf {
			color: var(--ink-f);
			font-size: var(--text-xs);
			letter-spacing: .02em;
			white-space: nowrap;
			flex-shrink: 0;
		}

		& .conf5 {
			color: var(--red-dk);
		}

		& .rule-tile-body {
			display: flex;
			flex-direction: column;
			gap: .4rem;
			padding: .7rem .65rem;
			flex: 1;
		}

		& .rule-tile-focus {
			font-family: var(--font-serif);
			font-size: var(--text-xs);
			font-weight: 600;
			line-height: 1.4;
			color: var(--ink);
		}

		& .rule-tile-syntax {
			margin: 0;
			font-family: var(--font-serif);
			font-size: var(--text-xs);
			line-height: 1.5;
			color: var(--ink-l);
			display: -webkit-box;
			-webkit-line-clamp: 3;
			line-clamp: 3;
			-webkit-box-orient: vertical;
			overflow: hidden;
		}

		& .rule-tile-foot {
			display: flex;
			align-items: center;
			justify-content: flex-end;
			padding: .4rem .6rem .5rem;
			border-top: 1px dashed var(--border);
			margin-top: auto;
		}

		& .rule-evidence {
			font-size: var(--text-mono);
			font-family: var(--font-mono);
			color: var(--ink-f);
		}
	}

	@media print {
		.rule-tile {
			break-inside: avoid;
			background: none;
			box-shadow: none;
			border: 1px solid var(--border);
		}
	}
</style>

<script>
	import Chip from '$lib/components/Chip.svelte';
	import Button from '$lib/components/Button.svelte';
	import { isConf5, toStars } from '$lib';
	import { folioSlug } from '$lib/eva-utils.js';
	import { link, tt } from '$lib/i18n/locale.svelte.js';

	/**
	 * Anchored reference sequence card — used by ReferencesSection for both
	 * the carousel (screen) and the print view.
	 *
	 * @type {{
	 *   ref: import('./references.data.js').RefLocalized,
	 *   insertLabel: string,
	 *   onInsert: (insert: string) => void,
	 * }}
	 */
	let { ref, insertLabel, onInsert } = $props();

	const badgeTone = $derived(/** @type {'default'|'red'|'blue'|'green'|'gold'} */ (ref.color));

	/**
	 * Split a folio label part like "f57r P.9" into the folio token and the
	 * remaining phrase text ("P.9"), so each folio can be linked separately.
	 * @param {string} part
	 * @returns {{ folio: string, phrase: string }}
	 */
	function splitFolioPart(part) {
		const m = part.trim().match(/^(f\d+[a-z]?\d*|fRos)(.*)$/i);
		return m ? { folio: m[1], phrase: m[2].trim() } : { folio: '', phrase: part.trim() };
	}
</script>

<div class="ref-tile" role="article">
	<div class="ref-strip">
		<span class="ref-folio">
			{#each ref.folio.split('/') as part, i (i)}
				{@const sp = splitFolioPart(part)}
				{#if i > 0}<span class="ref-folio-sep">/</span>{/if}
				{#if sp.folio}
					<a class="ref-folio-link" href={link(`/folio/${folioSlug(sp.folio)}?consensus=1`)} title={tt('references.consensusTip', { folio: sp.folio })}>{sp.folio}</a>
				{/if}
				{#if sp.phrase}<span class="ref-folio-phrase">{sp.phrase}</span>{/if}
			{/each}
		</span>
		{#if ref.badge}<Chip variant={badgeTone}>{ref.badge}</Chip>{/if}
	</div>

	<div class="ref-tile-body">
		<h3 class="ref-title">{ref.title}</h3>

		{#if ref.sides}
			<div class="antonym-grid">
				{#each ref.sides as side (side.eva)}
					<div class="side">
						<div class="layer-eva">{side.eva}</div>
						<div class="layer-heb">{side.heb}</div>
						<div class="layer-en">{side.de}</div>
					</div>
				{/each}
			</div>
		{:else}
			<div class="antonym-single">
				<div class="layer-eva">{ref.eva}</div>
				<div class="layer-heb">{ref.heb}</div>
				<div class="layer-en">{ref.de}</div>
			</div>
		{/if}
	</div>

	<div class="ref-tile-foot">
		<p class="ref-note">
			{ref.note}
			{#if ref.confidenceStars}<span class={isConf5(ref.confidenceStars) ? 'conf5' : 'conf'}>{toStars(ref.confidenceStars)}</span>{/if}
		</p>
		<Button class="ref-insert-btn" variant="outline" size="xs" onclick={() => { onInsert(ref.insert); document.getElementById('translator-tool')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}>{insertLabel}</Button>
	</div>
</div>

<style>
	.ref-tile {
		height: 100%;
		background: var(--parch);
		border: 1px solid var(--parch-dk);
		border-radius: var(--radius-lg);
		display: flex;
		flex-direction: column;
		overflow: hidden;
		break-inside: avoid;
		box-shadow: var(--shadow-md);
		transition: border-color var(--t-fast), box-shadow var(--t-fast) ease;

		@media screen {
			&:hover {
				border-color: var(--border);
				box-shadow: var(--shadow-lg);
			}
		}

		& .ref-strip {
			display: flex;
			align-items: baseline;
			justify-content: space-between;
			flex-wrap: wrap;
			gap: .4rem .7rem;
			padding: .85rem 1.3rem .75rem;
			background: var(--glass-sm);
			border-bottom: 1px solid var(--parch-dk);
		}

		& .ref-folio {
			font-family: var(--font-mono);
			font-size: var(--text-mono);
			font-weight: 700;
			color: var(--red);
			white-space: nowrap;
		}

		& .ref-folio-link {
			color: var(--red);
			text-decoration: underline;
			text-decoration-color: color-mix(in srgb, var(--red) 45%, transparent);
			text-underline-offset: 2px;
			transition: color var(--t-fast), text-decoration-color var(--t-fast);

			&:hover {
				color: var(--red-dk);
				text-decoration-color: var(--red-dk);
			}

			&:focus-visible {
				outline: 2px solid var(--red);
				outline-offset: 2px;
			}
		}

		& .ref-folio-phrase {
			color: var(--ink-f);
		}

		& .ref-folio-sep {
			color: var(--ink-f);
			padding-inline: .3rem;
		}

		& .ref-tile-body {
			display: flex;
			flex-direction: column;
			flex: 1;
		}

		& .ref-title {
			font-family: var(--font-display);
			font-size: var(--text-lg);
			font-weight: 700;
			letter-spacing: normal;
			text-transform: none;
			color: var(--ink);
			margin: 0;
			padding: 1.1rem 1.3rem 0;
			line-height: 1.3;
		}

		& .antonym-grid {
			display: flex;
			flex-direction: column;
			gap: .9rem;
			padding: 1.1rem 1.3rem;
		}

		& .antonym-single {
			margin-top: auto;
			margin-inline: 1.3rem;
			margin-bottom: 1.1rem;
		}

		& .side,
		& .antonym-single {
			background: color-mix(in srgb, var(--parch-d) 45%, var(--parch));
			border: 1px solid color-mix(in srgb, var(--parch-dk) 60%, transparent);
			border-radius: var(--radius-md);
			padding: .8rem 1rem;
		}

		& .ref-tile-foot {
			margin-top: auto;
			display: flex;
			align-items: baseline;
			justify-content: space-between;
			flex-wrap: wrap;
			gap: .4rem .8rem;
			padding: .75rem 1.3rem 1.1rem;
			border-top: 1px solid var(--parch-dk);
		}

		& .ref-note {
			margin: 0;
			font-size: var(--text-xs);
			color: var(--ink-f);
		}
	}

	:global(.ref-insert-btn) {
		flex-shrink: 0;
	}

	@media print {
		.ref-tile {
			break-inside: avoid;
			background: none;
			box-shadow: none;
			border: 1px solid var(--border);
		}
	}
</style>

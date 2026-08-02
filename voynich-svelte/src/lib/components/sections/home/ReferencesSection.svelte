<script>
	import { refsForLocale } from './references.data.js';
	// @ts-ignore
	import Box from '$lib/components/Box.svelte';
	import Carousel from '$lib/components/Carousel.svelte';
	import { isConf5, toStars } from '$lib';
	import { folioSlug } from '$lib/eva-utils.js';
	import { getLocale, tt } from '$lib/i18n/locale.svelte.js';
	import { referencesContent } from './references.content.js';

	const C = $derived(referencesContent(getLocale()));
	const refs = $derived(refsForLocale(getLocale()));

	let { onInsert } = $props();

	/**
	 * Split a folio label part like "f57r P.9" into the folio token and the
	 * remaining phrase text ("P.9"), so each folio can be linked separately.
	 * @param {string} part
	 * @returns {{ folio: string, phrase: string }}
	 */
	function splitFolioPart(part) {
		const m = part.trim().match(/^(f\d+[a-z]?\d*)(.*)$/i);
		return m ? { folio: m[1], phrase: m[2].trim() } : { folio: '', phrase: part.trim() };
	}
</script>

{#snippet renderItem(/** @type {ReturnType<typeof refsForLocale>[number]} */ ref)}
	<div class="ref-item">
		<Box variant={ref.color} class="ref-card">
			<div class="ref-head">
				<span class="ref-folio">
					{#each ref.folio.split('/') as part, i (i)}
						{@const sp = splitFolioPart(part)}
						{#if i > 0}<span class="ref-folio-sep">/</span>{/if}
						{#if sp.folio}
							<a class="ref-folio-link" href={`/folio/${folioSlug(sp.folio)}?consensus=1`} title={tt('references.consensusTip', { folio: sp.folio })}>{sp.folio}</a>
						{/if}
						{#if sp.phrase}<span class="ref-folio-phrase">{sp.phrase}</span>{/if}
					{/each}
				</span>
				<h3>{ref.title}{#if ref.badge} <span class="new-badge">{ref.badge}</span>{/if}</h3>
			</div>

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
			<div class="ref-footer">
				<p class="ref-note">
					{ref.note}
					{#if ref.confidenceStars}<span class={isConf5(ref.confidenceStars) ? 'conf5' : 'conf'}>{toStars(ref.confidenceStars)}</span>{/if}
				</p>
				<button class="ref-insert-btn" onclick={() => { onInsert(ref.insert); document.getElementById('translator-tool')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}>{C.insertButton}</button>
			</div>
		</Box>
	</div>
{/snippet}

<section class="section" id="references">
	<h2>{C.title}</h2>
	<p>{C.intro}</p>

	<div class="screen-view">
		<Carousel items={refs} {renderItem} />
	</div>

	<div class="print-view">
		{#each refs as ref (ref.id)}
			{@render renderItem(ref)}
		{/each}
	</div>
</section>

<style>
	.screen-view {
		@media print { display: none; }

		/*
		 * Bleed the carousel's right edge out past the reading column into the
		 * page's own right gutter (and beyond, to the viewport edge on wide
		 * screens), so peeking cards aren't clipped by an inner content box —
		 * only the true viewport edge cuts them off. The left edge is untouched:
		 * the first card still starts flush with the rest of the page content.
		 * Gutter math mirrors .main-content in _utilities.css (max-width 1100px,
		 * padding 2.5rem / 1.8rem / 1rem at its own breakpoints).
		 */
		margin-inline: calc(-1 * (max(0px, (100vw - 1100px) / 2) + 2.5rem));
		position: relative;

		@media (max-width: 1100px) {
			margin-inline: -1.8rem;
		}

		@media (max-width: 768px) {
			margin-inline: -1rem;
		}
	}

	.print-view {
		display: none;

		@media print {
			display: flex;
			flex-wrap: wrap;
			gap: 0 2rem;
		}
	}

	.ref-item {
		flex: 1 1 480px;
		display: flex;
		flex-direction: column;
		justify-content: flex-start;

		:global(.box.ref-card) {
			position: relative;
			display: flex;
			flex-direction: column;
			padding: 0;
			overflow: hidden;
		}
	}

	.ref-head {
		display: flex;
		align-items: baseline;
		flex-wrap: wrap;
		gap: 0 .7rem;
		padding: .85rem 1.3rem .75rem;
		background: var(--glass-sm);
		border-bottom: 1px solid var(--parch-dk);

		& .ref-folio {
			font-family: var(--font-mono);
			font-size: var(--text-mono);
			color: var(--gold);
			white-space: nowrap;
		}

		& .ref-folio-link {
			color: var(--gold);
			text-decoration: underline;
			text-decoration-color: color-mix(in srgb, var(--gold) 45%, transparent);
			text-underline-offset: 2px;
			transition: color var(--t-fast), text-decoration-color var(--t-fast);

			&:hover {
				color: var(--ink);
				text-decoration-color: var(--gold);
			}

			&:focus-visible {
				outline: 2px solid var(--gold);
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

		& h3 {
			font-family: var(--font-display);
			font-size: var(--text-base);
			font-weight: 400;
			letter-spacing: normal;
			text-transform: none;
			color: var(--red);
			margin: 0;
			line-height: 1.3;
		}
	}

	.antonym-grid {
		display: flex;
		flex-direction: column;
		gap: 1.2rem;
		padding: 1.1rem 1.3rem;

		& .side + .side {
			padding-top: 1.1rem;
			border-top: 1px dashed var(--parch-dk);
		}
	}

	.antonym-single {
		padding: 1.1rem 1.3rem;
		margin-top: auto;
	}

	.ref-footer {
		margin-top: auto;
		padding: .75rem 1.3rem 1.1rem;
		border-top: 1px solid var(--parch-dk);
	}

	.ref-note {
		margin: 0;
		font-size: var(--text-xs);
		color: var(--ink-f);
	}

	.ref-insert-btn {
		display: block;
		margin-top: 0.7rem;
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: var(--ink-f);
		border: 1px solid var(--parch-dk);
		background: var(--glass-md);
		padding: 0.25rem 0.7rem;
		cursor: pointer;
		transition: all var(--t-norm);

		&:hover {
			background: var(--glass-xl);
			color: var(--ink);
			border-color: var(--border);
		}
	}
</style>

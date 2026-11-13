<script>
	import Button from '$lib/components/Button.svelte';
	import VoynichWord from '$lib/components/VoynichWord.svelte';
	import { folioSlug } from '$lib/eva-utils.js';
	import { link } from '$lib/i18n/locale.svelte.js';

	/** @typedef {{ eva: string, folio: string, locus: string, register: string, start: boolean }} NameRow */

	/**
	 * Gallery of the name candidates (hapaxes in labels and at paragraph starts)
	 * set in the Voynich glyph font; each tile opens its folio. A gold rim marks
	 * words that are lexicon entries, i.e. carry a single unverifiable Hebrew reading.
	 *
	 * @type {{
	 *   rows: NameRow[],
	 *   lexicon: Set<string>,
	 *   text: {
	 *     intro: string, kindLabel: string, kinds: { all: string, label: string, start: string },
	 *     count: (shown: number, total: number) => string, more: string, empty: string,
	 *     lexiconNote: string, open: (folio: string) => string,
	 *   },
	 * }}
	 */
	let { rows, lexicon, text } = $props();

	const PAGE = 60;
	const KINDS = /** @type {const} */ (['all', 'label', 'start']);
	let kind = $state(/** @type {'all' | 'label' | 'start'} */ ('all'));
	let limit = $state(PAGE);

	const names = $derived(rows.filter((r) => r.register === 'label' || r.start));
	const filtered = $derived(names.filter((r) => kind === 'all' || (kind === 'label' ? r.register === 'label' : r.start)));
	const visible = $derived(filtered.slice(0, limit));

	/** @param {'all' | 'label' | 'start'} next */
	function select(next) {
		kind = next;
		limit = PAGE;
	}
</script>

<p>{text.intro}</p>

<div class="hn-filters">
	<span class="lbl-xs">{text.kindLabel}</span>
	{#each KINDS as key (key)}
		<Button variant="outline" size="xs" active={kind === key} activeVariant="soft" aria-pressed={kind === key}
			onclick={() => select(key)}>{text.kinds[key]}</Button>
	{/each}
</div>
<p class="hn-note">{text.count(visible.length, filtered.length)} · {text.lexiconNote}</p>

{#if !filtered.length}
	<p class="hn-note">{text.empty}</p>
{:else}
	<ul class="hn-grid">
		{#each visible as r (r.folio + '/' + r.locus + '/' + r.eva)}
			<li>
				<a class="hn-tile" class:hn-tile--lexicon={lexicon.has(r.eva)} href={link('/folio/' + folioSlug(r.folio))} title={text.open(r.folio)}>
					<VoynichWord eva={r.eva} size="lg" showEva />
					<span class="hn-where">{r.folio} · {r.locus}</span>
				</a>
			</li>
		{/each}
	</ul>
	{#if visible.length < filtered.length}
		<div class="hn-more">
			<Button variant="outline" size="sm" onclick={() => { limit += PAGE; }}>{text.more}</Button>
		</div>
	{/if}
{/if}

<style>
	.hn-filters {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: .5rem .6rem;
		margin: 1rem 0 .4rem;
	}

	.hn-note {
		margin: .6rem 0 1rem;
		font-size: var(--text-xs);
		color: var(--ink-f);
	}

	.hn-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(9.5rem, 1fr));
		gap: .6rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.hn-tile {
		display: flex;
		flex-direction: column;
		gap: .25rem;
		block-size: 100%;
		padding: .6rem .7rem;
		overflow: hidden;
		border: 1px solid var(--border);
		border-radius: var(--radius-md);
		background: var(--glass-lg);
		color: inherit;
		text-decoration: none;
		transition: border-color var(--t-fast), background var(--t-fast);

		&:hover,
		&:focus-visible {
			border-color: var(--gold);
			background: var(--glass-xl);
			outline: none;
		}

		&.hn-tile--lexicon {
			border-color: color-mix(in srgb, var(--gold) 70%, var(--border));
			box-shadow: inset 3px 0 0 var(--gold);
		}
	}

	.hn-where {
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		color: var(--ink-f);
	}

	.hn-more {
		display: flex;
		justify-content: center;
		margin: 1rem 0;
	}
</style>

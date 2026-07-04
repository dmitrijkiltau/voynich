<script>
	import Eva from '$lib/components/Eva.svelte';
	import Chip from '$lib/components/Chip.svelte';
	import RuleButton from '$lib/components/RuleButton.svelte';
	import ChipsSection from '$lib/components/ChipsSection.svelte';
	import { toStars } from '$lib';
	import { contextPanel } from '$lib/context-panel.svelte.js';
	import { LEXICON_CONTENT as C } from './lexicon.content.js';
	import { getLexiconRules } from './lexicon.data.js';

	/**
	 * @type {{
	 *   entry: any,
	 *   isDerived: boolean,
	 *   onInsert: (eva: string) => void,
	 *   aliasReverse: Record<string, string[]>,
	 * }}
	 */
	let {
		entry,
		isDerived,
		onInsert,
		aliasReverse,
	} = $props();

	const rules = $derived(getLexiconRules(entry));
	const morphParts = $derived(isDerived && entry.morph ? entry.morph.split(' + ') : []);
</script>

<div class="lex-entry">
	<div class="card-head">
		{#if entry.corpusType}
			<Chip
				variant={entry.corpusType === 'A' ? 'blue' : entry.corpusType === 'B' ? 'green' : 'gold'}
				mono
			>{entry.corpusType}</Chip>
		{/if}
		<div class="card-head-meta">
			{#if entry.candidate && entry.confidenceStars === 3}<Chip>{C.candidateBadge}</Chip>{/if}
			{#if entry.opACandidate}<Chip variant="gold" title={C.opACandidateTitle}>{C.opACandidateBadge}</Chip>{/if}
			<span class="lex-conf {entry.confidenceStars === 5 ? 'conf5' : ''}">{toStars(entry.confidenceStars)}</span>
		</div>
	</div>

	<div class="card-eva-morph-heb-de">
		<button
			class="lex-eva"
			onclick={() => contextPanel.openLexicon(entry)}
		>{entry.eva}</button>
		<button
			class="eva-insert-btn"
			title={C.insertTitle(entry.eva)}
			onclick={() => onInsert(entry.eva)}
		>+</button>

		{#if morphParts.length}
			<div class="card-morph">
				{#each morphParts as part, pi ('morph-' + part + '-' + pi)}
					<Eva>{part}</Eva>{#if pi < morphParts.length - 1}<span class="morph-sep"> + </span>{/if}
				{/each}
			</div>
		{/if}

		{#if entry.heb}
			<div class="card-heb">{entry.heb}</div>
		{/if}

		<div class="card-de">
			{entry.de ?? '—'}{#if entry.uncertain}<span class="badge-uncertain" title={C.uncertainTitle}>?</span>{/if}
		</div>
	</div>

	{#if entry.register || entry.textFunc || entry.corpusNote || (!isDerived && entry.layer)}
		<div class="card-ctx">
			{#if entry.register}<Chip variant="red">{entry.register}</Chip>{/if}
			{#if entry.textFunc}<Chip>{entry.textFunc}</Chip>{/if}
			{#if entry.corpusNote}<Chip variant={entry.corpusNote === 'A-dominant' ? 'blue' : 'green'}>{entry.corpusNote}</Chip>{/if}
			{#if !isDerived && entry.layer}<Chip>{entry.layer}</Chip>{/if}
		</div>
	{/if}

	{#if entry.note || entry.relatedTo || aliasReverse[entry.eva]?.length}
		<div class="card-meta">
			{#if entry.note}<div class="de-note">{entry.note}</div>{/if}
			{#if entry.relatedTo}
				<div class="de-related">→ {entry.relatedTo.type}: <Eva>{entry.relatedTo.eva}</Eva></div>
			{/if}
			{#if aliasReverse[entry.eva]?.length}
				<div class="de-related">→ {C.aliases}: {#each aliasReverse[entry.eva] as alias, ai ('alias-' + alias + '-' + ai)}<Eva>{alias}</Eva>{#if ai < aliasReverse[entry.eva].length - 1}<span class="morph-sep">, </span>{/if}{/each}</div>
			{/if}
		</div>
	{/if}

	<div class="card-footer">
		<div class="footer-main">
			<div class="footer-left">
				{#if !isDerived && entry.isAnchor}
					<Chip variant="red">{C.columns.isAnchor} I</Chip>
				{/if}
				{#if rules.length}
					<ChipsSection>
						{#each rules as rule ('rule-' + rule)}
							<RuleButton id={rule}>{rule}</RuleButton>
						{/each}
					</ChipsSection>
				{/if}
			</div>
		</div>

		{#if entry.folioCount > 0 || entry.anchorFolio}
			<div class="evidence-detail">
				<span class="lex-evidence" title={entry.evidence || entry.anchorFolio}>{entry.anchorFolio}{#if entry.folioCount > 1}<span class="lex-evidence-more">&nbsp;+{entry.folioCount - 1} weitere</span>{/if}</span>
			</div>
		{/if}
	</div>
</div>

<style>
	.lex-entry {
		height: 100%;
		background: var(--parch);
		border: 1px solid var(--border);
		padding: .8rem 1rem .7rem;
		display: flex;
		flex-direction: column;
		gap: .28rem;
		break-inside: avoid;
		transition: border-color var(--t-fast), box-shadow var(--t-fast);

		@media screen {
			&:hover {
				border-color: var(--parch-dk);
				box-shadow: 0 2px 8px color-mix(in srgb, var(--ink) 7%, transparent);
			}
		}
	}

	.card-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: .4rem;
		flex-wrap: wrap;
		row-gap: .15rem;
	}

	.card-eva-morph-heb-de {
		margin: 1rem 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: .3rem;

		@container (min-width: 512px) {
			aspect-ratio: 21 / 9;
			justify-content: center;
		}
	}

	.lex-eva {
		font-family: var(--font-mono);
		font-size: var(--text-xl);
		font-weight: bold;
		color: var(--red);
		white-space: nowrap;
		line-height: 1.15;
		flex-shrink: 0;
		text-decoration: none;
		background: none;
		border: none;
		cursor: pointer;
		padding: 0;
		transition: opacity var(--t-fast);

		&:hover, &:focus-visible {
			text-decoration: underline dotted var(--red);
			outline: none;
			opacity: .8;
		}
	}

	.eva-insert-btn {
		width: 1.4rem;
		aspect-ratio: 1;
		font-family: var(--font-mono);
		font-size: var(--text-sm);
		line-height: 1;
		color: var(--ink-f);
		background: none;
		border: 1px solid var(--parch-dk);
		cursor: pointer;
		flex-shrink: 0;
		transition: all var(--t-fast);

		&:hover {
			color: var(--red);
			border-color: var(--red);
			background: color-mix(in srgb, var(--red) 8%, transparent);
		}
	}

	.card-head-meta {
		display: flex;
		align-items: center;
		gap: .28rem;
		flex-shrink: 0;
		padding-top: .22rem;
	}

	.lex-conf {
		color: var(--ink-f);
		font-size: var(--text-xs);
		letter-spacing: .02em;
		white-space: nowrap;
	}

	.conf5 {
		color: var(--red-dk);
	}

	.card-heb {
		font-family: var(--font-hebrew);
		font-size: var(--text-md);
		font-weight: 600;
		color: var(--ink-l);
		direction: rtl;
		line-height: 1.3;
		margin-top: .05rem;
	}

	.card-morph {
		display: flex;
		align-items: baseline;
		flex-wrap: wrap;
		gap: .05rem .1rem;
	}

	.morph-sep {
		font-size: var(--text-xs);
		color: var(--ink-f);
	}

	.card-de {
		font-family: var(--font-serif);
		font-size: var(--text-base);
		color: var(--ink);
		line-height: 1.45;
		margin-top: .3rem;
		text-align: center;
	}

	.badge-uncertain {
		display: inline-block;
		margin-left: .25em;
		padding: 0 .25em;
		font-size: var(--text-xs);
		font-weight: bold;
		color: color-mix(in srgb, var(--red) 75%, transparent);
		border: 1px solid color-mix(in srgb, var(--red) 35%, transparent);
		vertical-align: middle;
		line-height: 1.45;
		font-family: var(--font-mono);
	}

	.card-ctx {
		display: flex;
		flex-wrap: wrap;
		gap: .2rem;
		margin-top: auto;
	}

	.card-meta {
		display: flex;
		flex-direction: column;
		gap: .15rem;
		margin-top: .05rem;
	}

	.de-note {
		font-size: var(--text-xs);
		color: var(--ink-f);
		font-style: italic;
		line-height: 1.4;
	}

	.de-related {
		font-size: var(--text-xs);
		color: var(--ink-f);
		font-style: italic;
		line-height: 1.4;

		& :global(.eva) {
			font-style: normal;
			font-family: var(--font-mono);
			color: var(--ink-l);
		}
	}

	.card-footer {
		padding-top: .5rem;
		border-top: 1px dashed var(--border);
		display: flex;
		flex-direction: column;
		gap: .3rem;
		margin-top: auto;
	}

	.footer-main {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: .4rem;
		flex-wrap: wrap;
		row-gap: .2rem;
		min-height: 1.5em;
	}

	.footer-left {
		display: flex;
		align-items: center;
		gap: .2rem;
		flex-wrap: wrap;
		min-width: 0;
	}

	.evidence-detail {
		font-size: var(--text-xs);
		font-family: var(--font-mono);
		color: var(--ink-f);
		line-height: 1.55;
		word-break: break-word;
		padding-top: .3rem;
	}

	@media print {
		.lex-entry {
			break-inside: avoid;
			background: none;
			box-shadow: none;
			border: 1px solid var(--border);
		}
	}
</style>

<script>
	import Eva from '$lib/components/Eva.svelte';
	import Chip from '$lib/components/Chip.svelte';
	import RuleButton from '$lib/components/RuleButton.svelte';
	import ChipsSection from '$lib/components/ChipsSection.svelte';
	import { toStars } from '$lib';
	import { getLocale, link, tt } from '$lib/i18n/locale.svelte.js';
	import { lexiconContent } from './lexicon.content.js';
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

	const C = $derived(lexiconContent(getLocale()));
	const rules = $derived(getLexiconRules(entry));
	const morphParts = $derived(isDerived && entry.morph ? entry.morph.split(' + ') : []);
	const hasCtx = $derived(!!(entry.register || entry.textFunc || (!isDerived && entry.layer)));
	const hasMeta = $derived(!!(entry.note || entry.relatedTo || aliasReverse[entry.eva]?.length));
</script>

<div class="lex-entry" role="article">
	<div class="lex-strip">
		<div class="lex-strip-left">
			{#if entry.corpusType}
				<Chip
					variant={entry.corpusType === 'A' ? 'blue' : entry.corpusType === 'B' ? 'green' : 'gold'}
					mono
				>{entry.corpusType}</Chip>
			{/if}
			{#if entry.corpusNote}<Chip variant={entry.corpusNote === 'A-dominant' ? 'blue' : 'green'}>{entry.corpusNote}</Chip>{/if}
			{#if !isDerived && entry.isAnchor}<Chip variant="red">{C.columns.isAnchor} I</Chip>{/if}
			{#if entry.candidate && entry.confidenceStars === 3}<Chip>{C.candidateBadge}</Chip>{/if}
			{#if entry.opACandidate}<Chip variant="gold" title={C.opACandidateTitle}>{C.opACandidateBadge}</Chip>{/if}
		</div>
		<span class="lex-conf {entry.confidenceStars === 5 ? 'conf5' : ''}">{toStars(entry.confidenceStars)}</span>
	</div>

	<div class="lex-body">
		<div class="lex-word">
			<div class="lex-word-head">
				<a
					class="lex-eva"
					href={link('/lexikon/' + encodeURIComponent(entry.eva))}
				>{entry.eva}</a>
				<button
					class="eva-insert-btn"
					title={C.insertTitle(entry.eva)}
					onclick={() => onInsert(entry.eva)}
				>+</button>
			</div>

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
		</div>

		<div class="lex-desc">
			<div class="card-de">
				{entry.de ?? '—'}{#if entry.uncertain}<span class="badge-uncertain" title={C.uncertainTitle}>?</span>{/if}
			</div>

			{#if hasCtx}
				<div class="card-ctx">
					{#if entry.register}<Chip variant="red">{entry.register}</Chip>{/if}
					{#if entry.textFunc}<Chip>{entry.textFunc}</Chip>{/if}
					{#if !isDerived && entry.layer}<Chip>{entry.layer}</Chip>{/if}
				</div>
			{/if}

			{#if hasMeta}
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
		</div>
	</div>

	<div class="lex-foot">
		<div class="lex-foot-rules">
			{#if rules.length}
				<ChipsSection>
					{#each rules as rule ('rule-' + rule)}
						<RuleButton id={rule}>{rule}</RuleButton>
					{/each}
				</ChipsSection>
			{/if}
		</div>

		{#if entry.folioCount > 0 || entry.anchorFolio}
			<span class="lex-evidence" title={entry.evidence || entry.anchorFolio}>{entry.anchorFolio}{#if entry.folioCount > 1}<span class="lex-evidence-more"> {tt('lexDetail.more', { n: entry.folioCount - 1 })}</span>{/if}</span>
		{/if}
	</div>
</div>

<style>
	.lex-entry {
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

		& .lex-strip {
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

		& .lex-strip-left {
			display: flex;
			align-items: center;
			gap: .28rem;
			flex-wrap: wrap;
			row-gap: .2rem;
		}

		& .lex-conf {
			color: var(--ink-f);
			font-size: var(--text-xs);
			letter-spacing: .02em;
			white-space: nowrap;
			flex-shrink: 0;
		}

		& .conf5 {
			color: var(--red-dk);
		}

		& .lex-body {
			display: grid;
			grid-template-columns: auto 1fr;
			align-items: start;
			gap: .7rem;
			padding: .7rem .65rem;
			flex: 1;
		}

		& .lex-word {
			display: flex;
			flex-direction: column;
			align-items: center;
			gap: .2rem;
			padding: .5rem .55rem;
			background: color-mix(in srgb, var(--parch-d) 55%, transparent);
			border: 1px solid var(--parch-dk);
			min-width: 4.6rem;
			text-align: center;
		}

		& .lex-word-head {
			display: flex;
			align-items: center;
			gap: .3rem;
		}

		& .lex-eva {
			font-family: var(--font-mono);
			font-size: var(--text-lg);
			font-weight: bold;
			color: var(--red);
			white-space: nowrap;
			line-height: 1.15;
			text-decoration: none;
			transition: opacity var(--t-fast);

			&:hover, &:focus-visible {
				text-decoration: underline dotted var(--red);
				outline: none;
				opacity: .8;
			}
		}

		& .eva-insert-btn {
			width: 1.2rem;
			aspect-ratio: 1;
			font-family: var(--font-mono);
			font-size: var(--text-mono);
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

		& .card-heb {
			font-family: var(--font-hebrew);
			font-size: var(--text-sm);
			font-weight: 600;
			color: var(--ink-l);
			direction: rtl;
			line-height: 1.3;
		}

		& .card-morph {
			display: flex;
			align-items: baseline;
			justify-content: center;
			flex-wrap: wrap;
			gap: .05rem .1rem;
		}

		& .morph-sep {
			font-size: var(--text-xs);
			color: var(--ink-f);
		}

		& .lex-desc {
			display: flex;
			flex-direction: column;
			gap: .3rem;
			min-width: 0;
		}

		& .card-de {
			font-family: var(--font-serif);
			font-size: var(--text-xs);
			color: var(--ink);
			line-height: 1.4;
		}

		& .badge-uncertain {
			vertical-align: middle;
			font-family: var(--font-mono);
		}

		& .card-ctx {
			display: flex;
			flex-wrap: wrap;
			gap: .2rem;
		}

		& .card-meta {
			display: flex;
			flex-direction: column;
			gap: .15rem;
		}

		& .de-note {
			font-size: var(--text-xs);
			color: var(--ink-f);
			font-style: italic;
			line-height: 1.4;
		}

		& .de-related {
			font-size: var(--text-sm);
			color: var(--ink-f);
			font-style: italic;
			line-height: 1.4;

			& :global(.eva) {
				font-style: normal;
				font-family: var(--font-mono);
				color: var(--ink-l);
			}
		}

		& .lex-foot {
			display: flex;
			align-items: center;
			justify-content: space-between;
			gap: .4rem;
			flex-wrap: wrap;
			row-gap: .2rem;
			padding: .4rem .6rem .5rem;
			border-top: 1px dashed var(--border);
			margin-top: auto;
		}

		& .lex-foot-rules {
			display: flex;
			align-items: center;
			min-width: 0;
		}

		& .lex-evidence {
			font-size: var(--text-mono);
			font-family: var(--font-mono);
			color: var(--ink-f);
			line-height: 1.5;
			word-break: break-word;
			text-align: right;
		}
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

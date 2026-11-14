<script>
	import { toStars } from '$lib';
	import { getLocale, link, tt } from '$lib/i18n/locale.svelte.js';
	import { folioSlug } from '$lib/eva-utils.js';
	import { brAfterSemicolon } from '$lib/components/RuleDetail.svelte';
	import { linkRuleRefs } from '$lib/components/sections/grammar/grammar.meta.js';
	import { lexiconContent } from './lexicon.content.js';
	import { splitEvidence, RECORD_BY_EVA, RULE_BY_ID } from './lexicon-browser.utils.js';
	import { hapaxClassOf, nearestOfHapax } from '../validierung/hapax.utils.js';

	/**
	 * Dark-surface summary of one lexicon entry: identity, gloss, actions, rules
	 * (expandable in place), facts and evidence folios. Shared by the lexicon
	 * browser's detail pane and the entry page's sidebar.
	 *
	 * @type {{
	 *   record: import('./lexicon-browser.utils.js').BrowserRecord,
	 *   heading?: 'h1' | 'h2',
	 *   onInsert?: (eva: string) => void,
	 *   openHref?: string,
	 *   openLabel?: string,
	 *   onOpen?: () => void,
	 *   onRelated?: (eva: string) => void,
	 *   showEvidence?: boolean,
	 * }}
	 */
	let {
		record,
		heading = 'h2',
		onInsert,
		openHref = '',
		openLabel = '',
		onOpen,
		onRelated,
		showEvidence = true,
	} = $props();

	const C = $derived(lexiconContent(getLocale()));
	const e = $derived(record.entry);
	const relatedInLexicon = $derived(!!(e.relatedTo && RECORD_BY_EVA.has(e.relatedTo.eva)));
	const evidence = $derived(showEvidence ? splitEvidence(e.evidence) : []);
	/** Single-occurrence entries: name candidate, variant candidate, or plain single attestation. */
	const hapaxTag = $derived.by(() => {
		if (!e.hapax) return null;
		const cls = hapaxClassOf(e.eva);
		if (cls === 'name') return { label: C.pane.hapaxName, title: C.pane.hapaxNameTitle };
		if (cls === 'variant') return { label: C.pane.hapaxVariant, title: C.pane.hapaxVariantTitle };
		return { label: C.pane.hapax, title: C.pane.hapaxTitle };
	});

	/** Variant candidates: the frequent type that form alone makes the neighbour (unique, edit distance 1 to 2). */
	const hapaxNeighbour = $derived.by(() => {
		if (!e.hapax || hapaxClassOf(e.eva) !== 'variant') return null;
		const near = nearestOfHapax(e.eva);
		return near.eva && near.unique && near.distance <= 2 ? near : null;
	});

	/** @param {string} id */
	const ruleHref = (id) => (RULE_BY_ID.has(id) ? link('/grammar/' + id) : null);

	const INSERTED_FEEDBACK_MS = 2000;
	let inserted = $state(false);
	/** @type {ReturnType<typeof setTimeout> | undefined} */
	let insertedTimer;

	/** Inserts the word; the "inserted" confirmation fades back after a moment, restarting on every insert. */
	function insert() {
		onInsert?.(record.eva);
		inserted = true;
		clearTimeout(insertedTimer);
		insertedTimer = setTimeout(() => { inserted = false; }, INSERTED_FEEDBACK_MS);
	}

	// A different entry starts without the previous entry's confirmation.
	$effect(() => {
		void record.eva;
		inserted = false;
		return () => clearTimeout(insertedTimer);
	});
</script>

<header class="lx-entry">
	<div class="lx-entry-tags">
		{#if record.corpus}<span class="lx-tag lx-tag--{record.corpus}">{record.corpus}</span>{/if}
		<span class="lx-tag">{C.pane.kind[record.kind]}</span>
		{#if record.status === 'candidate'}<span class="lx-tag lx-tag--candidate">{C.facets.statuses.candidate}</span>{/if}
		{#if hapaxTag}<span class="lx-tag lx-tag--candidate" title={hapaxTag.title}>{hapaxTag.label}</span>{/if}
		<span class="lx-entry-stars" class:lx-entry-stars--5={record.stars >= 5} title="{record.stars}/5">{toStars(record.stars)}</span>
		<span class="lx-tag lx-tag--untested" title={C.pane.readingStatusTitle}>{C.pane.readingStatus.untested}</span>
	</div>
	<svelte:element this={heading} class="lx-entry-eva">{record.eva}</svelte:element>
	{#if e.heb}<p class="lx-entry-heb" dir="rtl" lang="he">{e.heb}</p>{/if}
	<p class="lx-entry-de">{e.de ?? '—'}{#if e.uncertain}<span class="lx-entry-uncertain" title={C.uncertainTitle}>?</span>{/if}</p>
	{#if e.morph}<p class="lx-entry-morph">{e.morph}</p>{/if}
	{#if e.register || e.textFunc}
		<div class="lx-entry-tags">
			{#if e.register}<span class="lx-tag lx-tag--register">{e.register}</span>{/if}
			{#if e.textFunc}<span class="lx-tag">{e.textFunc}</span>{/if}
		</div>
	{/if}
	{#if e.note}<p class="lx-entry-note">{e.note}</p>{/if}
</header>

{#if onInsert || openHref}
	<div class="lx-pane-actions">
		{#if onInsert}
			<button class="lx-insert" onclick={insert}>{inserted ? C.pane.inserted : C.pane.insert}</button>
		{/if}
		{#if openHref}
			<a class="lx-open" href={openHref} onclick={onOpen}>{openLabel}</a>
		{/if}
	</div>
{/if}

{#if record.rules.length}
	<div class="lx-block">
		<h3 class="lx-block-title">{C.pane.rules}<span class="lx-block-count">{record.rules.length}</span></h3>
		{#key record.eva}
			{#each record.rules as id (id)}
				{@const rule = RULE_BY_ID.get(id)}
				{#if rule}
					<details class="lx-rule">
						<summary>
							<span class="lx-rule-id">{id}</span>
							<span class="lx-rule-focus">{@html rule.focus}</span>
						</summary>
						<div class="lx-rule-body">
							<div class="lx-rule-syntax">{@html linkRuleRefs(brAfterSemicolon(rule.syntax), ruleHref, id)}</div>
							<a class="lx-open" href={link('/grammar/' + id)}>{tt('ruleDetail.full')}</a>
						</div>
					</details>
				{:else}
					<a class="lx-rule lx-rule--plain" href={link('/grammar/' + id)}><span class="lx-rule-id">{id}</span></a>
				{/if}
			{/each}
		{/key}
	</div>
{/if}

{#if e.relatedTo || hapaxNeighbour || record.layer || record.flags.length || record.aliases.length}
	<dl class="lx-facts">
		{#if e.relatedTo}
			<dt>{C.pane.related}</dt>
			<dd>
				{e.relatedTo.type}:
				{#if relatedInLexicon && onRelated}
					<button class="lx-link-eva" onclick={() => onRelated(e.relatedTo.eva)}>{e.relatedTo.eva}</button>
				{:else if relatedInLexicon}
					<a class="lx-link-eva" href={link('/lexicon/' + encodeURIComponent(e.relatedTo.eva))}>{e.relatedTo.eva}</a>
				{:else}
					<span class="lx-mono">{e.relatedTo.eva}</span>
				{/if}
			</dd>
		{/if}
		{#if hapaxNeighbour?.eva}
			<dt title={C.pane.hapaxNeighbourTitle}>{C.pane.hapaxNeighbour}</dt>
			<dd>
				{#if RECORD_BY_EVA.has(hapaxNeighbour.eva)}
					<a class="lx-link-eva" href={link('/lexicon/' + encodeURIComponent(hapaxNeighbour.eva))}>{hapaxNeighbour.eva}</a>
				{:else}
					<span class="lx-mono">{hapaxNeighbour.eva}</span>
				{/if}
				({C.pane.hapaxDistance(hapaxNeighbour.distance)})
			</dd>
		{/if}
		{#if record.layer}
			<dt>{C.pane.layer}</dt>
			<dd>{record.layer}</dd>
		{/if}
		{#if record.flags.length}
			<dt>{C.pane.flags}</dt>
			<dd>{record.flags.map((f) => C.facets.flagNames[f]).join(' · ')}</dd>
		{/if}
		{#if record.aliases.length}
			<dt>{C.pane.aliases}</dt>
			<dd class="lx-mono">{record.aliases.join(', ')}</dd>
		{/if}
	</dl>
{/if}

{#if evidence.length}
	<div class="lx-block">
		<h3 class="lx-block-title">{C.pane.evidence}<span class="lx-block-count">{C.pane.folios(record.folios)}</span></h3>
		<ul class="lx-evidence">
			{#each evidence as ev, i (i)}
				<li class:lx-evidence-detailed={!!ev.detail}>
					{#if ev.folio}<a href={link('/folio/' + folioSlug(ev.folio))}>{ev.folio}</a>{/if}
					{#if ev.detail}<span>{ev.detail}</span>{/if}
				</li>
			{/each}
		</ul>
	</div>
{/if}

<style>
	/* Entry header: word, Hebrew, gloss — the sidebar's own typography, no nested card. */
	.lx-entry {
		display: flex;
		flex-direction: column;
		gap: .45rem;
		padding-left: .8rem;
		border-left: 2px solid color-mix(in srgb, var(--gold) 55%, transparent);
	}

	.lx-entry-tags {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: .3rem;
	}

	.lx-tag {
		padding: 0 7px;
		border: 1px solid var(--dark-border);
		border-radius: var(--radius-full);
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		line-height: 1.6;
		color: var(--dark-text-dim);

		&.lx-tag--A  { border-color: color-mix(in srgb, var(--blue) 70%, var(--dark-text-mid)); color: color-mix(in srgb, var(--blue) 40%, var(--dark-text)); }
		&.lx-tag--B  { border-color: color-mix(in srgb, var(--green) 70%, var(--dark-text-mid)); color: color-mix(in srgb, var(--green) 40%, var(--dark-text)); }
		&.lx-tag--AB { border-color: color-mix(in srgb, var(--gold) 70%, var(--dark-border)); color: color-mix(in srgb, var(--gold) 65%, var(--dark-text)); }
		&.lx-tag--candidate { border-style: dashed; }
		&.lx-tag--untested { border-color: color-mix(in srgb, var(--gold) 60%, var(--dark-border)); }
		&.lx-tag--register { border-color: color-mix(in srgb, var(--red) 60%, var(--dark-border)); }
	}

	.lx-entry-stars {
		margin-left: auto;
		font-size: var(--text-xs);
		letter-spacing: .05em;
		color: color-mix(in srgb, var(--gold) 70%, var(--dark-text-mid));

		&.lx-entry-stars--5 { color: color-mix(in srgb, var(--gold) 80%, var(--dark-text)); }
	}

	.lx-entry-eva {
		margin: .2rem 0 0;
		font-family: var(--font-mono);
		font-size: var(--text-xl);
		font-weight: 600;
		line-height: 1.15;
		color: color-mix(in srgb, var(--gold) 60%, var(--dark-text));
		overflow-wrap: anywhere;
	}

	.lx-entry-heb {
		margin: 0;
		font-family: var(--font-hebrew);
		font-size: var(--text-lg);
		line-height: 1.3;
		color: var(--dark-text);
		text-align: left;
	}

	.lx-entry-de {
		margin: 0;
		font-family: var(--font-serif);
		font-size: var(--text-base);
		font-style: italic;
		line-height: 1.45;
		color: var(--dark-text);
	}

	.lx-entry-uncertain {
		margin-left: .25em;
		font-family: var(--font-mono);
		font-style: normal;
		color: var(--dark-text-mid);
	}

	.lx-entry-morph {
		margin: 0;
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		color: var(--dark-text-dim);
	}

	.lx-entry-note {
		margin: 0;
		font-size: var(--text-xs);
		font-style: italic;
		line-height: 1.45;
		color: var(--dark-text-dim);
	}

	.lx-pane-actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: .5rem 1rem;
	}

	.lx-insert {
		padding: 3px 12px;
		border: 1px solid color-mix(in srgb, var(--gold) 55%, transparent);
		border-radius: var(--radius-sm);
		background: color-mix(in srgb, var(--gold) 14%, transparent);
		color: var(--dark-text);
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		cursor: pointer;
		transition: background var(--t-fast);

		&:hover { background: color-mix(in srgb, var(--gold) 28%, transparent); }
		&:focus-visible { outline: 2px solid var(--gold); outline-offset: 1px; }
	}

	.lx-open {
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .06em;
		color: color-mix(in srgb, var(--gold) 75%, var(--dark-text));
		text-decoration: none;
		white-space: nowrap;
		transition: color var(--t-fast);

		&:hover { color: var(--dark-text); }
	}

	/* ── Pane blocks: rules, evidence ─────────────────── */

	.lx-block {
		display: flex;
		flex-direction: column;
		gap: .3rem;
	}

	.lx-block-title {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: .5rem;
		margin: 0 0 .2rem;
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		font-weight: 400;
		letter-spacing: .08em;
		color: var(--dark-text-mid);
	}

	.lx-block-count {
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		letter-spacing: 0;
	}

	/* Rules expand in place — the full text stays readable inside the pane instead of a clipped popover. */
	.lx-rule {
		border: 1px solid var(--dark-border);
		border-radius: var(--radius-sm);
		background: var(--dark-surface);
		transition: border-color var(--t-fast);

		&[open] { border-color: color-mix(in srgb, var(--gold) 40%, var(--dark-border)); }

		& summary {
			display: flex;
			align-items: baseline;
			gap: .55rem;
			padding: .35rem .55rem;
			list-style: none;
			cursor: pointer;

			&::-webkit-details-marker { display: none; }

			&::after {
				content: '▾';
				margin-left: auto;
				font-size: var(--text-2xs);
				color: var(--dark-text-mid);
				transition: transform var(--t-fast);
			}

			&:hover .lx-rule-focus { color: var(--dark-text); }
			&:focus-visible { outline: 2px solid var(--gold); outline-offset: -2px; }
		}

		&:not([open]) summary::after { transform: rotate(-90deg); }

		&.lx-rule--plain {
			display: flex;
			padding: .35rem .55rem;
			text-decoration: none;
		}
	}

	.lx-rule-id {
		flex-shrink: 0;
		min-width: 2.4rem;
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		font-weight: 600;
		color: color-mix(in srgb, var(--red) 45%, var(--dark-text));
	}

	.lx-rule-focus {
		min-width: 0;
		font-size: var(--text-xs);
		line-height: 1.4;
		color: var(--dark-text-dim);
		transition: color var(--t-fast);

		.lx-rule:not([open]) & {
			display: -webkit-box;
			-webkit-box-orient: vertical;
			-webkit-line-clamp: 2;
			line-clamp: 2;
			overflow: hidden;
		}
	}

	.lx-rule-body {
		display: flex;
		flex-direction: column;
		gap: .5rem;
		padding: .1rem .55rem .55rem calc(2.4rem + 1.1rem);
	}

	.lx-rule-syntax {
		font-size: var(--text-xs);
		line-height: 1.55;
		color: var(--dark-text-dim);
		overflow-wrap: anywhere;

		& :global(strong) { color: var(--dark-text); font-weight: 600; }
		& :global(em) { color: var(--dark-text); }
	}

	.lx-evidence {
		display: flex;
		flex-wrap: wrap;
		gap: .25rem;
		margin: 0;
		padding: 0;
		list-style: none;

		& li {
			display: inline-flex;
			align-items: baseline;
			gap: .35rem;
			font-family: var(--font-mono);
			font-size: var(--text-2xs);
			color: var(--dark-text-mid);

			&.lx-evidence-detailed { flex-basis: 100%; }
		}

		& a {
			padding: 0 6px;
			border: 1px solid var(--dark-border);
			border-radius: var(--radius-sm);
			color: var(--dark-text-dim);
			text-decoration: none;
			transition: color var(--t-fast), border-color var(--t-fast);

			&:hover,
			&:focus-visible {
				color: var(--dark-text);
				border-color: color-mix(in srgb, var(--gold) 55%, transparent);
			}
		}
	}

	.lx-link-eva {
		padding: 0;
		border: none;
		background: none;
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		color: color-mix(in srgb, var(--gold) 70%, var(--dark-text));
		text-decoration: underline dotted;
		text-underline-offset: 3px;
		cursor: pointer;

		&:hover { color: var(--dark-text); }
	}

	.lx-facts {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: .3rem .75rem;
		margin: 0;
		font-size: var(--text-xs);

		& dt {
			font-family: var(--font-smallcaps);
			letter-spacing: .06em;
			color: var(--dark-text-mid);
		}

		& dd {
			margin: 0;
			min-width: 0;
			color: var(--dark-text-dim);
			line-height: 1.45;
		}

		& .lx-mono {
			font-family: var(--font-mono);
			font-size: var(--text-2xs);
			overflow-wrap: anywhere;
		}
	}

	.lx-rule-syntax :global(a.rule-ref) {
		color: color-mix(in srgb, var(--gold) 70%, var(--dark-text));
		text-decoration: underline dotted;
		text-underline-offset: 2px;

		&:hover { color: var(--dark-text); }
	}
</style>

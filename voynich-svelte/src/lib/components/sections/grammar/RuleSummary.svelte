<script>
	import { toStars } from '$lib';
	import { getLocale, link, tt } from '$lib/i18n/locale.svelte.js';
	import { RULE_CONTROL_RUN } from '$lib/components/sections/validierung/rule-controls.data.js';
	import { linkRuleRefs } from './grammar.meta.js';
	import { RECORD_BY_EVA, RULE_BY_ID } from '$lib/components/sections/lexicon/lexicon-browser.utils.js';

	/**
	 * Dark-surface summary of one grammar rule for the rule page's sidebar:
	 * identity, focus, key figures, diagnostic tokens and related rules.
	 *
	 * @type {{
	 *   rule: { id: string, corpus: string | null, focus: string, confidenceStars: number, status: string, r43: boolean, folioCount: number, tokens: string[], control?: { stats: import('$lib/components/sections/validierung/rule-controls.data.js').ControlStat[], verdict: 'evidence' | 'against' | 'description' } | null },
	 *   evidenceRowCount: number,
	 *   citingCount: number,
	 *   related: { id: string, focus: string, mentions: boolean, mentionedBy: boolean, tokens: string[] }[],
	 * }}
	 */
	let { rule, evidenceRowCount, citingCount, related } = $props();

	/** @param {string} id */
	const ruleHref = (id) => (RULE_BY_ID.has(id) ? link('/grammar/' + id) : null);

	/** @param {number} share */
	const pct = (share) => (share * 100).toLocaleString(getLocale(), { maximumFractionDigits: 1 });

	/** Tooltip of the control tag: one sentence per statistic of the rule. */
	const controlTitle = $derived((rule.control?.stats ?? []).map((s) => tt('rulePage.control.title', {
		unit: tt('rulePage.control.unit.' + s.unit), ms: pct(s.manuscript), ctrl: pct(s.control),
		lo: pct(s.lo), hi: pct(s.hi), n: RULE_CONTROL_RUN.seeds, pp: RULE_CONTROL_RUN.minPoints,
	})).join(' '));

	/** @param {(typeof related)[number]} r */
	const relationText = (r) => [
		r.mentions ? tt('rulePage.related.mentions') : '',
		r.mentionedBy ? tt('rulePage.related.mentionedBy') : '',
		r.tokens.length ? tt('rulePage.related.tokens', { tokens: r.tokens.join(', ') }) : '',
	].filter(Boolean).join(' · ');
</script>

<header class="rs-head">
	<div class="rs-tags">
		{#if rule.corpus}<span class="rs-tag rs-tag--{rule.corpus}">{rule.corpus}</span>{/if}
		<span class="rs-tag" class:rs-tag--candidate={rule.status === 'kandidat'}>
			{tt(rule.status === 'kandidat' ? 'rulePage.candidate' : 'rulePage.validated')}
		</span>
		{#if rule.control}
			<span class="rs-tag rs-tag--control-{rule.control.verdict}" title={controlTitle}>{tt('rulePage.control.' + rule.control.verdict)}</span>
		{/if}
		<span class="rs-stars" class:rs-stars--5={rule.confidenceStars >= 5} title={tt('lexPage.confidence')}>{toStars(rule.confidenceStars)}</span>
	</div>
	<h1 class="rs-id">{rule.id}</h1>
	<p class="rs-focus">{@html linkRuleRefs(rule.focus, ruleHref, rule.id)}</p>
</header>

<dl class="rs-stats">
	<div>
		<dt>{tt(rule.folioCount === 1 ? 'common.folio' : 'common.folios')}</dt>
		<dd>{rule.folioCount}</dd>
	</div>
	<div>
		<dt>{tt('rulePage.citationsLabel')}</dt>
		<dd>{evidenceRowCount}</dd>
	</div>
	<div title={tt('rulePage.r43Title')}>
		<dt>R43</dt>
		<dd class:rs-ok={rule.r43}>{rule.r43 ? '✓' : '✗'}</dd>
	</div>
	<div>
		<dt>{tt('rulePage.citedBy')}</dt>
		<dd>{citingCount}</dd>
	</div>
</dl>

{#if citingCount}
	<a class="rs-open" href={link('/lexicon?rule=' + encodeURIComponent(rule.id))}>{tt('rulePage.openInLexicon')}</a>
{/if}

{#if rule.tokens.length}
	<div class="rs-block">
		<h2 class="rs-block-title">{tt('rulePage.tokens')}</h2>
		<div class="rs-tokens">
			{#each rule.tokens as token (token)}
				{#if RECORD_BY_EVA.has(token)}
					<a class="rs-token" href={link('/lexicon/' + encodeURIComponent(token))} title={RECORD_BY_EVA.get(token)?.entry.de}>{token}</a>
				{:else}
					<span class="rs-token rs-token--plain">{token}</span>
				{/if}
			{/each}
		</div>
	</div>
{/if}

{#if related.length}
	<div class="rs-block">
		<h2 class="rs-block-title">{tt('rulePage.related')}<span class="rs-block-count">{related.length}</span></h2>
		<ul class="rs-related">
			{#each related as r (r.id)}
				<li>
					<a class="rs-related-link" href={link('/grammar/' + r.id)}>
						<span class="rs-related-id">{r.id}</span>
						<span class="rs-related-focus">{r.focus}</span>
					</a>
					<span class="rs-related-why">{relationText(r)}</span>
				</li>
			{/each}
		</ul>
	</div>
{/if}

<style>
	.rs-head {
		display: flex;
		flex-direction: column;
		gap: .45rem;
		padding-left: .8rem;
		border-left: 2px solid color-mix(in srgb, var(--red) 55%, transparent);
	}

	.rs-tags {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: .3rem;
	}

	.rs-tag {
		padding: 0 7px;
		border: 1px solid var(--dark-border);
		border-radius: var(--radius-full);
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		line-height: 1.6;
		color: var(--dark-text-dim);

		&.rs-tag--A  { border-color: color-mix(in srgb, var(--blue) 70%, var(--dark-text-mid)); color: color-mix(in srgb, var(--blue) 40%, var(--dark-text)); }
		&.rs-tag--B  { border-color: color-mix(in srgb, var(--green) 70%, var(--dark-text-mid)); color: color-mix(in srgb, var(--green) 40%, var(--dark-text)); }
		&.rs-tag--AB { border-color: color-mix(in srgb, var(--gold) 70%, var(--dark-border)); color: color-mix(in srgb, var(--gold) 65%, var(--dark-text)); }
		&.rs-tag--candidate { border-style: dashed; }
		&.rs-tag--control-evidence { border-color: color-mix(in srgb, var(--green) 70%, var(--dark-text-mid)); color: color-mix(in srgb, var(--green) 40%, var(--dark-text)); }
		&.rs-tag--control-against { border-color: color-mix(in srgb, var(--red) 70%, var(--dark-text-mid)); color: color-mix(in srgb, var(--red) 40%, var(--dark-text)); }
		&.rs-tag--control-description { border-style: dashed; }
	}

	.rs-stars {
		margin-left: auto;
		font-size: var(--text-xs);
		letter-spacing: .05em;
		color: color-mix(in srgb, var(--gold) 70%, var(--dark-text-mid));

		&.rs-stars--5 { color: color-mix(in srgb, var(--gold) 80%, var(--dark-text)); }
	}

	.rs-id {
		margin: .2rem 0 0;
		font-family: var(--font-display);
		font-size: var(--text-2xl);
		font-weight: 700;
		line-height: 1;
		letter-spacing: .04em;
		color: color-mix(in srgb, var(--red) 45%, var(--dark-text));
	}

	.rs-focus {
		margin: 0;
		font-family: var(--font-serif);
		font-size: var(--text-base);
		font-style: italic;
		line-height: 1.45;
		color: var(--dark-text);

		& :global(a.rule-ref) {
			color: color-mix(in srgb, var(--gold) 70%, var(--dark-text));
			text-decoration: underline dotted;
			text-underline-offset: 2px;
		}
	}

	.rs-stats {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: .4rem;
		margin: 0;

		& div {
			display: flex;
			flex-direction: column-reverse;
			gap: .1rem;
			padding: .45rem .5rem;
			border: 1px solid var(--dark-border);
			border-radius: var(--radius-sm);
			background: var(--dark-surface);
		}

		& dt {
			font-family: var(--font-mono);
			font-size: var(--text-2xs);
			color: var(--dark-text-mid);
			white-space: nowrap;
			overflow: hidden;
			text-overflow: ellipsis;
		}

		& dd {
			margin: 0;
			font-family: var(--font-display);
			font-size: var(--text-lg);
			line-height: 1;
			color: var(--dark-text);

			&.rs-ok { color: color-mix(in srgb, var(--green) 55%, var(--dark-text)); }
		}
	}

	.rs-open {
		align-self: flex-start;
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .06em;
		color: color-mix(in srgb, var(--gold) 75%, var(--dark-text));
		text-decoration: none;
		transition: color var(--t-fast);

		&:hover { color: var(--dark-text); }
	}

	.rs-block {
		display: flex;
		flex-direction: column;
		gap: .3rem;
	}

	.rs-block-title {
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

	.rs-block-count {
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		letter-spacing: 0;
	}

	.rs-tokens {
		display: flex;
		flex-wrap: wrap;
		gap: .25rem;
	}

	.rs-token {
		padding: 0 7px;
		border: 1px solid var(--dark-border);
		border-radius: var(--radius-sm);
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		line-height: 1.7;
		color: color-mix(in srgb, var(--gold) 55%, var(--dark-text));
		text-decoration: none;
		transition: color var(--t-fast), border-color var(--t-fast);

		&:hover:not(.rs-token--plain),
		&:focus-visible {
			color: var(--dark-text);
			border-color: color-mix(in srgb, var(--gold) 55%, transparent);
		}

		&.rs-token--plain { color: var(--dark-text-dim); }
	}

	.rs-related {
		display: flex;
		flex-direction: column;
		gap: .4rem;
		margin: 0;
		padding: 0;
		list-style: none;

		& li {
			display: flex;
			flex-direction: column;
			gap: .1rem;
		}
	}

	.rs-related-link {
		display: flex;
		align-items: baseline;
		gap: .55rem;
		text-decoration: none;

		&:hover .rs-related-focus,
		&:focus-visible .rs-related-focus { color: var(--dark-text); }
	}

	.rs-related-id {
		flex-shrink: 0;
		min-width: 2.4rem;
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		font-weight: 600;
		color: color-mix(in srgb, var(--red) 45%, var(--dark-text));
	}

	.rs-related-focus {
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		overflow: hidden;
		font-size: var(--text-xs);
		line-height: 1.4;
		color: var(--dark-text-dim);
		transition: color var(--t-fast);
	}

	.rs-related-why {
		padding-left: calc(2.4rem + .55rem);
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		color: var(--dark-text-mid);
	}
</style>

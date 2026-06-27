<script>
	import { contextPanel } from '$lib/context-panel.svelte.js';
	import { toStars } from '$lib';
	import Chip from '$lib/components/Chip.svelte';
	import FolioButton from '$lib/components/FolioButton.svelte';
	import LexiconButton from '$lib/components/LexiconButton.svelte';
	import RuleButton from '$lib/components/RuleButton.svelte';

	const PANEL_EVIDENCE_LIMIT = 6;
	const PANEL_CITATION_LIMIT = 4;

	const evidenceFolios = $derived(
		contextPanel.type === 'lexicon' && contextPanel.data?.evidence
			? contextPanel.data.evidence.split(/,(?![^(]*\))/).map(/** @type {(s: string) => string} */ s => s.trim())
			: []
	);

	const ruleCitations = $derived(
		contextPanel.type === 'rule' && contextPanel.data?.evidence
			? contextPanel.data.evidence.split(';').map(/** @type {(s: string) => string} */ s => s.trim()).filter(Boolean)
			: []
	);

	let citationsExpanded = $state(false);

	$effect(() => { if (contextPanel.open) citationsExpanded = false; });

	/**
	 * @param {string} citation
	 * @returns {{ folio: string | null, text: string }}
	 */
	function parseCitationFolio(citation) {
		const m = citation.match(/^(f\d+[rv]):\s*([\s\S]*)/);
		if (m) return { folio: m[1], text: m[2] };
		return { folio: null, text: citation };
	}
</script>

<div class="panel-overlay" class:visible={contextPanel.open} onclick={() => contextPanel.close()} aria-hidden="true"></div>

<aside class="context-panel" class:open={contextPanel.open} aria-label="Kontext-Panel">
	<div class="panel-header">
		<button class="panel-back" onclick={() => contextPanel.close()} aria-label="Schließen">
			←
		</button>
		<span class="panel-badge">{contextPanel.type === 'lexicon' ? 'Lexikon' : 'Regel'}</span>
	</div>

	<div class="panel-body">
		{#if contextPanel.type === 'lexicon' && contextPanel.data}
			{@const entry = contextPanel.data}

			<div class="lexicon-detail">
				<div class="lexicon-eva">
					<a href={'/lexikon/' + encodeURIComponent(entry.eva)} class="lex-eva-link">{entry.eva}</a>
					<span class="lex-conf {entry.confidenceStars === 5 ? 'conf5' : 'conf'}">{toStars(entry.confidenceStars)}</span>
				</div>

				{#if entry.heb}
					<div class="lexicon-heb">{entry.heb}</div>
				{/if}

				<div class="lexicon-de">
					{entry.de ?? '—'}{#if entry.uncertain}<span class="badge-uncertain">?</span>{/if}
				</div>

				{#if entry.morph}
					<div class="lexicon-morph">
						<span class="section-label">Morphologie</span>
						<span class="section-value mono">{entry.morph}</span>
					</div>
				{/if}

				{#if entry.layer}
					<div class="lexicon-field">
						<span class="section-label">Sprachschicht</span>
						<span class="section-value">{entry.layer}</span>
					</div>
				{/if}

				{#if entry.register || entry.textFunc}
					<div class="lexicon-field">
						{#if entry.register}<Chip variant="red">{entry.register}</Chip>{/if}
						{#if entry.textFunc}<Chip>{entry.textFunc}</Chip>{/if}
					</div>
				{/if}

				{#if entry.corpusType}
					<div class="lexicon-field">
						<Chip
							variant={entry.corpusType === 'A' ? 'blue' : entry.corpusType === 'B' ? 'green' : 'gold'}
						>{entry.corpusType}</Chip>
					</div>
				{/if}

				{#if entry.rulesApplied?.length}
					<div class="lexicon-field">
						<span class="section-label">Regeln</span>
						<div class="chip-row">
							{#each entry.rulesApplied as rule (rule)}
								<RuleButton id={rule}>{rule}</RuleButton>
							{/each}
						</div>
					</div>
				{/if}

				{#if evidenceFolios.length}
					<div class="lexicon-field">
						<span class="section-label">
							Evidenz
							{#if entry.folioCount}
								<span class="evidence-meta">({entry.folioCount} {entry.folioCount === 1 ? 'Folio' : 'Folios'})</span>
							{/if}
						</span>
						<div class="chip-row">
							{#each evidenceFolios.slice(0, PANEL_EVIDENCE_LIMIT) as ev (ev)}
								<FolioButton folio={ev.replace(/\s.+/, '').trim()}>{ev.replace(/\s.+/, '').trim()}</FolioButton>
							{/each}
							{#if evidenceFolios.length > PANEL_EVIDENCE_LIMIT}
								<span class="folio-count">+{evidenceFolios.length - PANEL_EVIDENCE_LIMIT} weitere</span>
							{/if}
						</div>
					</div>
				{/if}

				{#if entry.note}
					<div class="lexicon-field">
						<span class="section-label">Anmerkung</span>
						<span class="section-value">{entry.note}</span>
					</div>
				{/if}

				{#if entry.relatedTo}
					<div class="lexicon-field">
						<span class="section-label">Verwandt</span>
						<a href={'/lexikon/' + entry.relatedTo.eva} class="related-link">{entry.relatedTo.eva} ({entry.relatedTo.type})</a>
					</div>
				{/if}

				<div class="panel-footer">
					<a href={'/lexikon/' + encodeURIComponent(entry.eva)} class="panel-action-link" onclick={() => contextPanel.close()}>Vollständiger Eintrag →</a>
				</div>
			</div>

		{:else if contextPanel.type === 'rule' && contextPanel.data}
			{@const rule = contextPanel.data}

			<div class="rule-detail">
				<div class="rule-header-row">
					<Chip variant="red">{rule.id}</Chip>
					{#if rule.corpus}<Chip corpus={rule.corpus}>{rule.corpus}</Chip>{/if}
					<span class="lex-conf {rule.confidenceStars === 5 ? 'conf5' : 'conf'}">{toStars(rule.confidenceStars)}</span>
				</div>

				<div class="rule-focus">{@html rule.focus}</div>

				{#if rule.tokens?.length}
					<div class="rule-tokens">
						<span class="section-label">Tokens</span>
						<div class="chip-row">
							{#each rule.tokens as token (token)}
								<LexiconButton eva={token} mono>{token}</LexiconButton>
							{/each}
						</div>
					</div>
				{/if}

				<div class="rule-section">
					<span class="section-label">Syntax</span>
					<div class="section-value syntax">{@html rule.syntax}</div>
				</div>

				{#if ruleCitations.length}
					<div class="rule-section">
						<span class="section-label">Evidenz</span>
						<div class="syntax">
							<ul class="citation-list" class:is-collapsed={!citationsExpanded && ruleCitations.length > PANEL_CITATION_LIMIT}>
								{#each ruleCitations as c, i (i)}
									{@const { folio, text } = parseCitationFolio(c)}
									<li class:has-folio={!!folio}>
										{#if folio}<FolioButton {folio} mono>{folio}</FolioButton>{/if}
										<span>{@html text}</span>
									</li>
								{/each}
							</ul>
							{#if ruleCitations.length > PANEL_CITATION_LIMIT}
								<button class="expand-btn" onclick={() => citationsExpanded = !citationsExpanded}>
									{citationsExpanded ? '▲ weniger' : `+${ruleCitations.length - PANEL_CITATION_LIMIT} weitere`}
								</button>
							{/if}
						</div>
					</div>
				{/if}

				<div class="rule-footer">
					<a href="/grammatik#{rule.id}" class="panel-action-link" onclick={() => contextPanel.close()}>Vollständige Regel anzeigen →</a>
				</div>
			</div>

		{:else}
			<div class="panel-empty">
				<p>Wähle ein Wort oder eine Regel im Text aus, um Details zu sehen.</p>
			</div>
		{/if}
	</div>
</aside>

<style>
	.panel-overlay {
		display: none;
		position: fixed;
		inset: 0;
		background: rgba(0, 0, 0, .2);
		z-index: calc(var(--z-nav) - 1);

		&.visible {
			display: block;
		}
	}

	.context-panel {
		position: fixed;
		top: 0;
		right: 0;
		width: var(--context-panel-w);
		max-width: 100vw;
		height: 100dvh;
		background: var(--parch);
		border-left: 1px solid var(--border);
		box-shadow: var(--shadow-panel);
		z-index: var(--z-nav);
		display: flex;
		flex-direction: column;
		transform: translateX(100%);
		transition: transform var(--t-slower) ease;

		&.open {
			transform: translateX(0);

			@media (max-width: 1024px) {
				box-shadow: -6px 0 30px rgba(0, 0, 0, .15);
			}
		}

		@media (max-width: 1024px) {
			width: min(92vw, var(--context-panel-w));
		}
	}

	.panel-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: .6rem;
		padding: 1rem 1.2rem;
		border-bottom: 1px solid var(--border);
		flex-shrink: 0;

		& .panel-back {
			display: flex;
			align-items: center;
			gap: .3rem;
			padding: .3rem .5rem;
			font-family: var(--font-smallcaps);
			font-size: var(--text-xs);
			color: var(--ink-f);
			border: 1px solid var(--parch-dk);
			border-radius: var(--radius);
			background: var(--parch-d);
			cursor: pointer;
			transition: all var(--t-fast);
			flex-shrink: 0;

			&:hover {
				color: var(--ink);
				border-color: var(--border);
				background: color-mix(in srgb, var(--parch-d) 80%, var(--parch));
			}
		}
	}

	.panel-badge {
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		padding: .15rem .4rem;
		border-radius: var(--radius-sm);
		background: color-mix(in srgb, var(--gold) 15%, transparent);
		color: color-mix(in srgb, var(--gold) 80%, var(--ink));
		text-transform: uppercase;
		letter-spacing: .08em;
		flex-shrink: 0;
	}

	.panel-body {
		flex: 1;
		overflow-y: auto;
		padding: 1rem 1.2rem 3rem;

		&::-webkit-scrollbar { width: 4px; }
		&::-webkit-scrollbar-thumb { background: var(--parch-dk); border-radius: var(--radius); }
	}

	.panel-empty {
		display: flex;
		align-items: center;
		justify-content: center;
		height: 100%;
		padding: 2rem;

		& p {
			font-style: italic;
			color: var(--ink-f);
			font-size: var(--text-sm);
			text-align: center;
		}
	}

	/* ── Lexicon detail ──────────────────────────────── */

	.lexicon-detail {
		display: flex;
		flex-direction: column;
		gap: .8rem;
	}

	.lexicon-eva {
		display: flex;
		align-items: baseline;
		gap: .5rem;
	}

	.lex-eva-link {
		font-family: var(--font-mono);
		font-size: var(--text-xl);
		font-weight: bold;
		color: var(--red);
		text-decoration: none;
		line-height: 1.2;

		&:hover { text-decoration: underline dotted var(--red); }
	}

	.lex-conf {
		font-size: var(--text-sm);
		letter-spacing: .06em;
		white-space: nowrap;

		&.conf { color: var(--ink-f); }
		&.conf5 { color: var(--red-dk); }
	}

	.lexicon-heb {
		font-family: var(--font-hebrew);
		font-size: var(--text-xl);
		font-weight: 600;
		color: var(--blue);
		direction: rtl;
		line-height: 1.3;
	}

	.lexicon-de {
		font-size: var(--text-md);
		color: var(--ink);
		line-height: 1.5;
		font-style: italic;
	}

	.lexicon-morph {
		display: flex;
		flex-direction: column;
		gap: .15rem;
	}

	.section-label {
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .1em;
		color: var(--ink-f);
		text-transform: uppercase;
	}

	.section-value {
		font-size: var(--text-sm);
		color: var(--ink);
		line-height: 1.55;
	}

	.mono {
		font-family: var(--font-mono);
	}

	.lexicon-field {
		display: flex;
		flex-direction: column;
		gap: .25rem;
	}

	.chip-row {
		display: flex;
		flex-wrap: wrap;
		gap: .25rem;
	}

	.folio-count {
		font-size: var(--text-xs);
		color: var(--ink-f);
		font-family: var(--font-mono);
	}

	.evidence-meta {
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		color: var(--ink-f);
		letter-spacing: 0;
		text-transform: none;
		margin-left: .3em;
	}

	.panel-footer {
		padding-top: .8rem;
		border-top: 1px solid var(--parch-dk);
		margin-top: .5rem;
	}

	/* ── Citation list (rule evidence) ──────────────── */

	.citation-list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: .3rem;

		& li {
			margin: 0;
			padding: 0 0 0 .9rem;
			position: relative;
			font-size: var(--text-sm);
			line-height: 1.5;

			&::before {
				content: '·';
				position: absolute;
				left: 0;
				color: var(--ink-f);
				font-weight: 700;
			}

			&.has-folio {
				display: flex;
				align-items: flex-start;
				gap: .35rem;
				padding-left: 0;

				&::before { display: none; }

				& :global(.chip) {
					flex-shrink: 0;
					min-width: 3.2rem;
				}
			}
		}

		&.is-collapsed li:nth-child(n+5) {
			display: none;
		}
	}

	.expand-btn {
		all: unset;
		display: inline-block;
		margin-top: .4rem;
		font-size: var(--text-xs);
		color: var(--ink-f);
		cursor: pointer;
		text-decoration: underline;
		text-underline-offset: 2px;

		&:hover { color: var(--ink); }
	}

	.badge-uncertain {
		display: inline-block;
		margin-left: .25em;
		padding: 0 .25em;
		font-size: var(--text-xs);
		font-weight: bold;
		color: color-mix(in srgb, var(--red) 75%, transparent);
		border: 1px solid color-mix(in srgb, var(--red) 35%, transparent);
		border-radius: var(--radius);
	}

	.related-link {
		font-family: var(--font-mono);
		font-size: var(--text-sm);
		color: var(--ink);
		text-decoration: underline dotted var(--ink-f);
	}

	/* ── Rule detail ────────────────────────────────── */

	.rule-detail {
		display: flex;
		flex-direction: column;
		gap: .8rem;
	}

	.rule-header-row {
		display: flex;
		align-items: center;
		gap: .4rem;
		flex-wrap: wrap;
	}

	.rule-focus {
		font-size: var(--text-md);
		font-weight: 600;
		line-height: 1.45;
		color: var(--ink);
	}

	.rule-tokens {
		display: flex;
		flex-direction: column;
		gap: .25rem;
	}

	.rule-section {
		display: flex;
		flex-direction: column;
		gap: .25rem;
	}

	.syntax {
		font-family: var(--font-serif);
		font-size: var(--text-sm);
		line-height: 1.6;
		padding: .55rem .7rem;
		border-radius: var(--radius-lg);
		border-left: 3px solid var(--border);
		background: var(--parch-d);
		color: var(--ink);
	}

	.rule-footer {
		padding-top: .8rem;
		border-top: 1px solid var(--parch-dk);
		margin-top: .5rem;
	}

	.panel-action-link {
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .08em;
		color: var(--red);
		text-decoration: none;

		&:hover {
			text-decoration: underline;
		}
	}
</style>

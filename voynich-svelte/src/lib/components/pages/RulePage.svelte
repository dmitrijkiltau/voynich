<script>
	import { STATS, toStars } from '$lib';
	import ToolShell from '$lib/components/ToolShell.svelte';
	import ToolPager from '$lib/components/ToolPager.svelte';
	import ToolPanel from '$lib/components/ToolPanel.svelte';
	import ToolDossier from '$lib/components/ToolDossier.svelte';
	import EvidenceGrid from '$lib/components/EvidenceGrid.svelte';
	import RuleSummary from '$lib/components/sections/grammar/RuleSummary.svelte';
	import { grammarRulesContent } from '$lib/components/sections/grammar/grammar-rules.content.js';
	import { parseSyntax, linkRuleRefs } from '$lib/components/sections/grammar/grammar.meta.js';
	import { RULE_BY_ID } from '$lib/components/sections/lexicon/lexicon-browser.utils.js';
	import { archivedFolioPath } from '$lib/eva-utils.js';
	import { getLocale, link, tt } from '$lib/i18n/locale.svelte.js';

	/**
	 * Grammar rule page, shared by /grammar/[rule] and /de/grammatik/[rule]: a
	 * dossier with the rule summary in a sticky sidebar and compact panels for
	 * syntax, evidence and the lexicon entries citing the rule.
	 * @type {{ data: Awaited<ReturnType<typeof import('$lib/server/rule-page.load.js').load>> }}
	 */
	let { data } = $props();

	const C = $derived(grammarRulesContent(getLocale()));
	const rule = $derived(data.rule);

	/** @param {string} id */
	const ruleHref = (id) => (RULE_BY_ID.has(id) ? link('/grammar/' + id) : null);

	const evidenceMeta = $derived(
		`${data.evidenceRowCount} ${tt(data.evidenceRowCount === 1 ? 'rulePage.citation' : 'rulePage.citations')} · ${data.evidenceRows.length} ${tt(data.evidenceRows.length === 1 ? 'common.folio' : 'common.folios')}`
	);

	/** @param {{ href: string, label: string, subtitle: string } | null} p */
	const pagerLink = (p) => (p ? { href: p.href, label: p.label, title: p.subtitle } : null);
</script>

<svelte:head>
	<title>{tt('rulePage.meta.title', { id: rule.id, brand: tt('brand.system'), version: STATS.version })}</title>
	<meta name="description" content={tt('rulePage.meta.desc', { id: rule.id, focus: rule.focus.replace(/<[^>]+>/g, '') })} />
</svelte:head>

{#snippet pager()}
	<ToolPager
		backHref={link('/grammar#grammar-rules')}
		backLabel={tt('page.grammar.title')}
		prev={pagerLink(data.prev)}
		next={pagerLink(data.next)}
		position="{data.position.index + 1} / {data.position.total}"
		positionTitle={tt('pager.positionTitlePlain')}
	/>
{/snippet}

<ToolShell title={tt('rulePage.kicker')} actions={pager}>
	<ToolDossier>
		{#snippet side()}
			<RuleSummary {rule} evidenceRowCount={data.evidenceRowCount} citingCount={data.citingLexicon.length} related={data.related} />
		{/snippet}

			<ToolPanel id="rule-syntax" title={C.columns.syntax}>
				<div class="rule-prose">{@html linkRuleRefs(parseSyntax(rule.syntax), ruleHref, rule.id)}</div>
			</ToolPanel>

			{#if data.evidenceRows.length || data.manualEvidenceNote}
				<ToolPanel id="rule-evidence" title={C.columns.evidence} meta={data.evidenceRows.length ? evidenceMeta : ''}>
					{#if data.evidenceRows.length}
						<EvidenceGrid groups={data.evidenceRows} dark>
							{#snippet card(group)}
								<div class="ev-head">
									<a class="ev-folio" href={link(archivedFolioPath(group.folio))}>{group.folio}</a>
									{#if group.rows.length > 1}<span class="ev-count">{group.rows.length}×</span>{/if}
								</div>
								{#if group.rows.length}
									<ul class="ev-rows">
										{#each group.rows as row, ri (ri)}
											<li>
												{#if row.label}<span class="ev-pos">{row.label}</span>{/if}
												<span class="ev-text">{@html row.text}</span>
												{#if row.agreed !== undefined}
													<span class="ev-ratio" class:ev-ratio--ok={row.agreed === row.total}>{row.agreed}/{row.total}</span>
												{/if}
											</li>
										{/each}
									</ul>
								{:else}
									<p class="ev-membership">{tt('rulePage.membershipOnly')}</p>
								{/if}
							{/snippet}
						</EvidenceGrid>
					{/if}

					{#if data.manualEvidenceNote}
						<div class="rule-prose rule-note">{@html linkRuleRefs(data.manualEvidenceNote, ruleHref, rule.id)}</div>
					{/if}
				</ToolPanel>
			{/if}

			{#if data.citingLexicon.length}
				<ToolPanel id="rule-citing" title={tt('rulePage.citingLexicon')} meta={tt('rulePage.entries', { n: data.citingLexicon.length })}>
					{#snippet actions()}
						<a class="panel-link" href={link('/lexicon?rule=' + encodeURIComponent(rule.id))}>{tt('rulePage.openInLexicon')}</a>
					{/snippet}
					<ol class="cite-list">
						{#each data.citingLexicon as e (e.eva)}
							<li class="cite-item">
								<a class="cite-row" class:cite-row--candidate={e.candidate} href={link('/lexicon/' + encodeURIComponent(e.eva))}>
									<span class="cite-eva">{e.eva}</span>
									<span class="cite-heb" dir="rtl" lang="he">{e.heb}</span>
									<span class="cite-de">{e.de}</span>
									<span class="cite-stars">{toStars(e.stars)}</span>
								</a>
							</li>
						{/each}
					</ol>
				</ToolPanel>
			{/if}
	</ToolDossier>
</ToolShell>

<style>
	/* ── Rule prose (syntax, notes) ───────────────────── */

	.rule-prose {
		font-size: var(--text-sm);
		line-height: 1.65;
		color: var(--dark-text);
		overflow-wrap: anywhere;

		& :global(strong) { font-weight: 600; }
		& :global(em) { color: var(--dark-text); }

		& :global(a.rule-ref) {
			color: color-mix(in srgb, var(--gold) 70%, var(--dark-text));
			text-decoration: underline dotted;
			text-underline-offset: 2px;

			&:hover { color: var(--dark-text); }
		}
	}

	.rule-note {
		margin-top: .9rem;
		padding-top: .7rem;
		border-top: 1px dashed var(--dark-border);
		font-size: var(--text-xs);
		color: var(--dark-text-dim);
	}

	/* ── Evidence cards ───────────────────────────────── */

	.ev-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: .4rem;
		margin-bottom: .4rem;
		padding-bottom: .3rem;
		border-bottom: 1px dashed var(--dark-border);
	}

	.ev-folio {
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		font-weight: 600;
		color: color-mix(in srgb, var(--gold) 60%, var(--dark-text));
		text-decoration: none;

		&:hover { color: var(--dark-text); }
	}

	.ev-count {
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		color: var(--dark-text-mid);
	}

	.ev-rows {
		display: flex;
		flex-direction: column;
		gap: .3rem;
		max-height: 8rem;
		margin: 0;
		padding: 0;
		list-style: none;
		overflow-y: auto;

		& li {
			display: flex;
			align-items: baseline;
			flex-wrap: wrap;
			gap: .35rem;
			font-size: var(--text-xs);
			line-height: 1.4;
		}
	}

	.ev-pos {
		flex-shrink: 0;
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		color: var(--dark-text-mid);
	}

	.ev-text {
		flex: 1;
		min-width: 0;
		color: var(--dark-text-dim);
	}

	.ev-ratio {
		flex-shrink: 0;
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		color: color-mix(in srgb, var(--gold) 70%, var(--dark-text));

		&.ev-ratio--ok { color: color-mix(in srgb, var(--green) 55%, var(--dark-text)); }
	}

	.ev-membership {
		margin: 0;
		font-size: var(--text-xs);
		font-style: italic;
		color: var(--dark-text-mid);
	}

	/* ── Citing entries ───────────────────────────────── */

	.panel-link {
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .06em;
		color: color-mix(in srgb, var(--gold) 75%, var(--dark-text));
		text-decoration: none;
		white-space: nowrap;

		&:hover { color: var(--dark-text); }
	}

	.cite-list {
		max-height: 28rem;
		margin: 0;
		padding: 0;
		list-style: none;
		overflow-y: auto;
		overscroll-behavior: contain;
		container-type: inline-size;
	}

	/* Off-screen rows skip layout and paint — R43 is cited by 400+ entries. */
	.cite-item {
		content-visibility: auto;
		contain-intrinsic-size: auto 2rem;

		& + .cite-item { border-top: 1px solid color-mix(in srgb, var(--dark-border) 55%, transparent); }
	}

	.cite-row {
		display: grid;
		grid-template-columns: minmax(5.5rem, 9rem) minmax(4rem, 8rem) minmax(0, 1fr) 4.6rem;
		align-items: baseline;
		gap: .75rem;
		padding: .3rem .5rem;
		color: var(--dark-text-dim);
		text-decoration: none;
		transition: background var(--t-fast);

		&:hover { background: color-mix(in srgb, var(--dark-text) 5%, transparent); }
		&:focus-visible { outline: 2px solid var(--gold); outline-offset: -2px; }

		@container (max-width: 480px) {
			grid-template-columns: minmax(5rem, 1fr) minmax(0, 1.4fr);

			& .cite-heb, & .cite-stars { display: none; }
		}
	}

	.cite-eva {
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		font-weight: 600;
		color: color-mix(in srgb, var(--gold) 55%, var(--dark-text));
		overflow-wrap: anywhere;

		.cite-row--candidate & { font-weight: 400; color: var(--dark-text-dim); }
	}

	.cite-heb {
		font-family: var(--font-hebrew);
		font-size: var(--text-sm);
		color: var(--dark-text);
		text-align: right;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.cite-de {
		font-size: var(--text-sm);
		line-height: 1.35;
		color: var(--dark-text);
	}

	.cite-stars {
		font-size: var(--text-2xs);
		letter-spacing: .05em;
		color: color-mix(in srgb, var(--gold) 70%, var(--dark-text-mid));
		white-space: nowrap;
	}
</style>

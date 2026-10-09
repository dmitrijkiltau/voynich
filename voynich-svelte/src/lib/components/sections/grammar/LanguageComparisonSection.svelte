<script>
	import Section from '$lib/components/Section.svelte';
	import Button from '$lib/components/Button.svelte';
	import RuleButton from '$lib/components/RuleButton.svelte';
	import { getLocale, link } from '$lib/i18n/locale.svelte.js';
	import { pick } from '$lib/i18n/messages.js';
	import { LANGUAGE_TOTALS } from '../folios/folio-register.data.js';
	import { COMPARISON, CONCLUSION, EVIDENCE } from './language-comparison.data.js';
	import { languageComparisonContent } from './language-comparison.content.js';
	import { linkifyRules } from './rule-links.js';

	const C = $derived(languageComparisonContent(getLocale()));
	const LANGS = /** @type {const} */ (['A', 'B']);
</script>

{#snippet evaList(/** @type {string[] | undefined} */ words)}
	{#if words?.length}
		<span class="lc-eva-list">
			{#each words as w (w)}<span class="eva">{w}</span>{/each}
		</span>
	{/if}
{/snippet}

<Section id="language-a-b" wide>
	<h2>{C.title}</h2>
	<p class="lc-lead">{C.lead}</p>

	<!-- ── Conclusion first ────────────────────────────── -->
	<div class="lc-verdict">
		<p class="lc-kicker">{C.conclusionLabel}</p>
		<p class="lc-verdict-title">{pick(CONCLUSION.verdict, getLocale())}</p>
		<p class="lc-verdict-text">{pick(CONCLUSION.summary, getLocale())}</p>

		<div class="lc-split">
			<div class="lc-split-col lc-split-col--shared">
				<h3>{C.sharedTitle}</h3>
				<ul>
					{#each CONCLUSION.shared as item (item.en)}<li>{pick(item, getLocale())}</li>{/each}
				</ul>
			</div>
			<div class="lc-split-col lc-split-col--differs">
				<h3>{C.differsTitle}</h3>
				<ul>
					{#each CONCLUSION.differs as item (item.en)}<li>{pick(item, getLocale())}</li>{/each}
				</ul>
			</div>
		</div>

		<p class="lc-unity">{pick(CONCLUSION.unity, getLocale())}</p>
	</div>

	<!-- ── Feature-by-feature comparison ───────────────── -->
	<h3 class="lc-subtitle">{C.comparisonTitle}</h3>

	<div class="lc-table">
		<div class="lc-row lc-row--head">
			<div class="lc-head-feature">{C.feature}</div>
			{#each LANGS as lang (lang)}
				<a class="lc-head-lang" href={link(`/folios?lang=${lang}`)} title={C.showInRegister}>
					<span class="lc-letter">{lang}</span>
					<span class="lc-head-name">{C.language(lang)}</span>
					<span class="lc-head-count">{C.folioCount(LANGUAGE_TOTALS[lang].total, LANGUAGE_TOTALS[lang].analyzed)} →</span>
				</a>
			{/each}
		</div>

		{#each COMPARISON as row (row.id)}
			<div class="lc-row lc-row--{row.verdict}">
				<div class="lc-feature">
					<span class="lc-feature-name">{pick(row.feature, getLocale())}</span>
					<span class="lc-badge lc-badge--{row.verdict}">{C.verdicts[row.verdict]}</span>
				</div>

				{#if row.shared}
					<div class="lc-cell lc-cell--shared">
						<span class="lc-letter lc-letter--both">{C.bothLanguages}</span>
						<div class="lc-cell-body">
							<p>{pick(row.shared, getLocale())}</p>
							{@render evaList(row.eva?.shared)}
						</div>
					</div>
				{:else}
					{#each LANGS as lang (lang)}
						<div class="lc-cell">
							<span class="lc-letter">{lang}</span>
							<div class="lc-cell-body">
								<p>{pick(lang === 'A' ? row.langA : row.langB, getLocale())}</p>
								{@render evaList(lang === 'A' ? row.eva?.a : row.eva?.b)}
							</div>
						</div>
					{/each}
				{/if}

				{#if row.note || row.rules?.length}
					<div class="lc-extra">
						{#if row.rules?.length}
							<span class="lc-rules" aria-label={C.rules}>
								{#each row.rules as id (id)}<RuleButton {id}>{id}</RuleButton>{/each}
							</span>
						{/if}
						{#if row.note}
							<details class="lc-note">
								<summary>{C.details}</summary>
								<p>{@html linkifyRules(pick(row.note, getLocale()), getLocale())}</p>
							</details>
						{/if}
					</div>
				{/if}
			</div>
		{/each}
	</div>

	<!-- ── Evidence log ────────────────────────────────── -->
	<details class="lc-evidence">
		<summary>{C.evidenceTitle(EVIDENCE.length)}</summary>
		<p class="lc-evidence-intro">{C.evidenceIntro}</p>
		<div class="lc-evidence-grid">
			{#each EVIDENCE as item (item.id)}
				<article class="lc-evidence-card">
					<h4>{pick(item.title, getLocale())}</h4>
					<p>{@html linkifyRules(pick(item.body, getLocale()), getLocale())}</p>
					{#if item.bifolios.length}
						<div class="lc-evidence-links">
							{#each item.bifolios as id (id)}
								<Button href={link(`/bifolio/${id}`)} variant="ghost" size="xs" mono>{id} →</Button>
							{/each}
						</div>
					{/if}
				</article>
			{/each}
		</div>
	</details>
</Section>

<style>
	.lc-lead {
		max-width: var(--content-max);
		font-size: var(--text-base);
		line-height: 1.65;
		color: var(--ink-l);
		margin-bottom: 2rem;
	}

	/* ── Conclusion ───────────────────────────────────── */

	.lc-verdict {
		padding: 1.5rem 1.75rem;
		margin-bottom: 2.5rem;
		background: color-mix(in srgb, var(--green) 5%, var(--parch-l));
		border: 1px solid color-mix(in srgb, var(--green) 30%, var(--border));
		border-left: 4px solid var(--green);
		border-radius: var(--radius-md);
	}

	.lc-kicker {
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .14em;
		text-transform: uppercase;
		color: var(--green);
		margin: 0 0 .4rem;
	}

	.lc-verdict-title {
		font-family: var(--font-display);
		font-size: var(--text-lg);
		line-height: 1.35;
		color: var(--ink);
		margin: 0 0 .6rem;
	}

	.lc-verdict-text {
		max-width: var(--content-max);
		font-size: var(--text-sm);
		line-height: 1.65;
		color: var(--ink-l);
		margin: 0 0 1.25rem;
	}

	.lc-split {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1rem;
		margin-bottom: 1.1rem;

		@media (max-width: 680px) { grid-template-columns: 1fr; }
	}

	.lc-split-col {
		padding: .8rem 1rem;
		background: var(--glass-xl);
		border: 1px solid var(--border);
		border-radius: var(--radius-md);

		& h3 {
			display: flex;
			align-items: center;
			gap: .45rem;
			font-family: var(--font-smallcaps);
			font-size: var(--text-xs);
			letter-spacing: .1em;
			text-transform: uppercase;
			color: var(--ink-f);
			margin: 0 0 .5rem;

			&::before {
				content: '';
				width: .6rem;
				height: .6rem;
				border-radius: var(--radius-full);
				background: currentColor;
			}
		}

		& ul {
			margin: 0;
			padding-left: 1.1rem;
			font-size: var(--text-sm);
			line-height: 1.6;
			color: var(--ink);
		}

		&.lc-split-col--shared h3  { color: var(--green); }
		&.lc-split-col--differs h3 { color: var(--gold); }
	}

	.lc-unity {
		font-size: var(--text-sm);
		font-style: italic;
		line-height: 1.6;
		color: var(--ink-l);
		margin: 0;
		padding-top: .9rem;
		border-top: 1px dotted color-mix(in srgb, var(--green) 35%, var(--border));
	}

	/* ── Comparison ───────────────────────────────────── */

	.lc-subtitle {
		margin-bottom: 1rem;
	}

	.lc-table {
		border: 1px solid var(--border);
		border-radius: var(--radius-md);
		background: var(--parch-l);
		overflow: hidden;
		margin-bottom: 2rem;
	}

	.lc-row {
		display: grid;
		grid-template-columns: minmax(10rem, 15rem) repeat(2, minmax(0, 1fr));
		border-left: 3px solid transparent;

		& + .lc-row { border-top: 1px solid var(--border); }

		&.lc-row--shared   { border-left-color: color-mix(in srgb, var(--green) 60%, transparent); }
		&.lc-row--variant  { border-left-color: color-mix(in srgb, var(--gold) 70%, transparent); }
		&.lc-row--register { border-left-color: color-mix(in srgb, var(--blue) 55%, transparent); }

		@media (max-width: 760px) {
			grid-template-columns: 1fr;
		}
	}

	.lc-row--head {
		background: var(--parch-d);

		@media (max-width: 760px) {
			grid-template-columns: repeat(2, minmax(0, 1fr));

			& .lc-head-feature { display: none; }
		}
	}

	.lc-head-feature {
		align-self: end;
		padding: .7rem 1rem;
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .1em;
		text-transform: uppercase;
		color: var(--ink-f);
	}

	.lc-head-lang {
		display: grid;
		grid-template-columns: auto 1fr;
		column-gap: .6rem;
		align-items: center;
		padding: .7rem 1rem;
		color: var(--ink);
		text-decoration: none;
		transition: background var(--t-fast);

		& .lc-letter { grid-row: span 2; }

		& .lc-head-name {
			font-family: var(--font-display);
			font-size: var(--text-base);
		}

		& .lc-head-count {
			font-family: var(--font-mono);
			font-size: var(--text-mono);
			color: var(--ink-f);
			transition: color var(--t-fast);
		}

		&:hover,
		&:focus-visible {
			background: color-mix(in srgb, var(--gold) 12%, var(--parch-d));

			& .lc-head-count { color: var(--red); }
		}
	}

	.lc-letter {
		display: inline-grid;
		place-content: center;
		min-width: 1.9rem;
		height: 1.9rem;
		padding-inline: .3rem;
		border-radius: var(--radius-full);
		border: 1px solid var(--parch-dk);
		background: var(--parch);
		font-family: var(--font-display);
		font-size: var(--text-sm);
		color: var(--ink);
		flex-shrink: 0;

		&.lc-letter--both {
			border-color: color-mix(in srgb, var(--green) 45%, transparent);
			color: var(--green);
			font-size: var(--text-2xs);
		}
	}

	.lc-feature {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: .35rem;
		padding: .9rem 1rem;
	}

	.lc-feature-name {
		font-family: var(--font-display);
		font-size: var(--text-base);
		color: var(--ink);
	}

	.lc-badge {
		font-family: var(--font-smallcaps);
		font-size: var(--text-2xs);
		letter-spacing: .08em;
		text-transform: uppercase;
		padding: .1rem .5rem;
		border: 1px solid;
		border-radius: var(--radius-full);

		&.lc-badge--shared {
			color: var(--green);
			border-color: color-mix(in srgb, var(--green) 40%, transparent);
			background: color-mix(in srgb, var(--green) 7%, transparent);
		}

		&.lc-badge--variant {
			color: var(--gold);
			border-color: color-mix(in srgb, var(--gold) 45%, transparent);
			background: color-mix(in srgb, var(--gold) 8%, transparent);
		}

		&.lc-badge--register {
			color: var(--blue);
			border-color: color-mix(in srgb, var(--blue) 40%, transparent);
			background: color-mix(in srgb, var(--blue) 7%, transparent);
		}
	}

	.lc-cell {
		display: flex;
		align-items: flex-start;
		gap: .7rem;
		padding: .9rem 1rem;
		font-size: var(--text-sm);
		line-height: 1.55;
		color: var(--ink-l);

		& + .lc-cell { border-left: 1px dashed var(--border); }

		&.lc-cell--shared {
			grid-column: span 2;
			background: color-mix(in srgb, var(--green) 4%, transparent);
		}

		& p { margin: 0; }

		@media (max-width: 760px) {
			padding-block: .5rem;

			& + .lc-cell { border-left: none; }

			&.lc-cell--shared { grid-column: auto; }
		}
	}

	.lc-cell-body {
		display: flex;
		flex-direction: column;
		gap: .4rem;
		min-width: 0;
	}

	.lc-eva-list {
		display: flex;
		flex-wrap: wrap;
		gap: .3rem;

		& .eva {
			font-family: var(--font-mono);
			font-size: var(--text-mono);
			color: var(--ink-eva);
			background: var(--tint-xs);
			border: 1px solid var(--border);
			border-radius: var(--radius-sm);
			padding: 0 .35rem;
		}
	}

	.lc-extra {
		grid-column: 2 / -1;
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: .5rem 1rem;
		padding: 0 1rem .9rem;

		@media (max-width: 760px) { grid-column: auto; }
	}

	.lc-rules {
		display: flex;
		flex-wrap: wrap;
		gap: .25rem;
	}

	.lc-note {
		flex: 1 1 20rem;
		font-size: var(--text-sm);
		line-height: 1.6;
		color: var(--ink-l);

		& summary {
			width: fit-content;
			cursor: pointer;
			font-family: var(--font-smallcaps);
			font-size: var(--text-xs);
			letter-spacing: .08em;
			color: var(--ink-f);
			transition: color var(--t-fast);

			&:hover { color: var(--red); }
		}

		& p {
			margin: .4rem 0 0;
			padding: .6rem .8rem;
			background: var(--parch);
			border-left: 2px solid var(--parch-dk);
		}
	}

	/* ── Evidence log ─────────────────────────────────── */

	.lc-evidence {
		border-top: 1px solid var(--border);
		padding-top: 1rem;

		& > summary {
			width: fit-content;
			cursor: pointer;
			font-family: var(--font-display);
			font-size: var(--text-base);
			color: var(--ink);
			transition: color var(--t-fast);

			&:hover { color: var(--red); }
		}
	}

	.lc-evidence-intro {
		font-size: var(--text-sm);
		color: var(--ink-f);
		margin: .5rem 0 1rem;
	}

	.lc-evidence-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(22rem, 1fr));
		gap: .75rem;

		@media (max-width: 480px) { grid-template-columns: 1fr; }
	}

	.lc-evidence-card {
		display: flex;
		flex-direction: column;
		gap: .5rem;
		padding: .9rem 1rem;
		background: var(--parch-l);
		border: 1px solid var(--border);
		border-radius: var(--radius-md);
		font-size: var(--text-sm);
		line-height: 1.6;
		color: var(--ink-l);

		& h4 {
			font-family: var(--font-display);
			font-size: var(--text-sm);
			color: var(--ink);
			margin: 0;
			padding-bottom: .4rem;
			border-bottom: 1px dotted var(--border);
		}

		& p { margin: 0; flex: 1; }

		& :global(.eva) {
			font-family: var(--font-mono);
			color: var(--ink-eva);
		}
	}

	.lc-evidence-links {
		display: flex;
		flex-wrap: wrap;
		gap: .25rem;
	}

	.lc-note p,
	.lc-evidence-card p {
		& :global(.rule-link) {
			font-family: var(--font-mono);
			color: var(--red);
			text-decoration: none;
			border-bottom: 1px dotted currentColor;

			&:hover { border-bottom-style: solid; }
		}
	}
</style>

<script>
	import { STATS, TESTED } from './backtest.data.js';
	import { deriveBacktestStats, deriveCheckCorpus } from './backtest.runner.js';
	import Section from '$lib/components/Section.svelte';
	import StatCard from '$lib/components/StatCard.svelte';
	import Eva from '$lib/components/Eva.svelte';
	import Tabs from '$lib/components/Tabs.svelte';
	import TabPanel from '$lib/components/TabPanel.svelte';
	import { BACKTEST_CONTENT as C } from './backtest.content.js';
  import { folioSlug } from '$lib/eva-utils';
	import { link, tt } from '$lib/i18n/locale.svelte.js';

	/** @type {{ onStatus?: (status: { level: 'pass'|'warn'|'fail', label: string }) => void }} */
	let { onStatus } = $props();

	const TABS = [
		{ id: 'typeI', label: C.tabs.typeI },
		{ id: 'typeII', label: C.tabs.typeII },
	];
	let activeTab = $state('typeI');

	const { typeIWithAuto, typeIIWithAuto, numI, numII, pctI, pctII, statRows: derivedStats } =
		deriveBacktestStats(TESTED, STATS);

	const typeI  = typeIWithAuto.map(({ t }) => t);
	const typeII = typeIIWithAuto.map(({ t }) => t);

	// Type I (frozen, pre-analysis predictions) is the load-bearing claim — any
	// regression there is a real failure. Type II (post-hoc coherence) already
	// documents historical non-matches as expected/accepted, so a partial pctII
	// is a warning, not a failure (see BACKTEST_CONTENT.typeII.noteHtml).
	$effect(() => {
		const level = pctI < 100 ? 'fail' : pctII < 100 ? 'warn' : 'pass';
		onStatus?.({ level, label: tt(`val.status.${level}`) });
	});
</script>

<Section id="backwards-test">
	<h2>{C.title}</h2>

	<div class="backtest">
		<p>{@html C.introHtml((typeI.length + typeII.length).toString())}</p>

		<div class="headline-stats">
			<StatCard class="hs-card" tone="gold" size="lg" value={numI} label={C.typeI.title} sub={`${pctI} % ${C.noFpSuffix}`} />
			<StatCard class="hs-card" tone="green" size="lg" value={numII} label={C.typeII.title} sub={`${pctII} % ${C.noFpSuffix}`} />
		</div>

		<div class="stat-bars">
			{#each derivedStats as s (s.label)}
				<div class="stat-row">
					<span class="stat-label">{s.label}</span>
					<div class="stat-bar-wrap">
						<div class="stat-bar" style="width:{s.pct}%; background:{s.color}"></div>
					</div>
					<span class="stat-num">{s.num}</span>
				</div>
			{/each}
		</div>

		<Tabs tabs={TABS} bind:active={activeTab} ariaLabel={C.title} idPrefix="backtest" />

		<TabPanel id="typeI" active={activeTab} idPrefix="backtest">
			<h3>{C.typeI.title} <span class="type-badge type-i">{numI} · {pctI}%</span></h3>
			<p class="type-note">{@html C.typeI.noteHtml(typeI.length.toString())}</p>
			<div class="tested-wrap table-wrap">
				<table class="dt">
					<thead>
						<tr>
							<th>{C.columns.prediction}</th>
							<th>{C.columns.heb}</th>
							<th>{C.columns.result}</th>
							<th>{C.columns.context}</th>
						</tr>
					</thead>
					<tbody>
						{#each typeIWithAuto as { t, auto } (t.pred)}
							{@const corpus = t.corpus ?? deriveCheckCorpus(t.checks)}
							<tr>
								<td><Eva>{t.pred}</Eva>{#if corpus}<span class="corpus-badge corpus-{corpus}">{corpus}</span>{/if}</td>
								<td><span class="heb-sm">{t.heb}</span></td>
								<td class="result-cell">
									{#if auto.length}
										<span class="ac-row">
											{#each auto as r, ri ('result-i-' + r.pass + '-' + ri)}
												<a
													href={link('/folio/' + folioSlug(r.message.replace(/.*in (f\d+[rv]\d*|fRos).*/, '$1')))}
													class="ac-badge"
													class:ac-pass={r.pass === true}
													class:ac-fail={r.pass === false}
													class:ac-pending={r.pass === null}
													title={r.message}>{r.pass === true ? '✓' : r.pass === false ? '✗' : '…'} {r.message}</a>
											{/each}
										</span>
									{:else}
										{t.result ?? ''}<span class="snapshot-badge">Snapshot v7.4</span>
									{/if}
								</td>
								<td class="note-cell">{t.context}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</TabPanel>

		<TabPanel id="typeII" active={activeTab} idPrefix="backtest">
			<h3>{C.typeII.title} <span class="type-badge type-ii">{numII} · {pctII}%</span></h3>
			<p class="type-note">{@html C.typeII.noteHtml(typeII.length.toString())}</p>
			<div class="tested-wrap table-wrap">
				<table class="dt">
					<thead>
						<tr>
							<th>{C.columns.prediction}</th>
							<th>{C.columns.heb}</th>
							<th>{C.columns.result}</th>
							<th>{C.columns.context}</th>
						</tr>
					</thead>
					<tbody>
						{#each typeIIWithAuto as { t, auto } (t.pred)}
							{@const allFail = auto.length > 0 && auto.every(r => r.pass === false)}
							{@const corpus = t.corpus ?? deriveCheckCorpus(t.checks)}
							<tr class:not-found={allFail || (!auto.length && t.result?.startsWith('✗'))}>
								<td><Eva>{t.pred}</Eva>{#if corpus}<span class="corpus-badge corpus-{corpus}">{corpus}</span>{/if}</td>
								<td><span class="heb-sm">{t.heb}</span></td>
								<td class="result-cell">
									{#if auto.length}
										<span class="ac-row">
											{#each auto as r, ri ('result-ii-' + r.pass + '-' + ri)}
												<a
													href={link('/folio/' + folioSlug(r.message.replace(/.*in (f\d+[rv]\d*|fRos).*/, '$1')))}
													class="ac-badge"
													class:ac-pass={r.pass === true}
													class:ac-fail={r.pass === false}
													class:ac-pending={r.pass === null}
													title={r.message}>{r.pass === true ? '✓' : r.pass === false ? '✗' : '…'} {r.message}</a>
											{/each}
										</span>
									{:else}
										{t.result ?? ''}
									{/if}
								</td>
								<td class="note-cell">{t.context}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</TabPanel>
	</div>
</Section>

<style>
	.headline-stats {
		display: flex;
		gap: 1rem;
		margin: 1.2rem 0;
		flex-wrap: wrap;
	}

	:global(.stat-card.hs-card) {
		flex: 1;
	}

	.stat-bars {
		display: flex;
		flex-direction: column;
		gap: .5rem;
		margin: 1.2rem 0;
	}

	.stat-row {
		display: flex;
		align-items: center;
		gap: .8rem;
		font-size: var(--text-xs);

		& .stat-label {
			min-width: 340px;
			color: var(--ink-l);

			@media (max-width: 768px) {
				min-width: 160px;
			}
		}

		& .stat-bar-wrap {
			flex: 1;
			background: var(--parch-dk);
			height: 8px;
			overflow: hidden;
		}

		& .stat-bar {
			height: 100%;
			transition: width var(--t-slower) ease;
		}

		& .stat-num {
			color: var(--ink-f);
			min-width: 4.5rem;
			text-align: right;
			font-family: var(--font-mono);
			font-size: var(--text-sm);
		}
	}

	:global(.no-fp) {
		margin-top: 1rem;
	}

	.type-badge {
		display: inline-block;
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		padding: .1rem .5rem;
		margin-left: .5rem;
		vertical-align: middle;

		&.type-i  { background: color-mix(in srgb, var(--gold) 15%, transparent); color: color-mix(in srgb, var(--gold) 80%, var(--ink)); }
		&.type-ii { background: color-mix(in srgb, var(--green) 15%, transparent); color: color-mix(in srgb, var(--green) 80%, var(--ink)); }
	}

	.type-note {
		font-size: var(--text-xs);
		color: var(--ink-f);
		margin-bottom: .8rem;
	}

	.tested-wrap {
		margin-bottom: 2rem;
		max-height: 40rem;
		overflow-y: auto;

		& thead {
			position: sticky;
			top: 0;
		}

		& td:first-child {
			max-width: 360px;
			white-space: wrap;
		}
	}

	.result-cell {
		color: var(--green);
		font-size: var(--text-xs);
	}

	.not-found td {
		opacity: .6;
	}

	.ac-row {
		display: flex;
		flex-wrap: wrap;
		gap: .15rem .3rem;
		margin-top: .25rem;
	}

	.ac-badge {
		text-decoration: none;
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		padding: 0 5px;
		line-height: 1.65;
		border: 1px solid transparent;
		white-space: nowrap;

		&.ac-pass {
			background: color-mix(in srgb, var(--green) 12%, var(--parch));
			border-color: color-mix(in srgb, var(--green) 40%, transparent);
			color: color-mix(in srgb, var(--green) 80%, var(--ink));
		}

		&.ac-fail {
			background: color-mix(in srgb, var(--red) 10%, var(--parch));
			border-color: color-mix(in srgb, var(--red) 35%, transparent);
			color: color-mix(in srgb, var(--red) 75%, var(--ink));
		}

		&.ac-pending {
			background: color-mix(in srgb, var(--border) 20%, var(--parch));
			border-color: var(--border);
			color: var(--ink-f);
			opacity: .7;
		}
	}

	.snapshot-badge {
		display: inline-block;
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		font-weight: 600;
		padding: .05em .35em;
		margin-left: .4em;
		vertical-align: middle;
		background: color-mix(in srgb, var(--gold) 14%, transparent);
		color: color-mix(in srgb, var(--gold) 80%, var(--ink));
		border: 1px solid color-mix(in srgb, var(--gold) 35%, transparent);
	}

	.corpus-badge {
		display: inline-block;
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		font-weight: 700;
		padding: .05em .35em;
		border: 1px solid;
		line-height: 1.6;
		margin-left: .4em;
		vertical-align: middle;

		&.corpus-A {
			color: var(--blue);
			background: color-mix(in srgb, var(--blue) 10%, var(--parch));
			border-color: color-mix(in srgb, var(--blue) 30%, transparent);
		}

		&.corpus-B {
			color: var(--green);
			background: color-mix(in srgb, var(--green) 10%, var(--parch));
			border-color: color-mix(in srgb, var(--green) 30%, transparent);
		}

		&.corpus-AB {
			color: var(--gold);
			background: color-mix(in srgb, var(--gold) 12%, var(--parch));
			border-color: color-mix(in srgb, var(--gold) 35%, transparent);
		}
	}
</style>

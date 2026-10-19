<script>
	import { tick, untrack } from 'svelte';
	import { toStars } from '$lib';
	import { getLocale, link, tt } from '$lib/i18n/locale.svelte.js';
	import { folioSlug } from '$lib/eva-utils.js';
	import Section from '$lib/components/Section.svelte';
	import { brAfterSemicolon } from '$lib/components/RuleDetail.svelte';
	import { lexiconContent } from './lexicon.content.js';
	import { lexiconFilter as F } from './lexicon-filter.svelte.js';
	import {
		queryLexicon, splitEvidence, RECORD_BY_EVA, RULE_BY_ID, TOTALS, LAYERS, RULE_IDS,
		PREFIX_CHIPS, SUFFIX_CHIPS, CORPUS_TYPES, STAR_LEVELS, FLAGS,
	} from './lexicon-browser.utils.js';

	/** @typedef {import('./lexicon-browser.utils.js').BrowserRecord} BrowserRecord */
	/** @typedef {import('./lexicon-browser.utils.js').SortCol} SortCol */

	/**
	 * `toolbar` is bound by the page to receive the search toolbar snippet, so
	 * it can render inside the page's ToolShell bar while still driving this
	 * section's state.
	 * @type {{ onInsert: (eva: string) => void, toolbar?: import('svelte').Snippet }}
	 */
	// eslint-disable-next-line no-useless-assignment -- the bound value is read by the parent
	let { onInsert, toolbar = $bindable() } = $props();
	// eslint-disable-next-line no-useless-assignment -- hands the snippet up to the page
	toolbar = searchToolbar;

	const C = $derived(lexiconContent(getLocale()));

	const result = $derived(queryLexicon({
		query: F.query,
		kind: F.kind,
		status: F.status,
		stars: F.stars,
		corpus: F.corpus,
		layer: F.layer,
		prefix: F.prefix,
		suffix: F.suffix,
		rules: F.rules,
		flags: F.flags,
	}, F.sort));
	const rows = $derived(result.rows);
	const counts = $derived(result.counts);
	const activeFilters = $derived(F.activeCount());

	const selected = $derived(F.selected ? RECORD_BY_EVA.get(F.selected) ?? null : null);
	const selectedIndex = $derived(selected ? rows.indexOf(selected) : -1);
	const evidence = $derived(selected ? splitEvidence(selected.entry.evidence) : []);
	/** Row that takes Tab focus (roving tabindex): the selection, else the first result. */
	const focusEva = $derived(selectedIndex >= 0 ? F.selected : rows[0]?.eva ?? '');

	let facetsOpen = $state(false);
	let inserted = $state(false);
	/** @type {HTMLInputElement | null} */
	let searchEl = $state(null);
	/** @type {HTMLElement | null} */
	let paneEl = $state(null);

	const KINDS = /** @type {const} */ (['stem', 'derived']);
	const STATUSES = /** @type {const} */ (['confirmed', 'candidate']);
	const TOTAL_KEYS = /** @type {const} */ (['all', 'stems', 'derived', 'confirmed', 'candidates', 'fiveStars', 'anchors']);

	/** @type {{ key: SortCol, label: () => string, desc?: boolean }[]} */
	const SORT_COLS = [
		{ key: 'eva', label: () => C.columns.eva },
		{ key: 'de', label: () => C.columns.de },
		{ key: 'stars', label: () => C.columns.stars, desc: true },
		{ key: 'folios', label: () => C.columns.folios, desc: true },
	];

	/** Cycles a column: first direction → reversed → back to the default (relevance / EVA) order. */
	function toggleSort(/** @type {(typeof SORT_COLS)[number]} */ col) {
		const first = col.desc ? -1 : 1;
		const { col: cur, dir } = F.sort;
		if (cur !== col.key) F.sort = { col: col.key, dir: first };
		else if (dir === first) F.sort = { col: col.key, dir: /** @type {1 | -1} */ (-first) };
		else F.sort = { col: '', dir: 1 };
	}

	/** @param {string} eva */
	const rowId = (eva) => `lx-row-${eva}`;

	/** @param {string} eva */
	function select(eva) {
		F.selected = F.selected === eva ? '' : eva;
		inserted = false;
	}

	/**
	 * Moves the selection through the visible results.
	 * @param {-1 | 1} dir
	 * @param {boolean} focusRow move keyboard focus along (list navigation) or keep it (search box)
	 */
	function step(dir, focusRow) {
		if (!rows.length) return;
		const next = selectedIndex < 0
			? (dir > 0 ? 0 : rows.length - 1)
			: Math.min(Math.max(selectedIndex + dir, 0), rows.length - 1);
		show(rows[next].eva, focusRow);
	}

	/**
	 * Selects an entry and scrolls its row into view (if the filters show it).
	 * @param {string} eva
	 * @param {boolean} [focusRow]
	 */
	async function show(eva, focusRow = false) {
		F.selected = eva;
		inserted = false;
		await tick();
		const el = document.getElementById(rowId(eva));
		el?.scrollIntoView({ block: 'nearest' });
		if (focusRow) el?.focus({ preventScroll: true });
	}

	/** @param {KeyboardEvent} e @param {boolean} focusRow */
	function onArrowKeys(e, focusRow) {
		if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
		e.preventDefault();
		step(e.key === 'ArrowDown' ? 1 : -1, focusRow);
	}

	const INSERTED_FEEDBACK_MS = 2000;
	/** @type {ReturnType<typeof setTimeout> | undefined} */
	let insertedTimer;

	/** Inserts the selected word; the "inserted" confirmation fades back after a moment, restarting on every insert. */
	function insertSelected() {
		if (!selected) return;
		onInsert(selected.eva);
		inserted = true;
		clearTimeout(insertedTimer);
		insertedTimer = setTimeout(() => { inserted = false; }, INSERTED_FEEDBACK_MS);
	}

	$effect(() => () => clearTimeout(insertedTimer));

	/**
	 * Single-select facet: clicking the active value clears it.
	 * @param {'kind' | 'status' | 'corpus' | 'layer' | 'prefix' | 'suffix'} key
	 * @param {string} value
	 */
	function toggleOne(key, value) {
		/** @type {any} */ (F)[key] = F[key] === value ? '' : value;
	}

	/**
	 * Multi-select facet.
	 * @template T
	 * @param {Set<T>} set
	 * @param {T} value
	 */
	function toggleMany(set, value) {
		if (set.has(value)) set.delete(value);
		else set.add(value);
	}

	/**
	 * Count shown next to a facet value; values that would empty the list are disabled.
	 * @param {import('./lexicon-browser.utils.js').FacetGroup} group
	 * @param {string | number} value
	 */
	const countOf = (group, value) => counts[group].get(value) ?? 0;

	// "/" focuses the search, Esc closes the selection — unless the user is typing.
	$effect(() => {
		/** @param {KeyboardEvent} e */
		const onKey = (e) => {
			const t = /** @type {HTMLElement | null} */ (e.target);
			const typing = !!t && (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName));
			if (typing || e.altKey || e.ctrlKey || e.metaKey) return;
			if (e.key === '/') {
				e.preventDefault();
				searchEl?.focus();
				searchEl?.select();
			} else if (e.key === 'Escape' && F.selected) {
				F.selected = '';
			}
		};
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
	});

	// A new selection starts at the top of the pane.
	$effect(() => {
		void F.selected;
		if (paneEl) paneEl.scrollTop = 0;
	});

	// On mount, bring a selection restored from an earlier visit back into view.
	$effect(() => {
		const eva = untrack(() => F.selected);
		if (eva) document.getElementById(rowId(eva))?.scrollIntoView({ block: 'center' });
	});
</script>

<!-- Search toolbar: rendered by the page inside its ToolShell bar (see `toolbar` prop). -->
{#snippet searchToolbar()}
	<div class="lx-toolbar">
		<input
			bind:this={searchEl}
			class="lx-search"
			type="search"
			placeholder={C.toolbar.search}
			aria-label={C.toolbar.searchLabel}
			aria-controls="lx-results"
			bind:value={F.query}
			onkeydown={(e) => onArrowKeys(e, false)}
		>
		<span class="lx-count" aria-live="polite">{C.toolbar.count(rows.length, TOTALS.all)}</span>
		{#if activeFilters}
			<button class="lx-action" onclick={F.clearAll}>{C.toolbar.clear}</button>
		{/if}
		<button
			class="lx-action lx-facets-toggle"
			aria-expanded={facetsOpen}
			aria-controls="lx-facets"
			onclick={() => { facetsOpen = !facetsOpen; }}
		>{C.toolbar.filters}{#if activeFilters} ({activeFilters}){/if}</button>
	</div>
{/snippet}

{#snippet option(/** @type {boolean} */ active, /** @type {number} */ n, /** @type {() => void} */ onclick, /** @type {import('svelte').Snippet} */ label)}
	<button class="lx-opt" aria-pressed={active} disabled={!active && n === 0} {onclick}>
		<span class="lx-opt-label">{@render label()}</span>
		<span class="lx-opt-count">{n}</span>
	</button>
{/snippet}

<Section id="lexicon-browser" full paddingTop="0" paddingBottom="0">
	<div class="lx-lab" class:lx-lab--selected={!!selected}>

		<!-- ── Facets ───────────────────────────────────── -->
		<aside id="lx-facets" class="lx-facets" class:lx-facets--open={facetsOpen} aria-label={C.facets.label}>
			<div class="lx-facet">
				<h2 class="lx-facet-title">{C.facets.kind}</h2>
				{#each KINDS as k (k)}
					{#snippet label()}<span class="lx-swatch lx-swatch--{k}"></span>{C.facets.kinds[k]}{/snippet}
					{@render option(F.kind === k, countOf('kind', k), () => toggleOne('kind', k), label)}
				{/each}
			</div>

			<div class="lx-facet">
				<h2 class="lx-facet-title">{C.facets.status}</h2>
				{#each STATUSES as s (s)}
					{#snippet label()}<span class="lx-swatch lx-swatch--{s}"></span>{C.facets.statuses[s]}{/snippet}
					{@render option(F.status === s, countOf('status', s), () => toggleOne('status', s), label)}
				{/each}
			</div>

			<div class="lx-facet">
				<h2 class="lx-facet-title">{C.facets.stars}</h2>
				{#each STAR_LEVELS as s (s)}
					{#snippet label()}<span class="lx-opt-stars">{toStars(s)}</span>{/snippet}
					{@render option(F.stars.has(s), countOf('stars', s), () => toggleMany(F.stars, s), label)}
				{/each}
			</div>

			<div class="lx-facet">
				<h2 class="lx-facet-title">{C.facets.corpus}</h2>
				<div class="lx-pills">
					{#each CORPUS_TYPES as ct (ct)}
						{@const n = countOf('corpus', ct)}
						<button class="lx-pill lx-pill--{ct}" aria-pressed={F.corpus === ct} disabled={F.corpus !== ct && n === 0} onclick={() => toggleOne('corpus', ct)}>
							{ct}<span class="lx-pill-count">{n}</span>
						</button>
					{/each}
				</div>
			</div>

			<div class="lx-facet">
				<h2 class="lx-facet-title">{C.facets.prefix}</h2>
				<div class="lx-pills">
					{#each PREFIX_CHIPS as p (p.eva)}
						{@const n = countOf('prefix', p.eva)}
						<button class="lx-pill" aria-pressed={F.prefix === p.eva} disabled={F.prefix !== p.eva && n === 0} title={p.fn} onclick={() => toggleOne('prefix', p.eva)}>
							{p.eva}<span class="lx-pill-count">{n}</span>
						</button>
					{/each}
				</div>
			</div>

			<div class="lx-facet">
				<h2 class="lx-facet-title">{C.facets.suffix}</h2>
				<div class="lx-pills">
					{#each SUFFIX_CHIPS as s (s.eva)}
						{@const n = countOf('suffix', s.eva)}
						<button class="lx-pill" aria-pressed={F.suffix === s.eva} disabled={F.suffix !== s.eva && n === 0} title={s.fn} onclick={() => toggleOne('suffix', s.eva)}>
							{s.eva}<span class="lx-pill-count">{n}</span>
						</button>
					{/each}
				</div>
			</div>

			<div class="lx-facet">
				<h2 class="lx-facet-title">{C.facets.rules}</h2>
				<div class="lx-pills">
					{#each RULE_IDS as id (id)}
						{@const n = countOf('rules', id)}
						<button class="lx-pill" aria-pressed={F.rules.has(id)} disabled={!F.rules.has(id) && n === 0} onclick={() => toggleMany(F.rules, id)}>
							{id}<span class="lx-pill-count">{n}</span>
						</button>
					{/each}
				</div>
			</div>

			<div class="lx-facet">
				<h2 class="lx-facet-title">{C.facets.flags}</h2>
				{#each FLAGS as flag (flag)}
					{#snippet label()}{C.facets.flagNames[flag]}{/snippet}
					{@render option(F.flags.has(flag), countOf('flags', flag), () => toggleMany(F.flags, flag), label)}
				{/each}
			</div>

			<div class="lx-facet">
				<h2 class="lx-facet-title">{C.facets.layer}</h2>
				{#each LAYERS as l (l)}
					{#snippet label()}{l}{/snippet}
					{@render option(F.layer === l, countOf('layer', l), () => toggleOne('layer', l), label)}
				{/each}
			</div>
		</aside>

		<!-- ── Result list ──────────────────────────────── -->
		<div class="lx-results">
			<div class="lx-head" role="group" aria-label={C.views.entries}>
				<span></span>
				{#each SORT_COLS as col (col.key)}
					{@const active = F.sort.col === col.key}
					<button class="lx-sort lx-sort--{col.key}" aria-pressed={active} title={C.sortBy(col.label())} onclick={() => toggleSort(col)}>
						{col.label()}{#if active}<span aria-hidden="true">{F.sort.dir === 1 ? ' ▲' : ' ▼'}</span>{/if}
					</button>
					{#if col.key === 'eva'}<span class="lx-head-heb">{C.columns.heb}</span>{/if}
					{#if col.key === 'stars'}<span class="lx-head-corpus">{C.columns.corpus}</span>{/if}
				{/each}
			</div>

			{#if rows.length}
				<!-- Arrow keys move the roving focus between the row buttons. -->
				<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
				<ol id="lx-results" class="lx-list" onkeydown={(e) => onArrowKeys(e, true)}>
					{#each rows as r (r.eva)}
						<li class="lx-item">
							<button
								id={rowId(r.eva)}
								class="lx-row lx-row--{r.kind} lx-row--{r.status}"
								aria-pressed={F.selected === r.eva}
								tabindex={r.eva === focusEva ? 0 : -1}
								onclick={() => select(r.eva)}
							>
								<span class="lx-row-kind" aria-hidden="true"></span>
								<span class="lx-row-eva">{r.eva}</span>
								<span class="lx-row-heb" dir="rtl" lang="he">{r.entry.heb ?? ''}</span>
								<span class="lx-row-de">{r.entry.de ?? '—'}{#if r.entry.uncertain}<span class="lx-row-uncertain" title={C.uncertainTitle}>?</span>{/if}</span>
								<span class="lx-row-stars" class:lx-row-stars--5={r.stars >= 5}>{toStars(r.stars)}</span>
								<span class="lx-row-corpus lx-row-corpus--{r.corpus}">{r.corpus}</span>
								<span class="lx-row-folios">{r.folios || ''}</span>
							</button>
						</li>
					{/each}
				</ol>
			{:else}
				<div class="lx-empty">
					<span>{C.noResults}</span>
					{#if activeFilters}<button class="lx-action" onclick={F.clearAll}>{C.toolbar.clear}</button>{/if}
				</div>
			{/if}
		</div>

		<!-- ── Detail pane ──────────────────────────────── -->
		<aside class="lx-pane" bind:this={paneEl}>
			{#if selected}
				{@const e = selected.entry}
				{@const related = e.relatedTo ? RECORD_BY_EVA.get(e.relatedTo.eva) : null}
				<div class="lx-pane-head">
					<span class="lx-pane-pos">
						{#if selectedIndex >= 0}{selectedIndex + 1} / {rows.length}{:else}{C.pane.filteredOut}{/if}
					</span>
					<span class="lx-pane-nav">
						<button aria-label={C.pane.prev} title={C.pane.prev} disabled={selectedIndex <= 0} onclick={() => step(-1, false)}>‹</button>
						<button aria-label={C.pane.next} title={C.pane.next} disabled={selectedIndex < 0 || selectedIndex >= rows.length - 1} onclick={() => step(1, false)}>›</button>
						<button aria-label={C.pane.close} title={C.pane.close} onclick={() => { F.selected = ''; }}>×</button>
					</span>
				</div>

				<header class="lx-entry">
					<div class="lx-entry-tags">
						{#if selected.corpus}<span class="lx-tag lx-tag--{selected.corpus}">{selected.corpus}</span>{/if}
						<span class="lx-tag">{C.pane.kind[selected.kind]}</span>
						{#if selected.status === 'candidate'}<span class="lx-tag lx-tag--candidate">{C.facets.statuses.candidate}</span>{/if}
						<span class="lx-entry-stars" class:lx-entry-stars--5={selected.stars >= 5} title="{selected.stars}/5">{toStars(selected.stars)}</span>
					</div>
					<h2 class="lx-entry-eva">{selected.eva}</h2>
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

				<div class="lx-pane-actions">
					<button class="lx-insert" onclick={insertSelected}>{inserted ? C.pane.inserted : C.pane.insert}</button>
					<a class="lx-open" href={link('/lexicon/' + encodeURIComponent(selected.eva))}>{tt('lexDetail.full')}</a>
				</div>

				{#if selected.rules.length}
					<div class="lx-block">
						<h3 class="lx-block-title">{C.pane.rules}<span class="lx-block-count">{selected.rules.length}</span></h3>
						{#key selected.eva}
							{#each selected.rules as id (id)}
								{@const rule = RULE_BY_ID.get(id)}
								{#if rule}
									<details class="lx-rule">
										<summary>
											<span class="lx-rule-id">{id}</span>
											<span class="lx-rule-focus">{@html rule.focus}</span>
										</summary>
										<div class="lx-rule-body">
											<div class="lx-rule-syntax">{@html brAfterSemicolon(rule.syntax)}</div>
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

				{#if e.relatedTo || selected.layer || selected.flags.length || selected.aliases.length}
					<dl class="lx-facts">
						{#if e.relatedTo}
							<dt>{C.pane.related}</dt>
							<dd>
								{e.relatedTo.type}:
								{#if related}
									<button class="lx-link-eva" onclick={() => show(e.relatedTo.eva)}>{e.relatedTo.eva}</button>
								{:else}
									<a class="lx-link-eva" href={link('/lexicon/' + encodeURIComponent(e.relatedTo.eva))}>{e.relatedTo.eva}</a>
								{/if}
							</dd>
						{/if}
						{#if selected.layer}
							<dt>{C.pane.layer}</dt>
							<dd>{selected.layer}</dd>
						{/if}
						{#if selected.flags.length}
							<dt>{C.pane.flags}</dt>
							<dd>{selected.flags.map((f) => C.facets.flagNames[f]).join(' · ')}</dd>
						{/if}
						{#if selected.aliases.length}
							<dt>{C.pane.aliases}</dt>
							<dd class="lx-mono">{selected.aliases.join(', ')}</dd>
						{/if}
					</dl>
				{/if}

				{#if evidence.length}
					<div class="lx-block">
						<h3 class="lx-block-title">{C.pane.evidence}<span class="lx-block-count">{C.pane.folios(selected.folios)}</span></h3>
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
			{:else}
				<h2 class="lx-pane-title">{C.pane.overview}</h2>
				<dl class="lx-totals">
					{#each TOTAL_KEYS as k (k)}
						<div class="lx-total">
							<dt>{C.pane.totals[k]}</dt>
							<dd>{TOTALS[k]}</dd>
						</div>
					{/each}
				</dl>
				<p class="lx-pane-hint">{C.pane.hint}</p>
				<ul class="lx-keys">
					{#each C.pane.keys as [key, what] (key)}
						<li><kbd>{key}</kbd>{what}</li>
					{/each}
				</ul>
			{/if}
		</aside>
	</div>
</Section>

<style>
	/* ── Lab layout ───────────────────────────────────── */

	.lx-lab {
		--lx-sticky-top: calc(var(--nav-h) + var(--tool-bar-h, 0px));
		--lx-cols: .25rem minmax(6rem, 10rem) minmax(4.5rem, 8rem) minmax(0, 1fr) 4.6rem 2.6rem 3rem;

		display: grid;
		grid-template-columns: var(--sidebar-w) minmax(0, 1fr) var(--context-panel-w);
		align-items: start;
		gap: 1.5rem;
		padding: 1.25rem 2.5rem 2rem;
		background: var(--dark-bg);
		color: var(--dark-text);

		@media (max-width: 1400px) { grid-template-columns: 13rem minmax(0, 1fr) 20rem; gap: 1.1rem; }
		@media (max-width: 1200px) { padding-inline: 1.8rem; }

		@media (max-width: 1000px) {
			grid-template-columns: minmax(0, 1fr) 20rem;
		}

		@media (max-width: 760px) {
			grid-template-columns: minmax(0, 1fr);
			padding: 1rem;
		}
	}

	.lx-facets,
	.lx-pane {
		position: sticky;
		top: calc(var(--lx-sticky-top) + 1rem);
		max-height: calc(100dvh - var(--lx-sticky-top) - 2rem);
		overflow-y: auto;
		overscroll-behavior: contain;
		scrollbar-width: thin;
	}

	/* ── Toolbar (rendered inside the page's tool bar) ── */

	.lx-toolbar {
		flex: 1;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: .5rem .75rem;
		min-width: 0;
	}

	.lx-search {
		flex: 1 1 16rem;
		min-width: 9rem;
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		padding: 4px 10px;
		background: var(--dark-bg);
		border: 1px solid var(--dark-border);
		border-radius: var(--radius-sm);
		color: var(--dark-text);

		&::placeholder { color: var(--dark-text-mid); }
		&:focus { outline: none; border-color: color-mix(in srgb, var(--gold) 55%, transparent); }
	}

	.lx-count {
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		color: var(--dark-text-dim);
		white-space: nowrap;
	}

	.lx-action {
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		padding: 2px 8px;
		border: 1px solid var(--dark-border);
		border-radius: var(--radius-sm);
		background: transparent;
		color: var(--dark-text-mid);
		cursor: pointer;
		white-space: nowrap;
		transition: color var(--t-fast), border-color var(--t-fast);

		&:hover { color: var(--dark-text); border-color: color-mix(in srgb, var(--dark-text) 30%, transparent); }
	}

	.lx-facets-toggle {
		display: none;

		@media (max-width: 1000px) { display: inline-block; }
	}

	/* ── Facets ───────────────────────────────────────── */

	.lx-facets {
		display: flex;
		flex-direction: column;
		gap: 1.1rem;
		padding-right: .25rem;

		@media (max-width: 1000px) {
			display: none;
			position: static;
			max-height: none;
			grid-column: 1 / -1;
			padding: .9rem 1rem;
			border: 1px solid var(--dark-border);
			border-radius: var(--radius-md);
			background: var(--dark-surface);

			&.lx-facets--open {
				display: grid;
				grid-template-columns: repeat(auto-fill, minmax(12rem, 1fr));
				gap: 1rem 1.5rem;
			}
		}
	}

	.lx-facet {
		display: flex;
		flex-direction: column;
		gap: 1px;
		min-width: 0;
	}

	.lx-facet-title {
		margin: 0 0 .3rem;
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		font-weight: 400;
		letter-spacing: .08em;
		color: var(--dark-text-mid);
	}

	.lx-opt {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: .5rem;
		padding: 2px 6px;
		border: none;
		border-radius: var(--radius-sm);
		background: transparent;
		color: var(--dark-text-dim);
		font-family: var(--font-serif);
		font-size: var(--text-sm);
		line-height: 1.35;
		text-align: left;
		cursor: pointer;
		transition: background var(--t-fast), color var(--t-fast);

		&:hover:not(:disabled) { color: var(--dark-text); background: color-mix(in srgb, var(--dark-text) 6%, transparent); }
		&:focus-visible { outline: 2px solid var(--gold); outline-offset: -2px; }
		&:disabled { opacity: .35; cursor: default; }

		&[aria-pressed='true'] {
			color: var(--dark-text);
			background: color-mix(in srgb, var(--gold) 22%, var(--dark-surface));
		}

		& .lx-opt-label {
			display: inline-flex;
			align-items: center;
			gap: .4rem;
			min-width: 0;
		}

		& .lx-opt-count {
			font-family: var(--font-mono);
			font-size: var(--text-2xs);
			color: var(--dark-text-mid);
		}

		& .lx-opt-stars {
			letter-spacing: .05em;
			color: color-mix(in srgb, var(--gold) 80%, var(--dark-text));
		}
	}

	.lx-swatch {
		flex-shrink: 0;
		width: 9px;
		height: 9px;
		border-radius: var(--radius-full);
		border: 1px solid var(--dark-border);

		&.lx-swatch--stem      { background: var(--gold); border-color: var(--gold); }
		&.lx-swatch--derived   { background: color-mix(in srgb, var(--dark-text) 18%, transparent); }
		&.lx-swatch--confirmed { background: var(--dark-text); border-color: var(--dark-text); }
		&.lx-swatch--candidate { border-style: dashed; border-color: var(--dark-text-dim); }
	}

	.lx-pills {
		display: flex;
		flex-wrap: wrap;
		gap: .25rem;
	}

	.lx-pill {
		display: inline-flex;
		align-items: baseline;
		gap: .3rem;
		padding: 1px 7px;
		border: 1px solid var(--dark-border);
		border-radius: var(--radius-full);
		background: transparent;
		color: var(--dark-text-dim);
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		cursor: pointer;
		transition: background var(--t-fast), color var(--t-fast), border-color var(--t-fast);

		&:hover:not(:disabled) { color: var(--dark-text); border-color: color-mix(in srgb, var(--dark-text) 30%, transparent); }
		&:focus-visible { outline: 2px solid var(--gold); outline-offset: 1px; }
		&:disabled { opacity: .35; cursor: default; }

		&[aria-pressed='true'] {
			color: var(--dark-text);
			border-color: color-mix(in srgb, var(--gold) 65%, transparent);
			background: color-mix(in srgb, var(--gold) 26%, var(--dark-surface));
		}

		&.lx-pill--A  { border-color: color-mix(in srgb, var(--blue) 70%, var(--dark-text-mid)); }
		&.lx-pill--B  { border-color: color-mix(in srgb, var(--green) 70%, var(--dark-text-mid)); }
		&.lx-pill--AB { border-color: color-mix(in srgb, var(--gold) 70%, var(--dark-border)); }

		& .lx-pill-count { color: var(--dark-text-mid); }
	}

	/* ── Result list ──────────────────────────────────── */

	.lx-results {
		min-width: 0;
		container-type: inline-size;
		border: 1px solid var(--dark-border);
		border-radius: var(--radius-md);
		background: var(--dark-surface);
	}

	.lx-head,
	.lx-row {
		display: grid;
		grid-template-columns: var(--lx-cols);
		align-items: baseline;
		gap: .75rem;
		padding: 0 .75rem 0 0;

		@container (max-width: 560px) {
			grid-template-columns: .25rem minmax(5rem, 1fr) minmax(0, 1.4fr) 4.6rem;

			& > :nth-child(3),
			& > :nth-child(6),
			& > :nth-child(7) { display: none; }
		}
	}

	.lx-head {
		position: sticky;
		top: var(--lx-sticky-top);
		z-index: var(--z-base);
		padding-block: .4rem;
		border-bottom: 1px solid var(--dark-border);
		border-radius: var(--radius-md) var(--radius-md) 0 0;
		background: var(--dark-surface);
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .06em;
		color: var(--dark-text-mid);

		& .lx-head-heb { text-align: right; }
		& .lx-head-corpus { text-align: center; }
	}

	.lx-sort {
		padding: 0;
		border: none;
		background: transparent;
		color: inherit;
		font: inherit;
		letter-spacing: inherit;
		text-align: left;
		white-space: nowrap;
		cursor: pointer;
		transition: color var(--t-fast);

		&:hover,
		&[aria-pressed='true'] { color: var(--dark-text); }
		&:focus-visible { outline: 2px solid var(--gold); outline-offset: 2px; }

		&.lx-sort--folios { text-align: right; }
	}

	.lx-list {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	/* Off-screen rows skip layout and paint entirely — the whole lexicon stays in the DOM without the cost. */
	.lx-item {
		content-visibility: auto;
		contain-intrinsic-size: auto 2.1rem;

		& + .lx-item { border-top: 1px solid color-mix(in srgb, var(--dark-border) 55%, transparent); }
	}

	.lx-row {
		width: 100%;
		min-height: 2.1rem;
		padding-block: .3rem;
		border: none;
		background: transparent;
		color: var(--dark-text-dim);
		font: inherit;
		text-align: left;
		cursor: pointer;
		scroll-margin-block: calc(var(--lx-sticky-top) + 2.5rem) 1rem;
		transition: background var(--t-fast);

		&:hover { background: color-mix(in srgb, var(--dark-text) 5%, transparent); }
		&:focus-visible { outline: 2px solid var(--gold); outline-offset: -2px; }

		&[aria-pressed='true'] {
			background: color-mix(in srgb, var(--gold) 18%, var(--dark-surface));

			& .lx-row-kind { background: var(--dark-text); }
		}

		& .lx-row-kind { align-self: stretch; margin-block: -.3rem; }
		&.lx-row--stem .lx-row-kind { background: var(--gold); }

		& .lx-row-eva {
			font-family: var(--font-mono);
			font-size: var(--text-mono);
			font-weight: 600;
			color: color-mix(in srgb, var(--gold) 55%, var(--dark-text));
			overflow-wrap: anywhere;
		}

		&.lx-row--candidate .lx-row-eva {
			font-weight: 400;
			color: var(--dark-text-dim);
		}

		& .lx-row-heb {
			font-family: var(--font-hebrew);
			font-size: var(--text-sm);
			color: var(--dark-text);
			text-align: right;
			white-space: nowrap;
			overflow: hidden;
			text-overflow: ellipsis;
		}

		& .lx-row-de {
			font-family: var(--font-serif);
			font-size: var(--text-sm);
			line-height: 1.35;
			color: var(--dark-text);
			min-width: 0;
		}

		& .lx-row-uncertain {
			margin-left: .2em;
			font-family: var(--font-mono);
			color: var(--dark-text-mid);
		}

		& .lx-row-stars {
			font-size: var(--text-2xs);
			letter-spacing: .05em;
			color: color-mix(in srgb, var(--gold) 70%, var(--dark-text-mid));
			white-space: nowrap;

			&.lx-row-stars--5 { color: color-mix(in srgb, var(--gold) 80%, var(--dark-text)); }
		}

		& .lx-row-corpus {
			font-family: var(--font-mono);
			font-size: var(--text-2xs);
			text-align: center;

			&.lx-row-corpus--A  { color: color-mix(in srgb, var(--blue) 45%, var(--dark-text)); }
			&.lx-row-corpus--B  { color: color-mix(in srgb, var(--green) 45%, var(--dark-text)); }
			&.lx-row-corpus--AB { color: color-mix(in srgb, var(--gold) 70%, var(--dark-text)); }
		}

		& .lx-row-folios {
			font-family: var(--font-mono);
			font-size: var(--text-2xs);
			color: var(--dark-text-mid);
			text-align: right;
		}
	}

	.lx-empty {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: .6rem;
		padding: 2rem 1rem;
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		color: var(--dark-text-mid);
	}

	/* ── Detail pane ──────────────────────────────────── */

	.lx-pane {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		padding: 0 .4rem .4rem 0;
		background: var(--dark-bg);

		@media (max-width: 760px) {
			display: none;
			position: fixed;
			inset: auto 0 0 0;
			top: auto;
			z-index: var(--z-overlay);
			max-height: 75dvh;
			padding: 0 1rem 1rem;
			border-top: 1px solid var(--dark-border);
			background: var(--dark-surface);
			box-shadow: var(--shadow-xl);
		}
	}

	@media (max-width: 760px) {
		.lx-lab--selected .lx-pane { display: flex; }
	}

	/* Stays put while a long entry (rules, evidence) scrolls underneath. */
	.lx-pane-head {
		position: sticky;
		top: 0;
		z-index: var(--z-base);
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: .5rem;
		padding-block: .1rem .5rem;
		border-bottom: 1px solid var(--dark-border);
		background: inherit;

		@media (max-width: 760px) { padding-top: .75rem; }
	}

	.lx-pane-pos {
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		color: var(--dark-text-mid);
	}

	.lx-pane-nav {
		display: inline-flex;
		gap: 2px;

		& button {
			display: grid;
			place-content: center;
			width: 1.6rem;
			height: 1.6rem;
			padding: 0;
			border: 1px solid var(--dark-border);
			border-radius: var(--radius-sm);
			background: transparent;
			color: var(--dark-text-dim);
			font-size: var(--text-base);
			line-height: 1;
			cursor: pointer;
			transition: color var(--t-fast), border-color var(--t-fast);

			&:hover:not(:disabled),
			&:focus-visible {
				color: var(--dark-text);
				border-color: color-mix(in srgb, var(--gold) 55%, transparent);
			}

			&:disabled { opacity: .35; cursor: default; }
		}
	}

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

	.lx-pane-title {
		margin: 0;
		font-family: var(--font-smallcaps);
		font-size: var(--text-sm);
		font-weight: 400;
		letter-spacing: .08em;
		color: var(--dark-text-dim);
	}

	.lx-totals {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: .5rem;
		margin: 0;
	}

	.lx-total {
		display: flex;
		flex-direction: column-reverse;
		gap: .15rem;
		padding: .55rem .7rem;
		border: 1px solid var(--dark-border);
		border-radius: var(--radius-md);
		background: var(--dark-surface);

		&:first-child { grid-column: 1 / -1; }

		& dt {
			font-family: var(--font-mono);
			font-size: var(--text-2xs);
			color: var(--dark-text-dim);
		}

		& dd {
			margin: 0;
			font-family: var(--font-display);
			font-size: var(--text-xl);
			line-height: 1;
			color: color-mix(in srgb, var(--gold) 70%, var(--dark-text));
		}
	}

	.lx-pane-hint {
		margin: 0;
		font-size: var(--text-sm);
		font-style: italic;
		line-height: 1.5;
		color: var(--dark-text-dim);
	}

	.lx-keys {
		display: flex;
		flex-direction: column;
		gap: .3rem;
		margin: 0;
		padding: 0;
		list-style: none;
		font-size: var(--text-xs);
		color: var(--dark-text-mid);

		& kbd {
			display: inline-block;
			min-width: 2.4rem;
			margin-right: .6rem;
			padding: 0 .35rem;
			border: 1px solid var(--dark-border);
			border-radius: var(--radius-sm);
			font-family: var(--font-mono);
			font-size: var(--text-2xs);
			text-align: center;
			color: var(--dark-text-dim);
		}
	}

	@media print {
		.lx-lab { display: block; background: none; color: var(--ink); }
		.lx-facets, .lx-pane, .lx-head { display: none; }
		.lx-item { content-visibility: visible; }
	}
</style>

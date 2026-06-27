<script>
	import { STATS, STEM_WORDS, LEXICON_DERIVED } from '$lib';
	import { getLexiconRules, LEXICON_ALIASES } from './lexicon.data.js';
	import { GRAMMAR_PREFIXES, GRAMMAR_SUFFIXES } from '$lib/components/sections/grammar/grammar.data.js';
	import { LEXICON_CONTENT as C } from './lexicon.content.js';
	import { SvelteSet } from 'svelte/reactivity';
	import Button from '$lib/components/Button.svelte';
	import Chip from '$lib/components/Chip.svelte';
	import RuleButton from '$lib/components/RuleButton.svelte';
	import Eva from '$lib/components/Eva.svelte';
	import { toStars } from '$lib';
	import ChipsSection from '$lib/components/ChipsSection.svelte';
	import { contextPanel } from '$lib/context-panel.svelte.js';

	let { onInsert, filter = $bindable('') } = $props();

	const TABLES = [
		{
			id: 'stems',
			title: C.tables.stems,
			rows: STEM_WORDS.filter((/** @type {any} */ e) => !e.candidate),
			sortCols: [
				{ key: 'eva',             label: C.columns.eva },
				{ key: 'layer',           label: C.columns.layer },
				{ key: 'confidenceStars', label: C.columns.confidenceStars },
			],
		},
		{
			id: 'stems-candidates',
			title: C.tables.stemsCandidates,
			rows: STEM_WORDS.filter((/** @type {any} */ e) => e.candidate),
			sortCols: [
				{ key: 'eva',             label: C.columns.eva },
				{ key: 'layer',           label: C.columns.layer },
				{ key: 'confidenceStars', label: C.columns.confidenceStars },
			],
		},
		{
			id: 'derived',
			title: C.tables.derived,
			rows: LEXICON_DERIVED.filter((/** @type {any} */ e) => !e.candidate),
			sortCols: [
				{ key: 'eva',             label: C.columns.eva },
				{ key: 'confidenceStars', label: C.columns.confidenceStars },
			],
		},
		{
			id: 'derived-candidates',
			title: C.tables.derivedCandidates,
			rows: LEXICON_DERIVED.filter((/** @type {any} */ e) => e.candidate),
			sortCols: [
				{ key: 'eva',             label: C.columns.eva },
				{ key: 'confidenceStars', label: C.columns.confidenceStars },
			],
		},
	];

	/** @type {Record<string, { col: string, dir: 1|-1 }>} */
	let sortStates = $state(
		Object.fromEntries(TABLES.map((table) => [table.id, { col: '', dir: 1 }]))
	);

	/** @param {any} entry @param {string} key */
	function sortValue(entry, key) {
		switch (key) {
			case 'confidenceStars':
				return entry.confidenceStars ?? 0;
			case 'rules':
				return getLexiconRules(entry).join(', ');
			case 'isAnchor':
				return entry.isAnchor ? 1 : 0;
			default:
				return String(entry[key] ?? '');
		}
	}

	/** @param {string} tableId @param {string} col */
	function toggleSort(tableId, col) {
		const s = sortStates[tableId];
		if (s.col === col && s.dir === -1) {
			sortStates[tableId] = { col: '', dir: 1 };
		} else {
			sortStates[tableId] = {
				col,
				dir: s.col === col ? /** @type {1|-1} */ (-s.dir) : 1,
			};
		}
	}

	let searchText      = $state('');
	let filterLayer     = $state('');
	let filterSfxChip   = $state('');
	let filterRulesSet  = new SvelteSet(/** @type {string[]} */ ([]));
	let filterStarsSet  = new SvelteSet(/** @type {number[]} */ ([]));
	let filterCorpus    = $state(/** @type {'A' | 'B' | 'AB' | ''} */ (''));

	const LAYERS = [...new Set(STEM_WORDS.map((/** @type {any} */ e) => e.layer).filter(Boolean))].sort();

	const ALL_ENTRIES = /** @type {any[]} */ ([...STEM_WORDS, ...LEXICON_DERIVED]);
	const ALL_RULES = [...new Set(ALL_ENTRIES.flatMap((e) => getLexiconRules(e)))]
		.sort((a, b) => parseInt(a.replace(/\D/g, ''), 10) - parseInt(b.replace(/\D/g, ''), 10));

	/**
	 * @param {any} entry @param {string} chip @param {boolean} isDerived
	 */
	function matchesChip(entry, chip, isDerived) {
		if (!chip) return true;
		if (chip === 'op-/of-') {
			if (isDerived) return String(entry.morph ?? '').includes('o- + p-') || String(entry.morph ?? '').includes('o- + f-');
			return entry.eva.startsWith('op') || entry.eva.startsWith('of');
		}
		if (chip.startsWith('-')) return entry.eva.endsWith(chip.slice(1));
		if (isDerived) return String(entry.morph ?? '').startsWith(chip);
		return entry.eva.startsWith(chip.replace(/-$/, ''));
	}

	/**
	 * @param {any[]} rows @param {boolean} isStems
	 */
	function applyBaseFilters(rows, isStems) {
		const q = searchText.trim().toLowerCase();
		if (q) {
			rows = rows.filter((entry) => {
				const fields = isStems
					? [entry.eva, entry.heb, entry.de, entry.layer, entry.anchorFolio, entry.register, entry.textFunc, entry.note, entry.relatedTo?.eva]
					: [entry.eva, entry.morph, entry.heb, entry.de, entry.evidence, entry.register, entry.textFunc, entry.note, entry.relatedTo?.eva];
				return fields.some((f) => String(f ?? '').toLowerCase().includes(q));
			});
		}
		if (filterLayer && isStems)
			rows = rows.filter((entry) => entry.layer === filterLayer);
		return rows;
	}

	/** @param {{ id: string, rows: any[] }} table */
	function rowsFor(table) {
		const { col, dir } = sortStates[table.id];
		const isStems = table.id === 'stems' || table.id === 'stems-candidates';
		let rows = applyBaseFilters(table.rows, isStems);

		if (filter)        rows = rows.filter((entry) => matchesChip(entry, filter, !isStems));
		if (filterSfxChip) rows = rows.filter((entry) => matchesChip(entry, filterSfxChip, !isStems));
		if (filterRulesSet.size > 0) rows = rows.filter((entry) => getLexiconRules(entry).some((/** @type {string} */ r) => filterRulesSet.has(r)));
		if (filterStarsSet.size > 0) rows = rows.filter((entry) => filterStarsSet.has(entry.confidenceStars ?? 0));
		if (filterCorpus)  rows = rows.filter((entry) => entry.corpusType === filterCorpus);

		if (!col) return rows;
		return [...rows].sort((a, b) => {
			const av = sortValue(a, col);
			const bv = sortValue(b, col);
			return av < bv ? -dir : av > bv ? dir : 0;
		});
	}

	const available = $derived.by(() => {
		/** @type {Record<string, boolean>} */ const pfx   = {};
		/** @type {Record<string, boolean>} */ const sfx   = {};
		/** @type {Record<string, boolean>} */ const rules = {};
		/** @type {Record<number, boolean>} */ const confidenceStars = {};

		for (const table of TABLES) {
			const isStems = table.id === 'stems' || table.id === 'stems-candidates';
			const base = applyBaseFilters(table.rows, isStems);

			{
				let r = filterSfxChip ? base.filter(e => matchesChip(e, filterSfxChip, !isStems)) : base;
				if (filterRulesSet.size > 0) r = r.filter(e => getLexiconRules(e).some((/** @type {string} */ rule) => filterRulesSet.has(rule)));
				if (filterStarsSet.size > 0) r = r.filter(e => filterStarsSet.has(e.confidenceStars ?? 0));
				for (const p of GRAMMAR_PREFIXES)
					if (r.some(e => matchesChip(e, p.eva, !isStems))) pfx[p.eva] = true;
			}

			{
				let r = filter ? base.filter(e => matchesChip(e, filter, !isStems)) : base;
				if (filterRulesSet.size > 0) r = r.filter(e => getLexiconRules(e).some((/** @type {string} */ rule) => filterRulesSet.has(rule)));
				if (filterStarsSet.size > 0) r = r.filter(e => filterStarsSet.has(e.confidenceStars ?? 0));
				for (const s of GRAMMAR_SUFFIXES)
					if (r.some(e => matchesChip(e, s.eva, !isStems))) sfx[s.eva] = true;
			}

			{
				let r = base;
				if (filter)        r = r.filter(e => matchesChip(e, filter, !isStems));
				if (filterSfxChip) r = r.filter(e => matchesChip(e, filterSfxChip, !isStems));
				if (filterStarsSet.size > 0) r = r.filter(e => filterStarsSet.has(e.confidenceStars ?? 0));
				for (const rule of ALL_RULES)
					if (r.some(e => getLexiconRules(e).includes(rule))) rules[rule] = true;
			}

			{
				let r = base;
				if (filter)        r = r.filter(e => matchesChip(e, filter, !isStems));
				if (filterSfxChip) r = r.filter(e => matchesChip(e, filterSfxChip, !isStems));
				if (filterRulesSet.size > 0) r = r.filter(e => getLexiconRules(e).some((/** @type {string} */ rule) => filterRulesSet.has(rule)));
				for (const s of [1, 2, 3, 4, 5])
					if (r.some(e => (e.confidenceStars ?? 0) === s)) confidenceStars[s] = true;
			}
		}

		return { prefixes: pfx, suffixes: sfx, rules, confidenceStars };
	});

	/** @param {string} chipEva */
	function toggleChip(chipEva) {
		filter = filter === chipEva ? '' : chipEva;
	}

	/** @param {string} sfxEva */
	function toggleSfxChip(sfxEva) {
		filterSfxChip = filterSfxChip === sfxEva ? '' : sfxEva;
	}

	/** @param {string} rule */
	function toggleRule(rule) {
		filterRulesSet.has(rule) ? filterRulesSet.delete(rule) : filterRulesSet.add(rule);
	}

	/** @param {number} stars */
	function toggleStars(stars) {
		filterStarsSet.has(stars) ? filterStarsSet.delete(stars) : filterStarsSet.add(stars);
	}

	function clearAll() {
		searchText = ''; filter = ''; filterSfxChip = ''; filterLayer = ''; filterRulesSet.clear(); filterStarsSet.clear(); filterCorpus = '';
	}

	const hasActiveFilter = $derived(!!(searchText.trim() || filter || filterSfxChip || filterLayer || filterRulesSet.size > 0 || filterStarsSet.size > 0 || filterCorpus));

	/** @type {Record<string, string[]>} */
	const ALIAS_REVERSE = {};
	for (const [alias, canonical] of Object.entries(LEXICON_ALIASES)) {
		(ALIAS_REVERSE[canonical] ??= []).push(alias);
	}
</script>

<section class="section" id="lexicon">
	<h2>{C.title(STATS.lexicon.toString())}</h2>
	<p>{C.intro}</p>

	<div class="lex-layout">
		<aside class="lex-aside hidden-print">
			<div class="lex-filter-box">
				<div class="filter-row">
					<label class="lbl-xs filter-label" for="lex-search">{C.filter.searchLabel}</label>
					<input
						id="lex-search"
						type="search"
						class="filter-input"
						bind:value={searchText}
						placeholder={C.filter.searchPlaceholder}
					/>
					{#if hasActiveFilter}
						<button type="button" class="filter-clear" onclick={clearAll} title={C.filter.clearAll}>✕</button>
					{/if}
				</div>

				<ChipsSection label={C.filter.prefix}>
					{#each GRAMMAR_PREFIXES as pfx ('pfx-' + pfx.eva)}
						<Button mono active={filter === pfx.eva} title={pfx.fn}
							disabled={!available.prefixes[pfx.eva] && filter !== pfx.eva}
							onclick={() => toggleChip(pfx.eva)}>{pfx.eva}</Button>
					{/each}
				</ChipsSection>

				<ChipsSection label={C.filter.suffix}>
					{#each GRAMMAR_SUFFIXES as sfx ('sfx-' + sfx.eva)}
						<Button mono active={filterSfxChip === sfx.eva} title={sfx.fn}
							disabled={!available.suffixes[sfx.eva] && filterSfxChip !== sfx.eva}
							onclick={() => toggleSfxChip(sfx.eva)}>{sfx.eva}</Button>
					{/each}
				</ChipsSection>

				<div class="filter-field">
					<label class="lbl-2xs" for="lex-layer">{C.filter.layer}</label>
					<select id="lex-layer" class="filter-select" bind:value={filterLayer}>
						<option value="">{C.filter.layerAll}</option>
						{#each LAYERS as layer (layer)}
							<option value={layer}>{layer}</option>
						{/each}
					</select>
				</div>

				<ChipsSection label={C.filter.rules}>
					{#each ALL_RULES as rule (rule)}
						<Button mono active={filterRulesSet.has(rule)}
							disabled={!available.rules[rule] && !filterRulesSet.has(rule)}
							onclick={() => toggleRule(rule)}>{rule}</Button>
					{/each}
				</ChipsSection>

				<ChipsSection label={C.filter.starsMin}>
					{#each [1, 2, 3, 4, 5] as s (s)}
						<Button mono active={filterStarsSet.has(s)}
							disabled={!available.confidenceStars[s] && !filterStarsSet.has(s)}
							onclick={() => toggleStars(s)}>{'★'.repeat(s)}</Button>
					{/each}
				</ChipsSection>

				<ChipsSection label={C.filter.corpus}>
					{#each /** @type {('A' | 'B' | 'AB')[]} */ (['A', 'B', 'AB']) as ct (ct)}
						<Button
							variant={ct === 'A' ? 'blue' : ct === 'B' ? 'green' : 'gold'}
							mono
							active={filterCorpus === ct}
							onclick={() => {
								// @ts-ignore
								filterCorpus = filterCorpus === ct ? '' : ct;
							}}>{ct}</Button>
					{/each}
				</ChipsSection>
			</div>
		</aside>

		<div class="lex-content">
			{#each TABLES as table ('table-' + table.id)}
				{@const rows = rowsFor(table)}
				{#if rows.length > 0 || !hasActiveFilter}
					<div id={table.id} class="lexicon-group">
						<div class="group-header">
							<h3>
								{table.title}
								{#if rows.length !== table.rows.length}
									<span class="filter-count">({rows.length} / {table.rows.length})</span>
								{:else}
									<span class="filter-count">({rows.length})</span>
								{/if}
							</h3>
							<div class="sort-bar hidden-print">
								{#each table.sortCols as col ('sort-' + col.key)}
									{@const s = sortStates[table.id]}
									<button
										type="button"
										class="sort-btn"
										class:sort-btn-active={s.col === col.key}
										onclick={() => toggleSort(table.id, col.key)}
									>
										{col.label}{#if s.col === col.key}<span class="sort-icon" aria-hidden="true">{s.dir === 1 ? ' ▲' : ' ▼'}</span>{/if}
									</button>
								{/each}
							</div>
						</div>

						<div class="lex-list">
							{#each rows as entry, i ('entry-' + entry.eva + '-' + i)}
								{@const isDerived = table.id === 'derived' || table.id === 'derived-candidates'}
								{@const rules = getLexiconRules(entry)}
								{@const morphParts = isDerived && entry.morph ? entry.morph.split(' + ') : []}

								<div class="lex-entry reveal">

									<!-- ── Head: EVA + confidence + corpus ───────── -->
									<div class="card-head">
										{#if entry.corpusType}<Chip
											variant={entry.corpusType === 'A' ? 'blue' : entry.corpusType === 'B' ? 'green' : 'gold'}
											mono
										>{entry.corpusType}</Chip>{/if}
										<div class="card-head-meta">
											{#if entry.candidate && entry.confidenceStars === 3}<Chip>{C.candidateBadge}</Chip>{/if}
											<span class="lex-conf {entry.confidenceStars === 5 ? 'conf5' : ''}">{toStars(entry.confidenceStars)}</span>
										</div>
									</div>

                  <div class="card-eva-morph-heb-de">
                    <button
                      class="lex-eva eva-btn"
                      onclick={() => contextPanel.openLexicon(entry)}
                    >{entry.eva}</button>
                    <button
                      class="eva-insert-btn"
                      title={C.insertTitle(entry.eva)}
                      onclick={() => onInsert(entry.eva)}
                    >+</button>

                    <!-- ── Morph decomposition (derived only) ────── -->
                    {#if morphParts.length}
                      <div class="card-morph">
                        {#each morphParts as part, pi ('morph-' + part + '-' + pi)}
                          <Eva>{part}</Eva>{#if pi < morphParts.length - 1}<span class="morph-sep"> + </span>{/if}
                        {/each}
                      </div>
                    {/if}

                    <!-- ── Hebrew ────────────────────────────────── -->
                    {#if entry.heb}
                      <div class="card-heb">{entry.heb}</div>
                    {/if}

                    <!-- ── German meaning ────────────────────────── -->
                    <div class="card-de">
                      {entry.de ?? '—'}{#if entry.uncertain}<span class="badge-uncertain" title={C.uncertainTitle}>?</span>{/if}
                    </div>
                  </div>

									<!-- ── Context badges ────────────────────────── -->
									{#if entry.register || entry.textFunc || entry.corpusNote || (!isDerived && entry.layer)}
										<div class="card-ctx">
											{#if entry.register}<Chip variant="red">{entry.register}</Chip>{/if}
											{#if entry.textFunc}<Chip>{entry.textFunc}</Chip>{/if}
											{#if entry.corpusNote}<Chip variant={entry.corpusNote === 'A-dominant' ? 'blue' : 'green'}>{entry.corpusNote}</Chip>{/if}
											{#if !isDerived && entry.layer}<Chip>{entry.layer}</Chip>{/if}
										</div>
									{/if}

									<!-- ── Notes, relations, aliases ─────────────── -->
									{#if entry.note || entry.relatedTo || ALIAS_REVERSE[entry.eva]?.length}
										<div class="card-meta">
											{#if entry.note}<div class="de-note">{entry.note}</div>{/if}
											{#if entry.relatedTo}
												<div class="de-related">→ {entry.relatedTo.type}: <Eva>{entry.relatedTo.eva}</Eva></div>
											{/if}
											{#if ALIAS_REVERSE[entry.eva]?.length}
												<div class="de-related">→ {C.aliases}: {#each ALIAS_REVERSE[entry.eva] as alias, ai ('alias-' + alias + '-' + ai)}<Eva>{alias}</Eva>{#if ai < ALIAS_REVERSE[entry.eva].length - 1}<span class="morph-sep">, </span>{/if}{/each}</div>
											{/if}
										</div>
									{/if}

									<!-- ── Footer: rules + evidence ──────────────── -->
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
							{/each}
							{#if rows.length === 0}
								<p class="no-results">{C.noResults}</p>
							{/if}
						</div>
					</div>
				{/if}
			{/each}
		</div>
	</div>
</section>

<style>
  /* ── Section layout ─────────────────────────────────── */
  #lexicon {
    container-type: inline-size;
  }

  .lex-layout {
    display: flex;
    flex-direction: column;
    gap: 1rem;

    & .lex-content {
      min-width: 0;

      @media screen {
        & .lex-list {
          max-height: 520px;
          overflow-y: auto;
          padding-right: .2rem;
        }
      }
    }
  }

  @container (min-width: 640px) {
    .lex-layout {
      display: grid;
      grid-template-columns: 1fr 265px;
      grid-template-areas: "content aside";
      gap: 1.5rem;
      align-items: start;

      & .lex-content { grid-area: content; }
    }

    .lex-aside {
      grid-area: aside;
      position: sticky;
      top: 1rem;
      max-height: 100dvh;
      overflow-y: auto;
    }
  }

  /* ── Filter box ─────────────────────────────────────── */

  .lex-filter-box {
    display: flex;
    flex-direction: column;
    gap: .75rem;
    padding: .75rem .85rem;
    background: color-mix(in srgb, var(--parch-d) 55%, transparent);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
  }

  .filter-row {
    display: flex;
    align-items: center;
    gap: .45rem;
  }

  .filter-label {
    white-space: nowrap;
  }

  .filter-input {
    flex: 1;
    min-width: 0;
    padding: .32rem .6rem;
    font-size: var(--text-sm);
    font-family: var(--font-mono);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    background: var(--parch);
    color: var(--ink);
    outline: none;
    transition: border-color var(--t-norm), box-shadow var(--t-norm);

    &:focus {
      border-color: var(--red);
      box-shadow: 0 0 0 2px color-mix(in srgb, var(--red) 20%, transparent);
    }

    &::-webkit-search-cancel-button {
      cursor: pointer;
    }
  }

  .filter-field {
    display: flex;
    flex-direction: column;
    gap: .28rem;
  }

  .filter-select {
    width: 100%;
    padding: .3rem .5rem;
    font-size: var(--text-sm);
    font-family: var(--font-serif);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    background: var(--parch);
    color: var(--ink);
    outline: none;
    cursor: pointer;

    &:focus {
      border-color: var(--red);
      box-shadow: 0 0 0 2px color-mix(in srgb, var(--red) 20%, transparent);
    }
  }

  .filter-clear {
    flex-shrink: 0;
    padding: .28rem .45rem;
    font-family: var(--font-smallcaps);
    font-size: var(--text-2xs);
    letter-spacing: .08em;
    text-transform: uppercase;
    color: var(--ink-f);
    border: 1px solid var(--parch-dk);
    border-radius: var(--radius-md);
    background: transparent;
    cursor: pointer;
    white-space: nowrap;
    transition: all var(--t-fast);

    &:hover {
      color: var(--red);
      border-color: var(--red);
    }
  }

  /* ── Group header ───────────────────────────────────── */

  .lexicon-group {
    margin-bottom: 2rem;
  }

  .group-header {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 1rem;
    flex-wrap: wrap;
    margin-bottom: .65rem;
  }

  .group-header h3 {
    margin: 0;
  }

  .filter-count {
    font-family: var(--font-mono);
    font-size: var(--text-sm);
    font-weight: normal;
    color: var(--ink-f);
    margin-left: .25em;
  }

  /* ── Sort bar ───────────────────────────────────────── */

  .sort-bar {
    display: flex;
    gap: .25rem;
    flex-wrap: wrap;
    align-items: center;
  }

  .sort-btn {
    padding: .18rem .5rem;
    font-size: var(--text-xs);
    font-family: var(--font-serif);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    background: rgba(255, 255, 255, .5);
    color: var(--ink-l);
    cursor: pointer;
    white-space: nowrap;
    transition: all var(--t-fast);

    &:hover {
      background: rgba(255, 255, 255, .9);
      color: var(--ink);
    }

    &:focus-visible {
      outline: 2px solid var(--red);
      outline-offset: 1px;
    }
  }

  .sort-btn-active {
    background: var(--parch-d) !important;
    border-color: var(--parch-dk) !important;
    color: var(--ink) !important;
  }

  .sort-icon {
    font-size: .75em;
    opacity: .6;
  }

  /* ── Card grid ──────────────────────────────────────── */

  .lex-list {
    container-type: inline-size;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
    gap: .55rem;
    align-items: start;
  }

  .no-results {
    grid-column: 1 / -1;
    text-align: center;
    padding: .8rem;
    font-style: italic;
    color: var(--ink-f);
    font-size: var(--text-sm);
    margin: 0;
  }

  /* ── Card ───────────────────────────────────────────── */

  .lex-entry {
    height: 100%;
    background: var(--parch);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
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

  /* ── Card head ───────────────────────────────────────── */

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
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    color: var(--ink-f);
    background: none;
    border: 1px solid var(--parch-dk);
    border-radius: var(--radius-sm);
    padding: 0 .3rem;
    cursor: pointer;
    line-height: 1.4;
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

  /* ── Confidence ─────────────────────────────────────── */

  .lex-conf {
    color: var(--ink-f);
    font-size: var(--text-xs);
    letter-spacing: .02em;
    white-space: nowrap;
  }

  .conf5 {
    color: var(--red-dk);
  }

  /* ── Hebrew ──────────────────────────────────────────── */

  .card-heb {
    font-family: var(--font-hebrew);
    font-size: var(--text-md);
    font-weight: 600;
    color: var(--ink-l);
    direction: rtl;
    line-height: 1.3;
    margin-top: .05rem;
  }

  /* ── Morph decomposition ─────────────────────────────── */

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

  /* ── German meaning ──────────────────────────────────── */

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
    border-radius: var(--radius);
    vertical-align: middle;
    line-height: 1.45;
    font-family: var(--font-mono);
  }

  /* ── Context badges ──────────────────────────────────── */

  .card-ctx {
    display: flex;
    flex-wrap: wrap;
    gap: .2rem;
    margin-top: auto;
  }

  /* ── Notes + relations ───────────────────────────────── */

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

  /* ── Card footer ─────────────────────────────────────── */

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

  /* ── Evidence ────────────────────────────────────────── */

  .evidence-detail {
    font-size: var(--text-xs);
    font-family: var(--font-mono);
    color: var(--ink-f);
    line-height: 1.55;
    word-break: break-word;
    padding-top: .3rem;
  }

  /* ── Print ───────────────────────────────────────────── */

  @media print {
    .sort-bar {
      display: none;
    }

    .lex-layout,
    .lex-content {
      display: block;
    }

    .lex-list {
      width: 100%;
      max-height: none !important;
      overflow: visible !important;
      grid-template-columns: repeat(2, 1fr);
      gap: .4rem;
      align-items: stretch;

      & .lex-entry {
        break-inside: avoid;
        background: none;
        box-shadow: none;
        border: 1px solid var(--border);
      }
    }

    .evidence-detail {
      display: block !important;
      border-top: none;
      padding-top: .15rem;
    }
  }
</style>

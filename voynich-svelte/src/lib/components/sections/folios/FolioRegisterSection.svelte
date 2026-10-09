<script>
  import { SvelteSet } from 'svelte/reactivity';
  import { folioImageName } from './folio.data.js';
  import { SECTION_CLUSTERS, totals } from './folio-register.data.js';
  import { folioRegisterContent } from './folio-register.content.js';
  import { getLocale, tt } from '$lib/i18n/locale.svelte.js';
  import { pick } from '$lib/i18n/messages.js';
  import StatGrid from '$lib/components/StatGrid.svelte';
  import Section from '$lib/components/Section.svelte';
  import FolioPreview from './FolioPreview.svelte';

  const C = $derived(folioRegisterContent(getLocale()));
  const clusters = SECTION_CLUSTERS;

  const STATUSES = /** @type {const} */ (['done', 'confirmed', 'partial', 'none', 'lacuna']);

  const STORAGE_COLLAPSED = 'folioClusterCollapsed';
  const STORAGE_STATUS = 'folioStatusFilter';

  /** @returns {Set<string>} */
  function readCollapsed() {
    try {
      const raw = sessionStorage.getItem(STORAGE_COLLAPSED);
      if (raw) return new SvelteSet(JSON.parse(raw));
    } catch { /* silent */ }
    return new SvelteSet();
  }

  /** @returns {string} */
  function readStatusFilter() {
    try { return sessionStorage.getItem(STORAGE_STATUS) ?? 'all'; }
    catch { return 'all'; }
  }

  let collapsed = $state(readCollapsed());
  let statusFilter = $state(readStatusFilter());
  let search = $state('');
  /** @type {{ id: string, label: string, st: string } | null} */
  let previewPage = $state(null);
  /** @type {HTMLElement | null} */
  let previewAnchor = $state(null);
  let previewOpen = $state(false);
  const PREVIEW_ID = 'folio-preview';

  $effect(() => {
    try { sessionStorage.setItem(STORAGE_COLLAPSED, JSON.stringify([...collapsed])); }
    catch { /* silent */ }
  });

  $effect(() => {
    try { sessionStorage.setItem(STORAGE_STATUS, statusFilter); }
    catch { /* silent */ }
  });

  const hasActiveFilter = $derived(statusFilter !== 'all' || search.trim() !== '');

  /** @param {{ id: string, st: string }} p */
  function matches(p) {
    const statusOk = statusFilter === 'all' || p.st === statusFilter;
    const q = search.trim().toLowerCase();
    const searchOk = !q || p.id.toLowerCase().includes(q);
    return statusOk && searchOk;
  }

  const matchingTotal = $derived(
    clusters.reduce((sum, c) => sum + c.pages.filter(matches).length, 0)
  );

  /** @param {string} id */
  function toggleCluster(id) {
    if (collapsed.has(id)) collapsed.delete(id);
    else collapsed.add(id);
  }

  function expandAll() {
    collapsed = new SvelteSet();
  }

  function collapseAll() {
    collapsed = new SvelteSet(clusters.map(c => c.id));
  }

  /**
   * Chips are native invokers of the preview popover (toggle action). Clicking
   * the open chip again closes it; clicking another chip while it is open
   * cancels the native toggle and just re-anchors it with the new folio.
   * @param {MouseEvent} e
   * @param {{ id: string, label: string, st: string }} p
   */
  function openPreview(e, p) {
    if (p.st === 'lacuna') return;
    if (previewOpen && previewPage?.id !== p.id) e.preventDefault();
    previewPage = p;
    previewAnchor = /** @type {HTMLElement} */ (e.currentTarget);
  }

  const statItems = $derived([
    totals.totalDone
      ? { value: totals.totalDone, label: C.statCards.done, tone: /** @type {const} */ ('gold'), dark: true }
      : null,
    { value: totals.totalConfirmed, label: C.statCards.confirmed, tone: /** @type {const} */ ('gold'), dark: true },
    { value: totals.totalTranscribed, label: C.statCards.partial, valueClass: 'val-partial', dark: true },
    { value: totals.totalNone, label: C.statCards.none, valueClass: 'val-no', dark: true },
    totals.totalLacuna
      ? { value: totals.totalLacuna, label: C.statCards.lacuna, valueClass: 'val-no', dim: true, dark: true }
      : null,
  ].filter(item => item !== null));
</script>

<Section id="folio-register" wide>
  <div class="fr-lab">

    <!-- ── Progress hero ──────────────────────────────── -->
    <div class="fr-progress">
      <div class="fr-pct-hero">
        <span class="fr-pct-value">{totals.pctAnalyzed.toFixed(1)}&thinsp;%</span>
        <span class="fr-pct-label">{C.hero.progressLabel}</span>
      </div>
      <div class="fr-global-bar" title={C.hero.progressLabel + ': ' + totals.pctAnalyzed.toFixed(1) + ' %'}>
        <div class="fpgb-done"      style="width:{totals.pctDone}%"     ></div>
        <div class="fpgb-confirmed" style="width:{totals.pctConfirmed}%"></div>
        <div class="fpgb-partial"   style="width:{totals.pctPartial}%"  ></div>
        <div class="fpgb-tick" style="left:{totals.pctDone + totals.pctConfirmed}%"></div>
      </div>
      <div class="fr-bar-labels">
        <span>0 %</span>
        <span class="fr-bar-mark" style="left:{totals.pctDone + totals.pctConfirmed}%">{(totals.pctDone + totals.pctConfirmed).toFixed(0)} %</span>
        <span>100 %</span>
      </div>
    </div>

    <!-- ── Stat cards ─────────────────────────────────── -->
    <StatGrid class="fr-stat-cards" items={statItems} columns={5} compact />

    <!-- ── Filter bar ─────────────────────────────────── -->
    <div class="fr-filter-bar">
      <div class="fr-filter-status" role="group" aria-label={C.filter.status}>
        <button
          class="fr-filter-btn"
          class:fr-filter-btn--active={statusFilter === 'all'}
          onclick={() => { statusFilter = 'all'; }}
        >{C.filter.all}</button>
        {#each STATUSES as st (st)}
          <button
            class="fr-filter-btn fr-filter-btn--{st}"
            class:fr-filter-btn--active={statusFilter === st}
            onclick={() => { statusFilter = statusFilter === st ? 'all' : st; }}
          >{C.statCards[st]}</button>
        {/each}
      </div>
      <input
        class="fr-filter-search"
        type="search"
        placeholder={C.filter.search}
        aria-label={C.filter.search}
        bind:value={search}
      >
      <div class="fr-filter-actions">
        <button class="fr-filter-action" onclick={expandAll}>{C.filter.expandAll}</button>
        <button class="fr-filter-action" onclick={collapseAll}>{C.filter.collapseAll}</button>
      </div>
    </div>

    <!-- ── Legend ─────────────────────────────────────── -->
    <div class="fr-legend">
      {#each STATUSES as st (st)}
        <span class="fr-legend-item"><span class="fr-legend-dot fr-legend-dot--{st}"></span>{C.legend[st]}</span>
      {/each}
    </div>

    <!-- ── Cluster grid ───────────────────────────────── -->
    <div class="fr-clusters">
      {#each clusters as c (c.id)}
        {#if !hasActiveFilter || c.pages.some(matches)}
          <div class="fr-cluster fr-cluster--{c.hue}" class:fr-cluster--collapsed={collapsed.has(c.id)}>

            <!-- Cluster header -->
            <button
              class="fr-cluster-head"
              onclick={() => toggleCluster(c.id)}
              aria-expanded={!collapsed.has(c.id)}
              aria-label={pick(c.label, getLocale())}
            >
              {#if c.glyph}<span class="fr-cluster-glyph">{c.glyph}</span>{/if}
              <span class="fr-cluster-title">{pick(c.label, getLocale())}</span>
              <span class="fr-cluster-range">{c.quires[0]?.q.toUpperCase()}–{c.quires[c.quires.length - 1]?.q.toUpperCase()}</span>
              <span class="fr-cluster-fraction">{c.transcribed}/{c.analyzable}</span>
              <span class="fr-cluster-bar" aria-hidden="true">
                <span class="fr-cb-done"      style="width:{c.pctDone}%"     ></span>
                <span class="fr-cb-confirmed" style="width:{c.pctConfirmed}%"></span>
                <span class="fr-cb-partial"   style="width:{c.pctPartial}%"  ></span>
              </span>
              <span class="fr-cluster-chevron" aria-hidden="true">▾</span>
            </button>

            <!-- Cluster body: quire rows with folio chips -->
            {#if !collapsed.has(c.id)}
              <div class="fr-cluster-body">
                {#each c.quires as q (q.q)}
                  <div class="fr-quire-row">
                    <div class="fr-quire-meta">
                      <span class="fr-roman">{q.roman}</span>
                      <span class="fr-fraction">{q.transcribed}/{q.analyzable}</span>
                    </div>
                    <div class="fr-chips">
                      {#each q.pages as p (p.id)}
                        <button
                          class="fr-chip fr-chip--{p.st}"
                          class:fr-chip--dimmed={!matches(p)}
                          disabled={p.st === 'lacuna' || !matches(p)}
                          tabindex={p.st === 'lacuna' ? -1 : 0}
                          title="{p.id} · {p.st === 'lacuna' ? C.chipTitleLacuna : (tt('status.' + p.st) || C.statCards[p.st])}"
                          popovertarget={p.st === 'lacuna' ? undefined : PREVIEW_ID}
                          aria-expanded={previewOpen && previewPage?.id === p.id}
                          onclick={(e) => openPreview(e, p)}
                        >
                          {#if p.st !== 'lacuna'}
                            <img
                              class="fr-chip-img"
                              src="/folios/thumbs/{folioImageName(p.id)}.webp"
                              alt=""
                              loading="lazy"
                              onerror={(e) => { const img = /** @type {HTMLImageElement} */ (e.target); img.style.display = 'none'; }}
                            >
                          {/if}
                          <span class="fr-chip-label">{p.label}</span>
                        </button>
                      {/each}
                    </div>
                  </div>
                {/each}
              </div>
            {/if}
          </div>
        {/if}
      {/each}
    </div>

    {#if hasActiveFilter && matchingTotal === 0}
      <div class="fr-empty">
        <span class="fr-empty-msg">{C.filter.none}</span>
        <button class="fr-empty-reset" onclick={() => { statusFilter = 'all'; search = ''; }}>{C.filter.clear}</button>
      </div>
    {/if}

    <FolioPreview id={PREVIEW_ID} page={previewPage} anchor={previewAnchor} bind:open={previewOpen} />
  </div>
</Section>

<style>
  /* ── Lab panel ─────────────────────────────────────── */

  .fr-lab {
    background: var(--dark-bg);
    border: 1px solid var(--dark-border);
    border-radius: var(--radius-lg);
    padding: 1.5rem 1.5rem 1rem;
    color: var(--dark-text);
  }

  /* ── Progress hero ────────────────────────────────── */

  .fr-progress {
    padding: 0 0 1rem;
    border-bottom: 1px solid var(--dark-border);
    margin-bottom: 1.25rem;
  }

  .fr-pct-hero {
    display: flex;
    align-items: baseline;
    gap: .6rem;
    margin-bottom: .65rem;

    & .fr-pct-value {
      font-family: var(--font-display);
      font-size: var(--text-2xl);
      color: color-mix(in srgb, var(--gold) 78%, var(--dark-text));
      line-height: 1;
    }

    & .fr-pct-label {
      font-family: var(--font-smallcaps);
      font-size: var(--text-xs);
      letter-spacing: .1em;
      color: var(--dark-text-dim);
    }
  }

  .fr-global-bar {
    position: relative;
    height: 12px;
    background: var(--dark-surface);
    border: 1px solid var(--dark-border);
    overflow: visible;
    display: flex;
    margin-bottom: .3rem;

    & .fpgb-done {
      height: 100%;
      background: linear-gradient(90deg, var(--gold), color-mix(in srgb, var(--gold) 70%, var(--dark-text)));
      transition: width var(--t-slower) ease;
      flex-shrink: 0;
    }

    & .fpgb-confirmed {
      height: 100%;
      background: linear-gradient(90deg, color-mix(in srgb, var(--gold) 60%, var(--red)), color-mix(in srgb, var(--gold) 45%, var(--dark-surface)));
      transition: width var(--t-slower) ease;
      flex-shrink: 0;
    }

    & .fpgb-partial {
      height: 100%;
      background: color-mix(in srgb, var(--gold) 30%, var(--dark-surface));
      border-right: 1px dashed var(--dark-border);
      transition: width var(--t-slower) ease;
      flex-shrink: 0;
    }

    & .fpgb-tick {
      position: absolute;
      top: -4px;
      width: 1px;
      height: calc(100% + 8px);
      background: color-mix(in srgb, var(--gold) 80%, transparent);
      pointer-events: none;
    }
  }

  .fr-bar-labels {
    display: flex;
    justify-content: space-between;
    position: relative;
    font-family: var(--font-mono);
    font-size: var(--text-mono);
    color: var(--dark-text-mid);

    & .fr-bar-mark {
      position: absolute;
      transform: translateX(-50%);
      color: color-mix(in srgb, var(--gold) 70%, var(--dark-text));
      font-size: var(--text-xs);
    }
  }

  /* ── Stat cards ───────────────────────────────────── */

  :global(.fr-stat-cards) {
    margin-bottom: 1.25rem;
  }

  /* ── Filter bar ───────────────────────────────────── */

  .fr-filter-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: .6rem;
    padding: .6rem .75rem;
    background: var(--dark-surface);
    border: 1px solid var(--dark-border);
    border-radius: var(--radius-md);
    margin-bottom: .6rem;
  }

  .fr-filter-status {
    display: flex;
    flex-wrap: wrap;
    gap: 3px;
  }

  .fr-filter-btn {
    font-family: var(--font-smallcaps);
    font-size: var(--text-xs);
    letter-spacing: .05em;
    padding: 2px 10px;
    border: 1px solid var(--dark-border);
    background: transparent;
    color: var(--dark-text-mid);
    cursor: pointer;
    border-radius: var(--radius-full);
    transition: background var(--t-fast), color var(--t-fast), border-color var(--t-fast);

    &:hover { color: var(--dark-text); border-color: color-mix(in srgb, var(--dark-text) 30%, transparent); }

    &.fr-filter-btn--active {
      color: var(--dark-text);
      background: color-mix(in srgb, var(--dark-text) 10%, transparent);
      border-color: color-mix(in srgb, var(--gold) 55%, transparent);
    }

    &.fr-filter-btn--done.fr-filter-btn--active      { border-color: color-mix(in srgb, var(--gold) 70%, transparent); }
    &.fr-filter-btn--confirmed.fr-filter-btn--active { border-color: color-mix(in srgb, var(--gold) 45%, transparent); }
    &.fr-filter-btn--partial.fr-filter-btn--active   { border-color: color-mix(in srgb, var(--gold) 35%, transparent); border-style: dashed; }
    &.fr-filter-btn--none.fr-filter-btn--active      { border-color: var(--dark-border); }
    &.fr-filter-btn--lacuna.fr-filter-btn--active    { border-color: var(--dark-border); border-style: dashed; }
  }

  .fr-filter-search {
    flex: 1 1 12rem;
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

  .fr-filter-actions {
    display: flex;
    gap: 3px;
    margin-left: auto;
  }

  .fr-filter-action {
    font-family: var(--font-mono);
    font-size: var(--text-mono);
    padding: 2px 8px;
    border: 1px solid var(--dark-border);
    background: transparent;
    color: var(--dark-text-mid);
    cursor: pointer;
    transition: color var(--t-fast), border-color var(--t-fast);

    &:hover { color: var(--dark-text); border-color: color-mix(in srgb, var(--dark-text) 30%, transparent); }
  }

  /* ── Legend ───────────────────────────────────────── */

  .fr-legend {
    display: flex;
    flex-wrap: wrap;
    gap: .4rem 1rem;
    padding: .45rem .25rem;
    margin-bottom: .75rem;
  }

  .fr-legend-item {
    display: inline-flex;
    align-items: center;
    gap: .35rem;
    font-family: var(--font-mono);
    font-size: var(--text-mono);
    color: var(--dark-text-mid);
  }

  .fr-legend-dot {
    width: 9px;
    height: 9px;
    border-radius: var(--radius-full);
    border: 1px solid;

    &.fr-legend-dot--done      { background: color-mix(in srgb, var(--gold) 80%, transparent); border-color: color-mix(in srgb, var(--gold) 70%, white); }
    &.fr-legend-dot--confirmed { background: color-mix(in srgb, var(--gold) 45%, transparent); border-color: color-mix(in srgb, var(--gold) 55%, transparent); }
    &.fr-legend-dot--partial   { background: color-mix(in srgb, var(--gold) 18%, transparent); border-color: var(--dark-border); border-style: dashed; }
    &.fr-legend-dot--none      { background: color-mix(in srgb, var(--dark-text) 10%, transparent); border-color: var(--dark-border); }
    &.fr-legend-dot--lacuna    { background: color-mix(in srgb, var(--dark-text) 6%, transparent); border-color: var(--dark-border); border-style: dashed; }
  }

  /* ── Clusters ─────────────────────────────────────── */

  .fr-clusters {
    display: flex;
    flex-direction: column;
    gap: .5rem;
    margin-bottom: 1rem;
  }

  .fr-cluster {
    border: 1px solid var(--dark-border);
    border-left: 3px solid transparent;
    border-radius: var(--radius-md);
    background: linear-gradient(180deg, color-mix(in srgb, var(--dark-text) 4%, transparent) 0%, transparent 100%);
    overflow: hidden;

    &.fr-cluster--green { border-left-color: color-mix(in srgb, var(--green) 55%, transparent); }
    &.fr-cluster--blue  { border-left-color: color-mix(in srgb, var(--blue)  55%, transparent); }
    &.fr-cluster--violet{ border-left-color: color-mix(in srgb, var(--violet) 60%, transparent); }
    &.fr-cluster--gold  { border-left-color: color-mix(in srgb, var(--gold)  55%, transparent); }
    &.fr-cluster--red   { border-left-color: color-mix(in srgb, var(--red)   55%, transparent); }
    &.fr-cluster--teal  { border-left-color: color-mix(in srgb, var(--teal)  55%, transparent); }

    &.fr-cluster--collapsed .fr-cluster-chevron { transform: rotate(-90deg); }
  }

  .fr-cluster-head {
    display: flex;
    align-items: center;
    gap: .6rem;
    width: 100%;
    padding: .5rem .75rem;
    border: none;
    background: transparent;
    color: var(--dark-text);
    font: inherit;
    cursor: pointer;
    text-align: left;
    transition: background var(--t-fast);

    &:hover { background: color-mix(in srgb, var(--dark-text) 6%, transparent); }
  }

  .fr-cluster-glyph {
    font-size: var(--text-md);
    line-height: 1;
    flex-shrink: 0;
    opacity: .8;
  }

  .fr-cluster-title {
    font-family: var(--font-smallcaps);
    font-size: var(--text-sm);
    letter-spacing: .07em;
    color: var(--dark-text);
    white-space: nowrap;
  }

  .fr-cluster-range {
    font-family: var(--font-mono);
    font-size: var(--text-mono);
    color: var(--dark-text-mid);
    flex-shrink: 0;
  }

  .fr-cluster-fraction {
    font-family: var(--font-mono);
    font-size: var(--text-mono);
    color: var(--dark-text-dim);
    flex-shrink: 0;
    white-space: nowrap;
  }

  .fr-cluster-bar {
    flex: 1 1 6rem;
    max-width: 10rem;
    min-width: 4rem;
    height: 4px;
    display: flex;
    overflow: hidden;
    background: var(--dark-surface);
    border: 1px solid var(--dark-border);

    & .fr-cb-done {
      height: 100%;
      background: var(--gold);
      flex-shrink: 0;
    }

    & .fr-cb-confirmed {
      height: 100%;
      background: color-mix(in srgb, var(--gold) 55%, var(--dark-surface));
      flex-shrink: 0;
    }

    & .fr-cb-partial {
      height: 100%;
      background: color-mix(in srgb, var(--gold) 28%, var(--dark-surface));
      flex-shrink: 0;
    }
  }

  .fr-cluster-chevron {
    font-size: var(--text-xs);
    color: var(--dark-text-mid);
    flex-shrink: 0;
    transition: transform var(--t-fast) ease;
  }

  .fr-cluster-body {
    border-top: 1px solid var(--dark-border);
    padding: .5rem .75rem .65rem;
  }

  /* ── Quire rows ───────────────────────────────────── */

  .fr-quire-row {
    padding: .3rem 0;

    & + .fr-quire-row {
      border-top: 1px dashed color-mix(in srgb, var(--dark-border) 60%, transparent);
      margin-top: .3rem;
      padding-top: .5rem;
    }
  }

  .fr-quire-meta {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: .5rem;
    margin-bottom: .35rem;

    & .fr-roman {
      font-family: var(--font-display);
      font-size: var(--text-xs);
      color: var(--dark-text-dim);
      letter-spacing: .05em;
    }

    & .fr-fraction {
      font-family: var(--font-mono);
      font-size: var(--text-mono);
      color: var(--dark-text-mid);
    }
  }

  /* ── Folio chips ──────────────────────────────────── */

  .fr-chips {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(7.5rem, 1fr));
    gap: .5em;
  }

  .fr-chip {
    font-family: var(--font-mono);
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    min-width: 0;
    padding: 0;
    cursor: pointer;
    transition: transform var(--t-fast), box-shadow var(--t-fast), opacity var(--t-norm);
    border: 1px solid transparent;
    border-radius: var(--radius-md);
    overflow: hidden;

    &:hover:not(:disabled) { transform: translateY(-3px); z-index: 1; }

    &:disabled { cursor: default; }

    &.fr-chip--done {
      background: color-mix(in srgb, var(--gold) 32%, var(--dark-surface));
      border-color: color-mix(in srgb, var(--gold) 70%, transparent);

      &:hover:not(:disabled) { box-shadow: 0 2px 10px color-mix(in srgb, var(--gold) 40%, transparent); }
    }

    &.fr-chip--confirmed {
      background: color-mix(in srgb, var(--gold) 18%, var(--dark-surface));
      border-color: color-mix(in srgb, var(--gold) 45%, transparent);

      &:hover:not(:disabled) { box-shadow: 0 2px 8px color-mix(in srgb, var(--gold) 25%, transparent); }
    }

    &.fr-chip--partial {
      background: color-mix(in srgb, var(--gold) 7%, var(--dark-surface));
      border-color: var(--dark-border);
      border-style: dashed;

      &:hover:not(:disabled) { box-shadow: 0 2px 6px color-mix(in srgb, var(--dark-text) 12%, transparent); }
    }

    &.fr-chip--none {
      background: color-mix(in srgb, var(--dark-text) 5%, var(--dark-surface));
      border-color: var(--dark-border);
      opacity: .55;
    }

    &.fr-chip--lacuna {
      background: color-mix(in srgb, var(--dark-text) 4%, var(--dark-surface));
      border-color: var(--dark-border);
      border-style: dashed;
      opacity: .3;
      text-decoration: line-through;
      cursor: default;
    }

    &.fr-chip--dimmed {
      opacity: .15;
      pointer-events: none;
    }

    & .fr-chip-img {
      display: block;
      width: 100%;
      aspect-ratio: 5 / 6;
      object-fit: cover;
      object-position: center 10%;
      transform: scale(1.25);
      z-index: 0;
    }

    & .fr-chip-label {
      display: block;
      padding: 1px 2px 2px;
      font-family: var(--font-mono);
      font-size: var(--text-mono);
      line-height: 1.3;
      white-space: nowrap;
      color: inherit;
      font-weight: inherit;
      z-index: 1;
    }
  }

  /* ── Empty state ──────────────────────────────────── */

  .fr-empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: .6rem;
    padding: 1.5rem;
    border: 1px dashed var(--dark-border);
    border-radius: var(--radius-md);
    margin-bottom: 1rem;
  }

  .fr-empty-msg {
    font-family: var(--font-mono);
    font-size: var(--text-mono);
    color: var(--dark-text-mid);
  }

  .fr-empty-reset {
    font-family: var(--font-smallcaps);
    font-size: var(--text-xs);
    letter-spacing: .06em;
    padding: 3px 12px;
    border: 1px solid var(--dark-border);
    background: transparent;
    color: var(--dark-text-dim);
    cursor: pointer;
    transition: color var(--t-fast), border-color var(--t-fast);

    &:hover { color: var(--dark-text); border-color: color-mix(in srgb, var(--gold) 55%, transparent); }
  }

  /* ── Mobile ───────────────────────────────────────── */

  @media (max-width: 680px) {
    .fr-lab { padding: 1rem; }

    .fr-cluster-range { display: none; }

    .fr-cluster-bar { max-width: none; }
  }
</style>

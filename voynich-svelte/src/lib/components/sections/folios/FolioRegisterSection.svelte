<script>
  import { tick } from 'svelte';
  import { MediaQuery, SvelteSet } from 'svelte/reactivity';
  import { page } from '$app/state';
  import { folioSlug } from '$lib/eva-utils.js';
  import { folioImageName } from './folio.data.js';
  import { SECTION_CLUSTERS, allPages, totals } from './folio-register.data.js';
  import { folioRegisterContent } from './folio-register.content.js';
  import { getLocale, link, tt } from '$lib/i18n/locale.svelte.js';
  import { pick } from '$lib/i18n/messages.js';
  import Section from '$lib/components/Section.svelte';
  import Button from '$lib/components/Button.svelte';
  import FolioPreview from './FolioPreview.svelte';

  /** @typedef {(typeof allPages)[number]} RegisterPage */
  /** @typedef {'all' | 'A' | 'B'} LangFilter */
  /** @typedef {'s' | 'm' | 'l'} ThumbSize */

  /**
   * `toolbar` is bound by the page to receive the filter/view toolbar snippet,
   * so it can render inside the page's ToolShell bar while still driving this
   * section's state.
   * @type {{ toolbar?: import('svelte').Snippet }}
   */
  // eslint-disable-next-line no-useless-assignment -- the bound value is read by the parent
  let { toolbar = $bindable() } = $props();
  // eslint-disable-next-line no-useless-assignment -- hands the snippet up to the page
  toolbar = filterToolbar;

  const C = $derived(folioRegisterContent(getLocale()));
  const clusters = SECTION_CLUSTERS;

  const STATUSES = /** @type {const} */ (['confirmed', 'partial', 'none', 'lacuna']);
  const LANGS = /** @type {LangFilter[]} */ (['all', 'A', 'B']);
  const SIZES = /** @type {ThumbSize[]} */ (['s', 'm', 'l']);

  /** Folios per status — the status cards double as filters, so they count exactly what they select. */
  const STATUS_COUNT = Object.fromEntries(STATUSES.map(st => [st, allPages.filter(p => p.st === st).length]));
  const STATUS_CARDS = STATUSES.filter(st => STATUS_COUNT[st] > 0);

  const STORAGE_COLLAPSED = 'folioClusterCollapsed';
  const STORAGE_STATUS = 'folioStatusFilter';
  const STORAGE_LANG = 'folioLangFilter';
  const STORAGE_SIZE = 'folioThumbSize';

  /** @returns {Set<string>} */
  function readCollapsed() {
    try {
      const raw = sessionStorage.getItem(STORAGE_COLLAPSED);
      if (raw) return new SvelteSet(JSON.parse(raw));
    } catch { /* silent */ }
    return new SvelteSet();
  }

  /** @param {string} key @param {string} fallback @returns {string} */
  function readStored(key, fallback) {
    try { return sessionStorage.getItem(key) ?? fallback; }
    catch { return fallback; }
  }

  /** `?lang=A|B` (e.g. from the Language A vs B section) wins over the stored choice. @returns {LangFilter} */
  function readLangFilter() {
    const param = page.url.searchParams.get('lang');
    const value = param === 'A' || param === 'B' ? param : readStored(STORAGE_LANG, 'all');
    return LANGS.includes(/** @type {LangFilter} */ (value)) ? /** @type {LangFilter} */ (value) : 'all';
  }

  /** @returns {ThumbSize} */
  function readSize() {
    const value = readStored(STORAGE_SIZE, 'm');
    return SIZES.includes(/** @type {ThumbSize} */ (value)) ? /** @type {ThumbSize} */ (value) : 'm';
  }

  let collapsed = $state(readCollapsed());
  let statusFilter = $state(readStored(STORAGE_STATUS, 'all'));
  let langFilter = $state(readLangFilter());
  let size = $state(readSize());
  let search = $state('');
  /** @type {RegisterPage | null} */
  let previewPage = $state(null);
  /** @type {HTMLElement | null} */
  let previewAnchor = $state(null);
  let previewOpen = $state(false);
  /** @type {ReturnType<typeof FolioPreview> | undefined} */
  let preview = $state();

  /** Mouse-like pointers preview on hover and open the folio on click; touch previews on tap. */
  const hoverable = new MediaQuery('(hover: hover) and (pointer: fine)', false);
  /** Delay before a hovered chip takes over the preview, so passing over chips stays quiet. */
  const SHOW_DELAY = 150;
  /** Grace period for moving the pointer from the chip into the preview. */
  const HIDE_DELAY = 200;

  $effect(() => {
    try { sessionStorage.setItem(STORAGE_COLLAPSED, JSON.stringify([...collapsed])); }
    catch { /* silent */ }
  });

  $effect(() => {
    try {
      sessionStorage.setItem(STORAGE_STATUS, statusFilter);
      sessionStorage.setItem(STORAGE_LANG, langFilter);
      sessionStorage.setItem(STORAGE_SIZE, size);
    } catch { /* silent */ }
  });

  const query = $derived(search.trim().toLowerCase());
  const hasActiveFilter = $derived(statusFilter !== 'all' || langFilter !== 'all' || query !== '');

  /** @param {RegisterPage} p */
  function matches(p) {
    if (statusFilter !== 'all' && p.st !== statusFilter) return false;
    if (langFilter !== 'all' && p.lang !== langFilter) return false;
    if (!query) return true;
    return p.id.toLowerCase().includes(query)
      || p.taxon.toLowerCase().includes(query);
  }

  const matchingTotal = $derived(allPages.filter(matches).length);

  /** Folios the preview can step through, in register order. */
  const navigable = $derived(
    clusters.flatMap(c => c.pages
      .filter(p => p.st !== 'lacuna' && matches(p))
      .map(p => ({ id: p.id, cluster: c.id })))
  );

  function clearFilters() {
    statusFilter = 'all';
    langFilter = 'all';
    search = '';
  }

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

  /** @param {string} id */
  const chipDomId = (id) => `fr-chip-${id}`;

  /** @param {string} id */
  async function jumpToCluster(id) {
    collapsed.delete(id);
    await tick();
    document.getElementById(`fr-cluster-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /**
   * Expands the folio's cluster, scrolls its chip into view and opens the
   * preview on it. Such a preview is pinned: the chip moving away from a resting
   * pointer must not close it.
   * @param {string} id
   * @param {string} clusterId
   * @param {ScrollLogicalPosition} block
   */
  async function reveal(id, clusterId, block) {
    collapsed.delete(clusterId);
    await tick();
    const chip = document.getElementById(chipDomId(id));
    const target = allPages.find(p => p.id === id);
    if (!chip || !target) return;
    chip.scrollIntoView({ behavior: 'smooth', block });
    chip.focus({ preventScroll: true });
    cancelTimers();
    pinned = true;
    await showPreview(target, chip);
  }

  /** @param {-1 | 1} dir */
  function step(dir) {
    if (!previewPage || !navigable.length) return;
    const i = navigable.findIndex(n => n.id === previewPage?.id);
    const next = navigable[(i + dir + navigable.length) % navigable.length];
    reveal(next.id, next.cluster, 'nearest');
  }

  // ← / → flip through the visible folios while the preview is open.
  $effect(() => {
    if (!previewOpen) return;
    /** @param {KeyboardEvent} e */
    const onKey = (e) => {
      if (e.target instanceof HTMLInputElement || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        step(e.key === 'ArrowRight' ? 1 : -1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let showTimer;
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let hideTimer;
  /** @type {string | null} Chip waiting for its show delay. */
  let pendingId = null;
  /** @type {string | null} Chip whose preview was open when a pointer went down on a chip. */
  let openAtPointerDown = null;
  let pinned = false;

  function cancelShow() {
    clearTimeout(showTimer);
    pendingId = null;
  }

  function cancelHide() {
    clearTimeout(hideTimer);
  }

  function cancelTimers() {
    cancelShow();
    cancelHide();
  }

  function scheduleHide() {
    cancelHide();
    hideTimer = setTimeout(() => preview?.hide(), HIDE_DELAY);
  }

  $effect(() => cancelTimers);

  /** @param {RegisterPage} p @param {HTMLElement} anchor */
  async function showPreview(p, anchor) {
    previewPage = p;
    previewAnchor = anchor;
    await tick();
    preview?.show();
  }

  /**
   * Bound to pointer movement rather than entry: chips scrolling under a resting
   * pointer must not take over the preview.
   * @param {PointerEvent} e
   * @param {RegisterPage} p
   */
  function hoverChip(e, p) {
    if (!hoverable.current || e.pointerType === 'touch' || p.st === 'lacuna' || !matches(p)) return;
    cancelHide();
    pinned = false;
    if (previewOpen && previewPage?.id === p.id) { cancelShow(); return; }
    if (pendingId === p.id) return;
    cancelShow();
    pendingId = p.id;
    const anchor = /** @type {HTMLElement} */ (e.currentTarget);
    showTimer = setTimeout(() => {
      pendingId = null;
      showPreview(p, anchor);
    }, SHOW_DELAY);
  }

  /** Pointer left a chip or the preview. @param {PointerEvent} e */
  function leaveHover(e) {
    if (!hoverable.current || e.pointerType === 'touch') return;
    cancelShow();
    if (!pinned) scheduleHide();
  }

  /** Keyboard focus previews like hover does. @param {FocusEvent} e @param {RegisterPage} p */
  function focusChip(e, p) {
    const chip = /** @type {HTMLElement} */ (e.currentTarget);
    if (!hoverable.current || p.st === 'lacuna' || !chip.matches(':focus-visible')) return;
    cancelTimers();
    pinned = false;
    showPreview(p, chip);
  }

  function blurChip() {
    if (hoverable.current && !pinned && !preview?.isHovered()) scheduleHide();
  }

  /**
   * With a hovering pointer the chip is a plain link to its folio. Otherwise the
   * first activation opens the preview and a second one closes it; modified
   * clicks keep their link behaviour.
   * @param {MouseEvent} e
   * @param {RegisterPage} p
   */
  function clickChip(e, p) {
    cancelTimers();
    const wasOpen = e.detail === 0
      ? previewOpen && previewPage?.id === p.id
      : openAtPointerDown === p.id;
    openAtPointerDown = null;
    if (hoverable.current || p.st === 'lacuna' || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (wasOpen) preview?.hide();
    else showPreview(p, /** @type {HTMLElement} */ (e.currentTarget));
  }

  /** @param {RegisterPage} p */
  const chipTitle = (p) => [
    p.id,
    p.st === 'lacuna' ? C.chipTitleLacuna : (tt('status.' + p.st) || C.statCards[p.st]),
    p.taxon,
  ].filter(Boolean).join(' · ');
</script>

<!-- Filter/view toolbar: rendered by the page inside its ToolShell bar (see `toolbar` prop). -->
{#snippet filterToolbar()}
  <div class="fr-toolbar">
    <div class="seg seg--mono" role="group" aria-label={C.filter.language}>
      <span class="seg-label">{C.filter.language}</span>
      {#each LANGS as lang (lang)}
        <button aria-pressed={langFilter === lang} onclick={() => { langFilter = lang; }}>
          {lang === 'all' ? C.filter.all : lang}
        </button>
      {/each}
    </div>
    <a class="fr-compare" href={link('/grammar#language-a-b')}>{C.filter.compare}</a>

    <input
      class="fr-filter-search"
      type="search"
      placeholder={C.filter.search}
      aria-label={C.filter.search}
      bind:value={search}
    >

    <span class="fr-count" aria-live="polite">{C.filter.count(matchingTotal, allPages.length)}</span>
    {#if hasActiveFilter}
      <button class="fr-filter-action" onclick={clearFilters}>{C.filter.clear}</button>
    {/if}

    <div class="fr-toolbar-end">
      <div class="seg seg--mono" role="group" aria-label={C.filter.size}>
        {#each SIZES as s (s)}
          <button aria-pressed={size === s} title={C.filter.size} onclick={() => { size = s; }}>{C.filter.sizes[s]}</button>
        {/each}
      </div>
      <Button variant="ghost" size="icon" shape="square" dark onclick={expandAll} title={C.filter.expandAll} aria-label={C.filter.expandAll}>
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/></svg>
      </Button>
      <Button variant="ghost" size="icon" shape="square" dark onclick={collapseAll} title={C.filter.collapseAll} aria-label={C.filter.collapseAll}>
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7 20 5-5 5 5"/><path d="m7 4 5 5 5-5"/></svg>
      </Button>
    </div>
  </div>
{/snippet}

<Section id="folio-register" full paddingTop="0" paddingBottom="0">
  <div class="fr-lab">

    <!-- ── Progress + status filters ──────────────────── -->
    <div class="fr-head">
      <div class="fr-progress">
        <div class="fr-pct-hero">
          <span class="fr-pct-value">{totals.pctAnalyzed.toFixed(1)}&thinsp;%</span>
          <span class="fr-pct-label">{C.hero.progressLabel}</span>
        </div>
        <div class="fr-global-bar" title={C.hero.progressLabel + ': ' + totals.pctAnalyzed.toFixed(1) + ' %'}>
          <div class="fpgb-confirmed" style="width:{totals.pctConfirmed}%"></div>
          <div class="fpgb-partial"   style="width:{totals.pctPartial}%"  ></div>
          <div class="fpgb-tick" style="left:{totals.pctConfirmed}%"></div>
        </div>
        <div class="fr-bar-labels">
          <span>0 %</span>
          <span class="fr-bar-mark" style="left:{totals.pctConfirmed}%">{totals.pctConfirmed.toFixed(0)} %</span>
          <span>100 %</span>
        </div>
      </div>

      <div class="fr-status-cards" role="group" aria-label={C.filter.status}>
        {#each STATUS_CARDS as st (st)}
          <button
            class="fr-status-card fr-status-card--{st}"
            aria-pressed={statusFilter === st}
            onclick={() => { statusFilter = statusFilter === st ? 'all' : st; }}
          >
            <span class="fr-status-value">{STATUS_COUNT[st]}</span>
            <span class="fr-status-label"><span class="fr-legend-dot fr-legend-dot--{st}"></span>{C.legend[st]}</span>
          </button>
        {/each}
      </div>
    </div>

    <!-- ── Manuscript overview map ────────────────────── -->
    <nav class="fr-map" aria-label={C.map.label}>
      {#each clusters as c (c.id)}
        <div class="fr-map-seg fr-map-seg--{c.hue}" style:flex-grow={c.pages.length}>
          <button class="fr-map-head" title="{pick(c.label, getLocale())} · {C.map.hint}" onclick={() => jumpToCluster(c.id)}>
            {#if c.glyph}<span class="fr-map-glyph" aria-hidden="true">{c.glyph}</span>{/if}
            <span class="fr-map-name">{pick(c.label, getLocale())}</span>
          </button>
          <div class="fr-map-cells">
            {#each c.pages as p (p.id)}
              <button
                class="fr-map-cell fr-map-cell--{p.st}"
                class:fr-map-cell--dimmed={hasActiveFilter && !matches(p)}
                class:fr-map-cell--current={previewOpen && previewPage?.id === p.id}
                tabindex="-1"
                disabled={p.st === 'lacuna' || (hasActiveFilter && !matches(p))}
                title={chipTitle(p)}
                aria-label={p.id}
                onclick={() => reveal(p.id, c.id, 'center')}
              ></button>
            {/each}
          </div>
        </div>
      {/each}
    </nav>

    <!-- ── Cluster grid ───────────────────────────────── -->
    <div class="fr-clusters fr-clusters--{size}">
      {#each clusters as c (c.id)}
        {#if !hasActiveFilter || c.pages.some(matches)}
          <div id="fr-cluster-{c.id}" class="fr-cluster fr-cluster--{c.hue}" class:fr-cluster--collapsed={collapsed.has(c.id)}>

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
                <span class="fr-cb-confirmed" style="width:{c.pctConfirmed}%"></span>
                <span class="fr-cb-partial"   style="width:{c.pctPartial}%"  ></span>
              </span>
              <span class="fr-cluster-chevron" aria-hidden="true">▾</span>
            </button>

            <!-- Cluster body: quire rows with folio chips -->
            {#if !collapsed.has(c.id)}
              <div class="fr-cluster-body">
                {#each c.quires as q (q.q)}
                  {#if !hasActiveFilter || q.pages.some(matches)}
                    <div class="fr-quire-row">
                      <div class="fr-quire-meta">
                        <span class="fr-roman">{pick(q.label, getLocale())}</span>
                        <span class="fr-fraction">{q.transcribed}/{q.analyzable}</span>
                      </div>
                      <div class="fr-chips" data-sveltekit-preload-data="tap">
                        {#each q.pages as p (p.id)}
                          {@const inactive = p.st === 'lacuna' || !matches(p)}
                          <a
                            id={chipDomId(p.id)}
                            class="fr-chip fr-chip--{p.st}"
                            class:fr-chip--dimmed={!matches(p)}
                            class:fr-chip--current={previewOpen && previewPage?.id === p.id}
                            href={inactive ? undefined : link('/folio/' + folioSlug(p.id))}
                            title={p.st === 'lacuna' ? chipTitle(p) : undefined}
                            aria-label={p.st === 'lacuna' ? undefined : chipTitle(p)}
                            aria-expanded={hoverable.current || inactive ? undefined : previewOpen && previewPage?.id === p.id}
                            onpointerdown={() => { openAtPointerDown = previewOpen ? previewPage?.id ?? null : null; }}
                            onpointermove={(e) => hoverChip(e, p)}
                            onpointerleave={leaveHover}
                            onfocus={(e) => focusChip(e, p)}
                            onblur={blurChip}
                            onclick={(e) => clickChip(e, p)}
                          >
                            {#if p.st !== 'lacuna'}
                              <span class="fr-chip-thumb">
                                <img
                                  class="fr-chip-img"
                                  src="/folios/thumbs/{folioImageName(p.id)}.webp"
                                  alt=""
                                  loading="lazy"
                                  onerror={(e) => { const thumb = /** @type {HTMLImageElement} */ (e.target).parentElement; if (thumb) thumb.style.display = 'none'; }}
                                >
                              </span>
                            {/if}
                            <span class="fr-chip-label">{p.label}</span>
                            {#if size === 'l' && p.taxon}
                              <span class="fr-chip-name">{p.taxon}</span>
                            {/if}
                          </a>
                        {/each}
                      </div>
                    </div>
                  {/if}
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
        <button class="fr-empty-reset" onclick={clearFilters}>{C.filter.clear}</button>
      </div>
    {/if}

    <!-- Step buttons only for touch: with hover, the popover would move away from the pointer. -->
    <FolioPreview
      bind:this={preview}
      page={previewPage}
      anchor={previewAnchor}
      bind:open={previewOpen}
      onStep={hoverable.current ? undefined : step}
      onpointerenter={cancelTimers}
      onpointerleave={leaveHover}
    />
  </div>
</Section>

<style>
  /* ── Lab panel ─────────────────────────────────────── */

  .fr-lab {
    background: var(--dark-bg);
    border-block: 1px solid var(--dark-border);
    padding: 1.5rem 2.5rem 1.5rem;
    color: var(--dark-text);

    @media (max-width: 1200px) { padding-inline: 1.8rem; }
    @media (max-width: 480px) { padding-inline: 1rem; }
  }

  /* ── Progress hero ────────────────────────────────── */

  .fr-progress {
    min-width: 0;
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


  /* ── Head: progress + status cards ────────────────── */

  .fr-head {
    display: grid;
    grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
    align-items: end;
    gap: 1.25rem 2rem;
    padding-bottom: 1.25rem;
    margin-bottom: 1.25rem;
    border-bottom: 1px solid var(--dark-border);

    @media (max-width: 1000px) { grid-template-columns: 1fr; }
  }

  .fr-status-cards {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(7.5rem, 1fr));
    gap: .5rem;
  }

  .fr-status-card {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: .2rem;
    padding: .6rem .8rem;
    border: 1px solid var(--dark-border);
    border-radius: var(--radius-md);
    background: var(--dark-surface);
    color: var(--dark-text);
    font: inherit;
    text-align: left;
    cursor: pointer;
    transition: background var(--t-fast), border-color var(--t-fast);

    &:hover { border-color: color-mix(in srgb, var(--dark-text) 30%, transparent); }

    &:focus-visible {
      outline: 2px solid var(--gold);
      outline-offset: 1px;
    }

    &[aria-pressed='true'] {
      background: color-mix(in srgb, var(--gold) 16%, var(--dark-surface));
      border-color: color-mix(in srgb, var(--gold) 65%, transparent);
    }

    & .fr-status-value {
      font-family: var(--font-display);
      font-size: var(--text-xl);
      line-height: 1;
      color: color-mix(in srgb, var(--gold) 70%, var(--dark-text));
    }

    & .fr-status-label {
      display: inline-flex;
      align-items: center;
      gap: .35rem;
      font-family: var(--font-mono);
      font-size: var(--text-mono);
      color: var(--dark-text-dim);
    }

    &.fr-status-card--partial .fr-status-value,
    &.fr-status-card--none .fr-status-value { color: var(--dark-text-dim); }

    &.fr-status-card--lacuna .fr-status-value { color: var(--dark-text-mid); }
  }

  /* ── Manuscript overview map ──────────────────────── */

  .fr-map {
    display: flex;
    flex-wrap: wrap;
    gap: .5rem .35rem;
    margin-bottom: 1rem;
  }

  .fr-map-seg {
    flex: 1 1 0;
    min-width: 5rem;
    display: flex;
    flex-direction: column;
    gap: .25rem;

    --seg-accent: var(--dark-border);

    &.fr-map-seg--green  { --seg-accent: color-mix(in srgb, var(--green)  70%, var(--dark-text)); }
    &.fr-map-seg--blue   { --seg-accent: color-mix(in srgb, var(--blue)   65%, var(--dark-text)); }
    &.fr-map-seg--violet { --seg-accent: color-mix(in srgb, var(--violet) 65%, var(--dark-text)); }
    &.fr-map-seg--gold   { --seg-accent: color-mix(in srgb, var(--gold)   80%, var(--dark-text)); }
    &.fr-map-seg--red    { --seg-accent: color-mix(in srgb, var(--red)    70%, var(--dark-text)); }
    &.fr-map-seg--teal   { --seg-accent: color-mix(in srgb, var(--teal)   70%, var(--dark-text)); }
  }

  .fr-map-head {
    display: flex;
    align-items: center;
    gap: .3rem;
    min-width: 0;
    padding: 0 0 .2rem;
    border: none;
    border-bottom: 2px solid var(--seg-accent);
    background: transparent;
    color: var(--dark-text-dim);
    font-family: var(--font-smallcaps);
    font-size: var(--text-2xs);
    letter-spacing: .06em;
    text-align: left;
    cursor: pointer;
    transition: color var(--t-fast);

    &:hover,
    &:focus-visible { color: var(--dark-text); }

    & .fr-map-glyph { flex-shrink: 0; opacity: .8; }

    & .fr-map-name {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }

  .fr-map-cells {
    display: flex;
    gap: 1px;
    height: 1.75rem;
  }

  .fr-map-cell {
    flex: 1 1 0;
    min-width: 1px;
    padding: 0;
    border: none;
    border-radius: 1px;
    cursor: pointer;
    transition: opacity var(--t-norm), transform var(--t-fast), background var(--t-fast);

    &:hover:not(:disabled) {
      transform: scaleY(1.25);
      background: var(--dark-text);
    }

    &:disabled { cursor: default; }

    &.fr-map-cell--confirmed { background: color-mix(in srgb, var(--gold) 60%, var(--dark-surface)); }
    &.fr-map-cell--partial   { background: color-mix(in srgb, var(--gold) 22%, var(--dark-surface)); }
    &.fr-map-cell--none      { background: color-mix(in srgb, var(--dark-text) 8%, var(--dark-surface)); }
    &.fr-map-cell--lacuna    { background: transparent; outline: 1px dashed var(--dark-border); outline-offset: -1px; }

    &.fr-map-cell--dimmed { opacity: .15; }

    &.fr-map-cell--current {
      background: var(--dark-text);
      transform: scaleY(1.25);
    }
  }

  /* ── Toolbar (rendered inside the page's tool bar) ── */

  .fr-toolbar {
    flex: 1;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: .5rem .75rem;
    min-width: 0;
  }

  .fr-toolbar-end {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: .5rem;
    margin-left: auto;
  }

  .fr-compare {
    font-family: var(--font-smallcaps);
    font-size: var(--text-xs);
    letter-spacing: .05em;
    color: color-mix(in srgb, var(--gold) 75%, var(--dark-text));
    text-decoration: none;
    white-space: nowrap;
    transition: color var(--t-fast);

    &:hover { color: var(--dark-text); }
  }

  .fr-filter-search {
    flex: 1 1 14rem;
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

  .fr-count {
    font-family: var(--font-mono);
    font-size: var(--text-mono);
    color: var(--dark-text-dim);
    white-space: nowrap;
  }

  .fr-filter-action {
    font-family: var(--font-mono);
    font-size: var(--text-mono);
    padding: 2px 8px;
    border: 1px solid var(--dark-border);
    border-radius: var(--radius-sm);
    background: transparent;
    color: var(--dark-text-mid);
    cursor: pointer;
    transition: color var(--t-fast), border-color var(--t-fast);

    &:hover { color: var(--dark-text); border-color: color-mix(in srgb, var(--dark-text) 30%, transparent); }
  }

  /* ── Status dots (status cards) ───────────────────── */

  .fr-legend-dot {
    width: 9px;
    height: 9px;
    border-radius: var(--radius-full);
    border: 1px solid;

    &.fr-legend-dot--confirmed { background: color-mix(in srgb, var(--gold) 45%, transparent); border-color: color-mix(in srgb, var(--gold) 55%, transparent); }
    &.fr-legend-dot--partial   { background: color-mix(in srgb, var(--gold) 18%, transparent); border-color: var(--dark-border); border-style: dashed; }
    &.fr-legend-dot--none      { background: color-mix(in srgb, var(--dark-text) 10%, transparent); border-color: var(--dark-border); }
    &.fr-legend-dot--lacuna    { background: color-mix(in srgb, var(--dark-text) 6%, transparent); border-color: var(--dark-border); border-style: dashed; }
  }

  /* ── Clusters ─────────────────────────────────────── */

  .fr-clusters {
    --fr-chip-min: 7.5rem;

    display: flex;
    flex-direction: column;
    gap: .5rem;
    margin-bottom: 1rem;

    &.fr-clusters--s { --fr-chip-min: 5rem; }
    &.fr-clusters--l { --fr-chip-min: 11rem; }
  }

  .fr-cluster {
    scroll-margin-top: calc(var(--nav-h) + var(--tool-bar-h, 0px) + .5rem);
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
    grid-template-columns: repeat(auto-fill, minmax(var(--fr-chip-min), 1fr));
    gap: .5em;
  }

  .fr-chip {
    font-family: var(--font-mono);
    display: inline-flex;
    flex-direction: column;
    align-items: stretch;
    min-width: 0;
    padding: 0;
    color: var(--dark-text-dim);
    text-decoration: none;
    cursor: pointer;
    transition: transform var(--t-fast), box-shadow var(--t-fast), opacity var(--t-norm);
    border: 1px solid transparent;
    border-radius: var(--radius-md);
    overflow: hidden;
    scroll-margin-block: calc(var(--nav-h) + var(--tool-bar-h, 0px) + .5rem) .5rem;

    &:focus-visible {
      outline: 2px solid var(--gold);
      outline-offset: 2px;
    }

    &.fr-chip--current {
      outline: 2px solid color-mix(in srgb, var(--gold) 80%, var(--dark-text));
      outline-offset: 2px;
      transform: translateY(-3px);
    }

    &:any-link:hover { transform: translateY(-3px); z-index: 1; }

    &:not(:any-link) { cursor: default; }


    &.fr-chip--confirmed {
      background: color-mix(in srgb, var(--gold) 18%, var(--dark-surface));
      border-color: color-mix(in srgb, var(--gold) 45%, transparent);

      &:any-link:hover { box-shadow: 0 2px 8px color-mix(in srgb, var(--gold) 25%, transparent); }
    }

    &.fr-chip--partial {
      background: color-mix(in srgb, var(--gold) 7%, var(--dark-surface));
      border-color: var(--dark-border);
      border-style: dashed;

      &:any-link:hover { box-shadow: 0 2px 6px color-mix(in srgb, var(--dark-text) 12%, transparent); }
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

    /* Clips the zoomed scan so its cropped margins never spill over the caption. */
    & .fr-chip-thumb {
      display: block;
      aspect-ratio: 5 / 6;
      overflow: hidden;
    }

    & .fr-chip-img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center 10%;
      transform: scale(1.25);
    }

    & .fr-chip-label {
      display: block;
      padding: .15rem .25rem;
      font-family: var(--font-mono);
      font-size: var(--text-mono);
      line-height: 1.3;
      text-align: center;
      white-space: nowrap;
      color: var(--dark-text);
    }

    & .fr-chip-name {
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      line-clamp: 2;
      padding: 0 .4rem .35rem;
      font-family: var(--font-serif);
      font-size: var(--text-2xs);
      line-height: 1.3;
      text-align: center;
      overflow: hidden;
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

    .fr-toolbar-end { margin-left: 0; }
  }
</style>

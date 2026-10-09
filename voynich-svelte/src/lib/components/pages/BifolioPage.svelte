<script>
  import { untrack } from 'svelte';
  import { replaceState } from '$app/navigation';
  import { page } from '$app/state';
  import { FOLIO_PAGES, STATS } from '$lib';
  import { getLocale, link, tt } from '$lib/i18n/locale.svelte.js';
  import { pick } from '$lib/i18n/messages.js';
  import Button from '$lib/components/Button.svelte';
  import BifolioViewer from '$lib/components/sections/folios/BifolioViewer.svelte';
  import QuireDiagram from '$lib/components/sections/folios/QuireDiagram.svelte';
  import ReadingOrderPanel from '$lib/components/sections/folios/ReadingOrderPanel.svelte';
  import { bifolioContent } from '$lib/components/sections/folios/bifolio.content.js';
  import {
    bifolioSequence,
    leafSpreads,
    modelCovers,
    pageSides,
    pagesFace,
    quireDiagram,
    readingBooks,
    spreadHas,
  } from '$lib/components/sections/folios/bifolio.data.js';
  import { folioDetailContent } from '$lib/components/sections/folios/folio-detail.content.js';
  import { READING_EVIDENCE, READING_ORDERS } from '$lib/components/sections/folios/reading-order.data.js';

  /**
   * @typedef {import('$lib/components/sections/folios/bifolio.data.js').Bifolio} Bifolio
   * @typedef {import('$lib/components/sections/folios/bifolio.data.js').BifolioSpread} BifolioSpread
   * @typedef {import('$lib/components/sections/folios/bifolio.server.js').BifolioPageMeta} BifolioPageMeta
   * @typedef {import('$lib/components/sections/folios/bifolio.data.js').BifolioView} BifolioView
   * @typedef {import('$lib/components/sections/folios/reading-order.data.js').EvidenceRow} EvidenceRow
   */

  /**
   * @type {{
   *   data: {
   *     bifolio: Bifolio,
   *     bifolios: Bifolio[],
   *     pages: BifolioPageMeta[],
   *   },
   * }}
   */
  let { data } = $props();

  /** @type {BifolioView[]} */
  const VIEWS = ['leaves', 'sheet', 'reading'];
  const DEFAULT_ORDER = READING_ORDERS[0].id;

  const locale = $derived(getLocale());
  const C = $derived(bifolioContent(locale));
  const FD = $derived(folioDetailContent(locale));

  const bifolio = $derived(data.bifolio);
  const quire = $derived(FOLIO_PAGES.find(q => q.q === bifolio.q));
  const leavesLabel = $derived(bifolio.leaves.join(' + '));
  const meta = $derived(Object.fromEntries(data.pages.map(p => [p.id, p])));

  /* ── View + reading order (mirrored into the URL) ── */

  /** @param {string} name */
  const param = name => page.url.searchParams.get(name) ?? '';

  let view = $state(/** @type {BifolioView} */ (untrack(() => VIEWS.find(v => v === param('view')) ?? 'leaves')));
  let orderId = $state(untrack(() => READING_ORDERS.find(o => o.id === param('order'))?.id ?? DEFAULT_ORDER));

  const orders = $derived(READING_ORDERS.filter(o => modelCovers(o, bifolio.q)));
  const order = $derived(orders.find(o => o.id === orderId) ?? orders[0]);
  const books = $derived(readingBooks(order, data.bifolios));
  const spreads = $derived(leafSpreads(books, bifolio.leaves));

  /**
   * Index of the opening that shows the given page (0 if none).
   * @param {string} pageId
   */
  function stepFor(pageId) {
    const target = pageSides(pageId)[0];
    return Math.max(0, target ? spreads.findIndex(s => spreadHas(s, target)) : 0);
  }

  // A ?page=… link (from the folio view) opens the opening that shows that page.
  let step = $state(untrack(() => stepFor(param('page'))));
  $effect.pre(() => {
    void bifolio.id;
    untrack(() => (step = stepFor(param('page'))));
  });

  /** Query string carrying the current view and order (defaults omitted). */
  const query = $derived.by(() => {
    const params = [
      view !== 'leaves' && `view=${view}`,
      orderId !== DEFAULT_ORDER && `order=${orderId}`,
    ].filter(Boolean);
    return params.length ? `?${params.join('&')}` : '';
  });

  /** @param {string} id */
  const bifolioHref = id => link(`/bifolio/${id}`) + query;

  function syncUrl() {
    replaceState(page.url.pathname + query, page.state);
  }

  /** @param {BifolioView} next */
  function setView(next) {
    view = next;
    syncUrl();
  }

  /** @param {string} id */
  function setOrder(id) {
    const anchor = spreads[step];
    orderId = id;
    // Stay on the same page of this bifolio when switching models.
    const target = anchor?.right && bifolio.leaves.includes(anchor.right.leaf) ? anchor.right : anchor?.left;
    step = Math.max(0, target ? spreads.findIndex(s => spreadHas(s, target)) : 0);
    syncUrl();
  }

  /* ── Sequence, quire structure, evidence ── */

  const sequence = $derived(bifolioSequence(books, data.bifolios));
  const seqIndex = $derived(sequence.findIndex(b => b.id === bifolio.id));
  const prev = $derived(seqIndex > 0 ? sequence[seqIndex - 1] : null);
  const next = $derived(seqIndex >= 0 ? sequence[seqIndex + 1] ?? null : null);

  const inQuire = $derived(sequence.filter(b => b.q === bifolio.q));
  const diagram = $derived(quireDiagram(order, books, data.bifolios, bifolio.q));
  const sequenceUnknown = $derived(order.kind === 'singulion' && !order.sequences?.[bifolio.q]);

  /** @type {EvidenceRow[]} */
  const evidence = $derived(
    READING_EVIDENCE
      .filter(item => {
        const leaves = item.leaves ?? (item.pages ?? []).flatMap(p => pageSides(p).map(s => s.leaf));
        return leaves.some(leaf => bifolio.leaves.includes(leaf));
      })
      .map(item => {
        const [a, b] = item.pages ?? [];
        const facing = a && b ? orders.find(o => pagesFace(readingBooks(o, data.bifolios), a, b)) : null;
        return { item, orderId: facing?.id ?? null };
      }),
  );

  let viewerEl = $state(/** @type {HTMLElement | null} */ (null));

  /** @param {EvidenceRow} row */
  function showEvidence({ item, orderId: id }) {
    if (!id || !item.pages) return;
    orderId = id;
    view = 'reading';
    const sides = item.pages.map(p => pageSides(p));
    step = Math.max(0, spreads.findIndex(s => sides.every(list => list.some(side => spreadHas(s, side)))));
    syncUrl();
    viewerEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
</script>

<svelte:head>
  <title>{tt('bifolio.title', { id: bifolio.id, leaves: leavesLabel, brand: `${tt('brand.system')} ${STATS.version}` })}</title>
  <meta name="description" content={tt('bifolio.meta.desc', { id: bifolio.id, leaves: leavesLabel })} />
</svelte:head>

<div class="bifolio-page">
  <header class="bifolio-head">
    <div class="head-title">
      {#if quire}
        <p class="head-kicker">{pick(quire.label, locale)}</p>
      {/if}
      <h1>{C.kicker} {bifolio.id} <span class="head-leaves">{leavesLabel}</span></h1>
    </div>

    <div class="head-controls">
      <div class="segmented" role="group" aria-label={C.viewsAria}>
        {#each VIEWS as v (v)}
          <Button variant="ghost" size="sm" active={view === v} activeVariant="soft" aria-pressed={view === v} onclick={() => setView(v)}>
            {C.views[v]}
          </Button>
        {/each}
      </div>

      {#if orders.length > 1}
        <div class="segmented" role="group" aria-label={C.order}>
          <span class="segmented-label">{C.order}</span>
          {#each orders as o (o.id)}
            <Button
              variant="ghost" size="sm"
              active={o.id === order.id} activeVariant="soft"
              aria-pressed={o.id === order.id}
              title={pick(o.label, locale)}
              onclick={() => setOrder(o.id)}
            >{pick(o.short, locale)}</Button>
          {/each}
        </div>
      {/if}
    </div>

    <p class="head-hint">{C.hints[view]}</p>
  </header>

  <div bind:this={viewerEl} class="viewer-anchor">
    {#key bifolio.id}
      <BifolioViewer leaves={bifolio.leaves} {view} {spreads} bind:step {meta} initialPage={param('page')} />
    {/key}
  </div>

  <div class="bifolio-info">
    <section>
      <h2 class="lbl-xs section-title">{C.sections.pages}</h2>
      <table class="pages">
        <thead>
          <tr>
            <th>{FD.fields.page}</th>
            <th>{FD.fields.subject}</th>
            <th>{FD.fields.languageClass}</th>
            <th>{FD.fields.writerHand}</th>
          </tr>
        </thead>
        <tbody>
          {#each data.pages as p (p.id)}
            <tr>
              <td>
                <span class="pages-id">
                  {#if p.slug}<a href={link('/folio/' + p.slug)}>{p.id}</a>{:else}<span class="pages-lost">{p.id}</span>{/if}
                  <span class="status-dot status-dot--{p.status}" title={tt('status.' + p.status)}></span>
                </span>
              </td>
              <td>{p.label ?? p.subject ?? (p.slug ? '—' : C.lostLeaf)}</td>
              <td>{p.languageClass ?? '—'}</td>
              <td>{p.writerHand ?? '—'}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </section>

    <section>
      <h2 class="lbl-xs section-title">{C.sections.quire}</h2>
      <QuireDiagram
        leaves={diagram.leaves}
        arcs={diagram.arcs}
        currentId={bifolio.id}
        hrefFor={bifolioHref}
        ariaLabel={tt('bifolio.quire.aria', { quire: quire ? pick(quire.label, locale) : bifolio.q })}
        lostLabel={C.quire.lost}
      />
      <p class="quire-note">
        {tt('bifolio.quire.position', { n: inQuire.findIndex(b => b.id === bifolio.id) + 1, total: inQuire.length })}
        {#if order.kind === 'singulion'}
          · {sequenceUnknown ? C.quire.unknown : C.quire.singulion}
        {/if}
      </p>
    </section>

    <ReadingOrderPanel {orders} activeId={order.id} {evidence} onselect={setOrder} onshow={showEvidence} />
  </div>

  {#if prev || next}
    <nav class="bifolio-nav">
      {#if prev}
        <Button variant="ghost" size="lg" href={bifolioHref(prev.id)} rel="prev" aria-label={C.prevBifolio}>
          <span aria-hidden="true">←</span> {prev.id} <span class="nav-leaves">{prev.leaves.join(' + ')}</span>
        </Button>
      {/if}
      {#if next}
        <Button variant="ghost" size="lg" href={bifolioHref(next.id)} rel="next" aria-label={C.nextBifolio} class="nav-next">
          {next.id} <span class="nav-leaves">{next.leaves.join(' + ')}</span> <span aria-hidden="true">→</span>
        </Button>
      {/if}
    </nav>
  {/if}
</div>

<style>
  .bifolio-page {
    min-height: calc(100dvh - var(--nav-h));
    color: var(--dark-text);
    background: var(--dark-bg);
  }

  /* ── Header ───────────────────────────── */
  .bifolio-head {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: 1rem 2rem;
    padding: 1.5rem 1.5rem 0;

    @media (max-width: 768px) { padding-inline: 1rem; }

    & h1 {
      margin: 0;
      font-family: var(--font-display);
      font-size: var(--text-xl);
      font-weight: 500;
      letter-spacing: .03em;
    }
  }

  .head-kicker {
    margin: 0 0 .25rem;
    font-family: var(--font-smallcaps);
    font-size: var(--text-xs);
    letter-spacing: .14em;
    text-transform: uppercase;
    color: var(--dark-text-dim);
  }

  .head-leaves {
    margin-left: .5rem;
    font-family: var(--font-mono);
    font-size: var(--text-base);
    color: var(--dark-text-dim);
  }

  .head-controls {
    display: flex;
    flex-wrap: wrap;
    gap: .75rem 1.25rem;
  }

  .head-hint {
    flex-basis: 100%;
    margin: 0;
    font-size: var(--text-sm);
    color: var(--dark-text-mid);
  }

  .segmented {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 2px;

    & :global(.btn) {
      color: var(--dark-text-dim);
      border-color: color-mix(in srgb, var(--dark-text) 12%, transparent);

      &:hover:not(:disabled) {
        color: white;
        background: color-mix(in srgb, var(--dark-text) 10%, transparent);
      }
    }

    & :global(.btn--active) {
      color: white;
      background: color-mix(in srgb, var(--gold) 28%, transparent);
      border-color: color-mix(in srgb, var(--gold) 60%, white);
    }
  }

  .segmented-label {
    margin-right: .4rem;
    font-family: var(--font-smallcaps);
    font-size: var(--text-xs);
    letter-spacing: .1em;
    color: var(--dark-text-mid);
  }

  .viewer-anchor { scroll-margin-top: var(--nav-h); }

  /* ── Info grid ────────────────────────── */
  .bifolio-info {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(22rem, 100%), 1fr));
    gap: 2rem 2.5rem;
    align-items: start;
    max-width: var(--site-max);
    margin: 0 auto;
    padding: 2rem 1.5rem;
    border-top: 1px solid var(--dark-border);

    @media (max-width: 768px) { padding-inline: 1rem; }

    & > :global(section) { margin-top: 0; }
  }

  .section-title {
    letter-spacing: .2em;
    margin: 0 0 .75rem;
    padding-bottom: .35rem;
    border-bottom: 1px solid var(--dark-border);
  }

  .pages {
    width: 100%;
    border-collapse: collapse;
    font-size: var(--text-xs);

    & th {
      padding: .25rem .5rem .25rem 0;
      font-family: var(--font-smallcaps);
      font-weight: 400;
      letter-spacing: .08em;
      text-align: left;
      color: var(--dark-text-dim);
    }

    & td {
      padding: .3rem .5rem .3rem 0;
      border-top: 1px solid color-mix(in srgb, var(--dark-border) 60%, transparent);
      color: var(--dark-text-dim);
      vertical-align: baseline;
    }

    & a {
      color: var(--dark-text);
      text-decoration: none;
      border-bottom: 1px solid color-mix(in srgb, var(--gold) 60%, transparent);

      &:hover { color: white; border-bottom-color: var(--gold); }
    }
  }

  .pages-id {
    display: inline-flex;
    align-items: center;
    gap: .4rem;
    font-family: var(--font-mono);
    white-space: nowrap;
  }

  .pages-lost { text-decoration: line-through; }

  .status-dot {
    width: .5rem;
    height: .5rem;
    border-radius: var(--radius-full);
    border: 1px solid var(--dark-border);

    &.status-dot--done      { background: var(--gold); }
    &.status-dot--confirmed { background: color-mix(in srgb, var(--gold) 55%, transparent); }
    &.status-dot--partial   { border-style: dashed; border-color: var(--gold); }
  }

  .quire-note {
    margin: .5rem 0 0;
    font-size: var(--text-sm);
    color: var(--dark-text-mid);
  }

  /* ── Prev / next bifolio ──────────────── */
  .bifolio-nav {
    display: flex;
    justify-content: space-between;
    max-width: var(--site-max);
    margin: 0 auto;
    padding: 0 1.5rem 2.5rem;

    & :global(.btn) {
      gap: .4rem;
      color: var(--dark-text-dim);

      &:hover { color: white; background: color-mix(in srgb, var(--dark-text) 8%, transparent); }
    }

    & :global(.nav-next) { margin-left: auto; }
  }

  .nav-leaves {
    font-family: var(--font-mono);
    font-size: var(--text-mono);
    color: var(--dark-text-mid);
  }
</style>

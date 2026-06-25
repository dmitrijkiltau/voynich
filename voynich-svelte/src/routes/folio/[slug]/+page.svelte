<script>
  import FolioDetail from '$lib/components/sections/folios/FolioDetail.svelte';
  import FolioImageViewer from '$lib/components/sections/folios/FolioImageViewer.svelte';
  import { LACUNA, STATS } from '$lib';

  let { data } = $props();

  let panelOpen = $state(false);

  const ST_LABEL = /** @type {Record<string,string>} */ ({
    done:      'übersetzt',
    confirmed: 'analysiert',
    partial:   'transkribiert',
    none:      'nicht erfasst',
    lacuna:    'nicht erhalten',
  });

  /**
   * @param {any} d
   * @param {string} id
   * @returns {'done'|'confirmed'|'partial'|'none'|'lacuna'}
   */
  function deriveStatus(d, id) {
    if (!d) return 'none';
    if (LACUNA.has(id)) return 'lacuna';
    if (d.iconographic) return 'confirmed';
    return 'partial';
  }

  const status = $derived(deriveStatus(data.folioData, data.folioId));
  const imageUrl = $derived(`/folios/images/${data.slug}.webp`);

  function togglePanel() {
    panelOpen = !panelOpen;
  }
</script>

<svelte:head>
  <title>Folio {data.folioId} · Voynich Mapping {STATS.version}</title>
  <meta name="description" content="Voynich-Manuskript Folio {data.folioId} — Transkription, Übersetzung und Analyse." />
</svelte:head>

<div class="app-shell">
  <div class="main-area">
    <FolioImageViewer
      {imageUrl}
      folioId={data.folioId}
      folioData={data.folioData}
      {status}
      statusLabel={ST_LABEL[status]}
      prev={data.prev}
      next={data.next}
    >
      {#snippet children()}
        <button class="ctrl-btn" onclick={togglePanel} title="Analyse-Daten" aria-label="Analyse-Daten anzeigen">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round">
            <path d="M2 4h12M2 8h12M2 12h12" />
          </svg>
        </button>
      {/snippet}
    </FolioImageViewer>

    <div class="detail-panel" class:detail-panel--open={panelOpen}>
      <div class="panel-header">
        <span class="panel-title">Folio {data.folioId} — Analyse</span>
        <button class="panel-close-btn" onclick={togglePanel} aria-label="Schließen">✕</button>
      </div>
      <div class="panel-scroll">
        <FolioDetail folioData={data.folioData} folioId={data.folioId} />
      </div>
    </div>

    {#if panelOpen}
      <!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
      <div class="panel-overlay" onclick={togglePanel} role="button" tabindex="-1" onkeydown={(e) => e.key === 'Escape' && togglePanel()}></div>
    {/if}
  </div>
</div>

<style>
  .app-shell {
    display: grid;
    height: calc(100dvh - 3.3rem);
    grid-template-columns: 1fr;
    grid-template-rows: 1fr;
    overflow: hidden;
  }

  .main-area {
    position: relative;
    overflow: hidden;
    background: #111;
  }

  /* ── Detail Panel ────────────────────── */
  .detail-panel {
    position: absolute;
    top: 0;
    right: 0;
    width: var(--context-panel-w);
    height: 100%;
    background: var(--parch);
    border-left: 1px solid var(--parch-dk);
    z-index: var(--z-sidebar);
    transform: translateX(100%);
    transition: transform var(--t-slower);
    display: flex;
    flex-direction: column;
  }

  .detail-panel.detail-panel--open {
    transform: translateX(0);
  }

  .panel-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: .6rem .75rem;
    border-bottom: 1px solid var(--parch-dk);
    flex-shrink: 0;
  }

  .panel-title {
    font-family: var(--font-display);
    font-size: var(--text-sm);
    color: var(--ink);
    letter-spacing: .04em;
  }

  .panel-close-btn {
    background: none;
    border: none;
    font-size: var(--text-sm);
    color: var(--ink-f);
    cursor: pointer;
    padding: 2px 6px;
    border-radius: var(--radius-sm);
    transition: background var(--t-fast);
  }

  .panel-close-btn:hover {
    background: var(--parch-d);
  }

  .panel-scroll {
    flex: 1;
    overflow-y: auto;
    padding: 1rem .75rem;
  }

  /* ── Overlay ──────────────────────────── */
  .panel-overlay {
    position: absolute;
    inset: 0;
    background: rgba(0,0,0,.3);
    z-index: calc(var(--z-sidebar) - 1);
  }

  /* ── Ctrl button in viewer toolbar ────── */
  .ctrl-btn {
    width: 32px;
    height: 28px;
    display: grid;
    place-content: center;
    background: rgba(0,0,0,.55);
    color: #bbb;
    border: 1px solid rgba(255,255,255,.1);
    border-radius: var(--radius);
    cursor: pointer;
    transition: background var(--t-fast), color var(--t-fast);
    padding: 0;
  }

  .ctrl-btn:hover {
    background: rgba(255,255,255,.15);
    color: #fff;
  }

  .ctrl-btn:focus-visible {
    outline: 2px solid var(--gold);
    outline-offset: 1px;
  }

  @media (max-width: 768px) {
    .detail-panel {
      width: 100%;
    }
  }
</style>

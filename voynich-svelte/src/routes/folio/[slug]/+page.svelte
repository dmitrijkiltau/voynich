<script>
  import ConsensusOverlay from '$lib/components/sections/folios/ConsensusOverlay.svelte';
  import LexiconOverlay from '$lib/components/sections/folios/LexiconOverlay.svelte';
  import RuleOverlay from '$lib/components/sections/folios/RuleOverlay.svelte';
  import FolioDetail from '$lib/components/sections/folios/FolioDetail.svelte';
  import FolioImageViewer from '$lib/components/sections/folios/FolioImageViewer.svelte';
  import Button from '$lib/components/Button.svelte';
  import { LACUNA, STATS } from '$lib';
  import { lexiconCards } from '$lib/lexicon-cards.svelte.js';
  import { ruleCards } from '$lib/rule-cards.svelte.js';

  import { deriveStatus } from '$lib/eva-utils.js';
  import { ST_LABEL } from '$lib/components/sections/folios/folio-register.data.js';

  let { data } = $props();

  let panelOpen = $state(false);
  const STORAGE_OPEN = 'consensusOpen';

  /** @returns {boolean} */
  function readOpen() {
    try { return sessionStorage.getItem(STORAGE_OPEN) === 'true'; }
    catch { return false; }
  }

  let consensusOpen = $state(readOpen());

  const status = $derived(deriveStatus(data.folioData, data.folioId, LACUNA));
  const imageUrl = $derived(`/folios/images/${data.slug}.webp`);

  $effect(() => {
    data.folioId;
    lexiconCards.pruneUnpinned();
    ruleCards.pruneUnpinned();
  });

  /** @param {number} index */
  function cascadePosition(index) {
    return { left: 440 + (index % 6) * 26, top: 110 + (index % 6) * 26 };
  }

  /** @param {number} index */
  function ruleCascadePosition(index) {
    return { left: 520 + (index % 6) * 26, top: 260 + (index % 6) * 26 };
  }

  function togglePanel() {
    panelOpen = !panelOpen;
  }

  function toggleConsensus() {
    consensusOpen = !consensusOpen;
    try { sessionStorage.setItem(STORAGE_OPEN, String(consensusOpen)); }
    catch { /* silent */ }
  }
</script>

<svelte:head>
  <title>Folio {data.folioId} · Voynich Entzifferungssystem {STATS.version}</title>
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
      <Button variant="ghost" size="icon" shape="square" tone="default" onclick={toggleConsensus} title="Konsenstranskription" aria-label="Konsenstranskription einblenden">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="17" y1="10" x2="3" y2="10"/><line x1="21" y1="6" x2="3" y2="6"/><line x1="21" y1="14" x2="3" y2="14"/><line x1="17" y1="18" x2="3" y2="18"/></svg>
      </Button>
      <Button variant="ghost" size="icon" shape="square" tone="default" onclick={togglePanel} title="Analyse-Panel" aria-label="Analyse-Panel öffnen">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="15" y1="3" x2="15" y2="21"/></svg>
      </Button>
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

    {#if consensusOpen}
      <ConsensusOverlay folioData={data.folioData} onClose={() => { consensusOpen = false; try { sessionStorage.setItem(STORAGE_OPEN, 'false'); } catch { /* silent */ } }} />
    {/if}

    {#each lexiconCards.all as card, i (card.id)}
      <LexiconOverlay
        entry={card.entry}
        pinned={card.pinned}
        defaultPosition={cascadePosition(i)}
        onClose={() => lexiconCards.close(card.id)}
        onTogglePin={() => lexiconCards.togglePin(card.id)}
      />
    {/each}

    {#each ruleCards.all as card, i (card.id)}
      <RuleOverlay
        rule={card.entry}
        pinned={card.pinned}
        defaultPosition={ruleCascadePosition(i)}
        onClose={() => ruleCards.close(card.id)}
        onTogglePin={() => ruleCards.togglePin(card.id)}
      />
    {/each}

    {#if panelOpen}
      <button 
        class="panel-overlay" 
        onclick={togglePanel} 
        onkeydown={(e) => e.key === 'Escape' && togglePanel()}
        tabindex="-1"
        aria-label="Schließen"
      ></button>
    {/if}
  </div>
</div>

<style>
  .app-shell {
    display: grid;
    min-height: calc(100dvh - 3.3rem);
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

  @media (max-width: 768px) {
    .detail-panel {
      width: 100%;
    }
  }
</style>

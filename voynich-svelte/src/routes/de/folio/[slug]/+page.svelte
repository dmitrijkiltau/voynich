<script>
  import ConsensusOverlay from '$lib/components/sections/folios/ConsensusOverlay.svelte';
  import LexiconOverlay from '$lib/components/sections/folios/LexiconOverlay.svelte';
  import RuleOverlay from '$lib/components/sections/folios/RuleOverlay.svelte';
  import FolioDetailOverlay from '$lib/components/sections/folios/FolioDetailOverlay.svelte';
  import FolioImageViewer from '$lib/components/sections/folios/FolioImageViewer.svelte';
  import Button from '$lib/components/Button.svelte';
  import { LACUNA, STATS } from '$lib';
  import { lexiconCards } from '$lib/lexicon-cards.svelte.js';
  import { ruleCards } from '$lib/rule-cards.svelte.js';

  import { deriveStatus } from '$lib/eva-utils.js';
  import { ST_LABEL } from '$lib/components/sections/folios/folio-register.data.js';
  import { page } from '$app/stores';
  import { goto } from '$app/navigation';
  import { SvelteURLSearchParams } from 'svelte/reactivity';

  let { data } = $props();

  const STORAGE_OPEN = 'consensusOpen';
  const STORAGE_OPEN_DETAIL = 'folioDetailOpen';

  /** @param {string} key @returns {boolean} */
  function readOpen(key) {
    try { return sessionStorage.getItem(key) === 'true'; }
    catch { return false; }
  }

  let consensusOpen = $state(readOpen(STORAGE_OPEN) || $page.url.searchParams.get('consensus') === '1');
  let folioDetailOpen = $state(readOpen(STORAGE_OPEN_DETAIL));

  // Opening the consensus transcription via ?consensus=1 persists the choice so
  // prev/next folio navigation keeps the overlay open. Runs only when the URL
  // changes, so it can never override a manual in-session toggle.
  $effect(() => {
    if ($page.url.searchParams.get('consensus') === '1') {
      try { sessionStorage.setItem(STORAGE_OPEN, 'true'); }
      catch { /* silent */ }
    }
  });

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

  /**
   * @param {boolean} open
   */
  function setConsensusOpen(open) {
    consensusOpen = open;
    try { sessionStorage.setItem(STORAGE_OPEN, String(open)); }
    catch { /* silent */ }
    if (!open) {
      const params = new SvelteURLSearchParams($page.url.search);
      if (params.get('consensus') === '1') {
        params.delete('consensus');
        const qs = params.toString();
        goto($page.url.pathname + (qs ? `?${qs}` : ''), { replaceState: true });
      }
    }
  }

  function toggleConsensus() {
    setConsensusOpen(!consensusOpen);
  }

  function toggleFolioDetail() {
    folioDetailOpen = !folioDetailOpen;
    try { sessionStorage.setItem(STORAGE_OPEN_DETAIL, String(folioDetailOpen)); }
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
      <Button variant="ghost" size="icon" shape="square" tone="default" onclick={toggleFolioDetail} title="Folio-Details" aria-label="Folio-Details öffnen">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="15" y1="3" x2="15" y2="21"/></svg>
      </Button>
    </FolioImageViewer>

    {#if consensusOpen}
      <ConsensusOverlay folioData={data.folioData} folioId={data.folioId} onClose={() => { setConsensusOpen(false); }} />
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

    {#if folioDetailOpen}
      <FolioDetailOverlay folioData={data.folioData} folioId={data.folioId} onClose={() => { folioDetailOpen = false; try { sessionStorage.setItem(STORAGE_OPEN_DETAIL, 'false'); } catch { /* silent */ } }} />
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
    background: var(--dark-bg);
  }

</style>

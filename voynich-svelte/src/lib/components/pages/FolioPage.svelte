<script>
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { MediaQuery } from 'svelte/reactivity';
  import { LACUNA, STATS } from '$lib';
  import { deriveStatus } from '$lib/eva-utils.js';
  import { link, tt } from '$lib/i18n/locale.svelte.js';
  import { lexiconCards } from '$lib/lexicon-cards.svelte.js';
  import { ruleCards } from '$lib/rule-cards.svelte.js';
  import Button from '$lib/components/Button.svelte';
  import ConsensusOverlay from '$lib/components/sections/folios/ConsensusOverlay.svelte';
  import FolioDetail from '$lib/components/sections/folios/FolioDetail.svelte';
  import FolioImageViewer from '$lib/components/sections/folios/FolioImageViewer.svelte';
  import { folioImageName } from '$lib/components/sections/folios/folio.data.js';
  import LexiconOverlay from '$lib/components/sections/folios/LexiconOverlay.svelte';
  import RuleOverlay from '$lib/components/sections/folios/RuleOverlay.svelte';

  /**
   * @typedef {{ href: string, label: string }} NavLink
   */

  /**
   * @type {{
   *   data: {
   *     folioData: any,
   *     folioId: string,
   *     slug: string,
   *     prev: NavLink | null,
   *     next: NavLink | null,
   *   },
   * }}
   */
  let { data } = $props();

  const CONSENSUS_STORAGE_KEY = 'consensusOpen';
  const CASCADE_STEPS = 6;
  const CASCADE_OFFSET = 26;
  const LEXICON_CARD_ORIGIN = { left: 440, top: 110 };
  const RULE_CARD_ORIGIN = { left: 520, top: 260 };

  // Keep in sync with the compact breakpoint in the component styles. On compact
  // screens the details leave the pan layer and follow the viewer in page flow.
  const compact = new MediaQuery('max-width: 768px');

  const status = $derived(deriveStatus(data.folioData, data.folioId, LACUNA));
  const imageUrl = $derived(`/folios/images/${folioImageName(data.folioId)}.webp`);
  const bifolioHref = $derived(
    data.folioData?.bifolio?.id ? link(`/bifolio/${data.folioData.bifolio.id}?page=${data.folioId}`) : null,
  );

  /* ── Consensus overlay ───────────────── */

  /** @returns {boolean} */
  function readConsensusOpen() {
    try { return sessionStorage.getItem(CONSENSUS_STORAGE_KEY) === 'true'; }
    catch { return false; }
  }

  /** @param {boolean} open */
  function persistConsensusOpen(open) {
    try { sessionStorage.setItem(CONSENSUS_STORAGE_KEY, String(open)); }
    catch { /* storage unavailable */ }
  }

  let consensusOpen = $state(readConsensusOpen() || page.url.searchParams.get('consensus') === '1');

  // Opening the consensus transcription via ?consensus=1 persists the choice so
  // prev/next folio navigation keeps the overlay open. Runs only when the URL
  // changes, so it can never override a manual in-session toggle.
  $effect(() => {
    if (page.url.searchParams.get('consensus') === '1') persistConsensusOpen(true);
  });

  /** @param {boolean} open */
  function setConsensusOpen(open) {
    consensusOpen = open;
    persistConsensusOpen(open);
    if (!open && page.url.searchParams.has('consensus')) {
      const url = new URL(page.url);
      url.searchParams.delete('consensus');
      goto(url, { replaceState: true, noScroll: true, keepFocus: true });
    }
  }

  /* ── Lexicon / rule cards ────────────── */

  // Unpinned cards belong to the folio they were opened on.
  $effect(() => {
    void data.folioId;
    lexiconCards.pruneUnpinned();
    ruleCards.pruneUnpinned();
  });

  /**
   * Staggers stacked cards so each new one stays visible.
   * @param {number} index
   * @param {{ left: number, top: number }} origin
   */
  function cascade(index, origin) {
    const offset = (index % CASCADE_STEPS) * CASCADE_OFFSET;
    return { left: origin.left + offset, top: origin.top + offset };
  }
</script>

<svelte:head>
  <title>{tt('folio.title', { id: data.folioId, brand: `${tt('brand.system')} ${STATS.version}` })}</title>
  <meta name="description" content={tt('folio.meta.desc', { id: data.folioId })} />
</svelte:head>

{#snippet details()}
  <FolioDetail folioData={data.folioData} folioId={data.folioId} />
{/snippet}

<div class="folio-page">
  <FolioImageViewer
    {imageUrl}
    folioId={data.folioId}
    folioData={data.folioData}
    {status}
    prev={data.prev}
    next={data.next}
    side={compact.current ? undefined : details}
  >
    <Button
      variant="ghost" size="icon" shape="square"
      active={consensusOpen} activeVariant="soft"
      onclick={() => setConsensusOpen(!consensusOpen)}
      title={tt('folio.consensus')}
      aria-label={tt('folio.consensus.aria')}
      aria-pressed={consensusOpen}
    >
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="17" y1="10" x2="3" y2="10"/><line x1="21" y1="6" x2="3" y2="6"/><line x1="21" y1="14" x2="3" y2="14"/><line x1="17" y1="18" x2="3" y2="18"/></svg>
    </Button>
    {#if bifolioHref}
      <Button
        variant="ghost" size="icon" shape="square"
        href={bifolioHref}
        title={tt('folio.bifolio')}
        aria-label={tt('folio.bifolio')}
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/></svg>
      </Button>
    {/if}
  </FolioImageViewer>

  {#if compact.current}
    <aside class="folio-details" aria-label={tt('folio.details')}>
      {@render details()}
    </aside>
  {/if}
</div>

{#if consensusOpen}
  <ConsensusOverlay folioData={data.folioData} folioId={data.folioId} onClose={() => setConsensusOpen(false)} />
{/if}

{#each lexiconCards.all as card, i (card.id)}
  <LexiconOverlay
    entry={card.entry}
    pinned={card.pinned}
    defaultPosition={cascade(i, LEXICON_CARD_ORIGIN)}
    onClose={() => lexiconCards.close(card.id)}
    onTogglePin={() => lexiconCards.togglePin(card.id)}
  />
{/each}

{#each ruleCards.all as card, i (card.id)}
  <RuleOverlay
    rule={card.entry}
    pinned={card.pinned}
    defaultPosition={cascade(i, RULE_CARD_ORIGIN)}
    onClose={() => ruleCards.close(card.id)}
    onTogglePin={() => ruleCards.togglePin(card.id)}
  />
{/each}

<style>
  .folio-page {
    display: grid;
    grid-template-rows: 1fr;
    min-height: calc(100dvh - var(--nav-h));
    background: var(--dark-bg);

    /* Compact: viewer on top (leaving room to scroll on to the details), details below. */
    @media (max-width: 768px) {
      grid-template-rows: 70svh auto;
      min-height: 0;
    }
  }

  .folio-details {
    padding: 1.5rem 1rem 3rem;
    border-top: 1px solid var(--dark-border);
  }
</style>

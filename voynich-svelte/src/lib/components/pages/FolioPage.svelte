<script>
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { MediaQuery } from 'svelte/reactivity';
  import { LACUNA, STATS } from '$lib';
  import { deriveStatus } from '$lib/eva-utils.js';
  import { link, tt } from '$lib/i18n/locale.svelte.js';
  import Button from '$lib/components/Button.svelte';
  import ConsensusOverlay from '$lib/components/sections/folios/ConsensusOverlay.svelte';
  import FolioDetail from '$lib/components/sections/folios/FolioDetail.svelte';
  import FolioImageViewer from '$lib/components/sections/folios/FolioImageViewer.svelte';
  import { folioImageName } from '$lib/components/sections/folios/folio.data.js';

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

  // Keep in sync with the compact breakpoint in the component styles. On compact
  // screens the details leave the pan layer and follow the viewer in page flow.
  const compact = new MediaQuery('max-width: 768px');

  const status = $derived(deriveStatus(data.folioData, data.folioId, LACUNA));
  const imageUrl = $derived(`/folios/images/${folioImageName(data.folioId)}.webp`);
  const bifolioHref = $derived(
    data.folioData?.bifolio?.id ? link(`/bifolio/${data.folioData.bifolio.id}?page=${data.folioId}`) : null,
  );

  /* ── Consensus overlay and archive toggle ─ */

  // Both are session switches with the same behaviour: opening one through its URL
  // parameter (?consensus=1, ?archive=1) persists the choice, so prev/next folio
  // navigation keeps it on.

  /** @typedef {{ param: string, storageKey: string }} Toggle */

  /** @type {Toggle} */
  const CONSENSUS = { param: 'consensus', storageKey: 'consensusOpen' };
  /** @type {Toggle} the content of the archived Hebrew reading model, off by default */
  const ARCHIVE = { param: 'archive', storageKey: 'archiveOpen' };

  /** @param {Toggle} toggle @returns {boolean} */
  function readStored({ storageKey }) {
    try { return sessionStorage.getItem(storageKey) === 'true'; }
    catch { return false; }
  }

  /** @param {Toggle} toggle @param {boolean} open */
  function persist({ storageKey }, open) {
    try { sessionStorage.setItem(storageKey, String(open)); }
    catch { /* storage unavailable */ }
  }

  /** @param {Toggle} toggle */
  const requested = ({ param }) => page.url.searchParams.get(param) === '1';

  let consensusOpen = $state(readStored(CONSENSUS) || requested(CONSENSUS));
  let archiveOpen = $state(readStored(ARCHIVE) || requested(ARCHIVE));

  // Runs only when the URL changes, so it can never override a manual in-session toggle.
  $effect(() => {
    if (requested(CONSENSUS)) {
      consensusOpen = true;
      persist(CONSENSUS, true);
    }
    if (requested(ARCHIVE)) {
      archiveOpen = true;
      persist(ARCHIVE, true);
    }
  });

  /** Drops the URL parameter of a switched-off toggle. @param {Toggle} toggle */
  function dropParam({ param }) {
    if (!page.url.searchParams.has(param)) return;
    const url = new URL(page.url);
    url.searchParams.delete(param);
    goto(url, { replaceState: true, noScroll: true, keepFocus: true });
  }

  /** @param {boolean} open */
  function setConsensusOpen(open) {
    consensusOpen = open;
    persist(CONSENSUS, open);
    if (!open) dropParam(CONSENSUS);
  }

  /** @param {boolean} open */
  function setArchiveOpen(open) {
    archiveOpen = open;
    persist(ARCHIVE, open);
    if (!open) dropParam(ARCHIVE);
  }
</script>

<svelte:head>
  <title>{tt('folio.title', { id: data.folioId, brand: `${tt('brand.system')} ${STATS.version}` })}</title>
  <meta name="description" content={tt('folio.meta.desc', { id: data.folioId })} />
</svelte:head>

{#snippet details()}
  <FolioDetail folioData={data.folioData} folioId={data.folioId} showArchive={archiveOpen} />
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
    <Button
      variant="ghost" size="icon" shape="square"
      active={archiveOpen} activeVariant="soft"
      onclick={() => setArchiveOpen(!archiveOpen)}
      title={tt('folio.archive')}
      aria-label={tt('folio.archive.aria')}
      aria-pressed={archiveOpen}
    >
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="5" rx="1"/><path d="M5 8v11a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8"/><line x1="10" y1="12" x2="14" y2="12"/></svg>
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
  <ConsensusOverlay folioData={data.folioData} folioId={data.folioId} showArchive={archiveOpen} onClose={() => setConsensusOpen(false)} />
{/if}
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

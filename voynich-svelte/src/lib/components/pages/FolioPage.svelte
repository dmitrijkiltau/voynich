<script>
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { LACUNA, STATS } from '$lib';
  import { deriveStatus } from '$lib/eva-utils.js';
  import { link, tt } from '$lib/i18n/locale.svelte.js';
  import Button from '$lib/components/Button.svelte';
  import FolioDetail from '$lib/components/sections/folios/FolioDetail.svelte';
  import FolioImageViewer from '$lib/components/sections/folios/FolioImageViewer.svelte';
  import FolioPaintLayer from '$lib/components/sections/folios/FolioPaintLayer.svelte';
  import FolioTextLayer from '$lib/components/sections/folios/FolioTextLayer.svelte';
  import { hasWordBoxes } from '$lib/components/sections/folios/word-boxes.utils.js';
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

  const status = $derived(deriveStatus(data.folioData, data.folioId, LACUNA));
  const imageUrl = $derived(`/folios/images/${folioImageName(data.folioId)}.webp`);
  const bifolioHref = $derived(
    data.folioData?.bifolio?.id ? link(`/bifolio/${data.folioData.bifolio.id}?page=${data.folioId}`) : null,
  );

  /* ── Layers and archive toggle ───────── */

  // All are session switches with the same behaviour: a choice is persisted, so
  // prev/next folio navigation keeps it, and opening a page through a switch's URL
  // parameter (?consensus=1, ?voynich=1, ?paint=1, ?archive=1) turns it on.

  /** @typedef {'transcription' | 'voynich' | 'morphology' | 'paint' | 'archive'} ToggleId */
  /** @typedef {{ param?: string, storageKey: string, initial: boolean }} Toggle */

  /** @type {Record<ToggleId, Toggle>} */
  const TOGGLES = {
    transcription: { param: 'consensus', storageKey: 'consensusOpen', initial: false },
    voynich: { param: 'voynich', storageKey: 'voynichLayer', initial: false },
    morphology: { storageKey: 'morphologyLayer', initial: true },
    paint: { param: 'paint', storageKey: 'paintLayer', initial: false },
    // The content of the archived Hebrew reading model.
    archive: { param: 'archive', storageKey: 'archiveOpen', initial: false },
  };
  const TOGGLE_IDS = /** @type {ToggleId[]} */ (Object.keys(TOGGLES));

  /** @param {Toggle} toggle @returns {boolean} */
  function readStored({ storageKey, initial }) {
    try {
      const stored = sessionStorage.getItem(storageKey);
      return stored === null ? initial : stored === 'true';
    } catch { return initial; }
  }

  /** @param {Toggle} toggle @param {boolean} on */
  function persist({ storageKey }, on) {
    try { sessionStorage.setItem(storageKey, String(on)); }
    catch { /* storage unavailable */ }
  }

  /** @param {Toggle} toggle */
  const requested = ({ param }) => !!param && page.url.searchParams.get(param) === '1';

  let on = $state(
    /** @type {Record<ToggleId, boolean>} */ (
      Object.fromEntries(TOGGLE_IDS.map(id => [id, requested(TOGGLES[id]) || readStored(TOGGLES[id])]))
    )
  );

  // Runs only when the URL changes, so it can never override a manual in-session toggle.
  $effect(() => {
    for (const id of TOGGLE_IDS) {
      if (!requested(TOGGLES[id])) continue;
      on[id] = true;
      persist(TOGGLES[id], true);
    }
  });

  /** Drops the URL parameter of a switched-off toggle. @param {Toggle} toggle */
  function dropParam({ param }) {
    if (!param || !page.url.searchParams.has(param)) return;
    const url = new URL(page.url);
    url.searchParams.delete(param);
    goto(url, { replaceState: true, noScroll: true, keepFocus: true });
  }

  /** @param {ToggleId} id */
  function flip(id) {
    on[id] = !on[id];
    persist(TOGGLES[id], on[id]);
    if (!on[id]) dropParam(TOGGLES[id]);
  }

  /* Opacity of the sheet under the text and paint layers, in percent; kept for the session. */
  const OPACITY_KEY = 'sheetOpacity';

  function readOpacity() {
    try { return Number(sessionStorage.getItem(OPACITY_KEY) ?? 80); }
    catch { return 80; }
  }

  let opacity = $state(readOpacity());

  /** @param {number} value */
  function setOpacity(value) {
    opacity = value;
    try { sessionStorage.setItem(OPACITY_KEY, String(value)); }
    catch { /* storage unavailable */ }
  }

  const hasText = $derived(Object.keys(data.folioData?.transcriptions?.paragraphs ?? {}).length > 0);
  const hasMarkers = $derived(
    (data.folioData?.overlays ?? []).some(/** @param {{ type: string }} o */ o => o.type === 'morphology'),
  );
  const showText = $derived(hasText && (on.transcription || on.voynich));
  const hasPaint = $derived(!!data.folioData?.imageAnalysis?.paint);
  const showPaint = $derived(hasPaint && on.paint);
  const showSheet = $derived(showText || showPaint);

  const layers = $derived(
    /** @type {const} */ ([
      ['transcription', hasText, 'layer.noText'],
      ['voynich', hasText, 'layer.noText'],
      ['morphology', hasMarkers, 'layer.noMarkers'],
      ['paint', hasPaint, 'layer.noPaint'],
    ]).map(([id, available, missing]) => {
      const label = tt(`layer.${id}`);
      return {
        id,
        label,
        active: on[id],
        disabled: !available,
        title: available ? tt(on[id] ? 'layer.hide' : 'layer.show', { layer: label }) : tt(missing),
      };
    }),
  );

  const notes = $derived([
    ...(showText
      ? [
          tt(hasWordBoxes(data.folioId) ? 'layer.credit' : 'layer.noPositions'),
          ...(on.voynich ? [tt('font.credit')] : []),
          ...(on.transcription && on.archive ? [tt('layer.archiveNote')] : []),
        ]
      : []),
    ...(showPaint ? [tt('layer.paintNote')] : []),
  ]);
</script>

<svelte:head>
  <title>{tt('folio.title', { id: data.folioId, brand: `${tt('brand.system')} ${STATS.version}` })}</title>
  <meta name="description" content={tt('folio.meta.desc', { id: data.folioId })} />
</svelte:head>

{#snippet scanSheets(/** @type {{ width: number, height: number }} */ imageSize)}
  {#if showPaint}
    <FolioPaintLayer folioId={data.folioId} frame={data.folioData.imageAnalysis.paint.frame} {imageSize} {opacity} />
  {/if}
  {#if showText}
    <FolioTextLayer
      folioData={data.folioData}
      folioId={data.folioId}
      {imageSize}
      transcription={on.transcription}
      voynich={on.voynich}
      showArchive={on.archive}
      {opacity}
    />
  {/if}
{/snippet}

{#snippet sheetSettings()}
  <label class="sheet-opacity">
    <span>{tt('layer.opacity')}</span>
    <input type="range" min="0" max="100" step="5" value={opacity} oninput={e => setOpacity(e.currentTarget.valueAsNumber)} />
    <output>{opacity}%</output>
  </label>
{/snippet}

<div class="folio-page">
  <FolioImageViewer
    {imageUrl}
    folioId={data.folioId}
    folioData={data.folioData}
    {status}
    prev={data.prev}
    next={data.next}
    {layers}
    onToggleLayer={id => flip(/** @type {ToggleId} */ (id))}
    {notes}
    settings={showSheet ? sheetSettings : undefined}
    sheet={showSheet ? scanSheets : undefined}
  >
    <Button
      variant="ghost" size="icon" shape="square"
      active={on.archive} activeVariant="soft"
      onclick={() => flip('archive')}
      title={tt('folio.archive')}
      aria-label={tt('folio.archive.aria')}
      aria-pressed={on.archive}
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

  <aside class="folio-details" aria-label={tt('folio.details')}>
    <FolioDetail folioData={data.folioData} folioId={data.folioId} showArchive={on.archive} />
  </aside>
</div>

<style>
  /* The scan is the page. Compact (phones, tablets in portrait): the viewer takes
     the screen and a strip of the details peeks below it. Wide: the details scroll
     in their own column beside the viewer. */
  .folio-page {
    display: grid;
    grid-template-rows: max(22rem, calc(100svh - var(--nav-h) - 3rem)) auto;
    background: var(--dark-bg);

    @media (min-width: 1024px) {
      grid-template-rows: none;
      grid-template-columns: minmax(0, 1fr) var(--folio-panel-w);
      height: calc(100dvh - var(--nav-h));
    }
  }

  /* Sits at the end of the viewer's switch row. */
  .sheet-opacity {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    gap: .4rem;
    padding: 0 .4rem;
    font-family: var(--font-mono);
    font-size: var(--text-mono);
    color: var(--dark-text-dim);

    & input {
      width: 6rem;
      accent-color: var(--gold);
      cursor: pointer;
    }

    & output {
      min-width: 4ch;
      text-align: right;
    }
  }

  .folio-details {
    padding: 1.5rem 1rem 3rem;
    border-top: 1px solid var(--dark-border);

    @media (min-width: 1024px) {
      min-height: 0;
      overflow-y: auto;
      overscroll-behavior: contain;
      padding: 1.25rem 1.5rem 3rem;
      border-top: none;
      border-left: 1px solid var(--dark-border);
      scrollbar-color: var(--dark-border) transparent;
    }
  }
</style>

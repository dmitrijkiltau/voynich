<script>
  import FolioOverlay from './FolioOverlay.svelte';

  /**
   * @type {{
   *   imageUrl: string,
   *   folioId: string,
   *   folioData: any,
   *   status: string,
   *   statusLabel: string,
   *   prev: { href: string, label: string } | null,
   *   next: { href: string, label: string } | null,
   *   children?: import('svelte').Snippet,
   * }}
   */
  let {
    imageUrl = '',
    folioId = '',
    folioData = null,
    status = '',
    statusLabel = '',
    prev = null,
    next = null,
    children,
  } = $props();

  const MIN_ZOOM = 0.25;
  const MAX_ZOOM = 10;

  let zoom = $state(1);
  let panX = $state(0);
  let panY = $state(0);
  let isDragging = $state(false);
  let imageLoaded = $state(false);
  let imageFailed = $state(false);
  let fullscreen = $state(false);

  let canvasEl = $state(/** @type {HTMLElement|null} */ (null));
  let imageEl = $state(/** @type {HTMLImageElement|null} */ (null));

  /** @type {{ x: number, y: number }} */
  let dragStart = $state({ x: 0, y: 0 });
  /** @type {{ x: number, y: number }} */
  let dragPan = $state({ x: 0, y: 0 });

  const overlays = $derived(folioData?.overlays ?? []);

  const overlayDescriptions = $derived.by(() => {
    /** @type {Record<string, string>} */
    const result = {};
    const pm = folioData?.iconographic?.plantMorphology ?? {};
    for (const o of overlays) {
      if (pm[o.id]) result[o.id] = pm[o.id];
      else if (o.desc) result[o.id] = o.desc;
    }
    return result;
  });

  const ST_LABEL = /** @type {Record<string,string>} */ ({
    done:      'übersetzt',
    confirmed: 'analysiert',
    partial:   'transkribiert',
    none:      'nicht erfasst',
    lacuna:    'nicht erhalten',
  });

  const plantName = $derived(folioData?.analysis?.contentLabel ?? '');

  function fitToScreen() {
    requestAnimationFrame(() => {
      if (!canvasEl || !imageEl) return;
      const cw = canvasEl.clientWidth;
      const ch = canvasEl.clientHeight;
      const iw = imageEl.naturalWidth;
      const ih = imageEl.naturalHeight;
      if (!cw || !ch || !iw || !ih) return;
      const z = Math.min(cw / iw, ch / ih, 1.5);
      zoom = z;
      panX = (cw - iw * z) / 2;
      panY = (ch - ih * z) / 2;
    });
  }

  /** @param {number} cx @param {number} cy @param {number} factor */
  function zoomAtPoint(cx, cy, factor) {
    if (!canvasEl) return;
    const rect = canvasEl.getBoundingClientRect();
    const cxRel = cx - rect.left;
    const cyRel = cy - rect.top;
    const imgX = (cxRel - panX) / zoom;
    const imgY = (cyRel - panY) / zoom;
    const newZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom * factor));
    panX = cxRel - imgX * newZoom;
    panY = cyRel - imgY * newZoom;
    zoom = newZoom;
  }

  /** @param {WheelEvent} e */
  function onWheel(e) {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
    zoomAtPoint(e.clientX, e.clientY, factor);
  }

  /** @param {PointerEvent} e */
  function onPointerDown(e) {
    if (e.button !== 0) return;
    isDragging = true;
    dragStart = { x: e.clientX, y: e.clientY };
    dragPan = { x: panX, y: panY };
    if (e.currentTarget instanceof Element) {
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  }

  /** @param {PointerEvent} e */
  function onPointerMove(e) {
    if (!isDragging) return;
    panX = dragPan.x + (e.clientX - dragStart.x);
    panY = dragPan.y + (e.clientY - dragStart.y);
  }

  function onPointerUp() {
    isDragging = false;
  }

  /** @param {MouseEvent} e */
  function onDblClick(e) {
    zoomAtPoint(e.clientX, e.clientY, 2);
  }

  function zoomIn() {
    if (!canvasEl) return;
    const rect = canvasEl.getBoundingClientRect();
    zoomAtPoint(rect.left + rect.width / 2, rect.top + rect.height / 2, 1.4);
  }

  function zoomOut() {
    if (!canvasEl) return;
    const rect = canvasEl.getBoundingClientRect();
    zoomAtPoint(rect.left + rect.width / 2, rect.top + rect.height / 2, 1 / 1.4);
  }

  function resetView() {
    fitToScreen();
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      canvasEl?.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  }

  $effect(() => {
    if (document.fullscreenElement === canvasEl) {
      fullscreen = true;
    } else {
      fullscreen = false;
    }
  });

  $effect(() => {
    const el = imageEl;
    if (el) {
      const handler = () => fitToScreen();
      el.addEventListener('load', handler);
      return () => el.removeEventListener('load', handler);
    }
  });

  function onImageLoad() {
    imageLoaded = true;
    imageFailed = false;
  }

  function onImageError() {
    imageLoaded = false;
    imageFailed = true;
  }
</script>

<div class="viewer-wrapper" class:viewer-wrapper--fullscreen={fullscreen}>
  <div class="viewer-canvas" bind:this={canvasEl}>
    {#if imageFailed}
      <div class="viewer-fallback">
        <span class="fallback-id">{folioId}</span>
        <span class="fallback-msg">Folio-Bild nicht verfügbar</span>
      </div>
    {/if}

    <div
      class="viewer-canvas-inner"
      class:cursor-grab={!isDragging}
      class:cursor-grabbing={isDragging}
      role="img"
      aria-label="Folio {folioId}"
      tabindex="-1"
      onwheel={onWheel}
      onpointerdown={onPointerDown}
      onpointermove={onPointerMove}
      onpointerup={onPointerUp}
      onpointercancel={onPointerUp}
      ondblclick={onDblClick}
    >
      {#if imageUrl}
        <img
          bind:this={imageEl}
          src={imageUrl}
          alt="Folio {folioId}"
          class="folio-image"
          style="transform: translate({panX}px, {panY}px) scale({zoom}); transform-origin: 0 0;"
          class:loaded={imageLoaded}
          onload={onImageLoad}
          onerror={onImageError}
          draggable="false"
        />
      {/if}

      {#if imageLoaded}
        <div
          class="overlays-layer"
          style="transform: translate({panX}px, {panY}px) scale({zoom}); transform-origin: 0 0;"
        >
          {#each overlays as overlay (overlay.id)}
            <FolioOverlay
              overlay={overlay}
              description={overlayDescriptions[overlay.id] ?? ''}
            />
          {/each}
        </div>
      {/if}
    </div>

    {#if imageLoaded || imageFailed}
      <div class="viewer-info-bar">
        <span class="vi-folio-id">{folioId}</span>
        {#if status}
          <span class="status-badge status-badge--{status}">{statusLabel || (ST_LABEL[status] ?? status)}</span>
        {/if}
        {#if plantName}
          <span class="vi-plant-name">{plantName}</span>
        {/if}
        {#if folioData?.analysis?.confidenceStars}
          <span class="vi-stars">{folioData.analysis.confidenceStars}★</span>
        {/if}
      </div>
    {/if}

    {#if imageLoaded || imageFailed}
      <div class="viewer-controls">
        <button class="ctrl-btn" onclick={zoomOut} title="Herauszoomen" aria-label="Herauszoomen">−</button>
        <button class="ctrl-btn" onclick={zoomIn} title="Hineinzoomen" aria-label="Hineinzoomen">+</button>
        <button class="ctrl-btn" onclick={resetView} title="Zurücksetzen" aria-label="Ansicht zurücksetzen">↺</button>
        <button class="ctrl-btn" onclick={toggleFullscreen} title="Vollbild" aria-label="Vollbild umschalten">
          {fullscreen ? '⛶' : '⛶'}
        </button>
        {#if children}
          {@render children()}
        {/if}
      </div>
    {/if}

    {#if (imageLoaded || imageFailed) && (prev || next)}
      <div class="viewer-nav">
        {#if prev}
          <a href={prev.href} class="nav-btn nav-btn--prev" rel="prev" aria-label={prev.label}>
            <span class="nav-arrow">←</span>
            <span class="nav-label">{prev.label}</span>
          </a>
        {:else}
          <span></span>
        {/if}
        {#if next}
          <a href={next.href} class="nav-btn nav-btn--next" rel="next" aria-label={next.label}>
            <span class="nav-label">{next.label}</span>
            <span class="nav-arrow">→</span>
          </a>
        {:else}
          <span></span>
        {/if}
      </div>
    {/if}
  </div>
</div>

<style>
  .viewer-wrapper {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    background: #111;
    position: relative;
    overflow: hidden;
  }

  .viewer-wrapper--fullscreen {
    position: fixed;
    inset: 0;
    z-index: 9999;
  }

  .viewer-canvas {
    flex: 1;
    position: relative;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #111;
  }

  .viewer-canvas-inner {
    position: absolute;
    inset: 0;
    overflow: hidden;
  }

  .cursor-grab { cursor: grab; }
  .cursor-grabbing { cursor: grabbing; }

  .folio-image {
    position: absolute;
    top: 0;
    left: 0;
    display: block;
    max-width: none;
    opacity: 0;
    transition: opacity .2s;
    user-select: none;
    -webkit-user-drag: none;
    pointer-events: none;
  }

  .folio-image.loaded {
    opacity: 1;
  }

  .overlays-layer {
    position: absolute;
    top: 0;
    left: 0;
    width: 0;
    height: 0;
    pointer-events: none;
  }

  /* ── Fallback ────────────────────────── */
  .viewer-fallback {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: .5rem;
    color: #888;
    font-family: var(--font-display);
    z-index: 10;
  }

  .fallback-id {
    font-size: 3rem;
    letter-spacing: .06em;
  }

  .fallback-msg {
    font-size: var(--text-sm);
    font-family: var(--font-mono);
    color: #555;
  }

  /* ── Info Bar ─────────────────────────── */
  .viewer-info-bar {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    display: flex;
    align-items: center;
    gap: .5rem;
    padding: .5rem .75rem;
    background: linear-gradient(180deg, rgba(0,0,0,.6) 0%, transparent 100%);
    z-index: 50;
    pointer-events: none;
  }

  .vi-folio-id {
    font-family: var(--font-display);
    font-size: var(--text-lg);
    color: #ddd;
    letter-spacing: .04em;
  }

  .vi-plant-name {
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    color: #aaa;
    margin-left: .25rem;
  }

  .vi-stars {
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    color: var(--gold);
    margin-left: auto;
  }

  .status-badge {
    font-family: var(--font-mono);
    font-size: var(--text-2xs);
    padding: 1px 6px;
    border-radius: var(--radius-sm);
    flex-shrink: 0;
  }

  .status-badge--done      { background: color-mix(in srgb, var(--gold) 40%, transparent); border: 1px solid color-mix(in srgb, var(--gold) 70%, transparent); color: #ddd; font-weight: 600; }
  .status-badge--confirmed { background: color-mix(in srgb, var(--gold) 22%, transparent); border: 1px solid color-mix(in srgb, var(--gold) 50%, transparent); color: #ccc; }
  .status-badge--partial   { background: color-mix(in srgb, var(--gold) 8%, transparent); border: 1px dashed #555; color: #999; }
  .status-badge--none      { background: rgba(255,255,255,.08); border: 1px solid #444; color: #888; }
  .status-badge--lacuna    { background: rgba(255,255,255,.05); border: 1px solid #333; color: #666; }

  /* ── Controls ─────────────────────────── */
  .viewer-controls {
    position: absolute;
    bottom: 3.5rem;
    right: .75rem;
    display: flex;
    gap: 2px;
    z-index: 50;
  }

  .ctrl-btn {
    width: 32px;
    height: 28px;
    display: grid;
    place-content: center;
    font-family: var(--font-mono);
    font-size: var(--text-sm);
    background: rgba(0,0,0,.55);
    color: #bbb;
    border: 1px solid rgba(255,255,255,.1);
    border-radius: var(--radius);
    cursor: pointer;
    transition: background var(--t-fast), color var(--t-fast);
    padding: 0;
    line-height: 1;
  }

  .ctrl-btn:hover {
    background: rgba(255,255,255,.15);
    color: #fff;
  }

  .ctrl-btn:focus-visible {
    outline: 2px solid var(--gold);
    outline-offset: 1px;
  }

  /* ── Nav ──────────────────────────────── */
  .viewer-nav {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    display: flex;
    justify-content: space-between;
    padding: .5rem .75rem;
    background: linear-gradient(0deg, rgba(0,0,0,.6) 0%, transparent 100%);
    z-index: 50;
  }

  .nav-btn {
    display: flex;
    align-items: center;
    gap: .4rem;
    text-decoration: none;
    color: #bbb;
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    padding: .3rem .5rem;
    border-radius: var(--radius);
    transition: color var(--t-fast), background var(--t-fast);
  }

  .nav-btn:hover {
    color: #fff;
    background: rgba(255,255,255,.08);
  }

  .nav-arrow {
    font-size: var(--text-sm);
    line-height: 1;
  }
</style>

<script>
  import FolioOverlay from './FolioOverlay.svelte';
  import DrawingLayer from './DrawingLayer.svelte';
  import DrawingToolbar from './DrawingToolbar.svelte';
  import { createDrawingStore } from './drawing-store.svelte.js';
  import Button from '$lib/components/Button.svelte';
  import { goto } from '$app/navigation';
  import { tt } from '$lib/i18n/locale.svelte.js';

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
   *   side?: import('svelte').Snippet,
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
    side,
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
  let detailEl = $state(/** @type {HTMLElement|null} */ (null));

  /** @type {{ x: number, y: number }} */
  let dragStart = $state({ x: 0, y: 0 });
  /** @type {{ x: number, y: number }} */
  let dragPan = $state({ x: 0, y: 0 });

  /* ── Pinch zoom ──────────────────────── */
  /** @type {Map<number, { x: number, y: number }>} */
  let pinchPointers = new SvelteMap();
  let isPinching = $state(false);
  let initialPinchDist = $state(0);
  let initialPinchZoom = $state(1);
  let initialPinchCenter = $state({ x: 0, y: 0 });
  let initialPan = $state({ x: 0, y: 0 });

  /* ── Overlay type filter ─────────────── */
  /** @type {string[]} */
  let activeOverlayTypes = $state(['morphology', 'layout', 'text', 'signal']);

  /** @param {string} type */
  function toggleOverlayType(type) {
    if (activeOverlayTypes.includes(type)) {
      activeOverlayTypes = activeOverlayTypes.filter(t => t !== type);
    } else {
      activeOverlayTypes = [...activeOverlayTypes, type];
    }
  }

  /* ── Rotation ────────────────────────── */
  let rotate = $state(0);

  function cycleRotation() {
    rotate = (rotate + 90) % 360;
  }

  /* ── Drawing mode ────────────────────── */
  let drawMode = $state(false);
  let drawingStore = createDrawingStore('');
  /** @type {[number, number] | null} */
  let drawingHover = $state(null);

  $effect(() => {
    drawingStore.reload(folioId);
  });

  /** @param {boolean} on */
  function setDrawMode(on) {
    drawMode = on;
    if (!on) drawingHover = null;
  }

  /**
   * Converts a client-space pointer to image pixel coordinates by inverting the
   * rotate-container (center origin) then the pan/zoom layer.
   * @param {number} clientX
   * @param {number} clientY
   * @returns {[number, number]}
   */
  function toImageCoords(clientX, clientY) {
    if (!canvasEl) return [0, 0];
    const rect = canvasEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const rad = (-rotate * Math.PI) / 180;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const px = dx * Math.cos(rad) - dy * Math.sin(rad) + cx;
    const py = dx * Math.sin(rad) + dy * Math.cos(rad) + cy;
    return [(px - rect.left - panX) / zoom, (py - rect.top - panY) / zoom];
  }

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

  const filteredOverlays = $derived(overlays.filter(/** @param {any} o */ o => activeOverlayTypes.includes(o.type)));

  const overlayTypes = $derived([...new Set(overlays.map(/** @param {any} o */ o => o.type))]);

  const isLoading = $derived(!imageLoaded && !imageFailed && !!imageUrl);

  import { ST_LABEL } from './folio-register.data.js';
  import { SvelteMap } from 'svelte/reactivity';

  const plantName = $derived(folioData?.analysis?.contentLabel ?? '');

  function fitToScreen() {
    requestAnimationFrame(() => {
      if (!canvasEl || !imageEl) return;
      const cw = canvasEl.clientWidth;
      const ch = canvasEl.clientHeight;
      const iw = imageEl.naturalWidth;
      const ih = imageEl.naturalHeight;
      if (!cw || !ch || !iw || !ih) return;
      const detailW = detailEl?.offsetWidth ?? 0;
      const z = Math.min(Math.max((cw - detailW) / iw, 0.1), ch / ih, 1.5);
      zoom = z;
      panX = (cw - iw * z - detailW) / 2;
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
    if (drawMode && e.button === 0) {
      if (drawingStore.drawing) return;
      if (e.currentTarget instanceof Element) {
        e.currentTarget.setPointerCapture(e.pointerId);
      }
      const pt = toImageCoords(e.clientX, e.clientY);
      drawingHover = pt;
      drawingStore.startStroke(pt);
      return;
    }
    if (e.button !== 0 && e.button !== 1) return;
    if (e.button === 1) e.preventDefault();
    pinchPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pinchPointers.size === 2 && !isPinching) {
      const p = [...pinchPointers.values()];
      isDragging = false;
      isPinching = true;
      initialPinchDist = dist(p[0], p[1]);
      initialPinchZoom = zoom;
      initialPinchCenter = { x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2 };
      initialPan = { x: panX, y: panY };
    } else if (pinchPointers.size === 1) {
      isDragging = true;
      dragStart = { x: e.clientX, y: e.clientY };
      dragPan = { x: panX, y: panY };
      if (e.currentTarget instanceof Element) {
        e.currentTarget.setPointerCapture(e.pointerId);
      }
    }
  }

  /** @param {PointerEvent} e */
  function onPointerMove(e) {
    if (drawMode) {
      const pt = toImageCoords(e.clientX, e.clientY);
      drawingHover = pt;
      if (drawingStore.drawing) {
        drawingStore.addPoint(pt);
        return;
      }
    }
    if (isPinching && pinchPointers.size === 2) {
      pinchPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const p = [...pinchPointers.values()];
      const newDist = dist(p[0], p[1]);
      const newCenter = { x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2 };
      const factor = initialPinchDist > 0 ? newDist / initialPinchDist : 1;
      zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, initialPinchZoom * factor));
      panX = initialPan.x + (newCenter.x - initialPinchCenter.x);
      panY = initialPan.y + (newCenter.y - initialPinchCenter.y);
    } else if (isDragging) {
      panX = dragPan.x + (e.clientX - dragStart.x);
      panY = dragPan.y + (e.clientY - dragStart.y);
    }
  }

  /** @param {PointerEvent} e */
  function onPointerUp(e) {
    if (drawingStore.drawing) {
      drawingStore.endStroke();
      return;
    }
    pinchPointers.delete(e.pointerId);
    if (pinchPointers.size < 2) isPinching = false;
    if (pinchPointers.size === 0) isDragging = false;
  }

  /** @param {PointerEvent} e */
  function onPointerCancel(e) {
    if (drawingStore.drawing) {
      drawingStore.endStroke();
      return;
    }
    pinchPointers.delete(e.pointerId);
    isPinching = false;
    isDragging = false;
  }

  /** @param {{ x: number, y: number }} a @param {{ x: number, y: number }} b */
  function dist(a, b) {
    return Math.hypot(b.x - a.x, b.y - a.y);
  }

  /** @param {MouseEvent} e */
  function onDblClick(e) {
    if (drawMode) return;
    zoomAtPoint(e.clientX, e.clientY, 2);
  }

  /** @param {MouseEvent} e */
  function onAuxClick(e) {
    if (e.button === 1) e.preventDefault();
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

  /** @param {KeyboardEvent} e */
  function onKeyDown(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'ArrowLeft' && prev) { e.preventDefault(); goto(prev.href); }
    else if (e.key === 'ArrowRight' && next) { e.preventDefault(); goto(next.href); }
    else if (e.key === '+' || e.key === '=') { e.preventDefault(); zoomIn(); }
    else if (e.key === '-' || e.key === '_') { e.preventDefault(); zoomOut(); }
    else if (e.key === '0') { e.preventDefault(); resetView(); }
    else if (e.key === 'r') { e.preventDefault(); cycleRotation(); }
    else if (e.key === 'f') { e.preventDefault(); toggleFullscreen(); }
    else if (e.key === 'd' || e.key === 'D') { e.preventDefault(); setDrawMode(!drawMode); }
    else if (e.key === 'Escape' && drawMode) { e.preventDefault(); setDrawMode(false); }
    else if (e.key === 'Escape' && fullscreen) { e.preventDefault(); document.exitFullscreen(); }
  }

  $effect(() => {
    if (document.fullscreenElement === canvasEl) {
      fullscreen = true;
    } else {
      fullscreen = false;
    }
  });

  let wrapperEl = $state(/** @type {HTMLElement|null} */(null));

  function onImageLoad() {
    imageLoaded = true;
    imageFailed = false;
    fitToScreen();
    wrapperEl?.focus();
  }

  function onImageError() {
    imageLoaded = false;
    imageFailed = true;
  }
</script>

<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<div bind:this={wrapperEl} class="viewer-wrapper" class:viewer-wrapper--fullscreen={fullscreen} role="application" onkeydown={onKeyDown}>
  <div class="viewer-canvas" bind:this={canvasEl}>
      {#if isLoading}
        <div class="viewer-loading">
          <span class="loading-spinner"></span>
          <span class="loading-msg">{tt('viewer.loading')}</span>
        </div>
      {/if}

      {#if imageFailed}
        <div class="viewer-fallback">
          <span class="fallback-id">{folioId}</span>
          <span class="fallback-msg">{tt('viewer.fallback')}</span>
        </div>
      {/if}

      <div
        class="viewer-canvas-inner"
        class:cursor-grab={!isDragging && !drawMode}
        class:cursor-grabbing={isDragging}
        class:cursor-crosshair={drawMode && drawingStore.tool !== 'eraser'}
        class:cursor-eraser={drawMode && drawingStore.tool === 'eraser'}
        role="img"
        aria-label={tt('viewer.imageAria', { id: folioId })}
        tabindex="-1"
        onwheel={onWheel}
        onpointerdown={onPointerDown}
        onpointermove={onPointerMove}
        onpointerup={onPointerUp}
        onpointercancel={onPointerCancel}
        ondblclick={onDblClick}
        onmousedown={onAuxClick}
      >
        {#if imageUrl}
          <div class="rotate-container" style="transform: rotate({rotate}deg);">
            <div class="pan-layer" style="transform: translate({panX}px, {panY}px) scale({zoom}); transform-origin: 0 0;">
              <div class="pan-content">
                <img
                  bind:this={imageEl}
                  src={imageUrl}
                  alt={tt('viewer.imageAria', { id: folioId })}
                  class="folio-image"
                  class:loaded={imageLoaded}
                  onload={onImageLoad}
                  onerror={onImageError}
                  draggable="false"
                />
                {#if side}
                  <div class="detail-anchor" bind:this={detailEl} style="transform: scale({1 / zoom}); transform-origin: 0 0;">
                    {@render side()}
                  </div>
                {/if}
              </div>
              {#if imageLoaded && drawingStore.visible}
                <DrawingLayer
                  store={drawingStore}
                  imageEl={imageEl}
                  hoverPt={drawingHover}
                />
              {/if}
              {#if imageLoaded}
                <div class="overlays-layer" class:overlays-layer--readonly={drawMode}>
                  {#each filteredOverlays as overlay (overlay.id)}
                    <FolioOverlay
                      overlay={overlay}
                      description={overlayDescriptions[overlay.id] ?? ''}
                    />
                  {/each}
                </div>
              {/if}
            </div>
          </div>
        {/if}
      </div>
    </div>

    {#if imageLoaded && overlayTypes.length > 1}
      <div class="viewer-overlay-filters">
        {#each overlayTypes as type ('overlay-filter-' + type)}
          <button
            class="filter-btn filter-btn--{type}"
            class:filter-btn--active={activeOverlayTypes.includes(type)}
            onclick={() => toggleOverlayType(type)}
            title={tt(activeOverlayTypes.includes(type) ? 'viewer.filter.hide' : 'viewer.filter.show', { type })}
            aria-label={tt(activeOverlayTypes.includes(type) ? 'viewer.filter.hide' : 'viewer.filter.show', { type })}
          >{type.slice(0, 3)}</button>
        {/each}
      </div>
    {/if}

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
        {#if drawingStore.loaded && drawingStore.strokes.length > 0}
          <span class="vi-draw-count" title={tt('viewer.drawings')}>✎ {drawingStore.strokes.length}</span>
        {/if}
        <span class="vi-zoom">{Math.round(zoom * 100)}%</span>
      </div>
    {/if}

    {#if imageLoaded || imageFailed}
      <div class="viewer-controls">
        <Button variant="ghost" size="icon" shape="square" onclick={zoomOut} title={tt('viewer.zoomOut')} aria-label={tt('viewer.zoomOut')}>−</Button>
        <Button variant="ghost" size="icon" shape="square" onclick={zoomIn} title={tt('viewer.zoomIn')} aria-label={tt('viewer.zoomIn')}>+</Button>
        <Button variant="ghost" size="icon" shape="square" onclick={resetView} title={tt('viewer.reset')} aria-label={tt('viewer.reset.aria')}>↺</Button>
        <Button variant="ghost" size="icon" shape="square" onclick={toggleFullscreen} title={tt('viewer.fullscreen')} aria-label={tt('viewer.fullscreen.aria')}>
          {fullscreen ? '⛶' : '⛶'}
        </Button>
        <Button variant="ghost" size="icon" shape="square" onclick={cycleRotation} title={tt('viewer.rotate', { deg: rotate })} aria-label={tt('viewer.rotate.aria')}>
          ↻
        </Button>
        <Button
          variant="ghost"
          size="icon"
          shape="square"
          active={drawMode}
          activeVariant="soft"
          onclick={() => { setDrawMode(!drawMode); }}
          title={tt('viewer.drawMode', { state: drawMode ? tt('viewer.drawMode.active') : tt('viewer.drawMode.inactive') })}
          aria-label={tt('viewer.drawMode.toggle')}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.83 2.83 0 0 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>
        </Button>
        {#if children}
          {@render children()}
        {/if}
      </div>
    {/if}

    {#if imageLoaded && drawMode}
      <DrawingToolbar store={drawingStore} onClose={() => { setDrawMode(false); }} />
    {/if}

    {#if (imageLoaded || imageFailed) && (prev || next)}
      <div class="viewer-nav">
        {#if prev}
          <Button variant="ghost" size="lg" href={prev.href} rel="prev" aria-label={prev.label}>
            <span class="nav-arrow">←</span>
            <span class="nav-label">{prev.label}</span>
          </Button>
        {:else}
          <span></span>
        {/if}
        {#if next}
          <Button variant="ghost" size="lg" href={next.href} rel="next" aria-label={next.label}>
            <span class="nav-label">{next.label}</span>
            <span class="nav-arrow">→</span>
          </Button>
        {:else}
          <span></span>
        {/if}
      </div>
    {/if}
</div>

<style>
  .viewer-wrapper {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    background: var(--dark-bg);
    position: relative;
    overflow: hidden;

    &:focus { outline: none; }

    &.viewer-wrapper--fullscreen {
      position: fixed;
      inset: 0;
      z-index: var(--z-fullscreen);
    }
  }

  .pan-content {
    position: relative;
    display: flex;
    flex-direction: row;
    align-items: flex-start;
    width: max-content;
  }

  .detail-anchor {
    flex-shrink: 0;
    width: clamp(320px, 50vw, 800px);
    padding-left: 1.5rem;
    pointer-events: auto;
  }

  .viewer-canvas {
    flex: 1;
    position: relative;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--dark-bg);
  }

  .viewer-canvas-inner {
    position: absolute;
    inset: 0;
    overflow: hidden;
  }

  .cursor-grab { cursor: grab; }
  .cursor-grabbing { cursor: grabbing; }
  .cursor-crosshair { cursor: crosshair; }
  .cursor-eraser { cursor: cell; }

  .rotate-container {
    position: absolute;
    inset: 0;
    transform-origin: center;
    pointer-events: none;
  }

  .pan-layer {
    position: relative;
    transform-origin: 0 0;
  }

  .folio-image {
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

    &.overlays-layer--readonly {
      pointer-events: none;
    }

    &.overlays-layer--readonly :global(.overlay) {
      pointer-events: none;
    }
  }

  /* ── Loading ─────────────────────────── */
  .viewer-loading {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: .75rem;
    z-index: var(--z-loading);
    color: var(--dark-text-dim);
  }

  .loading-spinner {
    width: 2rem;
    height: 2rem;
    border: 2.5px solid var(--dark-border);
    border-top-color: var(--dark-text-dim);
    border-radius: 50%;
    animation: spin .7s linear infinite;
  }

  @keyframes spin { to { transform: rotate(360deg); } }

  .loading-msg {
    font-family: var(--font-mono);
    font-size: var(--text-sm);
    color: var(--dark-text-mid);
  }

  /* ── Overlay type filter ─────────────── */
  .viewer-overlay-filters {
    position: absolute;
    top: 2.25rem;
    right: .75rem;
    display: flex;
    gap: 3px;
    z-index: var(--z-loading);
  }

  .filter-btn {
    font-family: var(--font-mono);
    font-size: var(--text-mono);
    padding: 2px 6px;
    border: 1px solid var(--dark-border);
    background: color-mix(in srgb, var(--dark-bg) 55%, transparent);
    color: var(--dark-text-mid);
    cursor: pointer;
    text-transform: uppercase;
    letter-spacing: .06em;
    transition: background var(--t-fast), color var(--t-fast), border-color var(--t-fast);

    &:hover { background: color-mix(in srgb, var(--dark-text) 10%, transparent); color: var(--dark-text-dim); }

    &.filter-btn--active { color: var(--dark-text); }

    &.filter-btn--active.filter-btn--morphology { border-color: color-mix(in srgb, var(--red) 60%, white); background: color-mix(in srgb, var(--red) 20%, color-mix(in srgb, var(--dark-bg) 55%, transparent)); }
    &.filter-btn--active.filter-btn--layout     { border-color: color-mix(in srgb, var(--blue) 60%, white); background: color-mix(in srgb, var(--blue) 20%, color-mix(in srgb, var(--dark-bg) 55%, transparent)); }
    &.filter-btn--active.filter-btn--text       { border-color: color-mix(in srgb, var(--green) 60%, white); background: color-mix(in srgb, var(--green) 20%, color-mix(in srgb, var(--dark-bg) 55%, transparent)); }
    &.filter-btn--active.filter-btn--signal     { border-color: color-mix(in srgb, var(--gold) 60%, white); background: color-mix(in srgb, var(--gold) 20%, color-mix(in srgb, var(--dark-bg) 55%, transparent)); }
  }

  /* ── Zoom indicator ───────────────────── */
  .vi-zoom {
    font-family: var(--font-mono);
    font-size: var(--text-mono);
    color: var(--dark-text-mid);
    white-space: nowrap;
  }

  .vi-draw-count {
    font-family: var(--font-mono);
    font-size: var(--text-mono);
    color: color-mix(in srgb, var(--gold) 80%, white);
    white-space: nowrap;
  }

  /* ── Fallback ────────────────────────── */
  .viewer-fallback {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: .5rem;
    color: var(--dark-text-dim);
    font-family: var(--font-display);
    z-index: var(--z-loading);
  }

  .fallback-id {
    font-size: 3rem;
    letter-spacing: .06em;
  }

  .fallback-msg {
    font-size: var(--text-sm);
    font-family: var(--font-mono);
    color: var(--dark-text-mid);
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
    background: linear-gradient(180deg, color-mix(in srgb, var(--dark-bg) 60%, transparent) 0%, transparent 100%);
    z-index: var(--z-loading);
    pointer-events: none;
  }

  .vi-folio-id {
    font-family: var(--font-display);
    font-size: var(--text-lg);
    color: var(--dark-text);
    letter-spacing: .04em;
  }

  .vi-plant-name {
    font-family: var(--font-mono);
    font-size: var(--text-mono);
    color: var(--dark-text-dim);
    margin-left: .25rem;
  }

  .vi-stars {
    font-family: var(--font-mono);
    font-size: var(--text-mono);
    color: var(--gold);
    margin-left: auto;
  }

  .status-badge {
    font-family: var(--font-mono);
    font-size: var(--text-mono);
    padding: 1px 6px;
    flex-shrink: 0;

    &.status-badge--done      { background: color-mix(in srgb, var(--gold) 40%, transparent); border: 1px solid color-mix(in srgb, var(--gold) 70%, transparent); color: var(--dark-text); font-weight: 600; }
    &.status-badge--confirmed { background: color-mix(in srgb, var(--gold) 22%, transparent); border: 1px solid color-mix(in srgb, var(--gold) 50%, transparent); color: var(--dark-text-dim); }
    &.status-badge--partial   { background: color-mix(in srgb, var(--gold) 8%, transparent); border: 1px dashed var(--dark-border); color: var(--dark-text-dim); }
    &.status-badge--none      { background: color-mix(in srgb, var(--dark-text) 8%, transparent); border: 1px solid var(--dark-border); color: var(--dark-text-dim); }
    &.status-badge--lacuna    { background: color-mix(in srgb, var(--dark-text) 5%, transparent); border: 1px solid var(--dark-border); color: var(--dark-text-mid); }
  }

  /* ── Controls ─────────────────────────── */
  .viewer-controls {
    position: absolute;
    bottom: 3.5rem;
    right: .75rem;
    display: flex;
    gap: 2px;
    z-index: var(--z-loading);

    & :global(.btn) {
      background: color-mix(in srgb, var(--dark-bg) 55%, transparent);
      color: var(--dark-text-dim);
      border-color: color-mix(in srgb, var(--dark-text) 10%, transparent);

      &:hover:not(:disabled) {
        background: color-mix(in srgb, var(--dark-text) 15%, transparent);
        color: white;
        border-color: color-mix(in srgb, var(--dark-text) 25%, transparent);
      }
    }

    & :global(.btn--active) {
      background: color-mix(in srgb, var(--gold) 28%, transparent);
      border-color: color-mix(in srgb, var(--gold) 60%, white);
      color: white;

      &:hover:not(:disabled) {
        background: color-mix(in srgb, var(--gold) 38%, transparent);
        border-color: color-mix(in srgb, var(--gold) 70%, white);
        color: white;
      }
    }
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
    background: linear-gradient(0deg, color-mix(in srgb, var(--dark-bg) 60%, transparent) 0%, transparent 100%);
    z-index: var(--z-loading);
  }

  .viewer-nav :global(.btn) {
    color: var(--dark-text-dim);
    gap: .4rem;
    padding: .3rem .5rem;

    &:hover:not(:disabled) {
      color: white;
      background: color-mix(in srgb, var(--dark-text) 8%, transparent);
    }
  }

  .nav-arrow {
    font-size: var(--text-xs);
    line-height: 1;
  }
</style>

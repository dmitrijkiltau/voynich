<script>
  import FolioOverlay from './FolioOverlay.svelte';
  import DrawingLayer from './DrawingLayer.svelte';
  import DrawingToolbar from './DrawingToolbar.svelte';
  import ImageFilter from './ImageFilter.svelte';
  import ImageFilterPanel from './ImageFilterPanel.svelte';
  import { createDrawingStore } from './drawing-store.svelte.js';
  import { createImageFilter } from './image-filter.svelte.js';
  import Button from '$lib/components/Button.svelte';
  import { goto } from '$app/navigation';
  import { SvelteMap } from 'svelte/reactivity';
  import { tt } from '$lib/i18n/locale.svelte.js';

  /**
   * @typedef {{ x: number, y: number }} Point
   * @typedef {{ href: string, label: string }} NavLink
   * @typedef {{ id: string, label: string, active: boolean, disabled?: boolean, title: string }} Layer
   */

  /**
   * Pan/zoom/rotate viewer for a folio scan with toggleable layers, marker overlays,
   * a drawing layer and prev/next navigation. `sheet` is rendered on the scan in
   * image space, given the natural size of the image. `layers` are the switches of
   * the page; the `morphology` one also rules the markers of that type, other marker
   * types get a switch of their own. The bars are rows above and below the
   * canvas, never on it: no control covers the scan. `notes` (credits of the
   * active layers) form a caption under the controls.
   *
   * @type {{
   *   imageUrl: string,
   *   folioId: string,
   *   folioData: any,
   *   status: string,
   *   prev: NavLink | null,
   *   next: NavLink | null,
   *   layers?: Layer[],
   *   onToggleLayer?: (id: string) => void,
   *   notes?: string[],
   *   settings?: import('svelte').Snippet,
   *   sheet?: import('svelte').Snippet<[{ width: number, height: number }]>,
   *   children?: import('svelte').Snippet,
   * }}
   */
  let {
    imageUrl = '',
    folioId = '',
    folioData = null,
    status = '',
    prev = null,
    next = null,
    layers = [],
    onToggleLayer,
    notes = [],
    settings,
    sheet,
    children,
  } = $props();

  const MIN_ZOOM = 0.05;
  const MAX_ZOOM = 10;
  const MAX_FIT_ZOOM = 1.5;
  /** Room (px) left around a fitted scan, split between both sides. */
  const FIT_MARGIN = 16;
  const BUTTON_ZOOM_STEP = 1.4;
  const WHEEL_ZOOM_SPEED = 0.0015;
  const WHEEL_MAX_DELTA = 100;
  const WHEEL_LINE_HEIGHT = 16;
  /** Pointer-downs on these keep their native behavior instead of starting a pan. */
  const INTERACTIVE = 'a, button, input, select, textarea, label, summary, [role="button"], [popover]';

  let canvasEl = $state(/** @type {HTMLElement | null} */ (null));
  let imageEl = $state(/** @type {HTMLImageElement | null} */ (null));
  let wrapperEl = $state(/** @type {HTMLElement | null} */ (null));

  /* ── View transform ──────────────────── */
  let zoom = $state(1);
  let panX = $state(0);
  let panY = $state(0);
  let rotate = $state(0);
  /** True while the view matches the last fit — resizes then refit automatically. */
  let fitted = true;

  /* ── Image loading ───────────────────── */
  let loadedUrl = $state('');
  let failedUrl = $state('');
  let imageSize = $state({ width: 0, height: 0 });
  const imageLoaded = $derived(!!imageUrl && loadedUrl === imageUrl);
  const imageFailed = $derived(!!imageUrl && failedUrl === imageUrl);
  const isLoading = $derived(!!imageUrl && !imageLoaded && !imageFailed);

  /* ── Fullscreen ──────────────────────── */
  /** Native fullscreen where supported, otherwise a fixed-position CSS fallback (e.g. iOS Safari). */
  let fullscreen = $state(false);

  /* ── Layers and overlays ─────────────── */
  /** Marker types switched off here; `morphology` is switched by the page. */
  let hiddenTypes = $state(/** @type {string[]} */ ([]));
  const overlays = $derived(folioData?.overlays ?? []);
  const markerLayers = $derived(
    /** @type {string[]} */ ([...new Set(overlays.map(/** @param {any} o */ o => o.type))])
      .filter(type => type !== 'morphology')
      .map(type => {
        const label = tt(`layer.${type}`);
        const active = !hiddenTypes.includes(type);
        return { id: type, label, active, disabled: false, title: tt(active ? 'layer.hide' : 'layer.show', { layer: label }) };
      })
  );
  const allLayers = $derived([...layers, ...markerLayers]);
  const morphologyOn = $derived(layers.some(l => l.id === 'morphology' && l.active));
  const visibleOverlays = $derived(
    overlays.filter(/** @param {any} o */ o => (o.type === 'morphology' ? morphologyOn : !hiddenTypes.includes(o.type)))
  );
  const overlayDescriptions = $derived.by(() => {
    const morphology = folioData?.iconographic?.plantMorphology ?? {};
    /** @type {Record<string, string>} */
    const result = {};
    for (const o of overlays) result[o.id] = morphology[o.id] ?? o.desc ?? '';
    return result;
  });

  /* ── Drawing ─────────────────────────── */
  const drawingStore = createDrawingStore('');
  let drawMode = $state(false);
  /** @type {[number, number] | null} */
  let drawingHover = $state(null);

  $effect(() => {
    drawingStore.reload(folioId);
  });

  /* ── Image filter ────────────────────── */
  const imageFilter = createImageFilter();
  let filterOpen = $state(false);
  /** One viewer per page, so a fixed id is enough. */
  const filterId = 'folio-image-filter';
  const mirrored = $derived(imageFilter.settings.mirror);
  /** A mirrored scan no longer matches the layers, so they step aside. */
  const showLayers = $derived(imageLoaded && !mirrored);
  const viewNotes = $derived(mirrored ? [...notes, tt('filter.mirror.note')] : notes);

  /* ── Info bar ────────────────────────── */
  const plantName = $derived(folioData?.analysis?.botanicalId ?? '');
  const confidenceStars = $derived(folioData?.analysis?.confidenceStars ?? null);
  const strokeCount = $derived(drawingStore.loaded ? drawingStore.strokes.length : 0);

  /* ── Coordinate helpers ──────────────── */

  /** @param {number} z */
  function clampZoom(z) {
    return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, z));
  }

  /**
   * Converts a client-space point into the canvas-local frame of the pan layer
   * by undoing the center-origin rotation. Zooming and panning in this frame
   * keep the point under the pointer stable at any rotation.
   * @param {number} clientX
   * @param {number} clientY
   * @returns {Point}
   */
  function toLocal(clientX, clientY) {
    if (!canvasEl) return { x: 0, y: 0 };
    const rect = canvasEl.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const dx = clientX - rect.left - cx;
    const dy = clientY - rect.top - cy;
    const rad = (-rotate * Math.PI) / 180;
    return {
      x: dx * Math.cos(rad) - dy * Math.sin(rad) + cx,
      y: dx * Math.sin(rad) + dy * Math.cos(rad) + cy,
    };
  }

  /** @param {Point} p @returns {Point} local point -> image pixel coordinates */
  function localToImage(p) {
    return { x: (p.x - panX) / zoom, y: (p.y - panY) / zoom };
  }

  /** @param {PointerEvent} e @returns {[number, number]} */
  function eventToImage(e) {
    const { x, y } = localToImage(toLocal(e.clientX, e.clientY));
    return [x, y];
  }

  /**
   * Zooms so that the image point under `anchor` (canvas-local) stays put.
   * @param {Point} anchor
   * @param {number} nextZoom
   */
  function zoomAround(anchor, nextZoom) {
    const z = clampZoom(nextZoom);
    const img = localToImage(anchor);
    panX = anchor.x - img.x * z;
    panY = anchor.y - img.y * z;
    zoom = z;
    fitted = false;
  }

  /** @param {number} factor */
  function zoomAtCenter(factor) {
    if (!canvasEl) return;
    zoomAround({ x: canvasEl.clientWidth / 2, y: canvasEl.clientHeight / 2 }, zoom * factor);
  }

  function fitToScreen() {
    requestAnimationFrame(() => {
      if (!canvasEl || !imageEl) return;
      const cw = canvasEl.clientWidth;
      const ch = canvasEl.clientHeight;
      const iw = imageEl.naturalWidth;
      const ih = imageEl.naturalHeight;
      if (!cw || !ch || !iw || !ih) return;
      // A quarter turn swaps the on-screen footprint of the scan.
      const quarterTurn = rotate % 180 !== 0;
      const [fitW, fitH] = quarterTurn ? [ih, iw] : [iw, ih];
      const z = Math.max(Math.min((cw - FIT_MARGIN) / fitW, (ch - FIT_MARGIN) / fitH, MAX_FIT_ZOOM), MIN_ZOOM);
      zoom = z;
      panX = (cw - iw * z) / 2;
      panY = (ch - ih * z) / 2;
      fitted = true;
    });
  }

  // Keep a fitted view fitted when the canvas changes size (orientation change,
  // fullscreen, compact/wide layout switch). A manually zoomed view is left alone.
  $effect(() => {
    if (!canvasEl) return;
    const observer = new ResizeObserver(() => {
      if (fitted) fitToScreen();
    });
    observer.observe(canvasEl);
    return () => observer.disconnect();
  });

  /* ── Pointer gestures ────────────────── */

  /** @type {Map<number, Point>} active pointers by id, in client coordinates */
  const pointers = new SvelteMap();
  /** @type {{ start: Point, pan: Point } | null} */
  let drag = null;
  /** @type {{ dist: number, zoom: number, anchor: Point } | null} */
  let pinch = null;
  let isDragging = $state(false);

  /** @returns {{ center: Point, dist: number }} canvas-local center and client distance of two pointers */
  function pinchMetrics() {
    const [a, b] = [...pointers.values()];
    return {
      center: toLocal((a.x + b.x) / 2, (a.y + b.y) / 2),
      dist: Math.hypot(b.x - a.x, b.y - a.y),
    };
  }

  /** @param {Point} client */
  function startDrag(client) {
    pinch = null;
    drag = { start: toLocal(client.x, client.y), pan: { x: panX, y: panY } };
    isDragging = true;
  }

  function startPinch() {
    const { center, dist } = pinchMetrics();
    drag = null;
    isDragging = false;
    pinch = { dist, zoom, anchor: localToImage(center) };
  }

  function endGestures() {
    pointers.clear();
    drag = null;
    pinch = null;
    isDragging = false;
  }

  /** @param {PointerEvent} e */
  function onPointerDown(e) {
    if (e.button !== 0 && e.button !== 1) return;
    if (e.button === 1) e.preventDefault();
    // Capturing here would retarget the click away from links/buttons in the
    // detail panel and the overlay markers.
    if (e.target instanceof Element && e.target.closest(INTERACTIVE)) return;
    if (e.currentTarget instanceof Element) e.currentTarget.setPointerCapture(e.pointerId);

    if (drawMode && e.button === 0) {
      if (drawingStore.drawing) return;
      drawingHover = eventToImage(e);
      drawingStore.startStroke(drawingHover);
      return;
    }

    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 1) startDrag({ x: e.clientX, y: e.clientY });
    else if (pointers.size === 2) startPinch();
  }

  /** @param {PointerEvent} e */
  function onPointerMove(e) {
    if (drawMode) {
      drawingHover = eventToImage(e);
      if (drawingStore.drawing) {
        drawingStore.addPoint(drawingHover);
        return;
      }
    }
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pinch && pointers.size === 2) {
      const { center, dist } = pinchMetrics();
      const z = clampZoom(pinch.dist > 0 ? pinch.zoom * (dist / pinch.dist) : pinch.zoom);
      zoom = z;
      panX = center.x - pinch.anchor.x * z;
      panY = center.y - pinch.anchor.y * z;
      fitted = false;
    } else if (drag) {
      const p = toLocal(e.clientX, e.clientY);
      panX = drag.pan.x + (p.x - drag.start.x);
      panY = drag.pan.y + (p.y - drag.start.y);
      fitted = false;
    }
  }

  /** @param {PointerEvent} e */
  function onPointerUp(e) {
    if (drawingStore.drawing) {
      drawingStore.endStroke();
      return;
    }
    pointers.delete(e.pointerId);
    // Lifting one finger of a pinch hands over to a drag with the remaining one.
    const [remaining] = pointers.values();
    if (remaining) startDrag(remaining);
    else endGestures();
  }

  function onPointerCancel() {
    if (drawingStore.drawing) drawingStore.endStroke();
    endGestures();
  }

  function onPointerLeave() {
    if (!drawingStore.drawing) drawingHover = null;
  }

  /** @param {WheelEvent} e */
  function onWheel(e) {
    // An open popover scrolls by itself.
    if (e.target instanceof Element && e.target.closest('[popover]')) return;
    e.preventDefault();
    const delta = e.deltaY * (e.deltaMode === WheelEvent.DOM_DELTA_LINE ? WHEEL_LINE_HEIGHT : 1);
    const clamped = Math.max(-WHEEL_MAX_DELTA, Math.min(WHEEL_MAX_DELTA, delta));
    zoomAround(toLocal(e.clientX, e.clientY), zoom * Math.exp(-clamped * WHEEL_ZOOM_SPEED));
  }

  /** @param {MouseEvent} e prevents middle-click autoscroll so middle-drag can pan */
  function onMouseDown(e) {
    if (e.button === 1) e.preventDefault();
  }

  /** @param {MouseEvent} e */
  function onDblClick(e) {
    if (drawMode || (e.target instanceof Element && e.target.closest(INTERACTIVE))) return;
    zoomAround(toLocal(e.clientX, e.clientY), zoom * 2);
  }

  /* ── Commands ────────────────────────── */

  const zoomIn = () => zoomAtCenter(BUTTON_ZOOM_STEP);
  const zoomOut = () => zoomAtCenter(1 / BUTTON_ZOOM_STEP);

  function cycleRotation() {
    rotate = (rotate + 90) % 360;
    if (fitted) fitToScreen();
  }

  /** @param {boolean} on */
  function setDrawMode(on) {
    drawMode = on && !mirrored;
    endGestures();
    if (!drawMode) drawingHover = null;
  }

  function toggleMirror() {
    imageFilter.toggle('mirror');
    if (imageFilter.settings.mirror) setDrawMode(false);
  }

  /** @param {string} id */
  function toggleLayer(id) {
    if (layers.some(l => l.id === id)) onToggleLayer?.(id);
    else hiddenTypes = hiddenTypes.includes(id) ? hiddenTypes.filter(t => t !== id) : [...hiddenTypes, id];
  }

  async function toggleFullscreen() {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    } else if (fullscreen) {
      fullscreen = false;
    } else {
      try {
        if (!wrapperEl?.requestFullscreen) throw new Error('Fullscreen API unavailable');
        await wrapperEl.requestFullscreen();
      } catch {
        fullscreen = true;
      }
    }
  }

  function onFullscreenChange() {
    fullscreen = !!wrapperEl && document.fullscreenElement === wrapperEl;
  }

  /** @param {EventTarget | null} target */
  function isEditable(target) {
    return target instanceof HTMLElement
      && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));
  }

  /** @type {Record<string, () => void>} */
  const SHORTCUTS = {
    ArrowLeft: () => prev && goto(prev.href),
    ArrowRight: () => next && goto(next.href),
    '+': zoomIn,
    '=': zoomIn,
    '-': zoomOut,
    _: zoomOut,
    0: fitToScreen,
    r: cycleRotation,
    f: toggleFullscreen,
    d: () => setDrawMode(!drawMode),
    D: () => setDrawMode(!drawMode),
    e: () => (filterOpen = !filterOpen),
    i: () => imageFilter.toggle('invert'),
    m: toggleMirror,
  };

  /** @param {KeyboardEvent} e */
  function onKeyDown(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || isEditable(e.target)) return;
    if (e.key === 'Escape') {
      if (drawMode) setDrawMode(false);
      else if (fullscreen) toggleFullscreen();
      else return;
      e.preventDefault();
      return;
    }
    const action = SHORTCUTS[e.key];
    if (!action) return;
    e.preventDefault();
    action();
  }

  /* ── Image events ────────────────────── */

  function onImageLoad() {
    loadedUrl = imageUrl;
    if (imageEl) imageSize = { width: imageEl.naturalWidth, height: imageEl.naturalHeight };
    failedUrl = '';
    fitToScreen();
    wrapperEl?.focus({ preventScroll: true });
  }

  function onImageError() {
    failedUrl = imageUrl;
  }
</script>

<svelte:document onfullscreenchange={onFullscreenChange} />

<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<div
  bind:this={wrapperEl}
  class="viewer"
  class:viewer--fullscreen={fullscreen}
  role="application"
  aria-label={tt('viewer.imageAria', { id: folioId })}
  tabindex="-1"
  onkeydown={onKeyDown}
>
  <header class="viewer-top">
    <div class="viewer-info">
      <span class="info-folio-id">{folioId}</span>
      {#if status}
        <span class="status-badge status-badge--{status}">{tt('status.' + status)}</span>
      {/if}
      {#if plantName}
        <span class="info-text info-plant">{plantName}</span>
      {/if}
      {#if confidenceStars}
        <span class="info-text info-stars">{confidenceStars}★</span>
      {/if}
      {#if strokeCount}
        <span class="info-text info-strokes" title={tt('viewer.drawings')}>✎ {strokeCount}</span>
      {/if}
      <span class="info-text info-zoom">{Math.round(zoom * 100)}%</span>
    </div>

    {#if imageLoaded && allLayers.length}
      <div class="layer-switches" role="group" aria-label={tt('layer.group')}>
        {#each allLayers as layer (layer.id)}
          <!-- The tooltip sits on the wrapper: disabled buttons show none of their own. -->
          <span title={layer.title}>
            <button
              type="button"
              class="layer-btn layer-btn--{layer.id}"
              class:layer-btn--active={layer.active && !layer.disabled}
              disabled={layer.disabled}
              aria-pressed={layer.active && !layer.disabled}
              onclick={() => toggleLayer(layer.id)}
            >{layer.label}</button>
          </span>
        {/each}
        {@render settings?.()}
      </div>
    {/if}
  </header>

  <div class="viewer-canvas" bind:this={canvasEl}>
    {#if isLoading}
      <div class="viewer-status">
        <span class="loading-spinner"></span>
        <span class="status-msg">{tt('viewer.loading')}</span>
      </div>
    {:else if imageFailed}
      <div class="viewer-status">
        <span class="fallback-id">{folioId}</span>
        <span class="status-msg">{tt('viewer.fallback')}</span>
      </div>
    {/if}

    <div
      class="viewer-stage"
      class:viewer-stage--dragging={isDragging}
      class:viewer-stage--draw={drawMode}
      class:viewer-stage--erase={drawMode && drawingStore.tool === 'eraser'}
      role="presentation"
      onwheel={onWheel}
      onpointerdown={onPointerDown}
      onpointermove={onPointerMove}
      onpointerup={onPointerUp}
      onpointercancel={onPointerCancel}
      onpointerleave={onPointerLeave}
      onmousedown={onMouseDown}
      ondblclick={onDblClick}
    >
      {#if imageUrl}
        <div class="rotate-layer" style:rotate="{rotate}deg">
          <div
            class="pan-layer"
            style:translate="{panX}px {panY}px"
            style:scale={zoom}
            style:--zoom={zoom}
          >
            <img
              bind:this={imageEl}
              src={imageUrl}
              alt={tt('viewer.imageAria', { id: folioId })}
              class="folio-image"
              class:folio-image--loaded={imageLoaded}
              class:folio-image--mirrored={mirrored}
              style:filter={imageFilter.neutral ? undefined : `url(#${filterId})`}
              onload={onImageLoad}
              onerror={onImageError}
              draggable="false"
            />
            {#if showLayers}
              {#if sheet}
                <div class="sheet-layer" inert={drawMode}>
                  {@render sheet(imageSize)}
                </div>
              {/if}
              {#if drawingStore.visible}
                <DrawingLayer store={drawingStore} {imageEl} hoverPt={drawingHover} />
              {/if}
              <div class="overlays-layer" inert={drawMode}>
                {#each visibleOverlays as overlay (overlay.id)}
                  <FolioOverlay {overlay} description={overlayDescriptions[overlay.id]} />
                {/each}
              </div>
            {/if}
          </div>
        </div>
      {/if}
    </div>
  </div>

  {#if !imageFilter.neutral}
    <ImageFilter id={filterId} settings={imageFilter.settings} />
  {/if}

  <div class="viewer-bottom">
    {#if imageLoaded && filterOpen}
      <ImageFilterPanel filter={imageFilter} onClose={() => (filterOpen = false)} />
    {/if}

    {#if imageLoaded && drawMode}
      <DrawingToolbar store={drawingStore} onClose={() => setDrawMode(false)} />
    {/if}

    <div class="viewer-bar">
      {#if prev}
        <Button variant="ghost" size="lg" href={prev.href} rel="prev" aria-label={prev.label} class="nav-prev">
          <span class="nav-arrow" aria-hidden="true">←</span>
          <span class="nav-label">{prev.label}</span>
        </Button>
      {/if}

      <div class="viewer-controls">
        <Button variant="ghost" size="icon" shape="square" class="ctl-zoom" onclick={zoomOut} title={tt('viewer.zoomOut')} aria-label={tt('viewer.zoomOut')}>−</Button>
        <Button variant="ghost" size="icon" shape="square" class="ctl-zoom" onclick={zoomIn} title={tt('viewer.zoomIn')} aria-label={tt('viewer.zoomIn')}>+</Button>
        <Button variant="ghost" size="icon" shape="square" onclick={fitToScreen} title={tt('viewer.reset')} aria-label={tt('viewer.reset.aria')}>↺</Button>
        <Button
          variant="ghost" size="icon" shape="square"
          active={fullscreen} activeVariant="soft"
          onclick={toggleFullscreen}
          title={tt('viewer.fullscreen')}
          aria-label={tt('viewer.fullscreen.aria')}
          aria-pressed={fullscreen}
        >
          {#if fullscreen}
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3v3a2 2 0 0 1-2 2H3"/><path d="M21 8h-3a2 2 0 0 1-2-2V3"/><path d="M3 16h3a2 2 0 0 1 2 2v3"/><path d="M16 21v-3a2 2 0 0 1 2-2h3"/></svg>
          {:else}
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg>
          {/if}
        </Button>
        <Button variant="ghost" size="icon" shape="square" onclick={cycleRotation} title={tt('viewer.rotate', { deg: rotate })} aria-label={tt('viewer.rotate.aria')}>↻</Button>
        <Button
          variant="ghost" size="icon" shape="square"
          active={drawMode} activeVariant="soft"
          disabled={!imageLoaded || mirrored}
          onclick={() => setDrawMode(!drawMode)}
          title={tt('viewer.drawMode', { state: tt(drawMode ? 'viewer.drawMode.active' : 'viewer.drawMode.inactive') })}
          aria-label={tt('viewer.drawMode.toggle')}
          aria-pressed={drawMode}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.83 2.83 0 0 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>
        </Button>
        <Button
          variant="ghost" size="icon" shape="square"
          active={filterOpen || imageFilter.changed} activeVariant="soft"
          disabled={!imageLoaded}
          onclick={() => (filterOpen = !filterOpen)}
          title={tt('filter.toggle')}
          aria-label={tt('filter.toggle.aria')}
          aria-pressed={filterOpen}
          aria-expanded={filterOpen}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3v18" /><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/></svg>
        </Button>
        {@render children?.()}
      </div>

      {#if next}
        <Button variant="ghost" size="lg" href={next.href} rel="next" aria-label={next.label} class="nav-next">
          <span class="nav-label">{next.label}</span>
          <span class="nav-arrow" aria-hidden="true">→</span>
        </Button>
      {/if}
    </div>

    {#if viewNotes.length}
      <p class="viewer-notes">{viewNotes.join(' · ')}</p>
    {/if}
  </div>
</div>

<style>
  .viewer {
    position: relative;
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
    overflow: hidden;
    background: var(--dark-bg);
    container: viewer / inline-size;

    &:focus { outline: none; }

    &.viewer--fullscreen {
      position: fixed;
      inset: 0;
      z-index: var(--z-fullscreen);
    }
  }

  /* ── Canvas ───────────────────────────── */
  .viewer-canvas {
    position: relative;
    flex: 1;
    min-height: 0;
    display: grid;
    place-items: center;
    overflow: hidden;
  }

  .viewer-stage {
    position: absolute;
    inset: 0;
    /* Not scrollable, so focusing something on the scan cannot shift the view. */
    overflow: clip;
    cursor: grab;
    /* All touch gestures are handled by the viewer itself (pan, pinch zoom). */
    touch-action: none;
    user-select: none;

    &.viewer-stage--dragging { cursor: grabbing; }
    &.viewer-stage--draw { cursor: crosshair; }
    &.viewer-stage--erase { cursor: cell; }
  }

  .rotate-layer {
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
    transition: opacity var(--t-slow);
    -webkit-user-drag: none;
    pointer-events: none;

    &.folio-image--loaded { opacity: 1; }
    &.folio-image--mirrored { scale: -1 1; }
  }

  /* Keeps the z-order of the sheets to themselves: drawings and markers stay on top. */
  .sheet-layer { isolation: isolate; }

  .overlays-layer {
    position: absolute;
    top: 0;
    left: 0;
    width: 0;
    height: 0;
  }

  /* ── Loading / fallback ───────────────── */
  .viewer-status {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: .75rem;
    z-index: var(--z-loading);
    color: var(--dark-text-dim);
    pointer-events: none;
  }

  .loading-spinner {
    width: 2rem;
    height: 2rem;
    border: 2.5px solid var(--dark-border);
    border-top-color: var(--dark-text-dim);
    border-radius: var(--radius-full);
    animation: spin .7s linear infinite;
  }

  @keyframes spin { to { rotate: 360deg; } }

  .fallback-id {
    font-family: var(--font-display);
    font-size: var(--text-3xl);
    letter-spacing: .06em;
  }

  .status-msg {
    font-family: var(--font-mono);
    font-size: var(--text-sm);
    color: var(--dark-text-mid);
  }

  /* ── Bars: rows above and below the canvas, never on the scan ── */
  .viewer-top,
  .viewer-bottom {
    flex-shrink: 0;
    z-index: var(--z-loading);
    background: var(--dark-bg);
  }

  .viewer-top {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: .35rem .75rem;
    padding: .4rem .75rem;
    border-bottom: 1px solid var(--dark-border);
  }

  .viewer-info {
    display: flex;
    align-items: baseline;
    gap: .5rem;
    min-width: 0;
    flex: 1 1 auto;
  }

  .info-folio-id {
    font-family: var(--font-display);
    font-size: var(--text-lg);
    line-height: 1.2;
    color: var(--dark-text);
    letter-spacing: .04em;
  }

  .info-text {
    font-family: var(--font-mono);
    font-size: var(--text-mono);
    color: var(--dark-text-mid);
    white-space: nowrap;
  }

  .info-plant {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    color: var(--dark-text-dim);
  }

  .info-stars { color: var(--gold); }

  .info-strokes { color: color-mix(in srgb, var(--gold) 80%, white); }

  .status-badge {
    flex-shrink: 0;
    padding: 1px 6px;
    font-family: var(--font-mono);
    font-size: var(--text-mono);
    color: var(--dark-text-dim);
    border: 1px solid var(--dark-border);

    &.status-badge--confirmed { background: color-mix(in srgb, var(--gold) 22%, transparent); border-color: color-mix(in srgb, var(--gold) 50%, transparent); }
    &.status-badge--partial   { background: color-mix(in srgb, var(--gold) 8%, transparent); border-style: dashed; }
    &.status-badge--none      { background: color-mix(in srgb, var(--dark-text) 8%, transparent); }
    &.status-badge--lacuna    { background: color-mix(in srgb, var(--dark-text) 5%, transparent); color: var(--dark-text-mid); }
  }

  .layer-switches {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    align-items: center;
    gap: 3px;
    min-width: 0;

    @media (pointer: coarse) { padding-block: .5rem; margin-block: -.25rem; }
  }

  .layer-btn {
    --layer-color: var(--dark-text);
    --layer-bg: color-mix(in srgb, var(--dark-bg) 75%, transparent);

    padding: 2px 6px;
    font-family: var(--font-mono);
    font-size: var(--text-mono);
    text-transform: uppercase;
    letter-spacing: .06em;
    color: var(--dark-text-mid);
    background: var(--layer-bg);
    border: 1px solid var(--dark-border);
    cursor: pointer;
    transition: background var(--t-fast), color var(--t-fast), border-color var(--t-fast);

    &:hover:not(:disabled) { background: color-mix(in srgb, var(--dark-text) 10%, var(--layer-bg)); color: var(--dark-text-dim); }
    &:disabled { opacity: .5; cursor: default; }

    &.layer-btn--morphology { --layer-color: var(--red); }
    &.layer-btn--layout     { --layer-color: var(--blue); }
    &.layer-btn--paint      { --layer-color: var(--teal); }
    &.layer-btn--text,
    &.layer-btn--transcription { --layer-color: var(--green); }
    &.layer-btn--signal,
    &.layer-btn--voynich    { --layer-color: var(--gold); }

    &.layer-btn--active {
      color: var(--dark-text);
      border-color: color-mix(in srgb, var(--layer-color) 60%, white);
      background: color-mix(in srgb, var(--layer-color) 30%, var(--layer-bg));
    }

    /* Touch: the chip stays small, its tap area reaches into the row's padding. */
    @media (pointer: coarse) {
      position: relative;
      padding: .3rem .5rem;

      &::after {
        content: '';
        position: absolute;
        inset: -.5rem 0;
      }
    }
  }

  .viewer-bottom {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: .35rem;
    padding: .35rem .75rem .5rem;
    border-top: 1px solid var(--dark-border);

    & > :global(.draw-toolbar) { align-self: flex-end; }
  }

  /* Prev · controls · next in one row. */
  .viewer-bar {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    gap: .5rem;

    & :global(.nav-prev) { grid-column: 1; justify-self: start; }
    & :global(.nav-next) { grid-column: 3; justify-self: end; }

    & > :global(.btn) {
      gap: .4rem;
      padding: .3rem .5rem;
      color: var(--dark-text-dim);

      &:hover:not(:disabled) {
        color: white;
        background: color-mix(in srgb, var(--dark-text) 8%, transparent);
      }

      @media (pointer: coarse) { padding: .6rem .75rem; }
    }
  }

  .viewer-controls {
    grid-column: 2;
    display: flex;
    gap: 2px;
    min-width: 0;
    overflow-x: auto;
    scrollbar-width: none;

    & :global(.btn) {
      flex-shrink: 0;
      background: transparent;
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
      }
    }

    /* Touch: comfortable targets; pinch and double tap replace the zoom buttons. */
    @media (pointer: coarse) {
      & :global(.btn--icon) {
        width: 2.75rem;
        height: 2.75rem;
      }

      & :global(.ctl-zoom) { display: none; }
    }
  }

  .nav-arrow {
    font-size: var(--text-xs);
    line-height: 1;
  }

  /* Credits of the active layers: a caption, not a panel. */
  .viewer-notes {
    margin: 0;
    font-family: var(--font-mono);
    font-size: var(--text-2xs);
    line-height: 1.4;
    color: var(--dark-text-mid);
    text-align: center;
    text-wrap: balance;
  }

  /* Narrow viewers: info and switches each take one row; the switches scroll
     sideways, the prev/next links shrink to their arrows. */
  @container viewer (max-width: 640px) {
    .layer-switches {
      flex: 1 1 100%;
      flex-wrap: nowrap;
      justify-content: flex-start;
      overflow-x: auto;
      scrollbar-width: none;

      & > * { flex-shrink: 0; }
    }

    .layer-btn {
      font-size: var(--text-2xs);
      white-space: nowrap;
    }

    .info-zoom { display: none; }

    .nav-label { display: none; }

    .viewer-bar {
      gap: .25rem;

      /* Six controls and both arrows have to fit a 360px phone. */
      @media (pointer: coarse) {
        & > :global(.btn) { padding-inline: .5rem; }

        & .viewer-controls :global(.btn--icon) {
          width: 2.5rem;
          height: 2.5rem;
        }
      }
    }
  }
</style>

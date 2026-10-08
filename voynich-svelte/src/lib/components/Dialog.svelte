<script>
  import Button from '$lib/components/Button.svelte';
  import { tt } from '$lib/i18n/locale.svelte.js';

  const TILT_MAX = 6;
  const VIEWPORT_MARGIN = 8;

  /**
   * @type {{
   *   title: string,
   *   ariaLabel?: string,
   *   storageKey: string,
   *   defaultPosition?: { left: number, top: number },
   *   onClose?: () => void,
   *   header?: import('svelte').Snippet,
   *   children: import('svelte').Snippet,
   *   class?: string,
   *   tilt?: boolean,
   *   persistSize?: boolean,
   *   theme?: 'light' | 'dark',
   * }}
   */
  let {
    title,
    ariaLabel = title,
    storageKey,
    defaultPosition = { left: 60, top: 80 },
    onClose,
    header,
    children,
    class: className = '',
    tilt = false,
    persistSize = false,
    theme = 'light',
  } = $props();

  /** @type {HTMLDialogElement | null} */
  let dialogEl = $state(null);

  /** @returns {{ left: number, top: number, width?: number, height?: number }} */
  function readPos() {
    try {
      const raw = sessionStorage.getItem(storageKey);
      return raw ? JSON.parse(raw) : defaultPosition;
    } catch { return defaultPosition; }
  }

  let position = $state(readPos());

  /**
   * Keeps the dialog inside the viewport, e.g. a position stored on a wider
   * screen or a cascade offset that would open off-screen on a phone.
   * @param {{ left: number, top: number }} pos
   */
  function placeInViewport({ left, top }) {
    if (!dialogEl) return;
    const maxLeft = window.innerWidth - dialogEl.offsetWidth - VIEWPORT_MARGIN;
    const maxTop = window.innerHeight - dialogEl.offsetHeight - VIEWPORT_MARGIN;
    dialogEl.style.left = `${Math.max(VIEWPORT_MARGIN, Math.min(left, maxLeft))}px`;
    dialogEl.style.top = `${Math.max(VIEWPORT_MARGIN, Math.min(top, maxTop))}px`;
  }

  $effect(() => {
    if (!dialogEl) return;
    if (persistSize && position.width) dialogEl.style.width = `${position.width}px`;
    if (persistSize && position.height) dialogEl.style.height = `${position.height}px`;
    dialogEl.show();
    placeInViewport(position);
  });

  $effect(() => {
    if (!dialogEl || !persistSize) return;
    /** @type {ReturnType<typeof setTimeout>} */
    let debounce;
    const observer = new ResizeObserver(() => {
      clearTimeout(debounce);
      debounce = setTimeout(() => {
        if (!dialogEl) return;
        position = { ...position, width: dialogEl.offsetWidth, height: dialogEl.offsetHeight };
        try { sessionStorage.setItem(storageKey, JSON.stringify(position)); }
        catch { /* silent */ }
      }, 300);
    });
    observer.observe(dialogEl);
    return () => {
      clearTimeout(debounce);
      observer.disconnect();
    };
  });

  let isDragging = $state(false);
  /** @type {{ x: number, y: number }} */
  let dragStart = $state({ x: 0, y: 0 });
  /** @type {{ x: number, y: number }} */
  let dragInitial = $state({ x: 0, y: 0 });

  /** @param {PointerEvent} e */
  function startDrag(e) {
    if (!dialogEl) return;
    if (e.target instanceof Element && e.target.closest('button, a')) return;
    isDragging = true;
    dragStart = { x: e.clientX, y: e.clientY };
    dragInitial = { x: dialogEl.offsetLeft, y: dialogEl.offsetTop };
    if (e.currentTarget instanceof Element) {
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  }

  /** @param {PointerEvent} e */
  function onDrag(e) {
    if (!isDragging || !dialogEl) return;
    dialogEl.style.left = `${dragInitial.x + (e.clientX - dragStart.x)}px`;
    dialogEl.style.top = `${dragInitial.y + (e.clientY - dragStart.y)}px`;
  }

  function endDrag() {
    if (!isDragging) return;
    isDragging = false;
    if (dialogEl) {
      placeInViewport({ left: dialogEl.offsetLeft, top: dialogEl.offsetTop });
      position = { ...position, left: dialogEl.offsetLeft, top: dialogEl.offsetTop };
      try { sessionStorage.setItem(storageKey, JSON.stringify(position)); }
      catch { /* silent */ }
    }
  }

  let tiltX = $state(0);
  let tiltY = $state(0);
  let glowX = $state(50);
  let glowY = $state(50);

  /** @param {PointerEvent} e */
  function onTiltMove(e) {
    if (!dialogEl || e.pointerType === 'touch') return;
    const rect = dialogEl.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    tiltX = (.5 - py) * TILT_MAX * 2;
    tiltY = (px - .5) * TILT_MAX * 2;
    glowX = px * 100;
    glowY = py * 100;
  }

  function resetTilt() {
    tiltX = 0;
    tiltY = 0;
  }
</script>

<dialog
  bind:this={dialogEl}
  class="app-dialog {className}"
  class:dragging={isDragging}
  class:tilt-enabled={tilt}
  class:app-dialog--dark={theme === 'dark'}
  onclose={onClose}
  aria-label={ariaLabel}
  style:--rx="{tiltX}deg"
  style:--ry="{tiltY}deg"
  style:--gx="{glowX}%"
  style:--gy="{glowY}%"
  onpointermove={tilt ? onTiltMove : undefined}
  onpointerleave={tilt ? resetTilt : undefined}
>
  <div class="dlg-header" role="group" onpointerdown={startDrag} onpointermove={onDrag} onpointerup={endDrag} onpointercancel={endDrag}>
    <span class="dlg-title">{title}</span>
    {#if header}
      <span class="dlg-header-extra">{@render header()}</span>
    {/if}
    <Button variant="ghost" size="icon" shape="square" onclick={() => dialogEl?.close()} aria-label={tt('common.close')} class="btn-close">✕</Button>
  </div>
  <div class="dlg-body">
    {@render children()}
  </div>
</dialog>

<style>
  .app-dialog {
    position: fixed;
    top: 5rem;
    left: 1.5rem;
    z-index: var(--z-overlay);
    width: fit-content;
    min-width: 260px;
    max-width: min(80vw, 600px);
    max-height: 70dvh;
    margin: 0;
    padding: 0;
    border: 1px solid var(--border);
    background: var(--parch);
    box-shadow: var(--shadow-xl);
    border-radius: var(--radius-md);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    resize: both;
    opacity: 1;
    scale: 1;
    transition: opacity var(--t-slow) ease, scale var(--t-slow) ease, overlay var(--t-slow) allow-discrete, display var(--t-slow) allow-discrete;

    @starting-style {
      opacity: 0;
      scale: .97;
    }

    &.dragging {
      cursor: grabbing;
      user-select: none;
    }

    &.tilt-enabled {
      background:
        radial-gradient(circle at var(--gx, 50%) var(--gy, 50%), color-mix(in srgb, var(--gold) 12%, transparent) 0%, transparent 65%),
        var(--parch);
      transform: perspective(1000px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg));
      transform-style: preserve-3d;
      transition: opacity var(--t-slow) ease, scale var(--t-slow) ease, transform var(--t-fast) ease, box-shadow var(--t-fast) ease, overlay var(--t-slow) allow-discrete, display var(--t-slow) allow-discrete;

      &:hover {
        box-shadow: var(--shadow-xl), 0 2px 40px color-mix(in srgb, var(--gold) 12%, transparent);
      }

      @media (prefers-reduced-motion: reduce) {
        transform: none !important;
      }

      @media (pointer: coarse) {
        transform: none;
      }
    }

    &.app-dialog--dark {
      background: var(--dark-surface);
      border-color: var(--dark-border);
      box-shadow: var(--shadow-xl), 0 0 32px rgba(0, 0, 0, .45);

      & .dlg-header {
        background: color-mix(in srgb, var(--dark-text) 6%, var(--dark-surface));
        border-bottom-color: var(--dark-border);

        & .dlg-title { color: var(--dark-text); }

        & .dlg-header-extra { color: var(--dark-text-mid); }

        & :global(.btn) {
          color: var(--dark-text-dim);
          border-color: var(--dark-border);

          &:hover:not(:disabled) {
            color: white;
            background: color-mix(in srgb, var(--dark-text) 12%, transparent);
            border-color: color-mix(in srgb, var(--dark-text) 30%, transparent);
          }
        }
      }

      & .dlg-body {
        scrollbar-color: var(--dark-border) transparent;

        &::-webkit-scrollbar-thumb { background: var(--dark-border); }
      }
    }

    & .dlg-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: .5rem;
      padding: .3rem .6rem;
      background: var(--parch-dk);
      cursor: grab;
      user-select: none;
      touch-action: none;
      border-bottom: 1px solid var(--border);
      flex-shrink: 0;

      &:active {
        cursor: grabbing;
      }

      & .dlg-title {
        font-family: var(--font-smallcaps);
        font-size: var(--text-xs);
        letter-spacing: .06em;
        color: var(--ink);
        white-space: nowrap;
      }

      & .dlg-header-extra {
        display: inline-flex;
        align-items: center;
        font-family: var(--font-mono);
        font-size: var(--text-mono);
        color: var(--ink-f);
        letter-spacing: .04em;
        margin-right: auto;
        margin-left: 1rem;

        &:has(:global(.btn)) {
          margin-right: 0;
          margin-left: auto;
        }
      }

      & :global(.btn.btn-close) {
        padding-top: 0.25em;
      }
    }

    & .dlg-body {
      flex: 1;
      overflow-y: auto;
      padding: .65rem .8rem;
      scrollbar-width: thin;
      scrollbar-color: var(--border) transparent;

      &::-webkit-scrollbar { width: 5px; }
      &::-webkit-scrollbar-track { background: transparent; }

      &::-webkit-scrollbar-thumb {
        background: var(--border);
        border-radius: var(--radius-sm);
      }
    }
  }
</style>

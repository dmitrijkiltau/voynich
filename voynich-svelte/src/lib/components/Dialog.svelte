<script>
  import Button from '$lib/components/Button.svelte';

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
  } = $props();

  /** @type {HTMLDialogElement | null} */
  let dialogEl = $state(null);

  /** @returns {{ left: number, top: number }} */
  function readPos() {
    try {
      const raw = sessionStorage.getItem(storageKey);
      return raw ? JSON.parse(raw) : defaultPosition;
    } catch { return defaultPosition; }
  }

  let position = $state(readPos());

  $effect(() => {
    if (!dialogEl) return;
    dialogEl.style.left = `${position.left}px`;
    dialogEl.style.top = `${position.top}px`;
    dialogEl.show();
  });

  let isDragging = $state(false);
  /** @type {{ x: number, y: number }} */
  let dragStart = $state({ x: 0, y: 0 });
  /** @type {{ x: number, y: number }} */
  let dragInitial = $state({ x: 0, y: 0 });

  /** @param {PointerEvent} e */
  function startDrag(e) {
    if (!dialogEl) return;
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
    isDragging = false;
    if (dialogEl) {
      position = { left: dialogEl.offsetLeft, top: dialogEl.offsetTop };
      try { sessionStorage.setItem(storageKey, JSON.stringify(position)); }
      catch { /* silent */ }
    }
  }
</script>

<dialog
  bind:this={dialogEl}
  class="app-dialog {className}"
  class:dragging={isDragging}
  onclose={onClose}
  aria-label={ariaLabel}
>
  <div class="dlg-header" role="group" onpointerdown={startDrag} onpointermove={onDrag} onpointerup={endDrag}>
    <span class="dlg-title">{title}</span>
    {#if header}
      <span class="dlg-header-extra">{@render header()}</span>
    {/if}
    <Button variant="ghost" size="icon" shape="square" onclick={() => dialogEl?.close()} aria-label="Schließen">✕</Button>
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
    width: fit-content;
    min-width: 260px;
    max-width: min(80vw, 600px);
    max-height: 70dvh;
    margin: 0;
    padding: 0;
    border: 1px solid var(--border);
    background: var(--parch);
    box-shadow: var(--shadow-panel);
    border-radius: 4px;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    resize: both;

    &.dragging {
      cursor: grabbing;
      user-select: none;
    }
  }

  .dlg-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: .4rem .6rem;
    background: var(--parch-dk);
    cursor: grab;
    user-select: none;
    border-bottom: 1px solid var(--border);
    flex-shrink: 0;
  }

  .dlg-title {
    font-family: var(--font-smallcaps);
    font-size: var(--text-xs);
    letter-spacing: .08em;
    color: var(--ink);
    white-space: nowrap;
  }

  .dlg-header-extra {
    display: inline-flex;
    align-items: center;
    font-family: var(--font-mono);
    font-size: var(--text-2xs);
    color: var(--ink-f);
    letter-spacing: .04em;
    margin-right: auto;
    margin-left: 1rem;
  }

  .dlg-body {
    flex: 1;
    overflow-y: auto;
    padding: .5rem .6rem;

    &::-webkit-scrollbar { width: 4px; }
  }
</style>

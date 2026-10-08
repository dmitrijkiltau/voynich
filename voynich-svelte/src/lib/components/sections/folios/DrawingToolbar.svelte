<script>
  import Button from '$lib/components/Button.svelte';
  import { DRAW_COLORS } from './drawing-store.svelte.js';
  import { tt } from '$lib/i18n/locale.svelte.js';

  /**
   * @type {{
   *   store: any,
   *   onClose: () => void,
   * }}
   */
  let { store, onClose } = $props();

  /** @param {string} key */
  function colorLabel(key) {
    return tt('draw.colorName.' + key);
  }

  /** @param {Event} e */
  function onWidthInput(e) {
    const value = /** @type {HTMLInputElement} */ (e.currentTarget).valueAsNumber;
    if (Number.isFinite(value)) store.setWidth(Math.min(60, Math.max(1, Math.round(value))));
  }

  const dotSize = $derived(Math.max(3, Math.round(store.width * 0.4)));
</script>

<div class="draw-toolbar">
  <div class="dt-group" role="group" aria-label={tt('draw.tools')}>
    <Button
      variant="ghost"
      size="icon"
      shape="square"
      active={store.tool === 'pen'}
      activeVariant="soft"
      title={tt('draw.pen')}
      aria-label={tt('draw.pen')}
      onclick={() => store.setTool('pen')}
    >
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.83 2.83 0 0 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>
    </Button>
    <Button
      variant="ghost"
      size="icon"
      shape="square"
      active={store.tool === 'highlighter'}
      activeVariant="soft"
      title={tt('draw.highlighter')}
      aria-label={tt('draw.highlighter')}
      onclick={() => store.setTool('highlighter')}
    >
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.06 11.9l8.07-8.06a2.85 2.85 0 1 1 4.03 4.03l-8.06 8.08"/><path d="M7.07 14.94c-1.66 0-3 1.35-3 3.02 0 1.33-2.5 1.52-2 2.02 1.08 1.1 2.49 2.02 4 2.02 2.2 0 4-1.8 4-4.04a3.01 3.01 0 0 0-3-3.02z"/></svg>
    </Button>
    <Button
      variant="ghost"
      size="icon"
      shape="square"
      active={store.tool === 'eraser'}
      activeVariant="soft"
      title={tt('draw.eraser.tip')}
      aria-label={tt('draw.eraser')}
      onclick={() => store.setTool('eraser')}
    >
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M7 21 19.2 8.8a2 2 0 0 0 0-2.8l-1-1a2 2 0 0 0-2.8 0L3 17v4h4z"/></svg>
    </Button>
  </div>

  <div class="dt-sep"></div>

  <div class="dt-group dt-colors" role="group" aria-label={tt('draw.color')}>
    {#each DRAW_COLORS as key (key)}
      <button
        type="button"
        class="swatch swatch--{key}"
        class:swatch--active={store.color === key}
        title={colorLabel(key)}
        aria-label={tt('draw.color.aria', { color: colorLabel(key) })}
        aria-pressed={store.color === key}
        onclick={() => store.setColor(key)}
      ></button>
    {/each}
  </div>

  <div class="dt-sep"></div>

  <div class="dt-width" title={tt('draw.width')}>
    <div class="dt-width-row">
      <input
        type="number"
        min="1"
        max="60"
        value={store.width}
        oninput={onWidthInput}
        onchange={onWidthInput}
        class="dt-width-num"
        aria-label={tt('draw.width.aria')}
      />
      <input
        type="range"
        min="1"
        max="60"
        value={store.width}
        oninput={onWidthInput}
        aria-label={tt('draw.width')}
      />
      <span class="dt-dot-slot" aria-hidden="true">
        <span
          class="dt-dot dt-dot--{store.color}"
          style="width: {dotSize}px; height: {dotSize}px"
        ></span>
      </span>
    </div>
  </div>

  <div class="dt-sep"></div>

  <div class="dt-group" role="group" aria-label={tt('draw.edit')}>
    <Button
      variant="ghost"
      size="icon"
      shape="square"
      disabled={!store.canUndo}
      title={tt('draw.undo')}
      aria-label={tt('draw.undo')}
      onclick={() => store.undo()}
    >↺</Button>
    <Button
      variant="ghost"
      size="icon"
      shape="square"
      disabled={!store.canRedo}
      title={tt('draw.redo')}
      aria-label={tt('draw.redo')}
      onclick={() => store.redo()}
    >↻</Button>
    <Button
      variant="ghost"
      size="icon"
      shape="square"
      disabled={store.strokes.length === 0}
      title={tt('draw.clear')}
      aria-label={tt('draw.clear')}
      onclick={() => store.clear()}
    >
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
    </Button>
    <Button
      variant="ghost"
      size="icon"
      shape="square"
      active={!store.visible}
      activeVariant="soft"
      title={store.visible ? tt('draw.hide') : tt('draw.show')}
      aria-label={tt('draw.toggle')}
      onclick={() => store.toggleVisible()}
    >
      {#if store.visible}
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
      {:else}
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
      {/if}
    </Button>
  </div>

  <div class="dt-sep"></div>

  <Button
    variant="ghost"
    size="icon"
    shape="square"
    title={tt('draw.exit')}
    aria-label={tt('draw.exit')}
    onclick={onClose}
  >
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
  </Button>
</div>

<style>
  /* Placement is up to the parent (FolioImageViewer stacks it above its controls). */
  .draw-toolbar {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    align-items: center;
    gap: .35rem;
    max-width: 100%;
    padding: .35rem .5rem;
    background: color-mix(in srgb, var(--dark-bg) 85%, transparent);
    border: 1px solid var(--dark-border);
    backdrop-filter: blur(6px);
  }

  .draw-toolbar :global(.btn) {
    background: color-mix(in srgb, var(--dark-surface) 70%, transparent);
    color: var(--dark-text-dim);
    border-color: color-mix(in srgb, var(--dark-text) 12%, transparent);

    &:hover:not(:disabled) {
      background: color-mix(in srgb, var(--dark-text) 15%, transparent);
      color: white;
      border-color: color-mix(in srgb, var(--dark-text) 25%, transparent);
    }
  }

  .draw-toolbar :global(.btn--active) {
    background: color-mix(in srgb, var(--gold) 28%, transparent);
    border-color: color-mix(in srgb, var(--gold) 60%, white);
    color: white;
  }

  .dt-sep {
    width: 1px;
    align-self: stretch;
    background: var(--dark-border);
  }

  .dt-group {
    display: flex;
    align-items: center;
    gap: 2px;
  }

  .dt-colors {
    gap: .35rem;
    padding: 0 .15rem;
  }

  .swatch {
    width: 1.2rem;
    height: 1.2rem;
    padding: 0;
    border-radius: 50%;
    border: 1px solid color-mix(in srgb, var(--dark-text) 30%, transparent);
    cursor: pointer;
    transition: transform var(--t-fast), box-shadow var(--t-fast), border-color var(--t-fast);

    &:hover {
      transform: scale(1.15);
    }

    &.swatch--red   { background: color-mix(in srgb, var(--red)   55%, white); }
    &.swatch--blue  { background: color-mix(in srgb, var(--blue)  60%, white); }
    &.swatch--green { background: color-mix(in srgb, var(--green) 60%, white); }
    &.swatch--gold  { background: color-mix(in srgb, var(--gold)  70%, white); }
    &.swatch--parch { background: var(--parch-l); }

    &.swatch--active {
      outline: 2px solid white;
      outline-offset: 1px;
      border-color: transparent;
    }
  }

  .dt-width {
    display: flex;
    align-items: center;
    padding: 0 .15rem;
  }

  .dt-width-row {
    display: flex;
    align-items: center;
    gap: .4rem;
  }

  .dt-width-row input[type="range"] {
    width: 6rem;
    height: 1rem;
    accent-color: var(--gold);
    cursor: pointer;
  }

  .dt-width-num {
    width: 3rem;
    padding: .15rem .2rem;
    font-family: var(--font-mono);
    font-size: var(--text-mono);
    color: var(--dark-text);
    background: var(--dark-surface);
    border: 1px solid var(--dark-border);
    border-radius: var(--radius-sm);
    text-align: center;
  }

  .dt-width-num:focus-visible {
    outline: 2px solid var(--gold);
    outline-offset: 1px;
  }

  .dt-dot-slot {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    flex-shrink: 0;
  }

  .dt-dot {
    display: block;
    border-radius: 50%;
    flex-shrink: 0;
    transition: width var(--t-fast), height var(--t-fast);

    &.dt-dot--red   { background: color-mix(in srgb, var(--red)   55%, white); }
    &.dt-dot--blue  { background: color-mix(in srgb, var(--blue)  60%, white); }
    &.dt-dot--green { background: color-mix(in srgb, var(--green) 60%, white); }
    &.dt-dot--gold  { background: color-mix(in srgb, var(--gold)  70%, white); }
    &.dt-dot--parch { background: var(--parch-l); }
  }
</style>

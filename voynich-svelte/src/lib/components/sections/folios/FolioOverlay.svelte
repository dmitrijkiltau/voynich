<script>
  import Popover from '$lib/components/Popover.svelte';

  /**
   * @type {{
   *   overlay: { id: string, type: string, label: string, x: number, y: number, desc?: string },
   *   description?: string,
   * }}
   */
  let {
    overlay,
    description = '',
  } = $props();
</script>

<button
  class="overlay overlay--{overlay.type}"
  style="left: {overlay.x}rem; top: {overlay.y}rem"
  popovertarget="folio-overlay-{overlay.id}"
  onpointerdown={e => e.stopPropagation()}
>
  <Popover id="folio-overlay-{overlay.id}" hover={true}>
    {#snippet trigger()}
      <span class="overlay-dot">
        <span class="overlay-dot-inner"></span>
      </span>
      <span class="overlay-label">{overlay.label}</span>
    {/snippet}
    {#if description}
      <p class="overlay-desc">{description}</p>
    {:else}
      <p class="overlay-desc">{overlay.label}</p>
    {/if}
  </Popover>
</button>

<style>
  .overlay {
    position: absolute;
    transform: translate(-50%, -50%);
    display: flex;
    align-items: center;
    gap: .4rem;
    z-index: var(--z-marker);
    user-select: none;
    pointer-events: auto;

    & .overlay-dot {
      display: grid;
      place-content: center;
      width: 2em;
      height: 2em;
      flex-shrink: 0;
      transition: transform var(--t-fast), box-shadow var(--t-fast);
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--dark-bg) 25%, transparent);
      border: 2.5px solid;
      cursor: pointer;
    }

    & .overlay-dot-inner {
      width: .5em;
      height: .5em;
      background: currentColor;
      opacity: .35;
    }

    &:hover .overlay-dot {
      transform: scale(1.35);
      box-shadow: 0 0 0 4px color-mix(in srgb, var(--dark-bg) 35%, transparent);
    }

    &.overlay--morphology .overlay-dot {
      border-color: color-mix(in srgb, var(--red) 60%, white);
      background: color-mix(in srgb, var(--red) 20%, var(--parch));
      color: var(--red);
    }

    &.overlay--layout .overlay-dot {
      border-color: color-mix(in srgb, var(--blue) 60%, white);
      background: color-mix(in srgb, var(--blue) 20%, var(--parch));
      color: var(--blue);
    }

    &.overlay--text .overlay-dot {
      border-color: color-mix(in srgb, var(--green) 60%, white);
      background: color-mix(in srgb, var(--green) 20%, var(--parch));
      color: var(--green);
    }

    &.overlay--signal .overlay-dot {
      border-color: color-mix(in srgb, var(--gold) 60%, white);
      background: color-mix(in srgb, var(--gold) 20%, var(--parch));
      color: var(--gold);
    }

    & .overlay-label {
      display: block;
      font-family: var(--font-smallcaps);
      font-size: 3vw;
      color: var(--dark-text);
      background: color-mix(in srgb, var(--dark-bg) 35%, transparent);
      padding: 0.05em 1em;
      border: 1px solid color-mix(in srgb, var(--dark-text) 12%, transparent);
      white-space: nowrap;
      pointer-events: none;
      backdrop-filter: blur(4px);
      transition: background var(--t-fast), color var(--t-fast);
      margin-left: 0.5em;
    }

    &:hover .overlay-label {
      background: color-mix(in srgb, var(--dark-bg) 65%, transparent);
      color: white;
      border-color: color-mix(in srgb, var(--dark-text) 25%, transparent);
    }

    & .overlay-desc {
      font-family: var(--font-serif);
      font-size: var(--text-xs);
      line-height: 1.5;
      margin: 0;
    }
  }
</style>

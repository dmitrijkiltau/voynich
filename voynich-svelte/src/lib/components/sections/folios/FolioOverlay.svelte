<script>
  import Popover from '$lib/components/Popover.svelte';

  /**
   * Marker on the folio scan. Positioned in image space (rem) inside the
   * viewer's pan layer and counter-scaled by its `--zoom`, so markers keep a
   * constant, tappable on-screen size at every zoom level.
   *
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
  type="button"
  class="overlay overlay--{overlay.type}"
  style:left="{overlay.x}rem"
  style:top="{overlay.y}rem"
  popovertarget="folio-overlay-{overlay.id}"
>
  <Popover id="folio-overlay-{overlay.id}" hover={true}>
    {#snippet trigger()}
      <span class="overlay-dot">
        <span class="overlay-dot-inner"></span>
      </span>
      <span class="overlay-label">{overlay.label}</span>
    {/snippet}
    <p class="overlay-desc">{description || overlay.label}</p>
  </Popover>
</button>

<style>
  .overlay {
    --marker-color: var(--gold);
    --dot-size: 1.75em;

    position: absolute;
    z-index: var(--z-marker);
    display: flex;
    align-items: center;
    gap: .4rem;
    padding: 0;
    font: inherit;
    font-size: var(--text-xs);
    background: none;
    border: none;
    transform-origin: 0 0;
    /* The dot, not the dot plus label, sits on the point. */
    transform: scale(calc(1 / var(--zoom, 1))) translate(calc(var(--dot-size) / -2), -50%);
    user-select: none;
    pointer-events: auto;
    cursor: pointer;

    &.overlay--morphology { --marker-color: var(--red); }
    &.overlay--layout     { --marker-color: var(--blue); }
    &.overlay--text       { --marker-color: var(--green); }
    &.overlay--signal     { --marker-color: var(--gold); }

    & .overlay-dot {
      display: grid;
      place-content: center;
      width: var(--dot-size);
      height: var(--dot-size);
      flex-shrink: 0;
      color: var(--marker-color);
      background: color-mix(in srgb, var(--marker-color) 20%, var(--parch));
      border: 2.5px solid color-mix(in srgb, var(--marker-color) 60%, white);
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--dark-bg) 25%, transparent);
      transition: transform var(--t-fast), box-shadow var(--t-fast);
    }

    & .overlay-dot-inner {
      width: .5em;
      height: .5em;
      background: currentColor;
      opacity: .35;
    }

    & .overlay-label {
      display: block;
      margin-left: .5em;
      padding: .05em 1em;
      font-family: var(--font-smallcaps);
      color: var(--dark-text);
      white-space: nowrap;
      background: color-mix(in srgb, var(--dark-bg) 35%, transparent);
      border: 1px solid color-mix(in srgb, var(--dark-text) 12%, transparent);
      backdrop-filter: blur(4px);
      transition: background var(--t-fast), color var(--t-fast);
    }

    &:is(:hover, :focus-visible) {
      & .overlay-dot {
        transform: scale(1.35);
        box-shadow: 0 0 0 4px color-mix(in srgb, var(--dark-bg) 35%, transparent);
      }

      & .overlay-label {
        color: white;
        background: color-mix(in srgb, var(--dark-bg) 65%, transparent);
        border-color: color-mix(in srgb, var(--dark-text) 25%, transparent);
      }
    }

    /* On narrow viewers the labels would cover the scan: dots only, the label shows on focus. */
    @container viewer (max-width: 640px) {
      &:not(:hover, :focus-visible) .overlay-label { display: none; }
    }

    & .overlay-desc {
      margin: 0;
      font-family: var(--font-serif);
      font-size: var(--text-xs);
      line-height: 1.5;
    }
  }
</style>

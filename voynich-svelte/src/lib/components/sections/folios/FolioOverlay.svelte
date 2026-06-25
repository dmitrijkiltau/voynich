<script>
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

  let hovered = $state(false);
</script>

<div
  class="overlay overlay--{overlay.type}"
  class:overlay--hovered={hovered}
  style="left: {overlay.x}rem; top: {overlay.y}rem"
  role="button"
  tabindex="0"
  onmouseenter={() => hovered = true}
  onmouseleave={() => hovered = false}
  onfocus={() => hovered = true}
  onblur={() => hovered = false}
>
  <span class="overlay-dot">
    <span class="overlay-dot-inner"></span>
  </span>
  <span class="overlay-label">{overlay.label}</span>
</div>

{#if hovered && description}
  <div class="overlay-tooltip" style="left: {overlay.x}rem; top: calc({overlay.y}rem + 1.6rem)">
    {description}
  </div>
{/if}

<style>
  .overlay {
    position: absolute;
    transform: translate(-50%, -50%);
    display: flex;
    align-items: center;
    gap: .4rem;
    cursor: pointer;
    z-index: 20;
    user-select: none;
    pointer-events: auto;
  }

  .overlay-dot {
    width: 2em;
    height: 2em;
    border-radius: 50%;
    display: grid;
    place-content: center;
    flex-shrink: 0;
    transition: transform var(--t-fast), box-shadow var(--t-fast);
    box-shadow: 0 0 0 3px rgba(0,0,0,.25);
    border: 2.5px solid;
  }

  .overlay-dot-inner {
    width: .5em;
    height: .5em;
    border-radius: 50%;
    background: currentColor;
    opacity: .35;
  }

  .overlay--morphology .overlay-dot {
    border-color: color-mix(in srgb, var(--red) 60%, white);
    background: color-mix(in srgb, var(--red) 20%, var(--parch));
    color: var(--red);
  }

  .overlay--layout .overlay-dot {
    border-color: color-mix(in srgb, var(--blue) 60%, white);
    background: color-mix(in srgb, var(--blue) 20%, var(--parch));
    color: var(--blue);
  }

  .overlay--text .overlay-dot {
    border-color: color-mix(in srgb, var(--green) 60%, white);
    background: color-mix(in srgb, var(--green) 20%, var(--parch));
    color: var(--green);
  }

  .overlay--signal .overlay-dot {
    border-color: color-mix(in srgb, var(--gold) 60%, white);
    background: color-mix(in srgb, var(--gold) 20%, var(--parch));
    color: var(--gold);
  }

  .overlay--hovered .overlay-dot,
  .overlay:hover .overlay-dot {
    transform: scale(1.35);
    box-shadow: 0 0 0 4px rgba(0,0,0,.35);
  }

  .overlay-label {
    display: block;
    font-family: var(--font-smallcaps);
    font-size: 3vw;
    color: #eee;
    background: rgba(0,0,0,.35);
    padding: 0.05em 1em;
    border-radius: var(--radius);
    border: 1px solid rgba(255,255,255,.12);
    white-space: nowrap;
    pointer-events: none;
    backdrop-filter: blur(4px);
    transition: background var(--t-fast), color var(--t-fast);
    margin-left: 0.5em;
  }

  .overlay:hover .overlay-label {
    background: rgba(0,0,0,.65);
    color: #fff;
    border-color: rgba(255,255,255,.25);
  }

  .overlay-tooltip {
    width: min(90vw, 60rem);
    position: absolute;
    transform: translateX(-50%);
    z-index: 30;
    font-family: var(--font-mono);
    font-size: 3vw;
    text-wrap: pretty;
    hyphens: auto;
    line-height: 1.45;
    color: #eee;
    background: rgba(0,0,0,.65);
    padding: 1em;
    margin-top: 1em;
    border-radius: var(--radius);
    border: 1px solid rgba(255,255,255,.1);
    backdrop-filter: blur(4px);
    pointer-events: none;
  }
</style>

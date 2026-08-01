<script>
  /**
   * @typedef {{
   *   variant?: 'default' | 'ghost' | 'outline' | 'filled' | 'link',
   *   size?: '2xs' | 'xs' | 'sm' | 'md' | 'icon',
   *   shape?: 'default' | 'square' | 'pill',
   *   tone?: 'default' | 'primary' | 'danger' | 'success' | 'warning' | 'info',
   *   mono?: boolean,
   *   active?: boolean,
   *   activeVariant?: 'filled' | 'outline' | 'soft' | 'accent-left',
   *   fullWidth?: boolean,
   *   disabled?: boolean,
   *   title?: string,
   *   type?: 'button' | 'submit' | 'reset',
   *   href?: string,
   *   target?: string,
   *   onclick?: (e: MouseEvent) => void,
   *   children: import('svelte').Snippet,
   *   icon?: import('svelte').Snippet,
   *   class?: string,
   *   [key: string]: any
   * }}
   */
  let {
    variant = 'default',
    size = 'sm',
    shape = 'default',
    tone = 'default',
    mono = false,
    active = false,
    activeVariant = 'filled',
    fullWidth = false,
    disabled = false,
    title = '',
    type = 'button',
    href = '',
    target = '',
    onclick = undefined,
    class: extraClass = '',
    icon = undefined,
    children,
    ...restProps
  } = $props();

  const _toneColor = $derived(
    tone === 'default' ? 'red' : 
    tone === 'primary' ? 'red' : 
    tone === 'danger' ? 'red' : 
    tone === 'success' ? 'green' : 
    tone === 'warning' ? 'gold' : 
    tone === 'info' ? 'blue' : 'red'
  );

  const buttonType = $derived(type === 'button' || type === 'submit' || type === 'reset' ? type : 'button');

  const classes = $derived.by(() => {
    const parts = ['btn', `btn--${variant}`, `btn--${size}`, `btn--${shape}`];
    const hasTone = variant === 'filled' || variant === 'outline' || (active && (activeVariant === 'filled' || activeVariant === 'soft' || activeVariant === 'outline'));
    if (hasTone) parts.push(`btn--${_toneColor}`);
    if (mono) parts.push('btn--mono');
    if (active) parts.push('btn--active', `btn--active-${activeVariant}`);
    if (fullWidth) parts.push('btn--full');
    return [...parts, extraClass].join(' ');
  });
</script>

{#if href}
<a
  {href}
  {target}
  class={classes}
  {title}
  {onclick}
  {...restProps}
>{@render children()}</a>
{:else}
<button
  type={buttonType}
  class={classes}
  {disabled}
  {title}
  {onclick}
  {...restProps}
>
  {#if icon}
    <span class={`btn-icon ${extraClass}`}>{@render icon()}</span>
  {/if}
  {@render children()}
</button>
{/if}

<style>
  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: .3rem;
    white-space: nowrap;
    cursor: pointer;
    line-height: 1;
    font-family: var(--font-smallcaps);
    letter-spacing: .04em;
    border: 1px solid var(--parch-dk);
    background: color-mix(in srgb, var(--parch) 45%, transparent);
    color: var(--ink-l);
    transition: all var(--t-fast);
    user-select: none;

    &:where(a) {
      text-decoration: none;
    }

    &:hover:not(:disabled) {
      background: color-mix(in srgb, var(--parch) 90%, transparent);
      border-color: var(--border);
      color: var(--ink);
    }

    &:focus-visible {
      outline: 2px solid var(--red);
      outline-offset: 1px;
    }

    &:disabled {
      opacity: .3;
      cursor: not-allowed;
      pointer-events: none;
    }

    &.btn--full {
      width: 100%;
    }
  }

  .btn-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  /* ── Sizes ───────────────────────────────── */

  .btn--2xs {
    padding: .15rem .3rem .1rem;
    font-size: var(--text-xs);
  }

  .btn--xs {
    padding: .2rem .4rem .15rem;
    font-size: var(--text-xs);
  }

  .btn--sm {
    padding: .3rem .4rem 0.2rem;
    font-size: var(--text-xs);
  }

  .btn--md {
    padding: .4rem .65rem .35rem;
    font-size: var(--text-xs);
    letter-spacing: .06em;
  }

  .btn--icon {
    width: 2rem;
    height: 2rem;
    padding: 0;
    font-size: var(--text-base);
    line-height: 1;
  }

  /* ── Shapes ──────────────────────────────── */

  .btn--square {
    border-radius: 0;
    padding-inline: 0;
    aspect-ratio: 1;
  }

  .btn--pill {
    border-radius: 100vmax;
  }

  /* ── Mono (EVA / code font) ──────────────── */

  .btn--mono {
    font-family: var(--font-mono);
  }

  /* ── Base Variants ───────────────────────── */

  /* Default: subtle parchment tint */
  .btn--default {
    background: color-mix(in srgb, var(--parch) 45%, transparent);
    border-color: var(--parch-dk);
    color: var(--ink-l);
  }

  .btn--default:hover:not(:disabled) {
    background: color-mix(in srgb, var(--parch) 90%, transparent);
    border-color: var(--border);
    color: var(--ink);
  }

  /* Ghost: minimal, transparent */
  .btn--ghost {
    background: transparent;
    border-color: transparent;
    color: var(--ink-f);
  }

  .btn--ghost:hover:not(:disabled) {
    background: color-mix(in srgb, var(--ink) 8%, transparent);
    border-color: transparent;
    color: var(--ink);
  }

  /* Outline: border only, transparent bg */
  .btn--outline {
    background: transparent;
    border-width: 1px;
  }

  .btn--outline:hover:not(:disabled) {
    background: color-mix(in srgb, var(--parch) 70%, transparent);
    border-color: var(--border);
    color: var(--ink);
  }

  /* Filled: solid color */
  .btn--filled {
    color: var(--parch);
    border-color: transparent;
  }

  .btn--filled:hover:not(:disabled) {
    filter: brightness(0.9);
    color: var(--red);
  }

  /* Link: underline text */
  .btn--link {
    background: transparent;
    border-color: transparent;
    color: var(--ink-f);
    padding: 0;
    text-decoration: underline;
    text-underline-offset: 2px;
    font-family: var(--font-smallcaps);
  }

  .btn--link:hover:not(:disabled) {
    color: var(--ink);
    background: transparent;
    border-color: transparent;
  }

  .btn--link.btn--mono {
    font-family: var(--font-mono);
  }

  /* ── Tone colors (CSS variables for filled/outline) ──────────────── */

  .btn--red {
    --btn-tone: var(--red);
  }

  .btn--red.btn--filled {
    background: var(--red);
  }

  .btn--red.btn--outline {
    border-color: var(--red);
    color: var(--red);
  }

  .btn--red.btn--outline:hover:not(:disabled) {
    background: color-mix(in srgb, var(--red) 10%, transparent);
    color: var(--red);
  }

  .btn--blue {
    --btn-tone: var(--blue);
  }

  .btn--blue.btn--filled {
    background: var(--blue);
  }

  .btn--blue.btn--outline {
    border-color: var(--blue);
    color: var(--blue);
  }

  .btn--blue.btn--outline:hover:not(:disabled) {
    background: color-mix(in srgb, var(--blue) 10%, transparent);
    color: var(--blue);
  }

  .btn--green {
    --btn-tone: var(--green);
  }

  .btn--green.btn--filled {
    background: var(--green);
  }

  .btn--green.btn--outline {
    border-color: var(--green);
    color: var(--green);
  }

  .btn--green.btn--outline:hover:not(:disabled) {
    background: color-mix(in srgb, var(--green) 10%, transparent);
    color: var(--green);
  }

  .btn--gold {
    --btn-tone: var(--gold);
  }

  .btn--gold.btn--filled {
    background: var(--gold);
  }

  .btn--gold.btn--outline {
    border-color: var(--gold);
    color: var(--gold);
  }

  .btn--gold.btn--outline:hover:not(:disabled) {
    background: color-mix(in srgb, var(--gold) 10%, transparent);
    color: var(--gold);
  }

  /* ── Active variants ─────────────────────── */

  .btn--active-filled {
    background: var(--btn-tone, var(--red));
    border-color: var(--btn-tone, var(--red));
    color: var(--parch);
  }

  .btn--active-filled:hover:not(:disabled) {
    filter: brightness(0.9);
    color: var(--parch);
  }

  .btn--active-outline {
    background: transparent;
    border-color: var(--btn-tone, var(--red));
    color: var(--btn-tone, var(--red));
  }

  .btn--active-outline:hover:not(:disabled) {
    background: color-mix(in srgb, var(--btn-tone, var(--red)) 10%, transparent);
    color: var(--btn-tone, var(--red));
  }

  .btn--active-soft {
    background: color-mix(in srgb, var(--btn-tone, var(--red)) 12%, transparent);
    border-color: color-mix(in srgb, var(--btn-tone, var(--red)) 35%, transparent);
    color: var(--btn-tone, var(--red));
  }

  .btn--active-soft:hover:not(:disabled) {
    background: color-mix(in srgb, var(--btn-tone, var(--red)) 18%, transparent);
    border-color: color-mix(in srgb, var(--btn-tone, var(--red)) 45%, transparent);
    color: var(--btn-tone, var(--red));
  }

  .btn--active-accent-left {
    background: color-mix(in srgb, var(--btn-tone, var(--red)) 7%, transparent);
    border-color: transparent;
    border-left: 2px solid var(--btn-tone, var(--red));
    color: var(--btn-tone, var(--red));
    padding-left: calc(0.4rem - 2px);
  }

  .btn--active-accent-left:hover:not(:disabled) {
    background: color-mix(in srgb, var(--btn-tone, var(--red)) 10%, transparent);
    color: var(--btn-tone, var(--red));
  }

  /* Default active (legacy compat) */
  .btn--active.btn--default {
    background: var(--red);
    border-color: var(--red);
    color: white;
  }

  .btn--active.btn--default:hover:not(:disabled) {
    background: var(--red);
    border-color: var(--red);
    color: white;
  }

  .btn--active.btn--ghost {
    background: transparent;
    border-color: transparent;
    color: var(--ink);
  }

  .btn--active.btn--ghost:hover:not(:disabled) {
    background: transparent;
    border-color: transparent;
    color: var(--ink);
  }
</style>
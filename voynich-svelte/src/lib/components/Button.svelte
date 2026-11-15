<script>
  /**
   * @typedef {{
   *   variant?: 'default' | 'ghost' | 'outline' | 'filled' | 'link',
   *   size?: '2xs' | 'xs' | 'sm' | 'md' | 'lg' | 'icon',
   *   shape?: 'default' | 'square' | 'pill',
   *   tone?: 'default' | 'primary' | 'danger' | 'success' | 'warning' | 'info',
   *   mono?: boolean,
   *   dark?: boolean,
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
    dark = false,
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
    if (dark) parts.push('btn--dark');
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
    gap: .5rem;
    white-space: nowrap;
    cursor: pointer;
    line-height: 1;
    font-family: var(--font-ui);
    font-size: var(--text-btn);
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: .05em;
    border: 1px solid var(--parch-300);
    border-radius: var(--radius-btn);
    background: var(--parch-100);
    color: var(--ink);
    transition: all var(--t-fast);
    user-select: none;

    &:where(a) {
      text-decoration: none;
    }

    &:hover:not(:disabled) {
      background: var(--parch-300);
      border-color: var(--parch-300);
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
    padding: .25rem .625rem;
    font-size: var(--text-2xs);
  }

  .btn--xs {
    padding: .375rem .75rem;
    font-size: var(--text-2xs);
  }

  .btn--sm {
    padding: .5rem 1rem;
  }

  .btn--md {
    padding: .625rem 1rem;
  }

  .btn--lg {
    padding: .875rem 1.5rem;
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
    border-radius: var(--radius-full);
  }

  /* ── Mono (EVA / code font) ──────────────── */

  .btn--mono {
    font-family: var(--font-mono);
    font-size: var(--text-mono);
    text-transform: none;
    letter-spacing: 0;
  }

  /* ── Base Variants ───────────────────────── */

  /* Default variant needs no rule: it's identical to the base .btn look. */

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
    color: var(--parch-50);
    border-color: transparent;
    box-shadow: var(--shadow-sm);
  }

  .btn--filled:hover:not(:disabled) {
    filter: brightness(0.92);
    color: var(--parch-50);
  }

  /* Link: seal text, underline on hover */
  .btn--link {
    background: transparent;
    border-color: transparent;
    color: var(--red);
    padding: 0;
  }

  .btn--link:hover:not(:disabled) {
    color: var(--red-dk);
    background: transparent;
    border-color: transparent;
    text-decoration: underline;
    text-underline-offset: 2px;
  }

  /* ── Tone colors (CSS variables for filled/outline) ──────────────── */

  .btn--red {
    --btn-tone: var(--red);
  }

  .btn--red.btn--filled {
    background: var(--red);
  }

  .btn--red.btn--filled:hover:not(:disabled) {
    filter: none;
    background: var(--red-dk);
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
    color: var(--parch-50);
  }

  .btn--active-filled:hover:not(:disabled) {
    /* Restate the fill: the ghost variant's hover background would otherwise win. */
    background: var(--btn-tone, var(--red));
    border-color: var(--btn-tone, var(--red));
    filter: brightness(0.92);
    color: var(--parch-50);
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

  /* ── Dark surface variant ─────────────────── */

  .btn--dark {
    &:focus-visible {
      outline-color: color-mix(in srgb, var(--gold) 65%, var(--dark-text));
    }

    &.btn--ghost {
      background: transparent;
      border-color: transparent;
      color: var(--dark-text-mid);

      &:hover:not(:disabled) {
        background: color-mix(in srgb, var(--dark-text) 8%, transparent);
        border-color: transparent;
        color: var(--dark-text);
      }
    }

    &.btn--active-soft {
      background: color-mix(in srgb, var(--btn-tone, var(--gold)) 16%, transparent);
      border-color: color-mix(in srgb, var(--btn-tone, var(--gold)) 45%, transparent);
      color: color-mix(in srgb, var(--btn-tone, var(--gold)) 65%, var(--dark-text));

      &:hover:not(:disabled) {
        background: color-mix(in srgb, var(--btn-tone, var(--gold)) 24%, transparent);
        border-color: color-mix(in srgb, var(--btn-tone, var(--gold)) 60%, transparent);
        color: color-mix(in srgb, var(--btn-tone, var(--gold)) 75%, var(--dark-text));
      }
    }
  }
</style>
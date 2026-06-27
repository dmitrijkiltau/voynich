<script>
  /**
   * @type {{
   *   variant?: 'default' | 'blue' | 'green' | 'gold' | 'red' | 'ghost',
   *   size?: 'sm' | 'md',
   *   mono?: boolean,
   *   active?: boolean,
   *   disabled?: boolean,
   *   title?: string,
   *   type?: 'button' | 'submit' | 'reset',
   *   href?: string,
   *   target?: string,
   *   onclick?: (e: MouseEvent) => void,
   *   children: import('svelte').Snippet,
   * }}
   */
  let {
    variant = 'default',
    size = 'sm',
    mono = false,
    active = false,
    disabled = false,
    title = '',
    type = 'button',
    href = '',
    target = '',
    onclick = undefined,
    children,
  } = $props();
</script>

{#if href}
<a
  {href}
  {target}
  class="btn btn--{variant} btn--{size}"
  class:btn--mono={mono}
  class:btn--active={active}
  {title}
  {onclick}
>{@render children()}</a>
{:else}
<button
  {type}
  class="btn btn--{variant} btn--{size}"
  class:btn--mono={mono}
  class:btn--active={active}
  {disabled}
  {title}
  {onclick}
>{@render children()}</button>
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

    &:where(a) {
      text-decoration: none;
    }
    letter-spacing: .04em;
    border: 1px solid var(--parch-dk);
    border-radius: var(--radius-md);
    background: rgba(255, 255, 255, .45);
    color: var(--ink-l);
    transition: all var(--t-fast);
    user-select: none;

    &:hover {
      background: rgba(255, 255, 255, .9);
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
  }

  /* ── Sizes ───────────────────────────────── */

  .btn--sm {
    padding: .3rem .4rem 0.2rem;
    font-size: var(--text-xs);
  }

  .btn--md {
    padding: .4rem .65rem .35rem;
    font-size: var(--text-sm);
    letter-spacing: .06em;
  }

  /* ── Mono (EVA / code font) ──────────────── */

  .btn--mono {
    font-family: var(--font-mono);
  }

  /* ── Variant tints (applied to default size) ── */

  .btn--blue {
    background: color-mix(in srgb, var(--blue) 10%, var(--parch-d));
    border-color: color-mix(in srgb, var(--blue) 30%, transparent);
    color: var(--blue);
  }

  .btn--green {
    background: color-mix(in srgb, var(--green) 10%, var(--parch-d));
    border-color: color-mix(in srgb, var(--green) 30%, transparent);
    color: var(--green);
  }

  .btn--gold {
    background: color-mix(in srgb, var(--gold) 12%, var(--parch-d));
    border-color: color-mix(in srgb, var(--gold) 35%, transparent);
    color: var(--gold);
  }

  .btn--red {
    background: color-mix(in srgb, var(--red) 10%, var(--parch-d));
    border-color: color-mix(in srgb, var(--red) 30%, transparent);
    color: var(--red);
  }

  /* ── Ghost (minimal, transparent) ─────────── */

  .btn--ghost {
    background: transparent;
    border-color: transparent;
    color: var(--ink-f);

    &:hover {
      background: transparent;
      border-color: transparent;
      color: var(--ink);
    }
  }

  /* ── Active (filled variant color) ─────────── */

  .btn--active.btn--default {
    background: var(--red);
    border-color: var(--red);
    color: white;

    &:hover {
      background: var(--red);
      border-color: var(--red);
      color: white;
    }
  }

  .btn--active.btn--blue {
    background: var(--blue);
    border-color: var(--blue);
    color: white;

    &:hover {
      background: var(--blue);
      border-color: var(--blue);
      color: white;
    }
  }

  .btn--active.btn--green {
    background: var(--green);
    border-color: var(--green);
    color: white;

    &:hover {
      background: var(--green);
      border-color: var(--green);
      color: white;
    }
  }

  .btn--active.btn--gold {
    background: var(--gold);
    border-color: var(--gold);
    color: white;

    &:hover {
      background: var(--gold);
      border-color: var(--gold);
      color: white;
    }
  }

  .btn--active.btn--red {
    background: var(--red);
    border-color: var(--red);
    color: white;

    &:hover {
      background: var(--red);
      border-color: var(--red);
      color: white;
    }
  }
</style>

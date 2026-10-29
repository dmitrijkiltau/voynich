<script>
  /**
   * The single stat/KPI tile used everywhere a number needs a label —
   * home page KPI rows, validation protocol summaries, lexicon/grammar
   * detail pages. One shared look (mockup default), plus a `tone` for
   * the two other tiles the design calls for: a plain "light" surface
   * for emphasized single tiles, and colored accent tones for headline
   * pass/warn/fail-style callouts.
   *
   * @typedef {{
   *   value: string|number,
   *   label: string,
   *   sub?: string,
   *   tone?: 'default' | 'light' | 'gold' | 'green' | 'red' | 'blue',
   *   valueClass?: string,
   *   small?: boolean,
   *   size?: 'md' | 'lg',
   *   compact?: boolean,
   *   dim?: boolean,
   *   dark?: boolean,
   *   href?: string,
   *   title?: string,
   *   class?: string,
   * }} StatItem
   */

  /** @type {StatItem} */
  let {
    value,
    label,
    sub = '',
    tone = 'default',
    valueClass = '',
    small = false,
    size = 'md',
    compact = false,
    dim = false,
    dark = false,
    href = '',
    title = '',
    class: className = '',
  } = $props();

  const classes = $derived(
    ['stat-card', `stat-card--${tone}`, `stat-card--${size}`, className, dark ? 'stat-card--dark' : '']
      .filter(Boolean)
      .join(' ')
  );
</script>

<svelte:element this={href ? 'a' : 'div'} {href} class={classes} class:compact class:dim {title}>
  <span class="stat-card-value {valueClass}" class:stat-card-value--text={small}>{value}</span>
  <span class="stat-card-label">{label}</span>
  {#if sub}
    <span class="stat-card-sub">{sub}</span>
  {/if}
</svelte:element>

<style>
  .stat-card {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    text-align: center;
    padding: 1rem;
    border-radius: var(--radius-lg);
    background: var(--parch-200);
    border: 1px solid var(--border);
    text-decoration: none;
    color: inherit;
    transition: transform var(--t-norm), box-shadow var(--t-norm), border-color var(--t-norm);

    &:where(a):hover {
      transform: scale(1.02);
      box-shadow: var(--shadow-md);
      border-color: var(--gold);
    }

    &.compact {
      padding: .6rem .5rem;
      border-radius: var(--radius-md);
    }

    &.dim {
      opacity: .6;
    }

    &.stat-card--light {
      background: var(--parch-100);
      border-color: var(--border);
      box-shadow: var(--shadow-sm);
      /* Plain figures stay neutral; colour is reserved for verdict tones. */
      & .stat-card-value { color: var(--ink); }
    }

    &.stat-card--gold  {
      background: color-mix(in srgb, var(--gold) 12%, var(--parch));
      border-color: color-mix(in srgb, var(--gold) 45%, transparent);
      & .stat-card-value { color: var(--gold); }
    }
    &.stat-card--green {
      background: color-mix(in srgb, var(--green) 12%, var(--parch));
      border-color: color-mix(in srgb, var(--green) 45%, transparent);
      & .stat-card-value { color: var(--green); }
    }
    &.stat-card--red   {
      background: color-mix(in srgb, var(--red) 12%, var(--parch));
      border-color: color-mix(in srgb, var(--red) 45%, transparent);
    }
    &.stat-card--blue  {
      background: color-mix(in srgb, var(--blue) 12%, var(--parch));
      border-color: color-mix(in srgb, var(--blue) 45%, transparent);
      & .stat-card-value { color: var(--blue); }
    }

    &.stat-card--dark {
      background: var(--dark-surface);
      border-color: var(--dark-border);
      box-shadow: none;

      & .stat-card-value {
        color: var(--dark-text);
      }

      & .stat-card-label {
        color: var(--dark-text-dim);
      }

      & .stat-card-sub {
        color: var(--dark-text-mid);
      }

      &.stat-card--light {
        background: color-mix(in srgb, var(--dark-text) 6%, var(--dark-surface));
        border-color: var(--dark-border);
      }

      &.stat-card--gold {
        background: color-mix(in srgb, var(--gold) 20%, var(--dark-surface));
        border-color: color-mix(in srgb, var(--gold) 55%, transparent);
        & .stat-card-value { color: color-mix(in srgb, var(--gold) 70%, var(--dark-text)); }
      }
      &.stat-card--green {
        background: color-mix(in srgb, var(--green) 30%, var(--dark-surface));
        border-color: color-mix(in srgb, var(--green) 55%, transparent);
        & .stat-card-value { color: color-mix(in srgb, var(--green) 55%, var(--dark-text)); }
      }
      &.stat-card--red {
        background: color-mix(in srgb, var(--red) 28%, var(--dark-surface));
        border-color: color-mix(in srgb, var(--red) 55%, transparent);
        & .stat-card-value { color: color-mix(in srgb, var(--red) 55%, var(--dark-text)); }
      }
      &.stat-card--blue {
        background: color-mix(in srgb, var(--blue) 30%, var(--dark-surface));
        border-color: color-mix(in srgb, var(--blue) 55%, transparent);
        & .stat-card-value { color: color-mix(in srgb, var(--blue) 55%, var(--dark-text)); }
      }

      &:where(a):hover {
        border-color: color-mix(in srgb, var(--gold) 65%, transparent);
        box-shadow: 0 2px 12px color-mix(in srgb, var(--gold) 18%, transparent);
      }
    }

    & .stat-card-value {
      display: block;
      font-family: var(--font-mono);
      font-weight: 700;
      font-size: var(--text-kpi);
      color: var(--red);
      line-height: 1.1;
      margin-bottom: .25rem;

      &.stat-card-value--text {
        font-size: var(--text-lg);
      }

      .stat-card--lg & { font-size: var(--text-2xl); }
      .compact & { font-size: var(--text-lg); margin-bottom: .15rem; }
    }

    & .stat-card-label {
      display: block;
      font-family: var(--font-ui);
      font-size: var(--text-2xs);
      line-height: 1.35;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: .06em;
      color: var(--ink);
    }

    & .stat-card-sub {
      display: block;
      margin-top: .25rem;
      font-size: var(--text-2xs);
      line-height: 1.4;
      font-style: italic;
      color: var(--ink-f);
    }
  }

  /* Pass/warn/fail semantics — the two naming families already in use
     across the app map onto the same colors. */
  .val-ok,      .sc-ok   { color: var(--green) !important; }
  .val-partial, .sc-warn { color: var(--gold) !important; }
  .sc-fail                { color: var(--red) !important; }
  .val-no                 { color: var(--ink-f) !important; }

  /* Dark surface needs the pass/warn/fail accents lightened for contrast. */
  .stat-card--dark .val-ok,      .stat-card--dark .sc-ok   { color: color-mix(in srgb, var(--green) 55%, var(--dark-text)) !important; }
  .stat-card--dark .val-partial, .stat-card--dark .sc-warn { color: color-mix(in srgb, var(--gold) 60%, var(--dark-text)) !important; }
  .stat-card--dark .sc-fail                { color: color-mix(in srgb, var(--red) 55%, var(--dark-text)) !important; }
  .stat-card--dark .val-no                 { color: var(--dark-text-mid) !important; }
</style>

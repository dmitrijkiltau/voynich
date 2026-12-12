<script>
  /**
   * Bordered content card used for callouts, framework steps, and fact
   * tiles — home page pillars, methodology callouts, grammar notes.
   * Replaces the former Box and CardAccent components with one shared
   * look (colors follow the StatCard tone palette).
   *
   * @typedef {Object} Props
   * @property {string} [tag] - Optional small badge above the title (e.g. "01")
   * @property {string} [title] - Optional heading text
   * @property {'default'|'gold'|'green'|'red'|'blue'} [tone='default'] - Accent color
   * @property {'sm'|'md'} [size='md'] - Card size
   * @property {boolean} [dark] - Render on a dark surface
   * @property {string} [class] - Additional CSS classes
   * @property {import('svelte').Snippet} [children]
   */
  let { tag = '', title = '', tone = 'default', size = 'md', dark = false, class: className = '', children = null } = $props();
</script>

<div class="info-card info-card--{tone} info-card--{size} {className}" class:info-card--dark={dark}>
  {#if tag}
    <span class="info-card-tag">{tag}</span>
  {/if}
  {#if title}
    <h3 class="info-card-title">{title}</h3>
  {/if}
  <div class="info-card-body">
    {@render children?.()}
  </div>
</div>

<style>
  .info-card {
    padding: 1.1rem 1.5rem;
    border-radius: var(--radius-lg);
    background: var(--parch-200);
    border: 1px solid var(--border);
    font-size: var(--text-xs);

    &.info-card--sm {
      padding: 1rem 1.2rem;
    }

    &.info-card--gold  { background: color-mix(in srgb, var(--gold) 12%, var(--parch));  border-color: color-mix(in srgb, var(--gold) 45%, transparent); }
    &.info-card--green { background: color-mix(in srgb, var(--green) 12%, var(--parch)); border-color: color-mix(in srgb, var(--green) 45%, transparent); }
    &.info-card--red   { background: color-mix(in srgb, var(--red) 12%, var(--parch));   border-color: color-mix(in srgb, var(--red) 45%, transparent); }
    &.info-card--blue  { background: color-mix(in srgb, var(--blue) 12%, var(--parch));  border-color: color-mix(in srgb, var(--blue) 45%, transparent); }
  }

  .info-card-tag {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 2.2rem;
    height: 2.2rem;
    margin-bottom: .6rem;
    border-radius: var(--radius-md);
    background: var(--parch-d);
    border: 1px solid var(--border);
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--red);

    .info-card--sm & { width: 1.9rem; height: 1.9rem; margin-bottom: .5rem; }
  }

  .info-card--gold  .info-card-tag { color: var(--gold); }
  .info-card--green .info-card-tag { color: var(--green); }
  .info-card--blue  .info-card-tag { color: var(--blue); }

  .info-card-title {
    font-family: var(--font-display);
    font-size: var(--text-lg);
    font-weight: 700;
    line-height: 1.25;
    color: var(--ink);
    margin: 0 0 .35rem;

    .info-card--sm & { font-size: var(--text-base); }
  }

  .info-card-body {
    font-family: var(--font-serif);
    font-size: var(--text-xs);
    color: var(--ink-l);
    line-height: 1.55;

    & :global(p) { margin: 0; }
    & :global(p + p) { margin-top: .6rem; }
  }

  /* ── Dark surface variant ─────────────────── */

  .info-card--dark {
    background: var(--dark-surface);
    border-color: var(--dark-border);

    & .info-card-title { color: var(--dark-text); }
    & .info-card-body  { color: var(--dark-text-dim); }

    & :global(a) {
      color: color-mix(in srgb, var(--gold) 70%, var(--dark-text));
      text-decoration-color: color-mix(in srgb, var(--gold) 40%, transparent);

      &:hover, &:focus-visible {
        color: var(--dark-text);
        text-decoration-color: var(--dark-border);
      }
    }

    & .info-card-tag {
      background: color-mix(in srgb, var(--dark-text) 6%, var(--dark-surface));
      border-color: var(--dark-border);
      color: var(--dark-text-dim);
    }

    &.info-card--gold {
      background: color-mix(in srgb, var(--gold) 18%, var(--dark-surface));
      border-color: color-mix(in srgb, var(--gold) 50%, transparent);
      & .info-card-tag { color: color-mix(in srgb, var(--gold) 70%, var(--dark-text)); }
    }
    &.info-card--green {
      background: color-mix(in srgb, var(--green) 20%, var(--dark-surface));
      border-color: color-mix(in srgb, var(--green) 50%, transparent);
      & .info-card-tag { color: color-mix(in srgb, var(--green) 62%, var(--dark-text)); }
    }
    &.info-card--red {
      background: color-mix(in srgb, var(--red) 18%, var(--dark-surface));
      border-color: color-mix(in srgb, var(--red) 50%, transparent);
      & .info-card-tag { color: color-mix(in srgb, var(--red) 62%, var(--dark-text)); }
    }
    &.info-card--blue {
      background: color-mix(in srgb, var(--blue) 20%, var(--dark-surface));
      border-color: color-mix(in srgb, var(--blue) 50%, transparent);
      & .info-card-tag { color: color-mix(in srgb, var(--blue) 65%, var(--dark-text)); }
    }
  }
</style>

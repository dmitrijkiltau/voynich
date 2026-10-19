<script>
  /**
   * Scrollable, responsive grid of per-folio evidence cards. Owns only the shared
   * shell (scroll container, grid layout, card box + quality accent border) — the
   * caller supplies each card's inner markup via the `card` snippet, since the
   * per-folio data shape differs between callers (grammar rule sub-citations vs.
   * lexicon entry citation strings).
   *
   * @type {{
   *   groups: { folio: string, quality?: 'strong'|'mixed'|'weak'|null }[],
   *   card: import('svelte').Snippet<[any]>,
   *   dark?: boolean,
   * }}
   * `dark` restyles the cards for dark tool surfaces and lets the grid shrink to its content.
   */
  let { groups, card, dark = false } = $props();
</script>

<div class="evidence-scroll" class:evidence-scroll--dark={dark}>
  <div class="evidence-grid">
    {#each groups as group (group.folio)}
      <div class="evidence-card" data-quality={group.quality ?? null}>
        {@render card(group)}
      </div>
    {/each}
  </div>
</div>

<style>
  .evidence-scroll {
    min-height: 30rem;
    max-height: 40dvh;
    overflow-y: auto;
    padding-right: .3rem;
    scrollbar-width: thin;
    scrollbar-color: var(--border) transparent;

    &::-webkit-scrollbar { width: 5px; }
    &::-webkit-scrollbar-thumb { background: var(--border); border-radius: var(--radius-sm); }
  }

  .evidence-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: .6rem;
  }

  .evidence-card {
    padding: .6rem .75rem;
    background: var(--parch-l);
    border: 1px solid var(--border);
    border-top: 3px solid var(--border);
    border-radius: 0 var(--radius-md) var(--radius-md) var(--radius-md);
    transition: box-shadow var(--t-fast) ease;

    &[data-quality='strong'] { border-top-color: color-mix(in srgb, var(--green) 65%, transparent); }
    &[data-quality='mixed']  { border-top-color: color-mix(in srgb, var(--gold) 70%, transparent); }
    &[data-quality='weak']   { border-top-color: color-mix(in srgb, var(--red-dk) 55%, transparent); }

    &:hover { box-shadow: var(--shadow-sm); }
  }

  .evidence-scroll--dark {
    min-height: 0;
    max-height: 28rem;
    scrollbar-color: color-mix(in srgb, var(--dark-text) 22%, transparent) transparent;

    &::-webkit-scrollbar-thumb { background: var(--dark-border); }

    & .evidence-card {
      background: var(--dark-bg);
      border-color: var(--dark-border);
      color: var(--dark-text-dim);

      &:not([data-quality]) { border-top-color: var(--dark-border); }
      &[data-quality='strong'] { border-top-color: color-mix(in srgb, var(--green) 55%, var(--dark-text)); }
      &[data-quality='mixed']  { border-top-color: color-mix(in srgb, var(--gold) 75%, var(--dark-text)); }
      &[data-quality='weak']   { border-top-color: color-mix(in srgb, var(--red) 55%, var(--dark-text)); }

      &:hover { box-shadow: none; background: color-mix(in srgb, var(--dark-text) 4%, var(--dark-bg)); }
    }
  }
</style>

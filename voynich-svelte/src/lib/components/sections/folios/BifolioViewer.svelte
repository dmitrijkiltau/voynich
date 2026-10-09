<script>
  import { untrack } from 'svelte';
  import { SvelteSet } from 'svelte/reactivity';
  import Button from '$lib/components/Button.svelte';
  import { getLocale, tt } from '$lib/i18n/locale.svelte.js';
  import BifolioFace from './BifolioFace.svelte';
  import { bifolioContent } from './bifolio.content.js';
  import { pageSides, sidePages } from './bifolio.data.js';

  /**
   * @typedef {import('./bifolio.data.js').LeafSide} LeafSide
   * @typedef {import('./bifolio.data.js').Spread} Spread
   * @typedef {import('./bifolio.data.js').BifolioSpread} BifolioSpread
   * @typedef {import('./bifolio.data.js').PageRef} PageRef
   * @typedef {import('./bifolio.server.js').BifolioPageMeta} BifolioPageMeta
   * @typedef {import('./bifolio.data.js').BifolioView} BifolioView
   */

  /**
   * Interactive views of one bifolio: both leaves turnable (recto ↔ verso), the
   * unfolded sheet (outer ↔ inner side), and the openings in which its pages
   * appear under a reading-order model. Mount inside a {#key} on the bifolio ID
   * so turned leaves reset on navigation.
   *
   * @type {{
   *   leaves: [string, string],
   *   view: BifolioView,
   *   spreads: BifolioSpread[],
   *   step: number,
   *   meta?: Record<string, BifolioPageMeta>,
   *   initialPage?: string,
   * }}
   */
  let {
    leaves,
    view,
    spreads,
    step = $bindable(0),
    meta = {},
    initialPage = '',
  } = $props();

  const C = $derived(bifolioContent(getLocale()));

  const [leafA, leafB] = $derived(leaves);
  const initialSide = untrack(() => pageSides(initialPage)[0]);

  /* ── Leaves: each leaf turns independently ── */
  const turnedLeaves = new SvelteSet(initialSide?.side === 'v' ? [initialSide.leaf] : []);
  const allTurned = $derived(leaves.every(leaf => turnedLeaves.has(leaf)));

  /** @param {string} leaf */
  function turnLeaf(leaf) {
    if (turnedLeaves.has(leaf)) turnedLeaves.delete(leaf);
    else turnedLeaves.add(leaf);
  }

  function turnAll() {
    const target = !allTurned;
    for (const leaf of leaves) {
      if (target) turnedLeaves.add(leaf);
      else turnedLeaves.delete(leaf);
    }
  }

  /* ── Sheet: outer side (Bv | Ar) ↔ inner side (Av | Br) ── */
  // Turning the flat sheet about its vertical axis puts Av behind Ar and Br behind Bv,
  // which is exactly the inner side seen from the other face.
  const outerSide = $derived(/** @type {Spread} */ ({ left: { leaf: leafB, side: 'v' }, right: { leaf: leafA, side: 'r' } }));
  const innerSide = $derived(/** @type {Spread} */ ({ left: { leaf: leafA, side: 'v' }, right: { leaf: leafB, side: 'r' } }));
  let sheetTurned = $state(
    untrack(() => !!initialSide && ((initialSide.leaf === leaves[0]) === (initialSide.side === 'v'))),
  );
  const turnSheet = () => (sheetTurned = !sheetTurned);

  /* ── Reading: openings under the selected model ── */
  const current = $derived(Math.max(0, Math.min(step, spreads.length - 1)));
  const spread = $derived(spreads[current]);
  const canPrev = $derived(current > 0);
  const canNext = $derived(current < spreads.length - 1);
  const prevOpening = () => { if (canPrev) step = current - 1; };
  const nextOpening = () => { if (canNext) step = current + 1; };

  /** @param {LeafSide | null} side */
  function sideLabel(side) {
    return side ? `${side.leaf}${side.side}` : '—';
  }

  /** @param {Spread} s */
  function spreadKey(s) {
    return `${sideLabel(s.left)}|${sideLabel(s.right)}`;
  }

  /** @param {LeafSide | null} side */
  function isOwn(side) {
    return !!side && leaves.includes(side.leaf);
  }

  /** @param {EventTarget | null} target */
  function isEditable(target) {
    return target instanceof HTMLElement
      && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));
  }

  /** @param {KeyboardEvent} e */
  function onKeyDown(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || isEditable(e.target)) return;
    if (view === 'reading' && e.key === 'ArrowLeft') prevOpening();
    else if (view === 'reading' && e.key === 'ArrowRight') nextOpening();
    else if (view === 'sheet' && e.key.toLowerCase() === 't') turnSheet();
    else return;
    e.preventDefault();
  }
</script>

<svelte:window onkeydown={onKeyDown} />

{#snippet opening(
  /** @type {Spread} */ s,
  /** @type {(() => void) | undefined} */ onleft,
  /** @type {(() => void) | undefined} */ onright,
  /** @type {string} */ leftLabel,
  /** @type {string} */ rightLabel,
)}
  {@const left = s.left ? sidePages(s.left.leaf, s.left.side) : []}
  {@const right = s.right ? sidePages(s.right.leaf, s.right.side) : []}
  {@const shared = left.some(p => p.image && right.some(q => q.image === p.image))}
  <div class="spread">
    {#if shared}
      <!-- Both sides of this opening are one foldout scan. -->
      <div class="spread-span">
        <BifolioFace
          pages={[...left, ...right.filter(p => !left.some(q => q.id === p.id))]}
          context={!isOwn(s.left) && !isOwn(s.right)}
          {meta}
          onactivate={onright ?? onleft}
          activateLabel={onright ? rightLabel : leftLabel}
        />
      </div>
    {:else}
      <div class="spread-half">
        {#if s.left}
          <BifolioFace pages={left} align="end" context={!isOwn(s.left)} {meta} onactivate={onleft} activateLabel={leftLabel} />
        {:else}
          <span class="spread-closed">{C.closedBook}</span>
        {/if}
      </div>
      <div class="spread-half">
        {#if s.right}
          <BifolioFace pages={right} align="start" context={!isOwn(s.right)} {meta} onactivate={onright} activateLabel={rightLabel} />
        {:else}
          <span class="spread-closed">{C.closedBook}</span>
        {/if}
      </div>
    {/if}
  </div>
{/snippet}

<div class="bifolio-viewer">
  {#if view === 'leaves'}
    <div class="leaves">
      {#each leaves as leaf (leaf)}
        {@const turned = turnedLeaves.has(leaf)}
        {@const label = tt('bifolio.turnLeaf', { leaf })}
        <div class="leaf">
          <div class="flip" class:flip--turned={turned}>
            <div class="flip-face" inert={turned}>
              <BifolioFace pages={sidePages(leaf, 'r')} {meta} onactivate={() => turnLeaf(leaf)} activateLabel={label} />
            </div>
            <div class="flip-face flip-face--back" inert={!turned}>
              <BifolioFace pages={sidePages(leaf, 'v')} {meta} onactivate={() => turnLeaf(leaf)} activateLabel={label} />
            </div>
          </div>
          <Button variant="ghost" size="sm" onclick={() => turnLeaf(leaf)} aria-label={label} title={label}>
            ↻ {leaf} · {turned ? C.verso : C.recto}
          </Button>
        </div>
      {/each}
    </div>
    <div class="viewer-bar">
      <Button variant="ghost" size="sm" onclick={turnAll}>↻ {C.turnAll}</Button>
    </div>
  {:else if view === 'sheet'}
    <div class="sheet">
      <div class="flip flip--sheet" class:flip--turned={sheetTurned}>
        <div class="flip-face" inert={sheetTurned}>
          {@render opening(outerSide, turnSheet, turnSheet, C.turnSheet, C.turnSheet)}
        </div>
        <div class="flip-face flip-face--back" inert={!sheetTurned}>
          {@render opening(innerSide, turnSheet, turnSheet, C.turnSheet, C.turnSheet)}
        </div>
      </div>
    </div>
    <div class="viewer-bar">
      <span class="bar-label">{sheetTurned ? C.innerSide : C.outerSide}</span>
      <Button variant="ghost" size="sm" onclick={turnSheet} title="{C.turnSheet} (T)">↻ {C.turnSheet}</Button>
    </div>
  {:else if spread}
    <div class="reading">
      {#key spreadKey(spread)}
        <div class="reading-opening">
          {@render opening(
            spread,
            canPrev ? prevOpening : undefined,
            canNext ? nextOpening : undefined,
            C.prevOpening,
            C.nextOpening,
          )}
        </div>
      {/key}
    </div>
    <div class="viewer-bar">
      <Button variant="ghost" size="sm" disabled={!canPrev} onclick={prevOpening} aria-label={C.prevOpening} title={C.prevOpening}>←</Button>
      <span class="bar-label">{tt('bifolio.opening', { n: current + 1, total: spreads.length })}</span>
      <Button variant="ghost" size="sm" disabled={!canNext} onclick={nextOpening} aria-label={C.nextOpening} title={C.nextOpening}>→</Button>
    </div>
    <ol class="openings" aria-label={C.openingsAria}>
      {#each spreads as s, i (spreadKey(s))}
        {#if s.skipped}
          <li class="openings-gap" title={tt('bifolio.skipped', { n: s.skipped })}>⋯ {s.skipped} ⋯</li>
        {/if}
        <li>
          <button
            type="button"
            class="opening-chip"
            class:opening-chip--active={i === current}
            aria-current={i === current ? 'step' : undefined}
            onclick={() => (step = i)}
          >
            <span class:own={isOwn(s.left)}>{sideLabel(s.left)}</span>
            <span class="chip-gutter">|</span>
            <span class:own={isOwn(s.right)}>{sideLabel(s.right)}</span>
          </button>
        </li>
      {/each}
    </ol>
  {/if}
</div>

<style>
  .bifolio-viewer {
    overflow: clip;
    --page-h: min(68svh, 56rem);

    display: flex;
    flex-direction: column;
    gap: 1rem;
    padding: 1.5rem 1rem 1rem;

    @media (max-width: 768px) {
      --page-h: min(52svh, 32rem);

      padding-inline: .5rem;
    }
  }

  /* ── 3D turn (leaves and sheet) ───────── */
  /* perspective only reaches direct children, so it sits on each flip's parent. */
  .leaf, .sheet { perspective: 2400px; }

  .flip {
    display: grid;
    grid-template-rows: var(--page-h);
    transform-style: preserve-3d;
    transition: transform calc(var(--t-slower) * 2) ease-in-out;

    &.flip--turned { transform: rotateY(180deg); }

    @media (prefers-reduced-motion: reduce) { transition: none; }
  }

  .flip-face {
    grid-area: 1 / 1;
    height: var(--page-h);
    min-width: 0;
    backface-visibility: hidden;

    &.flip-face--back { transform: rotateY(180deg); }
  }

  /* ── Leaves ───────────────────────────── */
  .leaves {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 2rem;

    @media (max-width: 768px) { gap: .75rem; }
  }

  .leaf {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: .5rem;
    min-width: 0;

    & > .flip { align-self: stretch; }
  }

  /* ── Openings (sheet + reading) ───────── */
  .spread {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-template-rows: minmax(0, 1fr);
    height: var(--page-h);
  }

  .spread-half {
    min-width: 0;
    height: 100%;
  }

  .spread-span {
    grid-column: 1 / -1;
    min-width: 0;
    height: 100%;
  }

  .spread-closed {
    display: grid;
    place-items: center;
    height: 100%;
    font-family: var(--font-smallcaps);
    font-size: var(--text-xs);
    letter-spacing: .12em;
    text-transform: uppercase;
    color: var(--dark-text-mid);
  }

  .reading-opening {
    animation: opening-in var(--t-slower) ease-out;

    @media (prefers-reduced-motion: reduce) { animation: none; }
  }

  @keyframes opening-in {
    from { opacity: 0; translate: 0 .5rem; }
  }

  /* ── Bars ─────────────────────────────── */
  .viewer-bar {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    align-items: center;
    gap: .5rem 1rem;

    & :global(.btn) {
      color: var(--dark-text-dim);
      border-color: color-mix(in srgb, var(--dark-text) 15%, transparent);

      &:hover:not(:disabled) {
        color: white;
        background: color-mix(in srgb, var(--dark-text) 10%, transparent);
      }
    }
  }

  .leaf :global(.btn) {
    font-family: var(--font-mono);
    color: var(--dark-text-dim);

    &:hover { color: white; background: color-mix(in srgb, var(--dark-text) 10%, transparent); }
  }

  .bar-label {
    font-family: var(--font-smallcaps);
    font-size: var(--text-xs);
    letter-spacing: .12em;
    text-transform: uppercase;
    color: var(--dark-text-dim);
  }

  .openings {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    align-items: center;
    gap: .35rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .openings-gap {
    font-family: var(--font-mono);
    font-size: var(--text-mono);
    color: var(--dark-text-mid);
  }

  .opening-chip {
    display: inline-flex;
    gap: .3rem;
    padding: .2rem .5rem;
    font-family: var(--font-mono);
    font-size: var(--text-mono);
    color: var(--dark-text-mid);
    background: color-mix(in srgb, var(--dark-text) 5%, transparent);
    border: 1px solid var(--dark-border);
    border-radius: var(--radius-btn);
    cursor: pointer;
    transition: background var(--t-fast), color var(--t-fast), border-color var(--t-fast);

    &:hover { color: var(--dark-text); }

    & .own { color: var(--dark-text); font-weight: 600; }

    & .chip-gutter { color: var(--dark-border); }

    &.opening-chip--active {
      border-color: color-mix(in srgb, var(--gold) 70%, white);
      background: color-mix(in srgb, var(--gold) 25%, transparent);
    }

    &:focus-visible {
      outline: 2px solid var(--gold);
      outline-offset: 2px;
    }
  }
</style>

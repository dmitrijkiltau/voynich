<script>
  import { leafNumber } from './bifolio.data.js';

  /**
   * @typedef {import('./bifolio.data.js').DiagramLeaf} DiagramLeaf
   * @typedef {import('./bifolio.data.js').DiagramArc} DiagramArc
   */

  /**
   * Collation diagram: leaves as ticks in reading order, one arc per bifolio
   * joining its two leaves. Nested quires draw nested arcs; singulions draw
   * separate humps. Other bifolios link to their own view.
   *
   * @type {{
   *   leaves: DiagramLeaf[],
   *   arcs: DiagramArc[],
   *   currentId: string,
   *   hrefFor: (id: string) => string,
   *   ariaLabel: string,
   *   lostLabel: string,
   * }}
   */
  let { leaves, arcs, currentId, hrefFor, ariaLabel, lostLabel } = $props();

  // SVG user units (rendered 1:1 unless the container is narrower).
  const STEP = 34;
  const PAD = 16;
  const LABEL_H = 18;
  const TICK_H = 16;
  const DEPTH_BASE = 10;
  const DEPTH_PER_LEAF = 9;
  // A cubic with control points at 4/3·d bulges to depth d.
  const BULGE = 4 / 3;

  const baseline = LABEL_H + TICK_H;
  const width = $derived(PAD * 2 + Math.max(leaves.length - 1, 0) * STEP);
  const maxDepth = $derived(Math.max(0, ...arcs.map(depth)));
  const height = $derived(baseline + maxDepth + PAD);

  /** @param {number} i */
  const x = i => PAD + i * STEP;

  /** @param {DiagramArc} arc */
  function depth(arc) {
    return DEPTH_BASE + (arc.to - arc.from) * DEPTH_PER_LEAF;
  }

  /** @param {DiagramArc} arc */
  function arcPath(arc) {
    const c = baseline + depth(arc) * BULGE;
    return `M ${x(arc.from)} ${baseline} C ${x(arc.from)} ${c}, ${x(arc.to)} ${c}, ${x(arc.to)} ${baseline}`;
  }

  /** @param {DiagramArc} arc */
  function arcTitle(arc) {
    const pair = `${leaves[arc.from]?.leaf} + ${leaves[arc.to]?.leaf}`;
    return arc.id ? `${arc.id}: ${pair}` : `${pair} (${lostLabel})`;
  }

  // Current arc last so it paints on top.
  const ordered = $derived([...arcs].sort((a, b) => Number(a.id === currentId) - Number(b.id === currentId)));
</script>

<svg class="quire-diagram" viewBox="0 0 {width} {height}" {width} role="img" aria-label={ariaLabel}>
  {#each leaves as leaf, i (leaf.leaf)}
    <g class="leaf" class:leaf--lost={leaf.lost}>
      <text x={x(i)} y={LABEL_H - 5} text-anchor="middle">{leafNumber(leaf.leaf)}</text>
      <line x1={x(i)} y1={LABEL_H} x2={x(i)} y2={baseline} />
    </g>
  {/each}

  {#each ordered as arc (arc.id ?? `${arc.from}-${arc.to}`)}
    {#if arc.id && arc.id !== currentId}
      <a href={hrefFor(arc.id)} class="arc-link">
        <title>{arcTitle(arc)}</title>
        <path class="arc-hit" d={arcPath(arc)} />
        <path class="arc" d={arcPath(arc)} />
      </a>
    {:else}
      <g class:arc--current={arc.id === currentId} class:arc--lost={arc.lost}>
        <title>{arcTitle(arc)}</title>
        <path class="arc" d={arcPath(arc)} />
      </g>
    {/if}
  {/each}
</svg>

<style>
  .quire-diagram {
    display: block;
    max-width: 100%;
    height: auto;
    overflow: visible;
  }

  .leaf {
    & text {
      font-family: var(--font-mono);
      font-size: var(--text-2xs);
      fill: var(--dark-text-dim);
    }

    & line {
      stroke: var(--dark-text-mid);
      stroke-width: 2;
    }

    &.leaf--lost {
      & text { fill: var(--dark-text-mid); text-decoration: line-through; }
      & line { stroke-dasharray: 3 3; }
    }
  }

  .arc {
    fill: none;
    stroke: var(--dark-text-dim);
    stroke-width: 1.5;
    transition: stroke var(--t-fast), stroke-width var(--t-fast);
  }

  /* Invisible wide stroke so thin arcs are easy to hit. */
  .arc-hit {
    fill: none;
    stroke: transparent;
    stroke-width: 10;
  }

  .arc-link {
    cursor: pointer;

    &:hover .arc, &:focus-visible .arc {
      stroke: var(--dark-text);
      stroke-width: 2.5;
    }

    &:focus-visible { outline: none; }
  }

  .arc--current .arc {
    stroke: var(--gold);
    stroke-width: 3.5;
  }

  .arc--lost .arc {
    stroke: var(--dark-text-mid);
    stroke-dasharray: 4 4;
  }
</style>

<script>
  /**
   * Randstern marker for a folio paragraph.
   *
   * @typedef {Object} Props
   * @property {{ para: string, points: number, color: 'red'|'beige'|'hollow'|'dot'|'core-red-dot'|'core-beige-dot'|'core-red'|'core-beige', loop?: boolean }} star
   */
  let { star } = $props();

  const VIEW = 24;
  const CENTER = VIEW / 2;
  const OUTER = 10;
  const INNER = 4.6;
  const CORE_R = 4;

  /** @param {number} outer @param {number} inner */
  function starPoints(outer, inner) {
    const n = star.points;
    /** @type {string[]} */
    const pts = [];
    for (let i = 0; i < n * 2; i++) {
      const r = i % 2 === 0 ? outer : inner;
      const a = (Math.PI / n) * i - Math.PI / 2;
      pts.push(`${(CENTER + r * Math.cos(a)).toFixed(2)},${(CENTER + r * Math.sin(a)).toFixed(2)}`);
    }
    return pts.join(' ');
  }

  const outerPts = $derived(starPoints(OUTER, INNER));

  const isSolid = $derived(star.color === 'red' || star.color === 'beige');
  const isDot = $derived(star.color === 'dot');
  const isCore = $derived(star.color === 'core-red' || star.color === 'core-beige');
  const isCoreDot = $derived(star.color === 'core-red-dot' || star.color === 'core-beige-dot');

  const fillColor = $derived(
    star.color === 'red' || star.color === 'core-red' || star.color === 'core-red-dot'
      ? 'var(--red)'
      : star.color === 'beige' || star.color === 'core-beige' || star.color === 'core-beige-dot'
        ? 'var(--parch-dk)'
        : null
  );
  const strokeColor = $derived(star.color === 'red' ? 'var(--red)' : 'var(--ink-f)');
</script>

<svg
  class="star star--{star.color}"
  width="1.5em"
  height="1.5em"
  viewBox="0 0 {VIEW} {VIEW}"
  role="img"
  aria-label="Randstern {star.para}"
>
  <polygon
    points={outerPts}
    fill={isSolid ? fillColor : 'none'}
    stroke={strokeColor}
    stroke-width="1.4"
    stroke-linejoin="round"
  />
  {#if isCore || isCoreDot}
    <circle cx={CENTER} cy={CENTER} r={CORE_R} fill={fillColor} />
  {/if}
  {#if isDot || isCoreDot}
    <circle cx={CENTER} cy={CENTER} r="1.3" fill={strokeColor} />
  {/if}
  {#if star.loop}
    <circle cx={CENTER} cy={CENTER} r="11.4" fill="none" stroke={strokeColor} stroke-width="1" />
  {/if}
</svg>

<style>
  .star {
    display: inline-block;
    flex-shrink: 0;
    vertical-align: middle;
    width: 1.5em;
    height: 1.5em;
  }
</style>

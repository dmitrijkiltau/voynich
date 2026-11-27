<script>
  import Star from '$lib/components/Star.svelte';
  import { lazyModule } from '$lib/lazy.svelte.js';
  import { toStars } from '$lib';
  import { tt } from '$lib/i18n/locale.svelte.js';

  /**
   * Detail popover content for a folio margin star.
   *
   * @typedef {Object} Props
   * @property {{ para: string, points: number, color: 'red'|'beige'|'hollow'|'dot'|'core-red-dot'|'core-beige-dot'|'core-red'|'core-beige', loop?: boolean }} star
   * @property {boolean} [showArchive] - adds the archived model's reading of the star type
   */
  let { star, showArchive = false } = $props();

  // Star functions are interpretations of the archived model: loaded behind its toggle.
  const archiveData = lazyModule(() => import('$lib/components/sections/methodology/margin-stars.data.js'), () => showArchive);

  /** @type {Record<string, string>} */
  const STAR_TYPE_MESSAGE = {
    hollow: 'starDetail.hollow',
    dot: 'starDetail.dot',
    'core-red-dot': 'starDetail.coreRedDot',
    'core-beige-dot': 'starDetail.coreBeigeDot',
    'core-red': 'starDetail.coreRed',
    'core-beige': 'starDetail.coreBeige',
    red: 'starDetail.red',
    beige: 'starDetail.beige',
  };

  const typeLabel = $derived(
    tt(star.loop ? 'starDetail.loop' : (STAR_TYPE_MESSAGE[star.color] ?? 'starDetail.fallback'))
  );

  /** @param {Props['star']} s */
  function typeName(s) {
    if (s.loop) return 'Sonderstern';
    if (s.color === 'hollow') return 'Leer';
    if (s.color === 'dot') return 'Punkt';
    if (s.color === 'core-red-dot') return 'Rot gefüllte Mitte, Punkt';
    if (s.color === 'core-beige-dot') return 'Beige gefüllte Mitte, Punkt';
    if (s.color === 'core-red') return 'Rot gefüllte Mitte';
    if (s.color === 'core-beige') return 'Beige gefüllte Mitte';
    if (s.color === 'red') return 'Rot gefüllt';
    if (s.color === 'beige') return 'Beige gefüllt';
    return 'Randstern';
  }

  const type = $derived(archiveData.current?.STAR_TYPES.find(t => t.type === typeName(star)) ?? null);
</script>

<div class="star-detail">
  <div class="star-detail-head">
    <span class="star-detail-preview"><Star star={star} /></span>
    <div class="star-detail-title">
      <strong>{star.para}, {tt('starDetail.points', { n: star.points })}</strong>
      <span class="star-detail-type">{typeLabel}</span>
    </div>
  </div>
  {#if type}
    <p class="star-detail-line">{type.morph}</p>
    <p class="star-detail-line star-detail-line--fn">{type.fn}</p>
    <p class="star-detail-conf"><span class="conf-stars">{toStars(type.confidenceStars)}</span></p>
  {/if}
</div>

<style>
  .star-detail {
    display: grid;
    gap: .25rem;
    min-width: 13rem;

    & .star-detail-head {
      display: flex;
      align-items: center;
      gap: .6rem;
    }

    & .star-detail-preview {
      display: inline-flex;
      font-size: 2.4em;
      line-height: 1;
    }

    & .star-detail-title {
      display: grid;
      font-family: var(--font-display);
      font-size: var(--text-base);
      color: var(--ink);
      line-height: 1.2;
    }

    & .star-detail-type {
      font-family: var(--font-smallcaps);
      font-size: var(--text-xs);
      letter-spacing: .04em;
      color: var(--red);
    }

    & .star-detail-line {
      margin: 0;
      font-size: var(--text-sm);

      &.star-detail-line--fn {
        color: var(--ink-f);
      }
    }

    & .star-detail-conf {
      margin: 0;

      & .conf-stars {
        color: var(--gold);
      }
    }
  }
</style>

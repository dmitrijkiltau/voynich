<script>
  import { folioSlug } from '$lib/eva-utils.js';
  import { folioImageName } from './folio.data.js';
  import { getFolioPageData, REGISTER_LABEL } from './folio-register.data.js';
  import { folioDetailContent } from './folio-detail.content.js';
  import { getLocale, link, tt } from '$lib/i18n/locale.svelte.js';
  import { pick } from '$lib/i18n/messages.js';
  import { STAR_COUNT } from '$lib/star-utils.js';

  const GAP = 8;
  const VIEWPORT_MARGIN = 8;

  /**
   * Native `popover="auto"` anchored next to a folio chip. The parent decides
   * when it opens (hover or tap) and calls `show()` after setting `page` and
   * `anchor`.
   *
   * @type {{
   *   page: { id: string, label: string, st: string } | null,
   *   anchor: HTMLElement | null,
   *   open?: boolean,
   *   onStep?: (dir: -1 | 1) => void,
   *   onpointerenter?: (e: PointerEvent) => void,
   *   onpointerleave?: (e: PointerEvent) => void,
   * }}
   */
  let { page, anchor, open = $bindable(false), onStep, onpointerenter, onpointerleave } = $props();

  /** @type {HTMLDivElement | null} */
  let popoverEl = $state(null);

  const F = $derived(folioDetailContent(getLocale()).fields);

  const data = $derived(page ? getFolioPageData(page.id) : null);
  const slug = $derived(page ? folioSlug(page.id) : '');
  // The register thumbnail: already cached by the chip, a fraction of the full scan's weight.
  const imageUrl = $derived(page ? `/folios/thumbs/${folioImageName(page.id)}.webp` : '');
  // Reserves the image box, so the popover has its final size when first positioned.
  const imageSize = $derived.by(() => {
    const img = anchor?.querySelector('img');
    return img?.naturalWidth ? { width: img.naturalWidth, height: img.naturalHeight } : {};
  });
  const statusLabel = $derived(page ? (tt('status.' + page.st) || page.st) : '');
  const href = $derived(link('/folio/' + slug));
  const bifolioHref = $derived(data?.bifolio?.id ? link(`/bifolio/${data.bifolio.id}?page=${page?.id}`) : '');

  // Identification — only analyzed folios carry it.
  const botanicalId = $derived(data?.analysis?.botanicalId ?? '');
  const stars = $derived(data?.analysis?.confidenceStars ?? 0);

  // Codicological facts — available for (nearly) every transcribed folio.
  const subjectKey = $derived(data?.registerType ?? data?.subject ?? '');
  const subject = $derived(subjectKey ? pick(REGISTER_LABEL[subjectKey] ?? subjectKey, getLocale()) : '');
  const language = $derived(
    [
      data?.languageClass ? tt('folioDetail.currier', { class: data.languageClass }) : '',
      data?.writerHand ? tt('folio.preview.hand', { n: data.writerHand }) : '',
    ].filter(Boolean).join(' · ')
  );
  const quire = $derived(
    [data?.quire?.beinecke, data?.bifolio?.id].filter(Boolean).join(' · ')
  );
  const text = $derived.by(() => {
    const keys = Object.keys(data?.transcriptions?.paragraphs ?? {});
    const paragraphs = keys.filter(k => k.startsWith('P')).length;
    const labels = keys.filter(k => k.startsWith('L')).length;
    return [
      paragraphs ? tt(paragraphs === 1 ? 'folio.preview.paragraph' : 'folio.preview.paragraphs', { n: paragraphs }) : '',
      labels ? tt(labels === 1 ? 'folio.preview.label' : 'folio.preview.labels', { n: labels }) : '',
    ].filter(Boolean).join(' · ');
  });

  const facts = $derived(
    /** @type {[string, string][]} */ ([
      [F.subject, subject],
      [tt('folio.preview.language'), language],
      [F.quire, quire],
      [F.text, text],
    ]).filter(([, value]) => value)
  );

  /** Beside the chip (right, else left), else below/above it; always clamped to the viewport. */
  function position() {
    if (!anchor || !popoverEl) return;
    const a = anchor.getBoundingClientRect();
    const pw = popoverEl.offsetWidth;
    const ph = popoverEl.offsetHeight;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    let left;
    let top;
    if (a.right + GAP + pw <= vw - VIEWPORT_MARGIN) {
      left = a.right + GAP;
      top = a.top;
    } else if (a.left - GAP - pw >= VIEWPORT_MARGIN) {
      left = a.left - GAP - pw;
      top = a.top;
    } else {
      left = a.left + (a.width - pw) / 2;
      top = a.bottom + GAP + ph <= vh - VIEWPORT_MARGIN ? a.bottom + GAP : a.top - GAP - ph;
    }

    popoverEl.style.left = `${Math.max(VIEWPORT_MARGIN, Math.min(left, vw - pw - VIEWPORT_MARGIN))}px`;
    popoverEl.style.top = `${Math.max(VIEWPORT_MARGIN, Math.min(top, vh - ph - VIEWPORT_MARGIN))}px`;
  }

  /** Opens and positions in the same task, so no frame is painted at the viewport origin. */
  export function show() {
    if (!popoverEl) return;
    if (!popoverEl.matches(':popover-open')) popoverEl.showPopover();
    open = true;
    position();
  }

  export function hide() {
    if (popoverEl?.matches(':popover-open')) popoverEl.hidePopover();
  }

  export function isHovered() {
    return popoverEl?.matches(':hover') ?? false;
  }

  /** @param {ToggleEvent} e */
  function onToggle(e) {
    open = e.newState === 'open';
    if (open) position();
  }

  // Re-anchor when the content or anchor changes while open (runs after the DOM update).
  $effect(() => {
    void page;
    void anchor;
    if (open) position();
  });

  // Follow the anchor while the page scrolls or the viewport resizes.
  $effect(() => {
    if (!open) return;
    window.addEventListener('scroll', position, { capture: true, passive: true });
    window.addEventListener('resize', position, { passive: true });
    return () => {
      window.removeEventListener('scroll', position, { capture: true });
      window.removeEventListener('resize', position);
    };
  });
</script>

<div
  bind:this={popoverEl}
  popover="auto"
  role="group"
  class="folio-preview"
  aria-label={page?.id}
  ontoggle={onToggle}
  {onpointerenter}
  {onpointerleave}
>
  {#if page}
    <div class="fp-image">
      {#key imageUrl}
        <img src={imageUrl} alt={page.id} {...imageSize} onload={position}>
      {/key}
    </div>
    <div class="fp-meta">
      <div class="fp-head">
        <span class="fp-id">{page.id}</span>
        <span class="fp-status fp-status--{page.st}">{statusLabel}</span>
        {#if onStep}
          <span class="fp-step">
            <button type="button" aria-label={tt('folio.preview.prev')} title={tt('folio.preview.prev')} onclick={() => onStep(-1)}>‹</button>
            <button type="button" aria-label={tt('folio.preview.next')} title={tt('folio.preview.next')} onclick={() => onStep(1)}>›</button>
          </span>
        {/if}
      </div>

      {#if botanicalId}
        <div class="fp-ident">
          {#if botanicalId}<span class="fp-taxon">{botanicalId}</span>{/if}
          {#if stars}
            <span class="fp-stars" title="{stars}/{STAR_COUNT}">
              {'★'.repeat(stars)}<span class="fp-stars-empty">{'★'.repeat(STAR_COUNT - stars)}</span>
            </span>
          {/if}
        </div>
      {/if}

      {#if facts.length}
        <dl class="fp-facts">
          {#each facts as [label, value] (label)}
            <dt>{label}</dt>
            <dd>{value}</dd>
          {/each}
        </dl>
      {/if}

      <div class="fp-links">
        <a class="fp-open" href={href}>{tt('folio.preview.open')} →</a>
        {#if bifolioHref}
          <a class="fp-secondary" href={bifolioHref} title={tt('folio.bifolio')}>{F.bifolio} →</a>
        {/if}
      </div>
    </div>
  {/if}
</div>

<style>
  .folio-preview {
    position: fixed;
    inset: unset;
    top: 0;
    left: 0;
    margin: 0;
    width: max-content;
    max-width: min(92vw, 34rem);
    max-height: min(80dvh, 35rem);
    overflow: auto;
    padding: .65rem;
    border: 1px solid var(--dark-border);
    border-radius: var(--radius-md);
    background: var(--dark-surface);
    color: var(--dark-text);
    box-shadow: var(--shadow-xl), 0 0 32px color-mix(in srgb, var(--ink) 45%, transparent);
    opacity: 1;
    scale: 1;
    transition: opacity var(--t-fast) ease, scale var(--t-fast) ease, overlay var(--t-fast) allow-discrete, display var(--t-fast) allow-discrete;

    &:popover-open {
      display: flex;
      gap: .75rem;
      align-items: stretch;
    }

    @starting-style {
      opacity: 0;
      scale: .97;
    }

    &:not(:popover-open) {
      opacity: 0;
      scale: .97;
    }

    &::backdrop {
      background: transparent;
    }
  }

  /* Keeps the scan's own aspect ratio; the meta column stretches to its height instead. */
  .fp-image {
    flex: 0 0 9.5rem;
    align-self: flex-start;
    border: 1px solid var(--dark-border);
    background: color-mix(in srgb, var(--dark-text) 5%, var(--dark-surface));

    & img {
      display: block;
      width: 100%;
      height: auto;
    }
  }

  .fp-meta {
    display: flex;
    flex-direction: column;
    gap: .55rem;
    min-width: 0;
    flex: 1;
  }

  .fp-head {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: .5rem;
  }

  .fp-id {
    font-family: var(--font-display);
    font-size: var(--text-lg);
    letter-spacing: .04em;
    color: var(--dark-text);
    line-height: 1.1;
  }

  .fp-status {
    font-family: var(--font-mono);
    font-size: var(--text-mono);
    padding: 1px 6px;
    border: 1px solid;

    &.fp-status--confirmed { background: color-mix(in srgb, var(--gold) 22%, transparent); border-color: color-mix(in srgb, var(--gold) 50%, transparent); color: var(--dark-text-dim); }
    &.fp-status--partial   { background: color-mix(in srgb, var(--gold) 8%, transparent); border-color: var(--dark-border); border-style: dashed; color: var(--dark-text-dim); }
    &.fp-status--none      { background: color-mix(in srgb, var(--dark-text) 8%, transparent); border-color: var(--dark-border); color: var(--dark-text-dim); }
    &.fp-status--lacuna    { background: color-mix(in srgb, var(--dark-text) 5%, transparent); border-color: var(--dark-border); color: var(--dark-text-mid); }
  }

  .fp-step {
    display: inline-flex;
    gap: 2px;
    margin-left: auto;

    & button {
      display: grid;
      place-content: center;
      width: 1.6rem;
      height: 1.6rem;
      padding: 0;
      border: 1px solid var(--dark-border);
      border-radius: var(--radius-sm);
      background: transparent;
      color: var(--dark-text-dim);
      font-size: var(--text-base);
      line-height: 1;
      cursor: pointer;
      transition: color var(--t-fast), border-color var(--t-fast);

      &:hover,
      &:focus-visible {
        color: var(--dark-text);
        border-color: color-mix(in srgb, var(--gold) 55%, transparent);
      }
    }
  }

  .fp-ident {
    display: flex;
    flex-direction: column;
    gap: .1rem;
    padding-left: .55rem;
    border-left: 2px solid color-mix(in srgb, var(--gold) 55%, transparent);
  }

  .fp-taxon {
    font-family: var(--font-serif);
    font-size: var(--text-sm);
    font-style: italic;
    color: var(--dark-text);
    line-height: 1.3;
  }

  .fp-stars {
    font-size: var(--text-xs);
    letter-spacing: .1em;
    color: var(--gold);

    & .fp-stars-empty { color: var(--dark-border); }
  }

  .fp-facts {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: .2rem .65rem;
    margin: 0;
    font-size: var(--text-mono);

    & dt {
      font-family: var(--font-smallcaps);
      letter-spacing: .06em;
      color: var(--dark-text-mid);
    }

    & dd {
      margin: 0;
      font-family: var(--font-mono);
      color: var(--dark-text-dim);
      white-space: nowrap;
    }
  }

  .fp-links {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: .35rem 1rem;
    margin-top: auto;
    padding-top: .5rem;
    border-top: 1px solid var(--dark-border);
  }

  .fp-open,
  .fp-secondary {
    font-family: var(--font-smallcaps);
    font-size: var(--text-xs);
    letter-spacing: .06em;
    text-decoration: none;
    transition: color var(--t-fast);

    &:hover { color: white; }
  }

  .fp-open { color: color-mix(in srgb, var(--gold) 75%, var(--dark-text)); }

  .fp-secondary { color: var(--dark-text-mid); }

  @media (max-width: 480px) {
    .folio-preview:popover-open {
      flex-direction: column;

      & .fp-image {
        flex-basis: auto;
        align-self: center;

        & img {
          width: auto;
          max-height: 14rem;
        }
      }

      & .fp-facts dd { white-space: normal; }
    }
  }
</style>

<script>
  import { toStars } from '$lib';
  import Chip from '$lib/components/Chip.svelte';
  import RuleButton from '$lib/components/RuleButton.svelte';
  import { getLocale, link, tt } from '$lib/i18n/locale.svelte.js';
  import { lexiconContent } from '$lib/components/sections/lexicon/lexicon.content.js';

  const TILT_MAX = 8;

  /**
   * @type {{
   *   entry: {
   *     eva: string, heb?: string, de?: string, uncertain?: boolean, confidenceStars?: number,
   *     morph?: string, corpusType?: string, anchorFolio?: string, folioCount?: number,
   *     register?: string, textFunc?: string, candidate?: boolean, note?: string,
   *     rulesApplied?: string[], relatedTo?: { type: string, eva: string },
   *   },
   *   onNavigate?: () => void,
   *   standalone?: boolean,
   * }}
   */
  let { entry, onNavigate, standalone = true } = $props();

  const C = $derived(lexiconContent(getLocale()));

  /** @type {HTMLDivElement | null} */
  let cardEl = $state(null);
  let tiltX = $state(0);
  let tiltY = $state(0);
  let glowX = $state(50);
  let glowY = $state(50);

  /** @param {PointerEvent} e */
  function onTiltMove(e) {
    if (!standalone || !cardEl || e.pointerType === 'touch') return;
    const rect = cardEl.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    tiltY = (px - .5) * TILT_MAX * 2;
    tiltX = (.5 - py) * TILT_MAX * 2;
    glowX = px * 100;
    glowY = py * 100;
  }

  function resetTilt() {
    tiltX = 0;
    tiltY = 0;
  }
</script>

<div
  bind:this={cardEl}
  class="lex-card"
  class:standalone
  class:embedded={!standalone}
  role="article"
  style:--rx="{tiltX}deg"
  style:--ry="{tiltY}deg"
  style:--gx="{glowX}%"
  style:--gy="{glowY}%"
  onpointermove={standalone ? onTiltMove : undefined}
  onpointerleave={standalone ? resetTilt : undefined}
>
  <div class="lex-card-head">
    {#if entry.corpusType}
      <Chip variant={entry.corpusType === 'A' ? 'blue' : entry.corpusType === 'B' ? 'green' : 'gold'} mono>{entry.corpusType}</Chip>
    {:else}
      <span></span>
    {/if}
    <div class="lex-card-head-right">
      {#if entry.candidate && entry.confidenceStars === 3}<Chip>{C.candidateBadge}</Chip>{/if}
      {#if entry.confidenceStars}
        <span class="lex-conf" class:conf5={entry.confidenceStars === 5}>{toStars(entry.confidenceStars)}</span>
      {/if}
    </div>
  </div>

  <div class="lex-card-art">
    <a href={link('/lexikon/' + encodeURIComponent(entry.eva))} class="lex-eva-link">{entry.eva}</a>
    {#if entry.heb}
      <div class="lex-card-heb">{entry.heb}</div>
    {/if}
  </div>

  {#if entry.register || entry.textFunc}
    <div class="lex-card-typeline">
      {#if entry.register}<Chip variant="red">{entry.register}</Chip>{/if}
      {#if entry.textFunc}<Chip>{entry.textFunc}</Chip>{/if}
    </div>
  {/if}

  <div class="lex-card-text">
    <p class="lex-de">{entry.de ?? '—'}{#if entry.uncertain}<span class="badge-uncertain" title={C.uncertainTitle}>?</span>{/if}</p>
    {#if entry.morph}
      <p class="lex-morph mono">{entry.morph}</p>
    {/if}
  </div>

  {#if entry.rulesApplied?.length || entry.note || entry.relatedTo}
    <div class="lex-card-meta">
      {#if entry.rulesApplied?.length}
        <div class="chip-row">
          {#each entry.rulesApplied as rule (rule)}
            <RuleButton id={rule}>{rule}</RuleButton>
          {/each}
        </div>
      {/if}
      {#if entry.note}
        <p class="lex-note">{entry.note}</p>
      {/if}
      {#if entry.relatedTo}
        <a href={link('/lexikon/' + entry.relatedTo.eva)} class="related-link">→ {entry.relatedTo.type}: {entry.relatedTo.eva}</a>
      {/if}
    </div>
  {/if}

  <div class="lex-card-footer">
    {#if entry.anchorFolio}
      <span class="lex-evidence">{entry.anchorFolio}{#if (entry.folioCount ?? 0) > 1}<span class="lex-evidence-more"> {tt('lexDetail.more', { n: (entry.folioCount ?? 0) - 1 })}</span>{/if}</span>
    {:else}
      <span></span>
    {/if}
    <a href={link('/lexikon/' + encodeURIComponent(entry.eva))} class="panel-action-link" onclick={onNavigate}>{tt('lexDetail.full')}</a>
  </div>
</div>

<style>
  .lex-card {
    display: flex;
    flex-direction: column;
    gap: .6rem;

    &.standalone {
      padding: .9rem 1rem 1rem;
      background:
        radial-gradient(circle at var(--gx, 50%) var(--gy, 50%), color-mix(in srgb, var(--gold) 10%, transparent) 0%, transparent 60%),
        var(--parch);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      box-shadow: var(--shadow-md);
      transform: perspective(900px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg));
      transform-style: preserve-3d;
      transition: transform var(--t-fast) ease, box-shadow var(--t-fast) ease;
      will-change: transform;

      &:hover {
        box-shadow: var(--shadow-lg);
      }

      @media (prefers-reduced-motion: reduce) {
        transform: none !important;
        transition: none;
      }

      @media (pointer: coarse) {
        transform: none;
      }
    }

    &.embedded {
      height: 100%;
    }

    & .lex-card-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: .4rem;
    }

    & .lex-card-head-right {
      display: flex;
      align-items: center;
      gap: .3rem;
    }

    & .lex-conf {
      color: var(--ink-f);
      font-size: var(--text-xs);
      letter-spacing: .02em;
      white-space: nowrap;

      &.conf5 { color: var(--red-dk); }
    }

    & .lex-card-art {
      display: grid;
      place-content: center;
      gap: .3rem;
      padding: .6rem .6rem .7rem;
      background: color-mix(in srgb, var(--parch-d) 60%, transparent);
      border: 1px solid var(--parch-dk);
      border-radius: var(--radius-sm);
      aspect-ratio: 16 / 9;
      text-align: center;
    }

    & .lex-eva-link {
      font-family: var(--font-mono);
      font-size: var(--text-xl);
      font-weight: bold;
      color: var(--red);
      text-decoration: none;
      line-height: 1.2;

      &:hover { text-decoration: underline dotted var(--red); }
    }

    & .lex-card-heb {
      font-family: var(--font-hebrew);
      font-size: var(--text-lg);
      font-weight: 600;
      color: var(--blue);
      direction: rtl;
      line-height: 1.3;
    }

    & .lex-card-typeline {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: .25rem;
    }

    & .lex-card-text {
      display: flex;
      flex-direction: column;
      gap: .3rem;
      padding: .55rem .7rem;
      background: color-mix(in srgb, var(--parch-d) 45%, transparent);
      border-left: 3px solid var(--border);
      border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
    }

    & .lex-de {
      margin: 0;
      font-size: var(--text-base);
      color: var(--ink);
      line-height: 1.45;
      font-style: italic;
    }

    & .lex-morph {
      margin: 0;
      font-size: var(--text-xs);
      color: var(--ink-f);
    }

    & .mono {
      font-family: var(--font-mono);
    }

    & .lex-card-meta {
      display: flex;
      flex-direction: column;
      gap: .3rem;
    }

    & .chip-row {
      display: flex;
      flex-wrap: wrap;
      gap: .25rem;
    }

    & .lex-note {
      margin: 0;
      font-size: var(--text-xs);
      color: var(--ink-f);
      font-style: italic;
      line-height: 1.4;
    }

    & .related-link {
      font-family: var(--font-mono);
      font-size: var(--text-mono);
      color: var(--ink);
      text-decoration: underline dotted var(--ink-f);
    }

    & .lex-card-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: .5rem;
      padding-top: .5rem;
      margin-top: auto;
      border-top: 1px dashed var(--border);
    }

    & .lex-evidence {
      font-size: var(--text-mono);
      font-family: var(--font-mono);
      color: var(--ink-f);
    }

    & .lex-evidence-more {
      color: var(--ink-f);
    }

    & .panel-action-link {
      font-family: var(--font-smallcaps);
      font-size: var(--text-xs);
      letter-spacing: .08em;
      color: var(--red);
      text-decoration: none;
      white-space: nowrap;

      &:hover {
        text-decoration: underline;
      }
    }
  }
</style>

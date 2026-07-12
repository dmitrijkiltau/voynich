<script>
  import { toStars } from '$lib';
  import Chip from '$lib/components/Chip.svelte';
  import FolioButton from '$lib/components/FolioButton.svelte';
  import LexiconButton from '$lib/components/LexiconButton.svelte';
  import Button from '$lib/components/Button.svelte';

  const TILT_MAX = 8;
  const CITATION_LIMIT = 4;

  /**
   * @type {{
   *   rule: {
   *     id: string, corpus?: 'A' | 'B' | 'AB', focus: string, syntax: string, evidence?: string,
   *     confidenceStars?: number, status?: string, folioCount?: number, tokens?: string[],
   *   },
   *   onNavigate?: () => void,
   *   standalone?: boolean,
   * }}
   */
  let { rule, onNavigate, standalone = true } = $props();

  const ruleCitations = $derived(
    rule?.evidence
      ? rule.evidence.split(';').map(/** @type {(s: string) => string} */ s => s.trim()).filter(Boolean)
      : []
  );

  let citationsExpanded = $state(false);

  $effect(() => { rule.id; citationsExpanded = false; });

  /**
   * @param {string} citation
   * @returns {{ folio: string | null, text: string }}
   */
  function parseCitationFolio(citation) {
    const m = citation.match(/^(f\d+[rv]):\s*([\s\S]*)/);
    if (m) return { folio: m[1], text: m[2] };
    return { folio: null, text: citation };
  }

  /**
   * Replace semicolons outside parentheses with line breaks.
   * @param {string} s
   * @returns {string}
   */
  function brAfterSemicolon(s) {
    let depth = 0;
    let inTag = false;
    let lastPlain = '';
    let out = '';
    for (const ch of s) {
      if (ch === '(') depth++;
      else if (ch === ')') depth--;
      else if (ch === ';' && depth === 0 && !inTag) {
        if (lastPlain !== ':') out += ';';
        out += '<br>';
        continue;
      }
      if (ch === '<') inTag = true;
      else if (ch === '>') inTag = false;
      else if (!inTag) lastPlain = ch;
      out += ch;
    }
    return out;
  }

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
  class="rule-card"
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
  <div class="rule-card-head">
    {#if rule.corpus}
      <Chip corpus={rule.corpus}>{rule.corpus}</Chip>
    {:else}
      <span></span>
    {/if}
    <div class="rule-card-head-right">
      {#if rule.status === 'kandidat'}<Chip>Kand.</Chip>{/if}
      {#if rule.confidenceStars}
        <span class="rule-conf" class:conf5={rule.confidenceStars === 5}>{toStars(rule.confidenceStars)}</span>
      {/if}
    </div>
  </div>

  <div class="rule-card-art">
    <a href="/grammatik#{rule.id}" class="rule-id-link">{rule.id}</a>
    <div class="rule-card-focus">{@html rule.focus}</div>
  </div>

  <div class="rule-card-text">
    {@html brAfterSemicolon(rule.syntax)}
  </div>

  {#if rule.tokens?.length || ruleCitations.length}
    <div class="rule-card-meta">
      {#if rule.tokens?.length}
        <div class="chip-row">
          {#each rule.tokens as token (token)}
            <LexiconButton eva={token} mono>{token}</LexiconButton>
          {/each}
        </div>
      {/if}

      {#if ruleCitations.length}
        <ul class="citation-list" class:is-collapsed={!citationsExpanded && ruleCitations.length > CITATION_LIMIT}>
          {#each ruleCitations as c, i (i)}
            {@const { folio, text } = parseCitationFolio(c)}
            <li class:has-folio={!!folio}>
              {#if folio}<FolioButton {folio} mono>{folio}</FolioButton>{/if}
              <span>{@html text}</span>
            </li>
          {/each}
        </ul>
        {#if ruleCitations.length > CITATION_LIMIT}
          <Button variant="link" size="xs" onclick={() => citationsExpanded = !citationsExpanded}>
            {citationsExpanded ? '▲ weniger' : `+${ruleCitations.length - CITATION_LIMIT} weitere`}
          </Button>
        {/if}
      {/if}
    </div>
  {/if}

  <div class="rule-card-footer">
    {#if rule.folioCount}
      <span class="rule-evidence">{rule.folioCount} {rule.folioCount === 1 ? 'Folio' : 'Folios'}</span>
    {:else}
      <span></span>
    {/if}
    <a href="/grammatik#{rule.id}" class="panel-action-link" onclick={onNavigate}>Vollständig →</a>
  </div>
</div>

<style>
  .rule-card {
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
  }

  .rule-card-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: .4rem;
  }

  .rule-card-head-right {
    display: flex;
    align-items: center;
    gap: .3rem;
  }

  .rule-conf {
    color: var(--ink-f);
    font-size: var(--text-xs);
    letter-spacing: .02em;
    white-space: nowrap;

    &.conf5 { color: var(--red-dk); }
  }

  .rule-card-art {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: .3rem;
    padding: .6rem .8rem .7rem;
    background: color-mix(in srgb, var(--parch-d) 60%, transparent);
    border: 1px solid var(--parch-dk);
    border-radius: var(--radius-sm);
    text-align: center;
  }

  .rule-id-link {
    font-family: var(--font-mono);
    font-size: var(--text-xl);
    font-weight: bold;
    color: var(--red);
    text-decoration: none;
    line-height: 1.2;

    &:hover { text-decoration: underline dotted var(--red); }
  }

  .rule-card-focus {
    font-size: var(--text-sm);
    font-weight: 600;
    line-height: 1.4;
    color: var(--ink);
  }

  .rule-card-text {
    font-family: var(--font-serif);
    font-size: var(--text-sm);
    line-height: 1.6;
    padding: .55rem .7rem;
    border-left: 3px solid var(--border);
    background: color-mix(in srgb, var(--parch-d) 45%, transparent);
    border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
    color: var(--ink);
  }

  .rule-card-meta {
    display: flex;
    flex-direction: column;
    gap: .3rem;
  }

  .chip-row {
    display: flex;
    flex-wrap: wrap;
    gap: .25rem;
  }

  /* ── Citation list ────────────────────────────────── */

  .citation-list {
    & li {
      margin: 0;
      padding: 0 0 0 .9rem;
      position: relative;
      font-size: var(--text-xs);
      line-height: 1.5;

      &::before {
        content: '·';
        position: absolute;
        left: 0;
        color: var(--ink-f);
        font-weight: 700;
      }

      &.has-folio {
        display: flex;
        align-items: flex-start;
        gap: .35rem;
        padding-left: 0;

        &::before { display: none; }

        & :global(.chip) {
          flex-shrink: 0;
          min-width: 3.2rem;
        }
      }
    }

    &.is-collapsed li:nth-child(n+5) {
      display: none;
    }
  }

  .rule-card-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: .5rem;
    padding-top: .5rem;
    margin-top: auto;
    border-top: 1px dashed var(--border);
  }

  .rule-evidence {
    font-size: var(--text-2xs);
    font-family: var(--font-mono);
    color: var(--ink-f);
  }

  .panel-action-link {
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
</style>

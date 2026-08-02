<script>
  import { folioSlug } from '$lib/eva-utils.js';
  import { quires, totals } from './folio-register.data.js';
  import { folioRegisterContent } from './folio-register.content.js';
  import { getLocale, tt } from '$lib/i18n/locale.svelte.js';
  import { pick } from '$lib/i18n/messages.js';

  const C = $derived(folioRegisterContent(getLocale()));
</script>

<section id="folio-register">
  <!-- ── Progress hero ──────────────────────────────── -->
  <div class="fr-progress">
    <div class="fr-pct-hero">
      <span class="fr-pct-value">{totals.pctAnalyzed.toFixed(1)}&thinsp;%</span>
      <span class="fr-pct-label">{C.hero.progressLabel}</span>
    </div>
    <div class="fr-global-bar" title={C.hero.progressLabel + ': ' + totals.pctAnalyzed.toFixed(1) + ' %'}>
      <div class="fpgb-done"      style="width:{totals.pctDone}%"     ></div>
      <div class="fpgb-confirmed" style="width:{totals.pctConfirmed}%"></div>
      <div class="fpgb-partial"   style="width:{totals.pctPartial}%"  ></div>
      <div class="fpgb-tick" style="left:{totals.pctDone + totals.pctConfirmed}%"></div>
    </div>
    <div class="fr-bar-labels">
      <span>0 %</span>
      <span class="fr-bar-mark" style="left:{totals.pctDone + totals.pctConfirmed}%">{(totals.pctDone + totals.pctConfirmed).toFixed(0)} %</span>
      <span>100 %</span>
    </div>
  </div>

  <!-- ── Stat cards ─────────────────────────────────── -->
  <div class="fr-stat-cards">
    {#if totals.totalDone}
      <div class="fr-stat-card fr-stat-card--done">
        <span class="fr-stat-n">{totals.totalDone}</span>
        <span class="fr-stat-l">{C.statCards.done}</span>
      </div>
    {/if}
    <div class="fr-stat-card fr-stat-card--confirmed">
      <span class="fr-stat-n">{totals.totalConfirmed}</span>
      <span class="fr-stat-l">{C.statCards.confirmed}</span>
    </div>
    <div class="fr-stat-card fr-stat-card--partial">
      <span class="fr-stat-n">{totals.totalTranscribed}</span>
      <span class="fr-stat-l">{C.statCards.partial}</span>
    </div>
    <div class="fr-stat-card fr-stat-card--none">
      <span class="fr-stat-n">{totals.totalNone}</span>
      <span class="fr-stat-l">{C.statCards.none}</span>
    </div>
    {#if totals.totalLacuna}
      <div class="fr-stat-card fr-stat-card--lacuna">
        <span class="fr-stat-n">{totals.totalLacuna}</span>
        <span class="fr-stat-l">{C.statCards.lacuna}</span>
      </div>
    {/if}
  </div>

  <!-- ── Quire grid ─────────────────────────────────── -->
  <div class="fr-quires">
    {#each quires as q (q.q)}
      <div class="fr-quire fr-quire--{q.hue}">

        <!-- Quire header row -->
        <div class="fr-quire-head">
          <div class="fr-quire-meta">
            <span class="fr-roman">{q.roman}</span>
            {#if q.glyph}<span class="fr-glyph">{q.glyph}</span>{/if}
            <span class="fr-quire-label">{pick(q.label, getLocale())}</span>
          </div>
          <span class="fr-fraction">{q.transcribed}/{q.analyzable}</span>
        </div>

        <!-- Per-quire progress bar -->
        <div class="fr-qbar">
          <div class="fr-qb-done"      style="width:{q.pctDone}%"     ></div>
          <div class="fr-qb-confirmed" style="width:{q.pctConfirmed}%"></div>
          <div class="fr-qb-partial"   style="width:{q.pctPartial}%"  ></div>
        </div>

        <!-- Folio chips -->
        <div class="fr-chips">
          {#each q.pages as p (p.id)}
            <a
              class="fr-chip fr-chip--{p.st}"
              href={p.st !== 'lacuna' ? '/folio/' + folioSlug(p.id) : ''}
              tabindex={p.st === 'lacuna' ? -1 : 0}
              title="{p.id} · {p.st === 'lacuna' ? C.chipTitleLacuna : (tt('status.' + p.st) || C.statCards[p.st])}"
              onclick={(e) => { if (p.st === 'lacuna') e.preventDefault(); }}
            >
              {#if p.st !== 'lacuna'}
                <img
                  class="fr-chip-img"
                  src="/folios/thumbs/{folioSlug(p.id)}.webp"
                  alt=""
                  loading="lazy"
                  onerror={(e) => { const img = /** @type {HTMLImageElement} */ (e.target); img.style.display = 'none'; }}
                >
              {/if}
              <span class="fr-chip-label">{p.label}</span>
            </a>
          {/each}
        </div>
      </div>
    {/each}
  </div>
</section>

<style>
  /* ── Progress hero ────────────────────────────────── */

  .fr-progress {
    padding: 1.5rem 0 1rem;
    border-bottom: 1px solid var(--parch-dk);
    margin-bottom: 1.5rem;
  }

  .fr-pct-hero {
    display: flex;
    align-items: baseline;
    gap: .6rem;
    margin-bottom: .65rem;

    & .fr-pct-value {
      font-family: var(--font-display);
      font-size: var(--text-2xl);
      color: var(--gold);
      line-height: 1;
    }

    & .fr-pct-label {
      font-family: var(--font-smallcaps);
      font-size: var(--text-xs);
      letter-spacing: .1em;
      color: var(--ink-f);
    }
  }

  .fr-global-bar {
    position: relative;
    height: 12px;
    background: var(--parch-d);
    border: 1px solid var(--parch-dk);
    overflow: visible;
    display: flex;
    margin-bottom: .3rem;

    & .fpgb-done {
      height: 100%;
      background: linear-gradient(90deg, var(--gold), color-mix(in srgb, var(--gold) 85%, var(--parch-50)));
      transition: width var(--t-slower) ease;
      flex-shrink: 0;
    }

    & .fpgb-confirmed {
      height: 100%;
      background: linear-gradient(90deg, color-mix(in srgb, var(--gold) 75%, var(--red)), color-mix(in srgb, var(--gold) 60%, var(--parch-d)));
      transition: width var(--t-slower) ease;
      flex-shrink: 0;
    }

    & .fpgb-partial {
      height: 100%;
      background: color-mix(in srgb, var(--gold) 38%, var(--parch-d));
      border-right: 1px dashed var(--border);
      transition: width var(--t-slower) ease;
      flex-shrink: 0;
    }

    & .fpgb-tick {
      position: absolute;
      top: -4px;
      width: 1px;
      height: calc(100% + 8px);
      background: color-mix(in srgb, var(--gold) 80%, transparent);
      pointer-events: none;
    }
  }

  .fr-bar-labels {
    display: flex;
    justify-content: space-between;
    position: relative;
    font-family: var(--font-mono);
    font-size: var(--text-mono);
    color: var(--ink-f);

    & .fr-bar-mark {
      position: absolute;
      transform: translateX(-50%);
      color: var(--gold);
      font-size: var(--text-xs);
    }
  }

  /* ── Stat cards ───────────────────────────────────── */

  .fr-stat-cards {
    display: flex;
    flex-wrap: wrap;
    gap: .6rem;
    margin-bottom: 1.5rem;
  }

  .fr-stat-card {
    flex: 1 1 100px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: .1rem;
    padding: .8rem .6rem;
    border: 1px solid var(--parch-dk);
    border-radius: var(--radius-lg);
    background: var(--parch-l);
    text-align: center;

    & .fr-stat-n {
      font-family: var(--font-display);
      font-size: var(--text-xl);
      line-height: 1;
    }

    & .fr-stat-l {
      font-family: var(--font-smallcaps);
      font-size: var(--text-xs);
      letter-spacing: .1em;
      color: var(--ink-f);
    }

    &.fr-stat-card--done {
      border-color: color-mix(in srgb, var(--gold) 80%, transparent);
      background: color-mix(in srgb, var(--gold) 12%, var(--parch));

      & .fr-stat-n { color: var(--gold); }
    }

    &.fr-stat-card--confirmed {
      border-color: color-mix(in srgb, var(--gold) 55%, transparent);
      background: color-mix(in srgb, var(--gold) 8%, var(--parch));

      & .fr-stat-n { color: color-mix(in srgb, var(--gold) 85%, var(--ink)); }
    }

    &.fr-stat-card--partial {
      & .fr-stat-n { color: color-mix(in srgb, var(--gold) 60%, var(--ink-f)); }
    }

    &.fr-stat-card--none {
      & .fr-stat-n { color: var(--ink-f); }
    }

    &.fr-stat-card--lacuna {
      opacity: .6;

      & .fr-stat-n { color: var(--ink-f); }
    }
  }

  /* ── Quire grid ───────────────────────────────────── */

  .fr-quires {
    display: flex;
    flex-direction: column;
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    overflow: hidden;
    background: linear-gradient(180deg, color-mix(in srgb, var(--dark-text) 12%, transparent) 0%, transparent 100%);
    margin-bottom: 2rem;
  }

  .fr-quire {
    border-bottom: 1px solid color-mix(in srgb, var(--parch-dk) 70%, transparent);
    border-left: 3px solid transparent;
    padding: .6rem .9rem .6rem .75rem;
    transition: background var(--t-fast), opacity var(--t-norm);

    &:last-child { border-bottom: none; }

    &:hover { background: color-mix(in srgb, var(--dark-text) 25%, transparent); }

    &.fr-quire--green { border-left-color: color-mix(in srgb, var(--green) 55%, transparent); }
    &.fr-quire--blue  { border-left-color: color-mix(in srgb, var(--blue)  55%, transparent); }
    &.fr-quire--gold  { border-left-color: color-mix(in srgb, var(--gold)  55%, transparent); }
    &.fr-quire--red   { border-left-color: color-mix(in srgb, var(--red)   55%, transparent); }
  }

  .fr-quire-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: .5rem;
    margin-bottom: .3rem;
  }

  .fr-quire-meta {
    display: flex;
    align-items: baseline;
    gap: .35rem;
    min-width: 0;
  }

  .fr-roman {
    font-family: var(--font-display);
    font-size: var(--text-xs);
    color: var(--ink-l);
    flex-shrink: 0;
    min-width: 2ch;
  }

  .fr-glyph {
    font-size: var(--text-xs);
    color: var(--ink-f);
    flex-shrink: 0;
    line-height: 1;
    opacity: .75;
  }

  .fr-quire-label {
    font-family: var(--font-smallcaps);
    font-size: var(--text-xs);
    letter-spacing: .05em;
    color: var(--ink-f);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .fr-fraction {
    font-family: var(--font-mono);
    font-size: var(--text-mono);
    color: var(--ink-f);
    flex-shrink: 0;
    white-space: nowrap;
  }

  .fr-qbar {
    height: 3px;
    background: var(--parch-d);
    border: 1px solid var(--parch-dk);
    display: flex;
    overflow: hidden;
    margin-bottom: .4rem;

    & .fr-qb-done {
      height: 100%;
      background: var(--gold);
      flex-shrink: 0;
    }

    & .fr-qb-confirmed {
      height: 100%;
      background: color-mix(in srgb, var(--gold) 65%, var(--parch-d));
      flex-shrink: 0;
    }

    & .fr-qb-partial {
      height: 100%;
      background: color-mix(in srgb, var(--gold) 38%, var(--parch-d));
      flex-shrink: 0;
    }
  }

  /* ── Folio chips ──────────────────────────────────── */

  .fr-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5em;
  }

  .fr-chip {
    text-decoration: none;
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    width: 134px;
    padding: 0;
    cursor: pointer;
    transition: transform var(--t-fast), box-shadow var(--t-fast), opacity var(--t-norm);
    border: 1px solid transparent;
    border-radius: var(--radius-md);
    overflow: hidden;

    &:hover { transform: translateY(-3px); z-index: 1; }

    &.fr-chip--done {
      background: color-mix(in srgb, var(--gold) 50%, var(--parch));
      border-color: color-mix(in srgb, var(--gold) 80%, transparent);

      &:hover { box-shadow: 0 2px 8px color-mix(in srgb, var(--gold) 45%, transparent); }
    }

    &.fr-chip--confirmed {
      background: color-mix(in srgb, var(--gold) 28%, var(--parch));
      border-color: color-mix(in srgb, var(--gold) 55%, transparent);

      &:hover { box-shadow: 0 2px 6px color-mix(in srgb, var(--gold) 30%, transparent); }
    }

    &.fr-chip--partial {
      background: color-mix(in srgb, var(--gold) 10%, var(--parch-d));
      border-color: var(--parch-dk);
      border-style: dashed;

      &:hover { box-shadow: var(--shadow-sm); }
    }

    &.fr-chip--none {
      background: var(--parch-l);
      border-color: color-mix(in srgb, var(--parch-dk) 50%, transparent);
      opacity: .45;
    }

    &.fr-chip--lacuna {
      background: var(--parch-l);
      border-color: color-mix(in srgb, var(--border) 30%, transparent);
      border-style: dashed;
      opacity: .25;
      text-decoration: line-through;
      cursor: default;
    }
  }

  .fr-chip-img {
    display: block;
    width: 100%;
    aspect-ratio: 5 / 6;
    object-fit: cover;
    object-position: center 10%;
    transform: scale(1.25);
    z-index: 0;
  }

  .fr-chip-label {
    display: block;
    padding: 1px 2px 2px;
    font-family: var(--font-mono);
    font-size: var(--text-mono);
    line-height: 1.3;
    white-space: nowrap;
    color: inherit;
    font-weight: inherit;
    z-index: 1;
  }

  /* ── Mobile ───────────────────────────────────────── */

  @media (max-width: 680px) {
    .fr-quire-label { display: none; }

    .fr-stat-cards { gap: .4rem; }

    .fr-stat-card {
      flex: 1 1 80px;
      padding: .6rem .4rem;

      & .fr-stat-n { font-size: var(--text-base); }
    }
  }
</style>

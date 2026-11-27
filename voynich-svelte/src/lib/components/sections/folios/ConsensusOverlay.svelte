<script>
  import { deriveParagraphInfo, boundaryFlags } from '$lib/eva-utils.js';
  import { lazyModule } from '$lib/lazy.svelte.js';
  import Dialog from '$lib/components/Dialog.svelte';
  import Popover from '$lib/components/Popover.svelte';
  import Star from '$lib/components/Star.svelte';
  import StarDetail from '$lib/components/StarDetail.svelte';
  import { tt } from '$lib/i18n/locale.svelte.js';
  import { page } from '$app/state';

  let { folioData = null, folioId = '', showArchive = false, onClose } = $props();

  // The archived model is loaded only once its toggle is on.
  const archiveUi = lazyModule(() => import('$lib/components/sections/archive/consensus-archive.ui.js'), () => showArchive);

  // ── Per-line anchors ─────────────────────────────────────────────
  // Each line row carries id="locus-<key>" (e.g. locus-P3.14). A `#locus-…` hash
  // (e.g. from a lexicon concordance) scrolls that line into view inside the
  // dialog and highlights it; `?word=` additionally marks the word in that line.
  // Handled here rather than by native fragment scrolling: the dialog opens via
  // JS after mount, and :target does not follow client-side navigation.

  const LOCUS_PREFIX = 'locus-';

  /** @param {string} locus */
  const lineId = (locus) => LOCUS_PREFIX + locus;

  const targetLocus = $derived(
    page.url.hash.startsWith('#' + LOCUS_PREFIX) ? decodeURIComponent(page.url.hash.slice(LOCUS_PREFIX.length + 1)) : ''
  );
  const targetWord = $derived(page.url.searchParams.get('word') ?? '');

  /** Scrolls the dialog body (not the page) so the target line sits mid-view. */
  $effect(() => {
    const locus = targetLocus;
    void folioId;
    if (!locus) return;
    // The dialog shows itself in its own effect; wait a frame for the layout.
    const frame = requestAnimationFrame(() => {
      const row = document.getElementById(lineId(locus));
      const body = row?.closest('.dlg-body');
      if (!row || !body) return;
      const offset = row.getBoundingClientRect().top - body.getBoundingClientRect().top;
      body.scrollTop += offset - (body.clientHeight - row.offsetHeight) / 2;
    });
    return () => cancelAnimationFrame(frame);
  });

  const _starMap = $derived(
    new Map(
      (folioData?.stars ?? []).map(
        /** @param {{ para: string, points: number }} s */
        s => [s.para, s]
      )
    )
  );
  const starSide = $derived(folioData?.starSide ?? 'left');

  const _consensus = $derived(
    folioData?.transcriptions?.paragraphs
      ? Object.entries(folioData.transcriptions.paragraphs).map(([para, variants]) => {
          const info = deriveParagraphInfo(para, variants);
          const flags = boundaryFlags(info.tokens);
          /** @type {{ tok: import('$lib/eva-utils.js').EvaToken, flag: import('$lib/eva-utils.js').BoundaryFlags }[][]} */
          const segments = [];
          /** @type {{ tok: import('$lib/eva-utils.js').EvaToken, flag: import('$lib/eva-utils.js').BoundaryFlags }[]} */
          let current = [];
          for (let j = 0; j < info.tokens.length; j++) {
            current.push({ tok: info.tokens[j], flag: flags[j] });
            if (flags[j].paragraphEnd) {
              segments.push(current);
              current = [];
            }
          }
          if (current.length) segments.push(current);
          return {
            id: para,
            segments,
            isColophon: flags.at(-1)?.paragraphEnd ?? false,
            star: _starMap.get(para) ?? null,
          };
        })
      : []
  );

  const _groups = $derived.by(() => {
    let closed = true;
    let paraNum = 0;
    return _consensus.map(p => {
      const header = closed ? `Paragraph ${++paraNum}` : null;
      closed = p.isColophon;
      return { header };
    });
  });
</script>

<Dialog
  title={tt('overlay.consensus.title')}
  storageKey="consensusPosition"
  defaultPosition={{ left: 60, top: 80 }}
  {onClose}
  class="consensus-dialog"
  persistSize
>
  {#if _consensus.length}
    {#snippet starPopover(/** @type {any} */ s)}
      {#if s}
        <Popover hover={true}>
          {#snippet trigger()}
            <Star star={s} />
          {/snippet}
          <StarDetail star={s} {showArchive} />
        </Popover>
      {/if}
    {/snippet}

    {#if showArchive}
      <p class="co-archive">{tt('overlay.consensus.archive')}</p>
    {/if}

    <div class="consensus-list">
      {#each _consensus as p, pi (p.id)}
        {#if pi > 0 && _groups[pi].header}
          <div class="consensus-para-spacer"></div>
        {/if}
        <div id={lineId(p.id)} class="consensus-row" class:consensus-row--target={p.id === targetLocus}>
          {#if starSide !== 'right'}
            <span class="consensus-star">{@render starPopover(p.star)}</span>
          {/if}
          <span class="consensus-para">{p.id}</span>
          {#if starSide === 'right'}
            <span class="consensus-star">{@render starPopover(p.star)}</span>
          {/if}
          <div class="consensus-body">
            {#each p.segments as seg, si (si)}
              <div class="consensus-words">
                {#each seg as { tok }, j (j)}
                  <!-- Lexicon readings belong to the archived model: only behind its toggle. -->
                  {@const entry = archiveUi.current?.lexLookup(tok.word) ?? null}
                  {#if archiveUi.current && entry}
                    {@const LexemPopover = archiveUi.current.LexemPopover}
                    <LexemPopover id="co-{p.id}-{si}-{j}" {entry}>
                      {#snippet trigger()}
                        <button type="button" class="consensus-word" class:consensus-word--hit={p.id === targetLocus && tok.word === targetWord}>
                          {tok.word}
                        </button>
                      {/snippet}
                    </LexemPopover>
                  {:else}
                    <span class={showArchive ? 'consensus-unknown' : 'consensus-plain'} class:consensus-word--hit={p.id === targetLocus && tok.word === targetWord}>{tok.word}</span>
                  {/if}
                  {#if tok.postMarkers.includes('plant')}
                    <span class="consensus-plant">{'{plant}'}</span>
                  {/if}
                {/each}
              </div>
            {/each}
          </div>
        </div>
      {/each}
    </div>
  {:else}
    <p class="co-empty">{tt('overlay.consensus.empty')}</p>
  {/if}
</Dialog>

<style>
  :global(.app-dialog.consensus-dialog) {
    min-width: 360px;
    max-width: 80vw;
    max-height: 70dvh;

    @media (max-width: 480px) {
      min-width: 0;
      max-width: calc(100vw - 1rem);
    }
  }

  .consensus-list {
    display: grid;
    gap: 0.4em;
  }

  .co-empty {
    font-style: italic;
    color: var(--ink-f);
    font-size: var(--text-xs);
  }

  .co-archive {
    margin-bottom: .8rem;
    font-size: var(--text-xs);
    color: var(--red);
  }

  /* ── Consensus transcription ─────────────────────── */

  .consensus-row {
    display: flex;
    gap: .5rem;
    align-items: baseline;
    border-radius: var(--radius-sm);

    /* Linked line (#locus-…): flashes on arrival, then keeps a quiet marker. */
    &.consensus-row--target {
      background: color-mix(in srgb, var(--gold) 12%, transparent);
      animation: locus-flash 1.6s ease-out;

      @media (prefers-reduced-motion: reduce) { animation: none; }
    }
  }

  @keyframes locus-flash {
    from { background: color-mix(in srgb, var(--gold) 40%, transparent); }
  }

  .consensus-word--hit {
    outline: 2px solid color-mix(in srgb, var(--gold) 75%, transparent);
    outline-offset: 1px;
    border-radius: var(--radius-sm);
  }

  .consensus-para {
    font-family: var(--font-mono);
    font-size: var(--text-mono);
    color: var(--ink);
    font-weight: 600;
    flex-shrink: 0;
    min-width: 4.5ch;
  }

  .consensus-star {
    display: inline-flex;
    flex-shrink: 0;
    align-self: center;
    transform: translateY(-.1em);
    width: 1.5em;
    justify-content: center;
    line-height: 1;
  }

  .consensus-para-spacer {
    height: 1em;
  }

  .consensus-body {
    display: flex;
    flex-direction: column;
    gap: 1.2rem;
  }

  .consensus-words {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: .2rem .35rem;
    padding-left: .5rem;
    border-left: 3px solid var(--border);
    line-height: 2.2;
  }

  .consensus-word {
    font-family: var(--font-mono);
    font-size: var(--text-mono);
    line-height: 1.4;
    color: var(--green);
    background: color-mix(in srgb, var(--green) 8%, transparent);
    border: none;
    border-radius: var(--radius-sm);
    padding: .05rem .2rem;
    cursor: pointer;
    transition: background var(--t-fast);

    &:hover {
      background: color-mix(in srgb, var(--green) 16%, transparent);
    }
  }

  .consensus-plant {
    font-family: var(--font-mono);
    font-size: var(--text-mono);
    color: var(--ink-f);
    padding: .1rem .35rem;
    background: color-mix(in srgb, var(--ink-f) 10%, transparent);
    letter-spacing: .04em;
  }

  .consensus-plain,
  .consensus-unknown {
    font-family: var(--font-mono);
    font-size: var(--text-mono);
    color: var(--ink);
  }

  .consensus-unknown {
    color: var(--ink-f);
  }
</style>

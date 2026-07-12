<script>
  import { deriveParagraphInfo, boundaryFlags } from '$lib/eva-utils.js';
  import { lexLookup, computeFolioReadability } from '$lib/lexicon-lookup.js';
  import { contextPanel } from '$lib/context-panel.svelte.js';
  import Button from '$lib/components/Button.svelte';
  import Popover from '$lib/components/Popover.svelte';

  let { folioData = null, onClose } = $props();

  /** @type {HTMLDialogElement | null} */
  let dialogEl = $state(null);

  const STORAGE_POS = 'consensusPosition';

  /** @returns {{ left: number, top: number }} */
  function readPos() {
    try {
      const raw = sessionStorage.getItem(STORAGE_POS);
      return raw ? JSON.parse(raw) : { left: 60, top: 80 };
    } catch { return { left: 60, top: 80 }; }
  }

  let position = $state(readPos());

  $effect(() => {
    if (!dialogEl) return;
    dialogEl.style.left = `${position.left}px`;
    dialogEl.style.top = `${position.top}px`;
    dialogEl.show();
  });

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
          return { id: para, segments, isColophon: flags.at(-1)?.paragraphEnd ?? false };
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

  const readability = $derived(folioData ? computeFolioReadability(folioData) : null);

  let isDragging = $state(false);
  /** @type {{ x: number, y: number }} */
  let dragStart = $state({ x: 0, y: 0 });
  /** @type {{ x: number, y: number }} */
  let dragInitial = $state({ x: 0, y: 0 });

  /** @param {PointerEvent} e */
  function startDrag(e) {
    if (!dialogEl) return;
    isDragging = true;
    dragStart = { x: e.clientX, y: e.clientY };
    dragInitial = { x: dialogEl.offsetLeft, y: dialogEl.offsetTop };
    if (e.currentTarget instanceof Element) {
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  }

  /** @param {PointerEvent} e */
  function onDrag(e) {
    if (!isDragging || !dialogEl) return;
    dialogEl.style.left = `${dragInitial.x + (e.clientX - dragStart.x)}px`;
    dialogEl.style.top = `${dragInitial.y + (e.clientY - dragStart.y)}px`;
  }

  function endDrag() {
    isDragging = false;
    if (dialogEl) {
      position = { left: dialogEl.offsetLeft, top: dialogEl.offsetTop };
      try { sessionStorage.setItem(STORAGE_POS, JSON.stringify(position)); }
      catch { /* silent */ }
    }
  }
</script>

<dialog
  bind:this={dialogEl}
  class="consensus-dialog"
  class:dragging={isDragging}
  onclose={onClose}
  aria-label="Konsenstranskription"
>
  <div class="co-header" role="group" onpointerdown={startDrag} onpointermove={onDrag} onpointerup={endDrag}>
    <span class="co-title">Konsenstranskription</span>
    {#if readability}
      <span class="co-readability" title="Lesbarkeit: {readability.known} von {readability.total} Tokens erkannt">{readability.pct} %</span>
    {/if}
    <Button variant="ghost" size="icon" shape="square" onclick={() => dialogEl?.close()} aria-label="Schließen">✕</Button>
  </div>
  <div class="co-body">
    {#if _consensus.length}
      {#each _consensus as p, pi (p.id)}
        {#if pi > 0 && _groups[pi].header}
          <div class="consensus-para-spacer"></div>
        {/if}
        <div class="consensus-row">
          <span class="consensus-para">{p.id}</span>
          <div class="consensus-body">
            {#each p.segments as seg, si (si)}
              <div class="consensus-words">
                {#each seg as { tok }, j (j)}
                  {#if lexLookup(tok.word)}
                    {@const entry = lexLookup(tok.word)}
                    <Popover id="co-{p.id}-{si}-{j}" hover={true}>
                      {#snippet trigger()}
                        <button class="consensus-word" onclick={() => contextPanel.openLexicon(entry)}>
                          {tok.word}
                        </button>
                      {/snippet}
                      <span class="popover-de">{entry.de}</span>
                      {#if entry.heb}
                        <span class="popover-heb">{entry.heb}</span>
                      {/if}
                    </Popover>
                  {:else}
                    <span class="consensus-unknown">{tok.word}</span>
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
    {:else}
      <p class="co-empty">Keine Transkriptionsdaten vorhanden.</p>
    {/if}
  </div>
</dialog>

<style>
  .consensus-dialog {
    position: fixed;
    top: 5rem;
    left: 1.5rem;
    width: fit-content;
    min-width: 360px;
    max-width: min(80vw, 600px);
    max-height: 70dvh;
    margin: 0;
    padding: 0;
    border: 1px solid var(--border);
    background: var(--parch);
    box-shadow: var(--shadow-panel);
    border-radius: 4px;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    resize: both;

    &.dragging {
      cursor: grabbing;
      user-select: none;
    }
  }

  .co-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: .4rem .6rem;
    background: var(--parch-dk);
    cursor: grab;
    user-select: none;
    border-bottom: 1px solid var(--border);
    flex-shrink: 0;
  }

  .co-title {
    font-family: var(--font-smallcaps);
    font-size: var(--text-xs);
    letter-spacing: .08em;
    color: var(--ink);
  }

  .co-readability {
    font-family: var(--font-mono);
    font-size: var(--text-2xs);
    color: var(--ink-f);
    letter-spacing: .04em;
    margin-right: auto;
    margin-left: 1rem;
  }

  .co-body {
    flex: 1;
    overflow-y: auto;
    display: grid;
    gap: 0.4em;
    padding: .5rem .6rem;

    &::-webkit-scrollbar { width: 4px; }
  }

  .co-empty {
    font-style: italic;
    color: var(--ink-f);
    font-size: var(--text-sm);
  }

  /* ── Consensus transcription ─────────────────────── */

  .consensus-row {
    display: flex;
    gap: .5rem;
    align-items: baseline;
  }

  .consensus-para {
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    color: var(--ink);
    font-weight: 600;
    flex-shrink: 0;
    min-width: 4.5ch;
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
    font-size: var(--text-xs);
    color: var(--green);
    background: color-mix(in srgb, var(--green) 8%, transparent);
    border: none;
    border-radius: 3px;
    padding: .05rem .2rem;
    cursor: pointer;
    transition: background var(--t-fast);

    &:hover {
      background: color-mix(in srgb, var(--green) 16%, transparent);
    }
  }

  .consensus-plant {
    font-family: var(--font-mono);
    font-size: var(--text-2xs);
    color: var(--ink-f);
    padding: .1rem .35rem;
    background: color-mix(in srgb, var(--ink-f) 10%, transparent);
    letter-spacing: .04em;
  }

  .consensus-unknown {
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    color: var(--ink-f);
  }

  .popover-de {
    display: block;
    font-style: italic;
    line-height: 1.4;
  }

  .popover-heb {
    display: block;
    font-family: var(--font-hebrew);
    font-size: var(--text-lg);
    direction: rtl;
    margin-top: .25rem;
    line-height: 1.3;
    color: var(--blue);
  }
</style>

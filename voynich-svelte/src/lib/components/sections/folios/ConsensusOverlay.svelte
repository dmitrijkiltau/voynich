<script>
  import { deriveParagraphInfo, boundaryFlags } from '$lib/eva-utils.js';
  import { lexLookup, computeFolioReadability } from '$lib/lexicon-lookup.js';
  import { LEXICON } from '$lib';
  import { lexiconCards } from '$lib/lexicon-cards.svelte.js';
  import Dialog from '$lib/components/Dialog.svelte';
  import Popover from '$lib/components/Popover.svelte';
  import Button from '$lib/components/Button.svelte';
  import Chip from '$lib/components/Chip.svelte';

  let { folioData = null, folioId = '', onClose } = $props();

  /** @param {{ eva: string }} entry */
  function openLexicon(entry) {
    lexiconCards.open(LEXICON.find(e => e.eva === entry.eva) ?? entry);
  }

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
</script>

<Dialog
  title="Konsenstranskription"
  storageKey="consensusPosition"
  defaultPosition={{ left: 60, top: 80 }}
  {onClose}
  class="consensus-dialog"
  persistSize
>
  {#snippet header()}
    {#if readability}
      <Popover hover={true}>
        {#snippet trigger()}
          <Chip variant="gold">{readability.pct} %</Chip>
        {/snippet}
        <span>Lesbarkeit: {readability.known} von {readability.total} Tokens erkannt</span>
      </Popover>
    {/if}
    <Popover hover={true}>
      {#snippet trigger()}
        <Button
          href="/#translator-tool?load={folioId}"
          variant="ghost" size="icon" shape="square"
          aria-label="Im Übersetzungstool öffnen"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
            <polyline points="15 3 21 3 21 9"/>
            <line x1="10" y1="14" x2="21" y2="3"/>
          </svg>
        </Button>
      {/snippet}
      <span>Im Übersetzungstool öffnen</span>
    </Popover>
  {/snippet}

  {#if _consensus.length}
    <div class="consensus-list">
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
                        <button class="consensus-word" onclick={() => openLexicon(entry)}>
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
    </div>
  {:else}
    <p class="co-empty">Keine Transkriptionsdaten vorhanden.</p>
  {/if}
</Dialog>

<style>
  :global(.consensus-dialog) {
    min-width: 360px;
    max-width: min(80vw, 600px);
    max-height: 70dvh;
  }

  .consensus-list {
    display: grid;
    gap: 0.4em;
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

<script>
  import { deriveParagraphInfo, toVoynichFont } from '$lib/eva-utils.js';
  import { lazyModule } from '$lib/lazy.svelte.js';
  import { loadWordBoxes, placeWords, rowHeight } from './word-boxes.utils.js';
  import Popover from '$lib/components/Popover.svelte';
  import Star from '$lib/components/Star.svelte';
  import StarDetail from '$lib/components/StarDetail.svelte';
  import { page } from '$app/state';

  /**
   * @typedef {{
   *   id: string,
   *   tokens: import('$lib/eva-utils.js').EvaToken[],
   *   star: any,
   * }} Line
   */

  /**
   * Translucent text sheet lying on the folio scan, inside the viewer's pan layer
   * (all lengths are image pixels, so it pans, zooms and rotates with the scan).
   * Shows the consensus transcription in EVA, in the Voynich glyph font, or both.
   * Every word sits on its place on the scan; lines and pages without positions
   * are set in transcription order.
   *
   * @type {{
   *   folioData: any,
   *   folioId: string,
   *   imageSize: { width: number, height: number },
   *   transcription?: boolean,
   *   voynich?: boolean,
   *   showArchive?: boolean,
   *   opacity?: number,
   * }}
   */
  let { folioData = null, folioId = '', imageSize, transcription = false, voynich = false, showArchive = false, opacity = 80 } = $props();

  // The archived model is loaded only once its toggle is on.
  const archiveUi = lazyModule(() => import('$lib/components/sections/archive/consensus-archive.ui.js'), () => showArchive);

  let loaded = $state.raw(
    /** @type {{ folioId: string, boxes: import('./word-boxes.utils.js').FolioBoxes | null } | null} */ (null)
  );

  $effect(() => {
    const id = folioId;
    loadWordBoxes(id).then((boxes) => {
      if (id === folioId) loaded = { folioId: id, boxes };
    });
  });

  // ── Linked line ──────────────────────────────────────────────────
  // A `#locus-<key>` hash (e.g. from a lexicon concordance) highlights that line;
  // `?word=` additionally marks the word in it. The rows deliberately carry no
  // matching id: native fragment scrolling would shift the viewer canvas.

  const LOCUS_PREFIX = '#locus-';

  const targetLocus = $derived(
    page.url.hash.startsWith(LOCUS_PREFIX) ? decodeURIComponent(page.url.hash.slice(LOCUS_PREFIX.length)) : ''
  );
  const targetWord = $derived(page.url.searchParams.get('word') ?? '');

  // ── Lines ────────────────────────────────────────────────────────

  const stars = $derived(
    new Map(
      (folioData?.stars ?? []).map(
        /** @param {{ para: string, points: number }} s */
        s => [s.para, s]
      )
    )
  );
  const starSide = $derived(folioData?.starSide ?? 'left');

  const lines = $derived(
    /** @type {Line[]} */ (
      Object.entries(folioData?.transcriptions?.paragraphs ?? {}).map(([id, variants]) => ({
        id,
        tokens: deriveParagraphInfo(id, variants).tokens,
        star: stars.get(id) ?? null,
      }))
    )
  );

  // ── Geometry ─────────────────────────────────────────────────────

  /** Font size as a share of the line height, for one script and for both stacked. */
  const SINGLE_SCALE = 0.62;
  const STACKED_SCALE = 0.4;
  /** Advance width of a monospace character in em. */
  const CHAR_WIDTH = 0.62;
  const FLOW_LINES_PER_COLUMN = 45;

  const both = $derived(transcription && voynich);
  /** Positions of this folio; null while they load, and if there are none. */
  const layout = $derived(loaded?.folioId === folioId ? loaded.boxes : null);

  const placed = $derived(
    layout
      ? lines
          .filter(l => layout.lines[l.id] && l.tokens.length)
          .map(line => ({ line, slots: placeWords(line.tokens.map(t => t.word), layout.lines[line.id]) }))
      : []
  );
  const unplaced = $derived(layout ? lines.filter(l => l.tokens.length && !layout.lines[l.id]) : lines);

  /** Height of a line on this folio in image pixels. */
  const lineHeight = $derived(layout ? (rowHeight(layout) / 1000) * imageSize.height : 0);

  /** Sheet behind the positioned words, in percent of the image. */
  const sheet = $derived.by(() => {
    if (!layout || !placed.length) return null;
    const slots = placed.flatMap(p => p.slots);
    const half = layout.size / 10;
    // Room for the line ids on the left.
    const left = Math.max(0, Math.min(...slots.map(s => s.x)) / 10 - 6);
    const right = Math.min(100, Math.max(...slots.map(s => s.x + s.width)) / 10 + 2);
    const top = Math.max(0, Math.min(...slots.map(s => s.y)) / 10 - half);
    const bottom = Math.min(100, Math.max(...slots.map(s => s.y)) / 10 + half);
    return { left, top, width: right - left, height: bottom - top };
  });

  /** Page without positions: columns over the scan, sized so that all lines fit. */
  const flow = $derived.by(() => {
    const columns = Math.max(1, Math.ceil(lines.length / FLOW_LINES_PER_COLUMN));
    const rows = Math.max(1, Math.ceil(lines.length / columns));
    const longest = Math.max(1, ...lines.map(l => l.tokens.reduce((n, t) => n + t.word.length + 1, 0)));
    const size = Math.min(
      (imageSize.height * 0.84) / rows / (both ? 2.6 : 1.5),
      (imageSize.width * 0.84) / columns / ((longest + 8) * CHAR_WIDTH),
      imageSize.height * 0.018,
    );
    return { columns, rows, size };
  });

  /** Lines without a position on an otherwise positioned page: below the sheet. */
  const restTop = $derived(sheet ? Math.min(sheet.top + sheet.height + 1, 86) : 0);

  /**
   * Narrows a line that is wider than the space it has.
   * @param {HTMLElement} node
   */
  function fit(node) {
    return observeFit(node, (room, width) => Math.min(1, room / width));
  }

  /**
   * Gives a word the width it has on the scan, without distorting it too much.
   * @param {HTMLElement} node
   */
  function fill(node) {
    return observeFit(node, (room, width) => Math.min(1.35, room / width));
  }

  /**
   * @param {HTMLElement} node
   * @param {(room: number, width: number) => number} factor horizontal scale of the node in its parent
   */
  function observeFit(node, factor) {
    const box = /** @type {HTMLElement} */ (node.parentElement);
    const observer = new ResizeObserver(() => {
      if (node.offsetWidth) node.style.scale = `${factor(box.clientWidth, node.offsetWidth)} 1`;
    });
    observer.observe(node);
    observer.observe(box);
    return () => observer.disconnect();
  }
</script>

{#snippet star(/** @type {any} */ s)}
  <Popover hover={true} clickToggle={true}>
    {#snippet trigger()}
      <button type="button" class="tl-star"><Star star={s} /></button>
    {/snippet}
    <StarDetail star={s} {showArchive} />
  </Popover>
{/snippet}

{#snippet plant(/** @type {import('$lib/eva-utils.js').EvaToken} */ tok)}
  {#if tok.postMarkers.includes('plant')}
    <span class="tl-plant">{'{plant}'}</span>
  {/if}
{/snippet}

{#snippet glyphs(/** @type {string} */ word, /** @type {boolean} */ hit)}
  <!-- With the transcription on, the glyphs only repeat it for the eye. -->
  <span
    class="tl-word tl-word--glyphs"
    class:tl-word--hit={hit}
    role={transcription ? 'presentation' : 'img'}
    aria-hidden={transcription ? 'true' : undefined}
    aria-label={transcription ? undefined : word}
  >{toVoynichFont(word)}</span>
{/snippet}

{#snippet eva(/** @type {string} */ lineId, /** @type {number} */ j, /** @type {string} */ word, /** @type {boolean} */ hit)}
  <!-- Lexicon readings belong to the archived model: only behind its toggle. -->
  {@const entry = archiveUi.current?.lexLookup(word) ?? null}
  {#if archiveUi.current && entry}
    {@const LexemPopover = archiveUi.current.LexemPopover}
    <LexemPopover id="tl-{folioId}-{lineId}-{j}" {entry}>
      {#snippet trigger()}
        <button type="button" class="tl-word tl-word--entry" class:tl-word--hit={hit}>{word}</button>
      {/snippet}
    </LexemPopover>
  {:else}
    <span class="tl-word" class:tl-word--unknown={showArchive} class:tl-word--hit={hit}>{word}</span>
  {/if}
{/snippet}

<!-- A line set as running text, where there is no position for its words. -->
{#snippet running(/** @type {Line} */ line)}
  <div class="tl-line" class:tl-line--target={line.id === targetLocus} data-locus={line.id}>
    {@render lead(line)}
    <div class="tl-stack">
      {#if voynich}
        <div class="tl-fit">
          <div class="tl-words" {@attach fit}>
            {#each line.tokens as tok, j (j)}
              {@render glyphs(tok.word, line.id === targetLocus && tok.word === targetWord)}
              {@render plant(tok)}
            {/each}
          </div>
        </div>
      {/if}
      {#if transcription}
        <div class="tl-fit">
          <div class="tl-words" {@attach fit}>
            {#each line.tokens as tok, j (j)}
              {@render eva(line.id, j, tok.word, line.id === targetLocus && tok.word === targetWord)}
              {#if !voynich}{@render plant(tok)}{/if}
            {/each}
          </div>
        </div>
      {/if}
    </div>
  </div>
{/snippet}

{#snippet lead(/** @type {Line} */ line)}
  <span class="tl-lead">
    {#if line.star && starSide !== 'right'}{@render star(line.star)}{/if}
    <span class="tl-id">{line.id}</span>
    {#if line.star && starSide === 'right'}{@render star(line.star)}{/if}
  </span>
{/snippet}

{#if loaded?.folioId === folioId}
  <div
    class="text-layer"
    style:width="{imageSize.width}px"
    style:height="{imageSize.height}px"
    style:--sheet-opacity="{opacity}%"
  >
    {#if layout && sheet}
      <div class="tl-sheet" style:left="{sheet.left}%" style:top="{sheet.top}%" style:width="{sheet.width}%" style:height="{sheet.height}%"></div>

      <div style:font-size="{lineHeight * (both ? STACKED_SCALE : SINGLE_SCALE)}px">
        {#each placed as { line, slots } (line.id)}
          <div class="tl-placed" class:tl-placed--target={line.id === targetLocus} data-locus={line.id}>
            <div class="tl-anchor" style:left="{slots[0].x / 10}%" style:top="{slots[0].y / 10}%">
              {@render lead(line)}
            </div>
            {#each line.tokens as tok, j (j)}
              {@const hit = line.id === targetLocus && tok.word === targetWord}
              <div class="tl-slot" style:left="{slots[j].x / 10}%" style:top="{slots[j].y / 10}%" style:width="{slots[j].width / 10}%">
                {#if voynich}
                  <div class="tl-fit"><div class="tl-fill" {@attach fill}>{@render glyphs(tok.word, hit)}</div></div>
                {/if}
                {#if transcription}
                  <div class="tl-fit"><div class="tl-fill" {@attach fill}>{@render eva(line.id, j, tok.word, hit)}</div></div>
                {/if}
              </div>
            {/each}
          </div>
        {/each}
      </div>

      {#if unplaced.length}
        <div
          class="tl-sheet tl-rest"
          style:left="{sheet.left}%"
          style:top="{restTop}%"
          style:width="{sheet.width}%"
          style:font-size="{lineHeight * STACKED_SCALE}px"
        >
          {#each unplaced as line (line.id)}
            {@render running(line)}
          {/each}
        </div>
      {/if}
    {:else}
      <div
        class="tl-sheet tl-flow"
        style:grid-template-columns="repeat({flow.columns}, minmax(0, 1fr))"
        style:grid-template-rows="repeat({flow.rows}, auto)"
        style:font-size="{flow.size}px"
      >
        {#each lines as line (line.id)}
          {@render running(line)}
        {/each}
      </div>
    {/if}
  </div>
{/if}

<style>
  .text-layer {
    position: absolute;
    top: 0;
    left: 0;
    line-height: 1.15;
    text-align: start;
    /* The scan stays draggable through the sheet; only words and stars react. */
    pointer-events: none;

    /* Popovers inherit from the line they belong to, although they leave it visually. */
    & :global([popover]) {
      white-space: normal;
      pointer-events: auto;
    }
  }

  .tl-sheet {
    position: absolute;
    background: color-mix(in srgb, var(--parch) var(--sheet-opacity), transparent);
    border-radius: var(--radius-md);
  }

  /* ── Words on their place on the scan ────── */

  .tl-slot {
    position: absolute;
    translate: 0 -50%;
  }

  .tl-fill {
    width: max-content;
    white-space: nowrap;
    transform-origin: 0 50%;
  }

  /* Line id (and margin star) left of the first word. */
  .tl-anchor {
    position: absolute;
    translate: -100% -50%;
    padding-right: .5em;
  }

  /* Linked line (#locus-…): its words flash on arrival, then keep a marker. */
  .tl-placed--target .tl-slot {
    background: color-mix(in srgb, var(--gold) 35%, transparent);
    border-radius: var(--radius-sm);
    animation: locus-flash 1.6s ease-out;

    @media (prefers-reduced-motion: reduce) { animation: none; }
  }

  @keyframes locus-flash {
    from { background: color-mix(in srgb, var(--gold) 75%, transparent); }
  }

  /* ── Lines in transcription order ────────── */

  /* Id beside the text. */
  .tl-flow,
  .tl-rest {
    & .tl-line {
      display: flex;
      align-items: center;
      gap: .6em;
      min-width: 0;
      border-radius: var(--radius-sm);
    }

    & .tl-line--target { background: color-mix(in srgb, var(--gold) 35%, transparent); }
  }

  .tl-flow {
    inset: 6% 6%;
    display: grid;
    grid-auto-flow: column;
    align-content: start;
    column-gap: 3%;
    row-gap: .25em;
    padding: 2%;

    & .tl-lead { min-width: 6ch; }
    & .tl-stack { flex: 1; min-width: 0; }
  }

  .tl-rest {
    display: flex;
    flex-wrap: wrap;
    align-content: start;
    gap: .25em 2em;
    padding: .5em 1em;
  }

  .tl-lead {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: flex-end;
    gap: .3em;
    white-space: nowrap;
  }

  .tl-id {
    font-family: var(--font-mono);
    font-size: .65em;
    font-weight: 600;
    color: var(--ink-f);
  }

  .tl-star {
    display: inline-flex;
    padding: 0;
    font: inherit;
    background: none;
    border: none;
    cursor: pointer;
    pointer-events: auto;
  }

  .tl-words {
    display: flex;
    align-items: center;
    gap: .5em;
    width: max-content;
    white-space: nowrap;
    transform-origin: 0 50%;
  }

  .tl-word {
    font-family: var(--font-mono);
    color: var(--ink);

    &.tl-word--glyphs {
      font-family: var(--font-voynich);
      font-size: 1.25em;
      color: var(--ink-eva);
    }
  }

  .tl-word--unknown { color: var(--ink-f); }

  .tl-word--entry {
    font: inherit;
    color: var(--green);
    background: color-mix(in srgb, var(--green) 10%, transparent);
    border: none;
    border-radius: var(--radius-sm);
    padding: 0 .15em;
    cursor: pointer;
    pointer-events: auto;
    transition: background var(--t-fast);

    &:hover { background: color-mix(in srgb, var(--green) 22%, transparent); }
  }

  .tl-word--hit {
    outline: .12em solid var(--gold);
    border-radius: var(--radius-sm);
  }

  .tl-plant {
    font-family: var(--font-mono);
    font-size: .65em;
    color: var(--ink-f);
    padding: 0 .25em;
    background: color-mix(in srgb, var(--ink-f) 12%, transparent);
  }
</style>

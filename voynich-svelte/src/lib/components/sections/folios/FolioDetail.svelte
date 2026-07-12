<script>
  import { FOLIO_PAGES } from '$lib';
  import { SvelteMap, SvelteSet } from 'svelte/reactivity';
  import { deriveParagraphInfo, parseEvaLineTokens, boundaryFlags, findQuire, trUrl, deriveTotusNote, compareRuleIds } from '$lib/eva-utils.js';
  import { computeFolioReadability, lexLookup } from '$lib/lexicon-lookup.js';
  import { contextPanel } from '$lib/context-panel.svelte.js';
  import ChipsSection from '../../ChipsSection.svelte';
  import Popover from '../../Popover.svelte';
  import RuleButton from '../../RuleButton.svelte';

  import { REGISTER_LABEL, MORPH_LABELS } from './folio-register.data.js';
  import { FOLIO_DETAIL_CONTENT as C } from './folio-detail.content.js';

  let {
    folioData = null,
    folioId = '',
  } = $props();

  /** @param {Record<string, Record<string, string>>} lines */
  function deriveTranscribersInfo(lines) {
    const paragraphs = Object.keys(lines);
    const total = paragraphs.length;
    /** @type {Record<string, string[]>} */
    const siglenParas = {};
    for (const [para, variants] of Object.entries(lines)) {
      for (const s of Object.keys(variants)) { (siglenParas[s] ??= []).push(para); }
    }
    /** @type {Record<string, SvelteSet<string>>} */
    const divTokens = {};
    for (const [para, variants] of Object.entries(lines)) {
      if (Object.keys(variants).length < 2) continue;
      const info = deriveParagraphInfo(para, variants);
      const majorityWords = new Set(info.tokens.map(t => t.word));
      for (const [s, line] of Object.entries(variants)) {
        for (const tok of parseEvaLineTokens(line)) {
          if (!majorityWords.has(tok.word)) {
            (divTokens[s] ??= new SvelteSet()).add(tok.word);
          }
        }
      }
    }
    const groups = new SvelteMap();
    for (const [s, paras] of Object.entries(siglenParas)) {
      const key = paras.join('|');
      if (!groups.has(key)) groups.set(key, { siglen: [], paras });
      groups?.get(key)?.siglen.push(s);
    }
    const sorted = [...groups.values()].sort((a, b) => b.paras.length - a.paras.length);
    const transcribers = sorted.map(({ siglen, paras }) => {
      siglen.sort();
      const isAll = paras.length === total;
      const paraStr = isAll ? `${paras[0]}–${paras[total - 1]}` : paras.join('/');
      const div = [...new Set(siglen.flatMap((/** @type {string} */ s) => [...(divTokens[s] ?? [])]))].slice(0, 5);
      let label = isAll ? `${paraStr} (alle Paragraphen), n=${siglen.length}` : `${paraStr} (${paras.length} von ${total})`;
      if (div.length) label += ` — abweichend: ${div.join(', ')}`;
      return { siglen, label };
    });
    return { transcribers };
  }

  const quire = $derived(findQuire(folioId, FOLIO_PAGES));
  const tr = $derived(quire ? trUrl(folioId, quire.q) : null);
  const ico = $derived(folioData?.iconographic ?? null);
  const layoutText = $derived([ico?.layoutStructure, deriveTotusNote(ico?.textFreeZones)].filter(Boolean).join(' '));
  const _lines = $derived(folioData?.transcriptions?.paragraphs ?? null);
  const _derived = $derived(_lines ? deriveTranscribersInfo(_lines) : null);
  const _transcribers = $derived(_derived?.transcribers ?? []);
  const _consensus = $derived(
    _lines
      ? Object.entries(_lines).map(([para, variants]) => {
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
          return { id: para, segments };
        })
      : []
  );
  const an = $derived(folioData?.analysis ?? null);
  const ts = $derived(folioData?.textSignals ?? null);
  const readability = $derived(computeFolioReadability(folioData));
</script>

<div class="folio-detail">
  {#if folioData?.scanUrl || tr}
    <div class="folio-detail-bar">
      {#if folioData?.scanUrl}
        <a class="action-btn" href={folioData.scanUrl} target="_blank" rel="noopener noreferrer">{C.scanLink}</a>
      {/if}
      {#if tr}
        <a class="action-btn action-btn--tr" href={tr} target="_blank" rel="noopener noreferrer">{C.transcriptionLink}</a>
      {/if}
    </div>
  {/if}

  <div class="detail-grid">
    <section class="detail-section">
      <h2 class="lbl-xs section-title">{C.sections.baseData}</h2>
      <dl class="detail-list">
        {#if an?.contentLabel}
          <dt>{C.fields.content}</dt>
          <dd>{an.contentLabel}</dd>
        {/if}

        <dt>{C.fields.registerType}</dt>
        <dd>{folioData?.registerType ? (REGISTER_LABEL[folioData.registerType] ?? folioData.registerType) : '—'}</dd>

        <dt>{C.fields.languageClass}</dt>
        <dd>{folioData?.languageClass ? 'Currier ' + folioData.languageClass : '—'}</dd>

        <dt>{C.fields.writerHand}</dt>
        <dd>{folioData?.writerHand !== undefined ? folioData.writerHand : '—'}</dd>

        {#if readability}
          <dt>{C.fields.readability}</dt>
          <dd>
            {readability.pct} % <span class="readability-detail">({readability.known}/{readability.total})</span>
            <a class="readability-link" href="/#translator-tool?load={folioId}" title={C.fields.readabilityLink}>→ Übersetzungstool</a>
          </dd>
        {/if}

        {#if an?.botanicalId}
          <dt>{C.fields.botanicalId}</dt>
          <dd><em>{an.botanicalId}</em></dd>
        {/if}

        {#if an?.alternatives?.length}
          <dt>{C.fields.alternatives}</dt>
          <dd>
            {#each an.alternatives as alt, i (alt.taxon)}
              <em>{alt.taxon}</em>{#if i < an.alternatives.length - 1}, {/if}
            {/each}
          </dd>
        {/if}

        {#if an?.petersenRef}
          <dt>{C.fields.petersen}</dt>
          <dd>{an.petersenRef}</dd>
        {/if}

        {#if an?.pharmacology}
          <dt>{C.fields.pharmacology}</dt>
          <dd>{an.pharmacology}</dd>
        {/if}
      </dl>
    </section>

    {#if _transcribers.length}
      <section class="detail-section">
        <h2 class="lbl-xs section-title">{C.sections.transcribers}</h2>
        <dl class="detail-list">
          <dt>{C.fields.siglen}</dt>
          <dd>
            {#each _transcribers as t (t.siglen.join('-'))}
              <div class="tr-row">
                <span class="tr-siglen">{t.siglen.join(' · ')}</span>
                <span class="tr-label">{t.label}</span>
              </div>
            {/each}
          </dd>
        </dl>
      </section>
    {/if}

    {#if _consensus.length}
      <section class="detail-section full-width">
        <h2 class="lbl-xs section-title">{C.sections.consensusTranscription}</h2>
        <div class="consensus-block">
          {#each _consensus as p (p.id)}
            <div class="consensus-row">
              <span class="consensus-para">{p.id}</span>
              <div class="consensus-body">
                {#each p.segments as seg, si (si)}
                  <div class="consensus-words">
                    {#each seg as { tok, flag }, j (j)}
                      {#if lexLookup(tok.word)}
                        {@const entry = lexLookup(tok.word)}
                        <Popover id="consensus-{p.id}-{si}-{j}" hover={true}>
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
                      {#if flag.phraseEnd}
                        <span class="consensus-dash">-</span>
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
      </section>
    {/if}
  </div>

  {#if ico}
    <section class="detail-section full-width">
      <h2 class="lbl-xs section-title">{C.sections.iconographic}</h2>

      <div class="ico-grid">
        <div class="ico-col">
          {#if ico.illustrationType}
            <div class="ico-field">
              <span class="ico-key">{C.fields.illuType}</span>
              <span class="ico-val">{ico.illustrationType}</span>
            </div>
          {/if}

          {#if ico.rules}
            <ChipsSection label={C.fields.iconRules}>
              {#each Object.entries(ico.rules).sort(([a], [b]) => compareRuleIds(a, b)) as [ruleId, rule] (ruleId)}
                <div class="ico-rule">
                  <RuleButton id={ruleId}>{ruleId}</RuleButton><small>{rule}</small>
                </div>
              {/each}
            </ChipsSection>
          {/if}

          {#if layoutText}
            <div class="ico-field">
              <span class="ico-key">{C.fields.layout}</span>
              <span class="ico-val">{layoutText}</span>
            </div>
          {/if}

          {#if ico.r60}
            <div class="ico-r60">
              <span class="ico-r60-label">R60</span>
              <span class="ico-r60-val">{ico.r60.applicable ? 'aktiv' : 'nicht aktiv'} — {ico.r60.note}</span>
            </div>
          {/if}
        </div>

        <div class="ico-col">
          {#if ico.plantMorphology}
            <div class="ico-field">
              <span class="ico-key">{C.fields.plantMorph}</span>
              <div class="morph-grid">
                {#each Object.entries(ico.plantMorphology) as [key, val] (key)}
                  <div class="morph-row">
                    <span class="morph-key">{MORPH_LABELS[key] ?? key.toUpperCase()}</span>
                    <span class="morph-val">{val}</span>
                  </div>
                {/each}
              </div>
            </div>
          {/if}

          {#if an?.signals}
            <div class="ico-field">
              <span class="ico-key">{C.fields.signals}</span>
              <span class="ico-val">{an.signals}</span>
            </div>
          {/if}

          {#if an?.confidenceStars}
            <div class="ico-field">
              <span class="ico-key">{C.fields.confidence}</span>
              <span class="ico-val">{an.confidenceStars} ★</span>
            </div>
          {/if}
        </div>
      </div>
    </section>
  {/if}

  {#if ts}
    <section class="detail-section full-width">
      <h2 class="lbl-xs section-title">{C.sections.textSignals}</h2>
      <div class="ts-grid">
        {#if ts.registerEinordnung}
          <div class="ico-field">
            <span class="ico-key">{C.fields.register}</span>
            <span class="ico-val">{ts.registerEinordnung}</span>
          </div>
        {/if}
        {#if ts.leitterme?.length}
          <div class="ico-field">
            <span class="ico-key">{C.fields.leitterme}</span>
            <div class="ico-bullets">
              {#each ts.leitterme as item (item)}
                <span class="ico-bullet">· {item}</span>
              {/each}
            </div>
          </div>
        {/if}
        {#if ts.bildTextKohärenz}
          <div class="ico-field">
            <span class="ico-key">{C.fields.imageText}</span>
            <span class="ico-val">{ts.bildTextKohärenz}</span>
          </div>
        {/if}
      </div>
    </section>
  {/if}
</div>

<style>
  .folio-detail {
    container-type: inline-size;

    & .folio-detail-bar {
      display: flex;
      align-items: center;
      gap: .5rem;
      margin-bottom: 1.5rem;
      padding-bottom: .75rem;
      border-bottom: 1px solid var(--parch-dk);
    }

    & .action-btn {
      font-family: var(--font-mono);
      font-size: var(--text-2xs);
      padding: 2px 8px;
      text-decoration: none;
      transition: background var(--t-fast), color var(--t-fast);
      border: 1px solid color-mix(in srgb, var(--gold) 55%, transparent);
      background: color-mix(in srgb, var(--gold) 14%, var(--parch));
      color: var(--ink-l);

      &:hover { background: color-mix(in srgb, var(--gold) 28%, var(--parch)); color: var(--ink); }

      &.action-btn--tr {
        border-color: color-mix(in srgb, var(--border) 80%, transparent);
        background: color-mix(in srgb, var(--parch-d) 80%, var(--parch));

        &:hover { background: var(--parch-d); color: var(--ink); }
      }
    }

    & .detail-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 2rem;

      @container (max-width: 640px) {
        grid-template-columns: 1fr;
      }
    }

    & .detail-section {
      margin: 2rem 0;

      &.full-width {
        grid-column: 1 / -1;
      }
    }

    & .section-title {
      letter-spacing: .2em;
      margin-bottom: .75rem;
      padding-bottom: .35rem;
      border-bottom: 1px solid var(--parch-dk);
    }

    & .detail-list {
      display: grid;
      grid-template-columns: auto 1fr;
      gap: .35rem .75rem;
      font-size: var(--text-sm);
    }

    & .detail-list dt {
      color: var(--ink-f);
      font-family: var(--font-smallcaps);
      letter-spacing: .08em;
      white-space: nowrap;
    }

    & .detail-list dd {
      margin: 0;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    & .detail-list dd em {
      font-style: italic;
      color: var(--ink);
    }

    & .readability-detail {
      font-size: var(--text-xs);
      color: var(--ink-f);
    }

    & .readability-link {
      display: inline-block;
      margin-left: .4rem;
      font-family: var(--font-mono);
      font-size: var(--text-xs);
      color: var(--gold);
      text-decoration: none;
      transition: color var(--t-fast);

      &:hover { color: var(--ink); }
    }

    & .tr-row {
      display: flex;
      gap: .45rem;
      align-items: baseline;
      margin-bottom: .1rem;
    }

    & .tr-siglen {
      font-family: var(--font-mono);
      font-size: var(--text-xs);
      color: var(--ink);
      font-weight: 600;
      flex-shrink: 0;
      min-width: 5ch;
    }

    & .tr-label {
      font-family: var(--font-mono);
      font-size: var(--text-xs);
      color: var(--ink-f);
      line-height: 1.35;
      word-break: break-word;
    }

    & .ico-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1.5rem;

      @container (max-width: 640px) {
        grid-template-columns: 1fr;
      }
    }

    & .ico-col {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    & .ico-field {
      display: flex;
      flex-direction: column;
      gap: .15rem;
    }

    & .ico-key {
      font-family: var(--font-smallcaps);
      font-size: var(--text-2xs);
      letter-spacing: .1em;
      text-transform: uppercase;
      color: var(--ink-f);
    }

    & .ico-val {
      font-family: var(--font-mono);
      font-size: var(--text-xs);
      color: var(--ink-l);
      line-height: 1.5;
    }

    & .ico-rule {
      width: 100%;
      display: flex;
      align-items: center;
      gap: .4rem;

      & small {
        font-family: var(--font-mono);
        font-size: var(--text-2xs);
        text-wrap: balance;
        color: var(--ink-f);
        line-height: 1.4;
        margin-right: 3em;
      }
    }

    & .ico-bullets {
      display: flex;
      flex-direction: column;
      gap: .08rem;
    }

    & .ico-bullet {
      font-family: var(--font-mono);
      font-size: var(--text-xs);
      color: var(--ink-l);
      line-height: 1.5;
    }

    & .morph-grid {
      display: flex;
      flex-direction: column;
      gap: .4rem;
    }

    & .morph-row {
      display: flex;
      gap: .5rem;
      align-items: flex-start;
    }

    & .morph-key {
      font-family: var(--font-mono);
      font-size: var(--text-xs);
      color: var(--ink);
      font-weight: 700;
      letter-spacing: .04em;
      flex: 0 0 6rem;
      flex-shrink: 0;
      padding-top: .04rem;
    }

    & .morph-val {
      font-family: var(--font-mono);
      font-size: var(--text-xs);
      color: var(--ink-l);
      line-height: 1.4;
    }

    & .ico-r60 {
      display: flex;
      align-items: baseline;
      gap: .4rem;
    }

    & .ico-r60-label {
      font-family: var(--font-mono);
      font-size: var(--text-xs);
      color: var(--gold);
      font-weight: 700;
      letter-spacing: .06em;
      flex-shrink: 0;
    }

    & .ico-r60-val {
      font-family: var(--font-mono);
      font-size: var(--text-2xs);
      color: var(--ink-f);
      line-height: 1.4;
    }

    & .ts-grid {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    & .consensus-block {
      display: flex;
      flex-direction: column;
      gap: .3rem;
    }

    & .consensus-row {
      display: flex;
      gap: .5rem;
      align-items: baseline;
    }

    & .consensus-para {
      font-family: var(--font-mono);
      font-size: var(--text-xs);
      color: var(--ink);
      font-weight: 600;
      flex-shrink: 0;
      min-width: 4.5ch;
    }

    & .consensus-body {
      display: flex;
      flex-direction: column;
      gap: .3rem;
    }

    & .consensus-words {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: .15rem .25rem;
      padding-left: .5rem;
      border-left: 3px solid var(--border);
    }

    & .consensus-word {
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

    & .consensus-dash {
      font-family: var(--font-mono);
      font-size: var(--text-xs);
      color: var(--ink-f);
      user-select: none;
    }

    & .consensus-plant {
      font-family: var(--font-mono);
      font-size: var(--text-2xs);
      color: var(--green);
      padding: .1rem .35rem;
      background: color-mix(in srgb, var(--green) 10%, transparent);
      letter-spacing: .04em;
    }

    & .consensus-unknown {
      font-family: var(--font-mono);
      font-size: var(--text-xs);
      color: var(--ink-f);
    }

    & .popover-de {
      display: block;
      font-style: italic;
      line-height: 1.4;
    }

    & .popover-heb {
      display: block;
      font-family: var(--font-hebrew);
      font-size: var(--text-lg);
      direction: rtl;
      margin-top: .25rem;
      line-height: 1.3;
      color: var(--blue);
    }
  }
</style>

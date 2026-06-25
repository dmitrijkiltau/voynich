<script>
  import { FOLIO_PAGES, LACUNA } from '$lib';
  import { SvelteMap, SvelteSet } from 'svelte/reactivity';
  import { deriveParagraphInfo, parseEvaLineTokens } from '$lib/eva-utils.js';
  import Chip from '../../Chip.svelte';
  import ChipsSection from '../../ChipsSection.svelte';

  let {
    folioData = null,
    folioId = '',
  } = $props();

  const REGISTER_LABEL = {
    herbal:           'Herbal',
    'herbal-schematic': 'Herbal (schematisch)',
    astronomical:     'Astronomisch',
    zodiac:           'Zodiak',
    balneological:    'Balneologisch',
    pharmaceutical:   'Pharmazeutisch',
    declarative:      'Deklarativ',
    cosmological:     'Kosmologisch',
  };

  const MORPH_LABELS = {
    radix:       'RADIX',
    caulis:      'CAULIS',
    folia:       'FOLIA',
    flosFructus: 'FLOS/FRUCTUS',
    coloring:    'Färbung',
  };

  const ST_LABEL = {
    done:      'übersetzt',
    confirmed: 'analysiert',
    partial:   'transkribiert',
    none:      'nicht erfasst',
    lacuna:    'nicht erhalten',
  };

  /**
   * @param {object} data
   * @returns {'done'|'confirmed'|'partial'|'none'|'lacuna'}
   */
  function deriveStatus(data) {
    if (!data) return 'none';
    if (LACUNA.has(folioId)) return 'lacuna';
    // @ts-ignore
    if (data.iconographic) return 'confirmed';
    return 'partial';
  }

  function findQuire() {
    for (const q of FOLIO_PAGES) {
      if (q.pages.includes(folioId)) return q;
    }
    return null;
  }

  /**
   * @param {string} pageId
   * @param {object} quire
   */
  function trUrl(pageId, quire) {
    const m = pageId.match(/^f(\d+)(.*)$/);
    if (!m) return null;
    return `https://voynich.nu/${quire}/f${m[1].padStart(3, '0')}${m[2]}_tr.txt`;
  }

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
    const consensusDenominators = sorted.map(({ siglen, paras }) => {
      siglen.sort();
      const isAll = paras.length === total;
      const paraStr = isAll ? `${paras[0]}–${paras[total - 1]}` : paras.join('/');
      const hasDivergences = siglen.some((/** @type {string} */ s) => divTokens[s]?.size > 0);
      let line = `${paraStr}: n=${siglen.length} (${siglen.join('/')})`;
      if (hasDivergences) line += ' — Divergenzen erkannt';
      return line;
    });
    return { transcribers, consensusDenominators };
  }

  const quire = $derived(findQuire());
  const status = $derived(deriveStatus(folioData));
  const tr = $derived(quire ? trUrl(folioId, quire.q) : null);
  const ico = $derived(folioData?.iconographic ?? null);
  const _lines = $derived(folioData?.transcriptions?.paragraphs ?? null);
  const _derived = $derived(_lines ? deriveTranscribersInfo(_lines) : null);
  const _transcribers = $derived(_derived?.transcribers ?? []);
  const _cds = $derived(_derived?.consensusDenominators ?? []);
  const an = $derived(folioData?.analysis ?? null);
  const ts = $derived(folioData?.textSignals ?? null);
</script>

<div class="folio-detail" >
  <div class="folio-detail-bar">
    <span class="folio-detail-id">{folioId}</span>
    <span class="status-badge status-badge--{status}">{ST_LABEL[status]}</span>
    <div class="folio-detail-actions">
      {#if folioData?.scanUrl}
        <a class="action-btn" href={folioData.scanUrl} target="_blank" rel="noopener noreferrer">Scan ↗</a>
      {/if}
      {#if tr}
        <a class="action-btn action-btn--tr" href={tr} target="_blank" rel="noopener noreferrer">Transkription (Voynich.nu) ↗</a>
      {/if}
    </div>
  </div>

  <div class="detail-grid">
    <section class="detail-section">
      <h2 class="lbl-xs section-title">Basisdaten</h2>
      <dl class="detail-list">
        {#if an?.contentLabel}
          <dt>Inhalt</dt>
          <dd>{an.contentLabel}</dd>
        {/if}

        <dt>Register-Typ</dt>
        <dd>{folioData?.registerType ? (REGISTER_LABEL[folioData.registerType] ?? folioData.registerType) : '—'}</dd>

        <dt>Sprach-Klasse</dt>
        <dd>{folioData?.languageClass ? 'Currier ' + folioData.languageClass : '—'}</dd>

        <dt>Schreiber-Hand</dt>
        <dd>{folioData?.writerHand !== undefined ? folioData.writerHand : '—'}</dd>

        {#if an?.botanicalId}
          <dt>Botanische ID</dt>
          <dd><em>{an.botanicalId}</em></dd>
        {/if}

        {#if an?.alternatives?.length}
          <dt>Alternativen</dt>
          <dd>
            {#each an.alternatives as alt, i (alt.taxon)}
              <em>{alt.taxon}</em>{#if i < an.alternatives.length - 1}, {/if}
            {/each}
          </dd>
        {/if}

        {#if an?.petersenRef}
          <dt>Petersen</dt>
          <dd>{an.petersenRef}</dd>
        {/if}

        {#if an?.pharmacology}
          <dt>Pharmakologie</dt>
          <dd>{an.pharmacology}</dd>
        {/if}
      </dl>
    </section>

    {#if _transcribers.length}
      <section class="detail-section">
        <h2 class="lbl-xs section-title">Transkriptoren</h2>
        <dl class="detail-list">
          <dt>Siglen</dt>
          <dd>
            {#each _transcribers as t (t.siglen.join('-'))}
              <div class="tr-row">
                <span class="tr-siglen">{t.siglen.join(' · ')}</span>
                <span class="tr-label">{t.label}</span>
              </div>
            {/each}
          </dd>

          {#if _cds.length}
            <dt>Konsens-Nenner</dt>
            <dd>
              {#each _cds as k (k)}
                <div class="cd-row">· {k}</div>
              {/each}
            </dd>
          {/if}
        </dl>
      </section>
    {/if}
  </div>

  {#if ico}
    <section class="detail-section full-width">
      <h2 class="lbl-xs section-title">Ikonographische Analyse</h2>

      <div class="ico-grid">
        <div class="ico-col">
          {#if ico.illustrationType}
            <div class="ico-field">
              <span class="ico-key">Illustrationstyp</span>
              <span class="ico-val">{ico.illustrationType}</span>
            </div>
          {/if}

          {#if ico.rules?.length}
            <ChipsSection label="Ikonographische Regeln">
              {#each (Array.isArray(ico.rules) ? ico.rules.map((/** @type {string} */ r) => [r, '']) : Object.entries(ico.rules)) as [ruleId, desc] (ruleId)}
                <Chip variant="red" href="/grammatik#{ruleId}">{ruleId}</Chip>
              {/each}
            </ChipsSection>
          {/if}

          {#if ico.layoutStructure}
            <div class="ico-field">
              <span class="ico-key">Layout</span>
              <span class="ico-val">{ico.layoutStructure}</span>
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
              <span class="ico-key">Pflanzenmorphologie</span>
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
              <span class="ico-key">Signale</span>
              <span class="ico-val">{an.signals}</span>
            </div>
          {/if}

          {#if an?.confidenceStars}
            <div class="ico-field">
              <span class="ico-key">Konfidenz</span>
              <span class="ico-val">{an.confidenceStars} ★</span>
            </div>
          {/if}
        </div>
      </div>
    </section>
  {/if}

  {#if ts}
    <section class="detail-section full-width">
      <h2 class="lbl-xs section-title">Textsignale</h2>
      <div class="ts-grid">
        {#if ts.registerEinordnung}
          <div class="ico-field">
            <span class="ico-key">Register</span>
            <span class="ico-val">{ts.registerEinordnung}</span>
          </div>
        {/if}
        {#if ts.leitterme?.length}
          <div class="ico-field">
            <span class="ico-key">Leitterme</span>
            <div class="ico-bullets">
              {#each ts.leitterme as item (item)}
                <span class="ico-bullet">· {item}</span>
              {/each}
            </div>
          </div>
        {/if}
        {#if ts.bildTextKohärenz}
          <div class="ico-field">
            <span class="ico-key">Bild-Text</span>
            <span class="ico-val">{ts.bildTextKohärenz}</span>
          </div>
        {/if}
      </div>
    </section>
  {/if}
</div>

<style>
  .folio-detail {
    --accent: var(--ink-f);
    container-type: inline-size;

    &.folio-detail--green { --accent: color-mix(in srgb, var(--green) 65%, transparent); }
    &.folio-detail--blue  { --accent: color-mix(in srgb, var(--blue)  65%, transparent); }
    &.folio-detail--gold  { --accent: color-mix(in srgb, var(--gold)  65%, transparent); }
    &.folio-detail--red   { --accent: color-mix(in srgb, var(--red)   65%, transparent); }

    & .folio-detail-bar {
      display: flex;
      align-items: center;
      gap: .5rem;
      margin-bottom: 1.5rem;
      padding-bottom: .75rem;
      border-bottom: 2px solid var(--accent);
    }

    & .folio-detail-id {
      font-family: var(--font-display);
      font-size: var(--text-lg);
      color: var(--ink);
      letter-spacing: .04em;
    }

    & .status-badge {
      font-family: var(--font-mono);
      font-size: var(--text-2xs);
      padding: 1px 6px;
      border-radius: var(--radius-sm);
      flex-shrink: 0;

      &.status-badge--done      { background: color-mix(in srgb, var(--gold) 40%, var(--parch)); border: 1px solid color-mix(in srgb, var(--gold) 70%, transparent); color: var(--ink); font-weight: 600; }
      &.status-badge--confirmed { background: color-mix(in srgb, var(--gold) 22%, var(--parch)); border: 1px solid color-mix(in srgb, var(--gold) 50%, transparent); color: var(--ink); }
      &.status-badge--partial   { background: color-mix(in srgb, var(--gold) 8%, var(--parch-d)); border: 1px dashed var(--parch-dk); color: var(--ink-l); }
      &.status-badge--none      { background: var(--parch-d); border: 1px solid var(--parch-dk); color: var(--ink-f); }
    }

    & .folio-detail-actions {
      display: flex;
      align-items: center;
      gap: .3rem;
      margin-left: auto;
      flex-shrink: 0;
    }

    & .action-btn {
      font-family: var(--font-mono);
      font-size: var(--text-2xs);
      padding: 2px 8px;
      border-radius: var(--radius-sm);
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
      margin-bottom: 2rem;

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

    & .cd-row {
      font-family: var(--font-mono);
      font-size: var(--text-xs);
      color: var(--ink-l);
      line-height: 1.6;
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
  }
</style>

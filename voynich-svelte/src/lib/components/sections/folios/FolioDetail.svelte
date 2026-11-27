<script>
  import { FOLIO_PAGES } from '$lib';
  import { lazyModule } from '$lib/lazy.svelte.js';
  import { groupTranscribers, findQuire, trUrl, deriveTotusNote, compareRuleIds } from '$lib/eva-utils.js';
  import ChipsSection from '../../ChipsSection.svelte';
  import InfoCard from '../../InfoCard.svelte';
  import { REGISTER_LABEL, MORPH_LABELS } from './folio-register.data.js';
  import { getLocale, link, tt } from '$lib/i18n/locale.svelte.js';
  import { pick } from '$lib/i18n/messages.js';
  import { folioDetailContent } from './folio-detail.content.js';
  import PaintGrid from './PaintGrid.svelte';

  /**
   * @type {{
   *   folioData: any,
   *   folioId: string,
   *   showArchive?: boolean,
   * }}
   */
  let { folioData = null, folioId = '', showArchive = false } = $props();

  const C = $derived(folioDetailContent(getLocale()));

  const quire = $derived(findQuire(folioId, FOLIO_PAGES));
  const transcriptionUrl = $derived(quire ? trUrl(folioId, quire.q) : null);
  const ico = $derived(folioData?.iconographic ?? null);
  const analysis = $derived(folioData?.analysis ?? null);
  // Script measurements on the page image, independent of the descriptions in `iconographic`.
  const paint = $derived(folioData?.imageAnalysis?.paint ?? null);
  // The archived model is loaded only once its toggle is on.
  const archiveUi = lazyModule(() => import('$lib/components/sections/archive/folio-archive.ui.js'), () => showArchive);
  const archive = $derived(archiveUi.current?.buildFolioArchive(folioData, folioId) ?? null);
  const layoutText = $derived([ico?.layoutStructure, deriveTotusNote(ico?.textFreeZones)].filter(Boolean).join(' '));

  const paragraphs = $derived(folioData?.transcriptions?.paragraphs ?? null);
  const paragraphCount = $derived(paragraphs ? Object.keys(paragraphs).length : 0);
  const transcribers = $derived(paragraphs ? groupTranscribers(paragraphs) : []);

  /**
   * Join per-source values as "AA (Rene) · p001 (Stolfi)"; unknown values are skipped.
   * @param {Record<string, string | null> | undefined} sources
   */
  function attributed(sources) {
    if (!sources) return null;
    return Object.entries(sources)
      .filter(([, v]) => v)
      .map(([src, v]) => `${v} (${src[0].toUpperCase()}${src.slice(1)})`)
      .join(' · ');
  }

  const codicology = $derived.by(() => {
    if (!folioData) return [];
    // voynichNuLastEdited is deliberately not shown: it stamps the voynich.nu source file, not the folio.
    const { page, leaves, panels, bifolio, quire, subsets, subject, colors } = folioData;
    const rows = [
      [C.fields.page, attributed(page)],
      [C.fields.leaves, leaves?.join(' + ')],
      [C.fields.panels, panels?.join(', ')],
      [C.fields.bifolio, bifolio && `${bifolio.id} = ${bifolio.leaves.join(' + ')}`],
      [C.fields.quire, attributed(quire)],
      [C.fields.subsets, attributed(subsets)],
      [C.fields.subject, subject],
      [C.fields.colors, colors?.length && `${colors.join(', ')} (Reeds)`],
    ];
    return /** @type {[string, string][]} */ (rows.filter(([, value]) => value));
  });

  const folioRules = $derived(
    archiveUi.current && folioId
      ? archiveUi.current.RULES.filter(r => r.folioIds?.includes(folioId)).sort((a, b) => compareRuleIds(a.id, b.id))
      : []
  );

  /** @param {import('$lib/eva-utils.js').TranscriberGroup} group */
  function transcriberLabel({ siglen, paras, isAll, diverging }) {
    const label = isAll
      ? `${paras[0]}–${paras.at(-1)} (${tt('folioDetail.allParagraphs')}), n=${siglen.length}`
      : `${paras.join('/')} (${paras.length} ${tt('folioDetail.of')} ${paragraphCount})`;
    return diverging.length ? `${label}: ${tt('folioDetail.deviating', { words: diverging.join(', ') })}` : label;
  }
</script>

{#snippet field(/** @type {string} */ label, /** @type {string} */ value)}
  <div class="field">
    <span class="field-key">{label}</span>
    <span class="field-val">{value}</span>
  </div>
{/snippet}

<div class="folio-detail">
  {#if folioData?.scanUrl || transcriptionUrl}
    <div class="source-links">
      {#if folioData?.scanUrl}
        <a class="source-link" href={folioData.scanUrl} target="_blank" rel="noopener noreferrer">{C.scanLink}</a>
      {/if}
      {#if transcriptionUrl}
        <a class="source-link source-link--muted" href={transcriptionUrl} target="_blank" rel="noopener noreferrer">{C.transcriptionLink}</a>
      {/if}
    </div>
  {/if}

  <section>
    <h2 class="lbl-xs section-title">{C.sections.baseData}</h2>
    <dl class="detail-list">
      <dt>{C.fields.registerType}</dt>
      <dd>{folioData?.registerType ? pick(REGISTER_LABEL[folioData.registerType] ?? folioData.registerType, getLocale()) : '—'}</dd>

      <dt>{C.fields.languageClass}</dt>
      <dd>{folioData?.languageClass ? tt('folioDetail.currier', { class: folioData.languageClass }) : '—'}</dd>

      <dt>{C.fields.writerHand}</dt>
      <dd>{folioData?.writerHand ?? '—'}</dd>

      {#if analysis?.botanicalId}
        <dt>{C.fields.botanicalId}</dt>
        <dd><em>{analysis.botanicalId}</em></dd>
      {/if}

      {#if analysis?.alternatives?.length}
        <dt>{C.fields.alternatives}</dt>
        <dd>
          {#each analysis.alternatives as alt, i (alt.taxon)}
            {#if i > 0}, {/if}<em>{alt.taxon}</em>
          {/each}
        </dd>
      {/if}

      {#if analysis?.petersenRef}
        <dt>{C.fields.petersen}</dt>
        <dd>{analysis.petersenRef}</dd>
      {/if}
    </dl>
  </section>

  {#if codicology.length}
    <section>
      <h2 class="lbl-xs section-title">{C.sections.codicology}</h2>
      <dl class="detail-list">
        {#each codicology as [label, value] (label)}
          <dt>{label}</dt>
          <dd>
            {#if label === C.fields.bifolio && folioData?.bifolio?.id}
              <a class="inline-link" href={link(`/bifolio/${folioData.bifolio.id}?page=${folioId}`)} title={tt('folio.bifolio')}>{value} →</a>
            {:else}
              {value}
            {/if}
          </dd>
        {/each}
      </dl>
    </section>
  {/if}

  {#if transcribers.length}
    <section class="full-width">
      <h2 class="lbl-xs section-title">{C.sections.transcribers}</h2>
      <dl class="detail-list">
        <dt>{C.fields.siglen}</dt>
        <dd class="transcribers">
          {#each transcribers as group (group.siglen.join('-'))}
            <div class="transcriber">
              <span class="transcriber-siglen">{group.siglen.join(' · ')}</span>
              <span class="mono-text">{transcriberLabel(group)}</span>
            </div>
          {/each}
        </dd>
      </dl>
    </section>
  {/if}

  {#if paint}
    <section class="full-width stack">
      <h2 class="lbl-xs section-title">{C.sections.imageAnalysis}</h2>
      <div class="field">
        <span class="field-key">{C.paint.title}</span>
        <PaintGrid {paint} colorLabels={C.paint.colors} />
      </div>
      <p class="mono-text">{C.paint.method} {C.paint.limits}</p>
    </section>
  {/if}

  {#if ico && Object.keys(ico).length}
    <section class="full-width stack">
      <h2 class="lbl-xs section-title">{C.sections.iconographic}</h2>

      {#if ico.illustrationType || layoutText}
        <div class="field-grid">
          {#if ico.illustrationType}
            {@render field(C.fields.illuType, ico.illustrationType)}
          {/if}

          {#if layoutText}
            {@render field(C.fields.layout, layoutText)}
          {/if}
        </div>
      {/if}

      {#if ico.plantMorphology}
        <div class="field">
          <span class="field-key">{C.fields.plantMorph}</span>
          <dl class="morph-list">
            {#each Object.entries(ico.plantMorphology) as [key, val] (key)}
              <div class="inline-row">
                <dt class="morph-key">{pick(MORPH_LABELS[key] ?? key.toUpperCase(), getLocale())}</dt>
                <dd class="mono-text">{val}</dd>
              </div>
            {/each}
          </dl>
        </div>
      {/if}
    </section>
  {/if}

  {#if archiveUi.current && (archive || folioRules.length)}
    {@const RuleButton = archiveUi.current.RuleButton}
    <section class="full-width stack">
      <h2 class="lbl-xs section-title">{C.sections.archive}</h2>
      <InfoCard tone="red" size="sm" dark><p>{C.archiveNote}</p></InfoCard>

      {#if folioRules.length}
        <div class="field">
          <span class="field-key">{C.fields.rules}</span>
          <ChipsSection>
            {#each folioRules as rule (rule.id)}
              <RuleButton id={rule.id} note={archive?.rules?.[rule.id]}>{rule.id}</RuleButton>
            {/each}
          </ChipsSection>
        </div>
      {/if}

      {#if archive?.r60}
        <div class="inline-row">
          <span class="r60-label">R60</span>
          <span class="mono-text">{tt(archive.r60.applicable ? 'folioDetail.r60.active' : 'folioDetail.r60.inactive')}: {archive.r60.note}</span>
        </div>
      {/if}
      {#if archive?.signals}
        {@render field(C.fields.signals, archive.signals)}
      {/if}
      {#if archive?.layout}
        {@render field(C.fields.layout, archive.layout)}
      {/if}
      {#if archive?.petersenRef}
        {@render field(C.fields.petersen, archive.petersenRef)}
      {/if}
      {#if archive?.taxonNote}
        {@render field(C.fields.alternatives, archive.taxonNote)}
      {/if}
    </section>
  {/if}
</div>

<style>
  .folio-detail {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(18rem, 100%), 1fr));
    gap: 2rem 1.5rem;
    align-items: start;
    color: var(--dark-text);

    /* Grid gap handles spacing; cancel the global `section + section` margin. */
    & > section + section {
      margin-top: 0;
    }

    & .full-width {
      grid-column: 1 / -1;
    }

    & .stack {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    & .section-title {
      letter-spacing: .2em;
      margin: 0 0 .75rem;
      padding-bottom: .35rem;
      border-bottom: 1px solid var(--dark-border);
    }

    /* The stack gap already separates the title from its content. */
    & .stack > .section-title { margin-bottom: 0; }

    /* Shared small monospace body text */
    & .mono-text {
      margin: 0;
      font-family: var(--font-mono);
      font-size: var(--text-mono);
      color: var(--dark-text-dim);
      line-height: 1.5;
      overflow-wrap: anywhere;
    }

    /* ── Source links ─────────────────────── */
    & .source-links {
      grid-column: 1 / -1;
      display: flex;
      flex-wrap: wrap;
      gap: .5rem;
      padding-bottom: .75rem;
      border-bottom: 1px solid var(--dark-border);
    }

    & .source-link {
      font-family: var(--font-mono);
      font-size: var(--text-mono);
      padding: .25rem .5rem;
      text-decoration: none;
      color: var(--dark-text-dim);
      border: 1px solid color-mix(in srgb, var(--gold) 55%, transparent);
      background: color-mix(in srgb, var(--gold) 14%, var(--dark-surface));
      transition: background var(--t-fast), color var(--t-fast);

      &:hover {
        color: var(--dark-text);
        background: color-mix(in srgb, var(--gold) 28%, var(--dark-surface));
      }

      &.source-link--muted {
        border-color: color-mix(in srgb, var(--dark-border) 80%, transparent);
        background: color-mix(in srgb, var(--dark-border) 40%, var(--dark-surface));

        &:hover { background: var(--dark-surface); }
      }
    }

    /* ── Definition list (base data, transcribers) ── */
    & .detail-list {
      display: grid;
      grid-template-columns: auto 1fr;
      gap: .35rem .75rem;
      margin: 0;
      font-size: var(--text-xs);

      & dt {
        color: var(--dark-text-dim);
        font-family: var(--font-smallcaps);
        letter-spacing: .08em;
        white-space: nowrap;
      }

      & dd {
        margin: 0;
        min-width: 0;
        overflow-wrap: anywhere;
      }

      & em { font-style: italic; }
    }

    & .inline-link {
      color: var(--dark-text);
      text-decoration: none;
      border-bottom: 1px solid color-mix(in srgb, var(--gold) 60%, transparent);

      &:hover { color: white; border-bottom-color: var(--gold); }
    }

    & .transcribers {
      display: flex;
      flex-direction: column;
      gap: .1rem;
    }

    & .transcriber {
      display: flex;
      gap: .45rem;
      align-items: baseline;
    }

    & .transcriber-siglen {
      font-family: var(--font-mono);
      font-size: var(--text-mono);
      font-weight: 600;
      flex-shrink: 0;
      min-width: 5ch;
    }

    /* ── Stacked key / value fields ───────── */
    & .field-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(14rem, 100%), 1fr));
      gap: 1rem 1.5rem;
    }

    & .field {
      display: flex;
      flex-direction: column;
      gap: .15rem;
    }

    & .field-key {
      font-family: var(--font-smallcaps);
      font-size: var(--text-xs);
      letter-spacing: .1em;
      text-transform: uppercase;
      color: var(--dark-text-mid);
    }

    & .field-val {
      font-family: var(--font-mono);
      font-size: var(--text-mono);
      color: var(--dark-text-dim);
      line-height: 1.5;
    }

    & .inline-row {
      display: flex;
      align-items: baseline;
      gap: .5rem;
    }

    & .r60-label {
      font-family: var(--font-mono);
      font-size: var(--text-mono);
      font-weight: 700;
      letter-spacing: .06em;
      color: var(--gold);
      flex-shrink: 0;
    }

    & .morph-list {
      display: flex;
      flex-direction: column;
      gap: .4rem;
      margin: 0;
    }

    & .morph-key {
      flex: 0 0 6rem;
      font-family: var(--font-mono);
      font-size: var(--text-mono);
      font-weight: 700;
      letter-spacing: .04em;
    }
  }
</style>

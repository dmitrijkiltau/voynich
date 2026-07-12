<script>
  import { toStars } from '$lib';
  import Chip from '$lib/components/Chip.svelte';
  import FolioButton from '$lib/components/FolioButton.svelte';
  import RuleButton from '$lib/components/RuleButton.svelte';

  const EVIDENCE_LIMIT = 6;

  /**
   * @type {{
   *   entry: { eva: string, heb?: string, de?: string, uncertain?: boolean, confidenceStars?: number, morph?: string, evidence?: string, corpusType?: string, folioCount?: number, layer?: string, register?: string, textFunc?: string, candidate?: boolean, note?: string, rulesApplied?: string[], relatedTo?: { type: string, eva: string } },
   *   onNavigate?: () => void,
   * }}
   */
  let { entry, onNavigate } = $props();

  const evidenceFolios = $derived(
    entry?.evidence
      ? entry.evidence.split(/,(?![^(]*\))/).map(/** @type {(s: string) => string} */ s => s.trim())
      : []
  );
</script>

<div class="lexicon-detail">
  <div class="lexicon-eva">
    <a href={'/lexikon/' + encodeURIComponent(entry.eva)} class="lex-eva-link">{entry.eva}</a>
    <span class="lex-conf {entry.confidenceStars === 5 ? 'conf5' : 'conf'}">{toStars(entry.confidenceStars ?? 0)}</span>
  </div>

  {#if entry.heb}
    <div class="lexicon-heb">{entry.heb}</div>
  {/if}

  <div class="lexicon-de">
    {entry.de ?? '—'}{#if entry.uncertain}<span class="badge-uncertain">?</span>{/if}
  </div>

  {#if entry.morph}
    <div class="lexicon-morph">
      <span class="section-label">Morphologie</span>
      <span class="section-value mono">{entry.morph}</span>
    </div>
  {/if}

  {#if entry.layer}
    <div class="lexicon-field">
      <span class="section-label">Sprachschicht</span>
      <span class="section-value">{entry.layer}</span>
    </div>
  {/if}

  {#if entry.register || entry.textFunc}
    <div class="lexicon-field">
      {#if entry.register}<Chip variant="red">{entry.register}</Chip>{/if}
      {#if entry.textFunc}<Chip>{entry.textFunc}</Chip>{/if}
    </div>
  {/if}

  {#if entry.corpusType}
    <div class="lexicon-field">
      <Chip
        variant={entry.corpusType === 'A' ? 'blue' : entry.corpusType === 'B' ? 'green' : 'gold'}
      >{entry.corpusType}</Chip>
    </div>
  {/if}

  {#if entry.rulesApplied?.length}
    <div class="lexicon-field">
      <span class="section-label">Regeln</span>
      <div class="chip-row">
        {#each entry.rulesApplied as rule (rule)}
          <RuleButton id={rule}>{rule}</RuleButton>
        {/each}
      </div>
    </div>
  {/if}

  {#if evidenceFolios.length}
    <div class="lexicon-field">
      <span class="section-label">
        Evidenz
        {#if entry.folioCount}
          <span class="evidence-meta">({entry.folioCount} {entry.folioCount === 1 ? 'Folio' : 'Folios'})</span>
        {/if}
      </span>
      <div class="chip-row">
        {#each evidenceFolios.slice(0, EVIDENCE_LIMIT) as ev (ev)}
          <FolioButton folio={ev.replace(/\s.+/, '').trim()}>{ev.replace(/\s.+/, '').trim()}</FolioButton>
        {/each}
        {#if evidenceFolios.length > EVIDENCE_LIMIT}
          <span class="folio-count">+{evidenceFolios.length - EVIDENCE_LIMIT} weitere</span>
        {/if}
      </div>
    </div>
  {/if}

  {#if entry.note}
    <div class="lexicon-field">
      <span class="section-label">Anmerkung</span>
      <span class="section-value">{entry.note}</span>
    </div>
  {/if}

  {#if entry.relatedTo}
    <div class="lexicon-field">
      <span class="section-label">Verwandt</span>
      <a href={'/lexikon/' + entry.relatedTo.eva} class="related-link">{entry.relatedTo.eva} ({entry.relatedTo.type})</a>
    </div>
  {/if}

  <div class="panel-footer">
    <a href={'/lexikon/' + encodeURIComponent(entry.eva)} class="panel-action-link" onclick={onNavigate}>Vollständiger Eintrag →</a>
  </div>
</div>

<style>
  .lexicon-detail {
    display: flex;
    flex-direction: column;
    gap: .8rem;
  }

  .lexicon-eva {
    display: flex;
    align-items: baseline;
    gap: .5rem;
  }

  .lex-eva-link {
    font-family: var(--font-mono);
    font-size: var(--text-xl);
    font-weight: bold;
    color: var(--red);
    text-decoration: none;
    line-height: 1.2;

    &:hover { text-decoration: underline dotted var(--red); }
  }

  .lex-conf {
    font-size: var(--text-sm);
    letter-spacing: .06em;
    white-space: nowrap;

    &.conf { color: var(--ink-f); }
    &.conf5 { color: var(--red-dk); }
  }

  .lexicon-heb {
    font-family: var(--font-hebrew);
    font-size: var(--text-xl);
    font-weight: 600;
    color: var(--blue);
    direction: rtl;
    line-height: 1.3;
  }

  .lexicon-de {
    font-size: var(--text-md);
    color: var(--ink);
    line-height: 1.5;
    font-style: italic;
  }

  .lexicon-morph {
    display: flex;
    flex-direction: column;
    gap: .15rem;
  }

  .section-label {
    font-family: var(--font-smallcaps);
    font-size: var(--text-xs);
    letter-spacing: .1em;
    color: var(--ink-f);
    text-transform: uppercase;
  }

  .section-value {
    font-size: var(--text-sm);
    color: var(--ink);
    line-height: 1.55;
  }

  .mono {
    font-family: var(--font-mono);
  }

  .lexicon-field {
    display: flex;
    flex-direction: column;
    gap: .25rem;
  }

  .chip-row {
    display: flex;
    flex-wrap: wrap;
    gap: .25rem;
  }

  .folio-count {
    font-size: var(--text-xs);
    color: var(--ink-f);
    font-family: var(--font-mono);
  }

  .evidence-meta {
    font-family: var(--font-mono);
    font-size: var(--text-2xs);
    color: var(--ink-f);
    letter-spacing: 0;
    text-transform: none;
    margin-left: .3em;
  }

  .panel-footer {
    padding-top: .8rem;
    border-top: 1px solid var(--parch-dk);
    margin-top: .5rem;
  }

  .related-link {
    font-family: var(--font-mono);
    font-size: var(--text-sm);
    color: var(--ink);
    text-decoration: underline dotted var(--ink-f);
  }

  .panel-action-link {
    font-family: var(--font-smallcaps);
    font-size: var(--text-xs);
    letter-spacing: .08em;
    color: var(--red);
    text-decoration: none;

    &:hover {
      text-decoration: underline;
    }
  }
</style>

<script>
  import { CONFIDENCE_SCALE, ANCHOR_FOLIOS } from './methodology.data.js';
  import { isConf5, toStars } from '$lib';
  import InfoCard from '$lib/components/InfoCard.svelte';
  import Section from '$lib/components/Section.svelte';
  import { getLocale } from '$lib/i18n/locale.svelte.js';
  import { methodologyContent } from './methodology.content.js';

  const C = $derived(methodologyContent(getLocale()));
</script>

<Section id="methodology">
  <h2>{C.title}</h2>

  <div class="methodology">
    <div class="methodology-grid">
      <div class="backward-test">
        <h3>{C.backwardsTest.title}</h3>
        <p>{C.backwardsTest.description}</p>
      </div>

      <div class="confidence">
        <h3>{C.confidence.title}</h3>
        <p class="confidence-note">{C.confidence.note}</p>
        <div class="table-wrap">
          <table class="dt">
            <thead>
              <tr>
                <th>{C.confidence.confidenceStars}</th>
                <th>{C.confidence.label}</th>
                <th>{C.confidence.criteria}</th>
              </tr>
            </thead>
            <tbody>
              {#each CONFIDENCE_SCALE as row, i ('methodology-stars-' + row.confidenceStars + '-' + i)}
                <tr>
                  <td class="stars">
                    <span class={isConf5(row.confidenceStars) ? "conf5" : "conf"}>{toStars(row.confidenceStars)}{row.starSuffix ?? ''}</span>
                  </td>
                  <td class="label">{row.label}</td>
                  <td class="criteria">{row.criteria}</td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      </div>

      <div class="anchor-folios">
        <h3>{C.anchorFolios.title}</h3>

        <div class="anchor-grid">
          {#each ANCHOR_FOLIOS as anchor (anchor.folio)}
            <div class="anchor-card">
              <InfoCard tone="blue" title="{anchor.folio}: {anchor.subtitle}">
                <p>{anchor.desc}</p>
                {#if anchor.eva}
                  <div class="layer-eva-heb">
                    <div class="layer-eva">{anchor.eva}</div>
                    <div class="layer-heb">{anchor.heb}</div>
                  </div>
                  <div class="anchor-gloss">{anchor.gloss}</div>
                {/if}
              </InfoCard>
            </div>
          {/each}
        </div>
      </div>
    </div>
  </div>
</Section>

<style>
  :global(#methodology > .section-inner) {
    container-type: inline-size;

    & .methodology-grid {
      display: grid;
      grid-template-columns: 1fr;
      grid-template-rows: auto auto auto;
      grid-template-areas: "backward"
                           "confidence"
                           "anchors";
      justify-content: space-between;
      align-items: start;
      gap: 0 2rem;
      overflow: hidden;

      & .backward-test { grid-area: backward; }
      & .confidence { grid-area: confidence; }
      & .confidence-note {
        color: var(--ink-l);
        font-size: var(--text-xs);
        margin-bottom: .75rem;
      }
      & .anchor-folios { grid-area: anchors; }

      @container (max-width: 480px) {
        & .confidence table tr {
          display: grid;
          grid-template-columns: 6rem auto;
          grid-template-areas:
            "stars label"
            "criteria criteria";

          & td.stars { grid-area: stars; }
          & td.label { grid-area: label; }
          & td.criteria { grid-area: criteria; }

          & td.stars, & td.label {
            border-bottom: 0;
            padding-bottom: 0;
          }
        }
      }

      @container (min-width: 960px) {
        grid-template-columns: minmax(240px, 480px) minmax(240px, 568px);
        grid-template-rows: auto 1fr;
        grid-template-areas:
          "backward confidence"
          "anchors anchors";
      }

      @container (min-width: 1280px) {
        grid-template-columns: minmax(240px, 568px) 1fr;
        grid-template-areas:
          "backward anchors"
          "confidence anchors";
      }
    }

    & .anchor-folios {

      & .anchor-grid {
        display: columns;
        column-width: 360px;
        column-gap: 1.5rem;
        gap: 1rem;

        @container (min-width: 960px) {
          column-width: 420px;
        }

        & .anchor-card {
          break-inside: avoid;

          &:not(:first-child) {
            margin-top: 1.5rem;
          }

          & p {
            margin-bottom: 0.5rem;
            font-size: var(--text-xs);
          }

          & .layer-eva-heb {
            display: flex;
            flex-wrap: wrap;
            justify-content: space-between;
            align-items: center;
            gap: 0.2rem;
          }
        }

        & .anchor-gloss {
          font-style: italic;
          color: var(--ink-l);
          font-size: var(--text-xs);
          border-left: 2px solid var(--gold);
          padding-left: 0.7rem;
          margin-top: 0.3rem;
        }
      }
    }
  }
</style>

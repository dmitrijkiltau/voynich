<script>
  import { getLocale } from '$lib/i18n/locale.svelte.js';
  import Section from '$lib/components/Section.svelte';
  import InfoCard from '$lib/components/InfoCard.svelte';
  import { methodicalCareContent } from './methodical-care.content.js';

  const C = $derived(methodicalCareContent(getLocale()));
</script>

<Section id="methodische-sorgfalt" tint={true}>
  <h2>{C.title}</h2>
  <p>{C.lead}</p>

  <div class="findings-grid">
    {#each C.findings as finding (finding.title)}
      <InfoCard title={finding.title} tone="red">
        <p>{@html finding.textHtml}</p>
      </InfoCard>
    {/each}
  </div>

  <a href={C.link} class="care-link">{C.linkLabel}</a>
</Section>

<style>
  .findings-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1.2rem;
    margin-top: 1.2rem;

    @media (max-width: 768px) {
      grid-template-columns: 1fr;
    }
  }

  .care-link {
    display: inline-block;
    margin-top: 1.2rem;
    font-family: var(--font-smallcaps);
    font-size: var(--text-xs);
    letter-spacing: .1em;
    color: var(--gold);
    text-decoration: none;

    &:hover { color: var(--red); }
  }
</style>

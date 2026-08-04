<script>
  import { getLocale } from '$lib/i18n/locale.svelte.js';
  import InfoCard from '$lib/components/InfoCard.svelte';
  import { methodicalCareContent } from './methodical-care.content.js';

  const C = $derived(methodicalCareContent(getLocale()));
</script>

<section class="section methodical-care" id="methodische-sorgfalt">
  <InfoCard title={C.title} tone="gold">
    <p>{@html C.bodyHtml}</p>
    <a href={C.link} class="care-link">{C.linkLabel}</a>
  </InfoCard>
</section>

<style>
  .care-link {
    display: inline-block;
    margin-top: .8rem;
    font-family: var(--font-smallcaps);
    font-size: var(--text-xs);
    letter-spacing: .1em;
    color: var(--gold);
    text-decoration: none;

    &:hover { color: var(--red); }
  }
</style>

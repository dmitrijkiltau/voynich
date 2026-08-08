<script>
  import { getLocale } from '$lib/i18n/locale.svelte.js';
  import Section from '$lib/components/Section.svelte';
  import { methodicalCareContent } from './methodical-care.content.js';

  const C = $derived(methodicalCareContent(getLocale()));
</script>

<Section id="methodische-sorgfalt" tint={true}>
  <h2>{C.title}</h2>
  <p>{@html C.bodyHtml}</p>
  <a href={C.link} class="care-link">{C.linkLabel}</a>
</Section>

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

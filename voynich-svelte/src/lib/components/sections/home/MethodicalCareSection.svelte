<script>
  import CardAccent from '$lib/components/CardAccent.svelte';
  import { METHODICAL_CARE_CONTENT as C } from './methodical-care.content.js';
</script>

<section class="section methodical-care" id="methodische-sorgfalt">
  <CardAccent title={C.title} variant="gold" titleSize="lg">
    <p>{@html C.bodyHtml}</p>
    <a href={C.link} class="care-link">{C.linkLabel}</a>
  </CardAccent>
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

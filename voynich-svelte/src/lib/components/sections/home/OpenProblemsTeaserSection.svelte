<script>
  import { getLocale } from '$lib/i18n/locale.svelte.js';
  import Section from '$lib/components/Section.svelte';
  import InfoCard from '$lib/components/InfoCard.svelte';
  import { MANUSCRIPT_PROBLEMS, localizedProblem } from '$lib/components/sections/validierung/open-problems.data.js';
  import { openProblemsContent } from '$lib/components/sections/validierung/open-problems.content.js';
  import { openProblemsTeaserContent } from './open-problems-teaser.content.js';

  const TEASER_COUNT = 3;

  const locale = $derived(getLocale());
  const C = $derived(openProblemsTeaserContent(locale));
  /** @type {{ severity: Record<string, string>, status: Record<string, string> }} */
  const labels = $derived(openProblemsContent(locale));

  /** Most severe problems that are still open, in data-file order. */
  const problems = MANUSCRIPT_PROBLEMS
    .filter((p) => p.severity === 'hoch' && p.status === 'offen')
    .slice(0, TEASER_COUNT);
</script>

<Section id="offene-probleme-vorschau" title={C.title} description={C.description}>
  <div class="teaser-grid">
    {#each problems as problem (problem.id)}
      {@const p = localizedProblem(problem, locale)}
      <a class="teaser-link" href={C.link}>
        <InfoCard tag={p.id} title={p.title} tone="red">
          <p>{labels.severity[p.severity] ?? p.severity} · {labels.status[p.status] ?? p.status}</p>
        </InfoCard>
      </a>
    {/each}
  </div>

  <a href={C.link} class="teaser-more">{C.linkLabel}</a>
</Section>

<style>
  .teaser-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1.2rem;

    @media (max-width: 768px) {
      grid-template-columns: 1fr;
    }
  }

  .teaser-link {
    color: inherit;
    text-decoration: none;

    & :global(.info-card) {
      height: 100%;
      transition: border-color var(--t-norm), box-shadow var(--t-norm);
    }

    &:hover :global(.info-card) {
      border-color: var(--gold);
      box-shadow: var(--shadow-md);
    }
  }

  .teaser-more {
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

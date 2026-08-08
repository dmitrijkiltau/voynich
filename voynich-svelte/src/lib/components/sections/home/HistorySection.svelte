<script>
  import { getLocale } from "$lib/i18n/locale.svelte.js";
  import { historyContent } from "./history.content.js";
  import Section from "$lib/components/Section.svelte";

  const C = $derived(historyContent(getLocale()));
</script>

<Section
  id="geschichte"
  title={C.title}
  description={C.description}
  background="color-mix(in srgb, var(--parch-l) 40%, transparent)"
>
  <ol class="timeline">
    {#each C.milestones as milestone (milestone.years)}
      <li class="milestone">
        <span class="milestone-years">{milestone.years}</span>
        <h3>{milestone.title}</h3>
        <p>{@html milestone.textHtml}</p>
      </li>
    {/each}
  </ol>
</Section>

<style>
  .timeline {
    display: flex;
    flex-direction: column;
    gap: 1.6rem;
    margin: 0;
    padding: 0;
    list-style: none;
    border-left: 2px solid var(--border);

    @media (min-width: 769px) {
      margin-left: 9rem;
    }
  }

  .milestone {
    position: relative;
    padding-left: 1.6rem;

    &::before {
      content: "";
      position: absolute;
      left: -9px;
      top: 0.4rem;
      width: 16px;
      height: 16px;
      background: var(--parch-l);
      border: 2px solid var(--red);
      border-radius: 50%;
      transition: background-color 0.15s ease;
    }

    &:hover::before {
      background: var(--red);
    }

    & .milestone-years {
      display: block;
      font-family: var(--font-mono);
      font-size: var(--text-xs);
      font-weight: 700;
      letter-spacing: 0.08em;
      color: var(--red);
      margin-bottom: 0.2rem;

      @media (min-width: 769px) {
        position: absolute;
        left: -7rem;
        top: 0.1rem;
        width: 6rem;
        text-align: right;
        margin-bottom: 0;
      }
    }

    & h3 {
      max-width: 42rem;
      font-family: var(--font-serif);
      font-size: var(--text-md);
      font-weight: 700;
      color: var(--ink);
      margin: -0.25rem 0 0.35rem;
    }

    & p {
      max-width: 46rem;
      font-family: var(--font-serif);
      font-size: var(--text-xs);
      color: var(--ink-f);
      line-height: 1.6;
      margin: 0;
    }
  }
</style>

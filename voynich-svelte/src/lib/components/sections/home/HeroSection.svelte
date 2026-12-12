<script>
  import { getLocale, link } from '$lib/i18n/locale.svelte.js';
  import Button from '$lib/components/Button.svelte';
  import CommandPalette from '$lib/components/CommandPalette.svelte';
  import { heroContent, HERO_PAGES } from './hero.content.js';

  const C = $derived(heroContent(getLocale()));

  let { children = null } = $props();
</script>

<header class="hero">
  <h1>{C.title}</h1>

  <p class="hero-intro">{@html C.introHtml}</p>

  <div class="hero-search">
    <CommandPalette variant="inline" placeholder={C.cmdPlaceholder} />
  </div>

  <div class="hero-ctas">
    {#each C.ctas as cta (cta.href)}
      <Button href={cta.href} size="lg" variant={cta.primary ? 'filled' : 'outline'} tone={cta.primary ? 'primary' : 'default'}>{cta.label}</Button>
    {/each}
  </div>

  <ul class="hero-pages" aria-label={C.pagesLabel}>
    {#each HERO_PAGES as page (page.slug)}
      <li>
        <a href={link('/folio/' + page.slug)}>
          <img src="/folios/thumbs/{page.slug}.webp" alt="" width="150" height="200">
          <span>{page.label[getLocale()]}</span>
        </a>
      </li>
    {/each}
  </ul>

  {@render children?.()}
</header>

<style>
  .hero {
    text-align: center;
    padding: 4rem 1.8rem;

    @media (min-width: 768px) {
      padding: 6rem 2.5rem;
    }
  }

  .hero h1 {
    font-family: var(--font-display);
    font-size: var(--text-2xl);
    font-weight: 700;
    line-height: 1.15;
    letter-spacing: -.01em;
    margin-bottom: 1.5rem;
    color: var(--ink);
    max-width: 900px;
    margin-left: auto;
    margin-right: auto;

    @media (min-width: 480px) {
      font-size: var(--text-3xl);
    }

    @media (min-width: 768px) {
      font-size: var(--text-4xl);
    }
  }

  .hero p {
    font-family: var(--font-serif);
    font-size: var(--text-base);
    color: var(--ink-l);
    line-height: 1.65;
    max-width: 760px;
    margin: 0 auto .8rem;

    @media (min-width: 768px) {
      font-size: var(--text-md);
    }
  }

  .hero p:last-of-type {
    margin-bottom: 2.5rem;
  }

	.hero-search {
		width: min(640px, 90%);
		margin: 1.2rem auto;
	}

  .hero-ctas {
    display: flex;
    justify-content: center;
    gap: 1rem;
    flex-wrap: wrap;
  }

  .hero-pages {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: .8rem;
    max-width: 900px;
    margin: 2.5rem auto 0;
    padding: 0;
    list-style: none;

    @media (min-width: 768px) {
      grid-template-columns: repeat(6, 1fr);
    }

    & a {
      display: flex;
      flex-direction: column;
      gap: .4rem;
      color: var(--ink-l);
      text-decoration: none;

      &:hover { color: var(--red); }
      &:hover img { border-color: var(--gold); box-shadow: var(--shadow-md); }
    }

    & img {
      width: 100%;
      height: auto;
      aspect-ratio: 3 / 4;
      object-fit: cover;
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-sm);
    }

    & span {
      font-family: var(--font-smallcaps);
      font-size: var(--text-xs);
      letter-spacing: .08em;
    }
  }
</style>

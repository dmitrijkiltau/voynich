<script>
  import Button from './Button.svelte';
  import { link } from '$lib/i18n/locale.svelte.js';

  /**
   * @type {{
   *   eva: string,
   *   mono?: boolean,
   *   children: import('svelte').Snippet,
   * }}
   */
  let {
    eva,
    mono = true,
    children,
  } = $props();
</script>

<Button href={link('/lexicon/' + encodeURIComponent(eva))} variant="ghost" {mono}>
  {@render children()}
</Button>
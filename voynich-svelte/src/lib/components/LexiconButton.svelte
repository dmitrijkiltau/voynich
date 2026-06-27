<script>
  import Button from './Button.svelte';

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

<Button href={'/lexikon/' + encodeURIComponent(eva)} variant="ghost" size="sm" {mono}>
  {@render children()}
</Button>
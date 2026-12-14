<script>
	import { tt } from '#lib/i18n/locale.svelte.js';

	/**
	 * Closed disclosure for what a reader needs only to judge a result (styled in
	 * protocol.css).
	 * @type {{ text?: string, label?: string, children?: import('svelte').Snippet }}
	 */
	let { text = '', label = '', children = undefined } = $props();
</script>

<details class="ref-method">
	<summary class="disclosure">{label || tt('val.method')}</summary>
	{#if text}<p>{text}</p>{/if}
	{@render children?.()}
</details>

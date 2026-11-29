<script>
	import { tt } from '$lib/i18n/locale.svelte.js';

	/**
	 * Closed disclosure for what a reader needs only to judge a result (styled in
	 * protocol.css).
	 * @type {{ text: string, label?: string }}
	 */
	let { text, label } = $props();
</script>

<details class="ref-method">
	<summary class="disclosure">{label ?? tt('val.method')}</summary>
	<p>{text}</p>
</details>

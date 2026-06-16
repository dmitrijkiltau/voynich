<script>
	import { CLASSES } from '$lib/word-classes-data.js';
	// @ts-ignore
	import Box from '$lib/components/Box.svelte';
	import Eva from '$lib/components/Eva.svelte';
	import { CONTENT } from '$lib/content.js';

	const C = CONTENT.wordClasses;
</script>

<section class="section" id="word-classes">
	<h2>{C.title}</h2>
	<p>{C.intro}</p>

	<div class="wordclasses">
		<table class="dt">
			<thead>
				<tr>
					<th>{C.columns.cls}</th>
					<th>{C.columns.words}</th>
					<th>{C.columns.fn}</th>
				</tr>
			</thead>
			<tbody>
				{#each CLASSES as c (c.cls)}
					<tr>
						<td><strong>{c.cls}</strong></td>
						<td><Eva>{c.words}</Eva></td>
						<td class="meaning">{c.fn}</td>
					</tr>
				{/each}
			</tbody>
		</table>

		<Box variant="green" title={C.exclTitle} class="excl-box">
			<p style="margin:0;font-size:var(--text-sm)">{@html C.exclIntroHtml}</p>
			<ul class="excl-list">
				<li><Eva>-ody</Eva>-Absätze und <Eva>chedy/shedy</Eva> nie im selben Paragraphen (f57r)</li>
				<li><Eva>sheol</Eva> dominant am Zeilenende; <Eva>daiin</Eva> dominant am Zeilenanfang</li>
				<li><Eva>chalal</Eva> ausschließlich <em>nach</em> <Eva>sheol</Eva>, nie davor</li>
			</ul>
		</Box>
	</div>
</section>

<style>
	.wordclasses {
		overflow-x: auto;
	}

	:global(.excl-box) {
		margin-top: 1.2rem;
	}

	.excl-list {
		padding-left: 1.2rem;
		margin-top: .4rem;
		font-size: var(--text-sm);

		& li {
			margin-bottom: .2rem;
		}
	}
</style>

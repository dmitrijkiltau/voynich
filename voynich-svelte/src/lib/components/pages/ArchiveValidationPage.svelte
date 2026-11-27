<script>
	import ValidationPage from './ValidationPage.svelte';
	import BacktestSection from '$lib/components/sections/validierung/BacktestSection.svelte';
	import CutSection from '$lib/components/sections/validierung/CutSection.svelte';
	import GibberishSection from '$lib/components/sections/validierung/GibberishSection.svelte';
	import SegmentationSection from '$lib/components/sections/validierung/SegmentationSection.svelte';
	import { THRESHOLDS, backtestLevel, zoneLevel } from '$lib/components/sections/validierung/validation.data.js';
	import { op5Verdict } from '$lib/components/sections/validierung/cut.utils.js';
	import { releaseCut, releaseGibberish, gibberishHeadlineRate } from '$lib/components/sections/validierung/protocol.cache.js';
	import { LEXICON } from '$lib/components/sections/archive/model.js';
	import { MODEL_STATS } from '$lib/components/sections/archive/model-stats.js';
	import { compareToGrammar, getDefaultGrammarComparison } from '$lib/components/sections/archive/segmentation-grammar.js';
	import { tt } from '$lib/i18n/locale.svelte.js';

	/** @typedef {import('$lib/components/sections/validierung/validation.data.js').ValidationStatus} ValidationStatus */

	/** @param {'pass'|'warn'|'fail'} level */
	const verdict = (level) => ({ level, label: tt(`val.status.${level}`) });

	/**
	 * Overview values of the archived model's checks, computed lazily like those of the
	 * validation page.
	 * @type {Record<string, () => ValidationStatus>}
	 */
	const STATUS_BUILDERS = {
		'backwards-test': () => ({
			...verdict(backtestLevel(MODEL_STATS.backtestPctI, MODEL_STATS.backtestPctII)),
			value: MODEL_STATS.backtestPctI, display: `${MODEL_STATS.backtestPctI} %`, source: 'data',
		}),
		'cut': () => {
			const cutRun = releaseCut(LEXICON).phase1;
			const cut = op5Verdict(cutRun.topGapMedian, cutRun.sampleSize);
			return {
				...verdict(cut === 'ok' ? 'pass' : cut),
				value: cutRun.topGapMedian, display: String(cutRun.topGapMedian), source: 'seeded',
			};
		},
		'gibberish': () => {
			// The check's verdict follows the highest rate of generator and controls.
			const gibberishRate = gibberishHeadlineRate(releaseGibberish(LEXICON));
			return {
				...verdict(zoneLevel(THRESHOLDS.gibberish, gibberishRate)),
				value: gibberishRate, display: `${gibberishRate.toFixed(1)} %`, source: 'seeded',
			};
		},
		'segmentation-grammar': () => {
			const segPct = Math.round(getDefaultGrammarComparison().matchRate * 100);
			return {
				...verdict(zoneLevel(THRESHOLDS.segmentation, segPct)),
				value: segPct, display: `${segPct} %`, source: 'data',
			};
		},
	};
</script>

<ValidationPage scope="archive" archiveStatuses={STATUS_BUILDERS}>
	{#snippet archiveCheck(id, onStatus)}
		{#if id === 'backwards-test'}<BacktestSection {onStatus} />
		{:else if id === 'cut'}<CutSection {onStatus} />
		{:else if id === 'gibberish'}<GibberishSection {onStatus} />
		{:else if id === 'segmentation-grammar'}<SegmentationSection compare={compareToGrammar} {onStatus} />
		{/if}
	{/snippet}
</ValidationPage>

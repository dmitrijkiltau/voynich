<script>
	import { GRAMMAR_PREFIXES_DISPLAY as GRAMMAR_PREFIXES, GRAMMAR_SUFFIXES } from '$lib/components/sections/grammar/grammar.data.js';
	import { STEM_WORDS } from '$lib/components/sections/archive/model.js';
	import { morphologyBuilderContent } from './morphology-builder.content.js';
	import { getLocale } from '$lib/i18n/locale.svelte.js';
	import Popover from '$lib/components/Popover.svelte';
	import Section from '$lib/components/Section.svelte';

	// ── Slot state ─────────────────────────────────────────────────────────────
	let shell1   = $state('d-');
	let shell2   = $state('qo-');
	let verbPre  = $state('none');
	let modifier = $state('k-');
	let chPre    = $state('none');
	let root     = $state('chaiin');
	let suffix   = $state('-dy');

	// ── Props ─────────────────────────────────────────────────────────────────
	/**
	 * `bare` renders just the builder, without its own Section wrapper and heading —
	 * for hosts that already frame it (e.g. a panel on the lexicon entry page).
	 * @type {{ entry?: any, hidePresets?: boolean, bare?: boolean }}
	 */
	let { entry = null, hidePresets = false, bare = false } = $props();

	const C = $derived(morphologyBuilderContent(getLocale()));

	/**
	 * Parse a morph string like "d- + qo- + k- + chaiin + -dy" into builder slots.
	 * Any part ending with `-` that isn't a known prefix is treated as an
	 * unrecognized prefix and skipped, so the actual root gets captured.
	 * @param {string} morph
	 * @returns {{ shell1: string, shell2: string, verbPre: string, modifier: string, chPre: string, root: string, suffix: string } | null}
	 */
	function parseMorph(morph) {
		if (!morph) return null;
		const parts = morph.split(' + ').map(s => s.trim()).filter(Boolean);
		// Morph strings spell the compound op-/of- prefix as separate "o-" + "p-"
		// (or "o-" + "f-") parts — merge them back into the single builder slot value.
		for (let i = 0; i < parts.length - 1; i++) {
			if (parts[i] === 'o-' && (parts[i + 1] === 'p-' || parts[i + 1] === 'f-')) {
				parts.splice(i, 2, 'op-/of-');
				break;
			}
		}
		/** @type {{ shell1: string, shell2: string, verbPre: string, modifier: string, chPre: string, root: string, suffix: string }} */
		const result = { shell1: 'none', shell2: 'none', verbPre: 'none', modifier: 'none', chPre: 'none', root: '', suffix: 'none' };
		for (const part of parts) {
			if (part === 'd-') result.shell1 = part;
			else if (['qo-', 'o-', 'l-', 'p-', 'op-/of-'].includes(part)) result.shell2 = part;
			else if (['y-', 't-'].includes(part)) result.verbPre = part;
			else if (part === 'k-') result.modifier = part;
			else if (part === 'ch-') result.chPre = part;
			else if (part.startsWith('-')) result.suffix = part;
			else if (part.endsWith('-')) { /* unrecognized prefix — skip */ }
			else if (!result.root) result.root = part;
		}
		return result;
	}

	$effect(() => {
		const e = entry;
		if (!e) return;
		const m = e.morph;
		if (m) {
			const parsed = parseMorph(m);
			if (parsed && ROOT_OPTS.some(w => w.eva === parsed.root)) {
				shell1   = parsed.shell1;
				shell2   = parsed.shell2;
				verbPre  = parsed.verbPre;
				modifier = parsed.modifier;
				chPre    = parsed.chPre;
				root     = parsed.root;
				suffix   = parsed.suffix;
				return;
			}
		}
		if (ROOT_OPTS.some(w => w.eva === e.eva)) {
			shell1   = 'none';
			shell2   = 'none';
			verbPre  = 'none';
			modifier = 'none';
			chPre    = 'none';
			root     = e.eva;
			suffix   = 'none';
		}
	});

	// ── Options ────────────────────────────────────────────────────────────────
	const SUFFIX_OPTS = /** @type {{ val: string, label: string, desc: string }[]} */ ([
		{ val: 'none', label: '—', desc: '' },
		...GRAMMAR_SUFFIXES.map(s => ({ val: s.eva, label: s.eva, desc: s.fn })),
	]);
	const ROOT_OPTS = [...STEM_WORDS].sort((a, b) => a.eva.localeCompare(b.eva));

	const SHELL1_OPTS = /** @type {{ val: string, label: string, desc: string }[]} */ ([
		{ val: 'none', label: '—', desc: '' },
		...GRAMMAR_PREFIXES.filter(p => p.class === 'rel')
			.map(p => ({ val: p.eva, label: p.eva, desc: p.fn })),
	]);

	const SHELL2_OPTS = /** @type {{ val: string, label: string, desc: string }[]} */ ([
		{ val: 'none', label: '—', desc: '' },
		...GRAMMAR_PREFIXES.filter(p => ['qo-', 'o-', 'l-', 'p-', 'op-/of-'].includes(p.eva))
			.map(p => ({ val: p.eva, label: p.eva, desc: p.fn })),
	]);

	const VERB_PREFIX_OPTS = /** @type {{ val: string, label: string, desc: string }[]} */ ([
		{ val: 'none', label: '—', desc: '' },
		...GRAMMAR_PREFIXES.filter(p => p.class === 'verb')
			.map(p => ({ val: p.eva, label: p.eva, desc: p.fn })),
	]);

	// ── Flat preset examples ───────────────────────────────────────────────────
	/** @type {{ label: string, shell1: string, shell2: string, verbPre: string, modifier: string, chPre: string, root: string, suffix: string }[]} */
	const EXAMPLES = [
		{ label: 'aiin',         shell1: 'none', shell2: 'none', verbPre: 'none', modifier: 'none', chPre: 'none', root: 'aiin',   suffix: 'none' },
		{ label: 'ddam',         shell1: 'd-',   shell2: 'none', verbPre: 'none', modifier: 'none', chPre: 'none', root: 'dam',    suffix: 'none' },
		{ label: 'dsheoldy',     shell1: 'd-',   shell2: 'none', verbPre: 'none', modifier: 'none', chPre: 'none', root: 'sheol',  suffix: '-dy' },
		{ label: 'ykchaiin',     shell1: 'none', shell2: 'none', verbPre: 'y-',   modifier: 'k-',   chPre: 'none', root: 'chaiin', suffix: 'none' },
		{ label: 'yor',          shell1: 'none', shell2: 'none', verbPre: 'y-',   modifier: 'none', chPre: 'none', root: 'or',     suffix: 'none' },
		{ label: 'lsheol',       shell1: 'none', shell2: 'l-',   verbPre: 'none', modifier: 'none', chPre: 'none', root: 'sheol',  suffix: 'none' },
		{ label: 'dqokchaiindy', shell1: 'd-',   shell2: 'qo-',  verbPre: 'none', modifier: 'k-',   chPre: 'none', root: 'chaiin', suffix: '-dy' },
		{ label: 'kaiim',        shell1: 'none', shell2: 'none', verbPre: 'none', modifier: 'none', chPre: 'none', root: 'kaiim',  suffix: 'none' },
		{ label: 'chckhy',       shell1: 'none', shell2: 'none', verbPre: 'none', modifier: 'k-',   chPre: 'ch-',  root: 'chy',   suffix: 'none' },
	];

	/** @param {typeof EXAMPLES[number]} ex */
	function loadPreset(ex) {
		shell1   = ex.shell1;
		shell2   = ex.shell2;
		verbPre  = ex.verbPre;
		modifier = ex.modifier;
		chPre    = ex.chPre;
		root     = ex.root;
		suffix   = ex.suffix;
	}

	/**
	 * Resolves the EVA surface fragment for a prefix slot value, using the first
	 * documented surface form for compound labels like "op-/of-".
	 * @param {string} val
	 * @returns {string}
	 */
	function prefixEva(val) {
		if (val === 'none') return '';
		const entry = GRAMMAR_PREFIXES.find(p => p.eva === val);
		return entry ? entry.surfaceForms[0] : val.slice(0, -1);
	}

	// ── EVA assembly ───────────────────────────────────────────────────────────
	const assembled = $derived(
		(shell1   !== 'none' ? 'd'                    : '')
		+ (shell2   !== 'none' ? prefixEva(shell2)    : '')
		+ (verbPre  !== 'none' ? verbPre.slice(0, -1) : '')
		+ (modifier !== 'none' ? modifier.slice(0, -1): '')
		+ (chPre    !== 'none' ? chPre.slice(0, -1)   : '')
		+ root
		+ (suffix   !== 'none' ? suffix.slice(1)      : '')
	);

	// ── Hebrew / German maps ──────────────────────────────────────────────────
	const PREFIX_HEB = Object.fromEntries(GRAMMAR_PREFIXES.map(p => [p.eva, p.heb]));
	const SUFFIX_HEB = Object.fromEntries(GRAMMAR_SUFFIXES.map(s => [s.eva, s.heb]));
	const PREFIX_DE  = Object.fromEntries(GRAMMAR_PREFIXES.map(p => [p.eva, p.de]));
	const SUFFIX_DE  = Object.fromEntries(GRAMMAR_SUFFIXES.map(s => [s.eva, s.fn]));

	/** @type {Record<string,string>} */
	const HEB = {
		...PREFIX_HEB,
		...SUFFIX_HEB,
		'k-': 'כְּ',
		'ch-': 'חְ/כְּ',
	};

	/** @type {Record<string,string>} */
	const DE = {
		...PREFIX_DE,
		...SUFFIX_DE,
		'k-': 'wie',
		'ch-': 'wie',
	};

	const rootEntry = $derived(ROOT_OPTS.find(w => w.eva === root));

	const hebStr = $derived((() => {
		const parts = [];
		if (shell1   !== 'none') parts.push(HEB[shell1]);
		if (shell2   !== 'none') parts.push(HEB[shell2]);
		if (verbPre  !== 'none') parts.push(HEB[verbPre]);
		if (modifier !== 'none') parts.push(HEB[modifier]);
		if (chPre    !== 'none') parts.push(HEB[chPre]);
		if (rootEntry)           parts.push(rootEntry.heb);
		if (suffix   !== 'none') parts.push(HEB[suffix] ?? suffix);
		return parts.join('·');
	})());

	const deStr = $derived((() => {
		const parts = [];
		if (shell1   !== 'none') parts.push(DE[shell1]);
		if (shell2   !== 'none') parts.push(DE[shell2]);
		if (verbPre  !== 'none') parts.push(DE[verbPre]);
		if (modifier !== 'none') parts.push(DE[modifier]);
		if (chPre    !== 'none') parts.push(DE[chPre]);
		if (rootEntry)           parts.push(rootEntry.de.split('/')[0].trim());
		if (suffix   !== 'none') parts.push(DE[suffix] ?? '');
		return parts.filter(Boolean).join(' ');
	})());

	// ── Slot display labels ────────────────────────────────────────────────────
	const d1 = $derived(shell1   !== 'none' ? 'd'                  : '—');
	const d2 = $derived(shell2   !== 'none' ? prefixEva(shell2)    : '—');
	const dp = $derived(verbPre  !== 'none' ? verbPre.slice(0, -1) : '—');
	const dm = $derived(modifier !== 'none' ? modifier.slice(0,-1) : '—');
	const dc = $derived(chPre    !== 'none' ? chPre.slice(0, -1)   : '—');
	const ds = $derived(suffix   !== 'none' ? suffix.slice(1)      : '—');

</script>

{#snippet builder()}
	<div class="mb-wrap" class:mb-wrap--bare={bare}>

		<!-- ── Slot strip ── -->
		<div class="slot-strip" aria-hidden="true">
			<div class="slot slot--sch1" class:slot--empty={shell1 === 'none'}>
				<span class="slot-lbl">{C.slots.sch1}</span>
				<span class="slot-val">{d1}</span>
			</div>
			<div class="slot slot--sch2" class:slot--empty={shell2 === 'none'}>
				<span class="slot-lbl">{C.slots.sch2}</span>
				<span class="slot-val">{d2}</span>
			</div>
			<div class="slot slot--praf" class:slot--empty={verbPre === 'none'}>
				<span class="slot-lbl">{C.slots.praf}</span>
				<span class="slot-val">{dp}</span>
			</div>
			<div class="slot slot--mod" class:slot--empty={modifier === 'none'}>
				<span class="slot-lbl">{C.slots.mod}</span>
				<span class="slot-val">{dm}</span>
			</div>
			<div class="slot slot--ch" class:slot--empty={chPre === 'none'}>
				<span class="slot-lbl">{C.slots.chPre}</span>
				<span class="slot-val">{dc}</span>
			</div>
			<div class="slot slot--wurzel">
				<span class="slot-lbl">{C.slots.wurzel}</span>
				<span class="slot-val slot-val--root">{root || '—'}</span>
			</div>
			<div class="slot slot--suff" class:slot--empty={suffix === 'none'}>
				<span class="slot-lbl">{C.slots.suff}</span>
				<span class="slot-val">{ds}</span>
			</div>
		</div>

		<!-- ── Result display ── -->
		<div class="result-box">
			<div class="result-heb" lang="he" dir="rtl">{hebStr || '·'}</div>
			<div class="result-eva">{assembled || '—'}</div>
			<div class="result-de">{deStr || '—'}</div>
		</div>

		{#if !hidePresets}
		<div class="ctrl-group">
			<span class="ctrl-lbl lbl-xs">{C.controls.examples}</span>
			<div class="ctrl-buttons">
				{#each EXAMPLES as ex (ex.label)}
					<button class="ctrl-btn" onclick={() => loadPreset(ex)}>{ex.label}</button>
				{/each}
			</div>
		</div>
		{/if}

		<!-- ── Controls ── -->
		<div class="controls">

			<div class="ctrl-group">
				<span class="ctrl-lbl lbl-xs">{C.controls.shell1}</span>
				<div class="ctrl-buttons">
					{#each SHELL1_OPTS as opt (opt.val)}
						{#if opt.desc}
							<Popover id="mb-shell1-{opt.val}" hover={true} theme="dark">
								{#snippet trigger()}
									<button class="ctrl-btn" class:active={shell1 === opt.val} onclick={() => shell1 = opt.val}>{opt.label}</button>
								{/snippet}
								{opt.desc}
							</Popover>
						{:else}
							<button class="ctrl-btn" class:active={shell1 === opt.val} onclick={() => shell1 = opt.val}>{opt.label}</button>
						{/if}
					{/each}
				</div>
			</div>

			<div class="ctrl-group">
				<span class="ctrl-lbl lbl-xs">{C.controls.shell2}</span>
				<div class="ctrl-buttons">
					{#each SHELL2_OPTS as opt (opt.val)}
						{#if opt.desc}
							<Popover id="mb-shell2-{opt.val}" hover={true} theme="dark">
								{#snippet trigger()}
									<button class="ctrl-btn" class:active={shell2 === opt.val} onclick={() => shell2 = opt.val}>{opt.label}</button>
								{/snippet}
								{opt.desc}
							</Popover>
						{:else}
							<button class="ctrl-btn" class:active={shell2 === opt.val} onclick={() => shell2 = opt.val}>{opt.label}</button>
						{/if}
					{/each}
				</div>
			</div>

			<div class="ctrl-group">
				<span class="ctrl-lbl lbl-xs">{C.controls.verbPrefix}</span>
				<div class="ctrl-buttons">
					{#each VERB_PREFIX_OPTS as opt (opt.val)}
						{#if opt.desc}
							<Popover id="mb-vp-{opt.val}" hover={true} theme="dark">
								{#snippet trigger()}
									<button class="ctrl-btn" class:active={verbPre === opt.val} onclick={() => verbPre = opt.val}>{opt.label}</button>
								{/snippet}
								{opt.desc}
							</Popover>
						{:else}
							<button class="ctrl-btn" class:active={verbPre === opt.val} onclick={() => verbPre = opt.val}>{opt.label}</button>
						{/if}
					{/each}
				</div>
			</div>

			<div class="ctrl-group">
				<span class="ctrl-lbl lbl-xs">{C.controls.modifier}</span>
				<div class="ctrl-buttons">
					<button class="ctrl-btn" class:active={modifier === 'none'} onclick={() => modifier = 'none'}>{C.controls.none}</button>
					<button class="ctrl-btn" class:active={modifier === 'k-'}   onclick={() => modifier = 'k-'}>k-</button>
				</div>
			</div>

			<div class="ctrl-group">
				<span class="ctrl-lbl lbl-xs">{C.controls.chPre}</span>
				<div class="ctrl-buttons">
					<button class="ctrl-btn" class:active={chPre === 'none'} onclick={() => chPre = 'none'}>{C.controls.none}</button>
					<button class="ctrl-btn" class:active={chPre === 'ch-'}  onclick={() => chPre = 'ch-'}>ch-</button>
				</div>
			</div>

			{#if !hidePresets}
			<div class="ctrl-group ctrl-group--wide">
				<span class="ctrl-lbl lbl-xs">{C.controls.root}</span>
				<div class="ctrl-buttons ctrl-buttons--scroll">
					{#each ROOT_OPTS as w (w.eva)}
						<Popover id="mb-root-{w.eva}" hover={true} theme="dark">
							{#snippet trigger()}
								<button class="ctrl-btn" class:active={root === w.eva} onclick={() => root = w.eva}>{w.eva}</button>
							{/snippet}
							{w.de.split('/')[0].trim()}
						</Popover>
					{/each}
				</div>
			</div>
			{/if}

			<div class="ctrl-group">
				<span class="ctrl-lbl lbl-xs">{C.controls.suffix}</span>
				<div class="ctrl-buttons">
					{#each SUFFIX_OPTS as opt (opt.val)}
						{#if opt.desc}
							<Popover id="mb-suffix-{opt.val}" hover={true} theme="dark">
								{#snippet trigger()}
									<button class="ctrl-btn" class:active={suffix === opt.val} onclick={() => suffix = opt.val}>{opt.label}</button>
								{/snippet}
								{opt.desc}
							</Popover>
						{:else}
							<button class="ctrl-btn" class:active={suffix === opt.val} onclick={() => suffix = opt.val}>{opt.label}</button>
						{/if}
					{/each}
				</div>
			</div>

		</div>

		<p class="mb-note lbl-xs">{C.note}</p>
	</div>
{/snippet}

{#if bare}
	{@render builder()}
{:else}
	<Section id="morphology" title={C.title} description={C.intro} wide>
		{@render builder()}
	</Section>
{/if}

<style>
  /* ── Dark lab panel ────────────────────────────────── */
  .mb-wrap {
    margin-top: 1.5rem;
    border: 1px solid var(--dark-border);
    background: var(--dark-bg);
    color: var(--dark-text);
    border-radius: var(--radius-lg);
    padding: 1.25rem 1.5rem 1rem;
    container-type: inline-size;
    display: flex;
    flex-direction: column;
    gap: .6rem;

    &.mb-wrap--bare {
      margin-top: 0;
      border: none;
      border-radius: 0;
      background: transparent;
      padding: 0;
    }
  }

  /* ── Slot strip ────────────────────────────────────── */
  .slot-strip {
    display: flex;
    flex-wrap: wrap;
    gap: .5rem;
    justify-content: center;
  }

  .slot {
    --slot-accent: var(--gold);
    display: flex;
    flex-direction: column;
    align-items: center;
    min-width: 4.2rem;
    padding: .35rem .65rem .4rem;
    border: 2px solid var(--slot-accent);
    border-radius: var(--radius-md);
    background: color-mix(in srgb, var(--slot-accent) 8%, var(--dark-surface));
    color: var(--slot-accent);
    transition: opacity var(--t-norm);

    &.slot--empty {
      opacity: .3;
      border-style: dashed;
      background: transparent;
    }

    & .slot-lbl {
      font-family: var(--font-smallcaps);
      font-size: var(--text-xs);
      letter-spacing: .12em;
      text-transform: uppercase;
      line-height: 1;
      margin-bottom: .25rem;
      opacity: .85;
    }

    & .slot-val {
      font-family: var(--font-mono);
      font-size: var(--text-base);
      font-weight: 700;
      line-height: 1.2;
    }

    & .slot-val--root { font-size: var(--text-base); }

    &.slot--sch1  { --slot-accent: color-mix(in srgb, var(--blue)  72%, var(--dark-text)); }
    &.slot--sch2  { --slot-accent: color-mix(in srgb, var(--green) 65%, var(--dark-text)); }
    &.slot--praf  { --slot-accent: color-mix(in srgb, var(--gold)  75%, var(--dark-text)); }
    &.slot--mod   { --slot-accent: color-mix(in srgb, color-mix(in srgb, var(--green) 65%, var(--dark-text)) 55%, color-mix(in srgb, var(--gold) 75%, var(--dark-text)) 45%); }
    &.slot--ch    { --slot-accent: color-mix(in srgb, color-mix(in srgb, var(--green) 65%, var(--dark-text)) 40%, color-mix(in srgb, var(--gold) 75%, var(--dark-text)) 60%); }
    &.slot--wurzel{ --slot-accent: color-mix(in srgb, color-mix(in srgb, var(--blue)  72%, var(--dark-text)) 30%, color-mix(in srgb, var(--green) 65%, var(--dark-text)) 70%); }
    &.slot--suff  { --slot-accent: color-mix(in srgb, color-mix(in srgb, var(--red)   62%, var(--dark-text)) 45%, color-mix(in srgb, var(--gold) 75%, var(--dark-text)) 55%); }
  }

  /* ── Result display ────────────────────────────────── */
  .result-box {
    background: var(--dark-surface);
    border: 1px solid var(--dark-border);
    border-radius: var(--radius-md);
    padding: .85rem 1.5rem .8rem;
    text-align: center;
  }

  .result-heb {
    font-family: var(--font-hebrew);
    font-size: 2rem;
    color: color-mix(in srgb, var(--gold) 45%, var(--dark-text));
    direction: rtl;
    line-height: 1.9;
    letter-spacing: .04em;
    word-break: break-word;
  }

  .result-eva {
    font-family: var(--font-mono);
    font-size: var(--text-sm);
    color: var(--dark-text-dim);
    letter-spacing: .05em;
    margin-top: -.1rem;
  }

  .result-de {
    font-family: var(--font-serif);
    font-style: italic;
    font-size: var(--text-base);
    color: var(--dark-text-mid);
    margin-top: .3rem;
    line-height: 1.5;
  }

  /* ── Controls grid ─────────────────────────────────── */
  .controls {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: .7rem 1.2rem;
    padding-top: .75rem;

    @container (max-width: 480px) {
      grid-template-columns: 1fr;
    }
  }

  .ctrl-group {
    display: flex;
    flex-direction: column;
    gap: .35rem;
  }

  .ctrl-group--wide {
    grid-column: 1 / -1;
  }

  .ctrl-lbl { color: var(--dark-text-mid); }

  .ctrl-buttons {
    display: flex;
    flex-wrap: wrap;
    gap: .25rem;
  }

  .ctrl-buttons--scroll {
    max-height: 10rem;
    overflow-y: auto;
    border: 1px solid var(--dark-border);
    padding: .25rem;
    background: color-mix(in srgb, var(--dark-text) 3%, var(--dark-bg));
  }

  .ctrl-btn {
    font-family: var(--font-mono);
    font-size: var(--text-mono);
    color: var(--dark-text-dim);
    background: var(--dark-surface);
    border: 1px solid var(--dark-border);
    padding: .2rem .45rem .15rem;
    cursor: pointer;
    transition: background var(--t-fast), border-color var(--t-fast), color var(--t-fast);
    line-height: 1.3;

    &:hover {
      background: color-mix(in srgb, var(--dark-text) 8%, transparent);
      border-color: color-mix(in srgb, var(--dark-text) 28%, transparent);
      color: var(--dark-text);
    }

    &:focus-visible {
      outline: 2px solid color-mix(in srgb, var(--gold) 65%, var(--dark-text));
      outline-offset: 1px;
    }

    &.active {
      background: color-mix(in srgb, var(--gold) 18%, var(--dark-surface));
      border-color: color-mix(in srgb, var(--gold) 60%, transparent);
      color: color-mix(in srgb, var(--gold) 75%, var(--dark-text));
      font-weight: 600;
    }
  }

  /* ── Footnote ──────────────────────────────────────── */
  .mb-note {
    color: var(--dark-text-mid);
    opacity: .7;
  }

  /* ── Print ─────────────────────────────────────────── */
  @media print {
    .mb-wrap { display: none; }
  }
</style>

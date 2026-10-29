# AGENTS.md

## Project Overview

Voynich Manuscript research application. The project compares competing models of how the text came about (verbose ciphers with different plaintext languages, a Hebrew reading model, meaningless generators) with the same statistics and against control texts. It is not committed to any single hypothesis: the lexicon, grammar, translator and character mapping document the Hebrew reading model, which is one candidate among several and has not passed the control tests so far.

Built with:

* SvelteKit 2
* Svelte 5 (Runes Mode)
* JavaScript only (JSDoc)
* Vite 8
* Adapter: `@sveltejs/adapter-node`

Repository layout:

```text
  /
  ├── @AGENTS.md
  ├── @CLAUDE.md
  ├── @voynich-entzifferungssystem-*.md # DO NOT EDIT MANUALLY
  ├── @scripts/
  └── @voynich-svelte/
```

Application root:

```text
  @voynich-svelte/
```

All code changes must happen inside:

```text
  voynich-svelte/src/
```

---

# Core Rules

## MUST

- Always write code and comments in english.
- Never run the development server.

### Styling

Always use modern, widely available CSS 2026 baseline features, especially CSS nesting.

Always use design tokens from:

```text
  @voynich-svelte/src/_tokens.css
```

Never hardcode:

* colors
* font sizes
* spacing values
* border radius values
* shadows

Use existing token variables.

---

### Svelte

Project uses:

```js
  $state()
  $derived()
  $effect()
  $props()
```

Do not introduce legacy Svelte patterns unless already present nearby.

---

### JavaScript

Use:

```js
/**
 * @typedef ...
 */
```

for types.

Do not create:

```text
*.ts
*.tsx
```

files.

---

### Reuse Existing Components

Before creating a new component:

1. Search existing components.
2. Extend existing component if reasonable.
3. Create new component only if reuse would reduce clarity.

Priority:

```text
Reuse
→ Refactor
→ Extend
→ Create New
```

---

### Keep Data Centralized

Content belongs in data files.

Avoid embedding large datasets directly inside components.

Examples:

```text
  @voynich-svelte/src/lib/components/sections/lexicon/lexicon.data.js
  @voynich-svelte/src/lib/components/sections/grammar/grammar-rules.data.js
  @voynich-svelte/src/lib/components/sections/validierung/backtest.data.js
  @voynich-svelte/src/lib/components/sections/home/references.data.js
```

---

## SHOULD

### Minimize DOM Nesting

Do not wrap:

```text
  *Section.svelte
```

components in extra containers unless required for layout.

Preferred:

```svelte
  <StatsBarSection />
  <ReferencesSection />
```

Avoid:

```svelte
  <section>
    <div>
      <StatsBarSection />
    </div>
  </section>
```

---

### Preserve Existing Patterns

When modifying a feature:

1. Inspect neighboring files.
2. Follow existing naming.
3. Follow existing layout.
4. Follow existing state management.

Consistency is more important than personal preference.

---

### Keep Changes Small

Prefer:

```text
targeted modification
```

over:

```text
large rewrite
```

unless explicitly requested.

---

# Architecture

## Routes

All routes use SvelteKit conventions:

```text
  +page.svelte
  +page.server.js
  +server.js
```

Dynamic routes:

```text
  folio/[slug]
  lexikon/[lexem]
```

---

## Content Sources

Primary data sources:

```text
  src/lib/folios/
  src/lib/components/sections/
  src/lib/index.js
```

The UI should consume existing data structures whenever possible.

---

## Markdown Export

Generated through:

```text
  @voynich-svelte/src/lib/markdown-export.js
```

Markdown rendering:

```text
  @voynich-svelte/src/lib/render-markdown.js
```

Do not duplicate Markdown generation logic elsewhere.

---

```text
  @voynich-svelte/src/lib/render-markdown.js
```

Do not duplicate Markdown generation logic elsewhere.

---

# Update Workflows

## Homepage Intro Updates

Homepage sections (rendered in order by `src/routes/+page.svelte`), each with its own content file — keep their roles separate when editing:

```text
  @voynich-svelte/src/lib/components/sections/home/hero.content.js                → HERO_CONTENT
  @voynich-svelte/src/lib/components/sections/home/stats-bar.content.js           → STATS_BAR_CONTENT
  @voynich-svelte/src/lib/components/sections/home/manuscript-overview.content.js → MANUSCRIPT_OVERVIEW_CONTENT
  @voynich-svelte/src/lib/components/sections/home/history.content.js             → HISTORY_CONTENT
  @voynich-svelte/src/lib/components/sections/home/assumptions.content.js         → ASSUMPTIONS_CONTENT
  @voynich-svelte/src/lib/components/sections/home/references.content.js         → chrome; data in references.data.js → REFS
  @voynich-svelte/src/lib/components/sections/home/translator.content.js         → chrome; examples in translator.data.js → EXAMPLES
  @voynich-svelte/src/lib/components/sections/home/methodical-care.content.js     → METHODICAL_CARE_CONTENT
  @voynich-svelte/src/lib/components/sections/home/explore-more.content.js        → EXPLORE_MORE_CONTENT
```

* `hero.content.js` — the project framing (competing models tested against controls) + CTAs.
* `stats-bar.content.js` — research-state KPIs (models compared, controlled tests, the unexplained hapax share, lexicon entries of the Hebrew reading model), each linked to its section.
* `manuscript-overview.content.js` — codicological background facts about the manuscript itself, not the decipherment.
* `history.content.js` — the manuscript's provenance/history timeline.
* `assumptions.content.js` — the methodological principles every model is tested by (competing models, controls first, pre-registration, image analysis independent of the text).
* `references.content.js` / `references.data.js` — the bibliography.
* `translator.content.js` / `translator.data.js` — the interactive EVA→Hebrew translator tool and its quick-fill examples.
* `methodical-care.content.js` — epistemic-honesty framing (no model proven; the Hebrew readings have not passed the control tests) + link to open problems.
* `explore-more.content.js` — closing link tiles into the rest of the site.

`summary.content.js` (`SUMMARY_CONTENT`) is **not** rendered on the homepage — it supplies the intro/stats text for the Markdown export (`markdown-export.js`) and the `/decipherment-system` document only.

Do not let these sections duplicate the same numbers or arguments — pick whichever file matches the new content's role.

---

## Folio Updates

### Step 1

Check:

```text
  @voynich-svelte/src/lib/folios/
```

for existing folio.

### Step 2

If existing:

```text
  update fXXX[r|v].json
```

If missing:

```text
  create fXXX[r|v].json
```

### Step 3

If it's a new page, register it in:

```text
  @voynich-svelte/src/lib/components/sections/folios/folio.data.js
```

Add the folio ID to its quire's `pages` array in `FOLIO_PAGES` (or to `LACUNA` if the page is physically missing from the manuscript — no JSON file in that case). Status (transcribed/analyzed/translated) is derived automatically at runtime from the folio JSON's content — see `folio-register.data.js` — it is never set manually.

---

## Translator Updates

File:

```text
  @voynich-svelte/src/lib/components/sections/home/TranslatorSection.svelte
```

Update:

```js
  EXAMPLES
```

Additionally verify:

* lexicon integration
* grammar integration

---

## Lexicon Updates

File:

```text
  @voynich-svelte/src/lib/components/sections/lexicon/lexicon.data.js
```

Update:

```js
  LEXICON
```

and if needed:

```js
  LEXICON_ALIASES
```

---

## Grammar Updates

File:

```text
  @voynich-svelte/src/lib/components/sections/grammar/grammar-rules.data.js
```

Update:

```js
  RULES
```

---

## Backtest Updates

File:

```text
  @voynich-svelte/src/lib/components/sections/validierung/backtest.data.js
```

Update:

```js
  TESTED
  STATS
```

Do not modify frozen Type-I tests.

---

## References Updates

File:

```text
  @voynich-svelte/src/lib/components/sections/home/references.data.js
```

Update:

```js
  REFS
```

---

## Model Comparison Updates

Files:

```text
  @voynich-svelte/src/lib/components/sections/validierung/model-comparison.data.js
  @voynich-svelte/src/lib/components/sections/validierung/model-comparison.content.js
```

Update:

```js
  MODELS
  READING_TESTS
  TEST_REGISTER
```

Every new model is measured with the same six statistics as the manuscript (H1, H2, positional binding, Zipf α, hapax share, mean word length). Every new reading is compared against the control texts (Markov-2, Naibbe ciphertext). Add labels and test prose to the content file in both locales.

---

## Open Problems Updates

File:

```text
  @voynich-svelte/src/lib/components/sections/validierung/open-problems.data.js
```

Update:

```js
  OPEN_PROBLEMS
```

---

# Versioning

The single source of truth for the version is `@voynich-svelte/package.json`. It is imported into `src/lib/index.js` via:

```js
import { version } from '../../package.json';
```

When updating the version, update `@voynich-svelte/package.json` and the changelog in `@voynich-svelte/src/lib/index.js`.

`@voynich-svelte/package.json`:

```json
  "version"
```

`@voynich-svelte/src/lib/index.js`:

```js
  STATS.changelog
```

Requirements:

* include only changes since last release
* one change per line
* summarize user-visible changes

---

# Validation Checklist

Before finishing work:

## Run

```bash
npm run check
```

If available:

```bash
npm run lint
```

Do not run any test server or browser tests. I do the manual testing myself.

---

## Verify

* no hardcoded design values
* no TypeScript files introduced
* no duplicate components created unnecessarily
* routes still follow SvelteKit conventions
* imports remain relative to existing architecture
* data remains in data files
* runes mode patterns preserved

---

# Anti-Patterns

Avoid:

```text
  Creating parallel data structures
  Duplicating markdown generation
  Hardcoding styles
  Introducing TypeScript
  Large refactors without request
  Creating wrappers around Section components
  Copy-pasting existing components with minor edits
```

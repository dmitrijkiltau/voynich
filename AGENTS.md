# AGENTS.md

## Project Overview

Voynich Manuscript research application built with:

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
  <ThreePillarsSection />
  <ReferencesSection />
```

Avoid:

```svelte
  <section>
    <div>
      <ThreePillarsSection />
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

Three distinct, non-redundant homepage sections — keep their roles separate when editing:

```text
  @voynich-svelte/src/lib/components/sections/home/hero.content.js            → HERO_CONTENT
  @voynich-svelte/src/lib/components/sections/home/summary.content.js        → SUMMARY_CONTENT
  @voynich-svelte/src/lib/components/sections/home/three-pillars.content.js  → THREE_PILLARS_CONTENT
```

* `hero.content.js` — the headline hypothesis + flagship KPIs (lexicon, rules, backtest, false positives).
* `summary.content.js` — a short intro plus the *other* key numbers (folios analyzed, CUT coverage, edge-check candidates, open problems), each linked to its section.
* `three-pillars.content.js` — the reason this project exists: three methodological differentiators, each linked to its route.

Do not let these three duplicate the same numbers or arguments — pick whichever file matches the new content's role.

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

Update:

```text
  @voynich-svelte/src/lib/components/sections/folios/folio.data.js
```

Modify:

```js
  FOLIO_DATA
```

with correct status.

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

There is no `chromium-cli`, but you can use `playwright` to test or test manually.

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

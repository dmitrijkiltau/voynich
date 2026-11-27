# Voynich Manuscript Research Framework

SvelteKit 2 (with Svelte 5 in runes mode). The project forces Svelte 5 runes for all code outside node_modules via svelte.config.js:

```js
  compilerOptions: {
    runes: ({ filename }) => (filename.split(/[/\\]/).includes('node_modules') ? undefined : true)
  }
```

All source code lives under `voynich-svelte/`.

## Tech stack

- [SvelteKit](https://kit.svelte.dev/) with Svelte 5
- Vite 8
- JSDoc for types (no TypeScript compilation)
- Language: JavaScript (JSDoc types, no TSX/TS files)
- Adapter: @sveltejs/adapter-node (Node.js production server)

## Developing

Install dependencies and start the dev server:

```sh
npm install
npm run dev

# open in browser automatically
npm run dev -- --open
```

## Building

```sh
npm run build
npm run preview
```

## Docker (production)

```sh
docker build -t voynich-app .
docker run -p 3000:3000 voynich-app
```

## Type checking

```sh
npm run check
# or watch mode
npm run check:watch
```

## Base Path / Special Config

- No base path is configured. The site is served from root /.
- The adapter is @sveltejs/adapter-node, which produces a standalone Node.js server in /build.
- Docker support: A Dockerfile builds the app in a Node 26 Alpine container, serves on port 80.
- The app shell (`src/app.html`) uses `<html lang="de">` and prefetches data on hover (`data-sveltekit-preload-data="hover"`).
- Vite dev server binds to 0.0.0.0:5173; preview server binds to 0.0.0.0:4173.

## Route Structure (src/routes/)

```bash
  src/routes/
  ├── +error.svelte          # Custom 404 error page
  ├── +layout.svelte         # Root layout (header, command palette, context panel, float bar)
  ├── +page.svelte           # Home page (hero, summary, three pillars, translator, references)
  ├── api/                    # JSON API endpoints (see "API Routes" below and /api.md)
  ├── api.md/
  │   └── +server.js          # GET endpoint: self-documenting JSON-API reference as Markdown
  ├── folio/
  │   ├── [slug]/
  │   │   ├── +page.server.js   # SSR load: fetches folio data, handles 301 redirects for canonical slugs
  │   │   └── +page.svelte      # Individual folio detail page
  │   └── [slug].md/
  │       └── +server.js        # GET endpoint: returns folio as Markdown text/plain
  ├── folios/
  │   └── +page.svelte          # Folio Register page (list/grid of all folios + Language A section)
  ├── grammatik/
  │   └── +page.svelte          # Grammar page (grammar rules + grammar system overview)
  ├── lexikon/
  │   ├── +page.svelte          # Lexicon main page (searchable lexicon table)
  │   └── [lexem]/
  │       ├── +page.server.js   # SSR load: finds lexeme by EVA param, 404 if not found
  │       └── +page.svelte      # Individual lexicon entry detail page
  ├── methodik/
  │   └── +page.svelte          # Methodology page (mapping, word classes, margin stars)
  ├── validierung/
  │   └── +page.svelte          # Validation page (backtest, CUT-test, edge-check, gibberish-test, open problems)
  ├── validierung.md/
  │   └── +server.js            # GET endpoint: validation sections as text/plain Markdown
  ├── voynich-entzifferungssystem/
  │   ├── +page.server.js       # SSR load: renders the system document from its Markdown
  │   └── +page.svelte          # Renders the system document
  ├── voynich-entzifferungssystem.md/
  │   └── +server.js            # GET endpoint: returns the system document as text/plain Markdown
  ├── llms.txt/
  │   └── +server.js            # GET endpoint: site overview + stats as text/plain, for LLM crawlers
  ├── sitemap.xml/
  │   └── +server.js            # GET endpoint: main sitemap XML
  ├── folio-sitemap.xml/
  │   └── +server.js            # GET endpoint: folio-specific sitemap XML (auto-generated from JSON files)
  └── lexikon-sitemap.xml/
      └── +server.js            # GET endpoint: lexicon sitemap XML
```

### Routing conventions observed:

- SvelteKit file-based routing with +page.svelte for pages, +page.server.js for server-side load functions, and +server.js for API/endpoint routes.
- Dynamic params: [slug] for folio pages, [lexem] for lexicon entries.
- Dot-segmented routes: [slug].md creates paths like /folio/f001r.md.
- XML endpoints: Directory names ending in .xml (sitemap.xml, folio-sitemap.xml, lexikon-sitemap.xml).

## API Routes / Endpoints

Text/XML endpoints:
```bash
  Route	                Method	Content-Type	              Description
  /voynich-entzifferungssystem.md   GET	    text/plain; charset=utf-8	  System document as Markdown
  /validierung.md       GET	    text/plain; charset=utf-8	  Validation sections as Markdown
  /archive/system.md    GET	    text/plain; charset=utf-8	  System document of the archived model (German: /de/archiv/system.md)
  /archive/validation.md GET   text/plain; charset=utf-8	  Validations of the archived model (German: /de/archiv/validierung.md)
  /folio/[slug].md	    GET	    text/plain; charset=utf-8	  Single folio as Markdown
  /llms.txt             GET	    text/plain; charset=utf-8	  Site overview + stats for LLM crawlers
  /api.md               GET	    text/plain; charset=utf-8	  Self-documenting JSON-API reference
  /sitemap.xml	        GET	    application/xml	            Main sitemap (11 static pages)
  /folio-sitemap.xml	  GET	    application/xml	            Auto-generated sitemap for all folio JSON files
  /lexikon-sitemap.xml	GET	    application/xml	            Auto-generated sitemap for all lexicon entries
```

There is also a JSON REST API under `/api/*`. Model-independent categories: core tests (entropy, Zipf, hapax, word length, slot grammar, segmentation) and folios. Archived categories (Hebrew reading model, listed last): lexicon, grammar, services (translate, backtest) and the reading-model tests (CUT, gibberish). All `/api/*` responses are `application/json; charset=utf-8` with `Access-Control-Allow-Origin: *`; seeded endpoints cache by `(seed, params)`. See `/api.md` and `/api` for the reference, sourced from `src/lib/components/sections/api/api.data.js`.

Page routes otherwise get their data from server-side load() functions (+page.server.js) that import from `$lib/` data modules.

### Styling system:

- CSS custom properties from `src/_tokens.css` (referenced in AGENTS.md as the single source of truth)
- `src/_fonts.css` and `src/_utilities.css`
- Global styles in `src/app.css`

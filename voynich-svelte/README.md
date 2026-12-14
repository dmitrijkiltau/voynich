# Voynich Manuscript Research Framework

SvelteKit 3 with Svelte 5 (runes mode, forced in `vite.config.js` for all code outside `node_modules`), Vite 8, JavaScript with JSDoc types, `@sveltejs/adapter-node`. Node `^22.22.2 || >=24.15.0` (`engine-strict`; the Dockerfile uses 26). Conventions and update workflows: `../AGENTS.md`.

## Develop

```sh
npm install
npm run dev        # port 5173, add `-- --open` to open the browser
npm run check      # types; check:watch to keep running
npm run lint
```

## Build and run

```sh
npm run build      # standalone Node server in build/
npm run preview    # port 4173

docker build -t voynich-app .
docker run -p 3000:80 voynich-app
```

The site is served from `/` (no base path). The API reference is on `/api` and `/api.md`.

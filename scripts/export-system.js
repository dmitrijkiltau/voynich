#!/usr/bin/env node
/**
 * Exports the system document (model-independent findings) to the repository root as
 * voynich-entzifferungssystem-<version>.md: the same Markdown the site serves
 * at /de/voynich-entzifferungssystem.md (generateMarkdown('de') in
 * markdown-export.js), so audits always compare against the current release.
 *
 * markdown-export.js relies on Vite features ($lib alias, import.meta.glob over
 * the folio JSONs, .svelte.js runes), so it is loaded through Vite's module
 * loader in-process: no HTTP server is started and no port is opened.
 *
 * With --write the file is written and exports of other versions in the root
 * are removed (they stay in the git history).
 *
 * Usage:
 *   node scripts/export-system.js          # dry-run
 *   node scripts/export-system.js --write  # write the export
 */

import { readFileSync, writeFileSync, readdirSync, unlinkSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __dir = dirname(fileURLToPath(import.meta.url));
const ROOT  = resolve(__dir, '..');
const APP   = resolve(ROOT, 'voynich-svelte');
const DRY   = !process.argv.includes('--write');

const PREFIX  = 'voynich-entzifferungssystem-';
const version = JSON.parse(readFileSync(resolve(APP, 'package.json'), 'utf8')).version;
const target  = `${PREFIX}${version}.md`;

// SvelteKit resolves svelte.config.js and src/ from the working directory.
process.chdir(APP);
const { createServer } = await import(pathToFileURL(resolve(APP, 'node_modules/vite/dist/node/index.js')).href);
const vite = await createServer({
  root: APP,
  configFile: resolve(APP, 'vite.config.js'),
  logLevel: 'error',
  appType: 'custom',
  server: { middlewareMode: true, hmr: false, watch: null },
});

let md;
try {
  const { generateMarkdown } = await vite.ssrLoadModule('/src/lib/markdown-export.js');
  md = generateMarkdown('de');
} finally {
  await vite.close();
}

if (!md.includes(`Version ${version}`)) {
  console.error(`Export does not mention version ${version}; aborting.`);
  process.exit(1);
}

const stale = readdirSync(ROOT).filter(f => f.startsWith(PREFIX) && f.endsWith('.md') && f !== target);
const lines = md.split('\n').length;

console.log(`${DRY ? '[dry-run] ' : ''}${target}: ${lines} lines, ${(Buffer.byteLength(md) / 1024).toFixed(0)} KB`);
for (const f of stale) console.log(`${DRY ? '[dry-run] ' : ''}remove ${f}`);

if (DRY) {
  console.log('Run with --write to apply.');
} else {
  writeFileSync(resolve(ROOT, target), md);
  for (const f of stale) unlinkSync(resolve(ROOT, f));
  console.log('Done.');
}

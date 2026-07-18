#!/usr/bin/env node
/**
 * Sorts every array in components/sections/lexicon/lexicon.data.js that contains `eva` entries
 * alphabetically by the `eva` field value.
 *
 * Arrays without `eva` entries (e.g. LEXICON spreads, LEXICON_ALIASES)
 * are left untouched.
 *
 * Additionally strips rule IDs listed in AUTO_DERIVED_RULES (lexicon.meta.js)
 * from `rulesApplied` arrays — those rules are appended automatically at build
 * time and must not be cited manually.
 *
 * Usage:
 *   node scripts/sort-lexicon.js              # dry-run (shows what would change)
 *   node scripts/sort-lexicon.js --write      # overwrite file
 */

import { readFileSync, writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dir  = dirname(fileURLToPath(import.meta.url));
const TARGET = resolve(__dir, '../voynich-svelte/src/lib/components/sections/lexicon/lexicon.data.js');
const META   = resolve(__dir, '../voynich-svelte/src/lib/components/sections/lexicon/lexicon.meta.js');
const DRY    = !process.argv.includes('--write');

// lexicon.meta.js imports Vite-only modules ($lib, import.meta.glob), so read
// AUTO_DERIVED_RULES textually instead of importing it.
function loadAutoDerivedRules() {
  const metaSrc = readFileSync(META, 'utf-8');
  const m = metaSrc.match(/export const AUTO_DERIVED_RULES\s*=\s*\[([^\]]*)\]/);
  if (!m) {
    console.error('Could not find AUTO_DERIVED_RULES in lexicon.meta.js');
    process.exit(1);
  }
  return new Set([...m[1].matchAll(/['"]([^'"]+)['"]/g)].map(x => x[1]));
}

const AUTO_DERIVED = loadAutoDerivedRules();

function extractEva(line) {
  const m = line.match(/eva:\s*"([^"]+)"/);
  return m ? m[1] : '';
}

/**
 * Removes auto-derived rule IDs from a line's `rulesApplied: [...]` array.
 * Returns the (possibly unchanged) line and the removed rule IDs.
 */
function stripAutoDerivedRules(line) {
  /** @type {string[]} */
  const removed = [];
  const stripped = line.replace(/(rulesApplied:\s*)\[([^\]]*)\]/, (full, prefix, inner) => {
    const rules = [...inner.matchAll(/"([^"]+)"/g)].map(x => x[1]);
    const kept  = rules.filter(r => {
      if (AUTO_DERIVED.has(r)) { removed.push(r); return false; }
      return true;
    });
    if (!removed.length) return full;
    return `${prefix}[${kept.map(r => `"${r}"`).join(', ')}]`;
  });
  return { line: stripped, removed };
}

const src   = readFileSync(TARGET, 'utf-8');
const lines = src.split('\n');

const output        = [];
let inArray         = false;
let arrayName       = '';
let arrayEntries    = [];
let hasEva          = false;
let totalArrays     = 0;
let reorderedArrays = 0;
let strippedEntries = 0;
let strippedRules   = 0;

for (const rawLine of lines) {
  const { line, removed } = stripAutoDerivedRules(rawLine);
  if (removed.length) {
    strippedEntries++;
    strippedRules += removed.length;
    if (DRY) {
      const eva = extractEva(line);
      console.log(`  ${eva || '?'}: would remove auto-derived ${removed.join(', ')}`);
    }
  }
  if (!inArray) {
    output.push(line);
    // Detect array opening: line ends with " [" (after stripping trailing spaces)
    if (line.trimEnd().endsWith('[')) {
      const nameMatch = line.match(/export const (\w+)/);
      inArray      = true;
      arrayName    = nameMatch ? nameMatch[1] : '?';
      arrayEntries = [];
      hasEva       = false;
    }
  } else {
    if (line.trim() === '];') {
      totalArrays++;
      if (hasEva && arrayEntries.length > 1) {
        const sorted  = [...arrayEntries].sort((a, b) =>
          extractEva(a).localeCompare(extractEva(b))
        );
        const changed = sorted.some((l, i) => l !== arrayEntries[i]);
        if (changed) {
          reorderedArrays++;
          if (DRY) {
            console.log(`  ${arrayName}: reordered (${arrayEntries.length} entries)`);
          }
          output.push(...sorted);
        } else {
          output.push(...arrayEntries);
        }
      } else {
        output.push(...arrayEntries);
      }
      output.push(line);
      inArray      = false;
      arrayName    = '';
      arrayEntries = [];
      hasEva       = false;
    } else {
      if (line.includes('eva:')) hasEva = true;
      arrayEntries.push(line);
    }
  }
}

if (DRY) {
  console.log(`=== DRY RUN — pass --write to apply ===`);
  console.log(`Arrays scanned:    ${totalArrays}`);
  console.log(`Would reorder:     ${reorderedArrays}`);
  console.log(`Would strip:       ${strippedRules} auto-derived rule citation(s) from ${strippedEntries} entr(y/ies)`);
} else {
  writeFileSync(TARGET, output.join('\n'), 'utf-8');
  console.log(`Wrote ${TARGET}`);
  console.log(`Arrays scanned: ${totalArrays}, reordered: ${reorderedArrays}, stripped: ${strippedRules} auto-derived rule citation(s) from ${strippedEntries} entr(y/ies)`);
}

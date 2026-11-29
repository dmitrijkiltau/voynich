#!/usr/bin/env node
/**
 * Imports audit analysis output (AUDIT_ARCHIVE.md format) into project data files.
 *
 * Handles:
 *   Folio blocks   (Section B) → voynich-svelte/src/lib/folios/*.json
 *   Lexicon blocks (Section C) → voynich-svelte/src/lib/components/sections/lexicon/lexicon.data.js
 *   Rules blocks   (Section D) → voynich-svelte/src/lib/components/sections/grammar/grammar-rules.data.js
 *   Open problems  (Section F, AUDIT.md track E) → .../validierung/open-problems.data.js
 *
 * Input may be raw code-block text, or a Markdown file whose fenced code blocks
 * are extracted automatically.
 *
 * Usage:
 *   node scripts/import-audit.js audit.txt          # dry-run
 *   node scripts/import-audit.js audit.txt --write  # apply changes
 */

import { readFileSync, writeFileSync, existsSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dir = dirname(fileURLToPath(import.meta.url));
const DRY   = !process.argv.includes('--write');

const LEXICON_PATH  = resolve(__dir, '../voynich-svelte/src/lib/components/sections/lexicon/lexicon.data.js');
const RULES_PATH    = resolve(__dir, '../voynich-svelte/src/lib/components/sections/grammar/grammar-rules.data.js');
const FOLIOS_DIR    = resolve(__dir, '../voynich-svelte/src/lib/folios');
const BACKTEST_PATH  = resolve(__dir, '../voynich-svelte/src/lib/components/sections/validierung/backtest.data.js');
const GRAMMAR_DATA_PATH = resolve(__dir, '../voynich-svelte/src/lib/components/sections/grammar/grammar.data.js');
const OPEN_PROBLEMS_PATH = resolve(__dir, '../voynich-svelte/src/lib/components/sections/validierung/open-problems.data.js');
const TEST_REGISTER_PATH = resolve(__dir, '../voynich-svelte/src/lib/components/sections/validierung/model-comparison.data.js');

// ── Generic helpers ───────────────────────────────────────────────────────────

/** Split on | but not inside (...) */
function splitPipe(s) {
  const parts = [];
  let depth = 0, cur = '';
  for (const c of s) {
    if      (c === '(')               { depth++; cur += c; }
    else if (c === ')')               { depth--; cur += c; }
    else if (c === '|' && depth === 0) { parts.push(cur); cur = ''; }
    else                              { cur += c; }
  }
  parts.push(cur);
  return parts;
}

// ── Keyed audit format ────────────────────────────────────────────────────────
// Every segment is TARGET / ACTION / ENTRIES (or CHECKS / KEYS), entries are
// `- key: value` bullets with `key: value` continuation lines. No positional
// pipe values, no FIELDS headers, unknown fields are omitted (never `.`).

let FORMAT_WARNINGS = 0;

function formatWarn(msg) {
  FORMAT_WARNINGS++;
  console.warn(`⚠ ${msg}`);
}

const ENTRY_KEY_RE = /^([A-Za-z_][\w-]*):\s*(.*)$/;

/**
 * Parse one `---` segment of the keyed format into
 * { target, action, entries, checks, keys }.
 * `- key: value` starts an entry; subsequent `key: value` lines extend it.
 * TARGET/ACTION/ENTRIES/CHECKS/KEYS reset the collector state.
 */
function parseSegment(sub) {
  const lines = sub.split('\n').map(l => l.trim()).filter(Boolean);
  let target = null, action = null, mode = null, cur = null;
  const entries = [], checks = [], keys = [];

  for (const line of lines) {
    if (line.startsWith('TARGET:'))  { target = line.slice(7).trim(); mode = null; cur = null; continue; }
    if (line.startsWith('ACTION:'))  { action = line.slice(7).trim().toUpperCase(); mode = null; cur = null; continue; }
    if (/^ENTRIES:\s*$/.test(line))  { mode = 'entries'; cur = null; continue; }
    if (/^CHECKS:\s*$/.test(line))   { mode = 'checks'; cur = null; continue; }
    if (line.startsWith('KEYS:'))    { keys.push(...line.slice(5).split(',').map(s => s.trim()).filter(Boolean)); mode = null; cur = null; continue; }

    if (mode && line.startsWith('-')) {
      cur = {};
      (mode === 'entries' ? entries : checks).push(cur);
      const rest = line.replace(/^-\s*/, '');
      if (rest) {
        const m = rest.match(ENTRY_KEY_RE);
        if (m) cur[m[1]] = m[2].trim();
        else formatWarn(`entry bullet is not "key: value": "- ${rest}"`);
      }
      continue;
    }
    if (mode && cur) {
      const m = line.match(ENTRY_KEY_RE);
      if (m) { cur[m[1]] = m[2].trim(); continue; }
      formatWarn(`line inside ENTRIES is not "key: value": "${line}"`);
      continue;
    }
  }
  return { target, action, entries, checks, keys };
}

/**
 * Validate + coerce raw string entries against a field spec.
 * spec: { fields: {name: 'string'|'int'|'bool'|'list'|'related'}, required: [..], label }
 * Unknown keys warn (with the allowed list) and are dropped; missing required
 * keys drop the whole entry with a warning.
 */
function coerceEntries(rawEntries, spec, { required = [] } = {}) {
  const out = [];
  for (const raw of rawEntries) {
    const entry = {};
    for (const [key, val] of Object.entries(raw)) {
      const type = spec.fields[key];
      if (!type) {
        formatWarn(`${spec.label}: unknown field "${key}" — allowed: ${Object.keys(spec.fields).join(', ')}`);
        continue;
      }
      if (val === '' || val === '.') continue;
      if      (type === 'int')     entry[key] = parseInt(val, 10) || 0;
      else if (type === 'bool')    { if (val.toLowerCase() === 'true') entry[key] = true; }
      else if (type === 'list')    entry[key] = val.split(',').map(s => s.trim()).filter(Boolean);
      else if (type === 'related') {
        const [t, eva] = val.split('|').map(s => s.trim());
        if (t && eva) entry[key] = { type: t, eva };
        else formatWarn(`${spec.label}: relatedTo needs "Typ|eva", got "${val}"`);
      }
      else entry[key] = val;
    }
    const missing = required.filter(k => !(k in entry));
    if (missing.length) {
      formatWarn(`${spec.label}: entry ${JSON.stringify(raw)} missing required field(s): ${missing.join(', ')} — skipping`);
      continue;
    }
    out.push(entry);
  }
  return out;
}

/** "f5v" → "f005v", "f72r1" → "f072r1" */
function folioSlug(id) {
  const m = id.match(/^([a-zA-Z]+)(\d+)(.*)/);
  return m ? `${m[1]}${m[2].padStart(3, '0')}${m[3]}` : id;
}

/** Deep-merge b into a (one level; arrays replace entirely) */
function deepMerge(a, b) {
  const r = { ...a };
  for (const [k, v] of Object.entries(b)) {
    if (v !== null && typeof v === 'object' && !Array.isArray(v)
        && a[k] !== null && typeof a[k] === 'object' && !Array.isArray(a[k])) {
      r[k] = { ...a[k], ...v };
    } else {
      r[k] = v;
    }
  }
  return r;
}

// ── Extract code blocks from Markdown (or pass through raw text) ──────────────

function extractBlocks(text) {
  const blocks = [];
  const re = /^```[^\n]*\n([\s\S]*?)^```/gm;
  let m;
  while ((m = re.exec(text)) !== null) blocks.push(m[1].trim());
  return blocks.length > 0 ? blocks : [text.trim()];
}

/**
 * Split a block by `---` into individual TARGET segments, then group consecutive
 * segments of the same type. Folio segments are never merged (one entry each).
 */
function splitIntoGroups(block) {
  const segments = block.split(/^---\s*$/m).map(s => s.trim()).filter(Boolean);
  const groups = [];
  for (const seg of segments) {
    const type = detectType(seg);
    if (!type) continue;
    const last = groups[groups.length - 1];
    // Merge adjacent lexicon/rules segments; folio is always standalone
    if (last && last.type === type && type !== 'folio') {
      last.content += '\n---\n' + seg;
    } else {
      groups.push({ type, content: seg });
    }
  }
  return groups;
}

// ── Auto-detect segment type ──────────────────────────────────────────────────

function detectType(block) {
  if (/^TARGET:\s*FOLIO\b/m.test(block)
      || /^ICONOGRAPHIC_/m.test(block)
      || /^ANALYSIS_/m.test(block)) return 'folio';
  const targets = [...block.matchAll(/^TARGET:\s*(\S+)/gm)].map(m => m[1]);
  if (targets.some(t => t === 'OPEN_PROBLEMS' || /^OP(\d+|-[A-Za-z0-9]+)$/.test(t))) return 'open-problem';
  if (targets.some(t => t === 'RULES' || /^R\d+$/.test(t))) return 'rules';
  if (targets.some(t => t === 'STEM_WORDS' || t === 'ALIAS'
                     || /^PREF_/.test(t) || /^SYNTAX_/.test(t))) return 'lexicon';
  if (targets.some(t => t === 'BACKTEST')) return 'backtest';
  if (targets.some(t => t === 'GRAMMAR_SUFFIX' || t === 'GRAMMAR_PREFIX')) return 'grammar';
  return null;
}

// ═══════════════════════════════════════════════════════════════════════════════
// FOLIO (Section B)
// ═══════════════════════════════════════════════════════════════════════════════

const ICO_KEY_MAP = {
  RULES:             'rules',
  ILLUSTRATION_TYPE: 'illustrationType',
  HAS_PLANT_MARKER:  'hasPlantMarker',
  HAS_RED_STRUCTURE: 'hasRedStructure',
  TEXT_FREE_ZONES:   'textFreeZones',
  LAYOUT_TYPE:       'layoutType',
  PLANT_MORPHOLOGY:  'plantMorphology',
  LAYOUT_STRUCTURE:  'layoutStructure',
  R60:               'r60',
};

const LAYOUT_TYPES = new Set(['vertical', 'horizontal-bilateral', 'horizontal-multi', 'irregular']);

const PLANT_MORPH_MAP = {
  RADIX: 'radix', CAULIS: 'caulis', FOLIA: 'folia',
  FLOS_FRUCTUS: 'flosFructus', COLORING: 'coloring',
  REEDS_COLORS: 'reedsColors',
};

// Fields of the archived Hebrew reading model: they live in the folio's `archive` object.
const ARCHIVE_ANALYSIS_KEYS = new Set(['signals', 'pharmacology']);

const FOLIO_FIELD_ORDER = [
  'folio', 'page', 'leaves', 'panels', 'bifolio', 'quire',
  'registerType', 'languageClass', 'writerHand', 'subsets', 'subject', 'colors', 'voynichNuLastEdited',
  'scanUrl', 'starSide', 'stars', 'imageAnalysis', 'analysis', 'iconographic', 'archive', 'transcriptions', 'overlays',
];

const ANALYSIS_KEY_MAP = {
  ANALYSIS_CONTENT:     'contentLabel',
  ANALYSIS_BOTANICAL_ID:'botanicalId',
  ANALYSIS_ALTERNATIVES:'alternatives',
  ANALYSIS_PETERSEN:    'petersenRef',
  ANALYSIS_PHARMACOLOGY:'pharmacology',
  ANALYSIS_SIGNALS:     'signals',
  ANALYSIS_STARS:       'confidenceStars',
};

const FOLIO_META_KEY_MAP = {
  REGISTER_TYPE:  'registerType',
  LANGUAGE_CLASS: 'languageClass',
  WRITER_HAND:    'writerHand',
};

function parseFolioBlock(block) {
  const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
  const entry = {};
  const iconographic = {};
  const analysis = {};
  const archive = {};
  let collectingKey = null;
  let action = 'upsert';
  const fieldsToDelete = [];

  for (const line of lines) {
    if (line.startsWith('TARGET:')) {
      // "TARGET: FOLIO f001r" — the folio ID lives in the TARGET line
      const m = line.match(/^TARGET:\s*FOLIO\s+(\S+)/i);
      if (m) entry.folio = m[1];
      else formatWarn(`folio: TARGET needs a folio ID ("TARGET: FOLIO f2r"), got "${line}"`);
      continue;
    }
    if (line.startsWith('ACTION:')) {
      const a = line.slice('ACTION:'.length).trim().toUpperCase();
      if (a === 'DELETE') action = 'delete';
      // NEW/UPDATE/REPLACE are all upserts; deepMerge handles the rest
      continue;
    }
    if (line.startsWith('KEYS:')) {
      for (const k of line.slice('KEYS:'.length).split(',').map(s => s.trim()).filter(Boolean)) {
        if (k === 'folio') { formatWarn('folio: "folio" cannot be deleted via KEYS — skipping'); continue; }
        fieldsToDelete.push(k);
      }
      collectingKey = null;
      continue;
    }

    // Folio metadata as keyed lines (REGISTER_TYPE / LANGUAGE_CLASS / WRITER_HAND)
    const metaMatch = line.match(/^(REGISTER_TYPE|LANGUAGE_CLASS|WRITER_HAND):\s*(.*)/);
    if (metaMatch) {
      collectingKey = null;
      const key = FOLIO_META_KEY_MAP[metaMatch[1]];
      const val = metaMatch[2].trim();
      if (val && val !== '.') entry[key] = key === 'writerHand' ? parseInt(val, 10) : val;
      continue;
    }

    // ANALYSIS_* fields
    const anaMatch = line.match(/^(ANALYSIS_[A-Z_]+):\s*(.*)/);
    if (anaMatch) {
      collectingKey = null;
      const rawKey = anaMatch[1];
      const val    = anaMatch[2].trim();
      const anaKey = ANALYSIS_KEY_MAP[rawKey];
      if (!anaKey) { console.warn(`⚠ Unknown ANALYSIS key: ${rawKey}`); continue; }
      if (rawKey === 'ANALYSIS_ALTERNATIVES') {
        const items = splitPipe(val).map(s => s.trim()).filter(s => s && s !== '.');
        if (items.length) analysis[anaKey] = items.map(item => {
          const m = item.match(/^(.*?)\(([^)]*)\)$/);
          return m ? { taxon: m[1].trim(), note: m[2].trim() } : { taxon: item };
        });
      } else if (rawKey === 'ANALYSIS_STARS') {
        // Accepts both `★★★★` (glyph count) and `4` (integer)
        analysis[anaKey] = val === '.' ? null
          : /^\d+$/.test(val) ? parseInt(val, 10)
          : (val ? val.length : undefined);
      } else {
        const target = ARCHIVE_ANALYSIS_KEYS.has(anaKey) ? archive : analysis;
        target[anaKey] = val === '.' ? null : (val || undefined);
      }
      continue;
    }

    const icoMatch = line.match(/^ICONOGRAPHIC_([A-Z_]+):\s*(.*)/);
    if (icoMatch) {
      collectingKey = null;
      const rawKey = icoMatch[1];
      const val    = icoMatch[2].trim();
      const icoKey = ICO_KEY_MAP[rawKey];
      if (!icoKey) { console.warn(`⚠ Unknown ICONOGRAPHIC key: ${rawKey}`); continue; }

      if (rawKey === 'RULES') {
        archive.rules ??= {};
        if (val) {
          // Same-line form: comma-separated IDs → membership-only object keys
          for (const r of val.split(',').map(s => s.trim()).filter(Boolean)) archive.rules[r] = '';
        } else {
          // Bullet form follows: `- R16: Belegtext`
          collectingKey = 'rules';
        }
      } else if (rawKey === 'PLANT_MORPHOLOGY') {
        iconographic.plantMorphology = {};
        collectingKey = 'plantMorphology';
      } else if (rawKey === 'HAS_PLANT_MARKER') {
        iconographic.hasPlantMarker = val.toLowerCase() === 'true';
      } else if (rawKey === 'HAS_RED_STRUCTURE') {
        iconographic.hasRedStructure = val.toLowerCase() === 'true';
      } else if (rawKey === 'TEXT_FREE_ZONES') {
        iconographic.textFreeZones = val.split(',').map(s => s.trim()).filter(Boolean);
      } else if (rawKey === 'LAYOUT_TYPE') {
        if (val && val !== '.' && !LAYOUT_TYPES.has(val)) {
          console.warn(`⚠ ICONOGRAPHIC_LAYOUT_TYPE "${val}" is not one of: ${[...LAYOUT_TYPES].join(', ')}`);
        }
        iconographic.layoutType = val === '.' ? null : (val || undefined);
      } else if (rawKey === 'R60') {
        // Format: applicable=true|note text   OR   applicable=false|note text
        const pipeIdx = val.indexOf('|');
        if (pipeIdx !== -1) {
          const applicable = val.slice(0, pipeIdx).trim().toLowerCase() === 'applicable=true';
          const note = val.slice(pipeIdx + 1).trim();
          archive.r60 = { applicable, note };
        } else {
          console.warn(`⚠ ICONOGRAPHIC_R60 missing pipe separator: "${val}"`);
        }
      } else {
        iconographic[icoKey] = val === '.' ? null : (val || undefined);
      }
      continue;
    }

    if (line.startsWith('-') && collectingKey) {
      const content = line.slice(1).trim();
      if (collectingKey === 'plantMorphology') {
        let known = false;
        for (const [k, v] of Object.entries(PLANT_MORPH_MAP)) {
          if (content.startsWith(k + ':')) {
            const morphVal = content.slice(k.length + 1).trim();
            iconographic.plantMorphology[v] = k === 'REEDS_COLORS'
              ? morphVal.split(',').map(s => s.trim()).filter(Boolean)
              : morphVal;
            known = true;
            break;
          }
        }
        if (!known) formatWarn(`folio: unknown PLANT_MORPHOLOGY subfield in "- ${content}" — allowed: ${Object.keys(PLANT_MORPH_MAP).join(', ')}`);
      } else if (collectingKey === 'rules') {
        const colonIdx = content.indexOf(':');
        if (colonIdx !== -1) {
          const key = content.slice(0, colonIdx).trim();
          const val = content.slice(colonIdx + 1).trim();
          archive.rules[key] = val;
        } else {
          archive.rules[content] = '';
        }
      }
      continue;
    }
    // Any non-list, non-ICO/ANALYSIS line resets the collector
    collectingKey = null;
  }

  if (action === 'delete') return { action, folio: entry.folio ?? null, fieldsToDelete };
  if (Object.keys(analysis).length) entry.analysis = analysis;
  if (Object.keys(iconographic).length) entry.iconographic = iconographic;
  if (Object.keys(archive).length) entry.archive = archive;
  return { action, ...entry };
}

function applyFolioEntry(raw) {
  const errors = [];
  if (!raw.folio) { errors.push('missing "folio" field'); return { errors }; }

  const slug = folioSlug(raw.folio);
  const path = resolve(FOLIOS_DIR, `${slug}.json`);
  if (!existsSync(path)) {
    errors.push(`"${slug}.json" not found in folios/`);
    return { errors };
  }

  let existing;
  try { existing = JSON.parse(readFileSync(path, 'utf-8')); }
  catch (e) { errors.push(`could not read existing file: ${e.message}`); return { errors }; }

  if (raw.action === 'delete') {
    const result = { ...existing };
    const removed = [];
    for (const field of (raw.fieldsToDelete ?? [])) {
      if (field in result) { delete result[field]; removed.push(field); }
      else { console.warn(`⚠ folio ${raw.folio}: field "${field}" not present — skipping`); }
    }
    const reordered = {};
    for (const k of FOLIO_FIELD_ORDER) { if (k in result) reordered[k] = result[k]; }
    return { errors: [], slug, path, result: reordered, removed, action: 'delete' };
  }

  const { folio: _f, action: _a, ...meta } = raw;
  let merged = { ...existing };
  for (const [k, v] of Object.entries(meta)) {
    if (k === 'archive') {
      const mergedArchive = deepMerge(existing.archive ?? {}, v);
      // When rules is set as an object (new schema), remove the legacy r60 block
      if (v.rules && !Array.isArray(v.rules) && typeof v.rules === 'object') {
        delete mergedArchive.r60;
      }
      merged[k] = mergedArchive;
    } else if (k === 'analysis' || k === 'iconographic') merged[k] = deepMerge(existing[k] ?? {}, v);
    else merged[k] = v;
  }

  // Canonical key order — unknown keys are dropped with a warning
  const reordered = {};
  const knownFolioKeys = new Set(FOLIO_FIELD_ORDER);
  for (const k of FOLIO_FIELD_ORDER) { if (k in merged) reordered[k] = merged[k]; }
  for (const k of Object.keys(merged)) {
    if (!knownFolioKeys.has(k)) console.warn(`⚠ folio ${raw.folio}: dropping unknown field "${k}"`);
  }

  return { errors: [], slug, path, result: reordered };
}

// ═══════════════════════════════════════════════════════════════════════════════
// LEXICON (Section C)
// ═══════════════════════════════════════════════════════════════════════════════

const LEX_FIELD_ORDER = [
  'eva', 'morph', 'heb', 'de', 'layer',
  'confidenceStars', 'register', 'textFunc', 'note', 'relatedTo', 'uncertain', 'rulesApplied',
];
const LEX_NON_WRITABLE = new Set(['LEXICON', 'LEXICON_DERIVED', 'LEXICON_ALIASES']);

function fmtLexVal(v) {
  if (Array.isArray(v))               return `[${v.map(s => JSON.stringify(s)).join(', ')}]`;
  if (typeof v === 'string')          return JSON.stringify(v);
  if (typeof v === 'object' && v)     return `{ ${Object.entries(v).map(([k, vv]) => `${k}: ${JSON.stringify(vv)}`).join(', ')} }`;
  return String(v);
}

function formatLexEntry(entry) {
  const fields = LEX_FIELD_ORDER.filter(k => k in entry);
  return '  { ' + fields.map(k => `${k}: ${fmtLexVal(entry[k])}`).join(', ') + ' },';
}

const LEX_SPEC = {
  label: 'lexicon',
  fields: {
    eva: 'string', morph: 'string', heb: 'string', de: 'string', layer: 'string',
    confidenceStars: 'int', register: 'string', textFunc: 'string', note: 'string',
    relatedTo: 'related', uncertain: 'bool', rulesApplied: 'list',
  },
};

const ALIAS_SPEC = { label: 'alias', fields: { eva: 'string', aliasFor: 'string' } };

function parseLexiconBlock(block) {
  const results = [];
  for (const sub of block.split(/^---$/m)) {
    const { target, action: rawAction, entries: rawEntries } = parseSegment(sub);
    if (!target) continue;
    const action = rawAction === 'UPDATE' ? 'update' : rawAction === 'DELETE' ? 'delete' : 'insert';

    let entries;
    if (action === 'delete') {
      entries = coerceEntries(rawEntries, target === 'ALIAS' ? ALIAS_SPEC : LEX_SPEC, { required: ['eva'] })
        .map(e => ({ eva: e.eva }));
    } else if (target === 'ALIAS') {
      entries = coerceEntries(rawEntries, ALIAS_SPEC, { required: ['eva', 'aliasFor'] });
    } else {
      const required = action === 'update' ? ['eva'] : ['eva', 'heb', 'de'];
      entries = coerceEntries(rawEntries, LEX_SPEC, { required });
      if (action === 'insert') {
        for (const e of entries) {
          e.rulesApplied ??= [];
          // Morph-Invariante: Ableitungs-Sektionen brauchen morph, STEM_WORDS nie
          if (target === 'STEM_WORDS' && e.morph) {
            formatWarn(`lexicon: "${e.eva}" in STEM_WORDS trägt ein morph-Feld — Ableitungen gehören in PREF_*/SYNTAX_*`);
          }
          if (/^(PREF_|SYNTAX_)/.test(target) && !e.morph) {
            formatWarn(`lexicon: "${e.eva}" in ${target} braucht ein morph-Feld`);
          }
        }
      }
    }
    if (entries.length) results.push({ target, action, entries });
  }
  return results;
}

function discoverLexiconArrays(src) {
  const result = new Map();
  const lines  = src.split('\n');
  let inArray = false, arrName = '', evaValues = new Set();
  for (const line of lines) {
    if (!inArray) {
      if (line.trimEnd().endsWith('[')) {
        const m = line.match(/export const (\w+)/);
        if (m && !LEX_NON_WRITABLE.has(m[1])) {
          inArray = true; arrName = m[1]; evaValues = new Set();
        }
      }
    } else {
      if (line.trim() === '];') { result.set(arrName, evaValues); inArray = false; }
      else { const em = line.match(/\beva:\s*"([^"]+)"/); if (em) evaValues.add(em[1]); }
    }
  }
  return result;
}

function discoverAliasKeys(src) {
  const aliases = new Set();
  // Match keys inside LEXICON_ALIASES object
  const block = src.match(/export const LEXICON_ALIASES\s*=\s*\{([\s\S]*?)\};/)?.[1] ?? '';
  for (const m of block.matchAll(/"([^"]+)":/g)) aliases.add(m[1]);
  return aliases;
}

/** Find the entry with matching eva in the named array and update only the specified fields. */
function updateLexEntryInSrc(src, arrayName, updateEntry) {
  const { eva, ...fieldsToUpdate } = updateEntry;
  if (!Object.keys(fieldsToUpdate).length) return { src, updated: false };

  const lines = src.split('\n');
  const out   = [];
  let inArray = false, arrName = '', updated = false;

  for (const line of lines) {
    if (!inArray) {
      out.push(line);
      if (line.trimEnd().endsWith('[')) {
        const m = line.match(/export const (\w+)/);
        if (m) { inArray = true; arrName = m[1]; }
      }
    } else {
      if (line.trim() === '];') { inArray = false; out.push(line); continue; }
      if (arrName === arrayName) {
        const em = line.match(/\beva:\s*"([^"]+)"/);
        if (em && em[1] === eva) {
          let newLine = line;
          const remaining = { ...fieldsToUpdate };
          for (const [field, value] of Object.entries(fieldsToUpdate)) {
            const re = field.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            let rx;
            if (Array.isArray(value))                       rx = new RegExp(`(\\b${re}:\\s*)\\[[^\\]]*\\]`);
            else if (typeof value === 'object' && value)    rx = new RegExp(`(\\b${re}:\\s*)\\{[^}]*\\}`);
            else if (typeof value === 'boolean')            rx = new RegExp(`(\\b${re}:\\s*)(?:true|false)`);
            else                                            rx = new RegExp(`(\\b${re}:\\s*)"[^"]*"`);
            const formatted = fmtLexVal(value);
            if (rx.test(newLine)) {
              newLine = newLine.replace(rx, (_, prefix) => `${prefix}${formatted}`);
              delete remaining[field];
            }
          }
          // Fields the entry does not have yet are appended before the closing `},`
          if (Object.keys(remaining).length && /\},\s*$/.test(newLine)) {
            const add = LEX_FIELD_ORDER.filter(k => k in remaining)
              .map(k => `${k}: ${fmtLexVal(remaining[k])}`).join(', ');
            newLine = newLine.replace(/\s*\},\s*$/, `, ${add} },`);
          }
          if (newLine !== line) updated = true;
          out.push(newLine);
          continue;
        }
      }
      out.push(line);
    }
  }
  return { src: out.join('\n'), updated };
}

/** Remove the entry with matching eva from the named array. */
function deleteLexEntryInSrc(src, arrayName, eva) {
  const lines = src.split('\n');
  const out   = [];
  let inArray = false, arrName = '', deleted = false;

  for (const line of lines) {
    if (!inArray) {
      out.push(line);
      if (line.trimEnd().endsWith('[')) {
        const m = line.match(/export const (\w+)/);
        if (m) { inArray = true; arrName = m[1]; }
      }
    } else {
      if (line.trim() === '];') { inArray = false; out.push(line); continue; }
      if (arrName === arrayName) {
        const em = line.match(/\beva:\s*"([^"]+)"/);
        if (em && em[1] === eva) { deleted = true; continue; }
      }
      out.push(line);
    }
  }
  return { src: out.join('\n'), deleted };
}

/** Remove the alias with matching key from LEXICON_ALIASES. */
function deleteAliasInSrc(src, eva) {
  const lines = src.split('\n');
  const out   = [];
  let inAliases = false, deleted = false;

  for (const line of lines) {
    if (!inAliases) {
      out.push(line);
      if (/export const LEXICON_ALIASES\s*=\s*\{/.test(line)) inAliases = true;
    } else {
      if (/^\s*\};/.test(line)) { inAliases = false; out.push(line); continue; }
      const km = line.match(/^\s*"([^"]+)":/);
      if (km && km[1] === eva) { deleted = true; continue; }
      out.push(line);
    }
  }
  return { src: out.join('\n'), deleted };
}

function applyLexiconBlocks(lexBlocks) {
  let src = readFileSync(LEXICON_PATH, 'utf-8');
  const arrays  = discoverLexiconArrays(src);
  const aliases = discoverAliasKeys(src);
  const byTarget        = new Map();
  const byTargetUpdate  = new Map();
  const byTargetDelete  = new Map();
  const aliasToAdd      = [];
  const aliasToDelete   = [];
  const warnings        = [];

  for (const { target, action, entries } of lexBlocks) {
    if (target === 'ALIAS') {
      for (const { eva, aliasFor } of entries) {
        if (action === 'delete') {
          aliasToDelete.push(eva);
        } else {
          if (aliases.has(eva)) { warnings.push(`alias "${eva}" already exists — skipping`); continue; }
          aliasToAdd.push({ eva, aliasFor });
        }
      }
      continue;
    }
    if (!arrays.has(target)) { warnings.push(`unknown lexicon target "${target}" — skipping`); continue; }
    const evaValues = arrays.get(target);
    for (const entry of entries) {
      if (action === 'delete') {
        if (!evaValues.has(entry.eva)) {
          warnings.push(`eva "${entry.eva}" not found in ${target} — skipping delete`);
          continue;
        }
        if (!byTargetDelete.has(target)) byTargetDelete.set(target, []);
        byTargetDelete.get(target).push(entry.eva);
      } else if (action === 'update') {
        if (!evaValues.has(entry.eva)) {
          warnings.push(`eva "${entry.eva}" not found in ${target} — skipping update`);
          continue;
        }
        if (!byTargetUpdate.has(target)) byTargetUpdate.set(target, []);
        byTargetUpdate.get(target).push(entry);
      } else {
        if (evaValues.has(entry.eva)) {
          warnings.push(`eva "${entry.eva}" already exists in ${target} — skipping`);
          continue;
        }
        if (!byTarget.has(target)) byTarget.set(target, []);
        byTarget.get(target).push(entry);
      }
    }
  }

  for (const w of warnings) console.warn(`⚠ ${w}`);

  // Insert stem/prefix/syntax entries before closing `];` of each target array
  const done = new Map();
  if (byTarget.size) {
    const lines = src.split('\n');
    const out   = [];
    let inArray = false, arrName = '';
    for (const line of lines) {
      if (!inArray) {
        out.push(line);
        if (line.trimEnd().endsWith('[')) {
          const m = line.match(/export const (\w+)/);
          if (m) { inArray = true; arrName = m[1]; }
        }
      } else {
        if (line.trim() === '];') {
          if (byTarget.has(arrName)) {
            for (const entry of byTarget.get(arrName)) out.push(formatLexEntry(entry));
            done.set(arrName, byTarget.get(arrName).length);
          }
          out.push(line); inArray = false; arrName = '';
        } else {
          out.push(line);
        }
      }
    }
    src = out.join('\n');
  }

  // Update existing entries in-place
  const updateResults = new Map();
  for (const [target, entries] of byTargetUpdate) {
    for (const entry of entries) {
      const { src: newSrc, updated } = updateLexEntryInSrc(src, target, entry);
      src = newSrc;
      if (updated) {
        if (!updateResults.has(target)) updateResults.set(target, []);
        updateResults.get(target).push(entry);
      } else {
        console.warn(`⚠ Could not update "${entry.eva}" in ${target} — no matching fields found`);
      }
    }
  }

  // Delete entries
  const deleteResults = new Map();
  for (const [target, evaList] of byTargetDelete) {
    for (const eva of evaList) {
      const { src: newSrc, deleted } = deleteLexEntryInSrc(src, target, eva);
      src = newSrc;
      if (deleted) {
        if (!deleteResults.has(target)) deleteResults.set(target, []);
        deleteResults.get(target).push(eva);
      } else {
        console.warn(`⚠ Could not delete "${eva}" from ${target} — not found`);
      }
    }
  }

  // Delete aliases
  const aliasDeleteResults = [];
  for (const eva of aliasToDelete) {
    const { src: newSrc, deleted } = deleteAliasInSrc(src, eva);
    src = newSrc;
    if (deleted) aliasDeleteResults.push(eva);
    else console.warn(`⚠ Could not delete alias "${eva}" — not found`);
  }

  // Insert aliases before closing `};` of LEXICON_ALIASES
  if (aliasToAdd.length) {
    const newLines = aliasToAdd.map(({ eva, aliasFor }) => `  "${eva}": "${aliasFor}",`).join('\n');
    src = src.replace(
      /(export const LEXICON_ALIASES\s*=\s*\{[\s\S]*?)(};)/,
      (_, body, close) => `${body}${newLines}\n${close}`,
    );
  }

  return { src, done, byTarget, aliasToAdd, updateResults, deleteResults, aliasDeleteResults, warnings };
}

// ═══════════════════════════════════════════════════════════════════════════════
// RULES (Section D)
// ═══════════════════════════════════════════════════════════════════════════════

const RULE_SPEC = {
  label: 'rules',
  fields: { id: 'string', focus: 'string', syntax: 'string', notes: 'string', confidenceStars: 'int' },
};

function parseRulesBlock(block) {
  const newRules = [];
  const updates  = [];
  const deletes  = [];

  for (const sub of block.split(/^---$/m)) {
    const { target, action: rawAction, entries: rawEntries } = parseSegment(sub);
    if (!target) continue;
    const action = rawAction === 'DELETE' ? 'delete' : rawAction === 'UPDATE' ? 'update' : 'insert';

    if (target === 'RULES') {
      newRules.push(...coerceEntries(rawEntries, RULE_SPEC, { required: ['id', 'focus', 'syntax'] }));
      continue;
    }
    if (!/^R\d+$/.test(target)) continue;
    if (action === 'delete') {
      if (!deletes.includes(target)) deletes.push(target);
    } else if (action === 'update') {
      for (const fields of coerceEntries(rawEntries, RULE_SPEC)) {
        if ('id' in fields) { formatWarn(`rules: bei ACTION: UPDATE steht die Regel-ID im TARGET, nicht als Feld — "id" wird ignoriert`); delete fields.id; }
        if (Object.keys(fields).length) updates.push({ id: target, fields });
      }
    } else {
      formatWarn(`rules: TARGET: ${target} braucht ACTION: UPDATE oder DELETE (Neuanlagen über TARGET: RULES)`);
    }
  }
  return { newRules, updates, deletes };
}

function fmtRuleVal(v) {
  if (typeof v === 'number') return String(v);
  return `'${String(v).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
}

const RULE_FIELD_ORDER = ['id', 'focus', 'syntax', 'notes', 'confidenceStars'];

function formatNewRule(entry) {
  const parts = RULE_FIELD_ORDER.filter(k => k in entry)
    .map(k => `    ${k}: ${fmtRuleVal(entry[k])},`);
  return ['  {', ...parts, '  },'].join('\n');
}

/** Remove the rule object with matching id from the RULES array. */
function deleteRuleInSrc(src, id) {
  const lines = src.split('\n');
  const out   = [];
  let inRules = false, collectingObj = false;
  let objLines = [], ruleId = null, deleted = false;

  const flushObj = () => {
    if (ruleId === id) { deleted = true; }
    else { out.push(...objLines); }
    objLines = []; ruleId = null; collectingObj = false;
  };

  for (const line of lines) {
    if (!inRules) {
      out.push(line);
      if (/export const RULES\s*=\s*\[/.test(line)) inRules = true;
      continue;
    }
    if (line.trim() === '];') { inRules = false; out.push(line); continue; }
    if (!collectingObj && /^\s*\{\s*$/.test(line)) {
      collectingObj = true; objLines = [line]; ruleId = null; continue;
    }
    if (collectingObj) {
      objLines.push(line);
      const idMatch = line.match(/\bid:\s*'([^']+)'/);
      if (idMatch) ruleId = idMatch[1];
      if (/^\s*\},\s*$/.test(line)) { flushObj(); }
      continue;
    }
    out.push(line);
  }
  return { src: out.join('\n'), deleted };
}

function applyRulesBlocks(parsed) {
  const { newRules, updates, deletes = [] } = parsed;
  let src = readFileSync(RULES_PATH, 'utf-8');

  // Collect existing ids to skip duplicates
  const existingIds = new Set([...src.matchAll(/\bid:\s*'([^']+)'/g)].map(m => m[1]));

  const validNew = newRules.filter(r => {
    if (!r.id) { console.warn(`⚠ New rule missing id — skipping`); return false; }
    if (existingIds.has(r.id)) { console.warn(`⚠ Rule ${r.id} already exists — skipping`); return false; }
    return true;
  });

  // Insert new rules before closing `];` of the RULES array
  if (validNew.length) {
    const lines = src.split('\n');
    const out   = [];
    let inRules = false, depth = 0;
    for (const line of lines) {
      if (!inRules) {
        out.push(line);
        if (/export const RULES\s*=\s*\[/.test(line)) { inRules = true; depth = 1; }
      } else {
        // Track depth so we find the correct closing `];`
        if (line.trim() === '];' && depth === 1) {
          for (const rule of validNew) out.push(formatNewRule(rule));
          inRules = false;
        }
        out.push(line);
      }
    }
    src = out.join('\n');
  }

  // Update existing rules: scan multi-line objects within the RULES array
  const updatesMap = new Map(updates.map(u => [u.id, u.fields]));
  const updateResults = [];

  if (updatesMap.size) {
    // Extract the RULES array range and process each rule object inside it
    const lines = src.split('\n');
    const out   = [];
    let inRules = false, collectingObj = false;
    let objLines = [], ruleId = null;

    const flushObj = () => {
      if (ruleId && updatesMap.has(ruleId)) {
        const fields = updatesMap.get(ruleId);
        const remaining = { ...fields };
        const updated = objLines.map(l => {
          for (const field of Object.keys(remaining)) {
            const rx = new RegExp(`(\\b${field}:\\s*)(?:'(?:[^'\\\\]|\\\\.)*'|\\d+)`);
            if (rx.test(l)) {
              const replaced = l.replace(rx, `$1${fmtRuleVal(remaining[field])}`);
              delete remaining[field];
              return replaced;
            }
          }
          return l;
        });
        // Fields with no matching line (e.g. `notes` on a rule that never had one)
        // can't be replaced in-place — insert them in RULE_FIELD_ORDER position
        // (right before `confidenceStars`, the one field guaranteed to always be
        // present) instead of silently dropping the update.
        if (Object.keys(remaining).length) {
          const anchorIdx = updated.findIndex(l => /^\s*confidenceStars:/.test(l));
          const closeIdx = updated.findIndex(l => /^\s*\},\s*$/.test(l));
          const insertAt = anchorIdx >= 0 ? anchorIdx : (closeIdx < 0 ? updated.length : closeIdx);
          const newLines = RULE_FIELD_ORDER
            .filter(k => k in remaining)
            .map(k => `    ${k}: ${fmtRuleVal(remaining[k])},`);
          updated.splice(insertAt, 0, ...newLines);
        }
        updateResults.push({ id: ruleId, fields });
        out.push(...updated);
      } else {
        out.push(...objLines);
      }
      objLines = []; ruleId = null; collectingObj = false;
    };

    for (const line of lines) {
      if (!inRules) {
        out.push(line);
        if (/export const RULES\s*=\s*\[/.test(line)) inRules = true;
        continue;
      }
      if (line.trim() === '];') { inRules = false; out.push(line); continue; }

      // Detect start of a rule object: indented `{` on its own
      if (!collectingObj && /^\s*\{\s*$/.test(line)) {
        collectingObj = true; objLines = [line]; ruleId = null;
        continue;
      }
      if (collectingObj) {
        objLines.push(line);
        const idMatch = line.match(/\bid:\s*'([^']+)'/);
        if (idMatch) ruleId = idMatch[1];
        // Detect end of object: indented `},` on its own
        if (/^\s*\},\s*$/.test(line)) { flushObj(); }
        continue;
      }
      out.push(line);
    }

    src = out.join('\n');
  }

  // Warn about updates that weren't applied
  for (const { id } of updates) {
    if (!updateResults.find(r => r.id === id)) {
      console.warn(`⚠ Rule ${id} not found in source — skipping update`);
    }
  }

  // Delete rules
  const deleteResults = [];
  for (const id of deletes) {
    const { src: newSrc, deleted } = deleteRuleInSrc(src, id);
    src = newSrc;
    if (deleted) deleteResults.push(id);
    else console.warn(`⚠ Rule ${id} not found in source — skipping delete`);
  }

  return { src, validNew, updateResults, deleteResults };
}

// ═══════════════════════════════════════════════════════════════════════════════
// BACKTEST (Section F) — appends Type II entries to backtest-data.js
// ═══════════════════════════════════════════════════════════════════════════════

const BACKTEST_SPEC = {
  label: 'backtest',
  fields: { pred: 'string', heb: 'string', result: 'string', context: 'string', corpus: 'string' },
};

const BACKTEST_CHECK_SPEC = {
  label: 'backtest-check',
  fields: { pred: 'string', folio: 'string', require: 'string', match: 'string', min: 'int', para: 'string' },
};

const CHECK_REQUIRES = new Set(['exists', 'lineEnd', 'lineStart', 'colophon', 'terminal', 'consecutive', 'count', 'paragraph']);

function parseBacktestBlock(block) {
  const entries = [], updateEntries = [], deleteEntries = [];
  /** @type {Record<string, {folio:string,word:string,require:string,match?:string,min?:number,para?:string}[]>} */
  const checksMap = {};

  for (const sub of block.split(/^---$/m)) {
    const { target, action: rawAction, entries: rawEntries, checks: rawChecks } = parseSegment(sub);
    if (target !== 'BACKTEST') continue;
    const action = rawAction === 'UPDATE' ? 'update' : rawAction === 'DELETE' ? 'delete' : 'insert';

    if (action === 'delete') {
      for (const e of coerceEntries(rawEntries, BACKTEST_SPEC, { required: ['pred'] })) deleteEntries.push(e.pred);
    } else {
      const required = action === 'update' ? ['pred'] : ['pred', 'heb', 'result', 'context'];
      for (const entry of coerceEntries(rawEntries, BACKTEST_SPEC, { required })) {
        (action === 'update' ? updateEntries : entries).push(entry);
      }
    }

    for (const c of coerceEntries(rawChecks, BACKTEST_CHECK_SPEC, { required: ['pred', 'folio', 'require'] })) {
      if (!CHECK_REQUIRES.has(c.require)) {
        formatWarn(`backtest-check: unbekanntes require "${c.require}" — erlaubt: ${[...CHECK_REQUIRES].join(', ')}`);
        continue;
      }
      if (c.require === 'count' && !c.min)      { formatWarn(`backtest-check "${c.pred}": require: count braucht min`); continue; }
      if (c.require === 'paragraph' && !c.para) { formatWarn(`backtest-check "${c.pred}": require: paragraph braucht para`); continue; }
      const { pred, ...rest } = c;
      (checksMap[pred] ??= []).push({ folio: rest.folio, word: pred, require: rest.require,
        ...(rest.match ? { match: rest.match } : {}),
        ...(rest.min ? { min: rest.min } : {}),
        ...(rest.para ? { para: rest.para } : {}) });
    }
  }
  return { entries, updateEntries, deleteEntries, checksMap };
}

/** Find the entry with matching pred in TESTED and update only the specified fields. */
function updateBacktestEntryInSrc(src, updateEntry) {
  const { pred, ...fieldsToUpdate } = updateEntry;
  if (!Object.keys(fieldsToUpdate).length) return { src, updated: false };

  const esc = s => String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  const lines = src.split('\n');
  const out   = [];
  let inTested = false, updated = false;

  for (const line of lines) {
    if (!inTested) {
      out.push(line);
      if (/export const TESTED\s*=\s*\[/.test(line)) inTested = true;
    } else {
      if (line.trim() === '];') { inTested = false; out.push(line); continue; }
      const pm = line.match(/\bpred:\s*'([^']+)'/);
      if (pm && pm[1] === pred) {
        let newLine = line;
        for (const [field, value] of Object.entries(fieldsToUpdate)) {
          const re = field.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const rx = new RegExp(`(\\b${re}:\\s*)'(?:[^'\\\\]|\\\\.)*'`);
          if (rx.test(newLine)) newLine = newLine.replace(rx, (_, prefix) => `${prefix}'${esc(value)}'`);
        }
        if (newLine !== line) updated = true;
        out.push(newLine);
        continue;
      }
      out.push(line);
    }
  }
  return { src: out.join('\n'), updated };
}

/** Remove the entry with matching pred from the TESTED array. */
function deleteBacktestEntryFromSrc(src, pred) {
  const lines = src.split('\n');
  const out   = [];
  let inTested = false, deleted = false;

  for (const line of lines) {
    if (!inTested) {
      out.push(line);
      if (/export const TESTED\s*=\s*\[/.test(line)) inTested = true;
    } else {
      if (line.trim() === '];') { inTested = false; out.push(line); continue; }
      const pm = line.match(/\bpred:\s*'([^']+)'/);
      if (pm && pm[1] === pred) { deleted = true; continue; }
      out.push(line);
    }
  }
  return { src: out.join('\n'), deleted };
}

/**
 * Add checks to an existing TESTED entry that does not yet have a `checks` field.
 * Entries that already have `checks:` on the next line are skipped with a warning.
 * @param {string} src
 * @param {Record<string, {folio:string,word:string,require:string,match?:string,min?:number,para?:string}[]>} checksMap
 */
function applyBacktestChecks(src, checksMap) {
  if (!Object.keys(checksMap).length) return { src, results: [], warnings: [] };
  const lines = src.split('\n');
  const out = [];
  const results = [], warnings = [];
  let inTested = false, i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (!inTested) {
      out.push(line);
      if (/export const TESTED\s*=\s*\[/.test(line)) inTested = true;
      i++; continue;
    }
    if (line.trim() === '];') { inTested = false; out.push(line); i++; continue; }

    const pm = line.match(/\bpred:\s*'([^']+)'/);
    if (pm && checksMap[pm[1]]) {
      const pred = pm[1];
      const newChecks = checksMap[pred];
      const nextLine = lines[i + 1] ?? '';
      if (/\bchecks\s*:/.test(nextLine)) {
        warnings.push(`"${pred}" already has checks — skipping (update manually)`);
        out.push(line); i++; continue;
      }
      if (line.trimEnd().endsWith('},')) {
        // Single-line entry — split into two lines
        const body = line.replace(/\s*\},\s*$/, '');
        const fmt = newChecks.map(c => {
          const parts = [`folio: '${c.folio}'`, `word: '${c.word}'`, `require: '${c.require}'`];
          if (c.min)   parts.push(`min: ${c.min}`);
          if (c.para)  parts.push(`para: '${c.para}'`);
          if (c.match) parts.push(`match: '${c.match}'`);
          return `{ ${parts.join(', ')} }`;
        }).join(', ');
        const indent = line.match(/^\s*/)?.[0] ?? '  ';
        out.push(body + ',');
        out.push(`${indent}  checks: [${fmt}] },`);
        results.push(pred);
        i++; continue;
      }
      warnings.push(`"${pred}" entry format not recognised — skipping checks insert`);
    }
    out.push(line); i++;
  }
  return { src: out.join('\n'), results, warnings };
}

function applyBacktestEntries({ entries, updateEntries, deleteEntries = [], checksMap = {} }) {
  let src = readFileSync(BACKTEST_PATH, 'utf-8');
  const warnings = [], toAdd = [], updateResults = [], deleteResults = [];

  const existingPreds = new Set([...src.matchAll(/\bpred:\s*'([^']+)'/g)].map(m => m[1]));

  for (const entry of entries) {
    if (existingPreds.has(entry.pred)) { warnings.push(`backtest pred "${entry.pred}" already exists — skipping`); continue; }
    toAdd.push(entry);
  }

  for (const entry of updateEntries) {
    if (!existingPreds.has(entry.pred)) { warnings.push(`backtest pred "${entry.pred}" not found — skipping update`); continue; }
    const { src: newSrc, updated } = updateBacktestEntryInSrc(src, entry);
    src = newSrc;
    if (updated) updateResults.push(entry);
    else warnings.push(`Could not update backtest "${entry.pred}" — no fields matched`);
  }

  // Delete entries
  for (const pred of deleteEntries) {
    if (!existingPreds.has(pred)) { warnings.push(`backtest pred "${pred}" not found — skipping delete`); continue; }
    const { src: newSrc, deleted } = deleteBacktestEntryFromSrc(src, pred);
    src = newSrc;
    if (deleted) deleteResults.push(pred);
    else warnings.push(`Could not delete backtest "${pred}" — entry not matched`);
  }

  // Apply CHECKS: blocks
  const { src: srcAfterChecks, results: checkResults, warnings: checkWarnings } = applyBacktestChecks(src, checksMap);
  src = srcAfterChecks;
  for (const w of [...warnings, ...checkWarnings]) console.warn(`⚠ ${w}`);

  if (toAdd.length) {
    const esc = s => String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
    const lines = src.split('\n');
    const out = [];
    let inTested = false;
    for (const line of lines) {
      if (!inTested) {
        out.push(line);
        if (/export const TESTED\s*=\s*\[/.test(line)) inTested = true;
      } else {
        if (line.trim() === '];') {
          for (const e of toAdd) {
            out.push(`  { type: 'II', pred: '${esc(e.pred)}', heb: '${esc(e.heb)}', result: '${esc(e.result)}', context: '${esc(e.context)}' },`);
          }
          inTested = false;
        }
        out.push(line);
      }
    }
    src = out.join('\n');
  }

  return { src, toAdd, updateResults, deleteResults, checkResults, warnings: [...warnings, ...checkWarnings] };
}

// ═══════════════════════════════════════════════════════════════════════════════
// OPEN PROBLEM (Section F)
// ═══════════════════════════════════════════════════════════════════════════════

const OPEN_PROBLEM_KEYS = [
  'id', 'title', 'title_en', 'severity', 'status', 'problem', 'problem_en', 'hypothesis',
  'finding', 'replaces', 'de', 'en', 'open_de', 'open_en', 'method_de', 'method_en',
];

const OPEN_PROBLEM_SPEC = {
  label: 'open-problem',
  fields: Object.fromEntries(OPEN_PROBLEM_KEYS.map(k => [k, 'string'])),
};

function parseOpenProblemBlock(block) {
  const results = [];
  const newEntries = [];
  for (const sub of block.split(/^---$/m)) {
    const { target, action: rawAction, entries: rawEntries } = parseSegment(sub);
    if (!target) continue;
    const action = rawAction === 'UPDATE' ? 'update' : rawAction === 'DELETE' ? 'delete' : 'insert';

    if (target === 'OPEN_PROBLEMS') {
      newEntries.push(...coerceEntries(rawEntries, OPEN_PROBLEM_SPEC, { required: ['id', 'title', 'problem'] }));
      continue;
    }
    for (const values of coerceEntries(rawEntries, OPEN_PROBLEM_SPEC)) {
      if ('id' in values) { formatWarn('open-problem: bei Status-Updates steht die OP-Nummer im TARGET, nicht als Feld — "id" wird ignoriert'); delete values.id; }
      if (Object.keys(values).length) results.push({ target, action, values });
    }
    if (action === 'delete' && !rawEntries.length) results.push({ target, action, values: {} });
  }
  return { results, newEntries };
}

const OPEN_PROBLEM_FIELD_ORDER = ['id', 'scope', 'title', 'severity', 'status', 'problem', 'hypothesis', 'findings', 'open', 'method', 'en'];

function fmtOpVal(v) {
  return `'${String(v).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
}

/** JavaScript literal in the style of the data file. */
function printOpValue(value, indent) {
  if (typeof value !== 'object') return fmtOpVal(value);
  const inner = `${indent}  `;
  if (Array.isArray(value)) {
    if (!value.length) return '[]';
    if (value.every(v => typeof v === 'string')) return `[${value.map(fmtOpVal).join(', ')}]`;
    return `[\n${value.map(v => `${inner}${printOpValue(v, inner)},`).join('\n')}\n${indent}]`;
  }
  const rows = Object.entries(value).map(([k, v]) => `${inner}${k}: ${printOpValue(v, inner)},`);
  return `{\n${rows.join('\n')}\n${indent}}`;
}

/** One array entry as source lines, keys in canonical order. */
function printOpenProblem(entry) {
  const keys = OPEN_PROBLEM_FIELD_ORDER.filter(k => k in entry);
  const ordered = Object.fromEntries([...keys, ...Object.keys(entry).filter(k => !keys.includes(k))].map(k => [k, entry[k]]));
  return `  ${printOpValue(ordered, '  ')},`.split('\n');
}

/** A new entry without `hypothesis` gets findings; they are added by a following UPDATE segment. */
function formatNewOpenProblem({ id, title, severity, status, problem, hypothesis, title_en, problem_en }) {
  const en = { ...(title_en && { title: title_en }), ...(problem_en && { problem: problem_en }) };
  const entry = {
    id, title, severity, status, problem,
    ...(hypothesis ? { hypothesis } : { findings: [] }),
    ...(Object.keys(en).length && { en }),
  };
  return printOpenProblem(Object.fromEntries(Object.entries(entry).filter(([, v]) => v !== undefined))).join('\n');
}

/**
 * Line range of one entry. Entry boundaries sit at two spaces; deeper braces
 * belong to nested fields.
 */
function findOpenProblem(lines, id) {
  let start = -1;
  for (let i = lines.findIndex(l => /export const OPEN_PROBLEMS\s*=\s*\[/.test(l)) + 1; i < lines.length; i++) {
    if (/^ {2}\{\s*$/.test(lines[i])) start = i;
    else if (start >= 0 && /^ {2}\},\s*$/.test(lines[i])) {
      if (lines.slice(start, i).some(l => l.startsWith(`    id: ${fmtOpVal(id)},`))) return [start, i + 1];
      start = -1;
    }
  }
  return null;
}

/** Entry with `problem` and `hypothesis`: rewrite every line of a given field. */
function updateProseEntry(block, id, updates) {
  const applied = [];
  let lines = block;
  for (const values of updates) {
    for (const [field, value] of Object.entries(values)) {
      const rx = new RegExp(`^(\\s*${field}:\\s*)'(?:[^'\\\\]|\\\\.)*'`);
      if (!lines.some(l => rx.test(l))) {
        console.warn(`⚠ open problem "${id}" has no field "${field}" — skipped`);
        continue;
      }
      lines = lines.map(l => l.replace(rx, (_, prefix) => `${prefix}${fmtOpVal(value)}`));
      applied.push(field);
    }
  }
  return { lines, applied };
}

const sameTests = (a, b) => a.length === b.length && a.every(t => b.includes(t));
const testList = (value) => value.split(',').map(t => t.trim()).filter(Boolean);

/**
 * Entry with findings: replace or add one finding per `finding` line; `open_*`
 * lines replace the whole list of questions. Prose is never appended.
 */
function updateFindingsEntry(entry, id, updates) {
  const applied = [];
  const open = [];
  const registered = new Set([...readFileSync(TEST_REGISTER_PATH, 'utf-8').matchAll(/\{ id: '([\w-]+)', date:/g)].map(m => m[1]));
  const skip = (reason) => console.warn(`⚠ open problem "${id}": ${reason} — skipped`);
  let openIncomplete = false;

  for (const v of updates) {
    for (const key of ['status', 'severity']) {
      if (v[key]) { entry[key] = v[key]; applied.push(key); }
    }
    for (const key of ['title', 'problem']) {
      if (!v[key] && !v[`${key}_en`]) continue;
      if (!v[key] || !v[`${key}_en`]) { skip(`"${key}" needs both ${key} and ${key}_en`); continue; }
      entry[key] = v[key];
      entry.en = { ...entry.en, [key]: v[`${key}_en`] };
      applied.push(key);
    }
    if (v.hypothesis) skip('"hypothesis" does not exist here, use a finding');
    if (v.method_de || v.method_en) {
      if (!v.method_de || !v.method_en) skip('method needs both method_de and method_en');
      else { entry.method = { de: v.method_de, en: v.method_en }; applied.push('method'); }
    }
    if (v.open_de || v.open_en) {
      if (!v.open_de || !v.open_en) openIncomplete = true;
      else open.push({ de: v.open_de, en: v.open_en });
    }
    if (!v.finding) {
      if (v.de || v.en || v.replaces) skip('"de", "en" and "replaces" belong to a "finding" line');
      continue;
    }
    const tests = testList(v.finding);
    const unknown = tests.filter(t => !registered.has(t));
    if (!tests.length || unknown.length) { skip(`finding cites unregistered test(s) "${unknown.join(', ')}"`); continue; }
    if (!v.de || !v.en) { skip(`finding "${v.finding}" needs both de and en`); continue; }
    const next = { tests, de: v.de, en: v.en };
    const old = v.replaces ? testList(v.replaces) : tests;
    const findings = entry.findings ?? [];
    const at = findings.findIndex(f => sameTests(f.tests ?? [], old));
    if (at >= 0) {
      findings[at] = next;
      applied.push(`finding ${tests.join('+')} replaced`);
    } else if (v.replaces) {
      skip(`no finding cites exactly "${v.replaces}"`); continue;
    } else {
      const overlap = findings.filter(f => f.tests?.some(t => tests.includes(t)));
      if (overlap.length) {
        skip(`finding "${v.finding}" shares tests with ${overlap.map(f => `"${f.tests.join(', ')}"`).join(' and ')}; name the one to replace in "replaces"`);
        continue;
      }
      findings.push(next);
      applied.push(`finding ${tests.join('+')} added`);
    }
    entry.findings = findings;
  }

  if (openIncomplete) skip('every open question needs open_de and open_en');
  else if (open.length) { entry.open = open; applied.push(`open (${open.length})`); }
  return applied;
}

function updateOpenProblemInSrc(src, id, updates) {
  const lines = src.split('\n');
  const range = findOpenProblem(lines, id);
  if (!range) return { src, applied: [] };
  const [start, end] = range;
  const block = lines.slice(start, end);
  // The entry is a plain object literal of this repository's data file.
  const entry = new Function(`return (${block.join('\n').replace(/,\s*$/, '')});`)();

  let next, applied;
  if ('hypothesis' in entry) {
    ({ lines: next, applied } = updateProseEntry(block, id, updates));
  } else {
    applied = updateFindingsEntry(entry, id, updates);
    next = printOpenProblem(entry);
  }
  if (applied.length) lines.splice(start, end - start, ...next);
  return { src: lines.join('\n'), applied };
}

function applyOpenProblemBlocks({ results, newEntries }) {
  let src = readFileSync(OPEN_PROBLEMS_PATH, 'utf-8');
  const warnings = [];
  const updateResults = [];
  const existingIds = new Set([...src.matchAll(/\bid:\s*'([^']+)'/g)].map(m => m[1]));

  // Insert new open problems (TARGET: NEW)
  const validNew = (newEntries || []).filter(e => {
    if (!e.id) { warnings.push('New open problem missing id — skipping'); return false; }
    if (existingIds.has(e.id)) { warnings.push(`Open problem ${e.id} already exists — skipping`); return false; }
    if (!e.title || !e.problem) { warnings.push(`Open problem ${e.id} missing title/problem — skipping`); return false; }
    existingIds.add(e.id);
    return true;
  });

  if (validNew.length) {
    const lines = src.split('\n');
    const out = [];
    let inArray = false;
    for (const line of lines) {
      if (!inArray) {
        out.push(line);
        if (/export const OPEN_PROBLEMS\s*=\s*\[/.test(line)) inArray = true;
      } else {
        if (line.trim() === '];') {
          for (const entry of validNew) out.push(formatNewOpenProblem(entry));
          inArray = false;
        }
        out.push(line);
      }
    }
    src = out.join('\n');
  }

  /** target → the value sets of all its update entries, in order */
  const updates = new Map();
  for (const { target, action, values } of results) {
    if (action === 'delete') {
      warnings.push(`Delete not supported for open problems — skipping "${target}"`);
      continue;
    }
    if (!existingIds.has(target)) {
      warnings.push(`open problem "${target}" not found — skipping`);
      continue;
    }
    updates.set(target, [...(updates.get(target) ?? []), values]);
  }
  for (const [target, values] of updates) {
    const { src: newSrc, applied } = updateOpenProblemInSrc(src, target, values);
    src = newSrc;
    if (applied.length) updateResults.push({ id: target, fields: applied });
    else warnings.push(`Could not update "${target}" — nothing applied`);
  }
  for (const w of warnings) console.warn(`⚠ ${w}`);
  return { src, updateResults, newResults: validNew.map(e => e.id), warnings };
}

// ═══════════════════════════════════════════════════════════════════════════════
// GRAMMAR (Section D2)
// ═══════════════════════════════════════════════════════════════════════════════

const GRAMMAR_ARRAY_MAP = {
  GRAMMAR_SUFFIX: 'GRAMMAR_SUFFIXES',
  GRAMMAR_PREFIX: 'GRAMMAR_PREFIXES',
};

const GRAMMAR_FIELD_ORDER = ['eva', 'heb', 'fn', 'ex_eva', 'ex_heb', 'confidenceStars'];

function fmtGrammarVal(v) {
  if (typeof v === 'number') return String(v);
  return `'${String(v).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
}

function formatGrammarEntry(entry) {
  const fields = GRAMMAR_FIELD_ORDER.filter(k => k in entry);
  return '  { ' + fields.map(k => `${k}: ${fmtGrammarVal(entry[k])}`).join(', ') + ' },';
}

function discoverGrammarArrays(src) {
  const result = new Map();
  const lines = src.split('\n');
  let inArray = false, arrName = '', evaValues = new Set();
  for (const line of lines) {
    if (!inArray) {
      if (line.trimEnd().endsWith('[')) {
        const m = line.match(/export const (\w+)/);
        if (m) { inArray = true; arrName = m[1]; evaValues = new Set(); }
      }
    } else {
      if (line.trim() === '];') { result.set(arrName, evaValues); inArray = false; }
      else { const em = line.match(/\beva:\s*'([^']+)'/); if (em) evaValues.add(em[1]); }
    }
  }
  return result;
}

function updateGrammarEntryInSrc(src, arrayName, updateEntry) {
  const { eva, ...fieldsToUpdate } = updateEntry;
  if (!Object.keys(fieldsToUpdate).length) return { src, updated: false };

  const lines = src.split('\n');
  const out   = [];
  let inArray = false, arrName = '', updated = false;

  for (const line of lines) {
    if (!inArray) {
      out.push(line);
      if (line.trimEnd().endsWith('[')) {
        const m = line.match(/export const (\w+)/);
        if (m) { inArray = true; arrName = m[1]; }
      }
    } else {
      if (line.trim() === '];') { inArray = false; out.push(line); continue; }
      if (arrName === arrayName) {
        const em = line.match(/\beva:\s*'([^']+)'/);
        if (em && em[1] === eva) {
          let newLine = line;
          const remaining = { ...fieldsToUpdate };
          for (const [field, value] of Object.entries(fieldsToUpdate)) {
            const re = field.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const rx = new RegExp(`(\\b${re}:\\s*)(?:'[^']*'|null|\\d+)`);
            const formatted = fmtGrammarVal(value);
            if (rx.test(newLine)) {
              newLine = newLine.replace(rx, (_, prefix) => `${prefix}${formatted}`);
              delete remaining[field];
            }
          }
          // Fields the entry does not have yet are appended before the closing `},`
          if (Object.keys(remaining).length && /\},\s*$/.test(newLine)) {
            const add = GRAMMAR_FIELD_ORDER.filter(k => k in remaining)
              .map(k => `${k}: ${fmtGrammarVal(remaining[k])}`).join(', ');
            newLine = newLine.replace(/\s*\},\s*$/, `, ${add} },`);
          }
          if (newLine !== line) updated = true;
          out.push(newLine);
          continue;
        }
      }
      out.push(line);
    }
  }
  return { src: out.join('\n'), updated };
}

function deleteGrammarEntryInSrc(src, arrayName, eva) {
  const lines = src.split('\n');
  const out   = [];
  let inArray = false, arrName = '', deleted = false;

  for (const line of lines) {
    if (!inArray) {
      out.push(line);
      if (line.trimEnd().endsWith('[')) {
        const m = line.match(/export const (\w+)/);
        if (m) { inArray = true; arrName = m[1]; }
      }
    } else {
      if (line.trim() === '];') { inArray = false; out.push(line); continue; }
      if (arrName === arrayName) {
        const em = line.match(/\beva:\s*'([^']+)'/);
        if (em && em[1] === eva) { deleted = true; continue; }
      }
      out.push(line);
    }
  }
  return { src: out.join('\n'), deleted };
}

const GRAMMAR_SPEC = {
  label: 'grammar',
  fields: { eva: 'string', heb: 'string', fn: 'string', ex_eva: 'string', ex_heb: 'string', confidenceStars: 'int' },
};

function parseGrammarBlock(block) {
  const results = [];
  for (const sub of block.split(/^---$/m)) {
    const { target, action: rawAction, entries: rawEntries } = parseSegment(sub);
    if (!target) continue;
    const action = rawAction === 'UPDATE' ? 'update' : rawAction === 'DELETE' ? 'delete' : 'insert';

    let entries;
    if (action === 'delete') {
      entries = coerceEntries(rawEntries, GRAMMAR_SPEC, { required: ['eva'] }).map(e => ({ eva: e.eva }));
    } else {
      const required = action === 'update' ? ['eva'] : ['eva', 'heb', 'fn'];
      entries = coerceEntries(rawEntries, GRAMMAR_SPEC, { required });
    }
    if (entries.length) results.push({ target, action, entries });
  }
  return results;
}

function applyGrammarBlocks(grammarBlocks) {
  let src = readFileSync(GRAMMAR_DATA_PATH, 'utf-8');
  const arrays   = discoverGrammarArrays(src);
  const toInsert = new Map();
  const toUpdate = new Map();
  const toDelete = new Map();
  const warnings = [];

  for (const { target, action, entries } of grammarBlocks) {
    const arrName = GRAMMAR_ARRAY_MAP[target];
    if (!arrName) { warnings.push(`unknown grammar target "${target}" — skipping`); continue; }
    if (!arrays.has(arrName)) { warnings.push(`array "${arrName}" not found in grammar.data.js — skipping`); continue; }
    const evaValues = arrays.get(arrName);

    for (const entry of entries) {
      if (action === 'delete') {
        if (!evaValues.has(entry.eva)) { warnings.push(`eva "${entry.eva}" not found in ${arrName} — skipping delete`); continue; }
        if (!toDelete.has(arrName)) toDelete.set(arrName, []);
        toDelete.get(arrName).push(entry.eva);
      } else if (action === 'update') {
        if (!evaValues.has(entry.eva)) { warnings.push(`eva "${entry.eva}" not found in ${arrName} — skipping update`); continue; }
        if (!toUpdate.has(arrName)) toUpdate.set(arrName, []);
        toUpdate.get(arrName).push(entry);
      } else {
        if (evaValues.has(entry.eva)) { warnings.push(`eva "${entry.eva}" already exists in ${arrName} — skipping`); continue; }
        if (!toInsert.has(arrName)) toInsert.set(arrName, []);
        toInsert.get(arrName).push(entry);
      }
    }
  }

  for (const w of warnings) console.warn(`⚠ ${w}`);

  // Insert new entries before closing `];` of each target array
  const insertResults = new Map();
  if (toInsert.size) {
    const lines = src.split('\n');
    const out   = [];
    let inArray = false, arrName = '';
    for (const line of lines) {
      if (!inArray) {
        out.push(line);
        if (line.trimEnd().endsWith('[')) {
          const m = line.match(/export const (\w+)/);
          if (m) { inArray = true; arrName = m[1]; }
        }
      } else {
        if (line.trim() === '];') {
          if (toInsert.has(arrName)) {
            for (const entry of toInsert.get(arrName)) out.push(formatGrammarEntry(entry));
            insertResults.set(arrName, toInsert.get(arrName).length);
          }
          out.push(line); inArray = false; arrName = '';
        } else {
          out.push(line);
        }
      }
    }
    src = out.join('\n');
  }

  // Update existing entries in-place
  const updateResults = new Map();
  for (const [arrName, entries] of toUpdate) {
    for (const entry of entries) {
      const { src: newSrc, updated } = updateGrammarEntryInSrc(src, arrName, entry);
      src = newSrc;
      if (updated) {
        if (!updateResults.has(arrName)) updateResults.set(arrName, []);
        updateResults.get(arrName).push(entry);
      } else {
        console.warn(`⚠ Could not update "${entry.eva}" in ${arrName} — no matching fields found`);
      }
    }
  }

  // Delete entries
  const deleteResults = new Map();
  for (const [arrName, evaList] of toDelete) {
    for (const eva of evaList) {
      const { src: newSrc, deleted } = deleteGrammarEntryInSrc(src, arrName, eva);
      src = newSrc;
      if (deleted) {
        if (!deleteResults.has(arrName)) deleteResults.set(arrName, []);
        deleteResults.get(arrName).push(eva);
      } else {
        console.warn(`⚠ Could not delete "${eva}" from ${arrName} — not found`);
      }
    }
  }

  return { src, insertResults, toInsert, updateResults, deleteResults, warnings };
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN
// ═══════════════════════════════════════════════════════════════════════════════

const fileArg = process.argv.slice(2).find(a => !a.startsWith('--'));
if (!fileArg) {
  console.error('Usage: node scripts/import-audit.js <audit.txt> [--write]');
  process.exit(1);
}

let text;
try { text = readFileSync(resolve(process.cwd(), fileArg), 'utf-8'); }
catch (e) { console.error(`Cannot read "${fileArg}": ${e.message}`); process.exit(1); }

// Werte werden unverändert übernommen — deutsche Anführungszeichen („…“) sind in den
// Datendateien Standard; Escaping übernehmen die fmt*-Funktionen.

// Each extracted block may contain multiple TARGET sections separated by `---`.
// Split and group them so each type is processed in one pass.
const blocks  = extractBlocks(text);
let   hasWork = false;

for (const block of blocks) {
  const groups = splitIntoGroups(block);

  for (const { type, content } of groups) {
    hasWork = true;

    // ── Folio ──────────────────────────────────────────────────────────────
    if (type === 'folio') {
      const raw    = parseFolioBlock(content);
      const result = applyFolioEntry(raw);
      if (result.errors.length) {
        for (const e of result.errors) console.warn(`⚠ folio ${raw.folio ?? '?'}: ${e}`);
        continue;
      }
      if (result.action === 'delete') {
        const removed = result.removed ?? [];
        if (DRY) {
          if (removed.length) console.log(`folio: would remove field(s) from ${result.slug}.json: ${removed.join(', ')}`);
          else                console.log(`folio: nothing to remove from ${result.slug}.json (fields not present)`);
        } else {
          writeFileSync(result.path, JSON.stringify(result.result, null, 2) + '\n', 'utf-8');
          if (removed.length) console.log(`folio: removed field(s) from ${result.slug}.json: ${removed.join(', ')}`);
          else                console.log(`folio: no fields removed from ${result.slug}.json`);
        }
      } else {
        if (DRY) {
          console.log(`folio: would write ${result.slug}.json`);
          console.log('  fields:', Object.keys(result.result).filter(k => k !== 'transcriptions').join(', '));
        } else {
          writeFileSync(result.path, JSON.stringify(result.result, null, 2) + '\n', 'utf-8');
          console.log(`folio: wrote ${result.slug}.json`);
        }
      }
    }

    // ── Lexicon ────────────────────────────────────────────────────────────
    if (type === 'lexicon') {
      const lexBlocks = parseLexiconBlock(content);
      const { src, done, byTarget, aliasToAdd, updateResults, deleteResults, aliasDeleteResults } = applyLexiconBlocks(lexBlocks);

      for (const [target, entries] of byTarget) {
        const count = done.get(target) ?? 0;
        if (DRY) {
          console.log(`lexicon: would add ${count} entry/entries to ${target}:`);
          for (const e of entries) console.log('  ' + formatLexEntry(e));
        } else {
          console.log(`lexicon: added ${count} entry/entries to ${target}`);
        }
      }
      for (const [target, entries] of updateResults) {
        if (DRY) {
          console.log(`lexicon: would update ${entries.length} entry/entries in ${target}:`);
          for (const e of entries) {
            const { eva, ...fields } = e;
            console.log(`  "${eva}": ${Object.keys(fields).join(', ')}`);
          }
        } else {
          console.log(`lexicon: updated ${entries.length} entry/entries in ${target}: ${entries.map(e => e.eva).join(', ')}`);
        }
      }
      for (const [target, evaList] of deleteResults) {
        if (DRY) {
          console.log(`lexicon: would delete ${evaList.length} entry/entries from ${target}: ${evaList.join(', ')}`);
        } else {
          console.log(`lexicon: deleted ${evaList.length} entry/entries from ${target}: ${evaList.join(', ')}`);
        }
      }
      if (aliasToAdd.length) {
        if (DRY) {
          console.log(`lexicon: would add ${aliasToAdd.length} alias(es):`);
          for (const { eva, aliasFor } of aliasToAdd) console.log(`  "${eva}" → "${aliasFor}"`);
        } else {
          console.log(`lexicon: added ${aliasToAdd.length} alias(es): ${aliasToAdd.map(a => a.eva).join(', ')}`);
        }
      }
      if (aliasDeleteResults.length) {
        if (DRY) {
          console.log(`lexicon: would delete ${aliasDeleteResults.length} alias(es): ${aliasDeleteResults.join(', ')}`);
        } else {
          console.log(`lexicon: deleted ${aliasDeleteResults.length} alias(es): ${aliasDeleteResults.join(', ')}`);
        }
      }
      if (!DRY) writeFileSync(LEXICON_PATH, src, 'utf-8');
    }

    // ── Rules ──────────────────────────────────────────────────────────────
    if (type === 'rules') {
      const parsed = parseRulesBlock(content);
      const { src, validNew, updateResults, deleteResults } = applyRulesBlocks(parsed);

      if (validNew.length) {
        if (DRY) {
          console.log(`rules: would add ${validNew.length} new rule(s):`);
          for (const r of validNew) console.log('  ' + r.id + ' — ' + (r.focus ?? ''));
        } else {
          console.log(`rules: added ${validNew.length} new rule(s): ${validNew.map(r => r.id).join(', ')}`);
        }
      }
      for (const { id, fields } of updateResults) {
        const fieldList = Object.keys(fields).join(', ');
        if (DRY) console.log(`rules: would update ${id} (${fieldList}): ${Object.values(fields).join(' | ')}`);
        else      console.log(`rules: updated ${id} (${fieldList})`);
      }
      for (const id of deleteResults) {
        if (DRY) console.log(`rules: would delete ${id}`);
        else      console.log(`rules: deleted ${id}`);
      }

      if (!DRY) writeFileSync(RULES_PATH, src, 'utf-8');
    }

    // ── Open Problem ──────────────────────────────────────────────────────
    if (type === 'open-problem') {
      const parsed = parseOpenProblemBlock(content);
      const { src, updateResults, newResults } = applyOpenProblemBlocks(parsed);

      if (DRY) {
        for (const id of newResults) console.log(`open-problem: would add new ${id}`);
        for (const { id, fields } of updateResults) {
          console.log(`open-problem: would update ${id} (${fields.join(', ')})`);
        }
      } else {
        for (const id of newResults) console.log(`open-problem: added new ${id}`);
        for (const { id, fields } of updateResults) {
          console.log(`open-problem: updated ${id} (${fields.join(', ')})`);
        }
        if (updateResults.length || newResults.length) writeFileSync(OPEN_PROBLEMS_PATH, src, 'utf-8');
      }
    }

    // ── Grammar ───────────────────────────────────────────────────────────
    if (type === 'grammar') {
      const grammarBlocks = parseGrammarBlock(content);
      const { src, toInsert, insertResults, updateResults, deleteResults } = applyGrammarBlocks(grammarBlocks);

      for (const [arrName, count] of insertResults) {
        const entries = toInsert.get(arrName) ?? [];
        if (DRY) {
          console.log(`grammar: would add ${count} entry/entries to ${arrName}:`);
          for (const e of entries) console.log('  ' + formatGrammarEntry(e));
        } else {
          console.log(`grammar: added ${count} entry/entries to ${arrName}`);
        }
      }
      for (const [arrName, entries] of updateResults) {
        if (DRY) {
          console.log(`grammar: would update ${entries.length} entry/entries in ${arrName}:`);
          for (const e of entries) {
            const { eva, ...fields } = e;
            console.log(`  "${eva}": ${Object.keys(fields).join(', ')}`);
          }
        } else {
          console.log(`grammar: updated ${entries.length} entry/entries in ${arrName}: ${entries.map(e => e.eva).join(', ')}`);
        }
      }
      for (const [arrName, evaList] of deleteResults) {
        if (DRY) {
          console.log(`grammar: would delete ${evaList.length} entry/entries from ${arrName}: ${evaList.join(', ')}`);
        } else {
          console.log(`grammar: deleted ${evaList.length} entry/entries from ${arrName}: ${evaList.join(', ')}`);
        }
      }
      if (!DRY) writeFileSync(GRAMMAR_DATA_PATH, src, 'utf-8');
    }

    // ── Backtest ────────────────────────────────────────────────────────────
    if (type === 'backtest') {
      const parsed = parseBacktestBlock(content);
      const { src, toAdd, updateResults, deleteResults, checkResults } = applyBacktestEntries(parsed);
      const anyChange = toAdd.length || updateResults.length || deleteResults.length || checkResults?.length;

      if (DRY) {
        if (toAdd.length) {
          console.log(`backtest: would add ${toAdd.length} Type-II entry/entries:`);
          for (const e of toAdd) console.log(`  "${e.pred}" — ${e.heb}`);
        }
        if (updateResults.length) {
          console.log(`backtest: would update ${updateResults.length} Type-II entry/entries:`);
          for (const e of updateResults) console.log(`  "${e.pred}"`);
        }
        if (deleteResults.length) {
          console.log(`backtest: would delete ${deleteResults.length} Type-II entry/entries: ${deleteResults.join(', ')}`);
        }
        if (checkResults?.length) {
          console.log(`backtest: would add checks to ${checkResults.length} entry/entries: ${checkResults.join(', ')}`);
        }
      } else {
        if (anyChange) writeFileSync(BACKTEST_PATH, src, 'utf-8');
        if (toAdd.length) {
          console.log(`backtest: added ${toAdd.length} Type-II entry/entries: ${toAdd.map(e => e.pred).join(', ')}`);
        }
        if (updateResults.length) {
          console.log(`backtest: updated ${updateResults.length} Type-II entry/entries: ${updateResults.map(e => e.pred).join(', ')}`);
        }
        if (deleteResults.length) {
          console.log(`backtest: deleted ${deleteResults.length} Type-II entry/entries: ${deleteResults.join(', ')}`);
        }
        if (checkResults?.length) {
          console.log(`backtest: added checks to ${checkResults.length} entry/entries: ${checkResults.join(', ')}`);
        }
      }
    }
  }
}

if (!hasWork) {
  console.error('No recognizable audit blocks found. Expected TARGET: FOLIO <id> / STEM_WORDS / PREF_* / SYNTAX_* / ALIAS / RULES / R* / GRAMMAR_* / BACKTEST / OPEN_PROBLEMS / OP* blocks.');
  process.exit(1);
}

if (FORMAT_WARNINGS) {
  console.warn(`\n⚠ ${FORMAT_WARNINGS} Format-Warnung(en) — Audit-Blöcke prüfen (siehe AUDIT_ARCHIVE.md).`);
  process.exitCode = 1;
}
if (DRY) console.log('\n=== DRY RUN — pass --write to apply ===');
else      console.log('\nDone. Run "node scripts/sort-lexicon.js --write" to sort lexicon entries.');

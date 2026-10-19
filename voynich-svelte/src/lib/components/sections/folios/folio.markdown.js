import { FOLIO_PAGES } from './folio.data.js';
import { ST_LABEL } from './folio-register.data.js';
import { findQuire, trUrl, deriveParagraphInfo, deriveTotusNote, compareRuleIds } from '$lib/eva-utils.js';
import { computeFolioReadability } from '$lib/lexicon-lookup.js';
import { MORPH_LABELS } from './folio-register.data.js';
import { pick } from '$lib/i18n/messages.js';

const _folioModules = import.meta.glob('../../../folios/*.json', { eager: true });

/** @param {string} slug e.g. "f001r" */
export function getFolioData(slug) {
  const key = Object.keys(_folioModules).find(k => k.endsWith(`/${slug}.json`));
  const mod = key ? /** @type {any} */ (_folioModules[key]) : null;
  return mod ? (mod.default ?? mod) : null;
}

/** @param {any} data */
function deriveStatus(data) {
  if (!data) return null;
  if (data.iconographic) return 'confirmed';
  return 'partial';
}

/** @param {string} slug e.g. "f001v" → "f1v" */
export function slugToFolioId(slug) {
  const m = slug.match(/^f0*(\d+)(.*)$/);
  return m ? `f${parseInt(m[1])}${m[2]}` : slug;
}

/** @param {string} slug e.g. "f1v" → "f001v", "fros" → "fRos" */
export function expandFolioSlug(slug) {
  const m = slug.match(/^f0*(\d+)(.*)$/);
  if (m) return `f${m[1].padStart(3, '0')}${m[2]}`;
  // Non-numeric page IDs ("fRos"): resolve to the JSON file name case-insensitively.
  const suffix = `/${slug.toLowerCase()}.json`;
  const key = Object.keys(_folioModules).find(k => k.toLowerCase().endsWith(suffix));
  return key ? key.slice(key.lastIndexOf('/') + 1, -'.json'.length) : slug;
}

/** @param {string} folioId @param {any} data */
export function generateFolioMarkdown(folioId, data) {
  const quire = findQuire(folioId, FOLIO_PAGES);
  const tr = quire ? trUrl(folioId, quire.q) : null;
  const lines = [];

  lines.push(`# Folio ${folioId} — Voynich-Manuskript`);
  lines.push('');

  const status = deriveStatus(data);
  const meta = [];
  if (status) meta.push(`**Status:** ${ST_LABEL[status]}`);
  if (data?.registerType) meta.push(`**Register-Typ:** ${data.registerType}`);
  if (data?.languageClass) meta.push(`**Sprach-Klasse:** ${data.languageClass}`);
  if (data?.writerHand !== undefined) meta.push(`**Schreiber-Hand:** ${data.writerHand}`);
  if (data?.scanUrl) meta.push(`**Scan:** [Beinecke Digital Library](${data.scanUrl})`);
  if (tr) meta.push(`**Transkription:** [Voynich.nu](${tr})`);
  for (const item of meta) lines.push(`- ${item}`);

  const readability = computeFolioReadability(data);
  if (readability) {
    lines.push(`- **Lesbarkeit:** ${readability.pct} % (${readability.known}/${readability.total} Tokens)`);
  }

  const analysis = data?.analysis;
  if (analysis) {
    lines.push('');
    lines.push('---');
    lines.push('');
    lines.push('## Analyse');
    lines.push('');
    if (analysis.contentLabel) lines.push(`- **Inhalt:** ${analysis.contentLabel}`);
    if (analysis.botanicalId) lines.push(`- **Botanische ID:** *${analysis.botanicalId}*`);
    if (analysis.alternatives?.length) {
      lines.push(`- **Alternativen:** ${analysis.alternatives.map((/** @type {any} */ a) => `*${a.taxon}*`).join(', ')}`);
    }
    if (analysis.petersenRef) lines.push(`- **Petersen:** ${analysis.petersenRef}`);
    if (analysis.pharmacology) lines.push(`- **Pharmakologie:** ${analysis.pharmacology}`);
    if (analysis.signals) { lines.push(''); lines.push(`**Signale:** ${analysis.signals}`); }
    if (analysis.confidenceStars) lines.push(`**Konfidenz:** ${analysis.confidenceStars}`);
  }

  const ico = data?.iconographic;
  if (ico) {
    lines.push('');
    lines.push('---');
    lines.push('');
    const ruleIds = ico.rules ? Object.keys(ico.rules).sort(compareRuleIds) : [];
    lines.push('## Ikonographischer & Layout-Abgleich');
    lines.push('');
    if (ruleIds.length) {
      lines.push('**Regeln:**');
      for (const id of ruleIds) {
        lines.push(`- **${id}:** ${ico.rules[id]}`);
      }
      lines.push('');
    }

    if (ico.illustrationType) {
      lines.push(`- **Illustrationstyp:** ${ico.illustrationType}`);
      lines.push('');
    }

    if (ico.plantMorphology) {
      lines.push('**Pflanzenmorphologie:**');
      for (const [key, val] of Object.entries(ico.plantMorphology)) {
        const label = pick(MORPH_LABELS[key] ?? key.toUpperCase(), 'de');
        lines.push(`- **${label}:** ${val}`);
      }
      lines.push('');
    }

    const layoutText = [ico.layoutStructure, deriveTotusNote(ico.textFreeZones)].filter(Boolean).join(' ');
    if (layoutText) {
      lines.push('**Layout-Struktur:**');
      lines.push(layoutText);
      lines.push('');
    }

    if (ico.r60) {
      const r60 = ico.r60;
      lines.push(`**R60:** ${r60.applicable ? 'aktiv' : 'nicht aktiv'} — ${r60.note}`);
    }
  }

  // Transcription consensus
  const paragraphs = data?.transcriptions?.paragraphs;
  if (paragraphs) {
    lines.push('');
    lines.push('---');
    lines.push('');
    lines.push('## Transkription (Mehrheitskonsens)');
    lines.push('');
    for (const [para, variants] of Object.entries(paragraphs)) {
      const info = deriveParagraphInfo(para, variants);
      const line = info.tokens.map(t => {
        let w = t.word;
        for (const m of t.postMarkers) {
          if (m === 'lineEnd') w += '-';
          else if (m === 'colophon') w += '=';
          else if (m === 'plant') w += '{plant}';
        }
        return w;
      }).join('.');
      lines.push(`- **${para}:** \`${line}\``);
    }
  }

  return lines.join('\n');
}

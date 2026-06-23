import { FOLIO_PAGES } from './folio.data.js';

const _folioModules = import.meta.glob('../../../folios/*.json', { eager: true });

/** @param {string} slug e.g. "f001r" */
export function getFolioData(slug) {
  const key = Object.keys(_folioModules).find(k => k.endsWith(`/${slug}.json`));
  return key ? /** @type {any} */ (_folioModules[key]) : null;
}

const MORPH_LABELS = /** @type {Record<string,string>} */ ({
  radix:       'RADIX',
  caulis:      'CAULIS',
  folia:       'FOLIA',
  flosFructus: 'FLOS/FRUCTUS',
  coloring:    'Färbung',
});

const ST_LABEL = /** @type {Record<string,string>} */ ({
  done:      'übersetzt',
  confirmed: 'analysiert',
  partial:   'transkribiert',
});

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

/** @param {string} slug e.g. "f1v" → "f001v" */
export function expandFolioSlug(slug) {
  const m = slug.match(/^f0*(\d+)(.*)$/);
  if (!m) return slug;
  return `f${m[1].padStart(3, '0')}${m[2]}`;
}

/** @param {string} folioId @param {string} quire */
function trUrl(folioId, quire) {
  const m = folioId.match(/^f(\d+)(.*)$/);
  if (!m) return null;
  return `https://voynich.nu/${quire}/f${m[1].padStart(3, '0')}${m[2]}_tr.txt`;
}

/** @param {string} folioId */
function findQuire(folioId) {
  for (const q of FOLIO_PAGES) {
    if (q.pages.includes(folioId)) return q;
  }
  return null;
}

/** @param {string} folioId @param {any} data */
export function generateFolioMarkdown(folioId, data) {
  const quire = findQuire(folioId);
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
    const rules = ico.rules?.length ? ` (${ico.rules.join(' / ')})` : '';
    lines.push(`## Ikonographischer & Layout-Abgleich${rules}`);
    lines.push('');

    if (ico.illustrationType) {
      lines.push(`- **Illustrationstyp:** ${ico.illustrationType}`);
      lines.push('');
    }

    if (ico.plantMorphology) {
      lines.push('**Pflanzenmorphologie:**');
      for (const [key, val] of Object.entries(ico.plantMorphology)) {
        const label = MORPH_LABELS[key] ?? key.toUpperCase();
        lines.push(`- **${label}:** ${val}`);
      }
      lines.push('');
    }

    if (ico.layoutStructure) {
      lines.push('**Layout-Struktur:**');
      lines.push(ico.layoutStructure);
      lines.push('');
    }

    if (ico.r60) {
      const r60 = ico.r60;
      lines.push(`**R60:** ${r60.applicable ? 'aktiv' : 'nicht aktiv'} — ${r60.note}`);
    }
  }

  return lines.join('\n');
}

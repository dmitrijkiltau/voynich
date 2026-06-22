export const GRAMMAR_RULES_CONTENT = {
  title: 'Grammatikregeln',
  introHtml: (/** @type {number} */ total, /** @type {number} */ validated, /** @type {number} */ fiveStars) => {
    const candidates = total - validated;
    const ratio = candidates > 0 ? (validated / candidates).toFixed(2).replace('.', ',') : '—';
    return `${total} Regeln gesamt: <strong>${validated} validiert</strong> (≥ 2 unabhängige Belege) + <strong>${candidates} Kandidaten</strong>${fiveStars ? ` · ${fiveStars} Regeln ★★★★★` : ''} · Verhältnis ${ratio}:1 (Ziel ≥ 1,5:1).`;
  },
  changelogTitle: 'Aufstufungen & Absorptionen — Versionshistorie',
  columns: {
    id:         '#',
    focus:      'Regelfokus & Name',
    syntax:     'Formale Syntax / Bedingung',
    folios:     'Belegte Folios',
    evidence:   'Empirische Evidenz',
    confidence: 'Konf.',
  },
};

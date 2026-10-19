/**
 * Bilingual grammar-rules chrome (section title, intro, column labels), shared
 * by the rules table and the rule detail page. Resolve per-locale via
 * {@link grammarRulesContent}.
 */
export const GRAMMAR_RULES_CONTENT = {
  de: {
    title: 'Grammatikregeln',
    introHtml: (/** @type {number} */ total, /** @type {number} */ validated, /** @type {number} */ fiveStars) => {
      const candidates = total - validated;
      const ratio = candidates > 0 ? (validated / candidates).toFixed(2).replace('.', ',') : '—';
      return `${total} Regeln gesamt: <strong>${validated} validiert</strong> (≥ 2 unabhängige Belege) + <strong>${candidates} Kandidaten</strong>${fiveStars ? ` · ${fiveStars} Regeln ★★★★★` : ''} · Verhältnis ${ratio}:1 (Ziel ≥ 1,5:1).`;
    },
    columns: {
      id:         '#',
      focus:      'Regelfokus & Name',
      syntax:     'Formale Syntax / Bedingung',
      folios:     'Belegte Folios',
      evidence:   'Empirische Evidenz',
      confidence: 'Konf.',
    },
  },
  en: {
    title: 'Grammar rules',
    introHtml: (/** @type {number} */ total, /** @type {number} */ validated, /** @type {number} */ fiveStars) => {
      const candidates = total - validated;
      const ratio = candidates > 0 ? (validated / candidates).toFixed(2) : '—';
      return `${total} rules in total: <strong>${validated} validated</strong> (≥ 2 independent attestations) + <strong>${candidates} candidates</strong>${fiveStars ? ` · ${fiveStars} rules ★★★★★` : ''} · ratio ${ratio}:1 (target ≥ 1.5:1).`;
    },
    columns: {
      id:         '#',
      focus:      'Rule focus & name',
      syntax:     'Formal syntax / condition',
      folios:     'Attested folios',
      evidence:   'Empirical evidence',
      confidence: 'Conf.',
    },
  },
};

/**
 * Resolve the grammar-rules chrome for the active locale.
 * @param {'en'|'de'} [locale]
 * @returns {typeof GRAMMAR_RULES_CONTENT.en}
 */
export function grammarRulesContent(locale = 'de') {
  return GRAMMAR_RULES_CONTENT[locale] ?? GRAMMAR_RULES_CONTENT.de;
}

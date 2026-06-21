const _folioModules = /** @type {Record<string, any>} */ (
  import.meta.glob('../../../folios/*.json', { eager: true })
);

export const FOLIOS = Object.entries(_folioModules)
  .filter(([, m]) => (m.default ?? m).analysis?.contentLabel)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([, m]) => {
    const d = /** @type {any} */ (m.default ?? m);
    return {
      folio:  d.folio,
      plant:  d.analysis.contentLabel,
      signal: d.analysis.signals,
      confidenceStars:  d.analysis.confidenceStars,
    };
  });

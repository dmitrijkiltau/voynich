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
      // The archive keeps the original label where it carried a reading of the archived model.
      plant:  d.archive?.contentLabel ?? d.analysis.contentLabel,
      signal: d.archive?.signals ?? '–',
      confidenceStars:  d.analysis.confidenceStars,
    };
  });

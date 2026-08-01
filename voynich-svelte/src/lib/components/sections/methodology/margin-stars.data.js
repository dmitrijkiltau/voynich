export const STAR_TYPES = [
  { type: 'Rot gefüllt', morph: 'Gefüllte Zacken und Mitte', fn: 'Falleröffnung / Akutphase', confidenceStars: 3 },
  { type: 'Beige gefüllt', morph: 'Gefüllte Zacken und Mitte', fn: 'Zweite Foliohälfte (ab P.27 f103r); schwerste Fälle', confidenceStars: 2 },
  { type: 'Leer', morph: 'Hohle Mitte, Umrandung', fn: 'Krisenphase / Verlauf (sheol-Vokabular häufig)', confidenceStars: 3 },
  { type: 'Punkt', morph: 'Kleiner Mittelpunkt', fn: 'Abschlussnotiz / Prognose (stärkstes sheol·chalal)', confidenceStars: 3 },
  { type: 'Rot gefüllte Mitte', morph: 'Zacken leer, Mitte rot', fn: 'Falleröffnung / Akutphase (Zacken leer)', confidenceStars: 3 },
  { type: 'Beige gefüllte Mitte', morph: 'Zacken leer, Mitte beige', fn: 'Zweite Foliohälfte (ab P.27 f103r); schwerste Fälle (Zacken leer)', confidenceStars: 2 },
  { type: 'Rot gefüllte Mitte, Punkt', morph: 'Zacken leer, Mitte rot, Punkt', fn: 'Falleröffnung mit Prognose-Abschluss (Zacken leer)', confidenceStars: 3 },
  { type: 'Beige gefüllte Mitte, Punkt', morph: 'Zacken leer, Mitte beige, Punkt', fn: 'Schwerste Fälle mit Prognose-Abschluss (ab P.27 f103r, Zacken leer)', confidenceStars: 2 },
  { type: 'Sonderstern', morph: 'Mit Schleife', fn: 'Registerabschluss (f103r P.52, f114v P.1)', confidenceStars: 3 },
  { type: '6-Zacken (Quire H)', morph: '6-zackig, goldfarben, kein Kern', fn: 'Block 1: allgemeines Sternen-Register (f58r P.1–P.15)', confidenceStars: 3 },
  { type: '7-Zacken + Kern (Quire H)', morph: '7-zackig, goldfarben, kleiner Kern', fn: 'Block 2: Planetenreihe — 7 klassische Planeten (f58r P.16–P.25)', confidenceStars: 3 },
  { type: '8-Zacken + Kern (Quire H)', morph: '8-zackig, goldfarben, größerer Kern', fn: 'Block 3: Fixsternkatalog / op-Koordinatenformat — R48 (f58r P.26–P.40)', confidenceStars: 3 },
];

export const FOLIOS = [
  { folio: 'f103r/v', principle: 'Spärlich (19/54 Para.); sternlos = positiver Ausgang', note: 'Inclusio P.1↔P.52; beige Zone ab P.27' },
  { folio: 'f116r', principle: 'Regelmäßige ~3er-Gruppen (P.1–P.30); danach sternlose Sektion', note: 'Transkriptor: “End of starred paragraphs”' },
  { folio: 'f114v', principle: 'Strikt alternierend Beige–Rot–Beige–Rot', note: 'Paarstruktur; Schleifenlänge als zweite Dimension' },
  { folio: 'f115r/v', principle: 'Überwiegend 8-zackig mit Schleife', note: 'Stark ch-dominiertes Vokabular — anderes Register' },
  { folio: 'f58r', principle: '3 Randsterne (gold) markieren 3 Textblöcke; je ein Stern über dem ersten Paragraphen des Blocks', note: '6-Zacken (P.1–P.15) · 7-Zacken+Kern (P.16–P.25) · 8-Zacken+Kern (P.26–P.40) — R48' },
];

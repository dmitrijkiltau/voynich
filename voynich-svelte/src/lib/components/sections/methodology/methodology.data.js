export const CONFIDENCE_SCALE = [
  { confidenceStars: 5,    label: 'Gesichert',         criteria: '≥ 10 Folios Mehrheitskonsens, nicht ausschließlich Sprache-B-exklusiv belegt' },
  { confidenceStars: 4,      label: 'Sehr stark',        criteria: 'Typ-I-Anker (Rückwärtstest ✓) · oder Kreuzregister A+B mit erfülltem R43 · oder R43 + ≥ 5 Folios (nicht B-exklusiv) · oder ≥ 10 Folios bei B-exklusiven Wörtern (Deckel)' },
  { confidenceStars: 3,        label: 'Stark',             criteria: 'R43 erfüllt (≥ 2 Folios Mehrheitskonsens) oder R40 v2 + R41 erfüllt' },
  { confidenceStars: 3, starSuffix: ' Kand.',  label: 'Stark-Kandidat',    criteria: 'R40 erfüllt (Basiswurzel ≥ 4 Konsonanten) + R41 (Präfixstruktur), R43 ausstehend' },
  { confidenceStars: 2,          label: 'Möglich',           criteria: 'Mindestens ein Korpustreffer, aber R43/R40+R41 nicht erfüllt' },
  { confidenceStars: 1,            label: 'Spekulativ',        criteria: 'Erste Hypothese, kein Korpustreffer' },
];

export const ANCHOR_FOLIOS = [
  {
    folio: 'f57r',
    subtitle: 'Stärkstes Einzelfolio',
    desc: 'Quire 8, Sprache B, Hand 2. Botanisch-pharmazeutisches Folio. Enthält die stärkste Einzelsequenz:',
    eva: 'sar · al · daiindy',
    heb: 'שַׂר עַל דִּין דִּי',
    gloss: '„Arzt über das Urteil dessen.“',
  },
  {
    folio: 'f103r',
    subtitle: 'Höchste Lexikondichte',
    desc: 'Quire 20, Sprache B. 54 Paragraphen reiner Prosatext mit der höchsten Konzentration bestätigter Wörter und den vollständigsten übersetzten Sätzen.',
    eva: null,
    heb: null,
    gloss: null,
  },
  {
    folio: 'f58r',
    subtitle: 'Erster astronomischer Stresstest',
    desc: 'Quire H (Beinecke VIII), Sprache A. Erster analysierter Nicht-Botanical-Folio. Beweist semantische Invarianz des Mappings über Register hinweg — alle Ankerwörter behalten ihre Bedeutungen ohne Ad-hoc-Anpassung:',
    eva: 'ytor · ar · alom',
    heb: 'יְ+תֹּ+אוֹר · אֹר · עָלוֹם',
    gloss: '„er wird erleuchten — Licht — in der Welt.“ (f58r P.30 — R43-Bestätigung für ytor ★★★★)',
  },
  {
    folio: 'f71r–f72r2',
    subtitle: 'Erstes vollständiges Zodiak-Register',
    desc: 'Quire K (Beinecke XI), Sprache B-dominant. Zodiak-Tetraptychon bK1: 4 Panels, 75 Sternlabeln, 12/12 Ankerwörter bestätigt (100 %). Erste Bestätigung von R50 ★★★★ und R52a ★★★★ im Zodiak-Register. R19/R35-Intensivierung erstmals im Zodiak belegt:',
    eva: 'otam · otam · chotam',
    heb: 'אוֹת+אָם · אוֹת+אָם · כֹּ+אוֹת+אָם',
    gloss: '„Zeichen der Mutter — Zeichen der Mutter — wie das Zeichen der Mutter.“ (f72r1 R1 — R35-Dreistufenschema ★★★)',
  },
];

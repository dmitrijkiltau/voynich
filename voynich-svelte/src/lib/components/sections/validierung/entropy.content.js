/** Bilingual texts of the entropy check; the figures are in entropy.data.js. */
export const ENTROPY_CONTENT = {
  de: {
    title: 'Konditionalentropie H2 (OP3-Audit)',
    intro:
      'H2 misst, wie stark ein Zeichen das nächste festlegt. Das Manuskript liegt unter jedem natürlichsprachigen Vergleichstext; so niedrig kommt nur eine verbose Chiffre (Naibbe). Das spricht für einen Kodierungsschritt, nicht für eine bestimmte Sprache. <a href="/validierung?check=open-problems">OP3</a>',
    headline: [
      { value: '2,122 bit', label: 'Voynich H-Layer H2' },
      { value: '3,338 bit', label: 'WLC Hebr. vokalisiert (Niqqud) H2' },
      { value: '3,896 bit', label: 'WLC Hebr. unvokalisiert H2' },
      { value: '2,00–2,03 bit', label: 'Naibbe-Chiffre H2, lat. und hebr. Klartext' },
    ],
    chart: {
      axis: 'Entropie (bit)',
      aria: 'H1 und H2 je Korpus: Voynich-H2 liegt deutlich unter allen semitischen Referenzen und unter allen natürlichsprachigen Kontrollen; nur das Chiffre-Modell Naibbe liegt darunter, mit lateinischem wie mit hebräischem Klartext',
      corpora: {
        voynich: 'Voynich',
        wlc: 'WLC (Hebr./Aram.)',
        medieval: 'Mischne Tora',
        targum: 'Targum Onkelos',
        arabic: 'Arabisch (arab./hebr. Schrift)',
        cipher: 'Chiffre-Modell (Naibbe)',
        control: 'Kontrollen (Generator, Lat., Hawaii., Griech.)',
      },
      measures: { h1: 'H1 (Unigramm)', h2: 'H2 (konditional)' },
    },
    stats: {
      title: 'Kennzahlen',
      columns: ['Korpus', 'Alphabet', 'H1 (bit)', 'H2 (bit)'],
      note: 'H1 und H2 sind nur mit der Alphabetgröße vergleichbar: Unter den natürlichen Sprachen kommt Hawaiisch mit 21 Zeichen am nächsten (Voynich 22, vokalisiertes Hebräisch 46). Vokalisierung senkt H2, erklärt den Abstand aber nicht.',
    },
    methodNote:
      'H(cᵢ|cᵢ₋₁), nur wortintern. „Vokalisiert“: Konsonanten mit Vokalpunkten, ohne Kantillation (mit ihr ist der Effekt kleiner: 0,21 statt 0,56 bit). Targum Onkelos vokalisiert, Mischne Tora unvokalisiert; Arabisch ohne Harakat, Judäo-Arabisch ohne diakritischen Geresch. Latein in Kleinbuchstaben, Griechisch ohne Akzente und Hauchzeichen, Naibbe-Chiffretext in EVA-Zeichen.',
    reproduction: {
      title: 'Reproduktion & Quellen',
      downloadLabel: 'Toolkit herunterladen (.zip)',
      downloadNote: 'Skripte, README und Lizenzhinweise; nur die Python-Standardbibliothek. Referenzkorpora (per Skript) und Voynich-Transkription sind nicht enthalten.',
      sourcesTitle: 'Referenzkorpora',
    },
    api: {
      toolkitName: 'Entropie-Toolkit',
      toolkitNote: 'Reproduzierbare Analyse (op3_entropy_test.py); Referenzkorpora nicht enthalten, Download per Skript (fetch_wlc.py, fetch_extra.py), siehe Toolkit-README.',
    },
  },
  en: {
    title: 'Conditional entropy H2 (OP3 audit)',
    intro:
      'H2 measures how strongly one character determines the next. The manuscript lies below every natural-language comparison text; only a verbose cipher (Naibbe) gets that low. This points to an encoding step, not to a particular language. <a href="/validation?check=open-problems">OP3</a>',
    headline: [
      { value: '2.122 bit', label: 'Voynich H layer H2' },
      { value: '3.338 bit', label: 'WLC Hebr. vocalized (niqqud) H2' },
      { value: '3.896 bit', label: 'WLC Hebr. unvocalized H2' },
      { value: '2.00–2.03 bit', label: 'Naibbe cipher H2, Latin and Hebrew plaintext' },
    ],
    chart: {
      axis: 'Entropy (bit)',
      aria: 'H1 and H2 per corpus: the Voynich H2 lies clearly below all Semitic references and all natural-language controls; only the Naibbe cipher model lies lower, with Latin and with Hebrew plaintext',
      corpora: {
        voynich: 'Voynich',
        wlc: 'WLC (Hebr./Aram.)',
        medieval: 'Mishneh Torah',
        targum: 'Targum Onkelos',
        arabic: 'Arabic (Arabic/Hebrew script)',
        cipher: 'Cipher model (Naibbe)',
        control: 'Controls (generator, Latin, Hawaiian, Greek)',
      },
      measures: { h1: 'H1 (unigram)', h2: 'H2 (conditional)' },
    },
    stats: {
      title: 'Key figures',
      columns: ['Corpus', 'Alphabet', 'H1 (bit)', 'H2 (bit)'],
      note: 'H1 and H2 are comparable only with the alphabet size: among natural languages Hawaiian comes closest, with 21 characters (Voynich 22, vocalized Hebrew 46). Vocalization lowers H2 but does not explain the gap.',
    },
    methodNote:
      'H(cᵢ|cᵢ₋₁), within words only. “Vocalized”: consonants with vowel points, without cantillation (with it the effect is smaller: 0.21 instead of 0.56 bit). Targum Onkelos vocalized, Mishneh Torah unvocalized; Arabic without harakat, Judeo-Arabic without the diacritic geresh. Latin in lower case, Greek without accents and breathings, Naibbe ciphertext in EVA characters.',
    reproduction: {
      title: 'Reproduction and sources',
      downloadLabel: 'Download toolkit (.zip)',
      downloadNote: 'Scripts, README and license notices; Python standard library only. Reference corpora (by script) and Voynich transcription are not included.',
      sourcesTitle: 'Reference corpora',
    },
    api: {
      toolkitName: 'Entropy toolkit',
      toolkitNote: 'Reproducible analysis (op3_entropy_test.py); reference corpora not included, download by script (fetch_wlc.py, fetch_extra.py), see the toolkit README.',
    },
  },
};

/**
 * Resolve the content for the active locale.
 * @param {'en'|'de'} [locale]
 * @returns {typeof ENTROPY_CONTENT.en}
 */
export function entropyContent(locale = 'de') {
  return ENTROPY_CONTENT[locale] ?? ENTROPY_CONTENT.de;
}

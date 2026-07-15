/* PraxisCheck – Mock-Daten & Storage. Alle Daten sind erfunden. */
'use strict';

const FACHRICHTUNGEN = [
  'Allgemeinmedizin',
  'Zahnmedizin',
  'Kinder- und Jugendmedizin',
  'Orthopädie',
  'Gynäkologie',
  'Dermatologie',
  'Physiotherapie',
  'Ergotherapie',
  'Sonstige',
];

/* ── Die drei Bestands-Praxen ─────────────────────────────────── */

const BASIS_PRAXEN = [
  {
    id: 'hausarzt-weber',
    name: 'Hausarztpraxis Dr. Weber & Kollegen',
    fach: 'Allgemeinmedizin',
    inhaber: 'Dr. med. Claudia Weber',
    strasse: 'Lindenstraße 12',
    plz: '80331',
    ort: 'München',
    telefon: '089 2311 4470',
    email: 'info@praxis-weber.de',
    website: 'praxis-weber.de',
    gruendung: 1998,
    mitarbeiter: 8,
    raeume: 5,
    umsatz: 720000,
    scheine: 1450,
    notizen: '',
    angelegt: '2026-03-02',
    aktualisiert: '2026-06-28',
    oeffnungszeiten: [
      ['Mo–Do', '08:00–12:00, 14:30–18:00'],
      ['Fr', '08:00–13:00'],
      ['Sa', 'geschlossen'],
    ],
    unterlagen: [
      { name: 'BWA_2024.pdf', typ: 'BWA', datum: '2026-03-02', groesse: 482331 },
      { name: 'Mietvertrag_Lindenstrasse.pdf', typ: 'Mietvertrag', datum: '2026-03-02', groesse: 1204800 },
      { name: 'Personalliste_2025.xlsx', typ: 'Personal', datum: '2026-04-11', groesse: 68412 },
      { name: 'Geraeteliste.pdf', typ: 'Inventar', datum: '2026-04-11', groesse: 233905 },
    ],
    ki: {
      score: 92,
      stand: '2026-06-28',
      zusammenfassung:
        'Etablierte Hausarztpraxis in Münchner Innenstadtlage mit drei Ärzt:innen und fünf MFA. ' +
        'Die BWA 2024 zeigt einen stabilen Jahresumsatz von rund 720.000 € bei solider Kostenquote. ' +
        'Unterlagen sind weitgehend vollständig und in sich konsistent.',
      kennzahlen: [
        ['Umsatz p. a.', '720.000 €'],
        ['Scheine / Quartal', 'ca. 1.450'],
        ['Team', '3 Ärzt:innen, 5 MFA'],
        ['Behandlungsräume', '5'],
      ],
      hinweise: [
        { art: 'warnung', text: 'Mietvertrag läuft zum 31.12.2027 aus – Verlängerungsoption prüfen.' },
        { art: 'info', text: 'Geräteliste zuletzt 04/2026 aktualisiert, Abschreibungen plausibel.' },
      ],
    },
  },
  {
    id: 'zahnarzt-brandt',
    name: 'Zahnarztpraxis Dr. Brandt am Ring',
    fach: 'Zahnmedizin',
    inhaber: 'Dr. med. dent. Tobias Brandt',
    strasse: 'Aachener Straße 201',
    plz: '50931',
    ort: 'Köln',
    telefon: '0221 940 118 0',
    email: 'praxis@zahnarzt-brandt.de',
    website: 'zahnarzt-brandt.de',
    gruendung: 2009,
    mitarbeiter: 7,
    raeume: 4,
    umsatz: 890000,
    scheine: 980,
    notizen: '',
    angelegt: '2026-03-15',
    aktualisiert: '2026-05-19',
    oeffnungszeiten: [
      ['Mo–Fr', '08:30–13:00, 14:00–18:30'],
      ['Sa', 'nach Vereinbarung'],
    ],
    unterlagen: [
      { name: 'Jahresabschluss_2024.pdf', typ: 'Jahresabschluss', datum: '2026-03-15', groesse: 918227 },
      { name: 'QM-Handbuch.pdf', typ: 'Qualitätsmanagement', datum: '2026-03-15', groesse: 2411008 },
      { name: 'Roentgen_Genehmigung.pdf', typ: 'Genehmigung', datum: '2026-03-20', groesse: 145627 },
      { name: 'Arbeitsvertraege_anonymisiert.pdf', typ: 'Personal', datum: '2026-05-19', groesse: 733184 },
    ],
    ki: {
      score: 78,
      stand: '2026-05-19',
      zusammenfassung:
        'Moderne Zahnarztpraxis mit vier Behandlungseinheiten und eigenem Röntgen. Jahresumsatz ' +
        '2024 bei rund 890.000 €, hoher Privatanteil. Für eine vollständige Bewertung fehlt vor ' +
        'allem der Mietvertrag; die Personalunterlagen liegen nur anonymisiert vor.',
      kennzahlen: [
        ['Umsatz p. a.', '890.000 €'],
        ['Scheine / Quartal', 'ca. 980'],
        ['Team', '2 Zahnärzt:innen, 5 ZFA'],
        ['Behandlungseinheiten', '4'],
      ],
      hinweise: [
        { art: 'warnung', text: 'Mietvertrag fehlt – Standortkosten konnten nicht geprüft werden.' },
        { art: 'warnung', text: 'Röntgen-Genehmigung befristet bis 09/2027.' },
        { art: 'info', text: 'QM-Handbuch entspricht aktueller G-BA-Richtlinie.' },
      ],
    },
  },
  {
    id: 'physio-bewegwerk',
    name: 'Physiotherapie Bewegwerk',
    fach: 'Physiotherapie',
    inhaber: 'Jonas Petersen',
    strasse: 'Eppendorfer Weg 84',
    plz: '20259',
    ort: 'Hamburg',
    telefon: '040 4321 887',
    email: 'hallo@bewegwerk.de',
    website: 'bewegwerk.de',
    gruendung: 2016,
    mitarbeiter: 7,
    raeume: 6,
    umsatz: 410000,
    scheine: 2100,
    notizen: '',
    angelegt: '2026-04-08',
    aktualisiert: '2026-07-01',
    oeffnungszeiten: [
      ['Mo–Fr', '07:30–20:00'],
      ['Sa', '09:00–14:00'],
    ],
    unterlagen: [
      { name: 'BWA_Q1-Q4_2024.pdf', typ: 'BWA', datum: '2026-04-08', groesse: 388096 },
      { name: 'Kassenzulassung.pdf', typ: 'Zulassung', datum: '2026-04-08', groesse: 97218 },
      { name: 'Mietvertrag_EppendorferWeg.pdf', typ: 'Mietvertrag', datum: '2026-07-01', groesse: 1044480 },
    ],
    ki: {
      score: 85,
      stand: '2026-07-01',
      zusammenfassung:
        'Wachsende Physiotherapiepraxis in Hamburg-Eimsbüttel mit fünf Therapeut:innen und langen ' +
        'Öffnungszeiten. Umsatz 2024 rund 410.000 €, Auslastung laut BWA konstant hoch. ' +
        'Kassenzulassung und Mietvertrag liegen vor; es fehlt eine aktuelle Personalübersicht.',
      kennzahlen: [
        ['Umsatz p. a.', '410.000 €'],
        ['Behandlungen / Quartal', 'ca. 2.100'],
        ['Team', '5 Therapeut:innen, 2 Rezeption'],
        ['Behandlungsräume', '6'],
      ],
      hinweise: [
        { art: 'info', text: 'Mietvertrag bis 2031 mit Option, Miete unter Marktniveau.' },
        { art: 'warnung', text: 'Personalübersicht fehlt – Teamdaten aus BWA geschätzt.' },
      ],
    },
  },
];

/* ── Beispiel-Unterlagen für den Wizard (Demo ohne eigene Dateien) ── */

const BEISPIEL_UNTERLAGEN = [
  { name: 'BWA_2024_Praxis_Sommer.pdf', groesse: 512204 },
  { name: 'Mietvertrag_Kaiserstrasse.pdf', groesse: 1310720 },
  { name: 'Personaluebersicht_2025.xlsx', groesse: 54211 },
  { name: 'Kassenzulassung_KV-BW.pdf', groesse: 88064 },
];

/* Profil, das die „KI" aus den Beispiel-Unterlagen extrahiert */
const BEISPIEL_PROFIL = {
  name: 'Kinder- und Jugendarztpraxis Dr. Sommer',
  fach: 'Kinder- und Jugendmedizin',
  inhaber: 'Dr. med. Julia Sommer',
  strasse: 'Kaiserstraße 47',
  plz: '79098',
  ort: 'Freiburg im Breisgau',
  telefon: '0761 555 210',
  email: 'praxis@dr-sommer.de',
  website: '',
  gruendung: 2012,
  mitarbeiter: 6,
  umsatz: 540000,
  konfidenz: {
    name: 98, fach: 97, inhaber: 96, strasse: 99, plz: 99, ort: 99,
    telefon: 93, email: 91, gruendung: 88, mitarbeiter: 95, umsatz: 97,
  },
};

/* Pool für eigene Uploads: die „KI" zieht daraus ein plausibles Profil */
const EXTRAKT_POOL = [
  {
    name: 'Orthopädie am Stadtpark',
    fach: 'Orthopädie',
    inhaber: 'Dr. med. Robert Feldmann',
    strasse: 'Parkallee 3',
    plz: '04103',
    ort: 'Leipzig',
    telefon: '0341 226 490',
    email: 'kontakt@orthopaedie-stadtpark.de',
    website: '',
    gruendung: 2005,
    mitarbeiter: 9,
    umsatz: 810000,
  },
  {
    name: 'Praxis für Gynäkologie Dr. Yilmaz',
    fach: 'Gynäkologie',
    inhaber: 'Dr. med. Elif Yilmaz',
    strasse: 'Berger Straße 158',
    plz: '60385',
    ort: 'Frankfurt am Main',
    telefon: '069 4890 221',
    email: 'praxis@dr-yilmaz.de',
    website: 'dr-yilmaz.de',
    gruendung: 2014,
    mitarbeiter: 5,
    umsatz: 620000,
  },
  {
    name: 'Hautarztpraxis Nordlicht',
    fach: 'Dermatologie',
    inhaber: 'Dr. med. Anne Carstens',
    strasse: 'Holtenauer Straße 90',
    plz: '24105',
    ort: 'Kiel',
    telefon: '0431 802 337',
    email: '',
    website: 'hautarzt-nordlicht.de',
    gruendung: 2019,
    mitarbeiter: 4,
    umsatz: 470000,
  },
];

/* ── Dokumenttyp-Erkennung (Mock) ─────────────────────────────── */

const DOKUMENT_TYPEN = [
  [/bwa/i, 'BWA'],
  [/jahresabschluss|bilanz/i, 'Jahresabschluss'],
  [/miet/i, 'Mietvertrag'],
  [/personal|arbeitsvertr|mitarbeiter/i, 'Personal'],
  [/zulassung|kasse|kv[-_]/i, 'Zulassung'],
  [/genehmigung|roentgen|röntgen/i, 'Genehmigung'],
  [/qm|qualit/i, 'Qualitätsmanagement'],
  [/geraet|gerät|inventar/i, 'Inventar'],
  [/versicherung/i, 'Versicherung'],
];

function erkenneTyp(dateiname) {
  for (const [re, typ] of DOKUMENT_TYPEN) {
    if (re.test(dateiname)) return typ;
  }
  return 'Dokument';
}

/* ── Storage (localStorage, geteilt gedacht – Demo) ───────────── */

const LS_PRAXEN = 'pc_praxen_custom';
const LS_TEAM = 'pc_team';

function ladeCustomPraxen() {
  try { return JSON.parse(localStorage.getItem(LS_PRAXEN)) || []; }
  catch { return []; }
}

function speichereCustomPraxen(liste) {
  localStorage.setItem(LS_PRAXEN, JSON.stringify(liste));
}

function allePraxen() {
  return [...BASIS_PRAXEN, ...ladeCustomPraxen()];
}

function findePraxis(id) {
  return allePraxen().find((p) => p.id === id) || null;
}

function ladeTeam() {
  try { return JSON.parse(localStorage.getItem(LS_TEAM)) || []; }
  catch { return []; }
}

function speichereTeam(liste) {
  localStorage.setItem(LS_TEAM, JSON.stringify(liste));
}

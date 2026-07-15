/* PraxisCheck – kleine Hash-Router-App, kein Build, kein Backend.
   Login und KI-Auswertung sind Mocks für die Demo. */
'use strict';

/* ── Helfer ───────────────────────────────────────────────────── */

const app = document.getElementById('app');
const toastEl = document.getElementById('toast');

function esc(s) {
  return String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function fmtEuro(n) {
  return n == null || n === '' ? '' : Number(n).toLocaleString('de-DE') + ' €';
}

function fmtDatum(iso) {
  if (!iso) return '';
  return new Date(iso + 'T12:00:00').toLocaleDateString('de-DE', {
    day: '2-digit', month: '2-digit', year: 'numeric',
  });
}

function fmtGroesse(bytes) {
  if (bytes >= 1048576) return (bytes / 1048576).toLocaleString('de-DE', { maximumFractionDigits: 1 }) + ' MB';
  return Math.max(1, Math.round(bytes / 1024)).toLocaleString('de-DE') + ' KB';
}

function heuteISO() {
  return new Date().toISOString().slice(0, 10);
}

let toastTimer = null;
function toast(text) {
  toastEl.textContent = text;
  toastEl.classList.add('sichtbar');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('sichtbar'), 3500);
}

const reduzierteBewegung = window.matchMedia('(prefers-reduced-motion: reduce)');

/* ── Session (Mock-Login) ─────────────────────────────────────── */

const SESSION_KEY = 'pc_session';

function angemeldet() {
  return sessionStorage.getItem(SESSION_KEY) === 'test';
}

function anmelden() { sessionStorage.setItem(SESSION_KEY, 'test'); }
function abmelden() { sessionStorage.removeItem(SESSION_KEY); }

/* ── SVG-Bausteine ────────────────────────────────────────────── */

function logoSVG(groesse = 26) {
  return `<svg width="${groesse}" height="${groesse}" viewBox="0 0 32 32" aria-hidden="true">
    <rect width="32" height="32" rx="9" fill="var(--primary)"/>
    <path d="M16 9v14M9 16h14" stroke="#fff" stroke-width="4.4" stroke-linecap="round"/>
  </svg>`;
}

const dokuSVG = `<svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
  <path d="M4 1.5h5.5L13 5v9.5H4z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>
  <path d="M9.5 1.5V5H13" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>
</svg>`;

const funkeSVG = `<svg width="15" height="15" viewBox="0 0 16 16" fill="var(--accent)" aria-hidden="true">
  <path d="M8 1l1.6 4.6L14 7l-4.4 1.4L8 13 6.4 8.4 2 7l4.4-1.4z"/>
</svg>`;

const hakenSVG = `<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
  <path d="M2.5 8.5l3.5 3.5 7-8" stroke="var(--primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

/* ── Wizard-Zustand (lebt über Schritte hinweg) ───────────────── */

let wizard = null;

function wizardReset() {
  wizard = { schritt: 1, dateien: [], beispiel: false, extrakt: null, analyseFertig: false };
}
wizardReset();

let analyseToken = 0; // entwertet laufende Timeouts beim Verlassen der Ansicht

/* ── Router ───────────────────────────────────────────────────── */

function navigiere(hash) { location.hash = hash; }

function route() {
  analyseToken++; // laufende Analyse-Animationen stoppen
  const hash = location.hash || '#/';

  // Wizard-Zustand verwerfen, sobald der Wizard verlassen wird
  if (hash !== '#/neu' && wizard.schritt > 1) wizardReset();

  if (!angemeldet() && hash !== '#/login') {
    location.replace('#/login');
    return;
  }
  if (angemeldet() && hash === '#/login') {
    location.replace('#/');
    return;
  }

  if (hash === '#/login') return zeigeLogin();
  if (hash === '#/') return zeigeDashboard();
  if (hash === '#/neu') return zeigeWizard();
  if (hash === '#/team') return zeigeTeam();

  const praxisMatch = hash.match(/^#\/praxis\/([\w-]+)$/);
  if (praxisMatch) return zeigePraxis(praxisMatch[1]);

  location.replace('#/');
}

window.addEventListener('hashchange', route);

/* ── Shell ────────────────────────────────────────────────────── */

function shell(aktiv, inhaltHTML) {
  app.innerHTML = `
    <header class="kopf">
      <div class="kopf-innen">
        <a class="marke" href="#/">${logoSVG()}<span>PraxisCheck</span></a>
        <nav class="hauptnav" aria-label="Hauptnavigation">
          <a href="#/" ${aktiv === 'praxen' ? 'aria-current="page"' : ''}>Praxen</a>
          <a href="#/team" ${aktiv === 'team' ? 'aria-current="page"' : ''}>Team</a>
        </nav>
        <div class="nutzer">
          <span class="avatar" aria-hidden="true">T</span>
          <span class="nutzer-text">
            <span class="nutzer-name">test</span><br>
            <span class="nutzer-rolle">Admin</span>
          </span>
          <button class="btn btn-ghost" id="abmelden">Abmelden</button>
        </div>
      </div>
    </header>
    <main class="inhalt ansicht" id="haupt">${inhaltHTML}</main>
    <footer class="fuss">
      PraxisCheck-Demo · Alle Praxisdaten sind Beispieldaten ·
      <button id="demo-reset">Demo zurücksetzen</button>
    </footer>
  `;

  document.getElementById('abmelden').addEventListener('click', () => {
    abmelden();
    navigiere('#/login');
  });

  document.getElementById('demo-reset').addEventListener('click', () => {
    if (confirm('Demo zurücksetzen? Selbst angelegte Praxen und Einladungen werden entfernt.')) {
      localStorage.removeItem(LS_PRAXEN);
      localStorage.removeItem(LS_TEAM);
      wizardReset();
      toast('Demo wurde zurückgesetzt.');
      route();
    }
  });

  const h1 = app.querySelector('h1');
  if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }); }
}

/* ── Login ────────────────────────────────────────────────────── */

function zeigeLogin() {
  app.innerHTML = `
    <div class="login-buehne ansicht">
      <div class="login-karte">
        <div class="login-marke">${logoSVG(30)}<strong>PraxisCheck</strong></div>
        <h1>Anmelden</h1>
        <p class="login-untertitel">Praxen erfassen, Unterlagen bündeln, KI wertet aus.</p>
        <form class="login-form" id="login-form" novalidate>
          <div class="feld">
            <label for="benutzer">Benutzername</label>
            <input id="benutzer" name="benutzer" autocomplete="username" required>
          </div>
          <div class="feld">
            <label for="passwort">Passwort</label>
            <input id="passwort" name="passwort" type="password" autocomplete="current-password" required>
          </div>
          <div id="login-fehler" class="formfehler" hidden>Benutzername oder Passwort ist falsch.</div>
          <button class="btn btn-primary" type="submit" id="login-btn">Anmelden</button>
        </form>
        <p class="demo-hinweis">Demo-Zugang: Benutzer <code>test</code> · Passwort <code>123</code></p>
      </div>
    </div>
  `;

  const form = document.getElementById('login-form');
  const fehler = document.getElementById('login-fehler');
  const btn = document.getElementById('login-btn');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const benutzer = form.benutzer.value.trim();
    const passwort = form.passwort.value;

    btn.disabled = true;
    btn.textContent = 'Wird geprüft …';
    fehler.hidden = true;

    setTimeout(() => {
      if (benutzer === 'test' && passwort === '123') {
        anmelden();
        navigiere('#/');
      } else {
        btn.disabled = false;
        btn.textContent = 'Anmelden';
        fehler.hidden = false;
        form.passwort.value = '';
        form.passwort.focus();
      }
    }, reduzierteBewegung.matches ? 0 : 450);
  });

  document.getElementById('benutzer').focus();
}

/* ── Dashboard ────────────────────────────────────────────────── */

function scorePill(score) {
  const klasse = score >= 85 ? 'pill-fach' : 'pill-warn';
  return `<span class="pill ${klasse}">KI: ${score} % vollständig</span>`;
}

function praxisZeile(p) {
  return `
    <a class="praxis-zeile" href="#/praxis/${esc(p.id)}">
      <span class="zelle-name">
        <span class="name">${esc(p.name)}</span><br>
        <span class="inhaber">${esc(p.inhaber || '–')}</span>
      </span>
      <span class="pill pill-fach">${esc(p.fach)}</span>
      <span class="ort">${esc(p.ort)}</span>
      <span class="docs">${p.unterlagen.length} Unterlagen</span>
      ${scorePill(p.ki.score)}
      <span class="chevron" aria-hidden="true">›</span>
    </a>
  `;
}

function zeigeDashboard() {
  const praxen = allePraxen();

  shell('praxen', `
    <div class="seitenkopf">
      <div>
        <h1>Praxen</h1>
        <p class="unterzeile">${praxen.length} Praxen · alle im Team sehen dieselben Daten</p>
      </div>
      <a class="btn btn-primary" href="#/neu">+ Neue Praxis</a>
    </div>
    <div class="suchfeld">
      <label for="suche" class="visually-hidden" hidden>Praxis suchen</label>
      <input id="suche" type="search" placeholder="Praxis suchen …" autocomplete="off">
    </div>
    <div class="praxis-liste" id="liste">
      ${praxen.map(praxisZeile).join('')}
    </div>
  `);

  const suche = document.getElementById('suche');
  const liste = document.getElementById('liste');

  suche.addEventListener('input', () => {
    const q = suche.value.trim().toLowerCase();
    const treffer = praxen.filter((p) =>
      [p.name, p.ort, p.fach, p.inhaber].join(' ').toLowerCase().includes(q)
    );
    liste.innerHTML = treffer.length
      ? treffer.map(praxisZeile).join('')
      : `<p class="leer-hinweis">Keine Praxis passt zu „${esc(suche.value.trim())}“.</p>`;
  });
}

/* ── Praxis-Profil ────────────────────────────────────────────── */

function zeigePraxis(id) {
  const p = findePraxis(id);
  if (!p) { location.replace('#/'); return; }

  const dd = (wert, leer = 'keine Angabe') =>
    wert ? `<dd>${esc(wert)}</dd>` : `<dd class="leer">${leer}</dd>`;

  const websiteDD = p.website
    ? `<dd><a href="https://${esc(p.website)}" target="_blank" rel="noopener">${esc(p.website)}</a></dd>`
    : '<dd class="leer">keine Angabe</dd>';

  shell('praxen', `
    <a class="zurueck" href="#/">‹ Alle Praxen</a>
    <div class="profil-kopf">
      <h1>${esc(p.name)}</h1>
      <div class="badges">
        <span class="pill pill-fach">${esc(p.fach)}</span>
        <span class="pill pill-neutral">${esc(p.plz)} ${esc(p.ort)}</span>
        ${p.custom ? '<span class="pill pill-ki">per KI angelegt</span>' : ''}
      </div>
      <p class="meta">Angelegt am ${fmtDatum(p.angelegt)} · zuletzt aktualisiert am ${fmtDatum(p.aktualisiert)}</p>
    </div>

    <div class="profil-raster">
      <div>
        <section class="panel" aria-labelledby="h-basis">
          <h2 id="h-basis">Basisdaten</h2>
          <dl class="basisdaten">
            <div><dt>Inhaber:in</dt>${dd(p.inhaber)}</div>
            <div><dt>Fachrichtung</dt>${dd(p.fach)}</div>
            <div><dt>Adresse</dt><dd>${esc(p.strasse)}, ${esc(p.plz)} ${esc(p.ort)}</dd></div>
            <div><dt>Telefon</dt>${dd(p.telefon)}</div>
            <div><dt>E-Mail</dt>${dd(p.email)}</div>
            <div><dt>Website</dt>${websiteDD}</div>
            <div><dt>Gründungsjahr</dt>${dd(p.gruendung)}</div>
            <div><dt>Mitarbeitende</dt>${dd(p.mitarbeiter)}</div>
            ${p.umsatz ? `<div><dt>Umsatz p. a.</dt><dd>${fmtEuro(p.umsatz)}</dd></div>` : ''}
            ${p.notizen ? `<div><dt>Notizen</dt><dd>${esc(p.notizen)}</dd></div>` : ''}
          </dl>
        </section>

        ${p.oeffnungszeiten && p.oeffnungszeiten.length ? `
        <section class="panel" aria-labelledby="h-zeiten">
          <h2 id="h-zeiten">Öffnungszeiten</h2>
          <table class="zeiten">
            ${p.oeffnungszeiten.map(([tag, zeit]) => `<tr><td>${esc(tag)}</td><td>${esc(zeit)}</td></tr>`).join('')}
          </table>
        </section>` : ''}

        <section class="panel" aria-labelledby="h-doku">
          <h2 id="h-doku">Unterlagen (${p.unterlagen.length})</h2>
          ${p.unterlagen.length ? `
          <ul class="doku-liste">
            ${p.unterlagen.map((u) => `
              <li>
                <span class="doku-icon">${dokuSVG}</span>
                <span>
                  <span class="doku-name">${esc(u.name)}</span><br>
                  <span class="doku-meta">${esc(u.typ)} · ${fmtGroesse(u.groesse)} · hochgeladen am ${fmtDatum(u.datum)}</span>
                </span>
                <span class="pill pill-neutral">ausgewertet</span>
              </li>`).join('')}
          </ul>` : '<p class="leer-hinweis">Noch keine Unterlagen hochgeladen.</p>'}
        </section>
      </div>

      <aside>
        <section class="panel ki-panel" aria-labelledby="h-ki">
          <h2 id="h-ki">${funkeSVG} KI-Auswertung</h2>
          <p class="ki-stand">Stand: ${fmtDatum(p.ki.stand)} · basiert auf ${p.unterlagen.length} Unterlagen</p>
          <div class="ki-score">
            <div class="score-zeile"><span>Vollständigkeit</span><span>${p.ki.score} %</span></div>
            <div class="balken" role="img" aria-label="Vollständigkeit ${p.ki.score} Prozent">
              <span style="width:${p.ki.score}%"></span>
            </div>
          </div>
          <p class="ki-text">${esc(p.ki.zusammenfassung)}</p>
          <ul class="kennzahlen">
            ${p.ki.kennzahlen.map(([label, wert]) => `
              <li><span class="label">${esc(label)}</span><span class="wert">${esc(wert)}</span></li>`).join('')}
          </ul>
          <ul class="hinweise">
            ${p.ki.hinweise.map((h) => `
              <li class="${h.art}"><span class="punkt" aria-hidden="true"></span><span>${esc(h.text)}</span></li>`).join('')}
          </ul>
        </section>
        ${p.custom ? `
        <div class="profil-aktionen">
          <button class="btn btn-danger-ghost" id="praxis-entfernen">Praxis entfernen</button>
        </div>` : ''}
      </aside>
    </div>
  `);

  const entfernenBtn = document.getElementById('praxis-entfernen');
  if (entfernenBtn) {
    entfernenBtn.addEventListener('click', () => {
      if (confirm(`„${p.name}“ wirklich entfernen?`)) {
        speichereCustomPraxen(ladeCustomPraxen().filter((x) => x.id !== p.id));
        toast('Praxis wurde entfernt.');
        navigiere('#/');
      }
    });
  }
}

/* ── Wizard: Neue Praxis ──────────────────────────────────────── */

const WIZARD_SCHRITTE = ['Unterlagen', 'KI-Auswertung', 'Basisdaten'];

function schritteHTML(aktuell) {
  return `
    <ol class="schritte" aria-label="Fortschritt">
      ${WIZARD_SCHRITTE.map((label, i) => {
        const nr = i + 1;
        const klasse = nr === aktuell ? 'aktiv' : nr < aktuell ? 'fertig' : '';
        const symbol = nr < aktuell ? '✓' : nr;
        return `${i > 0 ? '<span class="schritt-linie" aria-hidden="true"></span>' : ''}
          <li class="schritt ${klasse}" ${nr === aktuell ? 'aria-current="step"' : ''}>
            <span class="nr" aria-hidden="true">${symbol}</span>
            <span class="txt">${label}</span>
          </li>`;
      }).join('')}
    </ol>
  `;
}

function zeigeWizard() {
  if (wizard.schritt === 2) return zeigeWizardAnalyse();
  if (wizard.schritt === 3) return zeigeWizardFormular();
  return zeigeWizardUpload();
}

/* Schritt 1: Unterlagen */

function zeigeWizardUpload() {
  shell('praxen', `
    <div class="wizard">
      <a class="zurueck" href="#/">‹ Abbrechen</a>
      <h1>Neue Praxis anlegen</h1>
      ${schritteHTML(1)}

      <div class="dropzone" id="dropzone" role="button" tabindex="0"
           aria-label="Unterlagen hochladen: Dateien hierher ziehen oder klicken, um auszuwählen">
        <strong>Unterlagen hierher ziehen</strong> oder klicken zum Auswählen
        <span class="hint">z. B. BWA, Mietvertrag, Personalliste, Kassenzulassung · PDF, Word, Excel</span>
      </div>
      <input type="file" id="dateiwahl" multiple hidden
             accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg">
      <ul class="datei-liste" id="datei-liste"></ul>

      <div class="oder-trenner">oder</div>
      <div style="text-align:center">
        <button class="btn btn-sekundaer" id="beispiel-btn">Mit Beispiel-Unterlagen testen</button>
      </div>

      <div class="wizard-aktionen">
        <span></span>
        <button class="btn btn-primary" id="weiter-btn" disabled>Weiter zur KI-Auswertung</button>
      </div>
    </div>
  `);

  const dropzone = document.getElementById('dropzone');
  const dateiwahl = document.getElementById('dateiwahl');
  const listeEl = document.getElementById('datei-liste');
  const weiterBtn = document.getElementById('weiter-btn');

  function malen() {
    listeEl.innerHTML = wizard.dateien.map((f, i) => `
      <li>
        <span class="doku-icon">${dokuSVG}</span>
        <span>
          <span class="doku-name">${esc(f.name)}</span><br>
          <span class="doku-meta">${esc(erkenneTyp(f.name))} · ${fmtGroesse(f.groesse)}</span>
        </span>
        <button class="entfernen" data-i="${i}" aria-label="${esc(f.name)} entfernen">×</button>
      </li>`).join('');
    weiterBtn.disabled = wizard.dateien.length === 0;

    listeEl.querySelectorAll('.entfernen').forEach((btn) => {
      btn.addEventListener('click', () => {
        wizard.dateien.splice(Number(btn.dataset.i), 1);
        wizard.beispiel = false;
        malen();
      });
    });
  }

  function uebernehmen(fileList) {
    for (const f of fileList) {
      if (!wizard.dateien.some((x) => x.name === f.name)) {
        wizard.dateien.push({ name: f.name, groesse: f.size || 120000 });
      }
    }
    wizard.beispiel = false;
    wizard.analyseFertig = false;
    wizard.extrakt = null;
    malen();
  }

  dropzone.addEventListener('click', () => dateiwahl.click());
  dropzone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); dateiwahl.click(); }
  });
  dateiwahl.addEventListener('change', () => { uebernehmen(dateiwahl.files); dateiwahl.value = ''; });

  ['dragenter', 'dragover'].forEach((ev) =>
    dropzone.addEventListener(ev, (e) => { e.preventDefault(); dropzone.classList.add('drag'); }));
  ['dragleave', 'drop'].forEach((ev) =>
    dropzone.addEventListener(ev, (e) => { e.preventDefault(); dropzone.classList.remove('drag'); }));
  dropzone.addEventListener('drop', (e) => {
    if (e.dataTransfer?.files?.length) uebernehmen(e.dataTransfer.files);
  });

  document.getElementById('beispiel-btn').addEventListener('click', () => {
    wizard.dateien = BEISPIEL_UNTERLAGEN.map((f) => ({ ...f }));
    wizard.beispiel = true;
    wizard.analyseFertig = false;
    wizard.extrakt = null;
    malen();
    toast('Beispiel-Unterlagen hinzugefügt.');
  });

  weiterBtn.addEventListener('click', () => {
    wizard.schritt = 2;
    zeigeWizard();
  });

  malen();
}

/* Schritt 2: KI-Auswertung (Mock-Analyse) */

const EXTRAKT_FELDER = [
  ['name', 'Praxisname'],
  ['fach', 'Fachrichtung'],
  ['inhaber', 'Inhaber:in'],
  ['strasse', 'Straße & Nr.'],
  ['plz', 'PLZ'],
  ['ort', 'Ort'],
  ['telefon', 'Telefon'],
  ['email', 'E-Mail'],
  ['website', 'Website'],
  ['gruendung', 'Gründungsjahr'],
  ['mitarbeiter', 'Mitarbeitende'],
  ['umsatz', 'Umsatz p. a.'],
];

function erzeugeExtrakt() {
  if (wizard.beispiel) {
    return { profil: { ...BEISPIEL_PROFIL }, konfidenz: { ...BEISPIEL_PROFIL.konfidenz } };
  }
  // Deterministische Auswahl aus dem Pool anhand der Dateinamen
  const hash = wizard.dateien.reduce(
    (acc, f) => [...f.name].reduce((a, c) => a + c.charCodeAt(0), acc), 0);
  const profil = { ...EXTRAKT_POOL[hash % EXTRAKT_POOL.length] };
  const konfidenz = {};
  EXTRAKT_FELDER.forEach(([feld], i) => {
    konfidenz[feld] = 62 + ((hash + i * 7) % 29); // 62–90 %
  });
  return { profil, konfidenz };
}

function extraktWert(profil, feld) {
  const wert = profil[feld];
  if (wert === '' || wert == null) return null;
  if (feld === 'umsatz') return fmtEuro(wert);
  return String(wert);
}

function zeigeWizardAnalyse() {
  const phasen = [
    `${wizard.dateien.length} ${wizard.dateien.length === 1 ? 'Dokument wird' : 'Dokumente werden'} gelesen`,
    'Dokumenttypen werden erkannt',
    'Basisdaten werden extrahiert',
    'Zusammenfassung wird erstellt',
  ];

  shell('praxen', `
    <div class="wizard">
      <a class="zurueck" href="#/neu" id="zurueck-upload">‹ Zurück zu den Unterlagen</a>
      <h1>Neue Praxis anlegen</h1>
      ${schritteHTML(2)}

      <section class="panel" aria-labelledby="h-analyse">
        <h2 id="h-analyse">${funkeSVG} KI liest deine Unterlagen</h2>
        <p class="ki-stand" style="margin-bottom:1rem">Demo: Die Auswertung ist simuliert, es werden keine Dateien übertragen.</p>
        <ol class="analyse-phasen" id="phasen" aria-live="polite">
          ${phasen.map((p) => `
            <li><span class="phase-symbol"></span><span>${esc(p)} …</span></li>`).join('')}
        </ol>
        <div id="extrakt-bereich" hidden>
          <h2 style="margin-bottom:0.8rem">Erkannte Basisdaten</h2>
          <table class="extrakt-tabelle">
            <thead><tr><th scope="col">Feld</th><th scope="col">Wert</th><th scope="col">Konfidenz</th></tr></thead>
            <tbody id="extrakt-body"></tbody>
          </table>
          <p class="pruef-hinweis">Alle Angaben sind Vorschläge der KI – du prüfst und korrigierst sie im nächsten Schritt.</p>
        </div>
      </section>

      <div class="wizard-aktionen">
        <span></span>
        <button class="btn btn-primary" id="weiter-btn" disabled>Weiter zu den Basisdaten</button>
      </div>
    </div>
  `);

  document.getElementById('zurueck-upload').addEventListener('click', (e) => {
    e.preventDefault();
    wizard.schritt = 1;
    zeigeWizard();
  });

  const weiterBtn = document.getElementById('weiter-btn');
  weiterBtn.addEventListener('click', () => {
    wizard.schritt = 3;
    zeigeWizard();
  });

  const phasenEls = [...document.querySelectorAll('#phasen li')];
  const extraktBereich = document.getElementById('extrakt-bereich');
  const extraktBody = document.getElementById('extrakt-body');
  const token = ++analyseToken;
  const schnell = reduzierteBewegung.matches || wizard.analyseFertig;

  if (!wizard.extrakt) wizard.extrakt = erzeugeExtrakt();
  const { profil, konfidenz } = wizard.extrakt;

  function zeigeErgebnis() {
    const zeilen = EXTRAKT_FELDER.map(([feld, label], i) => {
      const wert = extraktWert(profil, feld);
      const k = wert ? konfidenz[feld] : null;
      return `
        <tr class="extrakt-zeile" style="animation-delay:${schnell ? 0 : i * 55}ms">
          <td class="feldname">${label}</td>
          <td class="wert ${wert ? '' : 'leer'}">${wert ? esc(wert) : 'nicht gefunden'}</td>
          <td>${k == null ? '<span class="doku-meta">–</span>' : `
            <span class="konfidenz">
              <span class="balken"><span style="width:${k}%"></span></span>
              <span class="prozent">${k} %</span>
            </span>`}</td>
        </tr>`;
    }).join('');
    extraktBody.innerHTML = zeilen;
    extraktBereich.hidden = false;
    weiterBtn.disabled = false;
    wizard.analyseFertig = true;
  }

  if (schnell) {
    phasenEls.forEach((li) => {
      li.classList.add('fertig');
      li.querySelector('.phase-symbol').innerHTML = hakenSVG;
    });
    zeigeErgebnis();
    return;
  }

  let i = 0;
  function naechstePhase() {
    if (token !== analyseToken) return; // Ansicht wurde verlassen
    if (i > 0) {
      phasenEls[i - 1].classList.replace('laeuft', 'fertig');
      phasenEls[i - 1].querySelector('.phase-symbol').innerHTML = hakenSVG;
    }
    if (i >= phasenEls.length) { zeigeErgebnis(); return; }
    phasenEls[i].classList.add('laeuft');
    phasenEls[i].querySelector('.phase-symbol').innerHTML = '<span class="spinner" aria-hidden="true"></span>';
    i++;
    setTimeout(naechstePhase, 620 + Math.random() * 300);
  }
  naechstePhase();
}

/* Schritt 3: Basisdaten prüfen & anlegen */

function zeigeWizardFormular() {
  const profil = wizard.extrakt?.profil || {};
  const konfidenz = wizard.extrakt?.konfidenz || {};

  const wert = (feld) => esc(profil[feld] ?? '');
  const kiTag = (feld) =>
    profil[feld] !== '' && profil[feld] != null && konfidenz[feld]
      ? `<span class="ki-vorschlag" title="Von der KI aus den Unterlagen vorgeschlagen">${funkeSVG} KI · ${konfidenz[feld]} %</span>`
      : '';

  shell('praxen', `
    <div class="wizard">
      <a class="zurueck" href="#/neu" id="zurueck-analyse">‹ Zurück zur KI-Auswertung</a>
      <h1>Neue Praxis anlegen</h1>
      ${schritteHTML(3)}

      <form id="praxis-form" novalidate>
        <section class="panel">
          <h2>Basisdaten prüfen</h2>
          <div class="formular-raster">
            <div class="feld breit">
              <label for="f-name">Praxisname* ${kiTag('name')}</label>
              <input id="f-name" name="name" value="${wert('name')}" required>
            </div>
            <div class="feld">
              <label for="f-fach">Fachrichtung* ${kiTag('fach')}</label>
              <select id="f-fach" name="fach" required>
                ${FACHRICHTUNGEN.map((f) =>
                  `<option value="${esc(f)}" ${f === profil.fach ? 'selected' : ''}>${esc(f)}</option>`).join('')}
              </select>
            </div>
            <div class="feld">
              <label for="f-inhaber">Inhaber:in ${kiTag('inhaber')}</label>
              <input id="f-inhaber" name="inhaber" value="${wert('inhaber')}">
            </div>
            <div class="feld breit">
              <label for="f-strasse">Straße & Hausnummer* ${kiTag('strasse')}</label>
              <input id="f-strasse" name="strasse" value="${wert('strasse')}" required>
            </div>
            <div class="feld">
              <label for="f-plz">PLZ* ${kiTag('plz')}</label>
              <input id="f-plz" name="plz" value="${wert('plz')}" required inputmode="numeric" maxlength="5">
            </div>
            <div class="feld">
              <label for="f-ort">Ort* ${kiTag('ort')}</label>
              <input id="f-ort" name="ort" value="${wert('ort')}" required>
            </div>
            <div class="feld">
              <label for="f-telefon">Telefon ${kiTag('telefon')}</label>
              <input id="f-telefon" name="telefon" value="${wert('telefon')}" inputmode="tel">
            </div>
            <div class="feld">
              <label for="f-email">E-Mail ${kiTag('email')}</label>
              <input id="f-email" name="email" type="email" value="${wert('email')}">
            </div>
            <div class="feld">
              <label for="f-website">Website ${kiTag('website')}</label>
              <input id="f-website" name="website" value="${wert('website')}" placeholder="praxis-beispiel.de">
            </div>
            <div class="feld">
              <label for="f-gruendung">Gründungsjahr ${kiTag('gruendung')}</label>
              <input id="f-gruendung" name="gruendung" value="${wert('gruendung')}" inputmode="numeric" maxlength="4">
            </div>
            <div class="feld">
              <label for="f-mitarbeiter">Mitarbeitende ${kiTag('mitarbeiter')}</label>
              <input id="f-mitarbeiter" name="mitarbeiter" value="${wert('mitarbeiter')}" inputmode="numeric">
            </div>
            <div class="feld">
              <label for="f-umsatz">Umsatz p. a. in € ${kiTag('umsatz')}</label>
              <input id="f-umsatz" name="umsatz" value="${wert('umsatz')}" inputmode="numeric">
            </div>
            <div class="feld breit">
              <label for="f-notizen">Notizen <span class="optional">(optional)</span></label>
              <textarea id="f-notizen" name="notizen" rows="3"></textarea>
            </div>
          </div>
          <div id="form-fehler" class="formfehler" style="margin-top:1rem" hidden></div>
        </section>

        <div class="wizard-aktionen">
          <span class="doku-meta">* Pflichtfelder</span>
          <button class="btn btn-primary" type="submit">Praxis anlegen</button>
        </div>
      </form>
    </div>
  `);

  document.getElementById('zurueck-analyse').addEventListener('click', (e) => {
    e.preventDefault();
    wizard.schritt = 2;
    zeigeWizard();
  });

  const form = document.getElementById('praxis-form');
  const fehlerEl = document.getElementById('form-fehler');

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const daten = Object.fromEntries(new FormData(form).entries());
    for (const k in daten) daten[k] = daten[k].trim();

    const probleme = [];
    if (!daten.name) probleme.push('Praxisname fehlt.');
    if (!daten.strasse) probleme.push('Straße & Hausnummer fehlen.');
    if (!/^\d{5}$/.test(daten.plz)) probleme.push('PLZ muss aus 5 Ziffern bestehen.');
    if (!daten.ort) probleme.push('Ort fehlt.');
    if (daten.email && !/^\S+@\S+\.\S+$/.test(daten.email)) probleme.push('E-Mail-Adresse ist ungültig.');

    ['name', 'strasse', 'plz', 'ort'].forEach((feld) => {
      const input = form.elements[feld];
      const ungueltig = !daten[feld] || (feld === 'plz' && !/^\d{5}$/.test(daten.plz));
      input.setAttribute('aria-invalid', ungueltig ? 'true' : 'false');
    });

    if (probleme.length) {
      fehlerEl.textContent = probleme.join(' ');
      fehlerEl.hidden = false;
      form.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }

    const praxis = baueNeuePraxis(daten);
    speichereCustomPraxen([...ladeCustomPraxen(), praxis]);
    wizardReset();
    toast(`„${praxis.name}“ wurde angelegt.`);
    navigiere('#/praxis/' + praxis.id);
  });
}

function baueNeuePraxis(daten) {
  const heute = heuteISO();
  const basisId = daten.name.toLowerCase()
    .replaceAll('ä', 'ae').replaceAll('ö', 'oe').replaceAll('ü', 'ue').replaceAll('ß', 'ss')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'praxis';
  let id = basisId;
  let n = 2;
  while (findePraxis(id)) id = `${basisId}-${n++}`;

  const unterlagen = wizard.dateien.map((f) => ({
    name: f.name,
    typ: erkenneTyp(f.name),
    datum: heute,
    groesse: f.groesse,
  }));

  const typen = new Set(unterlagen.map((u) => u.typ));
  const zielTypen = [
    ['BWA oder Jahresabschluss', typen.has('BWA') || typen.has('Jahresabschluss')],
    ['Mietvertrag', typen.has('Mietvertrag')],
    ['Personalunterlagen', typen.has('Personal')],
    ['Kassenzulassung', typen.has('Zulassung')],
  ];
  const fehlend = zielTypen.filter(([, da]) => !da).map(([name]) => name);

  // Vollständigkeit: 60 % Felder, 40 % Unterlagen-Abdeckung
  const felder = ['inhaber', 'telefon', 'email', 'website', 'gruendung', 'mitarbeiter', 'umsatz'];
  const feldQuote = felder.filter((f) => daten[f]).length / felder.length;
  const dokuQuote = (zielTypen.length - fehlend.length) / zielTypen.length;
  const score = Math.round(40 + feldQuote * 30 + dokuQuote * 30);

  const kennzahlen = [];
  if (daten.umsatz) kennzahlen.push(['Umsatz p. a.', fmtEuro(daten.umsatz.replace(/\D/g, ''))]);
  if (daten.mitarbeiter) kennzahlen.push(['Mitarbeitende', daten.mitarbeiter]);
  if (daten.gruendung) kennzahlen.push(['Gegründet', daten.gruendung]);
  kennzahlen.push(['Unterlagen', String(unterlagen.length)]);

  const hinweise = [
    { art: 'info', text: `Basisdaten automatisch aus ${unterlagen.length} Unterlagen extrahiert – bitte Angaben laufend aktuell halten.` },
  ];
  if (fehlend.length) {
    hinweise.push({ art: 'warnung', text: `Für eine vollständige Auswertung fehlen: ${fehlend.join(', ')}.` });
  }
  if (!daten.website) hinweise.push({ art: 'info', text: 'Keine Website in den Unterlagen gefunden.' });

  const umsatzZahl = daten.umsatz ? Number(daten.umsatz.replace(/\D/g, '')) : null;

  return {
    id,
    name: daten.name,
    fach: daten.fach,
    inhaber: daten.inhaber,
    strasse: daten.strasse,
    plz: daten.plz,
    ort: daten.ort,
    telefon: daten.telefon,
    email: daten.email,
    website: daten.website,
    gruendung: daten.gruendung ? Number(daten.gruendung) : null,
    mitarbeiter: daten.mitarbeiter ? Number(daten.mitarbeiter) : null,
    umsatz: umsatzZahl,
    notizen: daten.notizen,
    angelegt: heute,
    aktualisiert: heute,
    oeffnungszeiten: [],
    unterlagen,
    custom: true,
    ki: {
      score: Math.min(score, 97),
      stand: heute,
      zusammenfassung:
        `${daten.fach}-Praxis in ${daten.ort}` +
        (daten.mitarbeiter ? ` mit ${daten.mitarbeiter} Mitarbeitenden` : '') +
        (umsatzZahl ? ` und einem Jahresumsatz von zuletzt rund ${fmtEuro(umsatzZahl)}` : '') +
        `. Die Angaben wurden per KI aus ${unterlagen.length} hochgeladenen Unterlagen extrahiert` +
        (fehlend.length ? ' und wirken plausibel, weisen aber noch Lücken auf.' : ' und wirken vollständig und konsistent.'),
      kennzahlen,
      hinweise,
    },
  };
}

/* ── Team ─────────────────────────────────────────────────────── */

function zeigeTeam() {
  const team = ladeTeam();

  shell('team', `
    <div class="seitenkopf">
      <div>
        <h1>Team</h1>
        <p class="unterzeile">Alle Mitglieder sehen dieselben Praxen. Als Admin kannst du weitere Personen einladen.</p>
      </div>
    </div>

    <ul class="team-liste">
      <li>
        <span class="avatar" aria-hidden="true">T</span>
        <span>
          <span class="mail">test</span><br>
          <span class="seit">du · angemeldet</span>
        </span>
        <span class="pill pill-fach">Admin</span>
      </li>
      ${team.map((m, i) => `
        <li>
          <span class="avatar" style="background:var(--surface-2);color:var(--muted)" aria-hidden="true">${esc(m.email[0].toUpperCase())}</span>
          <span>
            <span class="mail">${esc(m.email)}</span><br>
            <span class="seit">eingeladen am ${fmtDatum(m.datum)}</span>
          </span>
          <span class="pill pill-neutral">Einladung offen</span>
          <button class="entfernen" data-i="${i}" aria-label="Einladung an ${esc(m.email)} zurückziehen">×</button>
        </li>`).join('')}
    </ul>

    <form class="einladen-form" id="einladen-form" novalidate>
      <label for="einladung-mail" hidden>E-Mail-Adresse</label>
      <input id="einladung-mail" type="email" placeholder="kollegin@praxis.de" autocomplete="off" required>
      <button class="btn btn-primary" type="submit">Einladen</button>
    </form>
    <p class="doku-meta" style="margin-top:0.6rem">Demo: Es wird keine echte E-Mail verschickt.</p>
  `);

  document.querySelectorAll('.team-liste .entfernen').forEach((btn) => {
    btn.addEventListener('click', () => {
      const liste = ladeTeam();
      const [entfernt] = liste.splice(Number(btn.dataset.i), 1);
      speichereTeam(liste);
      toast(`Einladung an ${entfernt.email} zurückgezogen.`);
      zeigeTeam();
    });
  });

  const form = document.getElementById('einladen-form');
  const input = document.getElementById('einladung-mail');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = input.value.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      toast('Bitte eine gültige E-Mail-Adresse eingeben.');
      input.focus();
      return;
    }
    const liste = ladeTeam();
    if (email === 'test' || liste.some((m) => m.email === email)) {
      toast('Diese Person ist bereits eingeladen.');
      return;
    }
    liste.push({ email, datum: heuteISO() });
    speichereTeam(liste);
    toast(`Einladung an ${email} gesendet (Demo).`);
    zeigeTeam();
  });
}

/* ── Start ────────────────────────────────────────────────────── */

route();

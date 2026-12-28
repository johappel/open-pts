// Eine Seite ohne Bibliotheken: Weg, ein offener Moment, eine Frage, alles andere zugeklappt.
// Geschrieben wird nur, was die Lehrkraft legt (Reihenfolge, Farbe, Zettel). Texte kommen aus CONTEXT.md.
const $ = (s) => document.querySelector(s);
const FARBEN = ['', 'rot', 'orange', 'gelb', 'grün', 'blau', 'violett'];
const STUFE = { Keim: 1, 'im Werden': 2, greifbar: 3 };

let thema = '';
let gespraech = ''; // das Thema, das der Server zuletzt als aktuell gemeldet hat
let d = null;
let gezeigt = '';
let offenes = 0; // Änderungen, die noch nicht gespeichert sind
let gezogen = '';
let uhr;
let kette = Promise.resolve();
const wahl = {};

const api = (pfad, koerper) => fetch(pfad, koerper === undefined ? undefined : {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(koerper),
});
const pfad = () => `/api/thema/${encodeURIComponent(thema)}`;

function el(art, eigenschaften = {}, ...kinder) {
  const knoten = Object.assign(document.createElement(art), eigenschaften);
  knoten.append(...kinder.filter((k) => k !== null && k !== false && k !== ''));
  return knoten;
}

function melde(text) {
  $('#meldung').textContent = text;
  $('#meldung').hidden = !text;
}

const reihe = () => [...d.momente].sort((a, b) => d.karten[a.id].x - d.karten[b.id].x || d.karten[a.id].y - d.karten[b.id].y);
const kurz = (m) => {
  if (m.kurz) return m.kurz;
  const worte = m.titel.replace(/[„“"‚‘]/g, '').split(/\s+/);
  return worte.slice(0, 3).join(' ') + (worte.length > 3 ? ' …' : '');
};
const zettelZu = (id) => d.zettel.filter((z) => z.zu === id);

function gewaehlt() {
  const r = reihe();
  return r.find((m) => m.id === wahl[thema])
    || r.reduce((beste, m) => (!beste || (STUFE[m.stufe] || 0) > (STUFE[beste.stufe] || 0) ? m : beste), null);
}

function speichere() {
  clearTimeout(uhr);
  kette = kette.then(async () => {
    if (!offenes || !d) return;
    const stand = offenes;
    const r = await api(pfad(), { rev: d.rev, karten: d.karten, zettel: d.zettel });
    if (r.ok) {
      d.rev = (await r.json()).rev;
      if (offenes === stand) offenes = 0;
    } else if (r.status === 409) {
      offenes = 0;
      gezeigt = '';
      melde('Die Seite wurde in einem anderen Fenster geändert. Ich habe den neueren Stand geladen.');
    }
  }).catch(() => melde('Keine Verbindung. Läuft das Board noch? Sonst „board-starten“ öffnen.'));
  return kette;
}

function geaendert(warte = 50) {
  offenes += 1;
  melde('');
  clearTimeout(uhr);
  uhr = setTimeout(speichere, warte);
}

function verschiebe(id, ziel) {
  const folge = reihe().map((m) => m.id).filter((i) => i !== id);
  folge.splice(ziel, 0, id);
  folge.forEach((i, platz) => { d.karten[i] = { ...d.karten[i], x: platz * 340, y: 0 }; });
  geaendert();
  zeichne();
}

function zeichneWeg(offen) {
  const stationen = reihe().map((m, i) => {
    const anzahl = zettelZu(m.id).length;
    const knopf = el('button', { type: 'button', title: m.titel, draggable: true, onclick: () => { wahl[thema] = m.id; zeichne(); } },
      el('span', { className: 'ring' }, el('span', { className: `punkt stufe${STUFE[m.stufe] || 1} ${d.karten[m.id].farbe}` })),
      el('span', { className: 'name' }, kurz(m)),
      anzahl ? el('span', { className: 'marke' }, `${anzahl} Zettel`) : null);
    knopf.setAttribute('aria-pressed', String(m.id === offen?.id));
    knopf.addEventListener('dragstart', (e) => { gezogen = m.id; e.dataTransfer.setData('text/plain', m.id); });
    knopf.addEventListener('dragend', () => { gezogen = ''; });
    const li = el('li', { className: m.vorschlag ? 'vorschlag' : '' }, knopf);
    li.addEventListener('dragover', (e) => gezogen && e.preventDefault());
    li.addEventListener('drop', (e) => { e.preventDefault(); if (gezogen) verschiebe(gezogen, i); gezogen = ''; });
    return li;
  });
  if (stationen.length && d.ziel && d.ziel !== 'noch offen') {
    stationen.push(el('li', { className: 'ziel' }, el('span', { className: 'ring' }, '⚑'), el('span', { className: 'name' }, d.ziel)));
  }
  $('#weg').replaceChildren(...stationen);
}

function zeichneFeld(m) {
  const feld = $('#feld');
  feld.hidden = false;
  if (!m) {
    feld.replaceChildren(el('p', {}, 'Noch keine Lernmomente. Sie erscheinen hier, sobald im Gespräch einer entsteht.'));
    return;
  }
  const r = reihe();
  const platz = r.findIndex((x) => x.id === m.id);
  const zeile = (name, wert) => (wert ? [el('dt', {}, name), el('dd', {}, wert)] : []);
  const zettel = zettelZu(m.id).map((z) => el('div', { className: `zettel ${z.farbe}` },
    el('textarea', {
      value: z.text, rows: Math.max(1, z.text.split('\n').reduce((n, t) => n + Math.max(1, Math.ceil(t.length / 60)), 0)),
      ariaLabel: 'Zettel', placeholder: 'Notiz …', oninput: (e) => { z.text = e.target.value; geaendert(600); },
    }),
    el('button', { type: 'button', title: 'Zettel löschen', ariaLabel: 'Zettel löschen', onclick: () => { d.zettel = d.zettel.filter((x) => x !== z); geaendert(); zeichne(); } }, '×')));
  const neu = () => {
    const platzKarte = d.karten[m.id];
    d.zettel.push({ id: `z-${Date.now().toString(36)}`, x: platzKarte.x, y: platzKarte.y + 170, text: '', farbe: '', zu: m.id });
    geaendert(600);
    zeichne();
    [...feld.querySelectorAll('textarea')].at(-1).focus();
  };
  feld.replaceChildren(
    el('p', { className: 'satz' }, m.titel),
    el('dl', {},
      ...zeile('Stand', [m.vorschlag && 'mein Vorschlag, noch nicht genommen', m.stufe, m.stand].filter(Boolean).join(', ')),
      ...zeile('Womit', m.womit),
      ...zeile('Fehlt noch', m.fehlt),
      el('dt', {}, 'Dein Zettel'),
      el('dd', {}, ...zettel, el('button', { type: 'button', className: 'leise', onclick: neu }, '+ Zettel'))),
    el('div', { className: 'werkzeug' },
      el('button', { type: 'button', className: 'leise', disabled: platz === 0, onclick: () => verschiebe(m.id, platz - 1) }, '← früher'),
      el('button', { type: 'button', className: 'leise', disabled: platz === r.length - 1, onclick: () => verschiebe(m.id, platz + 1) }, 'später →'),
      el('span', { className: 'farben' }, ...FARBEN.map((f) => {
        const knopf = el('button', {
          type: 'button', className: `farbe ${f || 'keine'}`, title: f || 'ohne Farbe', ariaLabel: `Markieren: ${f || 'ohne Farbe'}`,
          onclick: () => { d.karten[m.id] = { ...d.karten[m.id], farbe: f }; geaendert(); zeichne(); },
        });
        knopf.setAttribute('aria-pressed', String(d.karten[m.id].farbe === f));
        return knopf;
      }))),
  );
}

// Die Mitschrift ist die Notiz selbst, lesbar gesetzt.
function setze(markdown) {
  const teile = [];
  let liste = null;
  for (const roh of markdown.split('\n')) {
    const text = roh.replace(/\*\*/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').trim();
    const punkt = text.match(/^(?:-|\d+\.) (.*)$/);
    if (punkt) {
      if (!liste) teile.push((liste = el('ul')));
      liste.append(el('li', { className: /^\s/.test(roh) ? 'unter' : '' }, punkt[1]));
      continue;
    }
    liste = null;
    if (text.startsWith('#')) teile.push(el('h3', {}, text.replace(/^#+\s*/, '')));
    else if (text) teile.push(el('p', {}, text));
  }
  return teile;
}

function zeichne() {
  if (!d) return;
  const offen = gewaehlt();
  document.title = d.titel;
  $('#titel').textContent = d.titel;
  zeichneWeg(offen);
  zeichneFeld(offen);
  $('#frage').hidden = !d.entscheiden;
  $('#frage p').textContent = d.entscheiden;
  $('#mitschrift div').replaceChildren(...setze(d.mitschrift));
  $('#entwurf').hidden = !d.entwurf;
  const rahmen = $('#entwurf iframe');
  const quelle = d.entwurf ? `/entwurf/${encodeURIComponent(thema)}?v=${d.entwurf.v}` : '';
  if (rahmen.getAttribute('src') !== quelle) rahmen.setAttribute('src', quelle);
}

function lesestand() {
  $('#lesestand').textContent = d.ungelesen ? 'noch nicht gelesen'
    : d.neues ? 'noch nicht übergeben'
      : d.zuletztGelesen ? `gelesen (${d.zuletztGelesen})` : '';
}

async function lade() {
  if (!thema) return;
  const name = thema;
  const r = await api(pfad());
  if (!r.ok || name !== thema) return;
  const neu = await r.json();
  const beschaeftigt = d && (offenes || gezogen || document.activeElement?.tagName === 'TEXTAREA');
  if (beschaeftigt) { // was gerade vor ihr liegt, bleibt stehen
    Object.assign(d, { ungelesen: neu.ungelesen, neues: neu.neues, zuletztGelesen: neu.zuletztGelesen });
  } else {
    d = neu;
    const bild = JSON.stringify([neu.titel, neu.ziel, neu.momente, neu.karten, neu.zettel, neu.entscheiden, neu.mitschrift, neu.entwurf]);
    if (bild !== gezeigt) {
      gezeigt = bild;
      zeichne();
    }
  }
  lesestand();
}

async function wechsle(name) {
  await speichere();
  thema = name;
  d = null;
  gezeigt = '';
  offenes = 0;
  $('#thema').value = name;
  await lade();
}

// Wechselt das Gespräch das Thema, wechselt die Seite mit. Von Hand Gewähltes bleibt bis dahin.
async function folge() {
  try {
    const t = await (await api('/api/themen')).json();
    if ($('#thema').options.length !== t.themen.length) $('#thema').replaceChildren(...t.themen.map((n) => el('option', {}, n)));
    $('#thema').value = thema;
    if (t.aktuell !== gespraech) {
      gespraech = t.aktuell;
      melde('');
      await wechsle(t.aktuell);
    } else await lade();
  } catch {
    melde('Keine Verbindung. Läuft das Board noch? Sonst „board-starten“ öffnen.');
  }
}

$('#thema').addEventListener('change', (e) => wechsle(e.target.value));
$('#schau').addEventListener('click', async () => {
  await speichere();
  const r = await api(`${pfad()}/uebergabe`, {});
  if (!r.ok) return melde('Übergeben hat nicht geklappt.');
  const { anzahl } = await r.json();
  await lade();
  return melde(anzahl ? 'Liegt bereit. Schreib im Gespräch kurz etwas, zum Beispiel „und?“.' : 'Seit der letzten Übergabe hat sich nichts geändert.');
});
for (const id of ['entwurf', 'mitschrift']) { // was sie aufgeklappt hat, bleibt offen
  const kasten = $(`#${id}`);
  kasten.open = localStorage.getItem(id) === 'offen';
  kasten.addEventListener('toggle', () => localStorage.setItem(id, kasten.open ? 'offen' : 'zu'));
}

(async function takt() {
  await folge();
  setTimeout(takt, 2000);
}());

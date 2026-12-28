// Kleiner lokaler Board-Server, ohne Abhängigkeiten. Er hält selbst keine Daten: alles liegt in denkraeume/.
//
// Wer was schreibt:
//   CONTEXT.md                     nur der Companion (daraus entsteht der Kartentext)
//   board.json                     nur das Board (Lage, Farben, Zettel der Lehrkraft)
//   eingang/*.md                   das Board legt ab, der Companion verschiebt nach eingang/erledigt/
//
// Aufruf: node board/server.mjs [--oeffnen]      Port über PTS_BOARD_PORT (Standard 4780)
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const hier = dirname(fileURLToPath(import.meta.url));
const denkraeume = join(hier, '..', 'denkraeume');
const port = Number(process.env.PTS_BOARD_PORT) || 4780;

const themen = () => (existsSync(denkraeume) ? readdirSync(denkraeume) : [])
  .filter((n) => !n.startsWith('_') && existsSync(join(denkraeume, n, 'CONTEXT.md')))
  .sort((a, b) => statSync(join(denkraeume, b, 'CONTEXT.md')).mtimeMs - statSync(join(denkraeume, a, 'CONTEXT.md')).mtimeMs);

// Welches Thema gehört zum laufenden Gespräch? Was zuletzt geschrieben wurde: denkraeume/aktuell.txt
// (der Companion trägt dort den Kurznamen ein) oder die Notiz eines Themas.
function aktuell() {
  const namen = themen();
  const datei = join(denkraeume, 'aktuell.txt');
  if (existsSync(datei)) {
    const name = readFileSync(datei, 'utf8').replace(/^\uFEFF/, '').trim();
    if (namen.includes(name) && statSync(datei).mtimeMs >= statSync(join(denkraeume, namen[0], 'CONTEXT.md')).mtimeMs) return name;
  }
  return namen[0] || '';
}

const liste = (ordner) => (existsSync(ordner) ? readdirSync(ordner).filter((n) => n.endsWith('.md')).sort() : []);

// Kartentext kommt ausschließlich aus CONTEXT.md: je Zeile „Lernmoment N“ oder „Vorschlag N“ eine Karte.
// Dieselben Zeilen zeigt tisch.html. Es gibt also keine zweite Fassung, die veralten kann.
export function lies(context) {
  const zeilen = context.split(/\r?\n/);
  const titel = (zeilen.find((z) => z.startsWith('# ')) || '# Thema').slice(2).trim();
  const start = zeilen.findIndex((z) => z.trim() === '## Auf dem Tisch');
  const rest = start < 0 ? [] : zeilen.slice(start + 1);
  const ende = rest.findIndex((z) => z.startsWith('## '));
  const punkte = (ende < 0 ? rest : rest.slice(0, ende))
    .map((z) => z.match(/^- \*\*(.+?):\*\*\s*(.*?)\s*$/))
    .filter((m) => m && m[2] && !['–', '-'].includes(m[2]) && !m[2].startsWith('<'));
  const momente = new Map();
  const offen = [];
  for (const [, name, wert] of punkte) {
    if (/^Offen\b/.test(name)) offen.push(wert);
    const m = name.match(/^(Lernmoment|Vorschlag) (\d+)(?:\s*\((.+)\))?$/);
    if (!m || momente.has(Number(m[2]))) continue;
    const s = wert.match(/^(.*?)\s+[–-]\s+(Keim|im Werden|greifbar)$/);
    momente.set(Number(m[2]), {
      id: `moment-${m[2]}`, nummer: Number(m[2]), titel: s ? s[1] : wert, stufe: s ? s[2] : '',
      zusatz: m[3] || '', vorschlag: m[1] === 'Vorschlag',
    });
  }
  return { titel, offen, momente: [...momente.values()].sort((a, b) => a.nummer - b.nummer) };
}

const notiz = (ordner) => lies(readFileSync(join(ordner, 'CONTEXT.md'), 'utf8'));
const momente = (ordner) => notiz(ordner).momente;

const istUebergabe = (n) => n.endsWith('-board.md');
// Gelesen ist, was in eingang/erledigt/ liegt, auch wenn das Original nur kopiert statt verschoben wurde.
function eingang(ordner) {
  const erledigt = liste(join(ordner, 'eingang', 'erledigt')).filter(istUebergabe);
  return { erledigt, neu: liste(join(ordner, 'eingang')).filter((n) => istUebergabe(n) && !erledigt.includes(n)) };
}

const runde = (n) => Math.round(Number(n) || 0);

// Liest board.json; Lernmomente ohne Platz werden rechts angehängt.
function lage(ordner, karten) {
  const datei = join(ordner, 'board.json');
  const b = existsSync(datei) ? JSON.parse(readFileSync(datei, 'utf8')) : {};
  b.rev ||= 0;
  b.karten ||= {};
  b.zettel ||= [];
  let rechts = Math.max(-340, ...Object.values(b.karten).map((k) => k.x));
  for (const m of karten) if (!b.karten[m.id]) b.karten[m.id] = { x: (rechts += 340), y: 0, farbe: '' };
  b.uebergeben ||= stand(b, karten);
  return b;
}

function schreibe(datei, inhalt) {
  writeFileSync(`${datei}.neu`, inhalt);
  renameSync(`${datei}.neu`, datei);
}
const speichere = (ordner, b) => schreibe(join(ordner, 'board.json'), `${JSON.stringify(b, null, 2)}\n`);

// Zu welcher Karte gehört ein Zettel? Eine gezogene Linie zählt, sonst die Nähe.
function bezug(z, b, karten) {
  if (z.zu && karten.some((m) => m.id === z.zu)) return { id: z.zu, linie: true };
  const nah = karten
    .map((m) => ({ id: m.id, d: Math.hypot(b.karten[m.id].x - z.x, b.karten[m.id].y - z.y) }))
    .sort((a, c) => a.d - c.d)[0];
  return nah ? { id: nah.id, linie: false } : null;
}

// Was die Lehrkraft gelegt hat, in einer Form, die sich vergleichen lässt.
export function stand(b, karten) {
  const ids = karten.map((m) => m.id);
  return {
    reihenfolge: [...ids].sort((a, c) => b.karten[a].x - b.karten[c].x || b.karten[a].y - b.karten[c].y),
    farben: Object.fromEntries(ids.map((id) => [id, b.karten[id].farbe || ''])),
    zettel: Object.fromEntries(b.zettel.filter((z) => z.text.trim()).map((z) => {
      const zu = bezug(z, b, karten);
      return [z.id, { text: z.text.trim(), farbe: z.farbe || '', zu: zu?.id || '', linie: !!zu?.linie }];
    })),
  };
}

export function aenderungen(vorher, jetzt, karten) {
  const name = (id) => {
    const m = karten.find((k) => k.id === id);
    return m ? `Moment ${m.nummer} (${m.titel})` : id;
  };
  const nr = (id) => id.replace('moment-', '');
  const bei = (z) => (z.zu ? ` ${z.linie ? 'mit Linie an' : 'nahe bei'} ${name(z.zu)}` : '');
  const farbe = (f) => f || 'ohne Farbe';
  const liste_ = [];
  const alt = vorher.reihenfolge.filter((id) => jetzt.reihenfolge.includes(id));
  const neu = jetzt.reihenfolge.filter((id) => vorher.reihenfolge.includes(id));
  if (alt.join() !== neu.join()) {
    liste_.push(`Reihenfolge jetzt: ${jetzt.reihenfolge.map(nr).join(' → ')} (vorher ${vorher.reihenfolge.map(nr).join(' → ')}).`);
  }
  for (const [id, f] of Object.entries(jetzt.farben)) {
    const davor = vorher.farben[id] || '';
    if (f !== davor) liste_.push(`${name(id)}: Farbe jetzt ${farbe(f)} (vorher ${farbe(davor)}).`);
  }
  for (const [id, z] of Object.entries(jetzt.zettel)) {
    const a = vorher.zettel[id];
    const f = z.farbe ? ` (${z.farbe})` : '';
    if (!a) liste_.push(`Neuer Zettel${f}${bei(z)}: „${z.text}“`);
    else if (a.text !== z.text) liste_.push(`Zettel geändert${f}${bei(z)}: „${z.text}“ (vorher „${a.text}“)`);
    else if (a.farbe !== z.farbe) liste_.push(`Zettel „${z.text}“: Farbe jetzt ${farbe(z.farbe)}.`);
    else if (a.zu !== z.zu) liste_.push(`Zettel „${z.text}“ liegt jetzt${bei(z) || ' frei'}.`);
  }
  for (const [id, z] of Object.entries(vorher.zettel)) if (!jetzt.zettel[id]) liste_.push(`Zettel entfernt: „${z.text}“`);
  return liste_;
}

function thema(name) {
  const ordner = join(denkraeume, name);
  const n = notiz(ordner);
  const karten = n.momente;
  const b = lage(ordner, karten);
  const { erledigt, neu } = eingang(ordner);
  return {
    ...n, rev: b.rev, karten: b.karten, zettel: b.zettel,
    ungelesen: neu.length,
    zuletztGelesen: erledigt.at(-1)?.slice(11, 15).replace(/(..)(..)/, '$1:$2') || '',
    neues: aenderungen(b.uebergeben, stand(b, karten), karten).length,
  };
}

function uebernimm(name, eingabe) {
  const ordner = join(denkraeume, name);
  const karten = momente(ordner);
  const b = lage(ordner, karten);
  if (eingabe.rev !== b.rev) return null; // ein anderes Fenster war schneller
  for (const m of karten) {
    const k = eingabe.karten?.[m.id];
    if (k) b.karten[m.id] = { x: runde(k.x), y: runde(k.y), farbe: String(k.farbe || '') };
  }
  b.zettel = (eingabe.zettel || []).map((z) => ({
    id: String(z.id), x: runde(z.x), y: runde(z.y), text: String(z.text ?? '').slice(0, 2000),
    farbe: String(z.farbe || ''), zu: String(z.zu || ''),
  }));
  b.rev += 1;
  speichere(ordner, b);
  return { rev: b.rev };
}

// Ein Knopfdruck, eine Datei. Nichts wird überschrieben.
function uebergib(name) {
  const ordner = join(denkraeume, name);
  const karten = momente(ordner);
  const b = lage(ordner, karten);
  const jetzt = stand(b, karten);
  const punkte = aenderungen(b.uebergeben, jetzt, karten);
  if (!punkte.length) return { anzahl: 0 };
  const t = new Date();
  const z = (n) => String(n).padStart(2, '0');
  const tag = `${t.getFullYear()}-${z(t.getMonth() + 1)}-${z(t.getDate())}`;
  const zeit = `${z(t.getHours())}${z(t.getMinutes())}${z(t.getSeconds())}`;
  const korb = join(ordner, 'eingang');
  mkdirSync(join(korb, 'erledigt'), { recursive: true });
  const belegt = (n) => existsSync(join(korb, n)) || existsSync(join(korb, 'erledigt', n));
  let name_ = `${tag}-${zeit}-board.md`;
  for (let i = 2; belegt(name_); i += 1) name_ = `${tag}-${zeit}-${i}-board.md`;
  const datei = join(korb, name_);
  writeFileSync(datei, `# Vom Board, ${tag} ${zeit.slice(0, 2)}:${zeit.slice(2, 4)}\n\n${punkte.map((p) => `- ${p.replace(/\s*\n\s*/g, ' ')}`).join('\n')}\n`);
  b.uebergeben = jetzt;
  speichere(ordner, b);
  return { anzahl: punkte.length };
}

const dateien = { '/': ['index.html', 'text/html'], '/board.js': ['board.js', 'text/javascript'], '/board.css': ['board.css', 'text/css'] };

function antworte(res, code, inhalt, typ = 'application/json') {
  res.writeHead(code, { 'Content-Type': `${typ}; charset=utf-8`, 'Cache-Control': 'no-store' });
  res.end(typ === 'application/json' ? JSON.stringify(inhalt) : inhalt);
}

export const server = createServer((req, res) => {
  // Nur diese Maschine, und keine fremde Webseite darf über den Browser schreiben.
  const eigene = [`127.0.0.1:${port}`, `localhost:${port}`];
  if (!eigene.includes(req.headers.host)) return antworte(res, 403, { fehler: 'fremder Host' });
  const pfad = new URL(req.url, 'http://x').pathname;
  try {
    if (req.method === 'GET' && dateien[pfad]) {
      const [datei, typ] = dateien[pfad];
      return antworte(res, 200, readFileSync(join(hier, 'public', datei), 'utf8'), typ);
    }
    if (req.method === 'GET' && pfad === '/api/themen') return antworte(res, 200, { themen: themen(), aktuell: aktuell() });
    const m = pfad.match(/^\/api\/thema\/([^/]+)(\/uebergabe)?$/);
    const name = m && decodeURIComponent(m[1]);
    if (!m || !themen().includes(name)) return antworte(res, 404, { fehler: 'unbekannt' });
    if (req.method === 'GET' && !m[2]) return antworte(res, 200, thema(name));
    const herkunft = req.headers.origin;
    if (req.method !== 'POST' || (herkunft && !eigene.includes(herkunft.replace(/^http:\/\//, '')))
      || !String(req.headers['content-type']).startsWith('application/json')) {
      return antworte(res, 403, { fehler: 'nicht erlaubt' });
    }
    let koerper = '';
    req.on('data', (s) => { koerper += s; if (koerper.length > 1e6) req.destroy(); });
    req.on('end', () => {
      try {
        if (m[2]) return antworte(res, 200, uebergib(name));
        const ergebnis = uebernimm(name, JSON.parse(koerper));
        return ergebnis ? antworte(res, 200, ergebnis) : antworte(res, 409, { fehler: 'veraltet' });
      } catch (e) {
        return antworte(res, 500, { fehler: e.message });
      }
    });
  } catch (e) {
    antworte(res, 500, { fehler: e.message });
  }
});

function oeffne(url) {
  const [befehl, args] = process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]]
    : [process.platform === 'darwin' ? 'open' : 'xdg-open', [url]];
  spawn(befehl, args, { stdio: 'ignore', detached: true }).unref();
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const url = `http://127.0.0.1:${port}/`;
  server.on('error', (e) => {
    console.log(e.code === 'EADDRINUSE' ? `Das Board läuft schon: ${url}` : e.message);
    if (e.code === 'EADDRINUSE' && process.argv.includes('--oeffnen')) oeffne(url);
  });
  server.listen(port, '127.0.0.1', () => {
    console.log(`Board läuft: ${url}`);
    if (process.argv.includes('--oeffnen')) oeffne(url);
  });
}

// Erzeugt je Thema die Seite "tisch.html": oben Stand und "Auf dem Tisch" aus CONTEXT.md,
// darunter der neueste Entwurf (andere .html-Datei im selben Ordner).
// Aufruf: node tisch.mjs            alle Themen
//         node tisch.mjs <ordner>   nur ein Thema, z. B. denkraeume/lohn
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const wurzel = dirname(fileURLToPath(import.meta.url));
const eigene = new Set(['tisch.html']);

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Nur das, was in den Notizen vorkommt: fett, kursiv, Links (als Text).
const inline = (s) => esc(s)
  .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
  .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
  .replace(/\*([^*]+)\*/g, '<i>$1</i>');

function lies(context) {
  const zeilen = context.split(/\r?\n/);
  const titel = (zeilen.find((z) => z.startsWith('# ')) || '# Thema').slice(2).trim();
  const start = zeilen.findIndex((z) => z.trim() === '## Auf dem Tisch');
  if (start < 0) return null;
  const rest = zeilen.slice(start + 1);
  const ende = rest.findIndex((z) => z.startsWith('## '));
  const block = ende < 0 ? rest : rest.slice(0, ende);
  const punkte = block
    .map((z) => z.match(/^- \*\*(.+?):\*\*\s*(.*)$/))
    .filter(Boolean)
    .map(([, name, wert]) => ({ name, wert: wert.trim() }));
  // Ältere Notizen haben statt "Ziel" eine Zeile "Weg: … → 🏁 <Ziel>".
  const weg = block.find((z) => z.startsWith('Weg:')) || '';
  const altesZiel = weg.includes('🏁') ? weg.split('🏁')[1].replace(/[●○*]|\([^)]*\)/g, '').trim() : '';
  const ziel = punkte.find((p) => p.name === 'Ziel')?.wert || altesZiel;
  return { titel, ziel, punkte };
}

const gefuellt = (p) => p.wert && !['–', '-'].includes(p.wert) && !p.wert.startsWith('<');

// Was der Companion nur vermutet oder vorschlägt, zählt nicht als Lernmoment.
function sortiere(punkte) {
  const momente = [], vorschlaege = [], rest = [];
  for (const p of punkte) {
    if (p.name === 'Ziel' || p.name === 'Gehalten') continue;
    const art = /^(Lernmoment|Vorschlag)/.exec(p.name)?.[1];
    if (!art) rest.push(p);
    else if (!gefuellt(p)) continue;
    else if (art === 'Vorschlag' || /vorgeschlagen|Vermutung/i.test(p.wert)) vorschlaege.push(p);
    else momente.push(p);
  }
  return { momente, vorschlaege, rest };
}

// Die Standzeile kommt nur aus dem, was in den Dateien steht.
function standzeile({ punkte }, hatEntwurf, probe) {
  const { momente, vorschlaege } = sortiere(punkte);
  const offen = punkte.filter((p) => p.name === 'Offen' && gefuellt(p))
    .reduce((n, p) => n + p.wert.split(/ · |\?\s+(?=[A-ZÄÖÜ„])/).length, 0);
  const gehalten = punkte.some((p) => p.name === 'Gehalten' && gefuellt(p));
  const teile = [];
  const m = momente.length, v = vorschlaege.length;
  teile.push([m > 0, m ? `${m} ${m === 1 ? 'Lernmoment' : 'Lernmomente'}` : 'noch kein Lernmoment']);
  if (v) teile.push([false, `${v} ${v === 1 ? 'Vorschlag wartet' : 'Vorschläge warten'} auf deine Wahl`]);
  teile.push([hatEntwurf, hatEntwurf ? 'Entwurf steht' : 'noch kein Entwurf']);
  if (hatEntwurf) teile.push([probe, probe ? 'durchgespielt' : 'noch nicht durchgespielt']);
  teile.push([offen === 0, offen ? `${offen} ${offen === 1 ? 'Frage' : 'Fragen'} offen` : 'keine Frage offen']);
  if (hatEntwurf) teile.push([gehalten, gehalten ? 'gehalten' : 'noch nicht gehalten']);
  return teile;
}

function entwurf(ordner) {
  const dateien = readdirSync(ordner)
    .filter((n) => n.endsWith('.html') && !eigene.has(n))
    .map((n) => ({ n, t: statSync(join(ordner, n)).mtimeMs }))
    .sort((a, b) => b.t - a.t);
  if (!dateien.length) return null;
  const html = readFileSync(join(ordner, dateien[0].n), 'utf8');
  const stile = (html.match(/<style[\s\S]*?<\/style>/gi) || []).join('\n');
  const body = html.match(/<body[^>]*>([\s\S]*)<\/body>/i);
  return { name: dateien[0].n, stile, inhalt: body ? body[1] : html.replace(/<style[\s\S]*?<\/style>/gi, '') };
}

const kopfStil = `<style>
body{font:16px/1.5 system-ui,sans-serif;max-width:860px;margin:24px auto;padding:0 16px;color:#111;background:#fff}
.pts{border:2px solid #111;border-radius:10px;padding:14px 18px;margin-bottom:28px;background:#fff;color:#111}
.pts-titel{font-weight:700;margin-bottom:10px}
.pts-ziel{margin-bottom:6px}
.pts-stand{display:flex;flex-wrap:wrap;gap:6px 18px;margin-bottom:12px;font-size:1.05rem}
.pts-fertig{color:#555}
.pts-fehlt{font-weight:700}
.pts-wahl{border-top:1px solid #ddd;padding:8px 0;background:#fff8dc}
.pts-wahl .pts-zeile{border-top:0;padding:2px 0}
.pts-zeile{display:grid;grid-template-columns:8.5em 1fr;gap:10px;border-top:1px solid #ddd;padding:5px 0}
.pts-name{font-weight:700}
.pts-leer{color:#777}
</style>`;

// Ein Probelauf zählt erst, wenn Stimmen darin stehen; die Datei entsteht schon vorher mit dem Auftrag.
function durchgespielt(ordner) {
  return readdirSync(ordner).some((n) => /^probelauf.*\.md$/i.test(n)
    && /^(#+ )?Stimmen\b/m.test(readFileSync(join(ordner, n), 'utf8')));
}

function zeile(p) {
  const leer = !gefuellt(p);
  return `<div class="pts-zeile"><div class="pts-name">${esc(p.name)}</div><div${leer ? ' class="pts-leer"' : ''}>${leer ? '–' : inline(p.wert)}</div></div>`;
}

function seite(daten, e, probe, stand) {
  const { momente, vorschlaege, rest } = sortiere(daten.punkte);
  const status = standzeile(daten, !!e, probe)
    .map(([fertig, text]) => `<span class="${fertig ? 'pts-fertig' : 'pts-fehlt'}">${fertig ? '✓' : '○'} ${esc(text)}</span>`)
    .join('\n');
  const vorn = rest.filter((p) => ['Heute', 'Gerade dran'].includes(p.name));
  const hinten = rest.filter((p) => !vorn.includes(p));
  const wahl = vorschlaege.length
    ? `<div class="pts-wahl">\n${vorschlaege.map((p) => zeile({ name: /^Vorschlag/.test(p.name) ? p.name : `${p.name} (vorgeschlagen)`, wert: p.wert })).join('\n')}
<div>Welche nimmst du? Auch keiner oder alle geht. Sag es im Gespräch, die Nummer genügt.</div>\n</div>`
    : '';
  return `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Auf dem Tisch: ${esc(daten.titel)}</title>
${kopfStil}
${e ? e.stile : ''}
</head>
<body>
<div class="pts">
<div class="pts-titel">${esc(daten.titel)}</div>
${daten.ziel ? `<div class="pts-ziel">Ziel: <b>${inline(daten.ziel)}</b></div>` : ''}
<div class="pts-stand">
${status}
</div>
${[...vorn, ...momente].map(zeile).join('\n')}
${wahl}
${hinten.map(zeile).join('\n')}
</div>
${e ? e.inhalt : '<p class="pts-leer">Noch kein Entwurf. Er erscheint hier, sobald es einen gibt.</p>'}
<script>
// Lädt nur neu, wenn sich der Stand geändert hat, und behält die Leseposition.
(function () {
  var stand = ${JSON.stringify(stand)};
  try { if (window.name.indexOf('pts:') === 0) window.scrollTo(0, +window.name.slice(4)); } catch (e) {}
  setInterval(function () {
    var s = document.createElement('script');
    s.src = 'tisch-stand.js?' + Date.now();
    s.onload = function () {
      s.remove();
      if (window.ptsStand && window.ptsStand !== stand) { window.name = 'pts:' + window.scrollY; location.reload(); }
    };
    s.onerror = function () { s.remove(); };
    document.head.appendChild(s);
  }, 2000);
})();
</script>
</body>
</html>
`;
}

function baue(ordner) {
  const context = join(ordner, 'CONTEXT.md');
  if (!existsSync(context)) return;
  const daten = lies(readFileSync(context, 'utf8'));
  if (!daten) return;
  const e = entwurf(ordner);
  const probe = durchgespielt(ordner);
  const stand = createHash('sha1').update(JSON.stringify([daten, e, probe])).digest('hex').slice(0, 12);
  const ziel = join(ordner, 'tisch.html');
  const html = seite(daten, e, probe, stand);
  if (existsSync(ziel) && readFileSync(ziel, 'utf8') === html) return;
  writeFileSync(ziel, html);
  writeFileSync(join(ordner, 'tisch-stand.js'), `window.ptsStand=${JSON.stringify(stand)};\n`);
  console.log(`Seite aktualisiert: ${ziel}`);
}

const themen = join(wurzel, 'denkraeume');
if (process.argv[2]) baue(resolve(process.argv[2]));
else for (const n of readdirSync(themen)) {
  if (!n.startsWith('_') && statSync(join(themen, n)).isDirectory()) baue(join(themen, n));
}

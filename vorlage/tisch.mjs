// Erzeugt je Thema die Seite "tisch.html": oben Weg und "Auf dem Tisch" aus CONTEXT.md,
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
  const weg = (block.find((z) => z.startsWith('Weg:')) || '')
    .slice(4).replace(/\*\([^)]*\)\*/g, '').split('→')
    .map((s) => ({ aktiv: s.includes('●'), text: s.replace(/[●○*]/g, '').trim() }))
    .filter((s) => s.text);
  const punkte = block
    .map((z) => z.match(/^- \*\*(.+?):\*\*\s*(.*)$/))
    .filter(Boolean)
    .map(([, name, wert]) => ({ name, wert: wert.trim() }));
  // Fehlt der Punkt ●, entscheidet der Lernmoment; die Endstation gilt nie von selbst als erreicht.
  if (weg.length > 1 && !weg.some((s) => s.aktiv)) {
    const moment = punkte.find((p) => p.name === 'Lernmoment');
    weg[moment && moment.wert.length > 1 ? 1 : 0].aktiv = true;
  }
  return { titel, weg, punkte };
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
.pts-weg{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:12px}
.pts-station{border:2px solid #999;border-radius:999px;padding:3px 14px;color:#555}
.pts-station.aktiv{border-color:#111;background:#111;color:#fff;font-weight:700}
.pts-zeile{display:grid;grid-template-columns:8.5em 1fr;gap:10px;border-top:1px solid #ddd;padding:5px 0}
.pts-name{font-weight:700}
.pts-leer{color:#777}
.pts-vermerk{border-top:1px solid #ddd;padding-top:6px;color:#555;font-style:italic}
</style>`;

// Ein Probelauf zählt erst, wenn Stimmen darin stehen; die Datei entsteht schon vorher mit dem Auftrag.
function durchgespielt(ordner) {
  return readdirSync(ordner).some((n) => /^probelauf.*\.md$/i.test(n)
    && /^(#+ )?Stimmen\b/m.test(readFileSync(join(ordner, n), 'utf8')));
}

function seite(daten, e, stand) {
  const weg = daten.weg.map((s, i) => {
    const ziel = i === daten.weg.length - 1 ? '🏁 ' : '';
    const text = esc(s.text.replace('🏁', '').trim());
    return `<span class="pts-station${s.aktiv ? ' aktiv' : ''}">${ziel}${text}</span>`;
  }).join('<span>→</span>');
  const punkte = daten.punkte.map((p) => {
    const leer = !p.wert || p.wert === '–' || p.wert === '-';
    return `<div class="pts-zeile"><div class="pts-name">${esc(p.name)}</div><div${leer ? ' class="pts-leer"' : ''}>${leer ? '–' : inline(p.wert)}</div></div>`;
  }).join('\n');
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
<div class="pts-weg">${weg}</div>
${punkte}
${daten.vermerk ? `<div class="pts-vermerk">${esc(daten.vermerk)}</div>` : ''}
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
  if (e && !durchgespielt(ordner)) daten.vermerk = 'Aufgabe noch nicht durchgespielt';
  const stand = createHash('sha1').update(JSON.stringify([daten, e])).digest('hex').slice(0, 12);
  const ziel = join(ordner, 'tisch.html');
  const html = seite(daten, e, stand);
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

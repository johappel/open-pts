import { useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ReactFlow, ReactFlowProvider, Background, Controls, Handle, NodeToolbar, Position,
  useNodesState, useReactFlow, MarkerType,
} from '@xyflow/react';

const FARBEN = ['', 'rot', 'orange', 'gelb', 'grün', 'blau', 'violett'];

function Farbwahl({ id, data, selected }) {
  return (
    <NodeToolbar isVisible={selected} position={Position.Top} className="farben">
      {FARBEN.map((f) => (
        <button key={f || 'keine'} type="button" className={`punkt ${f || 'keine'}`} title={f || 'ohne Farbe'}
          aria-label={f || 'ohne Farbe'} onClick={() => data.setze(id, { farbe: f })} />
      ))}
    </NodeToolbar>
  );
}

function Moment(props) {
  const { data } = props;
  return (
    <div className={`karte ${data.farbe} ${data.vorschlag ? 'vorschlag' : ''}`}>
      <Farbwahl {...props} />
      <Handle type="target" position={Position.Left} />
      <div className="stufe">{data.vorschlag ? 'Vorschlag' : 'Moment'} {data.nummer}{data.zusatz ? ` · ${data.zusatz}` : ''}{data.stufe ? ` · ${data.stufe}` : ''}</div>
      <div className="titel">{data.titel}</div>
    </div>
  );
}

function Zettel(props) {
  const { id, data } = props;
  return (
    <div className={`zettel ${data.farbe}`}>
      <Farbwahl {...props} />
      <div className="griff">
        <span>Zettel</span>
        <button type="button" className="nodrag" aria-label="Zettel löschen" onClick={() => data.loesche(id)}>×</button>
      </div>
      <textarea className="nodrag nowheel"
        rows={Math.max(3, data.text.split('\n').reduce((n, z) => n + Math.max(1, Math.ceil(z.length / 22)), 0))} value={data.text} placeholder="Notiz …" aria-label="Notiz"
        onChange={(e) => data.setze(id, { text: e.target.value })} />
      <Handle type="source" position={Position.Right} />
    </div>
  );
}

// Schmale Ansicht (neben dem Gespräch): alles untereinander, in der Reihenfolge des Boards.
function Feld({ data, id }) {
  return (
    <textarea rows={1} value={data.text} placeholder="Notiz …" aria-label="Notiz"
      onChange={(e) => data.setze(id, { text: e.target.value })} />
  );
}

function Farbknopf({ id, data }) {
  const naechste = FARBEN[(FARBEN.indexOf(data.farbe) + 1) % FARBEN.length];
  return (
    <button type="button" className={`punkt ${data.farbe || 'keine'}`} title={`Farbe: ${data.farbe || 'keine'} (klicken wechselt)`}
      aria-label={`Farbe wechseln, jetzt ${data.farbe || 'keine'}`} onClick={() => data.setze(id, { farbe: naechste })} />
  );
}

const nachLage = (a, b) => a.position.x - b.position.x || a.position.y - b.position.y;
const bezug = (z, momente) => momente.find((m) => m.id === z.data.zu)
  || [...momente].sort((a, b) => Math.hypot(a.position.x - z.position.x, a.position.y - z.position.y)
    - Math.hypot(b.position.x - z.position.x, b.position.y - z.position.y))[0];

function Liste({ nodes, ordne, neu }) {
  const [gezogen, setGezogen] = useState('');
  const momente = nodes.filter((n) => n.type === 'moment').sort(nachLage);
  const zettel = nodes.filter((n) => n.type === 'zettel');
  const ids = momente.map((m) => m.id);
  const verschiebe = (id, ziel) => {
    const folge = ids.filter((i) => i !== id);
    folge.splice(ziel, 0, id);
    ordne(folge);
  };
  return (
    <ol className="liste">
      {momente.map((m, i) => (
        <li key={m.id} className={`eintrag ${m.data.farbe} ${m.data.vorschlag ? 'vorschlag' : ''}`}
          onDragOver={(e) => gezogen && e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); if (gezogen) verschiebe(gezogen, i); setGezogen(''); }}>
          <div className="kopf" draggable onDragStart={(e) => { e.dataTransfer.setData('text/plain', m.id); setGezogen(m.id); }}
            onDragEnd={() => setGezogen('')}>
            <span className="platz">{i + 1}</span>
            <span className="text">
              <span className="titel">{m.data.titel}</span>
              <span className="stufe">{m.data.vorschlag ? 'Vorschlag' : 'Moment'} {m.data.nummer}{m.data.zusatz ? ` · ${m.data.zusatz}` : ''}{m.data.stufe ? ` · ${m.data.stufe}` : ''}</span>
            </span>
            <span className="knoepfe">
              <button type="button" disabled={i === 0} aria-label="nach oben" title="nach oben" onClick={() => verschiebe(m.id, i - 1)}>↑</button>
              <button type="button" disabled={i === momente.length - 1} aria-label="nach unten" title="nach unten" onClick={() => verschiebe(m.id, i + 1)}>↓</button>
              <button type="button" aria-label="Notiz hinzufügen" title="Notiz hinzufügen" onClick={() => neu(m)}>✎</button>
              <Farbknopf id={m.id} data={m.data} />
            </span>
          </div>
          {zettel.filter((z) => bezug(z, momente)?.id === m.id).map((z) => (
            <div key={z.id} className={`notiz ${z.data.farbe}`}>
              <Feld id={z.id} data={z.data} />
              <Farbknopf id={z.id} data={z.data} />
              <button type="button" aria-label="Notiz löschen" title="Notiz löschen" onClick={() => z.data.loesche(z.id)}>×</button>
            </div>
          ))}
        </li>
      ))}
    </ol>
  );
}

const nodeTypes = { moment: Moment, zettel: Zettel };
const api = (pfad, koerper) => fetch(pfad, koerper === undefined ? undefined : {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(koerper),
});

function Board() {
  const [themen, setThemen] = useState([]);
  const [thema, setThema] = useState('');
  const [schmal, setSchmal] = useState(() => window.innerWidth < 900);
  const gespraech = useRef(''); // das Thema, das der Server zuletzt als aktuell gemeldet hat
  const [info, setInfo] = useState(null);
  const [meldung, setMeldung] = useState('');
  const [weg, setWeg] = useState(false);
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const flow = useReactFlow();
  const rev = useRef(0);
  const offenes = useRef(0); // Änderungen, die noch nicht gespeichert sind
  const zieht = useRef(false);
  const nodesRef = useRef([]);
  const themaRef = useRef(thema);
  const uhr = useRef(null);
  const warteschlange = useRef(Promise.resolve());
  const eingepasst = useRef('');
  nodesRef.current = nodes;
  themaRef.current = thema;

  const speichere = useCallback(() => {
    clearTimeout(uhr.current);
    warteschlange.current = warteschlange.current.then(async () => {
      if (!offenes.current) return;
      const stand = offenes.current;
      const ns = nodesRef.current;
      const karten = {};
      const zettel = [];
      for (const n of ns) {
        const { x, y } = n.position;
        if (n.type === 'moment') karten[n.id] = { x, y, farbe: n.data.farbe };
        else zettel.push({ id: n.id, x, y, text: n.data.text, farbe: n.data.farbe, zu: n.data.zu });
      }
      const r = await api(`/api/thema/${encodeURIComponent(themaRef.current)}`, { rev: rev.current, karten, zettel });
      if (r.ok) {
        rev.current = (await r.json()).rev;
        if (offenes.current === stand) offenes.current = 0;
      } else if (r.status === 409) {
        offenes.current = 0;
        setMeldung('Das Board wurde in einem anderen Fenster geändert. Ich habe den neueren Stand geladen.');
      }
    }).catch(() => setWeg(true));
    return warteschlange.current;
  }, []);

  const geaendert = useCallback((gleich) => {
    offenes.current += 1;
    setMeldung('');
    clearTimeout(uhr.current);
    uhr.current = setTimeout(speichere, gleich ? 50 : 600);
  }, [speichere]);

  const setze = useCallback((id, werte) => {
    setNodes((ns) => ns.map((n) => (n.id === id ? { ...n, data: { ...n.data, ...werte } } : n)));
    geaendert();
  }, [setNodes, geaendert]);

  const loesche = useCallback((id) => {
    setNodes((ns) => ns.filter((n) => n.id !== id));
    geaendert(true);
  }, [setNodes, geaendert]);

  const lade = useCallback(async () => {
    const name = themaRef.current;
    if (!name) return;
    try {
      const r = await api(`/api/thema/${encodeURIComponent(name)}`);
      if (!r.ok || name !== themaRef.current) return;
      const d = await r.json();
      setWeg(false);
      setInfo(d);
      const lokal = offenes.current > 0 || zieht.current; // dann gilt das, was gerade vor ihr liegt
      if (!lokal) rev.current = d.rev;
      setNodes((alt) => {
        const bisher = new Map(alt.map((n) => [n.id, n]));
        const baue = (id, type, position, data) => {
          const a = bisher.get(id);
          return {
            ...a, id, type, deletable: false,
            position: lokal && a ? a.position : position,
            data: { ...data, ...(lokal && a ? { farbe: a.data.farbe, text: a.data.text, zu: a.data.zu } : {}), setze, loesche },
          };
        };
        const karten = d.momente.map((m) => {
          const k = d.karten[m.id];
          return baue(m.id, 'moment', { x: k.x, y: k.y }, { ...m, farbe: k.farbe });
        });
        const zettel = lokal
          ? alt.filter((n) => n.type === 'zettel')
          : d.zettel.map((z) => baue(z.id, 'zettel', { x: z.x, y: z.y }, { text: z.text, farbe: z.farbe, zu: z.zu }));
        return [...karten, ...zettel];
      });
    } catch {
      setWeg(true);
    }
  }, [setNodes, setze, loesche]);

  // Wechselt das Gespräch das Thema, wechselt das Board mit. Von Hand Gewähltes bleibt bis dahin.
  useEffect(() => {
    const folge = () => api('/api/themen').then((r) => r.json()).then(async (antwort) => {
      let d = antwort;
      if (!d.themen) { // der laufende Server ist älter als diese Seite
        setMeldung('Bitte das Board neu starten: das schwarze Fenster schließen und „board-starten“ erneut öffnen.');
        d = { themen: d, aktuell: d[0] };
      }
      setThemen(d.themen);
      if (d.aktuell !== gespraech.current) {
        await speichere();
        gespraech.current = d.aktuell;
        setThema(d.aktuell);
      }
    }).catch(() => setWeg(true));
    folge();
    const t = setInterval(folge, 2000);
    const breite = () => setSchmal(window.innerWidth < 900);
    window.addEventListener('resize', breite);
    return () => { clearInterval(t); window.removeEventListener('resize', breite); };
  }, [speichere]);

  useEffect(() => {
    if (!thema) return undefined;
    offenes.current = 0;
    eingepasst.current = '';
    setInfo(null);
    setNodes([]);
    setMeldung('');
    lade();
    const t = setInterval(lade, 2000);
    return () => clearInterval(t);
  }, [thema, lade, setNodes]);

  useEffect(() => {
    if (schmal) eingepasst.current = '';
    else if (nodes.length && eingepasst.current !== thema) {
      eingepasst.current = thema;
      setTimeout(() => flow.fitView({ padding: 0.12, maxZoom: 1 }), 80);
    }
  }, [nodes, thema, flow, schmal]);

  const edges = nodes
    .filter((n) => n.type === 'zettel' && n.data.zu && nodes.some((k) => k.id === n.data.zu))
    .map((n) => ({ id: `e-${n.id}`, source: n.id, target: n.data.zu, markerEnd: { type: MarkerType.ArrowClosed } }));

  const neuerZettel = () => {
    const mitte = flow.screenToFlowPosition({ x: window.innerWidth / 2 - 100, y: window.innerHeight / 2 + 60 });
    const id = `z-${Date.now().toString(36)}`;
    setNodes((ns) => [...ns, { id, type: 'zettel', deletable: false, position: mitte, data: { text: '', farbe: '', zu: '', setze, loesche } }]);
    geaendert();
  };

  // Neue Reihenfolge: Die vorhandenen Plätze werden neu verteilt, Notizen bleiben bei ihrer Karte.
  const ordne = (folge) => {
    setNodes((ns) => {
      const momente = ns.filter((n) => n.type === 'moment').sort(nachLage);
      const plaetze = momente.map((m, i) => (i && m.position.x === momente[i - 1].position.x && m.position.y === momente[i - 1].position.y
        ? { x: m.position.x + i, y: m.position.y } : m.position));
      return mitKarte(ns, momente, plaetze, folge);
    });
    geaendert(true);
  };

  // Ein Zettel wandert unter seine Karte, damit er auch in der breiten Ansicht bei ihr bleibt und nichts verdeckt.
  const mitKarte = (ns, momente, plaetze, folge) => {
    const hoehe = {};
    return ns.map((z) => {
      if (z.type === 'moment') return { ...z, position: plaetze[folge.indexOf(z.id)] };
      const m = bezug(z, momente);
      if (!m) return z;
      const platz = plaetze[folge.indexOf(m.id)];
      const y = platz.y + (hoehe[m.id] ?? 170);
      hoehe[m.id] = (hoehe[m.id] ?? 170) + (z.measured?.height || 190) + 16;
      return { ...z, position: { x: platz.x, y }, data: { ...z.data, zu: m.id } };
    });
  };

  const notizZu = (m) => {
    const id = `z-${Date.now().toString(36)}`;
    const unten = nodesRef.current.filter((n) => n.type === 'zettel' && n.data.zu === m.id)
      .reduce((y, n) => Math.max(y, n.position.y + (n.measured?.height || 190) + 16), m.position.y + 170);
    const position = { x: m.position.x, y: unten };
    setNodes((ns) => [...ns, { id, type: 'zettel', deletable: false, position, data: { text: '', farbe: '', zu: m.id, setze, loesche } }]);
    geaendert();
  };

  const schau = async () => {
    await speichere();
    const r = await api(`/api/thema/${encodeURIComponent(thema)}/uebergabe`, {});
    if (!r.ok) return setMeldung('Übergeben hat nicht geklappt.');
    const { anzahl } = await r.json();
    await lade();
    return setMeldung(anzahl
      ? 'Liegt bereit. Schreib im Gespräch kurz etwas, zum Beispiel „und?“.'
      : 'Seit der letzten Übergabe hat sich nichts geändert.');
  };

  const lesestand = !info ? '' : info.ungelesen
    ? `noch nicht gelesen: ${info.ungelesen}`
    : info.neues ? `${info.neues} Änderungen noch nicht übergeben`
      : info.zuletztGelesen ? `alles gelesen (Übergabe von ${info.zuletztGelesen})` : '';

  return (
    <div className={`seite ${schmal ? 'schmal' : ''}`}>
      <header>
        <h1>{info?.titel}</h1>
        <div className="leiste">
          <select value={thema} aria-label="Thema" onChange={(e) => { const t = e.target.value; speichere().then(() => setThema(t)); }}>
            {themen.map((t) => <option key={t}>{t}</option>)}
          </select>
          <span className="lesestand">{lesestand}</span>
          {!schmal && <button type="button" onClick={neuerZettel}>+ Zettel</button>}
          <button type="button" className="haupt" onClick={schau}>Companion, schau mal</button>
        </div>
      </header>
      {(meldung || weg) && <div className="meldung">{weg ? 'Keine Verbindung. Läuft das Board noch? Sonst „board-starten“ öffnen.' : meldung}</div>}
      <main>
        {schmal ? <Liste nodes={nodes} ordne={ordne} neu={notizZu} /> : (
        <ReactFlow
          nodes={nodes} edges={edges} nodeTypes={nodeTypes} onNodesChange={onNodesChange}
          onNodeDragStart={() => { zieht.current = true; }}
          onNodeDragStop={() => { zieht.current = false; geaendert(true); }}
          onSelectionDragStop={() => geaendert(true)}
          onConnect={(c) => setze(c.source, { zu: c.target })}
          onEdgeDoubleClick={(_, e) => setze(e.source, { zu: '' })}
          minZoom={0.2} deleteKeyCode={null}
        >
          <Background />
          <Controls showInteractive={false} />
        </ReactFlow>
        )}
        {info && info.offen.length > 0 && (
          <details className="offen" open>
            <summary>Offen</summary>
            <ul>{info.offen.map((o) => <li key={o}>{o}</li>)}</ul>
          </details>
        )}
        {info && !info.momente.length && <div className="leer">Noch keine Lernmomente. Sie erscheinen hier, sobald im Gespräch einer entsteht.</div>}
      </main>
    </div>
  );
}

createRoot(document.getElementById('wurzel')).render(<ReactFlowProvider><Board /></ReactFlowProvider>);

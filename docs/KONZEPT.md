# PTS – Harness-agnostischer Denkraum (Zielbild)

**Status:** Entwurf, übernommen aus dem Repo pts-desktop (PR 178, Stand 2026-12-24). Kein Code.

**So ist dieses Papier zu lesen**
- Zurzeit ist open-pts eine Erkundungsphase: Gateway, Schutzstufen, Einrichtung und EU-Routing kommen später (§11), auch wo frühere Abschnitte sie schon mitdenken.
- [ENTSCHEIDUNGEN.md](ENTSCHEIDUNGEN.md) hat Vorrang: Vieles hier ist nur vorgeschlagen.
- Verweise auf `TASK-…`, `PERMISSIONS.md`, `plugins/…`, `packages/…` meinen das Repo **pts-desktop**.
- Abschnitt 8 (Migrationspfad) war für den Umbau von pts-desktop gedacht. Für open-pts gilt die Aufgabenfolge in [../tasks/README.md](../tasks/README.md); die Aufwandsschätzungen sind ungeprüft.
- Aussagen über fremde Produkte stammen aus Dokumentation (Stand 2026-12-24), nichts wurde ausprobiert.

---

## 1. Kurzfassung

1. **Die Wahrheit liegt in Dateien.** Ein Denkraum ist ein Ordner mit einer festen, lesbaren Struktur (ICM). Jeder Harness, der Dateien lesen kann, versteht ihn.
2. **Haltung und Arbeitsweise leben als Skills** (Persona, Phasen, Methodik), geladen je Phase statt als 25.000-Token-Block je Runde.
3. **Alles, was Garantien braucht, lebt in einem lokalen PTS-MCP-Server** (validierte Schreibzugriffe, Recherche hinter dem Abfluss-Schutz, Gedächtnis mit Datenschutz-Gate, Board, Produkt).
4. **Datenschutz am Modellaufruf übernimmt ein lokaler Gateway** (Maskierungs-Proxy), nicht mehr der Harness. Er ist der Schlussstein des Konzepts: ohne ihn gibt es keine ehrliche Datenschutzaussage in fremden Harnesses.
5. **Was ein Harness nicht erzwingen kann, wird nicht behauptet.** Jeder Denkraum zeigt eine **Garantiestufe** (A/B/C, Abschnitt 5.4), die ein Prüfwerkzeug am echten Aufbau ermittelt.
6. **DSH bleibt als eingefrorene „DSH-Edition“ lauffähig**, wird aber nicht mehr mitgezogen. Der Update-Treadmill endet am Tag der Entscheidung, nicht erst am Ende der Migration.
7. **Echte Kosten** (Abschnitt 7): Garantien durch Konfiguration statt Erzwingung, eine Konformanz-Testmatrix, eine schwächere Oberfläche, ein zweiter Protokoll-Dialekt im Gateway, und der Supervisor wird nur über das Gateway gleichwertig.

---

## 2. Leitplanken (was gleich bleibt)

Aus den Projektentscheidungen, die auch im agnostischen Modell gelten müssen:

- Der Denkraum ist ein **Dialograum**, kein Dashboard; eine normale Lehrkraft muss keine Interna kennen.
- **Lernmoment = vorbereitete Gelegenheit zum Aha**, nicht Lernschritt. Phasen: Nachdenken → Lernmomente verdichten → Unterrichtsprodukt finalisieren. Die Reihe muss am Ende den Lehrplan treffen.
- Der Supervisor entscheidet und handelt selbst; die Lehrkraft wird nie hilflos zurückgelassen; keine „Sind Sie sicher?“-Fragen.
- **Kein Denkraum-Inhalt verlässt die Maschine ohne ausdrücklich konfigurierten Anbieter** (PERMISSIONS.md §1). Modelle und Schlüssel bringt die Lehrkraft mit.
- Programm und Nutzerdaten sind getrennt; Nutzerdaten werden nie überschrieben (Datenbereich, Sicherung, versionierte Migration aus TASK-011/020 bleiben).

---

## 3. Der Denkraum als ICM-Workspace

### 3.1 Struktur

ICM-Invarianten, die hier greifen: ein Ordner eine Aufgabe, kleiner Einstieg (`AGENTS.md`, unter 60 Zeilen, ohne Inhalt), Nummerierung für Reihenfolge, je Arbeitsordner ein Vertrag (`CONTEXT.md`: liest, tut, schreibt, Prüfung), Fabrik getrennt vom Erzeugnis, Status auf der Platte, jeder Schritt endet an einer Prüfung durch die Lehrkraft.

```
<Denkraum>/
├─ AGENTS.md              Einstieg: wo bin ich, wo steht was, wohin bei welcher Aufgabe
├─ CLAUDE.md              Ein-Zeilen-Zeiger auf AGENTS.md (nur für Harnesses, die diesen Namen suchen)
├─ CONTEXT.md             Ablauf der drei Phasen, Stufen der Lernmomente, Rückwege
├─ _shared/               Fabrik: ändert sich selten, gilt für den ganzen Denkraum
│  ├─ anforderungen.md      Anforderungsprofil (Schule, Fach, Jahrgang, Bundesland, Lehrplan)
│  └─ referenz/             Fachliche Rahmen (Lernarchitektur, systemische Haltung usw.)
├─ 01_nachdenken/
│  ├─ CONTEXT.md
│  ├─ fragen/               Schülerfragen, eigene Fragen der Lehrkraft
│  ├─ perspektiven/         Fremde Sichten, Gegenpositionen
│  └─ fundstuecke/          Recherche mit Quelle und Reaktion (aus TASK-024/026)
├─ 02_lernmomente/
│  ├─ CONTEXT.md
│  ├─ _vorlage/lernmoment.md
│  └─ <kurzname>/lernmoment.md + material/
├─ 03_unterrichtsprodukt/
│  ├─ CONTEXT.md
│  ├─ reihe/                Entwurf → Reihe (Blöcke)
│  └─ rendered/             Ausgabeformate (PPT, PDF usw.)
├─ board/                   Boards als JSON Canvas (`*.canvas`), gepflegt von PTS (6.5)
└─ .pts/                    Maschinenzustand: Denkstand, Ledger, Hinweise, Verlauf (nie von Hand)
```

Hinweise:

- **Das ist ein Vorschlag auf Basis der Docs und Prompts**; die tatsächliche heutige Ordnerlage (`lernmomente/`, `drafts/`, `materials/`, `rendered/`, `.pts/`) ist vor der Umsetzung gegen den Code abzugleichen. Die Migration (Schritt 2) bildet alt auf neu ab.
- **Die Fabrik liegt nicht in jedem Denkraum.** Persona, Methodik und Phasen-Skills werden *einmal* beim Setup in das Skill-Verzeichnis des Harness installiert und mit dem Programm aktualisiert. Im Denkraum stehen nur Verträge, die auf Skills **per Name** verweisen, und ein Schablonen-Stempel (`pts-template: <n>` in `AGENTS.md`), damit das Prüfwerkzeug alte Denkräume erkennt und migriert. Sonst driften hundert Kopien der Persona auseinander.
- **Profil, Regeln, Gedächtnis liegen weiter im Datenbereich** (`<DataRoot>/profile`, `/supervisor`, `/memory`), weil sie über Denkräume hinweg gelten. Sie kommen über Tools ins Gespräch, nicht als Kopie.

### 3.2 Phasen als Verträge, nicht als Zwangsabfolge

ICM denkt in einer Pipeline mit Prüfungen. PTS ist **nicht linear**: aus Verdichten geht es zurück ins Nachdenken, ein Lernmoment kann reifen, während ein anderer noch Keim ist. Deshalb:

- Die Nummerierung beschreibt die **Verdichtung**, nicht eine Reihenfolge, die man abarbeitet. Die **Stufe lebt je Lernmoment** (`stand: keim | werden | greifbar` im Kopf von `lernmoment.md`), nicht je Raum.
- Jede Phase hat eine Prüfung, die **die Lehrkraft** bestätigt (wie heute): 01→02 „Lernmoment bestätigt“ (Denkstand), 02→03 „Reihe beginnen“ plus geklärter Lehrplanbezug, 03 „Review bestanden und von der Lehrkraft freigegeben“ (`check.md` mit `pass`/`fail: <Grund>`).
- Der Companion bekommt **nur den Vertrag der aktuellen Phase** plus die Skills, die der Vertrag nennt. Das ist ICM-Regel 7 (laden, was der Schritt braucht, unter etwa 8.000 Token). Der Modell-Benchmark (docs/MODELL_BENCHMARK.md) fand rund 25.000 Token je Runde als Ursache, warum lokale Modelle scheitern. **Das ist der eigentliche Gewinn dieses Umbaus für lokale Modelle**, unabhängig vom Harness.

### 3.3 Skills je Phase

Skills im offenen Format (`SKILL.md` mit Name und Beschreibung; von den gängigen Harnesses gelesen). Vorschlag:

| Skill | Inhalt (heute: Prompt/Preset) |
|---|---|
| `pts-haltung` | Kernprinzip: Dialograum, Mitentwickeln statt Generieren, systemische Beratungsmethoden. Aus `persona.md`, Kern von `framework.md`. Kurz, wird in jeder Phase geladen. |
| `pts-nachdenken` | Fragen der Lernenden und der Lehrkraft, Perspektiven, Whiteboard-Gebrauch, Recherche anstoßen |
| `pts-verdichten` | Lebenslauf der Lernmomente (Keim, im Werden, greifbar), Vorlage, Übergänge, Lehrplanbezug |
| `pts-finalisieren` | Reihe, Überarbeitung, Rendern, Review |
| `pts-recherche`, `pts-material`, `pts-format` | bisherige Worker-Skills (siehe 4.3) |
| `pts-reflexion` | Gespräch mit dem Supervisor über die eigene Arbeitsweise (heute Preset `pts-supervisor-reflexion`) |
| `pts-start` | Erste Runde: `pts_kontext` aufrufen, Garantiestufe nennen, Denkraum anlegen/öffnen |

Ein Skill bleibt unter etwa 3.000 Token; die langen Referenztexte (`LEARNING_DESIGN.md` usw.) liegen als Dateien, die der Skill nur bei Bedarf nennt.

---

## 4. Was Tool ist, was Datei, was Skill

### 4.1 Faustregel

- **Lesen = Datei.** Jeder Harness kann Dateien lesen; kein Tool nötig, wo kein Schutz nötig ist.
- **Schreiben mit Regeln = MCP-Tool.** Alles, was Invarianten hat (Verlauf, Rückgängig, Prüfung, Datenschutz-Gate, Schreibgrenzen), geht durch ein Tool, das die Regeln selbst durchsetzt.
- **Haltung und Ablauf = Skill.**
- **Freie Notizen** darf der Harness mit eigenen Schreibwerkzeugen in die dafür vorgesehenen Ordner legen; `.pts/`, `board/` und die gemeinsam bearbeiteten Dateien (z. B. `lernmoment.md`) sind dafür gesperrt (Abschnitte 5.3 und 6.4).

### 4.2 Aufteilung der heutigen Plugins

| Heute (Plugin) | Künftig | Anmerkung |
|---|---|---|
| `pts-denkstand-writer` (`pts_denkstand`) | **MCP-Tool** `pts_denkstand`; Zustand bleibt `.pts/denkstand-state.json`; zusätzlich lesbare Fassung `denkstand.md` (generiert) | Schreib-Seam bleibt. |
| `pts-learning-moment-binding` (`pts_learning_moment`: bind/move/…/undo/restore) | **MCP-Tool**; Ledger bleibt; `stand:` im Kopf der Datei | Rückgängig/Wiederherstellen kann keine Datei leisten. |
| `pts-whiteboard-renderer`, `whiteboard_state`, `whiteboard_rezepte` | **MCP-Tools** `pts_board_*`; Zustand `board/` | Oberfläche siehe 6.1. |
| `pts-teaching-product` (+ Editor) | **MCP-Tool** (Domäne, Produktionsgate) + **Oberfläche** (Editor) | Editor ist eigenständiger Webdienst, 23.000 Zeilen Bestand. |
| `pts-memory` (Gedächtnis, Datenschutz-Gate, Regel-Engine) | **MCP-Tools** `pts_merken`, `pts_erinnern`; Gate und Regel-Engine im Server | Gate und Maskierung sind pure Module (Schritt 1). |
| `pts-web-search` + Abfluss-Schutz (`egress-guard`, `egress-policy`) | **MCP-Tools** `pts_suche`, `pts_abruf` (heute `web_search`/`web_fetch` in `pts_research`) | Greift nur, wenn die Web-Werkzeuge des Harness gesperrt sind (5.3). |
| `pts-sidebar-show` (`pts_show`, `pts_referenz`, `pts_reaktion`, `pts_quellen`) | **MCP-Tools**; `pts_show` öffnet die Ansicht im PTS-Viewer | Sidebar entfällt (6.1). |
| `pts-supervisor` (Beobachter, Auswertung, Reflexion, Regeln, Profil) | geteilt: Reflexion + Lesetools = **Skill + MCP**; Beobachter + Vorab-Impulse = **Gateway** (6.2) | |
| `pts-workspace-git` (Sicherheitsnetz je Denkraum) | **Dienst im MCP-Server** bzw. Prüfwerkzeug; Git-Snapshots bleiben | Markiertes eigenes Repo, unverändert. |
| `pts-activity-stream`, `pts-web-brand` | entfallen bzw. gehen im Viewer auf | Reine Oberflächenbausteine. |
| Prompt, Framework, Referenztexte | **Skills + Dateien** | |

Zusätzliche Werkzeuge:

- **`pts_kontext`**: ein Aufruf am Rundenanfang; liefert Phase, Board-Änderungen der Lehrkraft seit der letzten Runde (heute `boardDelta` über `pts-context.mjs`), Anforderungsprofil, Profil-Auszug, offene Supervisor-Hinweise. **Das ist ein Modell-Gehorsams-Punkt**: wo ein Harness Hooks hat, wird der Aufruf automatisch ausgelöst (5.2); sonst verlässt sich das Konzept auf den Skill `pts-start` und auf Modelle mit zuverlässigem Tool-Aufruf.
- **`pts_status`** / `pts-doctor`: nennt die Garantiestufe (5.4) und was dafür fehlt.

### 4.3 Worker (Rollen) und Hintergrundläufe

Heute gibt es acht Rollen mit harten Werkzeug- und Schreibgrenzen und Hintergrundläufe (Recherche läuft, der Companion bleibt ansprechbar). Im agnostischen Modell:

- **Rollen werden Skills** („Arbeitsweise Recherche“, „Arbeitsweise Review“) und laufen **im selben Gespräch**. Harnesses mit Unter-Agenten (z. B. Claude Code, Opencode) können sie optional als Subagent ausführen; PTS verlangt es nicht.
- **Verlust:** Parallelität und scharfe Werkzeuggrenzen je Rolle. Die Schreibgrenzen übernehmen die MCP-Tools (`drafts`, `materials`, `rendered` je Tool), nicht mehr der Guard je Worker.
- Das ist ein **Rückschritt in der Reaktionsschnelligkeit** bei langen Recherchen; bei kleinen lokalen Modellen eher ein Vorteil (ein Kontext statt vieler).

---

## 5. Ersatz für die verlorenen Garantien

### 5.1 Der Gateway (Maskierungs-Proxy) als Schlussstein

Ein lokaler Dienst auf `127.0.0.1`, den der Harness als **Basis-URL** des Modellanbieters verwendet (z. B. `ANTHROPIC_BASE_URL`, OpenAI-kompatibler Provider mit eigener URL, entsprechende Einträge in Opencode/Codex). Er sitzt zwischen Harness und Anbieter (OpenRouter, DeepSeek, Anthropic usw.).

Aufgaben:
1. **Maskieren** ausgehender Inhalte (Namen, Schulen, Klassen → Platzhalter; harte Kennungen: Anfrage anhalten). Heutiger Stand: `plugins/pts-supervisor/lib/mask.mjs` und die Regel-Engine aus TASK-028. Wiederverwendbar, aber bisher nur für Supervisor-Aufrufe gebaut, **nicht für den Companion-Hauptaufruf** (TASK-008 „Router“ ist offen).
2. **Rückübersetzen** der Antworten (auch in Tool-Aufruf-Argumenten, damit Dateien mit echten Namen entstehen, wo die Lehrkraft das will) und **Maskieren der Tool-Ergebnisse** auf dem Rückweg ins Modell.
3. **Protokollieren** ohne Inhalt (Zeit, Regel-Kennungen), wie `[pts-egress-guard]` heute.
4. **Beobachter und Impulse** des Supervisors (6.2).
5. **Anbieterwahl/Kosten**: bring-your-own bleibt (OpenRouter mit EU-Anbietern als Empfehlung).

Echte Kosten und Risiken:
- **Maskierung muss deterministisch und über die ganze Sitzung stabil sein.** Sonst bricht der Prompt-Cache, und Anbieter mit „preserved thinking“ lehnen veränderte Verläufe ab. Denkblöcke darf der Gateway nicht umschreiben.
- **Zwei Protokoll-Dialekte** (Anthropic Messages, OpenAI Chat/Responses), Streaming, Tool-Aufrufe. Rückübersetzen über Chunk-Grenzen im Stream ist der schwierige Teil.
- **Maskierung bleibt stark reduzierend, nicht anonym** (bekannte Lücke aus `mask.mjs`: indirekt identifizierende Beschreibungen). Das ist Stand heute und ändert sich nicht, wird aber vom Gateway auf den Hauptaufruf ausgedehnt, wo Lehrkräfte mehr Freitext schreiben.
- **Abo-Anmeldungen** (Claude/ChatGPT-Abo im Harness) laufen eventuell nicht über eine eigene Basis-URL. **Vor der Festlegung zu prüfen**, welche Harnesses das erlauben; wo nicht, gilt Stufe B.
- **Chat-Apps ohne konfigurierbare URL** (Claude Desktop als Chat, ChatGPT) können nicht hinter den Gateway: Stufe C.

### 5.2 Hooks, wo vorhanden

Mehrere Harnesses bieten Ereignis-Hooks (vor dem Prompt, vor einem Werkzeug, nach einer Antwort). Wo sie existieren, ersetzen sie Teile der heutigen DSH-Haken:

| Heute (DSH) | Hook-Äquivalent (zu prüfen je Harness) |
|---|---|
| `pre-step`: Hinweise einspeisen, `pts-context` anhängen | Hook „vor dem Prompt“: `pts_kontext`-Ergebnis als Kontext anhängen |
| `tools/pre-execute`: Abfluss-Schutz auf Web-Werkzeuge | Hook „vor Werkzeug“: eigene Web-Werkzeuge ablehnen (zusätzlich zur Sperre in der Konfiguration) |
| `agent/status`: Lauf nach der Antwort | Hook „nach Antwort“ (nur wenn vorhanden) |

Die Hook-Fähigkeiten unterscheiden sich je Harness und ändern sich; **das ist eine Annahme, die pro Harness im Konformanztest belegt werden muss** (Schritt 6/8), nicht im Konzept.

### 5.3 Harness-Profile (Konfiguration statt Erzwingung)

Je unterstütztem Harness liefert PTS ein **Profil**, das beim Anlegen eines Denkraums geschrieben wird (mit Zustimmung der Lehrkraft):

- MCP-Eintrag für `pts-mcp`, Skills ins Skill-Verzeichnis, Basis-URL auf den Gateway,
- **Sperren** der Eigenwerkzeuge, die Garantien umgehen (Shell, eigene Web-Suche/-Abruf, Schreiben in `.pts/`, `board/` und gemeinsam bearbeitete Dateien), über die Berechtigungskonfiguration des Harness,
- ggf. Hooks aus 5.2.

Das ist **kein Ersatz für Erzwingung**: Die Lehrkraft (oder ein Update des Harness) kann die Konfiguration ändern. Deshalb prüft `pts-doctor` bei jedem Start der Sitzung und 5.4 meldet den Befund.

### 5.4 Ehrliche Kennzeichnung: Garantiestufen

| Stufe | Voraussetzung (vom Prüfwerkzeug festgestellt) | Aussage an die Lehrkraft |
|---|---|---|
| **A** | Gateway aktiv und vom Harness benutzt, Eigen-Web/Shell gesperrt, Schreibsperren aktiv | „Namen werden maskiert, nichts geht ungeprüft ins Netz.“ |
| **B** | MCP und Skills, aber kein Gateway oder Eigenwerkzeuge nicht gesperrt | „Recherche und Gedächtnis sind geschützt. **Was du im Gespräch schreibst, geht unmaskiert an dein Modell.**“ |
| **C** | nur Skills/Dateien (z. B. Chat-App ohne MCP) | „Keine technischen Schutzfunktionen. Bitte keine Namen von Lernenden eingeben.“ |

Die Stufe steht in `AGENTS.md` des Denkraums (generiert) und wird vom Companion bei Sitzungsbeginn in einem Satz genannt, **ohne** Aufzählung von Interna (Leitplanke: keine Technik für die Lehrkraft). Eine Stufe wird nie behauptet, sondern gemessen.

Die Datenschutzzusage des Produkts („Kein Inhalt verlässt die Maschine ohne konfigurierten Anbieter“) gilt dann **nur in Stufe A uneingeschränkt**; in B und C ist sie eingeschränkt zu formulieren. Das ist eine Produktentscheidung, nicht nur Technik (Abschnitt 9).

---

## 6. Whiteboard, Supervisor, Installer

### 6.1 Whiteboard und Oberflächen

- Heute: `packages/dsh-whiteboard` (rund 6.000 Zeilen eigener Code plus mitgelieferte tldraw-Laufzeit) hängt an der DSH-Sidebar. Gleiches gilt für Unterrichtsreihe-Editor, Fundstücke, Denkstand-Reiter.
- Künftig: **ein eigenständiger lokaler Viewer** (`127.0.0.1`, Token), vom MCP-Server gestartet, der Board, Denkstand, Unterrichtsreihe und Fundstücke zeigt. `pts_show` öffnet die passende Ansicht. Technisch zunächst ein Browser-Tab (oder PWA); eine dünne Electron-Hülle kann später folgen und ist **kein Harness**, also kein Update-Treadmill im alten Sinn (Electron wird gepflegt, aber ohne tiefe Integration).
- Speicherung, Kartenmodell und Wiederverwendung: Entwurf in 6.5. Die **Farbe/Stufe leitet sich aus `stand:`** der Datei ab. Die Regeln aus TASK-038 (Übersicht, Werkbank, Roter Faden) bleiben inhaltlich; ihre Umsetzung wandert vom Prompt in `pts-verdichten` und in die Tools.
- Änderungen der Lehrkraft am Board erreichen den Companion über `pts_kontext` (Delta).
- **Verlust:** Der Companion kann die Sidebar nicht mehr „aufklappen“; Gespräch und Viewer sind zwei Fenster nebeneinander. Das ist eine spürbare UX-Verschlechterung gegenüber der DSH-Edition und muss mit Lehrkräften getestet werden.

### 6.2 Supervisor

Der Supervisor besteht aus drei Teilen mit unterschiedlicher Portabilität:

| Teil | Künftig |
|---|---|
| **Reflexionsgespräch** (Lehrkraft spricht direkt mit dem Supervisor) | Skill `pts-reflexion` + Lese-Tools; läuft als eigene Sitzung in jedem Harness. Portabel. |
| **Auswertung, Regeln und Profil vorschlagen, Verdichtung, Gesamtbild** | Dienst im MCP-Server (eigener Modellaufruf, Maskierung wie heute); Vorschläge als Karten im Viewer. Portabel; die Auslöser (z. B. „erster bestätigter Lernmoment“) kommen aus Denkstand-Änderungen statt aus dem DSH-Sitzungsprotokoll. |
| **Beobachter vor der Antwort** (Impuls an den Companion, ohne dass die Lehrkraft eingreift) | **Nur über den Gateway** gleichwertig: Er sieht den Gesprächsstrom und kann einen Hinweis in die nächste Anfrage einfügen. Ohne Gateway (Stufe B/C): Hinweise liegen in `.pts/hinweise.md` und kommen über `pts_kontext`, **abhängig von der Folgsamkeit des Modells**. |

Kritisch: Der Beobachter an dieser Stelle verändert Anfragen **unsichtbar für die Lehrkraft und den Harness** (Prompt-Cache-Wirkung, Fehlersuche). Er braucht ein Protokoll im Viewer („Hinweis gegeben: …“), sonst ist er ein Fremdkörper. Der heutige Stand der Supervisor-Läufe ist teilweise nicht am Live-System getestet (SUPERVISOR_RUNTIME.md); diese Lücken wandern mit.

### 6.3 Installer und Betrieb

- Heute: NSIS-Wrapper → DSH-Provisionierung → Upstream-DSH-Desktop-Installer. Datenbereich, Sicherung, Migration (TASK-011/020) sind der **wertvollste wiederverwendbare Teil**.
- Künftig **„PTS Setup“**: (1) Datenbereich wie bisher; (2) `pts-mcp`, Gateway und Viewer als **ein eigenständig laufendes Paket** (gebündelte Laufzeit, damit keine Node-Installation nötig ist); (3) Skills ins Skill-Verzeichnis erkannter Harnesses; (4) Harness-Profil nur auf Zustimmung; (5) `pts-doctor`. **Das Setup installiert keinen Harness.**
- **Offene Entscheidung:** Was bekommt eine Lehrkraft, die *keinen* Harness hat? „Beliebiger Harness“ ist keine Auslieferung. Vorschlag: **ein empfohlener Referenz-Harness** (offen, mit lokalen und Cloud-Modellen nutzbar, plattformübergreifend), Stufe A getestet; weitere Harnesses sind „unterstützt“, wenn sie den Konformanztest bestehen (Abschnitt 8, Schritt 8).
- **Konformanztest** statt DSH-Mitziehen: eine feste Prüfsuite (MCP-Verbindung, Skill-Laden, Gateway-Durchlauf, Sperren wirksam, Hooks wo behauptet), je Harness und Version. Der Pflegeaufwand verschiebt sich von „interne DSH-APIs nachbauen“ zu „öffentliche Schnittstellen (MCP, Skills, Konfiguration) prüfen“. Er verschwindet nicht.

### 6.4 Gemeinsames Bearbeiten: Lehrkraft und Companion (Entwurf, noch nicht bestätigt)

**Anforderung (Projektinhaber, 2026-12-24):** Markdown mit YAML-Kopf; Ausgabe und Eingabe auch über Whiteboard oder eine Editor-Oberfläche; **gemeinsames Bearbeiten mit dem Agenten ist wichtig.** Weil manche Agenten direkt in die Datei schreiben, soll eher über **Notationen** gearbeitet werden. Mehrere Lehrkräfte gleichzeitig sind bisher nicht gefordert.

```
---
typ: lernmoment
titel: Wem glaube ich?
stand: werden
verbunden: [quelle-03, frage-kim]
---
Die Schüler merken, dass {~~alle Quellen gleich viel wert sind~>sie Quellen unterschiedlich trauen~~}.
{++Woran merkt man das? An ihrer Begründung.++}
```

**Vorschlag: CriticMarkup** (`{++neu++}`, `{--weg--}`, `{~~alt~>neu~~}`, `{>>Kommentar<<}`). Die Änderung steht als lesbarer Text in der Datei, jeder Harness kann sie schreiben, und die Oberfläche zeigt sie mit „übernehmen“ und „verwerfen“.

**Was die Notation löst und was nicht.** Sie macht sichtbar, was der Agent geändert hat, und hält den alten Wortlaut fest. Sie regelt **nicht**, wenn beide gleichzeitig schreiben oder der Agent auf altem Stand schreibt. Dafür braucht es den Abgleich.

**Abgleich und Nachmarkieren**

1. Der PTS-Server merkt sich je Datei den letzten gesicherten Stand (in `.pts/`, zusätzlich Git-Snapshots).
2. Änderungen über den PTS-Editor gelten als die der Lehrkraft. **Jede andere Änderung** an der Datei vergleicht der Server mit dem gesicherten Stand und markiert Unmarkiertes nachträglich.
3. Ein Schreiben auf altem Stand löscht dann nichts still: Der verschwundene Satz der Lehrkraft erscheint als `{--…--}` und lässt sich mit einem Klick zurückholen. Das ist der wichtigste Vorteil gegenüber reinem Zusammenführen.
4. Entfernt der Agent bestehende Markierungen (überschreibt die Datei ohne sie), stellt der Server sie wieder her. **Übernehmen und verwerfen darf nur die Lehrkraft.**
5. Tippt die Lehrkraft gerade, führt der Editor den neuen Dateistand mit seinem Puffer zusammen (drei Wege: letzter Stand, Datei, Puffer). Bei Überschneidung gilt ihr Text, die Fassung des Agenten steht als Vorschlag daneben.

Grenzen: Der Server erkennt nicht, *wer* außerhalb des PTS-Editors geschrieben hat; auch eine Änderung der Lehrkraft in einem fremden Editor erschiene als Vorschlag. Schreibt der Agent eine Datei komplett neu formuliert, wird die Markierung unlesbar; dann wird der ganze Absatz als eine Ersetzung markiert. Nach dem Nachmarkieren passt der Stand im Kopf des Agenten nicht mehr zur Datei; er muss neu lesen.

**Verträglichkeit mit Markdown und YAML**

| Stelle | Regel |
|---|---|
| YAML-Kopf | **Keine Notation.** `{` ist in YAML selbst Syntax, der Kopf würde ungültig. Felder (z. B. `stand`) ändert der Agent per Tool; die Änderung wird protokolliert und in der Oberfläche mit „rückgängig“ gezeigt. Ungültiger Kopf von außen: letzter gültiger bleibt. |
| Listen, Überschriften | Markierung **hinter** dem Zeichen: `- {++Punkt++}`, `## {~~a~>b~~}`. Sonst zerbricht die Liste. Gelöschte Punkte sehen in der Vorschau als leere Zeile aus, bis die Lehrkraft entscheidet. |
| Tabellen | Nur innerhalb einer Zelle markieren. Neue oder gelöschte Zeilen und Spalten: die Tabelle als Ganzes ersetzen (alt und neu als Blöcke). |
| Codeblöcke, Links | Nie innen markieren, immer den ganzen Block oder Link. |
| Mehrere Absätze | Erlaubt, aber die Vorschau wird schnell unschön [CriticMarkup bei pymdown](https://facelessuser.github.io/pymdown-extensions/extensions/critic); je Absatz einzeln markieren. |

Außerdem: Unterrichtsprodukt und Export rendern nur Dateien ohne offene Markierungen (oder die angenommene Fassung). Offene Markierungen kosten Kontext und können sich anhäufen; es braucht „alles übernehmen“, und bearbeitet die Lehrkraft eine markierte Stelle, gilt das als Entscheidung. CriticMarkup nennt keinen Autor; das muss PTS per Konvention lösen. **Arbeitsannahme:** alles, was der Companion an bestehenden Dateien ändert, wird markiert (der Projektinhaber kann das ändern).

**Braucht es Yjs dann noch? Für die erste Version nein.** Bei einer Lehrkraft und einem Agenten genügen Editor (z. B. CodeMirror, der den Cursor bei eingespielten Änderungen hält), Drei-Wege-Abgleich und Notation. Der Agent nimmt ohnehin nicht an einer Yjs-Sitzung teil, er schreibt in Dateien. Yjs käme zurück, wenn mehrere Personen gleichzeitig an einem Denkraum arbeiten sollen.

**Whiteboard:** siehe 6.5.

**Vor der Festlegung nachzuweisen:** kleiner Versuch mit drei Fällen (Agent markiert richtig, vergisst die Notation, schreibt auf altem Stand) an Fließtext, Liste und Tabelle.

### 6.5 Das zentrale Whiteboard (Entwurf; React Flow ist entschieden)

**Anforderung (Projektinhaber, 2026-12-24):** Lehrkraft und Agent entwickeln am Board gemeinsam Lernmomente. Visualisierung hilft mehr als Textwüsten. Die Lehrkraft soll keine Notation wie Mermaid können müssen.

**Entwurf**

- Das Board ist eine **lokale Webseite des PTS-Servers** neben dem Harness. Die Lehrkraft arbeitet nur direkt: Karte ziehen, doppelklicken und schreiben, Linie ziehen.
- Gespeichert wird als [JSON Canvas 1.0](https://jsoncanvas.org/spec/1.0/): je Board eine Datei (Übersicht, Sammeln, Werkbank). Karten mit Gewicht sind **Verweise auf Markdown-Dateien**, kurze Zettel sind Textkarten.
- Der Agent benutzt **sprechende Tools** (Karte anlegen, verbinden, gruppieren, Stufe setzen, Board lesen), nie Koordinaten und nie die Datei direkt.
- Der Server ordnet an, aber **nur neue Karten**. Was die Lehrkraft gelegt hat, bleibt liegen; Aufräumen geschieht nur auf ihren Wunsch.
- **Vorschläge des Agenten** sind gestrichelte Karten und Linien mit „übernehmen“ und „verwerfen“. Das Muster gibt es im heutigen Whiteboard schon bei Clustern und Pfeilen. Es entspricht der Markierung in Texten (6.4).

**Reicht JSON Canvas?** Für Karten, Dateiverweise, Gruppen, beschriftete Pfeile und Farben ja. Es fehlt:

| Fehlt | Lösung im Entwurf |
|---|---|
| „Vorschlag“, Urheber, gestrichelt | Zusatzdatei in `.pts/`, je Karten-ID. Eigene Felder in der Canvas-Datei regelt die Spezifikation nicht; fremde Programme könnten sie verlieren (nicht geprüft). |
| Zugehörigkeit zu Gruppen | Gruppen sind nur Rechtecke; der Server leitet die Zugehörigkeit aus der Lage ab. |
| Seiten | Eine Datei je Seite. |
| Freihandzeichnen | **Entfällt** (entschieden, Projektinhaber 2026-12-24). |
| Verlauf und Zurücksetzen | Snapshots wie heute (`.pts/`). |

**Was sich vom heutigen Whiteboard wiederverwenden lässt**

- *Ja, weitgehend:* die Logik der Werkzeuge (heute u. a. `whiteboard_add_note`, `…_connect_notes`, `…_bind_frame`, `…_arrange_sequence`, `…_propose_clusters`, `…_history`, `…_restore_version`), Rezepte, Board-Übersicht, Snapshot-Verlauf, Rückmeldungen und das Vorschlagsmuster. Die Speicherschicht muss von tldraw auf JSON Canvas umgestellt werden.
- *Nein:* der Browser-Teil (`client.js`, rund 3.800 Zeilen), er hängt an DSH-Sidebar und tldraw.
- **Bibliothek: [React Flow](https://reactflow.dev/)** (MIT, entschieden 2026-12-24); Freihandzeichnen entfällt. Unabhängig vom Umbau zu klären: tldraw verlangt laut [Lizenzseite](https://tldraw.dev/community/license) für den Produktivbetrieb einen Lizenzschlüssel, im heutigen Code habe ich keinen gefunden.

**Wie erfährt der Agent von Änderungen?**

| Harness | Weg | Grenze |
|---|---|---|
| Claude Desktop/Cowork | Plugin-Hook vor jedem Prompt hängt die Board-Änderungen an | Erst bei der nächsten Nachricht der Lehrkraft. Ein `claude://`-Link kann laut [Hilfeseite](https://support.claude.com/en/articles/14729294-open-claude-desktop-with-a-link) Text nur vorausfüllen, nicht senden; ob er im Gateway-Modus geht, ist offen. |
| OpenCode | Plugin-Hook ebenso; zusätzlich nimmt der Server Nachrichten [über seine API](https://opencode.ai/docs/server/) an | Siehe 6.6. |
| Codex | `UserPromptSubmit`-Hook | Kein geprüfter Weg vom Board in das Gespräch. |
| Rückfall überall | Jedes Board-Tool gibt die Änderungen seit dem letzten Lesen mit zurück, dazu `pts_kontext` | Hängt am Gehorsam des Modells. |

**Die wichtigste Lücke:** Heute hat das Board Knöpfe („Dazu fragen“ mit Auswahl, „Feedback“), die den Companion direkt ansprechen. In den meisten Harnesses kann PTS von außen kein sichtbares Gespräch anstoßen. 6.6 beschreibt, wie der Companion trotzdem auf das Board reagieren kann.

### 6.6 Den Companion anstoßen (Entwurf, noch nicht bestätigt)

**Idee (Projektinhaber, 2026-12-24):** Ein Cronjob prüft das Board, stupst den Agenten an und benachrichtigt die Lehrkraft über die Reaktion.

**Takt:** Kein fester Zeittakt nötig. Der PTS-Server sieht jede Board-Änderung selbst, wartet eine **Ruhepause** ab (Startwert etwa 45 s, zu erproben) und stößt dann **höchstens eine** Reaktion an. Nur bedeutsame Änderungen zählen (neue oder geänderte Karte, neue Verbindung, Stufe), bloßes Verschieben nicht. Die Reaktion erscheint als **gestrichelte Karte**, das Board weist darauf hin. Abschaltbar, mit Obergrenze je Stunde.

**Kann ein Harness dafür von außen gestartet werden?** (Stand 2026-12-24, nur Dokumentation)

| | OpenCode | Claude Code (CLI) | Claude Desktop/Cowork | Codex |
|---|---|---|---|---|
| Lauf von außen | Ja, [Server-API](https://opencode.ai/docs/server/) oder `opencode run` | Ja, [`claude -p`](https://code.claude.com/docs/en/headless) | **Nein**; ein `claude://`-Link [füllt nur vor](https://support.claude.com/en/articles/14729294-open-claude-desktop-with-a-link) | Ja, [`codex exec`](https://learn.chatgpt.com/docs/non-interactive-mode.md) |
| Laufende Unterhaltung fortsetzen | Ja, `POST /api/session/{id}/prompt`; Terminal, Web und Desktop teilen sich seit 2.0 [einen Server](https://thenewstack.io/opencode-2-shared-service/) | `--resume` für CLI-Sitzungen, nicht für die Unterhaltung in Cowork | Nein | `exec resume`; ob die App dieselbe Sitzung zeigt, ist offen |
| Nur PTS-Werkzeuge | Über Berechtigungen des Agenten | `--tools`/`--allowedTools`, eigene MCP-Konfiguration | entfällt | Sandbox, **keine** dokumentierte Werkzeug-Positivliste |
| Eigene geplante Aufgaben als Ersatz | nicht geprüft | entfällt | [Nur nach Uhrzeit](https://claude.com/docs/cowork/scheduled-tasks.md), häufigstens stündlich, jedes Mal eine neue Sitzung, lokal nur bei offener App | nicht geprüft |
| Mit Abo erlaubt | Claude-Abo nein; API-Schlüssel ja | Eigene Anmeldung im unveränderten Programm ja. Entwickler dürfen [keine Anfragen über Abo-Zugänge von Nutzern leiten](https://code.claude.com/docs/en/legal-and-compliance); ob ein automatischer Anstoß durch PTS darunter fällt, ist **unklar** | entfällt | Automatisierung [soll API-Schlüssel nutzen](https://learn.chatgpt.com/docs/non-interactive-mode.md); ChatGPT-Anmeldung nur als Sonderfall für Unternehmen |

**Vorschlag: Für Board-Reaktionen keinen Harness starten, sondern den PTS-Server selbst das Modell fragen lassen.** Er tut das für den Supervisor ohnehin (6.2).

- *Dafür:* funktioniert mit jedem Harness; keine Werkzeuge, die man absperren müsste (die Antwort kann nur eine vorgeschlagene Karte sein); PTS maskiert selbst, auch ohne Gateway; keine zwei Läufe in einer Sitzung; günstiger, weil nur Board, Denkstand und die betroffenen Dateien mitgehen.
- *Dagegen:* Diese Stimme kennt das laufende Gespräch nicht, nur was in Dateien steht. Haltung und Ton können vom Companion abweichen. Die Reaktion steht am Board, nicht im Chat; der Companion erfährt davon über `pts_kontext`. Es braucht einen API-Schlüssel oder ein lokales Modell, mit reinem Abo geht es nicht.
- *Grenze:* Es bleibt bei **einem** Modellaufruf ohne Werkzeugschleife. Sonst baut PTS wieder eine eigene Agenten-Laufzeit.
- Bei OpenCode ließe sich zusätzlich der sichtbare Anstoß ins Gespräch anbieten („Dazu fragen“).

**Was das für die Lehrkraft ändert:** Board-Inhalte gehen an das Modell, ohne dass sie auf „Senden“ drückt. Das muss beim ersten Mal gesagt und jederzeit abschaltbar sein.

### 6.7 Fortschritt sichtbar machen (Entwurf, noch nicht bestätigt)

**Anforderung (Projektinhaber, 2026-12-24):** Eine übersichtliche Anzeige, die laufend erneuert wird und von der Ideenfindung über die Lernmomente bis zur Unterrichtsreihe führt.

**Entwurf:** ein schmales Band über dem Board.

```
NACHDENKEN            LERNMOMENTE                                   REIHE
3 Fragen offen        Keim          im Werden        greifbar       in der Reihe
                      ○ Quellen     ◐ Wem glaube ich?  ● Zwei Wahrheiten   ● Einstieg
```

- Der PTS-Server berechnet es **ohne Modellaufruf** aus den YAML-Köpfen und erneuert es bei jeder Dateiänderung.
- Lernmomente wandern sichtbar nach rechts. **Rückschritte sind normal** und werden nicht als Fehler markiert. Ruhende Momente sind ausgeblendet, nicht gelöscht.
- **Keine Prozentwerte, keine Balken, keine Fristen.** Ein Klick auf einen Moment öffnet seine Karte.

**Nötige Felder**

| Datei | Felder | Wozu im Band |
|---|---|---|
| Frage (`01_nachdenken/fragen/`) | `typ: frage`, `id`, `von: lernende \| lehrkraft` | offene Fragen (offen = noch in keinem Moment als `ursprung` genannt) |
| `lernmoment.md` | `typ: lernmoment`, `id`, `titel`, `stand: keim \| werden \| greifbar`, `ursprung: [frage-ids]`, `koennen`, `lehrplan: [erwartungs-ids]`, `ruht` | Spalte, Herkunft, Lehrplanbezug |
| `03_unterrichtsprodukt/reihe.md` | `typ: reihe`, `momente: [ids in Reihenfolge]`, `ziele: [erwartungs-ids]` | Spalte „in der Reihe“, Lehrplan-Abgleich |
| `_shared/anforderungen.md` | `bundesland`, `fach`, `jahrgang`, `schulform`, `erwartungen: [{id, text, quelle, stand}]` | Bezugsgröße des Abgleichs |

Folgen für das übrige Konzept:

- **Schon ein Keim braucht eine Datei.** Heute entsteht `lernmoment.md` erst, wenn der Moment greifbar ist (TASK-038). Diese Regel müsste fallen.
- Das heutige Anforderungsprofil kennt Fach, Schule, Schulform, Jahrgang, drei Kurzzeilen und Quellen, aber **weder ein Feld für das Bundesland noch eine Liste der Erwartungen**. Beides ist neu.

**Lehrplan-Abgleich in der dritten Phase**

1. Der Companion schlägt aus den Quellen die passenden Erwartungen (Kompetenzen) vor; **die Lehrkraft bestätigt sie**. Ohne bestätigte Liste steht im Band nur „Lehrplan: noch offen“.
2. Schon in Phase 2 kann der Companion an einem Moment einen Bezug vorschlagen (gestrichelt, Vorschlagsstatus in `.pts/`).
3. In Phase 3 wählt die Lehrkraft, **welche Erwartungen die Reihe verfolgt** (`ziele`). Das Band zeigt je Ziel, welche Momente es tragen, und hebt Ziele ohne Moment hervor. Es misst nicht, wie viel vom ganzen Lehrplan „abgedeckt“ ist.
4. Ändert sich ein Moment nach dem Abgleich, erscheint „noch einmal ansehen“ (Vergleich mit dem Stand beim Abgleich, gespeichert in `.pts/`).

**Grenzen und Widerspruch**

- Das Band zeigt nur **eingetragene** Bezüge. Ob ein Moment eine Kompetenz wirklich fördert, ist ein fachliches Urteil; ein grünes Häkchen darf das nicht vortäuschen.
- Es steht in Spannung zur Leitplanke „Dialograum, kein Dashboard“: Eine Fortschrittsanzeige lädt dazu ein, Momente schnell nach rechts zu schieben. Deshalb schmal, einklappbar, ohne Zahlenziele. Ob es beim Denken hilft oder drängt, ist mit Lehrkräften zu prüfen.
- Es überschneidet sich mit dem Roten Faden auf der Übersicht: Das Band zeigt den **Stand**, der Rote Faden den **Zusammenhang**. Zeigt sich im Test Doppelung, sollte eines weichen.

---

## 7. Kosten und Risiken (ungeschönt)

1. **Garantien durch Konfiguration, nicht durch Erzwingung.** In DSH hat der Guard die Shell hart gesperrt. Hier ist es eine Einstellung. Ein Harness-Update kann sie brechen; `pts-doctor` erkennt es nur, wenn er läuft.
2. **Gehorsam des Modells wird tragend** (`pts_kontext` am Rundenanfang, Phasenwechsel, „keine Interna zeigen“). Starke Cloud-Modelle schaffen das, kleine lokale oft nicht (TASK-016: granite4.2 ohne Tool-Aufrufe). Das trifft genau die Zielgruppe „schwacher PC“; Cloud-first passt hier zur Modellstrategie.
3. **Harness-Systemprompt konkurriert mit der Persona.** Coding-Harnesses bringen eigene Anweisungen und Werkzeuge mit. `AGENTS.md`/Skills wiegen weniger als der Systemprompt. Die Wirkung ist **nicht gemessen**; erste Messung gehört in Schritt 6, bevor mehr Aufwand investiert.
4. **Oberfläche:** Die Lehrkraft arbeitet in der Oberfläche eines fremden Programms. Das kollidiert mit „Denkraum ist ein Dialograum, kein Dashboard“ und „normale Lehrkraft kennt keine Interna“. Der Viewer mildert, löst es nicht.
5. **Testmatrix:** n Harnesses × Versionen × Betriebssysteme × Modelle. Ohne Beschränkung auf 1 Referenz + wenige „unterstützte“ Harnesses wird das teurer als DSH.
6. **Auch Skills und MCP bewegen sich**, aber langsamer und breiter standardisiert als ein einzelner Harness-Kern. Das ist das Kernargument für die Richtung; es senkt die Kosten, es beseitigt sie nicht.
7. **Gateway-Aufwand** (5.1) ist der größte Einzelposten und der risikoreichste.
8. **Verlust gegenüber DSH-Edition:** Hintergrund-Worker mit Wiederaufnahme, scharfe Rollenrechte, Sidebar-Integration, Sandbox-E2E mit demselben Stack. Die DSH-Edition bleibt als Rückfall (eingefroren).
9. **Bewährtes wird neu getestet:** Die Sandbox-E2E (13/13) und der Installer-Nachweis gelten für den DSH-Stack. Das agnostische Produkt braucht eigene Nachweise, was in Aufwand und Zeitplan zu zählen ist. (Gutes Nebenprodukt: MCP-Server und Gateway lassen sich in CI auf Linux testen, ohne Windows-Lauf.)

---

## 8. Migrationspfad

Jeder Schritt ist eigenständig nützlich und hört an einer prüfbaren Stelle auf. Aufwand: grobe Schätzung in Wochen Entwicklungsarbeit mit Claude-Unterstützung, **ungeprüft**, Spannen statt Zusagen.

| # | Schritt | Ergebnis | Aufwand |
|---|---|---|---|
| 0 | **Entscheidung festhalten, DSH einfrieren.** Letzte DSH-Version fest (zuletzt TASK-040 rc.2). Dieses Konzept freigeben, `AGENTS.md` anpassen, Referenz-Harness und Zielstufen entscheiden (Abschnitt 9). | Treadmill endet sofort. | Tage |
| 1 | **Kern herauslösen.** Reine Module ohne DSH-`ctx` (Denkstand, Lernmoment-Ledger, Produkt, Regel-Engine, Maskierung, Abfluss-Regeln, Gedächtnis, Suchregister); DSH-Plugins werden dünne Adapter. | Alle bestehenden Tests grün; Kern auch ohne DSH testbar. | 2–3 |
| 2 | **ICM-Denkraum.** Schablone, `AGENTS.md`/`CONTEXT.md`, Phasen-Skills aus `framework.md`/`persona.md`, Migrationswerkzeug (mit Sicherung davor, Mechanismus aus TASK-011), Walk-Test. Läuft zunächst **noch in DSH**. | Neue Struktur im bisherigen Produkt nachgewiesen; Kontext je Runde messbar kleiner. | 3–4 |
| 3 | **`pts-mcp`.** Erst lesende Tools, dann Schreib-Tools (`pts_denkstand`, `pts_learning_moment`, `pts_board_*`, `pts_merken`, `pts_suche/abruf`, `pts_kontext`, `pts_status`). Konformanztest als MCP-Client in CI. | Gleiche Fähigkeiten über MCP; Linux-CI. | 3–4 |
| 4 | **Viewer.** Board, Denkstand, Reihe, Fundstücke als eigener Webdienst; `pts_show`. | Keine Sidebar-Abhängigkeit. | 4–5 |
| 5 | **Gateway.** Durchreichen → Maskierung des Hauptaufrufs → Rückübersetzen → Abfluss-Protokoll → Beobachter/Impulse. | Stufe A möglich. | 4–6 |
| 6 | **Erster Harness (Referenz).** Profil, `pts-doctor`, Garantiestufen, End-to-End mit echtem Modell; **Messung** Persona-Wirkung (Risiko 3) und Gehorsam (Risiko 2). | Entscheidungspunkt: weiter oder nachbessern. | 3–4 |
| 7 | **PTS Setup.** Neuer Installer (ohne Harness), Update und Sicherung wie bisher; DSH-Edition als getrennter, eingefrorener Zweig. | Auslieferbar. | 2–3 |
| 8 | **Weitere Harnesses** je Konformanztest (Hooks, Basis-URL, Sperren). | „Unterstützt“ je Version. | je 2 |

Summe bis zu einem auslieferbaren Referenz-Harness (Schritte 0–7): grob **20–30 Wochen** ohne Parallelisierung. Die Schritte 1 und 2 lohnen sich auch, falls die Richtung später kippt.

**Reihenfolge begründet:** Gateway vor „agnostisch“ ausliefern, weil er die Datenschutzaussage trägt; Messung in Schritt 6 vor weiterem Ausbau, weil Risiken 2 und 3 die Richtung nicht kippen, aber den Zuschnitt bestimmen.

---

## 9. Offene Entscheidungen für den Projektinhaber

1. **Referenz-Harness** für Lehrkräfte ohne Harness (Vergleich und Empfehlung in Abschnitt 10).
2. **Datenschutzaussage:** nur in Stufe A uneingeschränkt, B/C eingeschränkt formulieren? Oder Stufe A als Pflicht für die Auslieferung?
3. **Abo-Anmeldungen** der Lehrkräfte: wichtiger Fall (siehe 5.1), vor Schritt 5 am Harness prüfen.
4. **Viewer-Hülle:** Browser/PWA zuerst, Electron später?
5. **Rolle der DSH-Edition:** eingefroren und nur auf Wunsch, oder von Anfang an nicht mehr ausgeliefert?
6. **Verlust Hintergrund-Worker** akzeptieren (4.3)?
7. **Mehrere Lehrkräfte gleichzeitig** an einem Denkraum: derzeit nicht eingeplant.
8. **Kontext-Stempel und Migration bestehender Denkräume** (z. B. „Zukunft“, „Kann man KI trauen“): Umbau mit Sicherung davor einmalig, oder alte Denkräume nur lesbar mitführen?

---

## 10. Vergleich der Referenz-Kandidaten

**Stand der Recherche: 2026-12-24, nur Dokumentation und Fehlerberichte. Nichts davon wurde installiert oder ausprobiert.** Urteile zur Bedienbarkeit sind deshalb vorläufig.

| Kriterium | OpenCode (Desktop) | Claude Desktop mit Cowork („3P“-Modus mit Gateway) | Codex (ChatGPT-App / CLI) |
|---|---|---|---|
| Eigene Basis-URL (Gateway) | Ja, je Anbieter `settings.baseURL` [1] | Ja, Gateway muss die Anthropic-Messages-API sprechen; kein Anthropic-Konto nötig [4][5] | Ja in `config.toml`, nur `wire_api = "responses"` [9]; im App-Menü nicht wählbar, nur über Konfiguration/Terminal [10] |
| Modelle | frei: OpenRouter, Ollama, eigene Endpunkte [1] | **offiziell Claude-Modelle** [4]; im Mai 2026 wurde eine Prüfung gemeldet, die fremde Modellnamen ablehnt [6] | frei, soweit der Endpunkt Responses spricht |
| Hooks | Plugin-Hooks, auch auf Anfrage und Nachrichten [2] | Hooks aus Plugins laufen in Cowork und Chat [7]; unter Windows braucht es Git for Windows oder Hooks ohne Shell | Gute Hooks; die gehostete Websuche wird nicht erfasst, Nutzer müssen Hooks erst freigeben [11] |
| Skills | Ja, liest auch `.claude/skills` und `.agents/skills` [3] | Ja (Skills, Plugins, Marktplatz) [7] | Ja |
| MCP (lokal) | Ja | Ja [7] | Ja |
| Shell/Web abschaltbar | Ja, `deny`-Regeln und übergeordnete Richtlinien [12] | Ja, `disabledBuiltinTools`, Egress-Liste, erlaubte Ordner [8] | Ja, `web_search = "disabled"`, `shell_tool` [9] |
| Windows für Lehrkräfte | Installer vorhanden [13]; Oberfläche eines Coding-Agenten | Fertige Desktop-App, die am wenigsten nach Programmieren aussieht; Gateway-Einrichtung über Entwicklermodus oder Richtlinie [5] | App ist vom ChatGPT-Konto her gedacht; eigener Anbieter ist Bastelei |
| Stabilität und Abhängigkeit | Quelloffen. **Version 2 hat alle 1.x-Plugins gebrochen** [14]; 2026 eine Lücke zur Codeausführung im lokalen Server (behoben) [15] | Geschlossen, Hersteller bestimmt Regeln und Modelle | Geschlossen ausgelegt auf OpenAI, schnelle Änderungen |

### Empfehlung

**OpenCode Desktop als Referenz, unter Vorbehalt eines kurzen Praxistests. Claude Desktop/Cowork als zweiter „unterstützter“ Harness. Codex vorerst nicht.**

- **Ausschlaggebend ist die Modellfreiheit.** Die Modellstrategie ist „bring your own“, Cloud zuerst (OpenRouter mit EU-Anbietern), lokal wenn die Hardware reicht. Claude Desktop erlaubt das offiziell nicht. Als Referenz würde es PTS an einen Modellhersteller binden.
- **Claude Desktop ist für Lehrkräfte vermutlich die angenehmere Oberfläche.** Wenn Bedienbarkeit wichtiger ist als Modellfreiheit, kippt die Empfehlung. Lehrkräfte mit Claude-API-Schlüssel erreichen dort über den Gateway Stufe A, Lehrkräfte mit Claude-Abo nur Stufe B.
- **OpenCode-Hooks bewusst sparsam nutzen.** Sie wären mächtig genug, um sogar ohne Gateway zu maskieren. Damit entstünde aber dieselbe Kopplung wie an DSH, und der Sprung auf Version 2 zeigt das Risiko. PTS stützt sich auf MCP, Skills, Berechtigungen und Gateway; Plugins nur, wenn nichts anderes geht.

**Praxistest vor der Festlegung (1 bis 2 Tage, auf dem Windows-Rechner des Projektinhabers):** beide Apps installieren, einen Dialog mit Kern-Persona und Dummy-MCP-Server führen, Gateway-Durchreiche prüfen, Shell und Web sperren und die Sperre angreifen. Bewertet werden: Hält die Persona? Was sieht die Lehrkraft an Technik? Lässt sich alles per Setup einrichten? Läuft Cowork auf schwachen oder verwalteten Rechnern (Virtualisierung, nicht geprüft)? Erlaubt Claude Desktop eine `http://127.0.0.1`-Basis-URL (nicht dokumentiert)? Lässt sich vom Board aus ein Gespräch anstoßen (6.5, 6.6)?

### Quellen

1. https://opencode.ai/docs/providers/
2. https://opencode.ai/docs/build/plugins/server/
3. https://opencode.ai/docs/skills/
4. https://claude.com/docs/third-party/claude-desktop/gateway
5. https://openrouter.ai/docs/cookbook/coding-agents/claude-desktop-integration
6. https://github.com/anthropics/claude-code/issues/56990
7. https://claude.com/docs/third-party/claude-desktop/extensions
8. https://claude.com/docs/cowork/3p/web-tools
9. https://learn.chatgpt.com/docs/config-file/config-sample.md
10. https://continuumcode.ai/guides/continuum-in-chatgpt-desktop/ (Drittanbieter)
11. https://learn.chatgpt.com/docs/hooks.md
12. https://opencode.ai/docs/permissions
13. https://opencode.ai/de/desktop.md
14. https://thenewstack.io/opencode-2-shared-service/
15. https://securitylabs.datadoghq.com/articles/opencode-upgrade-remote-code-execution/

---

## 11. Später (nach der Erkundungsphase)

open-pts ist zunächst eine **Erkundung** mit wenigen ausgewählten Lehrkräften. Die Frage ist: Hilft der Denkraum beim Entwickeln von Lernmomenten? Die folgenden vier Themen sind bis dahin zurückgestellt:

- **Einrichtung** (Abschnitt unten, Installer aus 6.3)
- **`pts-guard`** (unten) mit Garantiestufen (5.4)
- **Maskierungs-Gateway** (5.1)
- **EU-Routing** ([MODELLE.md](MODELLE.md))

Die Regel „keine Schülerdaten“ gilt trotzdem von Anfang an.

### 11.1 Einrichtung und Wächter (Vorschlag, nicht bestätigt)

Zwei getrennte Teile, weil ein Skill nur anleitet und nichts erzwingt:

**Skill `pts-einrichten` (Gespräch).** Was ist schon vorhanden (Harness, Abo, Schlüssel)? Welches Modell passt, und reicht die Hardware für ein lokales? Dann das Profil anlegen.

**`pts-guard` (Code im PTS-Server).** Prüft Modell, Anbieter-Routing und gesperrte Werkzeuge und zeigt die **tatsächliche** Schutzstufe aus 5.4 an. Er darf nur melden, was er beobachten kann:
- Modell und Routing sieht er sicher nur, wenn die Anfragen durch den Gateway (5.1) laufen. Ein MCP-Server allein erfährt nicht, welches Modell der Harness benutzt.
- Werkzeugsperren kann er in der Konfiguration des Harness nachlesen. Ob sie wirken, zeigt erst der Konformanztest.
- Was er nicht prüfen kann, gilt als nicht geschützt.

**Zwei feste Regeln:**
1. **API-Schlüssel werden nie im Chat abgefragt.** Sie würden an das Modell gehen und im Verlauf liegen. Eingabe nur in einem lokalen Formular oder in der Einstellung des Harness, Ablage im Schlüsselspeicher des Betriebssystems.
2. **Der allererste Modellzugang wird außerhalb des Skills gelöst** (Setup aus 6.3 oder Anleitung des Harness), denn der Skill läuft erst, wenn schon ein Modell antwortet.

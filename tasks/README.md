# Aufgaben bis zum Prototyp

**Ziel der Erkundungsphase:** Mit wenigen ausgewählten Lehrkräften herausfinden, ob der Denkraum beim Entwickeln von Lernmomenten hilft.

**Prototyp heißt:** Ein Denkraum, Gespräch im Harness, Board mit Karten und Fortschrittsband daneben, ein Lernmoment entsteht gemeinsam und steht als Datei mit sichtbaren Änderungen. Keine Schülerdaten.

| Nr. | Aufgabe | Fertig, wenn | Hängt ab von | Status |
|---|---|---|---|---|
| V1 | Versuch ohne App: drei Gespräche zum selben Thema, Vergleich mit gewöhnlichem Chat (docs/VERSUCH.md) | Beobachtungen notiert, entschieden ob weiter | – | Texte liegen vor, **nicht getestet** |
| T0 | Offene Entscheidungen 1–4 mit dem Projektinhaber klären | in ENTSCHEIDUNGEN.md eingetragen | – | offen |
| T1 | Praxistest Harness (OpenCode, Claude Desktop) auf Windows: Persona, sichtbare Technik, Anstoß vom Board. **Installation nur mit Zustimmung.** | Vergleich mit Beobachtungen, Referenz entschieden | T0 teilweise | offen |
| T2 | Denkraum-Schablone (ICM): `AGENTS.md`, Verträge je Phase, Felder aus KONZEPT §6.7, Skills aus Persona/Framework | Walk-Test bestanden, Kontext je Phase gemessen | – | offen |
| T3 | Kernmodule aus pts-desktop übernehmen (Denkstand, Lernmoment) und `pts-mcp` minimal (`pts_kontext`, Lernmoment, Board) | Tools in Tests über einen MCP-Client | T2 | offen |
| T4 | Notations-Nachweis: Agent markiert richtig / vergisst / schreibt auf altem Stand, an Fließtext, Liste, Tabelle | Befund dokumentiert, Verfahren entschieden | T2 | offen |
| T5 | Board (React Flow, JSON Canvas) mit gestrichelten Vorschlägen | Lehrkraft legt, verbindet, übernimmt, verwirft; Dateien stimmen | T3 | offen |
| T6 | Fortschrittsband aus Frontmatter | ändert sich bei Dateiänderung, ohne Modellaufruf | T3, T5 | offen |
| T7 | Durchstich im Referenz-Harness mit echtem Modell | ein Lernmoment von Keim bis greifbar, mit den Testmodellen aus docs/MODELLE.md; Persona und Tool-Treue bewertet | T1, T3–T6 | offen |
| T8 | Erprobung mit wenigen ausgewählten Lehrkräften an eigenen Unterrichtsthemen. Vorher sagen: Eingaben gehen unmaskiert an den Modellanbieter; keine Schülerdaten. | Beobachtungen: Entstehen Lernmomente, was hilft, was stört | T7 | offen |

**Danach:** Entscheidung „weiter so?“, dann Board-Reaktion und Lehrplan-Abgleich.

**Später** (KONZEPT §11): Einrichtung, `pts-guard`, Maskierungs-Gateway, EU-Routing, Installer.

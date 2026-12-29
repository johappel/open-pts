# Arbeitsregeln für open-pts

## Zusammenarbeit
- Sprache: Deutsch (Gespräche, Dokumente, Commits).
- **Nicht einfach zustimmen.** Widersprich, wo es Gründe gibt, und suche gemeinsam die beste Lösung, nicht die einfachste.
- Vorgeschlagen ist nicht entschieden. Entscheidungen stehen in `docs/ENTSCHEIDUNGEN.md`; nur der Projektinhaber bewegt etwas nach „bestätigt“.
- Nicht zu schnell bauen: Zielbild klären, dann ein kleiner Nachweis, dann Code.

## Pädagogische Leitplanken
- Der Denkraum ist ein **Dialograum**, kein Dashboard. Eine normale Lehrkraft muss keine Interna kennen.
- Ein **Lernmoment** ist keine Lernschritt-Liste, sondern eine vorbereitete Gelegenheit, etwas zu erkennen oder anders zu sehen.
- Phasen: Nachdenken → Lernmomente verdichten → Unterrichtsprodukt finalisieren. Rückwege sind normal.
- Pädagogische Entscheidungen trifft die Lehrkraft. Der Companion fragt knapp, eine Frage je Runde, mit systemischen Beratungsmethoden.
- Keine „Sind Sie sicher?“-Fragen. Die Lehrkraft wird nie hilflos zurückgelassen.
- Die Reihe muss am Ende den Lehrplan des Bundeslandes treffen.

## Technik
- **Ordner vor Datei:** Was mit der Zeit mehr wird, bekommt einen Ordner und je Stück eine Datei.
- Die Wahrheit liegt in Dateien. Skills tragen die Haltung, MCP-Tools alles mit Regeln.
- Keine Bindung an interne APIs eines Harness. Nur MCP, Skills, Konfiguration, dokumentierte Hooks.
- Keine eigene Agenten-Laufzeit: höchstens einzelne Modellaufrufe im PTS-Server ohne Werkzeugschleife.
- Kein Denkraum-Inhalt verlässt die Maschine ohne ausdrücklich eingerichteten Anbieter. Eine Schutzfunktion wird nur behauptet, wenn sie am laufenden Aufbau geprüft ist.
- **Keine Schülerdaten**, von Anfang an. Solange kein Maskierungs-Gateway steht, gehen Eingaben unmaskiert an den Modellanbieter; wer mitprobiert, muss das wissen. Entwicklung und Tests nur mit erfundenen Daten.
- Keine Schlüssel und keine Nutzerdaten ins Repo.
- Abhängigkeiten: Lizenz vor Einbau prüfen.
- Kompilieren ist kein Funktionsnachweis. Nicht Ausgeführtes heißt **NICHT GETESTET**.
- Aussagen über fremde Harnesses veralten schnell: mit Quelle und Datum notieren und vor dem Bauen neu prüfen.

# Entscheidungen

Stand 2026-12-24. „Bestätigt“ heißt: ausdrücklich vom Projektinhaber gesagt. Alles andere ist Vorschlag, auch wenn es im Konzept ausgearbeitet ist.

## Bestätigt
1. Kein fester Harness, nur Tools und Skills. Grund: Die Updates eines Desktop-Harness mitzuziehen ist zu teuer.
2. open-pts wird ein eigenes Projekt mit eigenem Ordner und wird von dort aus gesteuert.
3. Gemeinsames Bearbeiten von Lehrkraft und Agent ist wichtig.
4. Zentrales Whiteboard, an dem beide Lernmomente entwickeln. Die Lehrkraft muss keine Notation wie Mermaid können. (Am 28.12. abgelöst: Der Companion hält eine Ansichtsseite, die Lehrkraft ändert im Gespräch.)
5. ~~Board-Bibliothek: React Flow.~~ Freihandzeichnen entfällt. (React Flow am 28.12. fallengelassen.)
6. Eine laufend erneuerte, übersichtliche Fortschrittsanzeige von der Ideenfindung über Lernmomente bis zur Reihe. Dem Vorschlag „schmales Band über dem Board, keine Prozentwerte, Rückschritte normal“ wurde zugestimmt.
7. open-pts steht unter einer möglichst offenen Lizenz mit Haftungsausschluss. Gewählt: MIT (bestätigt durch den Merge des Lizenz-PRs).
8. **Ordner vor Datei** (29.12.): Was mit der Zeit mehr wird, bekommt einen Ordner und je Stück eine Datei, keine immer länger werdende Liste. Passt auch besser zum ICM-Aufbau. Gilt für Ideen, Wissen, Material und Themen. `begleitung.md` und `erfahrungen.md` sind auf eine Seite begrenzt, werden immer ganz gelesen und bleiben Dateien.

## Richtung geäußert, noch nicht festgezurrt
- Dateien als Markdown mit YAML-Kopf („ich denke“).
- Weil manche Agenten direkt schreiben, „wahrscheinlich eher über Notationen arbeiten“.
- Denkräume könnten auf einer ICM-Architektur (Ordnerstruktur als Agentenarchitektur) gründen („man könnte darüber nachdenken“).
- Idee: den Agenten anstoßen, wenn sich am Board etwas tut, und die Lehrkraft über die Reaktion benachrichtigen (als „Cronjob?“ gefragt).

## Nur vorgeschlagen
- Referenz-Harness **OpenCode Desktop**, Claude Desktop/Cowork als zweiter, Codex nicht. **Nicht bestätigt.** Vorher Praxistest.
- CriticMarkup als Notation; alles, was der Companion an bestehenden Dateien ändert, wird markiert; Nachmarkieren unmarkierter Änderungen; kein Yjs in Version 1.
- JSON Canvas als Board-Format; Agenten-Vorschläge als gestrichelte Karten.
- Board-Reaktion nach Ruhepause durch einen einzelnen Modellaufruf des PTS-Servers statt Harness-Start.
- Lokaler Maskierungs-Gateway, Harness-Profile (Sperren), Garantiestufen A/B/C.
- Fortschrittsband aus Frontmatter; schon ein Keim bekommt eine Datei.
- Vor dem Board: ein Textblock „Auf dem Tisch“ oben in der Themennotiz, in der Dateiansicht neben dem Gespräch; dazu Gesprächsziel und Zeit, geparkte Nebenstränge, eigene `erfahrungen.md`, Uhrzeit je Nachricht (zum Ausprobieren in `vorlage/`).
- Auf der Seite „Auf dem Tisch“ statt Stationen eine Standzeile, die aus den Dateien berechnet wird; Lernmomente einzeln, Vorschläge des Companion zum Wählen (26.12., zum Ausprobieren; die Anzeige über dem Board aus Punkt 6 ist damit nicht neu entschieden).
- **Eigene Board-Seite** mit React Flow und kleinem lokalen Server (28.12., zum Bauen freigegeben): Kartentext nur aus den Notizen, Lage, Farben und Zettel nur von der Lehrkraft, Knopf „Companion, schau mal“ legt eine Datei in `eingang/` des Denkraums. Ohne Weckruf je Harness. `board.json` statt JSON Canvas ist eine Festlegung des Companion und nicht bestätigt.
- **Eine Seite je Thema, ohne Server** (28.12., zum Bauen freigegeben): drei Phasen, die aktuelle groß; Phase 3 zeigt eine oder mehrere Stunden. Nur zum Ansehen, geändert wird im Gespräch.
- **Eingang, Ideen, Material** (29.12., zum Bauen freigegeben): `eingang/` nimmt jeden Fund, Originale unverändert; eine Datei je Idee in `ideen/` mit YAML-Kopf, Register `ideen/CONTEXT.md`; erzeugtes Material je Thema in `material/`; übernommene Ideen hält der Companion selbst fest; der Companion fragt höchstens einmal je Gespräch und rät nie, was er nicht öffnen kann. Keine Anbindungen an Dienste. Teilen über Edufeed/Nostr ist auf später verschoben.
- Erster Versuch nur mit Text (`vorlage/`) in OpenCode, Notizen in `CONTEXT.md` je Denkraum und `begleitung.md` übergreifend; Board und Server erst danach (docs/VERSUCH.md).

## Übernommene Leitlinien aus pts-desktop (dort entschieden)
- Zielgruppe einschließlich Referendarinnen und Referendare; Endprodukt muss den Lehrplan treffen.
- Lernmoment = beabsichtigter Aha-Moment, nicht Lernschritt.
- Denkraum ist ein Dialograum, kein Dashboard; keine „Sind Sie sicher?“-Fragen; der Supervisor entscheidet und handelt selbst.
- Modelle und Schlüssel bringt die Lehrkraft mit; Neigung zu Cloud zuerst (Empfehlung OpenRouter mit EU-Anbietern), lokal nur bei passender Hardware.

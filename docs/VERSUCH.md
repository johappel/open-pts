# Versuch: Wird aus Gesprächen eine Begleitung?

Nur Text, keine App. **In OpenCode noch nicht mit einem Modell getestet.** Dort ist nur geprüft, dass OpenCode 1.19.6 (Kommandozeile) die Skills in einer Kopie von `vorlage/` findet. Simuliert wurde außerhalb von OpenCode mit gespielten Lehrkräften und Claude-Modellen. Dass OpenCode der richtige Ort ist, ist eine Annahme.

## Einrichten
1. Den Ordner `vorlage/` **aus dem Repo hinaus** kopieren, zum Beispiel nach `F:\pts-versuch` (der versteckte Ordner `.agents` muss mit). Echte Gespräche bleiben dort.
2. Den kopierten Ordner in OpenCode öffnen und das Modell selbst wählen: `deepseek/deepseek-v4.1-flash-1214` über OpenRouter. Es ist mit diesen Texten noch ungeprüft. Claude Haiku 5.5 wird nicht empfohlen: In den Simulationen waren seine Notizen regelmäßig falsch.
3. OpenCode lädt auch persönliche Regeldateien mit (`~/.config/opencode/AGENTS.md`, ersatzweise `~/.claude/CLAUDE.md`). Gibt es eine, vorher beiseitelegen.

**Vor dem ersten Gespräch:** Eingaben gehen unmaskiert an den Modellanbieter. Keine Schülerdaten. Die Funktion zum Teilen von Sitzungen (`/share`) nicht benutzen.

**Der Prüfer** läuft als Unteragent mit demselben Modell. OpenCode zeigt je Aufruf eine Zeile; sein Bericht steht in einer Untersitzung und muss nicht gelesen werden. Belegtes sammelt sich in `wissen/`; freigeben kannst nur du.

**Rückmeldung** gibst du jederzeit im Gespräch („kürzer, bitte“). Nachsehen kannst du sie in `begleitung.md`. Werkzeugdetails lassen sich ausblenden („Hide tool details“). Eine Websuche gibt es mit OpenRouter nicht ohne Zusatz, nur das Abrufen von Seiten.

## Board
- Start: Doppelklick auf `vorlage/board-starten.cmd` (Windows) oder `board-starten.command` (macOS); braucht Node. Das Board läuft nur auf diesem Rechner (`http://127.0.0.1:4780`).
- Das Board folgt dem Gespräch: Es zeigt das Thema, das zuletzt in `denkraeume/aktuell.txt` oder in einer Themennotiz geschrieben wurde.
- Unter 900 px Breite (neben dem Gespräch) eine Liste: Leitfrage, Lernmomente in Reihenfolge mit Stufe und Notizen, Offenes. Breiter die freie Fläche.
- Karten entstehen aus den Zeilen „Lernmoment N“ und „Vorschlag N“ der Themennotiz. Ziehen, färben, Zettel schreiben; gespeichert wird von selbst. „Companion, schau mal“ übergibt die Änderungen, gelesen werden sie bei der nächsten Nachricht.
- Geprüft: in einem Browser ohne Fenster mit erfundenen Daten (ziehen, umordnen, färben, Zettel, Übergabe, Anzeige gelesen, Themenwechsel, Breite 680 px). **Nicht getestet:** macOS, OpenCode, ob der Companion die Übergabe in jedem Gespräch zuverlässig liest, Bedienung mit Finger oder Tastatur.
- Quelltext in `board-quelle/`, neu bauen mit `npm install` und `npm run build`.

## Auf dem Tisch, Ziel und Uhr
- Die Themennotiz (`denkraeume/<kurzname>/CONTEXT.md`) in der Dateiansicht neben dem Gespräch offen halten. Oben steht „Auf dem Tisch“; Zeilen lassen sich dort kommentieren. **Nicht getestet:** ob sich die Ansicht beim Schreiben selbst aktualisiert. Zeigt sie Altes, neu öffnen und notieren.
- Die Uhrzeit hängt nur in Claude Code automatisch an jeder Nachricht (`.claude/settings.json`, ein Befehl `date`; braucht unter Windows Git Bash). Geprüft in einer Probe mit Claude Code 2.1.266 auf der Kommandozeile; diese Version las `AGENTS.md` erst über eine `CLAUDE.md` mit der Zeile `@AGENTS.md`. In OpenCode muss der Companion sie selbst abfragen; eine Erweiterung dafür ist nicht gebaut.

**Die Seite:** `vorlage/tisch.mjs` erzeugt je Thema `tisch.html` (Ziel, eine Standzeile aus den Dateien, „Auf dem Tisch“ mit Vorschlägen zum Wählen, darunter der Entwurf); braucht Node. In Claude Code läuft es über Hooks, in OpenCode muss der Companion den Befehl selbst ausführen. Geprüft: Über einen lokalen Webserver lädt die Seite bei Änderungen selbst neu. Die Vorschau im Browserfenster von Claude Desktop zeigt eine Momentaufnahme und muss neu geöffnet werden. **Nicht getestet:** Dateiansicht und Browser in OpenCode.

## Ablauf
- Ein echtes Thema, **drei Gespräche an verschiedenen Tagen**, je etwa 20 bis 30 Minuten. Jedes Mal eine neue Sitzung, damit nur die Notizen tragen.
- **Vergleich:** dasselbe Thema mit demselben Modell in einem gewöhnlichen Chat ohne PTS, an den drei Tagen **in derselben Unterhaltung** weitergeführt. So macht es, wer PTS nicht hat.
- Beide Male mit demselben ersten Satz beginnen und die Reihenfolge wechseln, weil das zweite Gespräch vom ersten profitiert.

## Danach je Gespräch notieren (zwei Minuten)
**Zuerst die Notizen gegenlesen** (`CONTEXT.md` des Themas und `begleitung.md`) und Falsches berichtigen, sonst trägt es ins nächste Gespräch.

1. Gab es einen Moment, der dich überrascht hat? Kam er auch im anderen Chat?
2. Ab dem zweiten Tag: Hat er an etwas angeknüpft, das dir wichtig war und das du selbst nicht mehr im Blick hattest?
3. Was hat gestört? (Zu viele Fragen, zu früh zur Stunde, Technik im Vordergrund, …) Sag es auch dem Companion, und prüfe beim nächsten Mal, ob er es befolgt.

Und am Ende: Wie oft mussten die Notizen berichtigt werden?

## Was daraus folgt
| Ergebnis | nächster Schritt |
|---|---|
| Denkraum bei Frage 1 oder 2 klar besser | zwei Kolleginnen oder Kollegen probieren es |
| kaum Unterschied | die Texte ändern und wiederholen, nichts bauen |
| Notizen fehlen oder sind falsch | zuerst das Schreiben der Notizen lösen |

Ein Versuch mit einer Person, die weiß, was sie testet, ist ein Hinweis und kein Beweis.

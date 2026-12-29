# Versuch: Wird aus Gesprächen eine Begleitung?

Nur Text, keine App. **In OpenCode noch nicht mit einem Modell getestet.** Dort ist nur geprüft, dass OpenCode 1.19.6 (Kommandozeile) die Skills in einer Kopie von `vorlage/` findet. Simuliert wurde außerhalb von OpenCode mit gespielten Lehrkräften und Claude-Modellen. Dass OpenCode der richtige Ort ist, ist eine Annahme.

## Einrichten
1. Den Ordner `vorlage/` **aus dem Repo hinaus** kopieren, zum Beispiel nach `F:\pts-versuch` (der versteckte Ordner `.agents` muss mit). Echte Gespräche bleiben dort.
2. Den kopierten Ordner in OpenCode öffnen und das Modell selbst wählen: `deepseek/deepseek-v4.1-flash-1214` über OpenRouter. Es ist mit diesen Texten noch ungeprüft. Claude Haiku 5.5 wird nicht empfohlen: In den Simulationen waren seine Notizen regelmäßig falsch.
3. OpenCode lädt auch persönliche Regeldateien mit (`~/.config/opencode/AGENTS.md`, ersatzweise `~/.claude/CLAUDE.md`). Gibt es eine, vorher beiseitelegen.

**Vor dem ersten Gespräch:** Eingaben gehen unmaskiert an den Modellanbieter. Keine Schülerdaten. Die Funktion zum Teilen von Sitzungen (`/share`) nicht benutzen.

**Der Prüfer** läuft als Unteragent mit demselben Modell. OpenCode zeigt je Aufruf eine Zeile; sein Bericht steht in einer Untersitzung und muss nicht gelesen werden. Belegtes sammelt sich in `wissen/`; freigeben kannst nur du.

**Belege in den Notizen:** Wo die Notizen oder die Seite etwas als deine Entscheidung ausgeben, steht dein Satz dazu (auf der Seite zum Aufklappen), sonst „Vorschlag“. Vor dem Abschied sagt der Companion, was er als deine Entscheidung notiert hat. Ein zweiter Blick durch ein Modell ist freiwillig und aus: `pts-notizpruefer.md.aus` unter `.opencode/agents/` oder `.claude/agents/` in `.md` umbenennen; in OpenCode kannst du bei `model:` jedes Modell eintragen. Er liest nur die Dateien und kann eine Zeile nur auf „Vorschlag“ zurückstufen. Er sieht das Gespräch nicht und erkennt deshalb kein erfundenes Zitat; das siehst nur du.

**Rückmeldung** gibst du jederzeit im Gespräch („kürzer, bitte“). Nachsehen kannst du sie in `begleitung.md`. Werkzeugdetails lassen sich ausblenden („Hide tool details“). Eine Websuche gibt es mit OpenRouter nicht ohne Zusatz, nur das Abrufen von Seiten.

## Die Seite
- Je Thema eine `denkraeume/<kurzname>/seite.html`: Doppelklick, kein Server, kein Node. Inhalt und Darstellung stehen in derselben Datei; der Companion ändert nur den Block oben.
- Drei Phasen auf einer Seite, die aktuelle groß: worum es geht, Lernmomente, Unterrichtsprodukt mit einer oder mehreren Stunden und Lehrplan.
- Nur zum Ansehen. Verschieben und Anmerken geschieht im Gespräch.
- Ein Klick auf Strang, Lernmoment, Stunde, Schritt oder offene Frage bietet „Bezug kopieren“ an; der Text wird im Gespräch eingefügt.
- Langfristiger Rahmen in der Kopfzeile; Zeit und Ziel für heute in einer eigenen Zeile, nur an diesem Tag.
- Oben steht „Stand“: im Browser die Änderungszeit der Datei, im Vorschaufenster die Zeile, die der Companion setzt.
- Im normalen Browser schaut die Seite alle paar Sekunden nach und zeichnet nur bei Änderungen neu, ohne sich neu zu laden. Das Seitenfenster von Claude Desktop zeigt eine Momentaufnahme und muss neu geöffnet werden.
- Ändert sich die Darstellung der Vorlage, müssen bestehende Themen ihre Seite neu bekommen (Inhaltsblock übernehmen).
- **Nicht getestet:** macOS, OpenCode, Firefox und Safari.

## Auf dem Tisch, Ziel und Uhr
- Die Themennotiz (`denkraeume/<kurzname>/CONTEXT.md`) in der Dateiansicht neben dem Gespräch offen halten. Oben steht „Auf dem Tisch“; Zeilen lassen sich dort kommentieren. **Nicht getestet:** ob sich die Ansicht beim Schreiben selbst aktualisiert. Zeigt sie Altes, neu öffnen und notieren.
- Die Uhrzeit hängt nur in Claude Code automatisch an jeder Nachricht (`.claude/settings.json`, ein Befehl `date`; braucht unter Windows Git Bash). Geprüft in einer Probe mit Claude Code 2.1.266 auf der Kommandozeile; diese Version las `AGENTS.md` erst über eine `CLAUDE.md` mit der Zeile `@AGENTS.md`. In OpenCode muss der Companion sie selbst abfragen; eine Erweiterung dafür ist nicht gebaut.


## Seiten öffnen
- Der Companion öffnet Seiten selbst im normalen Browser und verlinkt keine HTML-Datei, weil Harnesses sie als Quelltext zeigen. Ersatz: Doppelklick auf „Meine Themen“ (`.cmd` unter Windows, `.command` unter macOS; unter Linux `uebersicht.html`).
- Claude Code fragt je nach Berechtigungsmodus vor dem Befehl nach. OpenCode erlaubt Befehle in der Voreinstellung.
- **Nicht getestet:** macOS und Linux, ein Rechner, auf dem `.html` mit einem Editor verknüpft ist.

## Wiederfinden
- Ohne genanntes Thema zeigt der Companion eine nummerierte Liste; `uebersicht.html` zeigt dasselbe als Seite. „Weitermachen“ kopiert den Startsatz für ein neues Gespräch.
- Die Übersicht kann keine Ordner auflisten. Die Namen schreibt der Companion in `denkraeume/aktuell.js`; ein von Hand angelegter Ordner erscheint erst nach dem nächsten Gespräch.

## Eingang, Ideen, Material
- In `eingang/` kommt alles, was dir begegnet, ohne Sortieren. Du kannst auch etwas ins Gespräch einfügen (etwa aus einem Messenger) oder „Merk dir die Idee“ sagen.
- `ideen/` hat eine Datei je Idee; `ideen/CONTEXT.md` ist das Register mit einer Zeile je Idee. Zu Beginn liest der Companion nur das Register. Die Originale bleiben unverändert.
- Übernimmst du beim Planen eine Idee, hält er sie selbst fest. Von sich aus bringt er höchstens eine passende Idee je Gespräch ein.
- Erzeugtes Material liegt beim Thema in `material/`.
- Sammelst du schon woanders (Cloud-Ordner am Handy), nenne den Ordner einmal. Er wird nur gelesen. Es gibt keine Anbindung an einzelne Dienste und kein Teilen.
- Was der Companion nicht öffnen kann, fragt er nach, statt zu raten.
- **Nicht getestet:** OpenCode, ein Ordner außerhalb des Versuchsordners (OpenCode fragt dort voraussichtlich nach Erlaubnis), Word- und Videodateien.

## Vor dem Abschied
- Will sie etwas unterrichten und es gibt noch keinen Entwurf, schreibt der Companion vor dem Abschied selbst einen (halbe Seite, als Vorschlag). Wer nur nachdenken wollte, bekommt keinen.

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

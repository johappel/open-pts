# Versuch: Wird aus Gesprächen eine Begleitung?

Nur Text, keine App. **Noch nicht mit einem Modell getestet.** Geprüft ist nur, dass OpenCode 1.19.6 (Kommandozeile) die beiden Skills in einer Kopie von `vorlage/` findet. Dass OpenCode der richtige Ort ist, ist eine Annahme.

## Einrichten
1. Den Ordner `vorlage/` **aus dem Repo hinaus** kopieren, zum Beispiel nach `F:\pts-versuch` (der versteckte Ordner `.agents` muss mit). Echte Gespräche bleiben dort.
2. Den kopierten Ordner in OpenCode öffnen und das Modell selbst wählen: `deepseek/deepseek-v4.1-flash-1214` über OpenRouter.
3. OpenCode lädt auch persönliche Regeldateien mit (`~/.config/opencode/AGENTS.md`, ersatzweise `~/.claude/CLAUDE.md`). Gibt es eine, vorher beiseitelegen.

**Vor dem ersten Gespräch:** Eingaben gehen unmaskiert an den Modellanbieter. Keine Schülerdaten. Die Funktion zum Teilen von Sitzungen (`/share`) nicht benutzen.

## Ablauf
- Ein echtes Thema, **drei Gespräche an verschiedenen Tagen**, je etwa 20 bis 30 Minuten. Jedes Mal eine neue Sitzung, damit nur die Notizen tragen.
- **Vergleich:** dasselbe Thema mit demselben Modell in einem gewöhnlichen Chat ohne PTS, an den drei Tagen **in derselben Unterhaltung** weitergeführt. So macht es, wer PTS nicht hat.
- Beide Male mit demselben ersten Satz beginnen und die Reihenfolge wechseln, weil das zweite Gespräch vom ersten profitiert.

## Danach je Gespräch notieren (zwei Minuten)
1. Gab es einen Moment, der dich überrascht hat? Kam er auch im anderen Chat?
2. Ab dem zweiten Tag: Hat er an etwas angeknüpft, das dir wichtig war und das du selbst nicht mehr im Blick hattest?
3. Was hat gestört? (Zu viele Fragen, zu früh zur Stunde, Technik im Vordergrund, …)

Und am Ende: Stimmt, was in `begleitung.md` steht?

## Was daraus folgt
| Ergebnis | nächster Schritt |
|---|---|
| Denkraum bei Frage 1 oder 2 klar besser | zwei Kolleginnen oder Kollegen probieren es |
| kaum Unterschied | die Texte ändern und wiederholen, nichts bauen |
| Notizen fehlen oder sind falsch | zuerst das Schreiben der Notizen lösen |

Ein Versuch mit einer Person, die weiß, was sie testet, ist ein Hinweis und kein Beweis. Claude Haiku 5.5 kommt erst dran, wenn der Ablauf mit dem ersten Modell steht.

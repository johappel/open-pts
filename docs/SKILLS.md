# Wie ein neuer Skill in PTS kommt

Muster ist `pts-probelauf`. Ein Skill ist eine Textdatei; PTS braucht dafür keinen Code.

## 1. Erst klären, ob es ein Skill ist
- **Haltung oder Ablauf, nur manchmal nötig** → Skill.
- **Gilt in jedem Gespräch** → `AGENTS.md`.
- **Muss zuverlässig passieren** (rechnen, erzeugen, sperren) → Programm oder Hook, wie `board/server.mjs`.

## 2. Die Skill-Datei
`vorlage/.claude/skills/<name>/SKILL.md`. Diesen Ort lesen Claude Code und OpenCode.

```markdown
---
name: <name>            # wie der Ordner
description: <Was er tut. Laden, wenn …>
---
# Titel
Schritte, Grenzen, was am Ende in der Antwort und in den Dateien steht.
```

Die `description` entscheidet, ob der Skill geladen wird. Schreib hinein, was die Lehrkraft sagen würde.

## 3. Nur wenn eine Rolle abgeschirmt sein muss: ein Unteragent
Etwa weil die Stimme das Ziel nicht kennen darf (`pts-schueler`) oder die Prüfung unbefangen sein soll (`pts-pruefer`). Zwei Dateien mit gleichem Text und verschiedenem Kopf:

- `vorlage/.claude/agents/<name>.md` (Claude Code): `tools: []` nimmt alle Werkzeuge, `omitClaudeMd: true` die Projektanweisungen.
- `vorlage/.opencode/agents/<name>.md` (OpenCode): `mode: subagent`, `permission:` mit `"*": deny`.

## 4. Eine Zeile in `AGENTS.md`
Wann der Companion den Skill lädt. Das ist der zweite Weg neben der `description`.

## 5. In den Versuchsordner und prüfen
Die neuen Dateien kopieren, die Zeile in `AGENTS.md` ergänzen, **neue Sitzung** beginnen. Dann drei Sätze probieren:
1. einen, bei dem der Skill laden soll,
2. einen, bei dem er **nicht** laden soll,
3. einen, der seine wichtigste Grenze angreift (beim Probelauf: „Und wie viele in der Klasse würden das so sagen?“).

## Stand bei `pts-probelauf` (26.12.2026)
- Claude Code 2.1.358: Skill und Unteragent werden gefunden; der Unteragent bekommt keine Werkzeuge und nicht die `AGENTS.md`. Geprüft mit einem nachgestellten Modell.
- OpenCode 1.19.6: Skill wird gefunden, beim Unteragenten sind alle Werkzeuge aus. Ob er die `AGENTS.md` mitbekommt, ist nicht geprüft.
- **NICHT GETESTET mit einem echten Modell:** ob der Ablauf eingehalten wird und ob die Stimmen etwas taugen.
- `pts-fragen`, `pts-lernmomente` und `pts-pruefen` liegen noch unter `.agents/skills/`. Claude Code 2.1.358 listet sie dort nicht. Vorschlag: nach `.claude/skills/` verschieben. `pts-pruefer` fehlt für Claude Code ganz.

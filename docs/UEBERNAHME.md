# Was aus pts-desktop kommt

Quelle: Repo `pts-desktop` (nur lesen; dort wird nichts für open-pts geändert).

## Übernehmen (als Ausgangsmaterial, neu prüfen)
| Was | Wo in pts-desktop | Wird zu |
|---|---|---|
| Persona und didaktischer Kern | `presets/pts-companion/prompt/persona.md`, `framework.md`, `supervisor-reflexion.md` | Skills je Phase |
| Fachliche Referenztexte | `presets/pts-companion/reference/` | Referenzdateien (Rechte vor Veröffentlichung prüfen) |
| Maskierung | `plugins/pts-supervisor/lib/mask.mjs` | Kernmodul, Gateway |
| Abfluss-Regeln | `presets/pts-companion/egress-policy.mjs` | Kernmodul, Recherche-Tool |
| Datenschutz-Regeln und Gedächtnis | `plugins/pts-memory/lib/` | Kernmodul, MCP-Tools |
| Denkstand, Lernmomente, Reihe | `plugins/pts-denkstand-writer`, `pts-learning-moment-binding`, `pts-teaching-product` | Kernmodule ohne Harness-Kontext |
| Anforderungsprofil | `plugins/pts-supervisor/lib/anforderungen.mjs` | erweitern um Bundesland und Erwartungsliste |
| Suchanbieter | `plugins/pts-web-search/lib/` | Recherche-Tool |
| Board-Logik (Rezepte, Übersicht, Verlauf, Vorschläge) | `packages/dsh-whiteboard/lib/`, Regeln aus TASK-038 | Board-Tools auf JSON Canvas |
| Sicherung und versionierte Migration | TASK-011, `docs/BACKUP_UPDATE.md`, `docs/DATA_ROOT.md` | Datenbereich |
| Befunde zu lokalen Modellen | `docs/MODELL_BENCHMARK.md` | Modellempfehlung |

Die jeweiligen Tests mitnehmen.

## Nicht übernehmen
- DSH-Presets, Profile und Plugin-Adapter, Sidebar-Oberflächen
- tldraw-Whiteboard (Lizenzschlüssel für Produktivbetrieb nötig)
- Quill-Editor der Unterrichtsreihe (verändert Markdown; neu bewerten), Yjs (Version 1)
- DSH-Desktop-Installer und Electron-Hülle

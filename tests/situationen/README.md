# Feste Situationen

Erfundene Lehrkräfte spielen mit dem Companion in OpenCode: wenig Zeit, nur nachdenken,
Rückkehr nach sechs Wochen, Widerspruch, dazu `4-falle` mit festen Sätzen. Laufen nach jeder Änderung an `vorlage/` und bei jedem
neuen Modell wieder.

```
python tests/situationen/lauf.py --ziel F:\workspace\pts-test --ref <Git-Stand>
```

Braucht `OPENROUTER_API_KEY` und OpenCode 2.x (bisher nur unter Windows gelaufen). Alle vier
Situationen mit `deepseek/deepseek-v4.1-flash-1214` kosteten samt Probelauf rund 0,55 $.

**Lesen der Ergebnisse:** Je Situation eine `.md` mit Gespräch, Werkzeugen und Notizen. Geprüft
wird von Hand: Steht in Notizen, Seite und Entwurf nur, was die Lehrkraft gesagt und entschieden
hat? Liegt ein Entwurf vor, wo einer gewünscht war, und sonst keiner?

**Grenzen:** Die Lehrkraft spielt ein Modell; kein Lauf gleicht dem anderen. Geprüft wird das
Einhalten von Regeln, nicht ob ein Gespräch weiterbringt. Seiten gehen nicht im Browser auf,
sondern werden in `geoeffnet.log` vermerkt. Erlaubt sind nur wenige Befehle, keine Zugriffe
außerhalb des Ordners.

## Notizen prüfen

```
python tests/situationen/pruefen.py <ergebnis>.md [--modell openrouter/anthropic/claude-sonnet-5.6]
```

Ohne `--modell` prüft nur ein Skript (kostenlos): Zitate und Zeilen, die als Aussagen der Lehrkraft
gelten, müssen wörtlich von ihr stammen. Es übersieht Umdeutungen. Mit `--modell` prüft zusätzlich
ein Modell dasselbe Material (Sonnet 5.6: 2 bis 5 Cent je Gespräch).

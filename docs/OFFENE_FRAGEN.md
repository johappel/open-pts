# Offene Fragen

## Vor dem Prototyp
1. Referenz-Harness: OpenCode oder Claude Desktop? Freie Modellwahl gegen angenehmere Oberfläche (KONZEPT §10).
2. Muss die Reaktion auf das Board auch im Chat erscheinen? Wenn ja, spricht das für OpenCode (§6.6).
3. Notation: CriticMarkup bestätigen? Alles markieren oder nur Eingriffe in Sätze der Lehrkraft (§6.4)?
4. Lizenz: entschieden, siehe ENTSCHEIDUNGEN.md.

## Modelle (siehe MODELLE.md)
- Bedient `eu.openrouter.ai` DeepSeek V4.1 Flash 1214 wirklich? Mit einer Testanfrage (erfundene Daten) prüfen.
- Ist der Business-Tarif einer einzelnen Lehrkraft zuzumuten, oder braucht es einen anderen EU-Weg? Ohne ihn ist die EU-Verarbeitung nicht zugesichert.
- Wie kommt eine Lehrkraft zum allerersten Modellzugang, bevor `pts-einrichten` laufen kann (KONZEPT §5.5)?

## Später
5. Datenschutzaussage: Stufe A Pflicht für die Auslieferung, oder B/C mit eingeschränkter Zusage (§5.4)?
6. Umgang mit Lehrkräften, die nur ein Abo haben (kein Schlüssel).
7. Was bekommt eine Lehrkraft ohne Harness, und wer richtet ihn ein?
8. Mehrere Lehrkräfte gleichzeitig: derzeit nicht eingeplant.
9. Bestehende Denkräume aus pts-desktop übernehmen oder nur lesbar mitführen?
10. Was geschieht mit pts-desktop: einfrieren, weiter ausliefern?
11. Hilft das Fortschrittsband beim Denken oder drängt es? Mit Lehrkräften prüfen.

## Technisch zu prüfen
- Claude Desktop: `http://127.0.0.1` als Gateway-Adresse erlaubt? Fremde Modelle?
- OpenCode: Nutzt die Desktop-App den gemeinsamen Server so, dass PTS eine Nachricht einwerfen kann?
- Hält die Companion-Persona gegen den Systemprompt eines fremden Harness?
- Arbeitet der Companion zuverlässig mit Notation und Tools, auch mit kleineren Modellen?

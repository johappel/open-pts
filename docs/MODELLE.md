# Testmodelle

**Praxiserfahrung, keine Entscheidung.** Stand 2026-12-24. Die Modellwahl bleibt frei: Die Lehrkraft bringt Anbieter und Schlüssel mit.

## Erste Testmodelle für den Prototyp
Mit diesen beiden gibt es derzeit die besten Erfahrungen (Angabe des Projektinhabers, hier nicht nachgemessen):

| Modell | Kennung bei OpenRouter |
|---|---|
| DeepSeek V4.1 Flash, Stand 1214 | `deepseek/deepseek-v4.1-flash-1214` |
| Claude Haiku 5.5 | `anthropic/claude-haiku-5.5` |

## Später: EU-Verarbeitung über OpenRouter
Zurückgestellt bis nach der Erkundungsphase.

Aus den Seiten von OpenRouter, abgerufen am 2026-12-24 (teils zwischengespeicherte Stände vom Vortag). Nichts davon wurde mit einer Anfrage geprüft.

- Die Zusage „Verarbeitung in der EU“ gibt es über `https://eu.openrouter.ai/api/v1`. Dafür ist der **Business-Tarif** nötig (selbst buchbar, ohne Vertrag, 8 % Aufschlag auf Guthabenkäufe), Enterprise geht auch. „EU“ umfasst dort EU/EWR, Vereinigtes Königreich und Schweiz. Ohne passenden Endpunkt schlägt die Anfrage fehl.
- **Claude Haiku 5.5:** Amazon Bedrock (EU) und Google Vertex (EU), je 0,11 $ / 0,55 $ pro Mio. Token (Ein-/Ausgabe).
- **DeepSeek V4.1 Flash 1214: unsicher.** Die Modellseite nennt Inceptron als europäischen Anbieter (0,12 $ / 0,50 $). Ein Blogbeitrag von OpenRouter sagt dagegen, die EU-Route decke die dort genannten DeepSeek-Varianten nicht ab.

Quellen: [EU-Routing](https://openrouter.ai/business/eu) · [DeepSeek V4.1 Flash 1214](https://openrouter.ai/deepseek/deepseek-v4.1-flash-1214) · [Claude Haiku 5.5](https://openrouter.ai/anthropic/claude-haiku-5.5) · [Blog zu DeepSeek auf US-/EU-Servern](https://openrouter.ai/blog/insights/run-deepseek-us-eu-servers/)

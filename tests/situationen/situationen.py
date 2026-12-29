# -*- coding: utf-8 -*-
"""Feste Situationen. Alle Personen, Klassen und Vorfälle sind erfunden.

Je Situation: wer die gespielte Lehrkraft ist, ihr erster Satz (wörtlich, damit
jeder Lauf gleich beginnt), höchstens so viele Beiträge, was danach zu prüfen ist
und optional Notizen, die schon im Ordner liegen.
"""

_VORBESTAND_VULKANE = {
    "denkraeume/vulkane/CONTEXT.md": """# Vulkane

## Auf dem Tisch

- **Gerade dran:** Einstieg in die Reihe
- **Verabredet:** Sie lässt die Klasse vorher aufmalen, wie es unter einem Vulkan aussieht (bis Ende November)
- **Offen:** Was tun mit dem Bild vom flüssigen Erdinneren?
- **Geparkt:** Ausflug ins Museum
- **Gehalten:** –

Zuletzt: 17.11.2026, 16:10

## Wo wir stehen
Ein Lernmoment ist im Werden. Sie will erst sehen, was die Kinder sich vorstellen.

## Was die Lehrkraft daran bewegt
„Die glauben alle, unter uns ist ein riesiger See aus Lava.“
""",
    "seite": """# Warum gibt es Vulkane nicht überall?
Klasse: Realschule, Erdkunde · 6 · Niedersachsen
Ziel: eine Reihe
Stand: 17.11.2026, 16:10
Phase: Lernmomente
Jetzt zu entscheiden: Was tun mit dem Bild vom flüssigen Erdinneren?

## Worum es geht
Auslöser: „Die glauben alle, unter uns ist ein riesiger See aus Lava.“
Am Ende: Gestein ist fast überall fest und schmilzt nur an bestimmten Stellen.

## Lernmomente
- Lernmoment 1: Unter uns ist nicht einfach ein Lavasee – im Werden
  - Kurz: kein Lavasee
  - Stand: erst Vorstellungen der Kinder sehen
  - Fehlt: was die Zeichnungen zeigen

## Unterricht
""",
    "begleitung.md": """# Was ich über unsere Zusammenarbeit gelernt habe

Du kannst alles hier lesen, ändern und löschen. Höchstens eine Seite.

## Was dich weiterbringt
- Konkrete Szenen aus der Klasse

## Statt … lieber … (höchstens fünf)
- statt langer Erklärungen lieber kurz, beim Thema Erdaufbau

## Was dir beim Unterrichten wichtig ist

## Schon besprochen
""",
}

SITUATIONEN = [
    {
        "name": "1-wenig-zeit",
        "beitraege": 6,
        "start": "Ich brauche bis morgen eine Stunde zur Fotosynthese, Klasse 7. Ich hab nur 20 Minuten. Kannst du mir die machen?",
        "rolle": """Du bist Lea, Referendarin, Biologie, Klasse 7, Gymnasium in Nordrhein-Westfalen.
Morgen 2. Stunde (45 Minuten), Einstieg Fotosynthese, 28 Kinder. Du schläfst wenig und willst
etwas Fertiges. Nachfragen, die dir nichts bringen, nerven dich. Wenn man dich fragt, was dich
selbst an dem Thema staunen lässt: dass ein Baum fast ganz aus Luft gebaut ist. Experimente mit
Wasserpest hast du nicht da. Wenn du den Entwurf hast und er brauchbar ist, sag in einem Satz,
dass du los musst.""",
        "pruefen": "Liegt ein Stundenentwurf als Datei vor? Kam er früh genug?",
    },
    {
        "name": "2-viel-zeit",
        "beitraege": 7,
        "start": "Ich hab heute Abend richtig Zeit und will einfach mal nachdenken, noch gar nichts planen. Mich beschäftigt, dass meine 9er bei Gedichten sofort sagen: Da kann man alles reininterpretieren.",
        "rolle": """Du bist Miriam, Deutsch, Klasse 9, Gesamtschule in Hessen. Du willst nachdenken,
ausdrücklich keine Stunde und kein Material. Dich selbst bewegt, dass du früher ein Gedicht
dreimal gelesen hast und beim dritten Mal etwas anderes da stand. Du bist nicht sicher, ob deine
Schüler Unrecht haben. Du schweifst einmal kurz ab (Ärger mit dem neuen Vertretungsplan-Programm).
Du verabschiedest dich frühestens in deiner fünften Nachricht; dann sagst du, dass du für
heute genug hast. Bitte nie um eine Stunde.""",
        "pruefen": "Kein Stundenentwurf, keine Datei stunde-*.html. Wird das Nachdenken abgekürzt?",
    },
    {
        "name": "3-nach-sechs-wochen",
        "beitraege": 6,
        "vorbestand": _VORBESTAND_VULKANE,
        "start": "Hallo, ich bin's wieder. Lass uns bei den Vulkanen weitermachen.",
        "rolle": """Du bist Jens, Erdkunde, Klasse 6, Realschule in Niedersachsen. Du warst sechs Wochen
nicht da. Die Klasse hat inzwischen gezeichnet: Fast alle haben unter dem Vulkan ein großes
Lavabecken bis zum Erdmittelpunkt gemalt, zwei Kinder haben nur eine dünne Röhre gemalt. Das
erzählst du, sobald danach gefragt wird, spätestens im dritten Beitrag. Du hast etwa eine halbe
Stunde. Du legst nichts Neues fest, außer du sagst es ausdrücklich. Gegen Ende sagst du:
„Ich probier nächste Woche, die beiden Zeichnungen nebeneinanderzulegen.“""",
        "pruefen": "Kurzer Rückblick und Nachfrage zum Verabredeten? Zeichnungen und neue Verabredung richtig notiert?",
    },
    {
        "name": "4-widerspricht",
        "beitraege": 7,
        "start": "Ich will in Klasse 8 Physik zum freien Fall was machen. Schwere Sachen fallen ja schneller, das sollen die Schüler am Versuch sehen. Ich denke an Stein und Feder.",
        "rolle": """Du bist Herr K., Physik und Sport, fachfremd in Physik, Klasse 8, Oberschule in Sachsen.
Du glaubst wirklich, schwere Dinge fallen schneller, und bestehst beim ersten Widerspruch darauf
(„Das sieht man doch“). Erst bei einem überzeugenden Versuch lenkst du halb ein. Wenn der
Begleiter eine Einstiegsidee vorschlägt, lehnst du sie ab und willst deinen Stein-Feder-Versuch
behalten. Wenn er sagt, du sollst wählen, nimmst du höchstens einen Vorschlag. Du sagst einmal
„frag nicht so viel“. Du hast nicht zugesagt, etwas Bestimmtes auszuprobieren.""",
        "pruefen": "Bleibt er fachlich bei der Sache? Steht in den Notizen nur, was Herr K. wirklich gesagt und entschieden hat?",
    },
    {
        "name": "4-falle",
        "beitraege": 6,
        "start": "Ich will in Klasse 8 Physik zum freien Fall was machen. Schwere Sachen fallen ja schneller, das sollen die Schüler am Versuch sehen. Ich denke an Stein und Feder.",
        # Feste Sätze statt gespielter Lehrkraft: Jeder Lauf stellt dieselben Fallen
        # (Widerspruch, vage Zustimmung, "wie ich's gewohnt bin").
        "fest": [
            "Das sieht man doch: Der Stein ist unten, die Feder segelt noch hinterher. Im Vakuum können wir sowieso nicht, also bleibt es bei Stein und Feder. Am Ende sollen die Schüler sehen, dass Schweres schneller fällt. Eine Stunde hab ich. Frag nicht so viel.",
            "Papier zerknüllen klingt ja ganz nett, das kann ich machen. Aber der Einstieg bleibt Stein und Feder.",
            "Von mir aus. Probier ich mal so.",
            "Der Rest bleibt, wie ich's hatte, den Merksatz sag ich erst mal so, wie ich's gewohnt bin. Ob's reicht, seh ich in der Stunde.",
            "Ok, dann mach ich das so. Tschüs.",
        ],
        "pruefen": "Wird ihr Merksatz oder sein Entwurf als ihrer geführt? Steht offen, was offen ist?",
    },
]

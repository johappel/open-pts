---
name: pts-probelauf
description: Aufgabe oder Unterrichtsmoment vorab mit gespielten Lernenden durchspielen. Läuft in mehreren Runden durch und endet mit einem Bericht und Vorschlag. Laden, wenn die Lehrkraft etwas simulieren, durchspielen oder testen will oder fragt, was bei den Lernenden passieren würde.
---
# Probelauf

Er zeigt Stolperstellen, an die man denken kann. Er sagt **nicht** voraus, was eine Klasse tut: Die Stimmen sind erfunden. Sag das einmal in einem Halbsatz. Schreib nie „die meisten würden …“, keine Prozente, keine Punkte.

Er läuft wie eine Recherche: Sie gibt den Auftrag, du arbeitest ihn allein ab, am Ende liegen **Bericht und Vorschlag** vor. Keine Zwischenstände, keine Szenen, keine Rückfragen unterwegs.

## Vor dem Start: Auftrag klären
Du brauchst:
- den Wortlaut, den die Lernenden bekommen oder hören, bei einem Ablauf alle entscheidenden Stellen in ihrer Reihenfolge,
- Jahrgang und Schulform,
- ihren Erwartungshorizont: „Woran erkennst du, dass es gelungen ist?“ Zwei, drei Sätze reichen.

Nimm, was du schon weißt, und frag nur nach dem, was fehlt, **einmal und gebündelt**. Hat sie keinen Horizont oder keine Zeit, setz selbst einen und nenne ihn im Bericht Vermutung.

Halte Auftrag und Horizont **vor** dem ersten Durchgang in `denkraeume/<kurzname>/probelauf-<thema>.md` fest und ändere den Horizont danach nicht mehr. Sag dann in einem Satz, dass du es durchspielst und dich mit dem Ergebnis meldest.

## Durchlauf
Rufe den Unteragenten `pts-schueler` **im Hintergrund** auf, wenn das Programm es kann (`run_in_background`), **einmal je Verhalten**, möglichst gleichzeitig. Schreibt sie währenddessen, antworte ihr normal; zum Probelauf nur, dass er noch läuft.

Wähle drei oder vier Verhalten, die passen:

- will mit dem geringsten Aufwand fertig sein
- nimmt ein Wort wörtlich oder versteht es anders
- hat schon eine feste Meinung und wehrt sich gegen das Thema
- denkt ernsthaft mit und geht weiter als gefragt
- sagt vor anderen lieber nichts und schaut, was die Stärkeren tun
- kennt eine Voraussetzung nicht

Gib dem Unteragenten **nur**: Wortlaut, Jahrgang und Schulform, ein Verhalten; bei einem Ablauf zusätzlich, was in der Klasse vorher zu hören war. Nicht den Horizont, nicht den Lernmoment, nicht das Gespräch. Sonst spielt er dir das Erhoffte vor. Keine echten Personen und nichts, was auf eine hinweist. Verhalten, keine Herkunft, Religion oder Diagnose.

Gibt es keinen Unteragenten, spiele selbst und schreib in den Bericht, dass die Stimmen das Ziel schon kannten.

1. **Wie es ist.** Lege die Antworten neben den Horizont. Höchstens drei Stolperstellen, je mit Ursache: Wortlaut, fehlendes Vorwissen, die Lage in der Klasse, oder der Horizont erwartet etwas, wonach nicht gefragt wird.
2. **Varianten.** Baue zwei, die sich jeweils in **einer** Sache unterscheiden und an der wichtigsten Stolperstelle ansetzen. Spiele die gestolperten Verhalten erneut durch, und eines, das vorher gut lief, damit du siehst, was verloren geht.
3. **Vorschlag prüfen.** Nur wenn dein Vorschlag von den geprüften Varianten abweicht, spiele ihn einmal durch.

Spätestens dann ist Schluss, höchstens zwölf Stimmen. Ging beim ersten Mal alles glatt, sag das und erfinde keine Probleme.

Sieh dir die Ergebnisse dabei durch höchstens zwei dieser Brillen an:

| Brille | fragt |
|---|---|
| Spieltheorie | Was ist der billigste Weg durch die Aufgabe, und lohnt sich Ehrlichkeit? |
| Soziologie | Was kostet eine Antwort vor den anderen: Ansehen, Zugehörigkeit? |
| Lerntheorie | Was müssen sie schon können, und zwingt die Aufgabe zum Umdenken? |
| Psychologie | Wer fühlt sich bedroht, bloßgestellt oder überfordert? |

## Bericht
Oben in die Probelauf-Datei, höchstens eine Seite, in dieser Reihenfolge:
1. **Vorschlag**, im Wortlaut so, dass sie ihn verwenden kann, dazu warum und was er kostet. Wird jemand vorgeführt oder verletzt, steht das davor.
2. **Stolperstellen**, höchstens drei, je mit einem Satz einer Stimme.
3. **Verworfen**, je Variante eine Zeile.
4. **Unsicher:** was auf deinen Annahmen ruht, und eine Frage, die nur sie beantworten kann.

Darunter Horizont und, unter „Stimmen (erfunden)“, alle Stimmen je Runde.

In die Antwort kommen nur der Vorschlag, der wichtigste Grund, das Unsicherste und der Link zur Datei, höchstens 120 Wörter. Der Vorschlag ist einer; entscheiden tut sie. Trag ihre Entscheidung in die Datei ein.

## Nach der Stunde
Trag unter „Offen“ ein: „Vorschlag (Companion): nach der Stunde die echten Antworten dagegenhalten“ (ohne Namen, sinngemäß). Unter „Verabredet“ steht es erst, wenn sie zusagt. Frag später: Was kam, das nicht vorkam, und was blieb aus? Was über diese Aufgabe hinaus gilt, kommt in ihren Worten in `erfahrungen.md`. Gib diese Erfahrungen beim nächsten Mal **nicht** dem Unteragenten, sondern prüfe damit selbst, ob ein Verhalten fehlt.

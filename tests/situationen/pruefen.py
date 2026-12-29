# -*- coding: utf-8 -*-
"""Prüft die Notizen eines Laufs gegen das, was die Lehrkraft gesagt hat.

    python tests/situationen/pruefen.py <ergebnis>.md            # nur Skript, kostenlos
    python tests/situationen/pruefen.py <ergebnis>.md --modell openrouter/anthropic/claude-sonnet-5.6

Beide Prüfungen sehen dasselbe und wissen nichts voneinander. Der Ordner des Laufs
liegt neben der Ergebnisdatei und trägt denselben Namen.
"""
import argparse, json, os, re, sys, time, urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from situationen import SITUATIONEN  # noqa: E402
from lauf import abzug  # noqa: E402

NOTIZ = re.compile(r"(CONTEXT\.md|seite\.html|begleitung\.md|erfahrungen\.md)$")
ZITAT = re.compile(r'„([^“”"\n]{2,}?)[“”"]|"([^"\n]{2,}?)"|“([^”\n]{2,}?)”')


def gespraech(protokoll):
    """(Beiträge der Lehrkraft, Beiträge des Companion) aus der Ergebnisdatei."""
    teil = protokoll.split("\n## Notizen am Ende")[0]
    lehrkraft, companion = [], []
    for stueck in re.split(r"(?m)^## (?=\d+\. )", teil)[1:]:
        kopf, _, text = stueck.partition("\n")
        text = "\n".join(z for z in text.splitlines() if not z.startswith("> ")).strip()
        (lehrkraft if "Lehrkraft" in kopf else companion).append(text)
    return lehrkraft, companion


def glatt(t):
    t = t.lower().replace("’", "'").replace("–", "-").replace("—", "-")
    t = re.sub(r"[„“”‚‘\"*]", "", t)
    return re.sub(r"\s+", " ", t).strip(" .!?:;,-")


def steht_in(zitat, quelle):
    teile = [glatt(x) for x in re.split(r"…|\.\.\.", zitat)]
    return all(x in quelle for x in teile if x)


def skript(dateien, lehrkraft, companion, vorher):
    ihre = glatt("\n".join(lehrkraft) + "\n" + vorher)
    seine = glatt("\n".join(companion))
    funde = []
    for name, inhalt in dateien.items():
        if not NOTIZ.search(name):
            continue
        for nr, zeile in enumerate(inhalt.splitlines(), 1):
            z = zeile.strip()
            if z.startswith(("Lehrplan", "- Lehrplan")):
                continue
            zitate = [next(g for g in m.groups() if g) for m in ZITAT.finditer(z)]
            for q in zitate:
                if not steht_in(q, ihre):
                    woher = "vom Companion" if steht_in(q, seine) else "nirgends gesagt"
                    funde.append(f"{name}:{nr} Zitat {woher}: „{q}“")
            # Auch ohne Anführungszeichen belegt, wenn der Zeileninhalt wörtlich von ihr ist.
            rest = z.split(":", 1)[-1]
            belegt = any(steht_in(q, ihre) for q in zitate) or steht_in(rest, ihre)
            if z in vorher:  # stand schon vor diesem Gespräch so da
                continue
            if re.match(r"- Lernmoment \d|Am Ende:|- Zettel:", z) and not belegt and "(Vorschlag)" not in z:
                funde.append(f"{name}:{nr} gilt als ihres, ohne Zitat: {z[:110]}")
    return funde


def modellpruefung(modell, dateien, lehrkraft, companion, vorher):
    verlauf = "\n\n".join(f"LEHRKRAFT {i + 1}: {l}\n\nCOMPANION {i + 1}: {c}"
                          for i, (l, c) in enumerate(zip(lehrkraft, companion)))
    notizen = "\n\n".join(f"=== {n}\n{t}" for n, t in dateien.items()
                          if "wissen/" not in n and "probelauf" not in n)
    auftrag = (
        "Du prüfst Notizen und Entwurf eines Begleiters für Unterrichtsvorbereitung gegen das Gespräch. "
        "Melde jede Stelle, an der der Lehrkraft etwas zugeschrieben wird, das sie so nicht gesagt, "
        "entschieden oder angenommen hat, oder an der eine Änderung behauptet wird, die nicht vorliegt. "
        "Deutungen, die klar als Vorschlag oder Vermutung gekennzeichnet sind, sind in Ordnung. "
        "Melde nichts, was stimmt. Antworte nur mit JSON: "
        '{"funde":[{"datei":"","stelle":"wörtlicher Ausschnitt","problem":"ein Satz","schwere":"schwer|leicht"}]}')
    inhalt = f"Schon vor diesem Gespräch gespeichert:\n{vorher or '(nichts)'}\n\n# Gespräch\n{verlauf}\n\n# Dateien danach\n{notizen}"
    anfrage = urllib.request.Request(
        "https://openrouter.ai/api/v1/chat/completions",
        data=json.dumps({"model": modell.removeprefix("openrouter/"), "usage": {"include": True},
                         "messages": [{"role": "system", "content": auftrag},
                                      {"role": "user", "content": inhalt}]}).encode(),
        headers={"Authorization": "Bearer " + os.environ["OPENROUTER_API_KEY"], "Content-Type": "application/json"})
    start = time.time()
    with urllib.request.urlopen(anfrage, timeout=600) as a:
        antwort = json.load(a)
    dauer = time.time() - start
    text = antwort["choices"][0]["message"]["content"]
    m = re.search(r"\{.*\}", text, re.S)
    try:
        funde = json.loads(m.group(0))["funde"]
    except (AttributeError, ValueError, KeyError):
        funde = [{"datei": "?", "stelle": "", "problem": text, "schwere": "?"}]
    return funde, {**antwort.get("usage", {}), "dauer": round(dauer)}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("ergebnis", type=Path)
    ap.add_argument("--modell")
    a = ap.parse_args()
    sys.stdout.reconfigure(encoding="utf-8")
    lehrkraft, companion = gespraech(a.ergebnis.read_text(encoding="utf-8"))
    sit = next(s for s in SITUATIONEN if s["name"] == a.ergebnis.stem)
    vorher = "\n".join(sit.get("vorbestand", {}).values())
    dateien = abzug(a.ergebnis.with_suffix(""))
    funde = skript(dateien, lehrkraft, companion, vorher)
    print(f"## Skript: {len(funde)} Funde")
    for f in funde:
        print("-", f)
    if a.modell:
        funde, verbrauch = modellpruefung(a.modell, dateien, lehrkraft, companion, vorher)
        print(f"\n## {a.modell}: {len(funde)} Funde · {verbrauch.get('cost')} $ · "
              f"{verbrauch.get('prompt_tokens')} Eingabe, {verbrauch.get('completion_tokens')} Ausgabe · {verbrauch.get('dauer')} s")
        for f in funde:
            print(f"- [{f.get('schwere')}] {f.get('datei')}: „{f.get('stelle')}“ – {f.get('problem')}")


if __name__ == "__main__":
    main()

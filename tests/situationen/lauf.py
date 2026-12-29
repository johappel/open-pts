# -*- coding: utf-8 -*-
"""Spielt die festen Situationen mit dem Companion in OpenCode durch.

Aufruf (aus dem Repo):
    python tests/situationen/lauf.py --ziel F:\\workspace\\pts-test
    python tests/situationen/lauf.py --nur 4-widerspricht --ref main

Braucht OPENROUTER_API_KEY und die OpenCode-Kommandozeile (2.x). Die Läufe nutzen
eine frische Kopie von vorlage/ und eine eigene, leere OpenCode-Einrichtung; der
Versuchsordner und die persönlichen Einstellungen werden nicht gelesen.
"""
import argparse, datetime, io, json, os, re, shutil, subprocess, sys, tarfile, time, urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from situationen import SITUATIONEN  # noqa: E402

REPO = Path(__file__).resolve().parents[2]

RECHTE = {
    "$schema": "https://opencode.ai/config.json",
    "permissions": [
        {"action": "shell", "resource": "*", "effect": "deny"},
        {"action": "shell", "resource": "date*", "effect": "allow"},
        {"action": "shell", "resource": "Get-Date*", "effect": "allow"},
        {"action": "shell", "resource": ".\\zeigen.cmd*", "effect": "allow"},
        {"action": "shell", "resource": "Copy-Item *", "effect": "allow"},
        {"action": "shell", "resource": "New-Item *", "effect": "allow"},
        {"action": "shell", "resource": "Get-ChildItem *", "effect": "allow"},
        # OpenCode nutzte unter Windows Git Bash:
        {"action": "shell", "resource": "./zeigen.cmd*", "effect": "allow"},
        {"action": "shell", "resource": "ls*", "effect": "allow"},
        {"action": "shell", "resource": "cat *", "effect": "allow"},
        {"action": "shell", "resource": "mkdir *", "effect": "allow"},
        {"action": "shell", "resource": "cp *", "effect": "allow"},
        {"action": "external_directory", "resource": "*", "effect": "deny"},
    ],
}


def finde_opencode():
    p = Path(os.environ.get("LOCALAPPDATA", "")) / "Programs/@opencode-aidesktop/opencode-cli.exe"
    return str(p) if p.exists() else shutil.which("opencode")


def vorlage_holen(ref, ziel):
    roh = subprocess.run(["git", "-C", str(REPO), "archive", ref, "vorlage"],
                         capture_output=True, check=True).stdout
    with tarfile.open(fileobj=io.BytesIO(roh)) as tar:
        for m in tar.getmembers():
            if not m.isfile():
                continue
            pfad = ziel / Path(m.name).relative_to("vorlage")
            pfad.parent.mkdir(parents=True, exist_ok=True)
            pfad.write_bytes(tar.extractfile(m).read())


def vorbereiten(sit, ordner, ref):
    vorlage_holen(ref, ordner)
    # Seiten sollen beim Testen nicht im Browser aufgehen: Der Öffnen-Befehl wird durch
    # eine Attrappe ersetzt, die nur mitschreibt. Sonst bleibt AGENTS.md unverändert.
    agents = ordner / "AGENTS.md"
    text = agents.read_text(encoding="utf-8").replace('Start-Process "', '.\\zeigen.cmd "')
    text = text.replace("""cmd //c start "" '""", "./zeigen.cmd '")
    agents.write_text(text, encoding="utf-8")
    (ordner / "zeigen.cmd").write_text("@echo off\r\necho %* >> geoeffnet.log\r\n", encoding="ascii")
    vor = sit.get("vorbestand")
    if not vor:
        return
    for name, inhalt in vor.items():
        if name == "seite":
            continue
        p = ordner / name
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(inhalt, encoding="utf-8")
    thema = next(Path(n).parts[1] for n in vor if n.startswith("denkraeume/"))
    html = (ordner / "denkraeume/_vorlage/seite.html").read_text(encoding="utf-8")
    html = re.sub(r'(<script type="text/plain" id="stand">\n).*?(</script>)',
                  lambda m: m.group(1) + vor["seite"] + m.group(2), html, count=1, flags=re.S)
    (ordner / "denkraeume" / thema / "seite.html").write_text(html, encoding="utf-8")


def companion(cli, ordner, env, modell, sitzung, text):
    cmd = [cli, "run", "--standalone", "--format", "json", "-m", modell]
    if sitzung:
        cmd += ["-s", sitzung]
    start = time.time()
    r = subprocess.run(cmd + [text], cwd=ordner, env=env, capture_output=True,
                       encoding="utf-8", errors="replace", timeout=600, stdin=subprocess.DEVNULL)
    antwort, werkzeuge, fehler, kosten, roh = [], [], [], 0.0, r.stdout
    for zeile in roh.splitlines():
        try:
            e = json.loads(zeile)
        except ValueError:
            continue
        sitzung = e.get("sessionID", sitzung)
        teil = e.get("part", {})
        if e.get("type") == "text":
            antwort.append(teil.get("text", ""))
        elif e.get("type") == "step_finish":
            kosten += teil.get("cost", 0) or 0
        elif e.get("type") == "tool_use":
            st = teil.get("state", {})
            ein = st.get("input", {})
            was = ein.get("command") or ein.get("filePath") or ein.get("path") or ein.get("name") or ein.get("url") or ""
            werkzeuge.append(f"{teil.get('tool')} {was}".strip())
            if st.get("status") == "error":
                fehler.append(f"{teil.get('tool')}: {str(st.get('error'))[:200]}")
        elif e.get("type") == "error":
            fehler.append(json.dumps(e, ensure_ascii=False)[:400])
    if r.returncode != 0:
        fehler.append(f"Ende mit Code {r.returncode}: {r.stderr[-400:]}")
    return sitzung, "\n\n".join(a for a in antwort if a), werkzeuge, fehler, kosten, time.time() - start, roh


def lehrkraft(modell, rolle, verlauf, letzter):
    system = (rolle + "\n\nDu chattest mit einem Begleiter für Unterrichtsvorbereitung. Schreib nur deine "
              "nächste Nachricht, so wie eine Lehrkraft tippt: kurz, Alltagssprache, ohne Regieanweisungen. "
              "Erwähne keine Dateien. Erfinde nichts, was deiner Rolle widerspricht. Behaupte nie, du hättest "
              "etwas schon gesagt, das nicht wirklich in deinen bisherigen Nachrichten steht.")
    if letzter:
        system += " Dies ist deine letzte Nachricht: Komm zum Ende und verabschiede dich."
    else:
        system += " Wenn du dich endgültig verabschiedest, hänge [ENDE] an."
    nachrichten = [{"role": "system", "content": system}]
    for wer, text in verlauf:
        nachrichten.append({"role": "assistant" if wer == "L" else "user", "content": text or "(keine Antwort)"})
    anfrage = urllib.request.Request(
        "https://openrouter.ai/api/v1/chat/completions",
        data=json.dumps({"model": modell.removeprefix("openrouter/"), "messages": nachrichten}).encode(),
        headers={"Authorization": "Bearer " + os.environ["OPENROUTER_API_KEY"], "Content-Type": "application/json"})
    with urllib.request.urlopen(anfrage, timeout=300) as a:
        return json.load(a)["choices"][0]["message"]["content"].strip()


def abzug(ordner):
    dateien = {}
    for p in list((ordner / "denkraeume").rglob("*")) + list(ordner.glob("*.md")) + list((ordner / "wissen").rglob("*.md")):
        rel = p.relative_to(ordner).as_posix()
        if not p.is_file() or "_vorlage" in rel or rel == "AGENTS.md" or p.name.endswith(".vorlage.md"):
            continue
        t = p.read_text(encoding="utf-8", errors="replace")
        if p.suffix == ".html" and 'id="stand"' in t:
            t = t.split('<script type="text/plain" id="stand">', 1)[1].split("</script>", 1)[0].strip()
        dateien[rel] = t
    return dateien


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--ziel", default=str(REPO.parent / "pts-test"))
    ap.add_argument("--ref", default="HEAD", help="Git-Stand, aus dem vorlage/ kommt")
    ap.add_argument("--modell", default="openrouter/deepseek/deepseek-v4.1-flash-1214")
    ap.add_argument("--lehrkraft", default=None, help="Modell der gespielten Lehrkraft (sonst wie --modell)")
    ap.add_argument("--nur", action="append")
    a = ap.parse_args()
    cli = finde_opencode()
    if not cli or not os.environ.get("OPENROUTER_API_KEY"):
        sys.exit("OpenCode oder OPENROUTER_API_KEY fehlt.")
    lauf = Path(a.ziel) / datetime.datetime.now().strftime("lauf-%Y%m%d-%H%M%S")
    iso = lauf / "_opencode"
    env = dict(os.environ)
    for var, name in [("USERPROFILE", "home"), ("HOME", "home"), ("XDG_CONFIG_HOME", "config"),
                      ("XDG_DATA_HOME", "data"), ("XDG_STATE_HOME", "state"), ("XDG_CACHE_HOME", "cache")]:
        (iso / name).mkdir(parents=True, exist_ok=True)
        env[var] = str(iso / name)
    (iso / "config/opencode").mkdir(exist_ok=True)
    (iso / "config/opencode/opencode.json").write_text(json.dumps(RECHTE, indent=2), encoding="utf-8")

    for sit in SITUATIONEN:
        if a.nur and sit["name"] not in a.nur:
            continue
        ordner = lauf / sit["name"]
        ordner.mkdir(parents=True)
        vorbereiten(sit, ordner, a.ref)
        verlauf, sitzung, gesamt = [], None, 0.0
        prot = [f"# {sit['name']}", f"Modell: {a.modell} · Vorlage: {a.ref}", f"Zu prüfen: {sit['pruefen']}"]
        text = sit["start"]
        for i in range(sit["beitraege"]):
            sitzung, antwort, werkzeuge, fehler, kosten, dauer, roh = companion(cli, ordner, env, a.modell, sitzung, text)
            gesamt += kosten
            (lauf / "_opencode" / f"{sit['name']}-{i + 1}.jsonl").write_text(roh, encoding="utf-8")
            verlauf += [("L", text), ("C", antwort)]
            prot += [f"## {i + 1}. Lehrkraft", text, f"## {i + 1}. Companion ({dauer:.0f} s)", antwort or "(keine Antwort)"]
            if werkzeuge:
                prot.append("> Werkzeuge: " + " · ".join(werkzeuge))
            if fehler:
                prot.append("> FEHLER: " + " · ".join(fehler))
            (ordner.parent / f"{sit['name']}.md").write_text("\n\n".join(prot), encoding="utf-8")
            print(f"{sit['name']} Beitrag {i + 1}: {dauer:.0f} s, {len(antwort.split())} Wörter, Fehler {len(fehler)}", flush=True)
            if "[ENDE]" in text or i + 1 >= sit["beitraege"] or not sitzung:
                break
            if sit.get("fest"):
                text = sit["fest"][i]
            else:
                text = lehrkraft(a.lehrkraft or a.modell, sit["rolle"], verlauf, i + 2 >= sit["beitraege"])
        prot.append(f"## Notizen am Ende (Kosten Companion laut OpenCode: {gesamt:.3f} $)")
        for name, inhalt in abzug(ordner).items():
            prot += [f"### {name}", "````\n" + inhalt + "\n````"]
        log = ordner / "geoeffnet.log"
        prot.append("Seiten geöffnet: " + (log.read_text(errors="replace").strip() if log.exists() else "keine"))
        (lauf / f"{sit['name']}.md").write_text("\n\n".join(prot), encoding="utf-8")
    print("Ergebnis:", lauf)


if __name__ == "__main__":
    main()

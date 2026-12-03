#!/usr/bin/env python3
"""Fügt data/area1.json … area7.json zu data/bank.js zusammen und prüft den Fragenpool.

Aufruf:  python3 build.py
Danach kann der Ordner (ohne build.py und data/*.json) direkt auf Netlify gezogen werden.
"""
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent
DATA = ROOT / "data"

areas, errors, ids, texts = [], [], set(), set()
for n in range(1, 8):
    f = DATA / f"area{n}.json"
    if not f.exists():
        errors.append(f"fehlt: {f.name}")
        continue
    d = json.loads(f.read_text(encoding="utf-8"))
    if d.get("area") != n:
        errors.append(f"{f.name}: area != {n}")
    for q in d["questions"]:
        qid = q.get("id")
        if qid in ids:
            errors.append(f"doppelte ID {qid}")
        ids.add(qid)
        norm = " ".join(q["q"].lower().split())
        if norm in texts:
            errors.append(f"doppelter Fragetext {qid}")
        texts.add(norm)
        c = q.get("correct", [])
        if len(q.get("options", [])) != 4:
            errors.append(f"{qid}: nicht 4 Optionen")
        if q.get("type") == "single" and len(c) != 1 or q.get("type") == "multi" and len(c) != 2 or q.get("type") not in ("single", "multi"):
            errors.append(f"{qid}: Typ/Lösung passt nicht")
        if len(set(c)) != len(c) or any(not (0 <= i < 4) for i in c):
            errors.append(f"{qid}: ungültige Lösungsindizes")
        if len(set(q.get("options", []))) != len(q.get("options", [])):
            errors.append(f"{qid}: doppelte Antwortoption")
        for k in ("q", "explain"):
            if not str(q.get(k, "")).strip():
                errors.append(f"{qid}: leeres Feld {k}")
    v = DATA / f"video{n}.json"
    if v.exists():
        vd = json.loads(v.read_text(encoding="utf-8"))
        if any("§" in sc["narration"] for sc in vd["scenes"]):
            errors.append(f"{v.name}: Paragrafenzeichen im Sprechertext")
        d["video"] = vd
    else:
        errors.append(f"fehlt: {v.name}")
    areas.append(d)

if errors:
    print("FEHLER:\n  " + "\n  ".join(errors))
    sys.exit(1)

out = DATA / "bank.js"
out.write_text("window.BANK=" + json.dumps({"areas": areas}, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
# Videoskripte zusätzlich als Markdown für Schnitt/Vertonung
vdir = ROOT / "videoskripte"
vdir.mkdir(exist_ok=True)
for a in areas:
    vd = a["video"]
    lines = [f"# {vd['title']}", "", f"YAPA Germany e.V. · YAPA Sachkunde-Trainer § 34a GewO · ca. {vd['duration_min']} Minuten", ""]
    for sc in vd["scenes"]:
        lines += [f"## Szene {sc['nr']}: {sc['title']}", "", f"**Bild / Einblendung:** {sc['visual']}", "", "**Sprechertext:**", "", sc["narration"], ""]
    lines += ["---", "", "## Gesamter Sprechertext (für ElevenLabs)", ""] + [sc["narration"] + "\n" for sc in vd["scenes"]]
    (vdir / f"video-sachgebiet-{a['area']}.md").write_text("\n".join(lines), encoding="utf-8")

total = sum(len(a["questions"]) for a in areas)
for a in areas:
    qs = a["questions"]
    multi = sum(q["type"] == "multi" for q in qs)
    pos = [0, 0, 0, 0]
    for q in qs:
        for c in q["correct"]:
            pos[c] += 1
    print(f"Sachgebiet {a['area']}: {len(qs):3d} Fragen ({multi} multi) · Lernabschnitte {len(a['learn']['sections'])} · Begriffe {len(a['learn']['keyterms'])} · Lösungspositionen {pos}")
print("Videoskripte: " + ", ".join(f"{a['area']}: {len(a['video']['scenes'])} Szenen/{sum(len(x['narration'].split()) for x in a['video']['scenes'])} Wörter" for a in areas))
print(f"Gesamt: {total} Fragen -> {out.relative_to(ROOT)} ({out.stat().st_size // 1024} KB)")

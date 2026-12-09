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

# ---------- Glossar: leichtes Deutsch + 8 Sprachen ----------
import re
LANGS = {"en": "latin", "fr": "latin", "tr": "latin", "es": "latin", "ar": "arabic", "fa": "arabic", "ps": "arabic", "bg": "cyrillic"}
SCRIPT = {"arabic": re.compile(r"[\u0600-\u06FF]"), "cyrillic": re.compile(r"[\u0400-\u04FF]"), "latin": re.compile(r"[A-Za-z]")}
gloss = None
gf = DATA / "glossar.json"
if gf.exists():
    gloss = json.loads(gf.read_text(encoding="utf-8"))
    gids = [t["id"] for t in gloss["terms"]]
    if len(gids) != len(set(gids)):
        errors.append("Glossar: doppelte IDs")
    for t in gloss["terms"]:
        for k in ("term", "leicht", "keys"):
            if not t.get(k):
                errors.append(f"Glossar {t['id']}: {k} fehlt")
        t["tr"] = {}
    for lang, script in LANGS.items():
        lf = DATA / f"glossar_{lang}.json"
        if not lf.exists():
            errors.append(f"fehlt: {lf.name}")
            continue
        tr = json.loads(lf.read_text(encoding="utf-8"))["terms"]
        for t in gloss["terms"]:
            x = tr.get(t["id"])
            if not x or not str(x.get("t", "")).strip() or not str(x.get("d", "")).strip():
                errors.append(f"{lf.name}: Übersetzung fehlt/leer für {t['id']} ({t['term']})")
                continue
            if not SCRIPT[script].search(x["t"] + x["d"]):
                errors.append(f"{lf.name}: {t['id']} nicht in erwarteter Schrift ({script})")
            if script != "latin":
                letters = [c for c in x["d"] if c.isalpha()]
                own = sum(1 for c in letters if SCRIPT[script].match(c))
                if letters and own / len(letters) < 0.4:
                    errors.append(f"{lf.name}: {t['id']} überwiegend nicht in {script} geschrieben")
            t["tr"][lang] = {"t": x["t"].strip(), "d": x["d"].strip()}
        extra = set(tr) - set(gids)
        if extra:
            errors.append(f"{lf.name}: unbekannte IDs {sorted(extra)[:5]}")
else:
    errors.append("fehlt: glossar.json")

if errors:
    print("FEHLER:\n  " + "\n  ".join(errors))
    sys.exit(1)

out = DATA / "bank.js"
out.write_text("window.BANK=" + json.dumps({"areas": areas}, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
(DATA / "glossar.js").write_text("window.GLOSSAR=" + json.dumps({"terms": gloss["terms"]}, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
# Glossar zusätzlich als Tabelle (CSV, für Word/Excel)
import csv
with open(ROOT / "glossar" / "YAPA-Glossar-34a.csv", "w", encoding="utf-8-sig", newline="") as fh:
    w = csv.writer(fh, delimiter=";")
    w.writerow(["Nr", "Sachgebiet", "Artikel", "Begriff", "Leichtes Deutsch", "Rechtsgrundlage"] + [f"{l} {k}" for l in LANGS for k in ("Begriff", "Erklärung")])
    for t in gloss["terms"]:
        w.writerow([t["id"], t["area"], t.get("genus", ""), t["term"], t["leicht"], t.get("ref", "")] + [t["tr"][l][k] for l in LANGS for k in ("t", "d")])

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
print(f"Glossar: {len(gloss['terms'])} Begriffe × {len(LANGS)} Sprachen -> data/glossar.js")
print(f"Gesamt: {total} Fragen -> {out.relative_to(ROOT)} ({out.stat().st_size // 1024} KB)")

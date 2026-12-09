#!/usr/bin/env python3
"""Erzeugt glossar/YAPA-Glossar-34a.docx aus data/glossar.json + data/glossar_<sprache>.json."""
import json
import pathlib

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Pt, RGBColor, Cm

ROOT = pathlib.Path(__file__).resolve().parent
DATA = ROOT / "data"
LANGS = [("en", "Englisch", False), ("fr", "Französisch", False), ("tr", "Türkisch", False), ("ar", "Arabisch", True),
         ("fa", "Farsi", True), ("es", "Spanisch", False), ("ps", "Paschtu", True), ("bg", "Bulgarisch", False)]
AREAS = {1: "Recht der öffentlichen Sicherheit und Ordnung, Gewerberecht", 2: "Datenschutzrecht", 3: "Bürgerliches Gesetzbuch",
         4: "Straf- und Strafverfahrensrecht, Umgang mit Waffen", 5: "Unfallverhütungsvorschrift Wach- und Sicherungsdienste",
         6: "Umgang mit Menschen, Deeskalation, interkulturelle Kompetenz", 7: "Grundzüge der Sicherheitstechnik"}
NAVY, ORANGE = RGBColor(0x12, 0x35, 0x5B), RGBColor(0xD9, 0x73, 0x1A)

terms = json.loads((DATA / "glossar.json").read_text(encoding="utf-8"))["terms"]
tr = {k: json.loads((DATA / f"glossar_{k}.json").read_text(encoding="utf-8"))["terms"] for k, _, _ in LANGS}

doc = Document()
sec = doc.sections[0]
sec.left_margin = sec.right_margin = Cm(2)
sec.top_margin = sec.bottom_margin = Cm(1.8)
doc.styles["Normal"].font.name = "Calibri"
doc.styles["Normal"].font.size = Pt(10.5)


def rtl(par):
    ppr = par._p.get_or_add_pPr()
    ppr.append(OxmlElement("w:bidi"))
    par.alignment = WD_ALIGN_PARAGRAPH.RIGHT


def run_rtl(run):
    rpr = run._r.get_or_add_rPr()
    rpr.append(OxmlElement("w:rtl"))


t = doc.add_heading("YAPA Sachkunde-Trainer § 34a GewO", 0)
doc.add_paragraph("Glossar der Fachbegriffe – erklärt in leichtem Deutsch und übersetzt in Englisch, Französisch, Türkisch, Arabisch, Farsi, Spanisch, Paschtu und Bulgarisch.")
doc.add_paragraph(f"{len(terms)} Begriffe aus den 7 Sachgebieten der Sachkundeprüfung (§ 7 BewachV). YAPA Germany e.V.")
doc.add_paragraph("Hinweis: Die Übersetzungen helfen beim Verstehen. In der Prüfung sind die deutschen Fachbegriffe maßgeblich. "
                  "Deutsche Rechtsbegriffe ohne genaue Entsprechung sind beschreibend übersetzt; der deutsche Begriff steht dann in Klammern.")

for area in range(1, 8):
    doc.add_page_break()
    h = doc.add_heading(f"Sachgebiet {area}: {AREAS[area]}", 1)
    for term in sorted((x for x in terms if x["area"] == area), key=lambda x: x["term"].lower()):
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(10)
        p.paragraph_format.keep_with_next = True
        if term.get("genus"):
            r = p.add_run(term["genus"] + " ")
            r.font.color.rgb = RGBColor(0x5B, 0x67, 0x78)
        r = p.add_run(term["term"])
        r.bold = True
        r.font.size = Pt(12.5)
        r.font.color.rgb = NAVY
        if term.get("ref"):
            r = p.add_run("   " + term["ref"])
            r.font.size = Pt(9)
            r.font.color.rgb = ORANGE
        p = doc.add_paragraph()
        p.paragraph_format.keep_with_next = True
        r = p.add_run("Leichtes Deutsch: ")
        r.bold = True
        p.add_run(term["leicht"])
        for k, name, is_rtl in LANGS:
            x = tr[k][term["id"]]
            p = doc.add_paragraph()
            p.paragraph_format.space_after = Pt(1)
            p.paragraph_format.left_indent = Cm(0.4)
            lab = p.add_run(f"{name}: ")
            lab.font.size = Pt(9)
            lab.font.color.rgb = ORANGE
            if is_rtl:
                rtl(p)
            r1 = p.add_run(x["t"])
            r1.bold = True
            r2 = p.add_run(" – " + x["d"])
            if is_rtl:
                run_rtl(r1)
                run_rtl(r2)

out = ROOT / "glossar" / "YAPA-Glossar-34a.docx"
out.parent.mkdir(exist_ok=True)
doc.save(out)
print("Word-Glossar:", out.relative_to(ROOT))

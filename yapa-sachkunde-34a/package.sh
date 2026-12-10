#!/bin/sh
# Erzeugt das Netlify-Paket und die Word-Datei mit allen Videoskripten.
set -e
cd "$(dirname "$0")"
mkdir -p dist
rm -f dist/yapa-sachkunde-34a-netlify.zip
zip -q -r dist/yapa-sachkunde-34a-netlify.zip index.html style.css app.js data/bank.js data/glossar.js videos/*.mp4 videos/*.vtt
cat videoskripte/video-sachgebiet-[1-7].md > /tmp/yapa-videoskripte.md
pandoc /tmp/yapa-videoskripte.md -o videoskripte/YAPA-Videoskripte-Sachgebiete-1-7.docx --metadata title="YAPA Sachkunde-Trainer – Videoskripte"
rm -f /tmp/yapa-videoskripte.md
python3 glossar_docx.py
ls -la dist videoskripte glossar

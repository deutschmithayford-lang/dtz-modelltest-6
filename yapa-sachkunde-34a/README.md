# YAPA Sachkunde-Trainer § 34a GewO

Lern- und Prüfungstrainer von YAPA Germany e.V. für die IHK-Sachkundeprüfung im Bewachungsgewerbe. Es ist eine statische Web-App: Sie braucht keinen Server, keine Datenbank und keinen Build-Schritt.

## Inhalt
- **400 Fragen** in den 7 Sachgebieten nach § 7 BewachV:
  - 1 Öffentliche Sicherheit und Gewerberecht: 80
  - 2 Datenschutz: 40
  - 3 BGB: 60
  - 4 Straf- und Strafverfahrensrecht, Waffen: 80
  - 5 UVV / DGUV Vorschrift 23: 40
  - 6 Umgang mit Menschen: 60
  - 7 Sicherheitstechnik: 40
- **Trainingsseiten** für jedes Sachgebiet:
  - Lerntext und Fachbegriffe
  - Lernkarten
  - Übungsmodus mit Sofort-Feedback, Erklärung und Rechtsgrundlage
- **Videoerklärungen**: ein Lernvideo (MP4, Full HD, deutsche Sprecherstimme, Untertitel) pro Sachgebiet im Ordner `videos/`, dazu das komplette Videoskript mit Szenen, Bild/Einblendung und Sprechertext. Kopierbar, vorlesbar und druckbar.
- **50 Modelltests**:
  - je 40 Fragen aus allen Sachgebieten
  - 60 Minuten Zeitlimit
  - bestanden ab 50 %
  - Auswertung nach Sachgebieten
  - Tests 1–10 decken zusammen den gesamten Pool ab, ebenso 11–20 usw.
- **Trainingsmodul zu jedem der 50 Tests**:
  - Glossar mit allen Fachbegriffen dieses Tests (107–137 Begriffe), nach Sachgebiet gruppiert, durchsuchbar, mit Aussprache
  - Lernkarten zu den Begriffen
  - Übungsmodus mit allen 40 Fragen des Tests, mit Lösung, Erklärung und den Begriffen der Frage in der gewählten Sprache
  - danach der Test unter Prüfungsbedingungen
- **Glossar**: 313 Fachbegriffe, erklärt in leichtem Deutsch und übersetzt in Englisch, Französisch, Türkisch, Arabisch, Farsi, Spanisch, Paschtu und Bulgarisch. Arabisch, Farsi und Paschtu werden von rechts nach links angezeigt. Zusätzlich als Word-Datei (`glossar/YAPA-Glossar-34a.docx`) und Tabelle (`glossar/YAPA-Glossar-34a.csv`).
- **Prüfungssimulation**: 82 Fragen in 120 Minuten.
- **Fehlerliste**: Eine Frage verschwindet erst, wenn sie zweimal richtig beantwortet wurde.
- Der Fortschritt wird lokal im Browser gespeichert (localStorage).

## Veröffentlichen (Netlify)
`dist/yapa-sachkunde-34a-netlify.zip` entpacken und den Ordner auf https://app.netlify.com/drop ziehen. Die App funktioniert auch offline, wenn man die `index.html` direkt öffnet.

## Videos
Die Videos `videos/sachgebiet-1.mp4` … `-7.mp4` (mit Untertiteln `.vtt`) entstehen automatisch aus `data/video1.json` … `video7.json`:

```
pip install piper-tts            # freie Sprachausgabe
# Stimme de_DE-thorsten-high (.onnx + .onnx.json) von huggingface.co/rhasspy/piper-voices laden
python3 video-tool/make_videos.py PFAD/de_DE-thorsten-high.onnx        # alle 7
python3 video-tool/make_videos.py PFAD/de_DE-thorsten-high.onnx 4      # nur Sachgebiet 4
```

Benötigt ffmpeg, Node.js und Playwright (Folien werden mit `video-tool/render_slides.cjs` gerendert).
Pro Satz entsteht eine Folie in den YAPA-Farben; Ton: Piper-Stimme „Thorsten“ (frei nutzbar).

Eigene Videos (z. B. mit ElevenLabs oder einer echten Sprecherin) statt der Piper-Videos: in `app.js` bei `VIDEO_URLS` einen YouTube-, Vimeo- oder MP4-Link eintragen, zum Beispiel `3: "https://youtu.be/XXXX"`. Danach neu packen.

## Glossar bearbeiten
Deutsche Begriffe, leichtes Deutsch und Suchwörter stehen in `data/glossar.json`, die Übersetzungen in `data/glossar_en.json`, `glossar_fr.json`, `glossar_tr.json`, `glossar_ar.json`, `glossar_fa.json`, `glossar_es.json`, `glossar_ps.json` und `glossar_bg.json`. `python3 build.py` prüft, dass jeder Begriff in jeder Sprache übersetzt ist und in der richtigen Schrift steht.

## Fragen bearbeiten
1. Die Fragen stehen in `data/area1.json` … `area7.json`, die Videoskripte in `data/video1.json` … `video7.json`.
2. Nach Änderungen `python3 build.py` ausführen. Das Skript prüft alle Fragen und schreibt `data/bank.js` sowie die Videoskripte als Markdown nach `videoskripte/`.
3. Paket neu erzeugen: `python3 build.py && sh package.sh`

## Hinweis
Das ist Übungsmaterial und kein offizielles IHK-Material. Rechtsstand: 2026. Die Fragenzahl der schriftlichen Prüfung (72 oder 82) und die Wertung unterscheiden sich je nach IHK. Sie sollten bei der eigenen IHK geprüft werden.

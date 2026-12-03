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
- **Videoerklärungen**: ein Videoskript pro Sachgebiet mit Szenen, Bild/Einblendung und Sprechertext für ElevenLabs. Kopierbar, vorlesbar und druckbar.
- **50 Modelltests**:
  - je 40 Fragen aus allen Sachgebieten
  - 60 Minuten Zeitlimit
  - bestanden ab 50 %
  - Auswertung nach Sachgebieten
  - Tests 1–10 decken zusammen den gesamten Pool ab, ebenso 11–20 usw.
- **Prüfungssimulation**: 82 Fragen in 120 Minuten.
- **Fehlerliste**: Eine Frage verschwindet erst, wenn sie zweimal richtig beantwortet wurde.
- Der Fortschritt wird lokal im Browser gespeichert (localStorage).

## Veröffentlichen (Netlify)
`dist/yapa-sachkunde-34a-netlify.zip` entpacken und den Ordner auf https://app.netlify.com/drop ziehen. Die App funktioniert auch offline, wenn man die `index.html` direkt öffnet.

## Videos einbinden
In `app.js` bei `VIDEO_URLS` den Link eintragen (YouTube, Vimeo oder MP4), zum Beispiel `3: "https://youtu.be/XXXX"`. Danach neu packen.

## Fragen bearbeiten
1. Die Fragen stehen in `data/area1.json` … `area7.json`, die Videoskripte in `data/video1.json` … `video7.json`.
2. Nach Änderungen `python3 build.py` ausführen. Das Skript prüft alle Fragen und schreibt `data/bank.js` sowie die Videoskripte als Markdown nach `videoskripte/`.
3. Paket neu erzeugen: `python3 build.py && sh package.sh`

## Hinweis
Das ist Übungsmaterial und kein offizielles IHK-Material. Rechtsstand: 2026. Die Fragenzahl der schriftlichen Prüfung (72 oder 82) und die Wertung unterscheiden sich je nach IHK. Sie sollten bei der eigenen IHK geprüft werden.

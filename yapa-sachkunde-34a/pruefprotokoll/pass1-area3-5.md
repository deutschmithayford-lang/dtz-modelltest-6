# Review Pass 1 – Sachgebiete 3 (BGB) und 5 (UVV)

Hinweis: Webquellen (gesetze-im-internet.de, ihk.de, umwelt-online.de) waren im Sandbox-Netz nicht erreichbar. Geprüft wurde nach Gesetzeswortlaut aus Fachkenntnis; bei unsicheren V23-Zuordnungen wurde vorsichtiger formuliert bzw. der Verweis auf die tatsächlich einschlägige Norm umgestellt.

## Änderungen area3.json / video3.json
ID/ort | Problem | Korrektur | Quelle
---|---|---|---
learn „Besitz, Eigentum“ | § 855 unvollständig (fehlt „ähnliches Verhältnis“) | ergänzt | § 855 BGB
learn „Selbsthilfe“ | „unverzüglich“ falsch bezogen; Bedingung „sofern nicht freigelassen“ fehlte | umformuliert: Arrest beantragen, unverzüglich vorführen | § 230 Abs. 3 BGB
learn „Fundsachen“ | Finderlohn bei Tieren, Ausschluss nach § 971 Abs. 2 und Behörden-/Verkehrsfund-Sonderregel fehlten | ergänzt (3 % Tiere; Verlust bei Verletzung der Anzeigepflicht/Verheimlichen; § 978 Abs. 2: ab 50 Euro, halber Finderlohn) | §§ 971, 978 BGB
learn Bullet + Keyterm Finderlohn | Tiere fehlten; „darüber“ ungenau | „vom Mehrwert 3 %, bei Tieren 3 %“ | § 971 Abs. 1 BGB
Keyterm Besitzdiener | Normzitat fehlte | § 855 ergänzt, Beispiel Arbeitnehmer | § 855 BGB
A3-014 explain | „als Besitzdiener“ pauschal (Fremdpersonal ist nicht zwingend Besitzdiener des Ladeninhabers) | neutral: übt Recht für den Besitzer aus (§ 860) | § 860 BGB
A3-022 opt 3 | kein vollständiger Aussagesatz | umformuliert | –
A3-031 q/opt 0/explain | „unverzüglich beantragen“ nicht Gesetzeswortlaut; Bedingung fehlte | an § 230 Abs. 3 angepasst | § 230 Abs. 3 BGB
A3-036 ref | § 831 fehlte, obwohl Option 1 korrekt | „§§ 823 Abs. 1, 831 BGB“ | –
A3-045 explain | Rechtschreibung „statt dessen“; Norm fehlte | „stattdessen (§ 249 Abs. 2 BGB)“ | § 249 Abs. 2 BGB
A3-052 explain | Sonderregel Finderlohn fehlte | § 978 Abs. 2 ergänzt | § 978 Abs. 2 BGB
video3 Szene 2 | „Taschengeld: kleine Dinge kaufen“ ungenau | Bewirken mit Taschengeld = wirksam | § 110 BGB
video3 Szene 3 | „Dieb niemals Eigentümer“ zu absolut | „durch den Diebstahl nicht Eigentümer“ | –
video3 Szene 10 | 6-Monats-Frist ohne Anknüpfungspunkt | „sechs Monate nach der Anzeige beim Fundbüro“ | § 973 BGB

## Änderungen area5.json / video5.json
ID/ort | Problem | Korrektur | Quelle
---|---|---|---
learn „Pflichten des Unternehmers“ | Unterweisung „vor Aufnahme“ stammt aus ArbSchG, jährlich/Doku aus DGUV V1, nicht V23 | Normen zugeordnet; law-Feld ergänzt | § 12 ArbSchG, § 4 Abs. 1 DGUV V1
learn „Pflichten der Versicherten“ law | §§ 17, 30 fehlten (Schutzeinrichtungen/PSA) | ergänzt | DGUV V1
learn „Schusswaffen“ | „Wachperson muss von der Behörde zugelassen sein“ ungenau | Benennung + Zustimmung der Behörde vor Überlassung; Führen nur bei konkretem Auftrag | § 28 Abs. 3 WaffG
learn „Alarmierung“ law | Alleinarbeit/PNA gehört zu § 8 Abs. 2 V1 und DGUV Regel 112-139 | ergänzt | –
learn „Beleuchtung/PSA“ law | Handleuchten-Regel stammt aus V23, nicht zitiert | V23 ergänzt; § 3 Abs. 3 ArbSchG präzisiert | –
learn „Arbeitsunfall“ law | D-Arzt-Grundlage fehlte | § 34 SGB VII ergänzt | –
learn „Verkehrssicherheit“ | V23 als Quelle fraglich; Fahrzeugprüfung = DGUV V70 | law „StVO; StVG; DGUV Vorschrift 70“; Gurt/Handy-Normen und „keine Sonderrechte (§ 35 StVO)“ ergänzt | StVO §§ 21a, 23, 35
Keyterm PSA-Anlage | „willkürlich“ unpräzise | willensabhängig/willensunabhängig | DGUV Regel 112-139
Keyterm Unfallanzeige | Frist fehlte | „binnen drei Tagen nach Kenntnis (§ 193 SGB VII)“ | § 193 Abs. 4 SGB VII
A5-002 ref | nur „SGB VII“ | „§§ 114, 121 SGB VII“ | –
A5-009 q/ref | Eignung/Befähigung ausschließlich V23 zugeschrieben | „nach den Unfallverhütungsvorschriften“; ref + § 7 DGUV V1 | § 7 DGUV V1
A5-010 explain/ref | „vor Aufnahme“ fälschlich § 4 V1 zugeschrieben | § 12 ArbSchG + § 4 Abs. 1 V1 | –
A5-012 explain/ref | Schutzeinrichtungen = § 17 V1 | § 17 ergänzt | –
A5-020 explain/ref | Waffenrecht ungenau | § 28 Abs. 3 WaffG präzisiert | § 28 WaffG
A5-023 ref | – | § 8 Abs. 2 V1, DGUV Regel 112-139 ergänzt | –
A5-025 ref | Eigensicherung nicht eindeutig V23-Norm | „DGUV Vorschrift 23; Dienstanweisung“ | –
A5-035 ref | nur „SGB VII“ | „§ 34 SGB VII; Vertrag Ärzte/UV-Träger“ | –
A5-038 ref | leer | „Notrufnummern 110 und 112“ | –
A5-039 explain/ref | V23 als Quelle für Fahrerlaubnis/Sichtprüfung fraglich | DGUV V70, StVO §§ 21a, 23 Abs. 1a | –
A5-040 ref | V23 als Quelle für Warnkleidung nicht belegt | „§§ 29, 30 DGUV Vorschrift 1“ | –
video5 Szene 5 | „In der Prüfung sind meistens zwei Punkte richtig“ – irreführende Aussage zum Prüfungsformat | „Merke dir zwei Punkte …“ | –
video5 Szene 6 | Behördenzustimmung ungenau | Benennung + Zustimmung; nur bei konkretem Auftrag | § 28 Abs. 3 WaffG
video5 Szene 9 | Fristbeginn und D-Arzt-Kriterium ungenau | „nachdem er von dem Unfall erfahren hat“; „über den Unfalltag hinaus“ | § 193 Abs. 4 SGB VII

## Geprüft, zweifelhaft, unverändert
- A3-029 (Zechpreller, Selbsthilfe): auch § 127 StPO denkbar; Frage fragt ausdrücklich „nach dem BGB“ → korrekt.
- A3-016 explain „erforderlich und angemessen“: § 859 kennt keine strenge Verhältnismäßigkeit, aber h. M. Begrenzung auf Erforderliches + Rechtsmissbrauch; vertretbar.
- A3-047 Fund auf privatem Heimweg: korrekt. Dienstliche Funde: Zuordnung Finder (Mitarbeiter/Arbeitgeber/Auftraggeber) strittig, daher bleibt „nach Dienstanweisung“.
- A5-017/019 Maulkorb & kranker Hund: genauer V23-Wortlaut nicht verifizierbar (Netz gesperrt); Aussagen bereits vorsichtig („nicht generell vorgeschrieben“; Einsatzverbot folgt aus Beherrschungspflicht).
- A5-021 Schießübungen „regelmäßig“ (V23): Häufigkeit nicht genannt – bewusst, da nicht verifiziert.
- A5-013/014 Alkoholverbot V23 (Verbot berauschender Mittel) + § 15 V1: korrekt.
- A5-026 Handleuchten: V23-Regel (leistungsfähige Handleuchten) laut Suchtreffer belegt.
- A5-031/032 § 193 Abs. 1 und 4 SGB VII: korrekt.

## Zählung
- Fragen geprüft: 100 (A3: 60, A5: 40)
- Fragen geändert: 17 (A3: 6, A5: 11) – keine Änderung von Lösungsindizes nötig
- Learn-/Keyterm-Änderungen: 15 (A3: 6, A5: 9); Video-Szenen geändert: 6 (video3: 3, video5: 3)

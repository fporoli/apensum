# Wie Apensum Löhne rechnet: Regeln, Beispiele, Belege

> Noch nicht von einer Fachperson geprüft.

Dieses Dokument zeigt, wie das Lohnmodul von Apensum Schweizer Löhne rechnet, damit Treuhänderinnen, Revisoren und Kundinnen es nachprüfen können.\
Es wird aus der Software erzeugt: jede Zahl in der Spalte «berechnet» kommt aus dem Modul, das auch die echten Lohnläufe rechnet.

Apensum ist nicht von Swissdec zertifiziert und übermittelt keine Lohndaten über ELM.\
Das Dokument ersetzt weder eine Zertifizierung noch die Prüfung der eigenen Löhne.

## 1. Ergebnis

Alle 110 Vergleiche stimmen überein.\
Was die Software nicht rechnet, steht in Kapitel 7.

| Gruppe | Vergleiche | stimmen | weichen ab |
| --- | ---: | ---: | ---: |
| Quellensteuer: Monatsmodell | 17 | 17 | – |
| Quellensteuer: Tage im Ein- und Austrittsmonat | 14 | 14 | – |
| Quellensteuer: Jahresmodell | 10 | 10 | – |
| Quellensteuer: Tarifwechsel im Jahresmodell | 9 | 9 | – |
| Quellensteuer: Kantonswechsel | 1 | 1 | – |
| Sozialversicherungen | 10 | 10 | – |
| Höchstbeträge und Alter | 8 | 8 | – |
| Familienzulagen | 8 | 8 | – |
| Lohn | 10 | 10 | – |
| Nachzahlung und Rückforderung | 8 | 8 | – |
| Korrektur der Quellensteuer | 11 | 11 | – |
| Abstimmungen im Musterjahr | 4 | 4 | – |

| Stand |  |
| --- | --- |
| Lohnmodul | Version `868542f` vom 28.12.2026 |
| Automatische Tests | 99 erfolgreich, 0 fehlgeschlagen |
| Gesetzliche Werte | 2026, 2027 |
| Steuertarife | 2026, 2027 |

**Inhalt:** 1 Ergebnis · 2 Gesetzliche Werte · 3 Offizielle Rechenbeispiele der Quellensteuer · 4 Regeln mit Rechnung von Hand · 5 Ein ganzes Lohnjahr mit allen Belegen · 6 Automatische Tests · 7 Grenzen und bekannte Abweichungen

## 2. Gesetzliche Werte

|  | 2026 | 2027 |
| --- | ---: | ---: |
| AHV/IV/EO, je Arbeitnehmer und Arbeitgeber | 5.3 % / 5.3 % | 5.3 % / 5.3 % |
| ALV, je Arbeitnehmer und Arbeitgeber | 1.1 % / 1.1 % | 1.1 % / 1.1 % |
| ALV, Höchstbetrag im Jahr | 148’200.00 | 148’200.00 |
| UVG, höchster versicherter Lohn | 148’200.00 | 148’200.00 |
| BVG, Eintrittsschwelle | 22’680.00 | 23’040.00 |
| BVG, Koordinationsabzug | 26’460.00 | 26’880.00 |
| BVG, obere Grenze | 90’720.00 | 92’160.00 |
| BVG, kleinster koordinierter Lohn | 3’780.00 | 3’840.00 |
| AHV-Freibetrag nach dem Referenzalter, im Monat | 1’400.00 | 1’400.00 |

Quelle für 2027: [Sozialversicherungen: Was ändert sich 2027?](https://sozialesicherheit.ch/de/sozialversicherungen-was-aendert-sich-2027/)\
Sätze der Familienausgleichskasse, der Unfall- und Taggeldversicherung und der Pensionskasse gibt jede Firma selbst ein, so wie sie in ihren Policen stehen.

## 3. Offizielle Rechenbeispiele der Quellensteuer

Die Eidgenössische Steuerverwaltung (ESTV) rechnet im [Kreisschreiben Nr. 45](https://www.estv2.admin.ch/dvs/kreisschreiben/dbst-ks-2019-1-045-d-de.pdf) Beispiele vor.\
Die Spalte «amtlich» ist aus dem Kreisschreiben abgeschrieben, die Spalte «berechnet» kommt aus dem Lohnmodul.\
Eine Abweichung würde als solche gezeigt.

### 3.1 Monatsmodell: satzbestimmendes Einkommen

| Ziffer | Beispiel | amtlich (satzbestimmend) | berechnet |  |
| --- | --- | ---: | ---: | --- |
| 6.4 / 1 | Zwei Stellen, F. AG: 4’500 bei 50 % | 9’000.00 | 9’000.00 | ✓ |
| 6.4 / 1 | Zwei Stellen, K. AG: 4’000 bei 50 % | 8’000.00 | 8’000.00 | ✓ |
| 6.4 / 2 | Pensum der anderen Stelle unbekannt, M. AG: 4’500 bei 50 % | 9’000.00 | 9’000.00 | ✓ |
| 6.4 / 2 | Pensum der anderen Stelle unbekannt, T. AG: 4’400 bei 40 % | 11’000.00 | 11’000.00 | ✓ |
| 6.4 / 3 | Gesamtpensum 90 % bekannt, M. AG: 4’500 bei 50 % | 8’100.00 | 8’100.00 | ✓ |
| 6.4 / 3 | Gesamtpensum 90 % bekannt, T. AG: 4’400 bei 40 % | 9’900.00 | 9’900.00 | ✓ |
| 6.4 / 4 | G. AG: 4’550 bei 70 % und Bonus 2’000 | 8’500.00 | 8’500.00 | ✓ |
| 6.4 / 4 | H. AG: 1’200 bei 30 % | 4’000.00 | 4’000.00 | ✓ |
| 6.4 / 5 | Z. AG: 3’400 bei 60 % (amtlich auf Franken gerundet) | 5’667.00 | 5’666.67 | ✓ |
| 6.4 / 5 | J. AG: Stundenlohn, 1’050 für 35 von 182 Stunden | 5’460.00 | 5’460.00 | ✓ |
| 6.4 / 7 | Stelle im Ausland, Gesamtpensum 70 % bekannt: 4’500 bei 50 % | 6’300.00 | 6’300.00 | ✓ |
| 6.5 / 2 | R. AG: Stundenlohn, 1’540 für 70 von 182 Stunden | 4’004.00 | 4’004.00 | ✓ |
| 6.6 / 1 | Austritt am 16.: 3’500, dazu 1’000 Ferien und 5’000 Abgangsentschädigung | 12’562.50 | 12’562.50 | ✓ |
| 6.6 / 2 | M. AG: 2’600 bei 50 % | 5’200.00 | 5’200.00 | ✓ |
| 6.6 / 2 | C. AG: Austritt am 15. März, 40 %, Gesamtpensum 90 % bekannt | 9’500.00 | 9’500.04 | ✓ |
| 6.6 / 6 | Austritt am 15. Dezember mit 13. Monatslohn 5’750 | 12’000.00 | 12’000.00 | ✓ |
| 6.6 / 7 | Vom 1. April bis 15. Oktober mit 13. Monatslohn 3’250 | 12’000.00 | 12’000.00 | ✓ |

Nicht nachgerechnet, weil die Software den Fall nicht kennt (Kapitel 7):

- 6.3 und 6.6 / 3 bis 5: 13. Monatslohn halb- oder vierteljährlich ausbezahlt.
- 6.4 / 6, 8 und 9: zwei Verträge beim gleichen Arbeitgeber, Rente neben dem Lohn, Nebenamt ohne Pensum.
- 6.5 / 1, 3 bis 6 und die P. AG in 6.5 / 2: Stunden- und Tageslöhne, die auf 180 Stunden oder 21.667 Tage umgerechnet werden.
- 6.7: im Ausland geleistete Arbeitstage.

### 3.2 Tage im Ein- und Austrittsmonat

Ziffer 6.6 zählt jeden Monat zu 30 Tagen und nennt die Spezialfälle einzeln.

|  | Datum | amtlich (Tage) | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Eintritt | 31.03.2023 | 1 | 1 | ✓ |
| Eintritt | 30.03.2023 | 1 | 1 | ✓ |
| Eintritt | 29.03.2023 | 2 | 2 | ✓ |
| Eintritt | 29.02.2024 | 1 | 1 | ✓ |
| Eintritt | 28.02.2024 | 1 | 1 | ✓ |
| Eintritt | 28.02.2023 | 1 | 1 | ✓ |
| Eintritt | 27.02.2023 | 4 | 4 | ✓ |
| Austritt | 31.03.2023 | 30 | 30 | ✓ |
| Austritt | 30.03.2023 | 30 | 30 | ✓ |
| Austritt | 29.03.2023 | 29 | 29 | ✓ |
| Austritt | 29.02.2024 | 30 | 30 | ✓ |
| Austritt | 28.02.2024 | 30 | 30 | ✓ |
| Austritt | 28.02.2023 | 30 | 30 | ✓ |
| Austritt | 27.02.2023 | 27 | 27 | ✓ |

### 3.3 Jahresmodell (FR, GE, TI, VD, VS): Steuer des ganzen Jahres

Das Lohnmodul zieht während des Jahres nach dem Monatslohn ab und gleicht im Dezember oder im letzten Monat auf das Jahr aus.\
Das Kreisschreiben lässt das ausdrücklich zu (Ziffer 7.2); darum wird hier die Steuer des ganzen Jahres verglichen, nicht der einzelne Monat.\
Verwendet werden die Steuersätze, die das Kreisschreiben in seinen Beispielen nennt, nicht die Tarife eines Kantons.

| Ziffer | Beispiel | amtlich (Steuer im Jahr) | berechnet |  |
| --- | --- | ---: | ---: | --- |
| 7.3.1 / 1 | 12 × 5’000 | 5’700.00 | 5’700.00 | ✓ |
| 7.3.1 / 2 | 12 × 5’000 und 13. Monatslohn | 6’760.00 | 6’760.00 | ✓ |
| 7.3.1 / 4 | Lohn steigt: 4 × 5’000, 6 × 6’000, 2 × 8’000 | 8’280.00 | 8’280.00 | ✓ |
| 7.3.1 / 5 | 13. Monatslohn und Bonus 8’000 im April | 8’541.00 | 8’541.00 | ✓ |
| 7.3.2 / 1 | Zwei Stellen zu 50 %, 13 × 3’000 | 4’836.00 | 4’836.00 | ✓ |
| 7.3.2 / 2 | Zwei Stellen zu 50 %, Arbeitgeber 2: 13 × 4’000 | 8’008.00 | 8’008.00 | ✓ |
| 7.3.2 / 3 | Arbeitgeber 1: 12 × 2’000 bei 70 % | 936.00 | 936.00 | ✓ |
| 7.3.2 / 3 | Arbeitgeber 2: 12 × 500 bei 20 % | 192.00 | 192.00 | ✓ |
| 7.3.4 | Drei Einsätze von 15, 20 und 18 Tagen, Bonus 2’000 (amtlich auf Franken gerundet) | 2’336.00 | 2’336.00 | ✓ |
| 7.4 / 3 | Arbeitgeber 1: Januar bis April mit anteiligem 13. Monatslohn | 2’253.35 | 2’253.35 | ✓ |

Nicht nachgerechnet: 7.3.1 / 3 (13. Monatslohn halbjährlich) und das Beispiel in 7.3.3 (Stundenlohn, wöchentlich ausbezahlt).

**Wechsel des Tarifs während des Jahres** (Heirat, Scheidung, Geburt, Erwerbstätigkeit des Ehepartners; Ziffer 7.4):

| Ziffer | Beispiel | amtlich (Steuer im Jahr) | berechnet |  |
| --- | --- | ---: | ---: | --- |
| 7.4 / 1 | Heirat im Mai, A0 zu B0 | 4’600.00 | 4’600.00 | ✓ |
| 7.4 / 2 | Scheidung im August, B0 zu A0 | 4’600.00 | 4’600.00 | ✓ |
| 7.4 / 3 | Arbeitgeber 2: Eintritt im Mai, ab Juni B0 | 2’436.65 | 2’436.65 | ✓ |
| 7.4 / 4 | Heirat im Mai, Geburt im Oktober, Bonus 30’000 im Februar | 11’205.00 | 11’205.00 | ✓ |
| 7.4 / 5 | Ehepartner nimmt im September Arbeit auf, B0 zu C0 | 2’232.00 | 2’232.00 | ✓ |
| 7.4 / 6 | Geburt im August, Ehepartner hört im Oktober auf, C0 zu C1 zu B1 | 7’801.80 | 7’801.80 | ✓ |
| 7.4 / 7 | Lohnerhöhung im Juli, ab Oktober C0 | 14’526.00 | 14’526.00 | ✓ |
| 7.4 / 8 | Heirat im April, Lohnerhöhung im September | 9’936.00 | 9’936.00 | ✓ |
| 7.4 / 9 | Kind wird im September volljährig, C1 zu C0 | 8’452.20 | 8’452.20 | ✓ |

Jeder Monat wird mit dem Tarif besteuert, der damals galt, zum Satz des ganzen Jahreseinkommens.

**Wechsel des Kantons während des Jahres** (Ziffer 8): verglichen wird die Steuer des neuen Kantons.

| Ziffer | Beispiel | amtlich (Steuer im neuen Kanton) | berechnet |  |
| --- | --- | ---: | ---: | --- |
| 8.3 | Umzug von Bern ins Tessin im August, Steuer Tessin September bis Dezember | 2’600.00 | 2’600.00 | ✓ |

### 3.4 Tarife der Kantone

Die Steuersätze stammen unverändert aus den Tarifdateien der ESTV für 2027: 26 Kantone, 3’998 Tarifcodes.\
Fehlt die Datei eines Kantons oder ein Tarifcode, rechnet das Modul keine Steuer, und der Lohnlauf kann nicht freigegeben werden.

Stichproben für den Vergleich mit dem Tarifrechner des Kantons (Tarif A0N, ohne Kirchensteuer; im Jura A0Y, weil es den Tarif A dort nur mit Kirchensteuer gibt; 2027):

| Kanton | 5’000 | 7’500 | 10’000 |
| --- | ---: | ---: | ---: |
| AG | 295.00 (5.90 %) | 697.50 (9.30 %) | 1’200.00 (12.00 %) |
| AI | 377.00 (7.54 %) | 740.25 (9.87 %) | 1’173.00 (11.73 %) |
| AR | 420.50 (8.41 %) | 861.75 (11.49 %) | 1’390.00 (13.90 %) |
| BE | 503.00 (10.06 %) | 999.00 (13.32 %) | 1’583.00 (15.83 %) |
| BL | 362.00 (7.24 %) | 903.00 (12.04 %) | 1’551.00 (15.51 %) |
| BS | 429.00 (8.58 %) | 939.75 (12.53 %) | 1’502.00 (15.02 %) |
| FR | 506.00 (10.12 %) | 1’025.25 (13.67 %) | 1’637.00 (16.37 %) |
| GE | 373.50 (7.47 %) | 917.25 (12.23 %) | 1’547.00 (15.47 %) |
| GL | 399.00 (7.98 %) | 811.50 (10.82 %) | 1’297.00 (12.97 %) |
| GR | 337.00 (6.74 %) | 756.00 (10.08 %) | 1’236.00 (12.36 %) |
| JU | 548.50 (10.97 %) | 1’104.75 (14.73 %) | 1’743.00 (17.43 %) |
| LU | 389.00 (7.78 %) | 769.50 (10.26 %) | 1’211.00 (12.11 %) |
| NE | 542.00 (10.84 %) | 1’099.50 (14.66 %) | 1’757.00 (17.57 %) |
| NW | 315.50 (6.31 %) | 635.25 (8.47 %) | 1’014.00 (10.14 %) |
| OW | 408.00 (8.16 %) | 772.50 (10.30 %) | 1’173.00 (11.73 %) |
| SG | 423.50 (8.47 %) | 873.00 (11.64 %) | 1’398.00 (13.98 %) |
| SH | 351.00 (7.02 %) | 752.25 (10.03 %) | 1’255.00 (12.55 %) |
| SO | 500.50 (10.01 %) | 1’043.25 (13.91 %) | 1’650.00 (16.50 %) |
| SZ | 182.00 (3.64 %) | 413.25 (5.51 %) | 716.00 (7.16 %) |
| TG | 402.00 (8.04 %) | 825.00 (11.00 %) | 1’294.00 (12.94 %) |
| TI | 425.00 (8.50 %) | 922.50 (12.30 %) | 1’500.00 (15.00 %) |
| UR | 361.00 (7.22 %) | 717.75 (9.57 %) | 1’123.00 (11.23 %) |
| VD | 387.00 (7.74 %) | 927.00 (12.36 %) | 1’498.00 (14.98 %) |
| VS | 366.50 (7.33 %) | 838.50 (11.18 %) | 1’456.00 (14.56 %) |
| ZG | 112.50 (2.25 %) | 297.00 (3.96 %) | 553.00 (5.53 %) |
| ZH | 264.00 (5.28 %) | 591.75 (7.89 %) | 1’017.00 (10.17 %) |

## 4. Regeln mit Rechnung von Hand

Wenn nichts anderes steht: März 2027, Monatslohn 8’200, geboren 1985, Kanton Zürich.\
Die Sätze der Versicherungen sind Beispiele: NBU 1.15 %, BU 0.12 %, Krankentaggeld je 0.5 %, Pensionskasse je 6 % des koordinierten Lohns, Familienausgleichskasse 1.025 %, Kinderzulage 215, Ausbildungszulage 268.\
Jede Zeile wird auf 5 Rappen gerundet.

### 4.1 Sozialversicherungen

| Fall | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | ---: | ---: | --- |
| AHV/IV/EO | 8’200 × 5.3 % | −434.60 | −434.60 | ✓ |
| ALV | 8’200 × 1.1 % | −90.20 | −90.20 | ✓ |
| Nichtberufsunfall | 8’200 × 1.15 % | −94.30 | −94.30 | ✓ |
| Krankentaggeld | 8’200 × 0.5 % | −41.00 | −41.00 | ✓ |
| BVG, 13 Monatslöhne | (92’160 − 26’880) ÷ 12 = 5’440, davon 6 % | −326.40 | −326.40 | ✓ |
| BVG, Lohn unter der Eintrittsschwelle | 1’900 × 12 = 22’800, unter 23’040 | 0.00 | 0.00 | ✓ |
| BVG, kleinster koordinierter Lohn | 2’000 × 12 = 24’000, abzüglich 26’880 unter 3’840, also 3’840 ÷ 12 × 6 % | −19.20 | −19.20 | ✓ |
| Verwaltungskosten AHV (Arbeitgeber) | 8’200 × 10.6 % × 2.9 % = 25.21 | 25.20 | 25.20 | ✓ |
| Familienausgleichskasse (Arbeitgeber) | 8’200 × 1.025 % | 84.05 | 84.05 | ✓ |
| Berufsunfall (Arbeitgeber) | 8’200 × 0.12 % = 9.84 | 9.85 | 9.85 | ✓ |

### 4.2 Höchstbeträge und Alter

| Fall | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | ---: | ---: | --- |
| ALV-Basis am Höchstbetrag | 148’200 × 3 ÷ 12 = 37’050, davon 36’050 schon abgerechnet | 1’000.00 | 1’000.00 | ✓ |
| UVG-Basis am Höchstbetrag | 37’050 schon abgerechnet | 0.00 | 0.00 | ✓ |
| AHV-Basis ohne Höchstbetrag | ganzer Lohn | 20’000.00 | 20’000.00 | ✓ |
| AHV-Basis nach dem Referenzalter | 8’200 − 1’400 Freibetrag (geboren Mai 1962, Juni 2027) | 6’800.00 | 6’800.00 | ✓ |
| ALV nach dem Referenzalter | keine Beiträge | 0.00 | 0.00 | ✓ |
| AHV im Monat des Referenzalters | noch ohne Freibetrag (Mai 2027) | 8’200.00 | 8’200.00 | ✓ |
| Jugendliche, 17. Geburtstag 2027 | Beiträge erst ab 1. Januar 2028 | 0.00 | 0.00 | ✓ |
| Jugendliche, 17. Geburtstag 2026 | Beiträge ab 1. Januar 2027 | 1’200.00 | 1’200.00 | ✓ |

Referenzalter der Übergangsjahrgänge (AHV 21):

| Geboren | Geschlecht | Referenzalter erreicht im |
| --- | --- | --- |
| 05.1960 | Frau | 05.2024 |
| 05.1961 | Frau | 08.2025 |
| 05.1962 | Frau | 11.2026 |
| 05.1963 | Frau | 02.2028 |
| 05.1964 | Frau | 05.2029 |
| 05.1962 | Mann | 05.2027 |

### 4.3 Familienzulagen

Anspruch bis zum Ende des Monats, in dem das Kind 16 wird, in Ausbildung vom Monat des 15. bis zum Ende des Monats des 25. Geburtstags (Art. 3 FamZG).\
Bei Ein- und Austritt im Monat ein Dreissigstel pro Tag, auf 5 Rappen aufgerundet: 7.20 bei 215, 8.95 bei 268 ([Wegleitung FamZWL](https://sozialversicherungen.admin.ch/de/d/6348/download), Rz. 510 bis 512).

| Fall | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | ---: | ---: | --- |
| 16. Geburtstag am 20. März, Abrechnung März | ganzer Monat | 215.00 | 215.00 | ✓ |
| 16. Geburtstag am 20. März, Abrechnung April | kein Anspruch mehr | 0.00 | 0.00 | ✓ |
| In Ausbildung, 25. Geburtstag im März, Abrechnung März | ganzer Monat | 268.00 | 268.00 | ✓ |
| In Ausbildung, 25. Geburtstag im März, Abrechnung April | kein Anspruch mehr | 0.00 | 0.00 | ✓ |
| Geburt am 31. März | ganzer Geburtsmonat | 215.00 | 215.00 | ✓ |
| Eintritt am 16. März | 15 Tage × 7.20 | 108.00 | 108.00 | ✓ |
| Austritt am 10. März, in Ausbildung | 10 Tage × 8.95 | 89.50 | 89.50 | ✓ |
| Austritt am 28. Februar | ganzer Monat | 215.00 | 215.00 | ✓ |

### 4.4 Lohn

| Fall | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Pensum 60 % | 8’200 × 60 % | 4’920.00 | 4’920.00 | ✓ |
| Eintritt am 15. Februar | 8’200 × 14 ÷ 28 | 4’100.00 | 4’100.00 | ✓ |
| Stundenlohn | 40 × 32.50 | 1’300.00 | 1’300.00 | ✓ |
| Ferienentschädigung | 1’300 × 8.33 % = 108.29 | 108.30 | 108.30 | ✓ |
| 13. Monatslohn im Dezember | 12 × 8’200 ÷ 12 | 8’200.00 | 8’200.00 | ✓ |
| 13. Monatslohn bei Austritt Ende Juni | 6 × 8’200 ÷ 12 | 4’100.00 | 4’100.00 | ✓ |
| 13. Monatslohn monatlich | 8’200 ÷ 12 = 683.33 | 683.35 | 683.35 | ✓ |
| Überstunden, 4 von 184 Sollstunden | 4 × 8’200 ÷ 184 = 178.26 | 178.25 | 178.25 | ✓ |
| Überzeit, 2 Stunden mit 25 % Zuschlag | 2 × 8’200 ÷ 184 × 1.25 = 111.41 | 111.40 | 111.40 | ✓ |
| Unbezahlter Urlaub, 8 Stunden | 8 × 8’200 ÷ 184 = 356.52 | −356.50 | −356.50 | ✓ |

### 4.5 Nachzahlung und Rückforderung

Ein freigegebener Monat wird nicht mehr geändert.\
Was darin zu wenig oder zu viel bezahlt wurde, kommt in den laufenden Lohnlauf und wird dort abgerechnet (Realisierungsprinzip).\
Apensum rechnet die früheren Monate mit den heutigen Lohndaten nochmals und schlägt die Differenz vor; die Personalabteilung prüft und speichert sie.

| Fall | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Lohn ab Januar 8’500 statt 8’200, erfasst im März | 2 × 300 | 600.00 | 600.00 | ✓ |
| AHV/IV/EO im März auf Lohn und Nachzahlung | (8’500 + 600) × 5.3 % | −482.30 | −482.30 | ✓ |
| BVG im März: ohne die Nachzahlung | (92’160 − 26’880) ÷ 12 × 6 % | −326.40 | −326.40 | ✓ |
| Lohn ab Januar 8’000 statt 8’200 | 2 × −200 | −400.00 | −400.00 | ✓ |
| Kind, geboren am 10. Januar, gemeldet im März | 2 × 215 | 430.00 | 430.00 | ✓ |
| Februar: 110 statt 100 Stunden gemeldet | 10 × 32.50 | 325.00 | 325.00 | ✓ |
| Quellensteuer auf Lohn und Nachzahlung, 5’300 statt 5’000 ab Januar | (5’300 + 600) × 6.40 % (ZH, A0N, 5’900) | −377.60 | −377.60 | ✓ |
| Zweiter Vorschlag nach der Freigabe | nichts mehr offen | 0.00 | 0.00 | ✓ |

Beiträge werden zu den Sätzen und Höchstbeträgen des laufenden Monats abgerechnet.\
Für die Quellensteuer gilt ein neuer Anspruch (Lohnerhöhung, Kind) als aperiodisch, nur verspätet gemeldete Stunden als periodisch.\
Deckt der Lohn des Monats eine Rückforderung nicht, lässt sich der Lauf nicht freigeben; sie ist auf mehrere Monate zu verteilen.

### 4.6 Korrektur der Quellensteuer früherer Monate

Galt in einem freigegebenen Monat ein falscher Tarif, ein falscher Kanton oder eine falsche Steuerpflicht, darf der Arbeitgeber selbst korrigieren, bis zum 31. März des Folgejahres ([Kreisschreiben Nr. 45](https://www.estv2.admin.ch/dvs/kreisschreiben/dbst-ks-2019-1-045-d-de.pdf), Ziffer 9.4; Fälle nach den Swissdec-Richtlinien ELM 5.0, Ziffer 9.9.1).\
Jeder Monat wird mit den Tarifen seines Jahres neu gerechnet; die Differenz steht im laufenden Lohnlauf als Lohnart 5051.\
Lohn in allen Fällen 5’000 im Monat; ein positiver Betrag geht an die Person zurück.

| Fall | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Heirat im Januar, gemeldet im April: Februar und März mit B0N statt A0N | 2 × (264.00 − 148.00) | 232.00 | 232.00 | ✓ |
| … Abrechnung ZH im April: April neu, Februar und März storniert und neu | 148 − 264 + 148 − 264 + 148 | −84.00 | −84.00 | ✓ |
| … Bezugsprovision ZH auf dem Saldo | −84.00 × 2 %, auf 5 Rappen | −1.70 | −1.70 | ✓ |
| März: Kanton AG statt ZH, Differenz für die Person | 264.00 − 295.00 | −31.00 | −31.00 | ✓ |
| … Abrechnung ZH: nur das Storno | −264.00 | −264.00 | −264.00 | ✓ |
| … Abrechnung AG: April und März | 2 × 295.00 | 590.00 | 590.00 | ✓ |
| Februar und März gar nicht quellensteuerpflichtig | 2 × 264.00 | 528.00 | 528.00 | ✓ |
| März doch quellensteuerpflichtig | 264.00 nachbelastet | −264.00 | −264.00 | ✓ |
| Dezember 2026, korrigiert im Februar 2027: Tarife 2026 | 276.00 − 150.50 | 125.50 | 125.50 | ✓ |
| Zweite Korrektur des März, B1N statt B0N: Ausgangspunkt ist die erste | 148.00 − 66.00 | 82.00 | 82.00 | ✓ |
| Jahresmodell (GE), 2026 ab Juli B0N statt A0N, korrigiert im Januar 2027 | 12 × 381.00 − (6 × 381.00 + 6 × 8.50) | 2’235.00 | 2’235.00 | ✓ |

Die Abrechnung für den Kanton zeigt jeden korrigierten Monat zweimal: die gemeldeten Werte mit negativem Vorzeichen und die richtigen.\
Beim ersten Fall sieht sie im April so aus:

| Monat |  | Tarif | Quellensteuerpflichtiger Lohn | Satzbestimmend | Quellensteuer |
| --- | --- | --- | ---: | ---: | ---: |
| 04/2027 |  | B0N | 5’000.00 | 5’000.00 | 148.00 |
| 02/2027 | Storno | A0N | −5’000.00 | −5’000.00 | −264.00 |
| 02/2027 | Neu | B0N | 5’000.00 | 5’000.00 | 148.00 |
| 03/2027 | Storno | A0N | −5’000.00 | −5’000.00 | −264.00 |
| 03/2027 | Neu | B0N | 5’000.00 | 5’000.00 | 148.00 |

Nach dem 31. März des Folgejahres nimmt Apensum eine Korrektur nur an, wenn bestätigt ist, dass der Kanton einverstanden ist.\
Swissdec hat zu solchen Korrekturen eigene Rechenbeispiele (Richtlinien ELM 5.0, Anhang 1); damit sind diese Fälle noch nicht verglichen.

## 5. Ein ganzes Lohnjahr mit allen Belegen

Zwei erfundene Personen, Monat für Monat gerechnet wie im Lohnlauf.\
Namen, Adressen, AHV-Nummern und Konten sind Muster.

### 5.1 Anna Muster

Monatslohn 8’200 mit 13. Monatslohn im Dezember, zwei Kinder (eines wird im März 16), Spesen im März, Prämie 3’000 im Juni, 16 Stunden unbezahlter Urlaub im September.

Als PDF, wie die Person sie erhält: [Lohnabrechnung 03/2027](beispiele/Lohnabrechnung-2027-03-Anna-Muster.pdf), [Lohnabrechnung 12/2027](beispiele/Lohnabrechnung-2027-12-Anna-Muster.pdf), [Lohnausweis 2027](beispiele/Lohnausweis-2027-Anna-Muster.pdf).

**Lohnabrechnung 03/2027** (kursiv: Beiträge des Arbeitgebers)

| Lohnart |  | Menge / Basis | Ansatz | Betrag |
| --- | --- | ---: | ---: | ---: |
| 1000 | Monatslohn |  |  | 8’200.00 |
| 3500 | Kinderzulage | 2.00 | 215.00 | 430.00 |
| 3000 | Spesenvergütung |  |  | 84.40 |
| 5000 | AHV/IV/EO | 8’200.00 | 5.3 % | −434.60 |
| 5010 | ALV | 8’200.00 | 1.1 % | −90.20 |
| 5020 | Nichtberufsunfall | 8’200.00 | 1.15 % | −94.30 |
| 5030 | Krankentaggeld | 8’200.00 | 0.5 % | −41.00 |
| 5040 | BVG | 5’440.00 | 6 % | −326.40 |
|  | **Bruttolohn** |  |  | **8’630.00** |
|  | **Nettolohn (Auszahlung)** |  |  | **7’727.90** |
| 6000 | *AHV/IV/EO Arbeitgeber* | 8’200.00 | 5.3 % | *434.60* |
| 6005 | *Verwaltungskosten AHV* | 869.20 | 2.9 % | *25.20* |
| 6010 | *ALV Arbeitgeber* | 8’200.00 | 1.1 % | *90.20* |
| 6020 | *Familienausgleichskasse* | 8’200.00 | 1.025 % | *84.05* |
| 6030 | *Berufsunfall* | 8’200.00 | 0.12 % | *9.85* |
| 6040 | *Krankentaggeld Arbeitgeber* | 8’200.00 | 0.5 % | *41.00* |
| 6050 | *BVG Arbeitgeber* | 5’440.00 | 6 % | *326.40* |

**Lohnabrechnung 12/2027** (kursiv: Beiträge des Arbeitgebers)

| Lohnart |  | Menge / Basis | Ansatz | Betrag |
| --- | --- | ---: | ---: | ---: |
| 1000 | Monatslohn |  |  | 8’200.00 |
| 1300 | 13. Monatslohn | 97’654.55 |  | 8’137.90 |
| 3500 | Kinderzulage | 1.00 | 215.00 | 215.00 |
| 5000 | AHV/IV/EO | 16’337.90 | 5.3 % | −865.90 |
| 5010 | ALV | 16’337.90 | 1.1 % | −179.70 |
| 5020 | Nichtberufsunfall | 16’337.90 | 1.15 % | −187.90 |
| 5030 | Krankentaggeld | 16’337.90 | 0.5 % | −81.70 |
| 5040 | BVG | 5’440.00 | 6 % | −326.40 |
|  | **Bruttolohn** |  |  | **16’552.90** |
|  | **Nettolohn (Auszahlung)** |  |  | **14’911.30** |
| 6000 | *AHV/IV/EO Arbeitgeber* | 16’337.90 | 5.3 % | *865.90* |
| 6005 | *Verwaltungskosten AHV* | 1’731.82 | 2.9 % | *50.20* |
| 6010 | *ALV Arbeitgeber* | 16’337.90 | 1.1 % | *179.70* |
| 6020 | *Familienausgleichskasse* | 16’337.90 | 1.025 % | *167.45* |
| 6030 | *Berufsunfall* | 16’337.90 | 0.12 % | *19.60* |
| 6040 | *Krankentaggeld Arbeitgeber* | 16’337.90 | 0.5 % | *81.70* |
| 6050 | *BVG Arbeitgeber* | 5’440.00 | 6 % | *326.40* |

**Lohnkonto 2027**

| Lohnart |  | 01 | 02 | 03 | 04 | 05 | 06 | 07 | 08 | 09 | 10 | 11 | 12 | Jahr |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1000 | Monatslohn | 8’200.00 | 8’200.00 | 8’200.00 | 8’200.00 | 8’200.00 | 8’200.00 | 8’200.00 | 8’200.00 | 8’200.00 | 8’200.00 | 8’200.00 | 8’200.00 | 98’400.00 |
| 1300 | 13. Monatslohn |  |  |  |  |  |  |  |  |  |  |  | 8’137.90 | 8’137.90 |
| 1400 | Bonus |  |  |  |  |  | 3’000.00 |  |  |  |  |  |  | 3’000.00 |
| 2000 | Unbezahlter Urlaub |  |  |  |  |  |  |  |  | −745.45 |  |  |  | −745.45 |
| 3000 | Spesenvergütung |  |  | 84.40 |  |  |  |  |  |  |  |  |  | 84.40 |
| 3500 | Kinderzulage | 430.00 | 430.00 | 430.00 | 215.00 | 215.00 | 215.00 | 215.00 | 215.00 | 215.00 | 215.00 | 215.00 | 215.00 | 3’225.00 |
| 5000 | AHV/IV/EO | −434.60 | −434.60 | −434.60 | −434.60 | −434.60 | −593.60 | −434.60 | −434.60 | −395.10 | −434.60 | −434.60 | −865.90 | −5’766.00 |
| 5010 | ALV | −90.20 | −90.20 | −90.20 | −90.20 | −90.20 | −123.20 | −90.20 | −90.20 | −82.00 | −90.20 | −90.20 | −179.70 | −1’196.70 |
| 5020 | Nichtberufsunfall | −94.30 | −94.30 | −94.30 | −94.30 | −94.30 | −128.80 | −94.30 | −94.30 | −85.75 | −94.30 | −94.30 | −187.90 | −1’251.15 |
| 5030 | Krankentaggeld | −41.00 | −41.00 | −41.00 | −41.00 | −41.00 | −56.00 | −41.00 | −41.00 | −37.25 | −41.00 | −41.00 | −81.70 | −543.95 |
| 5040 | BVG | −326.40 | −326.40 | −326.40 | −326.40 | −326.40 | −326.40 | −326.40 | −326.40 | −326.40 | −326.40 | −326.40 | −326.40 | −3’916.80 |
| 6000 | AHV/IV/EO Arbeitgeber | 434.60 | 434.60 | 434.60 | 434.60 | 434.60 | 593.60 | 434.60 | 434.60 | 395.10 | 434.60 | 434.60 | 865.90 | 5’766.00 |
| 6005 | Verwaltungskosten AHV | 25.20 | 25.20 | 25.20 | 25.20 | 25.20 | 34.45 | 25.20 | 25.20 | 22.90 | 25.20 | 25.20 | 50.20 | 334.35 |
| 6010 | ALV Arbeitgeber | 90.20 | 90.20 | 90.20 | 90.20 | 90.20 | 123.20 | 90.20 | 90.20 | 82.00 | 90.20 | 90.20 | 179.70 | 1’196.70 |
| 6020 | Familienausgleichskasse | 84.05 | 84.05 | 84.05 | 84.05 | 84.05 | 114.80 | 84.05 | 84.05 | 76.40 | 84.05 | 84.05 | 167.45 | 1’115.10 |
| 6030 | Berufsunfall | 9.85 | 9.85 | 9.85 | 9.85 | 9.85 | 13.45 | 9.85 | 9.85 | 8.95 | 9.85 | 9.85 | 19.60 | 130.65 |
| 6040 | Krankentaggeld Arbeitgeber | 41.00 | 41.00 | 41.00 | 41.00 | 41.00 | 56.00 | 41.00 | 41.00 | 37.25 | 41.00 | 41.00 | 81.70 | 543.95 |
| 6050 | BVG Arbeitgeber | 326.40 | 326.40 | 326.40 | 326.40 | 326.40 | 326.40 | 326.40 | 326.40 | 326.40 | 326.40 | 326.40 | 326.40 | 3’916.80 |
|  | **Bruttolohn** | 8’630.00 | 8’630.00 | 8’630.00 | 8’415.00 | 8’415.00 | 11’415.00 | 8’415.00 | 8’415.00 | 7’669.55 | 8’415.00 | 8’415.00 | 16’552.90 | 112’017.45 |
|  | **Abzüge** | −986.50 | −986.50 | −986.50 | −986.50 | −986.50 | −1’228.00 | −986.50 | −986.50 | −926.50 | −986.50 | −986.50 | −1’641.60 | −12’674.60 |
|  | **Spesen** |  |  | 84.40 |  |  |  |  |  |  |  |  |  | 84.40 |
|  | **Nettolohn (Auszahlung)** | 7’643.50 | 7’643.50 | 7’727.90 | 7’428.50 | 7’428.50 | 10’187.00 | 7’428.50 | 7’428.50 | 6’743.05 | 7’428.50 | 7’428.50 | 14’911.30 | 99’427.25 |
|  | **AHV-Basis** | 8’200.00 | 8’200.00 | 8’200.00 | 8’200.00 | 8’200.00 | 11’200.00 | 8’200.00 | 8’200.00 | 7’454.55 | 8’200.00 | 8’200.00 | 16’337.90 | 108’792.45 |
|  | **AHV-Lohn** | 8’200.00 | 8’200.00 | 8’200.00 | 8’200.00 | 8’200.00 | 11’200.00 | 8’200.00 | 8’200.00 | 7’454.55 | 8’200.00 | 8’200.00 | 16’337.90 | 108’792.45 |
|  | **ALV-Basis** | 8’200.00 | 8’200.00 | 8’200.00 | 8’200.00 | 8’200.00 | 11’200.00 | 8’200.00 | 8’200.00 | 7’454.55 | 8’200.00 | 8’200.00 | 16’337.90 | 108’792.45 |
|  | **ALV-Lohn** | 8’200.00 | 8’200.00 | 8’200.00 | 8’200.00 | 8’200.00 | 11’200.00 | 8’200.00 | 8’200.00 | 7’454.55 | 8’200.00 | 8’200.00 | 16’337.90 | 108’792.45 |
|  | **UVG-Basis** | 8’200.00 | 8’200.00 | 8’200.00 | 8’200.00 | 8’200.00 | 11’200.00 | 8’200.00 | 8’200.00 | 7’454.55 | 8’200.00 | 8’200.00 | 16’337.90 | 108’792.45 |
|  | **UVG-Lohn** | 8’200.00 | 8’200.00 | 8’200.00 | 8’200.00 | 8’200.00 | 11’200.00 | 8’200.00 | 8’200.00 | 7’454.55 | 8’200.00 | 8’200.00 | 16’337.90 | 108’792.45 |
|  | **KTG-Lohn** | 8’200.00 | 8’200.00 | 8’200.00 | 8’200.00 | 8’200.00 | 11’200.00 | 8’200.00 | 8’200.00 | 7’454.55 | 8’200.00 | 8’200.00 | 16’337.90 | 108’792.45 |
|  | **BVG-Lohn (versichert)** | 5’440.00 | 5’440.00 | 5’440.00 | 5’440.00 | 5’440.00 | 5’440.00 | 5’440.00 | 5’440.00 | 5’440.00 | 5’440.00 | 5’440.00 | 5’440.00 | 65’280.00 |

**Lohnausweis 2027** (ganze Franken)

| Ziffer |  | Betrag |
| --- | --- | ---: |
| 1 | Lohn soweit nicht unter Ziffer 2–7 aufzuführen | 109’017 |
| 3 | Unregelmässige Leistungen | 3’000 |
| 8 | Bruttolohn total / Rente | 112’017 |
| 9 | Beiträge AHV/IV/EO/ALV/NBUV | 8’214 |
| 10.1 | Berufliche Vorsorge 2. Säule: Ordentliche Beiträge | 3’917 |
| 11 | Nettolohn / Rente | 99’886 |
| 13.1.1 | Effektive Spesen: Reise, Verpflegung, Übernachtung | 84 |

### 5.2 Luca Beispiel

Monatslohn 5’900 mit 13. Monatslohn im Dezember, Eintritt am 16. März, Quellensteuer Kanton Zürich mit Tarif A0N, 6 Überstunden im Mai ausbezahlt.

Als PDF, wie die Person sie erhält: [Lohnabrechnung 03/2027](beispiele/Lohnabrechnung-2027-03-Luca-Beispiel.pdf), [Lohnabrechnung 12/2027](beispiele/Lohnabrechnung-2027-12-Luca-Beispiel.pdf), [Lohnausweis 2027](beispiele/Lohnausweis-2027-Luca-Beispiel.pdf).

**Lohnabrechnung 03/2027** (kursiv: Beiträge des Arbeitgebers)

| Lohnart |  | Menge / Basis | Ansatz | Betrag |
| --- | --- | ---: | ---: | ---: |
| 1000 | Monatslohn | 51.61 % | 5’900.00 | 3’045.15 |
| 5000 | AHV/IV/EO | 3’045.15 | 5.3 % | −161.40 |
| 5010 | ALV | 3’045.15 | 1.1 % | −33.50 |
| 5020 | Nichtberufsunfall | 3’045.15 | 1.15 % | −35.00 |
| 5030 | Krankentaggeld | 3’045.15 | 0.5 % | −15.25 |
| 5040 | BVG | 2’142.80 | 6 % | −128.55 |
| 5050 | Quellensteuer | 3’045.15 | 6.6 % | −201.00 |
|  | **Bruttolohn** |  |  | **3’045.15** |
|  | **Nettolohn (Auszahlung)** |  |  | **2’470.45** |
| 6000 | *AHV/IV/EO Arbeitgeber* | 3’045.15 | 5.3 % | *161.40* |
| 6005 | *Verwaltungskosten AHV* | 322.79 | 2.9 % | *9.35* |
| 6010 | *ALV Arbeitgeber* | 3’045.15 | 1.1 % | *33.50* |
| 6020 | *Familienausgleichskasse* | 3’045.15 | 1.025 % | *31.20* |
| 6030 | *Berufsunfall* | 3’045.15 | 0.12 % | *3.65* |
| 6040 | *Krankentaggeld Arbeitgeber* | 3’045.15 | 0.5 % | *15.25* |
| 6050 | *BVG Arbeitgeber* | 2’142.80 | 6 % | *128.55* |

Quellensteuer: satzbestimmendes Einkommen 6’090.30, Satz 6.60 %, auf 3’045.15 also 201.00.

**Lohnabrechnung 12/2027** (kursiv: Beiträge des Arbeitgebers)

| Lohnart |  | Menge / Basis | Ansatz | Betrag |
| --- | --- | ---: | ---: | ---: |
| 1000 | Monatslohn |  |  | 5’900.00 |
| 1300 | 13. Monatslohn | 56’145.15 |  | 4’678.75 |
| 5000 | AHV/IV/EO | 10’578.75 | 5.3 % | −560.65 |
| 5010 | ALV | 10’578.75 | 1.1 % | −116.35 |
| 5020 | Nichtberufsunfall | 10’578.75 | 1.15 % | −121.65 |
| 5030 | Krankentaggeld | 10’578.75 | 0.5 % | −52.90 |
| 5040 | BVG | 4’151.67 | 6 % | −249.10 |
| 5050 | Quellensteuer | 10’578.75 | 11.79 % | −1’247.25 |
|  | **Bruttolohn** |  |  | **10’578.75** |
|  | **Nettolohn (Auszahlung)** |  |  | **8’230.85** |
| 6000 | *AHV/IV/EO Arbeitgeber* | 10’578.75 | 5.3 % | *560.65* |
| 6005 | *Verwaltungskosten AHV* | 1’121.35 | 2.9 % | *32.50* |
| 6010 | *ALV Arbeitgeber* | 10’578.75 | 1.1 % | *116.35* |
| 6020 | *Familienausgleichskasse* | 10’578.75 | 1.025 % | *108.45* |
| 6030 | *Berufsunfall* | 10’578.75 | 0.12 % | *12.70* |
| 6040 | *Krankentaggeld Arbeitgeber* | 10’578.75 | 0.5 % | *52.90* |
| 6050 | *BVG Arbeitgeber* | 4’151.67 | 6 % | *249.10* |

Quellensteuer: satzbestimmendes Einkommen 11’810.00, Satz 11.79 %, auf 10’578.75 also 1’247.25.

**Lohnkonto 2027**

| Lohnart |  | 01 | 02 | 03 | 04 | 05 | 06 | 07 | 08 | 09 | 10 | 11 | 12 | Jahr |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1000 | Monatslohn |  |  | 3’045.15 | 5’900.00 | 5’900.00 | 5’900.00 | 5’900.00 | 5’900.00 | 5’900.00 | 5’900.00 | 5’900.00 | 5’900.00 | 56’145.15 |
| 1200 | Überstunden Auszahlung |  |  |  |  | 210.70 |  |  |  |  |  |  |  | 210.70 |
| 1300 | 13. Monatslohn |  |  |  |  |  |  |  |  |  |  |  | 4’678.75 | 4’678.75 |
| 5000 | AHV/IV/EO |  |  | −161.40 | −312.70 | −323.85 | −312.70 | −312.70 | −312.70 | −312.70 | −312.70 | −312.70 | −560.65 | −3’234.80 |
| 5010 | ALV |  |  | −33.50 | −64.90 | −67.20 | −64.90 | −64.90 | −64.90 | −64.90 | −64.90 | −64.90 | −116.35 | −671.35 |
| 5020 | Nichtberufsunfall |  |  | −35.00 | −67.85 | −70.25 | −67.85 | −67.85 | −67.85 | −67.85 | −67.85 | −67.85 | −121.65 | −701.85 |
| 5030 | Krankentaggeld |  |  | −15.25 | −29.50 | −30.55 | −29.50 | −29.50 | −29.50 | −29.50 | −29.50 | −29.50 | −52.90 | −305.20 |
| 5040 | BVG |  |  | −128.55 | −249.10 | −249.10 | −249.10 | −249.10 | −249.10 | −249.10 | −249.10 | −249.10 | −249.10 | −2’370.45 |
| 5050 | Quellensteuer |  |  | −201.00 | −377.60 | −406.95 | −377.60 | −377.60 | −377.60 | −377.60 | −377.60 | −377.60 | −1’247.25 | −4’498.40 |
| 6000 | AHV/IV/EO Arbeitgeber |  |  | 161.40 | 312.70 | 323.85 | 312.70 | 312.70 | 312.70 | 312.70 | 312.70 | 312.70 | 560.65 | 3’234.80 |
| 6005 | Verwaltungskosten AHV |  |  | 9.35 | 18.15 | 18.80 | 18.15 | 18.15 | 18.15 | 18.15 | 18.15 | 18.15 | 32.50 | 187.70 |
| 6010 | ALV Arbeitgeber |  |  | 33.50 | 64.90 | 67.20 | 64.90 | 64.90 | 64.90 | 64.90 | 64.90 | 64.90 | 116.35 | 671.35 |
| 6020 | Familienausgleichskasse |  |  | 31.20 | 60.50 | 62.65 | 60.50 | 60.50 | 60.50 | 60.50 | 60.50 | 60.50 | 108.45 | 625.80 |
| 6030 | Berufsunfall |  |  | 3.65 | 7.10 | 7.35 | 7.10 | 7.10 | 7.10 | 7.10 | 7.10 | 7.10 | 12.70 | 73.40 |
| 6040 | Krankentaggeld Arbeitgeber |  |  | 15.25 | 29.50 | 30.55 | 29.50 | 29.50 | 29.50 | 29.50 | 29.50 | 29.50 | 52.90 | 305.20 |
| 6050 | BVG Arbeitgeber |  |  | 128.55 | 249.10 | 249.10 | 249.10 | 249.10 | 249.10 | 249.10 | 249.10 | 249.10 | 249.10 | 2’370.45 |
|  | **Bruttolohn** |  |  | 3’045.15 | 5’900.00 | 6’110.70 | 5’900.00 | 5’900.00 | 5’900.00 | 5’900.00 | 5’900.00 | 5’900.00 | 10’578.75 | 61’034.60 |
|  | **Abzüge** |  |  | −574.70 | −1’101.65 | −1’147.90 | −1’101.65 | −1’101.65 | −1’101.65 | −1’101.65 | −1’101.65 | −1’101.65 | −2’347.90 | −11’782.05 |
|  | **Nettolohn (Auszahlung)** |  |  | 2’470.45 | 4’798.35 | 4’962.80 | 4’798.35 | 4’798.35 | 4’798.35 | 4’798.35 | 4’798.35 | 4’798.35 | 8’230.85 | 49’252.55 |
|  | **AHV-Basis** |  |  | 3’045.15 | 5’900.00 | 6’110.70 | 5’900.00 | 5’900.00 | 5’900.00 | 5’900.00 | 5’900.00 | 5’900.00 | 10’578.75 | 61’034.60 |
|  | **AHV-Lohn** |  |  | 3’045.15 | 5’900.00 | 6’110.70 | 5’900.00 | 5’900.00 | 5’900.00 | 5’900.00 | 5’900.00 | 5’900.00 | 10’578.75 | 61’034.60 |
|  | **ALV-Basis** |  |  | 3’045.15 | 5’900.00 | 6’110.70 | 5’900.00 | 5’900.00 | 5’900.00 | 5’900.00 | 5’900.00 | 5’900.00 | 10’578.75 | 61’034.60 |
|  | **ALV-Lohn** |  |  | 3’045.15 | 5’900.00 | 6’110.70 | 5’900.00 | 5’900.00 | 5’900.00 | 5’900.00 | 5’900.00 | 5’900.00 | 10’578.75 | 61’034.60 |
|  | **UVG-Basis** |  |  | 3’045.15 | 5’900.00 | 6’110.70 | 5’900.00 | 5’900.00 | 5’900.00 | 5’900.00 | 5’900.00 | 5’900.00 | 10’578.75 | 61’034.60 |
|  | **UVG-Lohn** |  |  | 3’045.15 | 5’900.00 | 6’110.70 | 5’900.00 | 5’900.00 | 5’900.00 | 5’900.00 | 5’900.00 | 5’900.00 | 10’578.75 | 61’034.60 |
|  | **KTG-Lohn** |  |  | 3’045.15 | 5’900.00 | 6’110.70 | 5’900.00 | 5’900.00 | 5’900.00 | 5’900.00 | 5’900.00 | 5’900.00 | 10’578.75 | 61’034.60 |
|  | **BVG-Lohn (versichert)** |  |  | 2’142.80 | 4’151.67 | 4’151.67 | 4’151.67 | 4’151.67 | 4’151.67 | 4’151.67 | 4’151.67 | 4’151.67 | 4’151.67 | 39’507.83 |
|  | **Quellensteuerpflichtiger Lohn** |  |  | 3’045.15 | 5’900.00 | 6’110.70 | 5’900.00 | 5’900.00 | 5’900.00 | 5’900.00 | 5’900.00 | 5’900.00 | 10’578.75 | 61’034.60 |

**Lohnausweis 2027** (ganze Franken)

| Ziffer |  | Betrag |
| --- | --- | ---: |
| 1 | Lohn soweit nicht unter Ziffer 2–7 aufzuführen | 61’035 |
| 8 | Bruttolohn total / Rente | 61’035 |
| 9 | Beiträge AHV/IV/EO/ALV/NBUV | 4’608 |
| 10.1 | Berufliche Vorsorge 2. Säule: Ordentliche Beiträge | 2’370 |
| 11 | Nettolohn / Rente | 54’057 |
| 12 | Quellensteuerabzug | 4’498 |

### 5.3 Meldungen des Arbeitgebers am Jahresende

| Person | AHV-Lohn | ALV-Lohn | UVG-Lohn | KTG-Lohn | BVG versichert | Quellensteuer |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Anna Muster | 108’792.45 | 108’792.45 | 108’792.45 | 108’792.45 | 65’280.00 | 0.00 |
| Luca Beispiel | 61’034.60 | 61’034.60 | 61’034.60 | 61’034.60 | 39’507.83 | 4’498.40 |
| **Total** | **169’827.05** | **169’827.05** | **169’827.05** | **169’827.05** | **104’787.83** | **4’498.40** |

Abstimmung der Jahressummen mit allen Abrechnungen:

|  | Lohnsumme × Satz | Summe der Abzüge |  |
| --- | ---: | ---: | --- |
| AHV/IV/EO | 9’000.83 | 9’000.80 | ✓ |
| ALV | 1’868.10 | 1’868.05 | ✓ |

Ein Unterschied von wenigen Rappen ist die Rundung jeder Zeile auf 5 Rappen.

### 5.4 Buchungen und Zahlungsdatei des Laufs März 2027

| Soll | Haben | Kostenstelle | Betrag |
| --- | --- | --- | ---: |
| 5000 | 1020 | 200 | 8’200.00 |
| 5000 | 1020 | 300 | 3’045.15 |
| 1091 | 1020 |  | 84.40 |
| 2270 | 1020 |  | 430.00 |
| 1020 | 2270 |  | 1’360.20 |
| 1020 | 2279 |  | 201.00 |
| 5700 | 2270 | 200 | 1’011.30 |
| 5700 | 2270 | 300 | 382.90 |

| Abstimmung | erwartet | berechnet |  |
| --- | ---: | ---: | --- |
| Abgang auf dem Bankkonto 1020 = Summe der Nettolöhne | 10’198.35 | 10’198.35 | ✓ |
| Kontrollsumme der Zahlungsdatei = Summe der Nettolöhne | 10’198.35 | 10’198.35 | ✓ |

Die Datei: [Zahlungsdatei-2027-03.xml](beispiele/Zahlungsdatei-2027-03.xml) (pain.001).

## 6. Automatische Tests

Das Lohnmodul hat eigene Tests, die bei jeder Änderung laufen; für diese Fassung liefen 99, davon 99 erfolgreich und 0 fehlgeschlagen.\
Die Namen sind englisch, wie der Code.\
Fehlen die gesetzlichen Werte oder die Steuertarife des laufenden Jahres, ab Oktober auch des kommenden, schlägt ein Test fehl.

**backpay.test.ts**

- months, across a year
- a raise: the difference per month, and nothing a second time
- a child told late; a bonus and expenses stay out
- hours reported late are regular pay, a higher hourly wage is a new claim
- withholding tax: back pay is not converted to the workload of all jobs, late hours are; a reclaim lowers the income
- withholding tax, annual model: back pay counts once in the year’s income
- the 13th in December gets the back pay of the same year only
- an hourly wage’s BVG leaves back pay out
- a line for a month: an earlier one, of pay or an allowance
- the payslip sums back pay per wage type

**booking.test.ts**

- a run books every slip’s net pay out of the bank, and all of it between accounts
- a wage type’s own account wins; expenses without an account are a problem, not a guess
- the payout account: an IBAN and BIC checked, empty allowed

**changelog.test.mjs**

- every changelog file is in the master, as an NNN-name.sql with changesets by "payroll"
- the changelog creates exactly the manifest permission ids; the manifest grants only those
- the module's objects are the plugin's own, and the table lives in the plugin's schema
- Row-Level Security comes after the last table: org_isolation_schema runs after every CREATE TABLE

**compute.test.ts**

- legal values: the current year and, from October, the coming one are known
- reference age and the first year of contributions
- rounding and days employed
- a monthly salary: AHV, ALV, NBU, KTG and BVG; the employer’s contributions
- the 13th in December from the year so far; monthly when agreed so
- ALV and UVG stop at the year’s ceiling, pro rata of the months employed
- past the reference age: the allowance, no ALV, no BVG; young people pay nothing yet
- hourly wages with holiday pay; overtime, unpaid leave and allowances on a monthly salary
- a partial month, the plugins’ items and HR’s lines
- withholding tax is never an own line; taking back more than the month covers is seen
- days of a month of 30, as the social insurances count them (ESTV Kreisschreiben 45, 6.6)
- family allowances run to the end of the month of the 16th, in education of the 25th birthday (Art. 3 FamZG)
- family allowances by the day when the person starts or leaves in the month (FamZWL 511, 512)

**corrections.test.ts**

- a marriage told late: the difference per month, the canton gets the old values back and the new ones
- the refund is booked against the withholding tax’s own liability and paid out
- not liable after all: everything back, only the cancellation on the statement
- liable after all: the tax is withheld later, only new values on the statement
- a wrong canton: the old one gets the cancellation, the right one the new values
- the year before: with that year’s tariffs, until 31 March
- a second correction starts from the first one’s values
- a month that comes out as it was, or without an approved slip, is no correction
- a wage type wrongly taxed: the month computed again without it
- annual model: December settles with the corrected months as if they had been right from the start
- annual model: a settled December is computed again when a month before it is corrected in the next year
- more tax than the month’s net pay is refused; terms are those of the month

**country.test.ts**

- payroll by country: computed in Switzerland, DATEV in Germany, none elsewhere
- no Swiss run is made, computed, changed, approved or reopened outside Switzerland
- runs from before the country changed stay readable, without the button for a new one; Switzerland goes on as before
- the module is offered where it works out or hands over wages: Switzerland and Germany

**datev-lodas.test.ts**

- DATEV's Mustersatzbeschreibung: overtime, surcharges and vacation days book the same
- DATEV's LS_Muster_BWG.txt: a gross amount and hours book the same
- the sample's person 1005 from a month in Apensum: overtime paid out and 5.5 days of vacation
- the handbook's rules for the file (part 2) and the table's fields (4, 3.9; A.1)

**datev-lug.test.ts**

- DATEV's sample data: monthly hours and a salary
- DATEV's sample data from a month in Apensum: hours of an hourly paid person, vacation and sickness
- the rules for the fields (4.1 to 4.3): monthly and calendar records
- the format description names the fields as DATEV's sample INI file

**datev.test.ts**

- checkDatev: numbers, programme, wage types, people
- datevPersonnelNumber: 1 to 5 digits, leading zeros dropped
- datevMovements: hours for the hourly paid, absences per day, other absences as hours, amounts
- lodasFile: sections, processing keys, days summed per person, CRLF
- lugFile: header line, twelve fields, absences per day with U and K
- readBuchungsstapel: rows, sides, the year from the period
- readBuchungsstapel: refuses what is no payroll Buchungsstapel
- windows1252 and datevText: umlauts and the euro sign both ways

**payroll.test.ts**

- settings: checked parts, defaults for what is missing, and refusals naming the part
- wage types: the standard ones carry the Abacus export numbers; an organization changes or adds its own
- a person's pay data: checked against the settings' codes and plans
- a person's stored data are read from this organization's section only
- only whoever holds nav.payroll on everyone (HR) sees pay data; without edit nothing is written
- HR saves a member's pay data into the organization's section (plain where nothing is sealed) and the settings
- children: name and date from the basic data, the decision kept when one of them is corrected, never lost silently
- a new child shows as to check and is paid nothing until HR decides; payroll adds no child of its own
- the pay data's history: this organization's approved versions, newest first, only what changed, only for payroll

**texts.test.mjs**

- every language has the same keys and {{placeholders}} as English, none empty
- no key overrides a core text
- every literal t() key in the plugin pages exists (plugin or core)
- the informal form of address: every formal German text has its informal one (or is kept formal on purpose)

**withholding.test.ts**

- tariff files: every canton for the current year and, from October, the coming one
- rates as in the ESTV file (ZH and GE 2027)
- monthly model: the table’s rate on the month’s wage
- monthly model: a start in the month converts the rate-determining income to 30 days
- monthly model: a bonus is added to the rate-determining income unconverted
- other jobs: the rate on the income at 100 %
- a fixed rate in place of the table; a missing file computes nothing and is marked
- a canton’s minimum tax
- annual model (GE): no conversion during the year, the year settled in December
- the canton’s statement: totals, the commission and what is due
- KS 45, 6.6: leaving in the month, the salary to 30 days, irregular pay as it is
- KS 45, 6.6: the 13th paid on leaving converted to the year it was earned in
- KS 45, 6.5 example 2: an hourly wage with other jobs, 70 of the 182 hours of a full-time month
- overtime paid out in the month of a start is not converted
- annual model: a part year’s 13th is converted with the regular pay, by days
- KS 45, 7.4: a tariff that changes in the year, each month at the tariff it had
- KS 45, 8.3 and 8.4: after a change of canton only the new canton’s months are settled
- annual model: a tariff earlier in the year that the file lacks is marked, not guessed
- KS 45, 6.4 and 6.6: other jobs whose workload is known, the rate at the workload of all jobs

**yearend.test.ts**

- the salary certificate of a full year: 13 salaries, deductions positive, gross and net as sums, in francs
- a year that starts or ends inside: the period from the start or to the last day
- the declarations’ bases and the payroll account
- CSV: semicolons, quotes where needed, no formulas
- the payroll account’s sums and bases: what the slips have, the base before and the wage after ceiling and allowance

## 7. Grenzen und bekannte Abweichungen

**Von Hand zu lösen, weil die Software den Fall nicht kennt**

- 13. Monatslohn halb- oder vierteljährlich: vorgesehen sind monatlich und Dezember.
- Mehrere Verträge einer Person beim gleichen Arbeitgeber, Renten und Nebenämter ohne Pensum.
- Stunden- und Tageslöhne, die nicht monatlich ausbezahlt werden.
- Im Ausland geleistete Arbeitstage und Leistungen nach dem Austritt.
- Beiträge der Arbeitnehmenden, die nur einzelne Kantone kennen (zum Beispiel Familienzulagen im Wallis, Mutterschaftsversicherung in Genf): als eigene Lohnart und von Hand.
- Wegzug aus einem Kanton mit Jahresmodell während des Jahres: der alte Kanton wird nicht automatisch ausgeglichen, seine Monate bleiben wie abgezogen.
- Quellensteuer von Personen, die ausgetreten sind: ihre früheren Monate lassen sich nicht mehr korrigieren.
- Pensionskasse bei rückwirkenden Lohnänderungen: Beiträge für frühere Monate werden nicht nachgerechnet, das ist mit der Kasse zu klären.
- Beginn während des Jahres: Löhne, die vorher mit einer anderen Software abgerechnet wurden, fehlen für Höchstbeträge, 13. Monatslohn und Jahresausgleich.

**Festgelegt, aber Ansichtssache**

- Der Stundenansatz für Überstunden ist der Monatslohn geteilt durch die Sollstunden dieses Monats; er ist in kurzen Monaten höher als in langen.
- Eine im Februar korrigierte Quellensteuer vom Dezember steht im Lohnausweis des Jahres, in dem sie ausgeglichen wird, nicht in dem des Vorjahres.
- Der 13. Monatslohn im Stundenlohn wird ohne die Ferienentschädigung gerechnet.

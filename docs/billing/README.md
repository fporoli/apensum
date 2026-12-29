# Wie Apensum Rechnungen stellt: Schweiz, Deutschland und Österreich, mit Beispielen und Belegen

> Noch nicht von einer Fachperson geprüft.

Dieses Dokument zeigt, was auf den Rechnungen des Moduls Kundenrechnungen steht und wie es rechnet, damit Buchhaltung, Treuhand und Steuerberatung es nachprüfen können.\
Es wird aus der Software erzeugt: Jede Angabe in der Spalte „berechnet“ kommt aus dem Modul, jede in der Spalte „erwartet“ ist von Hand eingetragen, mit der Grundlage daneben.\
Firmen, Personen, Nummern und Beträge sind erfunden.

## 1. Ergebnis

Alle 202 Vergleiche stimmen überein.\
Was das Modul nicht prüft oder nicht kann, steht in Kapitel 12.

| Gruppe | Vergleiche | stimmen | weichen ab |
| --- | ---: | ---: | ---: |
| Pflichtangaben | 52 | 52 | – |
| Beträge und Steuer | 30 | 30 | – |
| Preise und Akonto | 19 | 19 | – |
| Ausland und Kleinunternehmen | 10 | 10 | – |
| Zahlteil | 10 | 10 | – |
| E-Rechnung: amtliche Beispiele | 28 | 28 | – |
| E-Rechnung: amtliche Prüfung | 32 | 32 | – |
| Zahlungen und Mahnungen | 14 | 14 | – |
| Buchungen | 7 | 7 | – |

| Stand |  |
| --- | --- |
| Modul Kundenrechnungen | Version `c5863ae` vom 29.12.2026 |
| Kern der Software | Version `e6fd093` vom 29.12.2026 |
| Prüfprogramm der KoSIT | Validator 1.6.3, Regeln und Testsuite zu XRechnung 3.0.2 vom 31.08.2026 |
| Automatische Tests | 73 erfolgreich, 0 fehlgeschlagen |

**Inhalt:** 1 Ergebnis · 2 Pflichtangaben · 3 Beträge und Steuer · 4 Pauschale, Kostendach und Akonto · 5 Ausland und Kleinunternehmen · 6 Zahlteil · 7 E-Rechnung · 8 Zahlungen und Mahnungen · 9 Buchungen · 10 Musterrechnungen · 11 Automatische Tests · 12 Grenzen

## 2. Pflichtangaben

Verglichen ist der Text, der auf dem erzeugten PDF steht.\
Die Pflichtangaben stammen aus dem Gesetz des Landes, in dem die Firma sitzt.

### Schweiz ([Art. 26 MWSTG](https://www.fedlex.admin.ch/eli/cc/2009/615/de#art_26) Abs. 2)

| Fall | Grundlage | erwartet | berechnet |  |
| --- | --- | --- | --- | --- |
| Name der Firma | Bst. a | Muster Beratung AG | Muster Beratung AG | ✓ |
| Ort der Firma | Bst. a | 8000 Zürich | 8000 Zürich | ✓ |
| Nummer im MWST-Register, mit dem Zusatz MWST | Bst. a | CHE-123.456.789 MWST | CHE-123.456.789 MWST | ✓ |
| Name der Kundschaft | Bst. b | Schule Musterdorf | Schule Musterdorf | ✓ |
| Ort der Kundschaft | Bst. b | 8001 Zürich | 8001 Zürich | ✓ |
| Zeitraum der Leistung | Bst. c | 01.01.2027 – 31.01.2027 | 01.01.2027 – 31.01.2027 | ✓ |
| Art der Leistung | Bst. d | Beratung: Ada Muster, 01.01.2027 – 31.01.2027 | Beratung: Ada Muster, 01.01.2027 – 31.01.2027 | ✓ |
| Umfang | Bst. d | 18.75 | 18.75 | ✓ |
| Entgelt | Bst. e | 4'449.80 | 4'449.80 | ✓ |
| Steuersatz und Entgelt dazu | Bst. f | MWST 8.1% auf 4'449.80 | MWST 8.1% auf 4'449.80 | ✓ |
| Steuerbetrag | Bst. f | 360.43 | 360.43 | ✓ |

### Deutschland ([§ 14 Abs. 4 UStG](https://www.gesetze-im-internet.de/ustg_1980/__14.html))

| Fall | Grundlage | erwartet | berechnet |  |
| --- | --- | --- | --- | --- |
| Name der Firma | Nr. 1 | Muster Beratung GmbH | Muster Beratung GmbH | ✓ |
| Anschrift der Firma | Nr. 1 | Hauptstraße 1 | Hauptstraße 1 | ✓ |
| Name des Empfängers | Nr. 1 | Stadtwerke Musterstadt | Stadtwerke Musterstadt | ✓ |
| Anschrift des Empfängers | Nr. 1 | Am Wasserwerk 3 | Am Wasserwerk 3 | ✓ |
| USt-IdNr. | Nr. 2 | USt-IdNr. DE123456789 | USt-IdNr. DE123456789 | ✓ |
| Ausstellungsdatum | Nr. 3 | 31.01.2027 | 31.01.2027 | ✓ |
| Rechnungsnummer | Nr. 4 | Rechnung 1 | Rechnung 1 | ✓ |
| Umfang | Nr. 5 | 7,33 | 7,33 | ✓ |
| Art der Leistung | Nr. 5 | Fachbuch | Fachbuch | ✓ |
| Leistungszeitraum | Nr. 6 | 01.01.2027 – 31.01.2027 | 01.01.2027 – 31.01.2027 | ✓ |
| Entgelt zu 19 % | Nr. 7 und 8 | USt. 19% auf 879,60 | USt. 19% auf 879,60 | ✓ |
| Steuer zu 19 % | Nr. 8 | 167,12 | 167,12 | ✓ |
| Entgelt zu 7 % | Nr. 7 und 8 | USt. 7% auf 40,00 | USt. 7% auf 40,00 | ✓ |
| Steuer zu 7 % | Nr. 8 | 2,80 | 2,80 | ✓ |

| Fall | Grundlage | erwartet | berechnet |  |
| --- | --- | --- | --- | --- |
| Kunde in Österreich: seine USt-IdNr. | [§ 14a UStG](https://www.gesetze-im-internet.de/ustg_1980/__14a.html) Abs. 1 Satz 3 | ATU87654321 | ATU87654321 | ✓ |
| … und wer die Steuer schuldet | [§ 14a UStG](https://www.gesetze-im-internet.de/ustg_1980/__14a.html) Abs. 1 Satz 1 | Steuerschuldnerschaft des Leistungsempfängers (Reverse Charge). | Steuerschuldnerschaft des Leistungsempfängers (Reverse Charge). | ✓ |

| Fall | Grundlage | erwartet | berechnet |  |
| --- | --- | --- | --- | --- |
| Kleinunternehmen: Steuernummer | [§ 34a UStDV](https://www.gesetze-im-internet.de/ustdv_1980/__34a.html) Nr. 2 | Steuernummer 143/123/45678 | Steuernummer 143/123/45678 | ✓ |
| … und der Hinweis auf die Befreiung | [§ 34a UStDV](https://www.gesetze-im-internet.de/ustdv_1980/__34a.html) Nr. 5 | Kein Ausweis von Umsatzsteuer, da Kleinunternehmer gemäß § 19 UStG. | Kein Ausweis von Umsatzsteuer, da Kleinunternehmer gemäß § 19 UStG. | ✓ |

### Österreich ([§ 11 UStG 1994](https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10004873&Paragraf=11) Abs. 1 Z 3)

| Fall | Grundlage | erwartet | berechnet |  |
| --- | --- | --- | --- | --- |
| Name der Firma | lit. a | Donau Beratung GmbH | Donau Beratung GmbH | ✓ |
| Anschrift der Firma | lit. a | 1010 Wien | 1010 Wien | ✓ |
| Name des Empfängers | lit. b | Handel Graz GmbH | Handel Graz GmbH | ✓ |
| UID des Empfängers | lit. b, über 10’000 Euro Pflicht | ATU87654321 | ATU87654321 | ✓ |
| Umfang | lit. c | 40 | 40 | ✓ |
| Art der Leistung | lit. c | Fachbuch | Fachbuch | ✓ |
| Zeitraum | lit. d | 01.01.2027 – 31.01.2027 | 01.01.2027 – 31.01.2027 | ✓ |
| Entgelt und Satz 20 % | lit. e | USt. 20% auf 3.800,00 | USt. 20% auf 3.800,00 | ✓ |
| Entgelt und Satz 10 % | lit. e | USt. 10% auf 39,80 | USt. 10% auf 39,80 | ✓ |
| Steuer 20 % | lit. f | 760,00 | 760,00 | ✓ |
| Steuer 10 % | lit. f | 3,98 | 3,98 | ✓ |
| Ausstellungsdatum | lit. g | 31.01.2027 | 31.01.2027 | ✓ |
| Rechnungsnummer | lit. h | Rechnung 1 | Rechnung 1 | ✓ |
| UID der Firma | lit. i | UID-Nr. ATU12345678 | UID-Nr. ATU12345678 | ✓ |

| Fall | Grundlage | erwartet | berechnet |  |
| --- | --- | --- | --- | --- |
| Kleinunternehmen: der Hinweis auf die Befreiung | lit. e, [§ 6 Abs. 1 Z 27 UStG 1994](https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10004873&Paragraf=6) | Umsatzsteuerfrei aufgrund der Kleinunternehmerregelung (§ 6 Abs. 1 Z 27 UStG 1994). | Umsatzsteuerfrei aufgrund der Kleinunternehmerregelung (§ 6 Abs. 1 Z 27 UStG 1994). | ✓ |

| Fall | Grundlage | erwartet | berechnet |  |
| --- | --- | --- | --- | --- |
| Kunde in Deutschland: wer die Steuer schuldet | [§ 11 UStG 1994](https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10004873&Paragraf=11) Abs. 1a | Steuerschuldnerschaft des Leistungsempfängers (Reverse Charge). | Steuerschuldnerschaft des Leistungsempfängers (Reverse Charge). | ✓ |
| … und seine USt-IdNr. | [§ 11 UStG 1994](https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10004873&Paragraf=11) Abs. 1a | DE123456789 | DE123456789 | ✓ |

**Was das Modul vermisst und meldet**

| Fall | Grundlage | erwartet | berechnet |  |
| --- | --- | --- | --- | --- |
| Deutschland, weder USt-IdNr. noch Steuernummer | [§ 14 Abs. 4 UStG](https://www.gesetze-im-internet.de/ustg_1980/__14.html) | ja | ja | ✓ |
| Deutschland, nur Steuernummer | genügt | nein | nein | ✓ |
| Österreich, nur Steuernummer | [§ 11 UStG 1994](https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10004873&Paragraf=11) Abs. 1 Z 3 lit. i: die UID | ja | ja | ✓ |
| Österreich, Kleinunternehmen ohne UID | kein Vorsteuerabzug, also keine UID nötig | nein | nein | ✓ |
| Österreich, 10’000.00 Euro ohne UID des Kunden | erst über 10’000 Euro | nein | nein | ✓ |
| Österreich, 10’000.01 Euro ohne UID des Kunden | über 10’000 Euro | ja | ja | ✓ |

Das sind Warnungen: Ausgestellt wird die Rechnung trotzdem, denn eine Privatperson hat keine UID.

## 3. Beträge und Steuer

| Fall | Grundlage | erwartet | berechnet |  |
| --- | --- | --- | --- | --- |
| Schweiz: Normalsatz | [Art. 25 MWSTG](https://www.fedlex.admin.ch/eli/cc/2009/615/de#art_25) Abs. 1 | 8.1 | 8.1 | ✓ |
| Schweiz: reduzierter Satz | [Art. 25 MWSTG](https://www.fedlex.admin.ch/eli/cc/2009/615/de#art_25) Abs. 2 | 2.6 | 2.6 | ✓ |
| Schweiz: Sondersatz Beherbergung | [Art. 25 MWSTG](https://www.fedlex.admin.ch/eli/cc/2009/615/de#art_25) Abs. 4 | 3.8 | 3.8 | ✓ |
| Deutschland: Regelsatz | [§ 12 UStG](https://www.gesetze-im-internet.de/ustg_1980/__12.html) Abs. 1 | 19 | 19 | ✓ |
| Deutschland: ermässigter Satz | [§ 12 UStG](https://www.gesetze-im-internet.de/ustg_1980/__12.html) Abs. 2 | 7 | 7 | ✓ |
| Österreich: Normalsatz | [§ 10 UStG 1994](https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10004873&Paragraf=10) Abs. 1 | 20 | 20 | ✓ |
| Österreich: ermässigter Satz | [§ 10 UStG 1994](https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10004873&Paragraf=10) Abs. 2 | 10 | 10 | ✓ |
| Österreich: ermässigter Satz | [§ 10 UStG 1994](https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10004873&Paragraf=10) Abs. 3 | 13 | 13 | ✓ |
| Österreich: Lebensmittel der Anlage 3 | [§ 10 UStG 1994](https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10004873&Paragraf=10) Abs. 1a | 4.9 | 4.9 | ✓ |

Jede Zeile wird auf den Rappen oder Cent gerundet, dann die Steuer je Satz auf die Summe der Zeilen.\
Genau ein halber Rappen oder Cent wird aufgerundet.\
Stunden stehen mit zwei Stellen auf der Rechnung: 7 Stunden 20 Minuten sind 7.33.

**Schweiz: Rechnung 1**

| Fall | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Ada Muster | 11 h 15 + 7 h 30 = 18.75 h × 180 | 3’375.00 | 3’375.00 | ✓ |
| Luca Beispiel | 7 h 20 = 7.33 h × 140 (eigener Ansatz) | 1’026.20 | 1’026.20 | ✓ |
| Bahnbillett | weiterverrechnete Spese | 48.60 | 48.60 | ✓ |
| Zwischensumme | 3’375 + 1’026.20 + 48.60 | 4’449.80 | 4’449.80 | ✓ |
| MWST 8.1 % | 4’449.80 × 0.081 = 360.4338 | 360.43 | 360.43 | ✓ |
| Total | 4’449.80 + 360.43 | 4’810.23 | 4’810.23 | ✓ |

**Deutschland: Rechnung 1, zwei Sätze**

| Fall | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Beratung | 7,33 h × 120 | 879,60 | 879,60 | ✓ |
| USt. 19 % | 879,60 × 0,19 = 167,124 | 167,12 | 167,12 | ✓ |
| USt. 7 % | 40,00 × 0,07 | 2,80 | 2,80 | ✓ |
| Total | 919,60 + 167,12 + 2,80 | 1.089,52 | 1.089,52 | ✓ |

**Österreich: Rechnung 1, zwei Sätze**

| Fall | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Beratung | 40 h × 95 | 3.800,00 | 3.800,00 | ✓ |
| USt. 20 % | 3.800 × 0,20 | 760,00 | 760,00 | ✓ |
| USt. 10 % | 2 × 19,90 = 39,80; × 0,10 | 3,98 | 3,98 | ✓ |
| Total | 3.839,80 + 763,98 | 4.603,78 | 4.603,78 | ✓ |

**Genau ein halber Rappen oder Cent**

| Fall | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | ---: | ---: | --- |
| 0.35 h × 95.50 | 33.425, aufgerundet | 33.43 | 33.43 | ✓ |
| Abzug von 0.35 h × 95.50 | −33.425: der Abzug nimmt zurück, was verrechnet war | −33.43 | −33.43 | ✓ |
| 8.1 % auf 425.00 | 34.425 | 34.43 | 34.43 | ✓ |
| 19 % auf 42.50 | 8.075 | 8.08 | 8.08 | ✓ |
| 7 % auf 30.50 | 2.135 | 2.14 | 2.14 | ✓ |
| 10 % auf 21.35 | 2.135 | 2.14 | 2.14 | ✓ |

| Fall | Grundlage | erwartet | berechnet |  |
| --- | --- | --- | --- | --- |
| Alle Beträge von 0.01 bis 1’000.00 zu allen neun Sätzen (900’000 Rechnungen) | mit ganzen Zahlen nachgerechnet; Abweichungen: | 0 | 0 | ✓ |

## 4. Pauschale, Kostendach und Akonto

**Pauschale von 12’000 mit 30 % Akonto (Schweiz, Rechnungen 2 und 3)**

| Fall | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Akontorechnung, netto | 30 % von 12’000 | 3’600.00 | 3’600.00 | ✓ |
| MWST darauf | 3’600 × 0.081 | 291.60 | 291.60 | ✓ |
| Akontorechnung, Total | 3’600 + 291.60 | 3’891.60 | 3’891.60 | ✓ |
| Pauschale auf der Schlussrechnung | wie vereinbart; die 60 geleisteten Stunden ändern nichts | 12’000.00 | 12’000.00 | ✓ |
| Abzug der Akontorechnung | −3’600 | −3’600.00 | −3’600.00 | ✓ |
| MWST der Schlussrechnung | (12’000 − 3’600) × 0.081 | 680.40 | 680.40 | ✓ |
| Schlussrechnung, Total | 8’400 + 680.40 | 9’080.40 | 9’080.40 | ✓ |
| Beide zusammen | 12’000 × 1.081 | 12’972.00 | 12’972.00 | ✓ |

| Fall | Grundlage | erwartet | berechnet |  |
| --- | --- | --- | --- | --- |
| Zweite Akontorechnung über 80 % | 3’600 + 9’600 sind mehr als die Pauschale: abgelehnt | nein | nein | ✓ |
| Arbeit nach der verrechneten Pauschale | als Mehraufwand zum Ansatz | Konzept: Mehraufwand ausserhalb der Pauschale: Ada Muster, 01.01.2027 – 31.01.2027 | Konzept: Mehraufwand ausserhalb der Pauschale: Ada Muster, 01.01.2027 – 31.01.2027 | ✓ |

| Fall | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Mehraufwand | 1.5 h × 180 | 270.00 | 270.00 | ✓ |

**Kostenobergrenze von 5.000 Euro, davon 3.800 schon verrechnet (Deutschland, Rechnung 2)**

| Fall | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Stunden | 14 h × 110 | 1.540,00 | 1.540,00 | ✓ |
| Abzug | offen sind noch 1.200; 1.540 − 1.200 | −340,00 | −340,00 | ✓ |
| USt. 19 % | 1.200 × 0,19 | 228,00 | 228,00 | ✓ |
| Total | 1.200 + 228 | 1.428,00 | 1.428,00 | ✓ |

| Fall | Grundlage | erwartet | berechnet |  |
| --- | --- | --- | --- | --- |
| Warnung bei 3.999 von 5.000 Euro | 79,98 %, unter 80 % | nein | nein | ✓ |
| Warnung bei 4.000 von 5.000 Euro | genau 80 % | ja | ja | ✓ |
| Nochmals bei 4.500 Euro | schon gemeldet | nein | nein | ✓ |
| Bei 5.000 Euro | 100 % | ja | ja | ✓ |

## 5. Kundschaft im Ausland und Kleinunternehmen

Der Vorschlag gilt für Beratung und ähnliche Dienstleistungen an Unternehmen.\
Er lässt sich je Zeile ändern, etwa für Leistungen an einem Grundstück oder Eintritte, die dort besteuert werden, wo sie stattfinden.

| Fall | Grundlage | erwartet | berechnet |  |
| --- | --- | --- | --- | --- |
| Deutschland → Österreich, mit UID: Satz im Entwurf | [§ 14a UStG](https://www.gesetze-im-internet.de/ustg_1980/__14a.html) Abs. 1 | 0 | 0 | ✓ |
| … als | Reverse Charge | Empfänger schuldet die Steuer | Empfänger schuldet die Steuer | ✓ |
| Deutschland → Österreich, ohne UID: Satz im Entwurf | gilt als Privatperson | 19 | 19 | ✓ |
| Österreich → Deutschland, mit USt-IdNr. | [§ 11 UStG 1994](https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10004873&Paragraf=11) Abs. 1a | Empfänger schuldet die Steuer | Empfänger schuldet die Steuer | ✓ |
| Deutschland → Schweiz, Zeile ohne Steuer | ausserhalb der EU | hier nicht steuerbar | hier nicht steuerbar | ✓ |
| Schweiz → Deutschland, Zeile ohne Steuer | [Art. 8 MWSTG](https://www.fedlex.admin.ch/eli/cc/2009/615/de#art_8) Abs. 1: Ort des Empfängers | hier nicht steuerbar | hier nicht steuerbar | ✓ |
| Schweiz → Liechtenstein, Zeile ohne Steuer | gleiches MWST-Gebiet, also Inland | steuerfrei | steuerfrei | ✓ |
| Kleinunternehmen in Deutschland: weist Steuer aus | [§ 19 UStG](https://www.gesetze-im-internet.de/ustg_1980/__19.html) | nein | nein | ✓ |
| Kleinunternehmen in Österreich: weist Steuer aus | [§ 6 Abs. 1 Z 27 UStG 1994](https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10004873&Paragraf=6) | nein | nein | ✓ |
| Schweizer Firma ohne MWST-Nummer: weist Steuer aus | [Art. 27 MWSTG](https://www.fedlex.admin.ch/eli/cc/2009/615/de#art_27) | nein | nein | ✓ |

Bei Kundschaft ausserhalb der EU schlägt der Entwurf den Satz der Einstellungen vor; wer dort nicht steuerbar leistet, setzt ihn auf 0.

## 6. Zahlteil

| Fall | Grundlage | erwartet | berechnet |  |
| --- | --- | --- | --- | --- |
| Prüfziffer der QR-Referenz 21 00000 00003 13947 14300 0901? | [QR-Rechnung, Implementation Guidelines 2.3](https://www.six-group.com/dam/download/banking-services/standardization/qr-bill/ig-qr-bill-v2.3-de.pdf) | 210000000003139471430009017 | 210000000003139471430009017 | ✓ |
| Creditor Reference zu 539007547034 | [QR-Rechnung, Implementation Guidelines 2.3](https://www.six-group.com/dam/download/banking-services/standardization/qr-bill/ig-qr-bill-v2.3-de.pdf), ISO 11649 | RF18539007547034 | RF18539007547034 | ✓ |
| CH44 3199 9123 0008 8901 2 ist eine QR-IBAN | [QR-Rechnung, Implementation Guidelines 2.3](https://www.six-group.com/dam/download/banking-services/standardization/qr-bill/ig-qr-bill-v2.3-de.pdf): Institut 30000 bis 31999 | ja | ja | ✓ |
| Schweizer Konto, Franken |  | qr-bill | qr-bill | ✓ |
| Deutsches Konto, Euro |  | girocode | girocode | ✓ |
| Österreichisches Konto, Euro |  | girocode | girocode | ✓ |
| Referenz der Schweizer Rechnung 1 | QR-IBAN verlangt eine QR-Referenz | QRR | QRR | ✓ |
| Einwände gegen die QR-Rechnung 1 | keine |  |  | ✓ |
| Inhalt des Swiss QR Codes der Rechnung 1 | [QR-Rechnung, Implementation Guidelines 2.3](https://www.six-group.com/dam/download/banking-services/standardization/qr-bill/ig-qr-bill-v2.3-de.pdf), Kapitel 4 | SPC ⏎ 0200 ⏎ 1 ⏎ CH4431999123000889012 ⏎ S ⏎ Muster Beratung AG ⏎ Dorfstrasse ⏎ 1 ⏎ 8000 ⏎ Zürich ⏎ CH ⏎  ⏎  ⏎  ⏎  ⏎  ⏎  ⏎  ⏎ 4810.23 ⏎ CHF ⏎ S ⏎ Schule Musterdorf ⏎ Schulweg ⏎ 4 ⏎ 8001 ⏎ Zürich ⏎ CH ⏎ QRR ⏎ 000000000000000000000000011 ⏎ Rechnung 1 ⏎ EPD | SPC ⏎ 0200 ⏎ 1 ⏎ CH4431999123000889012 ⏎ S ⏎ Muster Beratung AG ⏎ Dorfstrasse ⏎ 1 ⏎ 8000 ⏎ Zürich ⏎ CH ⏎  ⏎  ⏎  ⏎  ⏎  ⏎  ⏎  ⏎ 4810.23 ⏎ CHF ⏎ S ⏎ Schule Musterdorf ⏎ Schulweg ⏎ 4 ⏎ 8001 ⏎ Zürich ⏎ CH ⏎ QRR ⏎ 000000000000000000000000011 ⏎ Rechnung 1 ⏎ EPD | ✓ |
| Inhalt des GiroCodes der deutschen Rechnung 1 | EPC069-12, Version 002 | BCD ⏎ 002 ⏎ 1 ⏎ SCT ⏎  ⏎ Muster Beratung GmbH ⏎ DE89370400440532013000 ⏎ EUR1089.52 ⏎  ⏎ RF741 | BCD ⏎ 002 ⏎ 1 ⏎ SCT ⏎  ⏎ Muster Beratung GmbH ⏎ DE89370400440532013000 ⏎ EUR1089.52 ⏎  ⏎ RF741 | ✓ |

## 7. E-Rechnung

Das Modul schreibt E-Rechnungen nach EN 16931: als ZUGFeRD (das PDF mit der XML-Datei darin) und als XRechnung (nur XML).\
Geprüft sind sie mit dem amtlichen Prüfprogramm der Koordinierungsstelle für IT-Standards ([KoSIT](https://github.com/itplr-kosit)): Validator 1.6.3 mit den Regeln zu XRechnung 3.0.2 vom 31.08.2026.

### Amtliche Beispielrechnungen nachgerechnet

Aus den Zeilen der Beispielrechnungen der KoSIT-Testsuite rechnet das Modul Summe, Steuer und Total; daneben steht, was die Beispielrechnung selbst nennt.\
Rechnungen mit Zu- oder Abschlägen auf die ganze Rechnung sind weggelassen, weil das Modul keine schreibt.

| Beispiel | Zeilen | laut Beispiel: Summe / Steuer / Total | berechnet |  |
| --- | ---: | --- | --- | --- |
| 01.01a | 2 | 314,86 / 22,04 / 336,90 | 314,86 / 22,04 / 336,90 | ✓ |
| 01.02a | 1 | 11,78 / 0,82 / 12,60 | 11,78 / 0,82 / 12,60 | ✓ |
| 01.03a | 2 | 170,28 / 11,92 / 182,20 | 170,28 / 11,92 / 182,20 | ✓ |
| 01.04a | 1 | 120,00 / 0,00 / 120,00 | 120,00 / 0,00 / 120,00 | ✓ |
| 01.05a | 4 | 8.870,00 / 1.685,30 / 10.555,30 | 8.870,00 / 1.685,30 / 10.555,30 | ✓ |
| 01.06a | 7 | 18.236,72 / 3.464,98 / 21.701,70 | 18.236,72 / 3.464,98 / 21.701,70 | ✓ |
| 01.07a | 1 | 38,00 / 7,22 / 45,22 | 38,00 / 7,22 / 45,22 | ✓ |
| 01.08a | 1 | 2.374,68 / 451,19 / 2.825,87 | 2.374,68 / 451,19 / 2.825,87 | ✓ |
| 01.09a | 1 | 6.048,00 / 1.149,12 / 7.197,12 | 6.048,00 / 1.149,12 / 7.197,12 | ✓ |
| 01.10a | 1 | 2.180,00 / 414,20 / 2.594,20 | 2.180,00 / 414,20 / 2.594,20 | ✓ |
| 01.11a | 3 | 234,77 / 44,61 / 279,38 | 234,77 / 44,61 / 279,38 | ✓ |
| 01.12a | 5 | 256,61 / 48,76 / 305,37 | 256,61 / 48,76 / 305,37 | ✓ |
| 01.13a | 11 | 5.330,00 / 1.012,70 / 6.342,70 | 5.330,00 / 1.012,70 / 6.342,70 | ✓ |
| 01.14a | 2 | 10.781,25 / 2.048,44 / 12.829,69 | 10.781,25 / 2.048,44 / 12.829,69 | ✓ |
| 01.15a | 4 | 8.980,00 / 1.706,20 / 10.686,20 | 8.980,00 / 1.706,20 / 10.686,20 | ✓ |
| 01.17a | 2 | 314,86 / 22,04 / 336,90 | 314,86 / 22,04 / 336,90 | ✓ |
| 01.18a | 4 | 8.870,00 / 1.685,30 / 10.555,30 | 8.870,00 / 1.685,30 / 10.555,30 | ✓ |
| 01.19a | 4 | 8.870,00 / 1.685,30 / 10.555,30 | 8.870,00 / 1.685,30 / 10.555,30 | ✓ |
| 01.20a | 2 | 300,00 / 57,00 / 357,00 | 300,00 / 57,00 / 357,00 | ✓ |
| 02.06a | 2 | 10,95 / 2,08 / 13,03 | 10,95 / 2,08 / 13,03 | ✓ |
| 03.01a | 14 | 687,28 / 117,58 / 804,86 | 687,28 / 117,58 / 804,86 | ✓ |
| 03.02a | 4 | 8.980,00 / 1.706,20 / 10.686,20 | 8.980,00 / 1.706,20 / 10.686,20 | ✓ |
| 03.03a | 4 | 8.980,00 / 1.706,20 / 10.686,20 | 8.980,00 / 1.706,20 / 10.686,20 | ✓ |
| 03.04a | 9 | 35.156,82 / 6.679,80 / 41.836,62 | 35.156,82 / 6.679,80 / 41.836,62 | ✓ |
| 03.05a | 3 | 44.682,01 / 8.489,58 / 53.171,59 | 44.682,01 / 8.489,58 / 53.171,59 | ✓ |
| 03.06a | 4 | 1.500,00 / 304,00 / 1.804,00 | 1.500,00 / 304,00 / 1.804,00 | ✓ |

| Fall | Grundlage | erwartet | berechnet |  |
| --- | --- | --- | --- | --- |
| Leitweg-ID 04011000-1234512345-06 | Beispiel der KoSIT: gültig | ja | ja | ✓ |
| Leitweg-ID 04011000-1234512345-07 | falsche Prüfziffer | nein | nein | ✓ |

### Die Rechnungen des Moduls im amtlichen Prüfprogramm

| Rechnung | Form | Modul | Prüfprogramm |  |
| --- | --- | --- | --- | --- |
| Deutschland: 19 und 7 %, an eine Behörde mit Leitweg-ID | ZUGFeRD | stellt sie aus | angenommen | ✓ |
| Deutschland: 19 und 7 %, an eine Behörde mit Leitweg-ID | XRechnung | stellt sie aus | angenommen | ✓ |
| Deutschland: Kostenobergrenze mit Abzug | ZUGFeRD | stellt sie aus | angenommen | ✓ |
| Deutschland: Kostenobergrenze mit Abzug | XRechnung | stellt sie aus | angenommen | ✓ |
| Deutschland → Österreich: Reverse Charge | ZUGFeRD | stellt sie aus | angenommen | ✓ |
| Deutschland → Österreich: Reverse Charge | XRechnung | stellt sie aus | angenommen | ✓ |
| Deutschland: Kleinunternehmen mit Steuernummer | ZUGFeRD | stellt sie aus | angenommen | ✓ |
| Deutschland: Kleinunternehmen mit Steuernummer | XRechnung | stellt sie aus | angenommen | ✓ |
| Deutschland: 19 %, nur Steuernummer | ZUGFeRD | stellt sie aus | angenommen | ✓ |
| Deutschland: 19 %, nur Steuernummer | XRechnung | stellt sie aus | angenommen | ✓ |
| Deutschland: Abschlagsrechnung | ZUGFeRD | stellt sie aus | angenommen | ✓ |
| Deutschland: Abschlagsrechnung | XRechnung | stellt sie aus | angenommen | ✓ |
| Deutschland: Schlussrechnung mit Abzug des Abschlags | ZUGFeRD | stellt sie aus | angenommen | ✓ |
| Deutschland: Schlussrechnung mit Abzug des Abschlags | XRechnung | stellt sie aus | angenommen | ✓ |
| Deutschland: mit einer steuerfreien Zeile | ZUGFeRD | stellt sie aus | angenommen | ✓ |
| Deutschland: mit einer steuerfreien Zeile | XRechnung | stellt sie aus | angenommen | ✓ |
| Deutschland → Schweiz: nicht steuerbar | ZUGFeRD | stellt sie aus | angenommen | ✓ |
| Deutschland → Schweiz: nicht steuerbar | XRechnung | stellt sie aus | angenommen | ✓ |
| Deutschland → Schweiz: nicht steuerbar und 7 % gemischt | ZUGFeRD | lehnt sie ab | abgelehnt (BR-O-11, BR-O-12, BR-S-02) | ✓ |
| Deutschland → Schweiz: nicht steuerbar und 7 % gemischt | XRechnung | lehnt sie ab | abgelehnt (BR-DE-16, BR-O-11, BR-O-12, BR-S-02) | ✓ |
| Österreich: 20 und 10 % | ZUGFeRD | stellt sie aus | angenommen | ✓ |
| Österreich: 20 und 10 % | XRechnung | stellt sie aus | angenommen | ✓ |
| Österreich: Kleinunternehmen | ZUGFeRD | stellt sie aus | angenommen | ✓ |
| Österreich: Kleinunternehmen | XRechnung | stellt sie aus | angenommen | ✓ |
| Österreich → Deutschland: Reverse Charge | ZUGFeRD | stellt sie aus | angenommen | ✓ |
| Österreich → Deutschland: Reverse Charge | XRechnung | stellt sie aus | angenommen | ✓ |
| Österreich: 13 und 4,9 % | ZUGFeRD | stellt sie aus | angenommen | ✓ |
| Österreich: 13 und 4,9 % | XRechnung | stellt sie aus | angenommen | ✓ |
| Schweiz: 8.1 % | ZUGFeRD | stellt sie aus | angenommen | ✓ |
| Schweiz: 8.1 % | XRechnung | stellt sie aus | angenommen | ✓ |
| Schweiz → Deutschland: nicht steuerbar | ZUGFeRD | stellt sie aus | angenommen | ✓ |
| Schweiz → Deutschland: nicht steuerbar | XRechnung | stellt sie aus | angenommen | ✓ |

Richtig ist, wenn beide gleich urteilen: Was das Modul ausstellt, nimmt das Prüfprogramm ohne Hinweis an, und was das Prüfprogramm ablehnt, lehnt schon das Modul ab.\
Nicht steuerbare und steuerpflichtige Zeilen verträgt die Norm nicht auf derselben Rechnung (Regeln BR-O-11 und BR-O-12); dafür braucht es zwei.

## 8. Zahlungen und Mahnungen

| Fall | Grundlage | erwartet | berechnet |  |
| --- | --- | --- | --- | --- |
| 4’810.23 mit der Referenz der Rechnung 1 | ganzer Betrag | Rechnung 1, zugeordnet, bezahlt | Rechnung 1, zugeordnet, bezahlt | ✓ |
| 2’000 mit der Referenz der Rechnung 2 | von 3’891.60 | Rechnung 2, zugeordnet, teilweise | Rechnung 2, zugeordnet, teilweise | ✓ |
| 1’891.60 mit derselben Referenz | 2’000 + 1’891.60 = 3’891.60 | Rechnung 2, zugeordnet, bezahlt | Rechnung 2, zugeordnet, bezahlt | ✓ |
| 9’000 mit dem Text «Rechnung 3 abz. Skonto» | keine Referenz: nur ein Vorschlag; 80.40 fehlen | Rechnung 3, vorgeschlagen, teilweise | Rechnung 3, vorgeschlagen, teilweise | ✓ |
| 77.70 mit dem Text «Danke» | passt zu nichts | nicht zugeordnet | nicht zugeordnet | ✓ |
| Dieselbe Datei nochmals | jede Buchung ist schon bekannt | 5 | 5 | ✓ |

| Fall | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Offen auf Rechnung 3 | 9’080.40 − 9’000 | 80.40 | 80.40 | ✓ |
| Zu zahlen mit der 2. Mahnung | 80.40 + Mahngebühr 20 | 100.40 | 100.40 | ✓ |

| Fall | Grundlage | erwartet | berechnet |  |
| --- | --- | --- | --- | --- |
| Rechnung vom 31.03.2027, 30 Tage | von Hand | 2027-04-30 | 2027-04-30 | ✓ |
| Überfällig am 30.04.2027 | letzter Tag der Frist | nein | nein | ✓ |
| Überfällig am 01.05.2027 | einen Tag danach | ja | ja | ✓ |
| Mahnstufen | höchstens drei | 1, 2, 3, null | 1, 2, 3, null | ✓ |

| Fall | Grundlage | erwartet | berechnet |  |
| --- | --- | --- | --- | --- |
| Titel der Mahnung | 2. Stufe | ja | ja | ✓ |
| Zu zahlender Betrag auf der Mahnung | 100.40 | ja | ja | ✓ |

Die Mahngebühren (0, 20 und 40 in der Grundeinstellung) sind ein Vorschlag des Moduls; geschuldet sind sie nur, wenn sie vereinbart sind.

## 9. Buchungen

| Fall | Grundlage | erwartet | berechnet |  |
| --- | --- | --- | --- | --- |
| Schweiz, Rechnung 1 | Debitoren 1100 an Dienstleistungsertrag 3400 | 1100 an 3400: 4810.23, davon Steuer 360.43 | 1100 an 3400: 4810.23, davon Steuer 360.43 | ✓ |
| Schweiz, Zahlung dazu | Bank 1020 an Debitoren 1100 | 1020 an 1100: 4810.23, davon Steuer 0.00 | 1020 an 1100: 4810.23, davon Steuer 0.00 | ✓ |
| Deutschland, Rechnung 1, Satz 7 % | SKR03: 1400 an 8400; 40 + 2,80 | 1400 an 8400: 42.80, davon Steuer 2.80 | 1400 an 8400: 42.80, davon Steuer 2.80 | ✓ |
| Deutschland, Rechnung 1, Satz 19 % | 879,60 + 167,12 | 1400 an 8400: 1046.72, davon Steuer 167.12 | 1400 an 8400: 1046.72, davon Steuer 167.12 | ✓ |
| Österreich, Rechnung 1, Satz 10 % | Einheitskontenrahmen: 2000 an 4000; 39,80 + 3,98 | 2000 an 4000: 43.78, davon Steuer 3.98 | 2000 an 4000: 43.78, davon Steuer 3.98 | ✓ |
| Österreich, Rechnung 1, Satz 20 % | 3.800 + 760 | 2000 an 4000: 4560.00, davon Steuer 760.00 | 2000 an 4000: 4560.00, davon Steuer 760.00 | ✓ |

| Fall | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Schweiz: alle Rechnungen im Soll der Debitoren | 4’810.23 + 3’891.60 + 9’080.40 | 17’782.23 | 17’782.23 | ✓ |

Das Ertragskonto ist für alle Sätze dasselbe; wer je Satz ein eigenes führt (in Deutschland etwa 8300 für 7 %), bucht um oder nutzt das Buchhaltungsmodul, das die Steuer je Satz übernimmt.

## 10. Die Musterrechnungen

- [Schweiz: Stunden und Spesen, mit Stundenrapport, Spesenaufstellung und QR-Rechnung](beispiele/CH-Rechnung-1.pdf)
- [Schweiz: Akontorechnung](beispiele/CH-Rechnung-2-Akonto.pdf)
- [Schweiz: Schlussrechnung mit Abzug](beispiele/CH-Rechnung-3-Schluss.pdf)
- [Deutschland: zwei Steuersätze, mit GiroCode](beispiele/DE-Rechnung-1.pdf)
- [Deutschland: Kostenobergrenze, als ZUGFeRD (XML im PDF)](beispiele/DE-Rechnung-2-ZUGFeRD.pdf)
- [Deutschland → Österreich](beispiele/DE-Rechnung-3-Reverse-Charge.pdf)
- [Deutschland: Kleinunternehmen](beispiele/DE-Rechnung-4-Kleinunternehmen.pdf)
- [Österreich: zwei Steuersätze, mit GiroCode](beispiele/AT-Rechnung-1.pdf)
- [Österreich: Kleinunternehmen](beispiele/AT-Rechnung-2-Kleinunternehmen.pdf)
- [Deutschland: Rechnung 1 als XRechnung](beispiele/DE-Rechnung-1-XRechnung.xml)
- [Schweiz: 2. Mahnung](beispiele/CH-Mahnung-2.pdf)
- [Schweiz: die Bankdatei zu Kapitel 8](beispiele/CH-Bankdatei-camt054.xml)
- [Schweiz: die Buchungen als CSV](beispiele/CH-Buchungen-2027.csv)

## 11. Automatische Tests

Das Modul hat eigene Tests, die bei jeder Änderung laufen; für diese Fassung liefen 73, davon 73 erfolgreich und 0 fehlgeschlagen.\
Die Namen sind englisch, wie der Code.

**address-form.test.ts**

- the triggers' messages follow the organization's form of address

**assistant.test.ts**

- revenue: net of issued and paid invoices, per customer biggest first, per month, a span
- to bill: hours summed, biggest first, drafts and unsent invoices
- due for a reminder: overdue, open, below level 3, the last term passed

**austria.test.ts**

- an Austrian invoice: the UID, USt. at each of its rates, the customer's UID where it is known
- a small business in Austria: no VAT, and why in the customer's language, with a UID too
- who charges VAT needs the UID, a tax number does not do; a small business needs none
- what an organization in Austria starts with; reverse charge to Germany
- Austrian words: Anzahlungsrechnung on the PDF and in the mail, Germany keeps its own
- Liechtenstein: Swiss words, francs and rates; its VAT number, digits alone, is named
- over 10,000 euro an Austrian invoice needs the customer's UID; not from a small business or another country
- a club's accounts are its own chart's: in Austria the Swiss club chart, in Germany the club's on SKR03's numbers

**billing.test.ts**

- IBAN: checksum, Swiss length, QR-IBAN by its bank number
- QR reference: modulo 10 recursive, 27 digits
- creditor reference (RF): ISO 11649
- the reference follows the IBAN: QRR with a QR-IBAN, SCOR with a plain one
- QR bill payload: 0200, structured addresses, 31 lines up to EPD
- totals: VAT per rate, rounded per rate; no VAT when not registered
- lines from a request: text required, numbers bounded
- candidate lines: one per project and person, the person's rate first; one per expense
- settings: validation and defaults
- booking export: one gross line per invoice and VAT rate, plus the untaxed rest
- booking export: issued with a VAT number, each line carries its output tax by kind; without, none
- booking export: a payment books bank against debtors, without VAT; no bank account, no payment lines
- the bank account: settings from before it get 1020, one cleared stays empty, a bad one is refused
- an expense from before the period is marked; lines left out stay open
- an invoice for a subproject carries its reference and contact, else its project's
- settings: the term is the core's now; an old stored one is dropped
- invoiceSummary: a customer's open, overdue and net revenue; drafts counted, cancelled left out
- pricingOf: the subproject’s own pricing wins over the project’s; by effort is none
- cleanPricing: an amount above zero for a fixed price or cap; text and included expenses for a fixed price only
- billingLines: a fixed price as one line carrying its hours; a cap deducts what passes it; the rest by effort
- billingLines: once the fixed price is billed, later work is extra effort at the rates; expenses included go on its line until then
- billingLines: a line left out stays open and the cap counts only what is billed
- pricingFigures: agreed amount against the effort and the hourly rate it comes to
- capWarning: told once at the threshold and once at 100 %, cleared when the effort falls below
- deposits: an amount or a share of the price; deducted within the scope, per VAT rate, taking back its VAT
- billingState: nothing, open, partly, billed, paid; work after a billed fixed price is left to bill
- half a cent goes up, whatever the binary number says; an issued invoice keeps its total

**changelog.test.mjs**

- every changelog file is in the master, as an NNN-name.sql with changesets by "billing"
- the changelog creates exactly the manifest permission ids and grants only those
- the module's objects are the plugin's own, its tables in its own schema, the module licensed

**einvoice.test.ts**

- units and VAT categories
- a Swiss seller: a customer abroad is not taxed here, in the EU or not; Liechtenstein is the same VAT territory
- an invoice as XRechnung: the Leitweg-ID as buyer reference, totals as billed
- a ZUGFeRD PDF: PDF/A-3 with its fonts, the XML attached and named

**germany.test.ts**

- a German invoice names the USt-IdNr. and USt.
- an issued invoice shows the total it was issued with
- a small business: the tax number and why there is no VAT, in the customer's language
- a Swiss invoice stays as it was
- German words only for a creditor in Germany or Austria
- the mail names the payment part the PDF has, amounts as the country writes them
- settings nobody saved yet are the country's
- a German company with its tax number alone charges VAT, on the PDF and in the e-invoice
- a small business may have a VAT number; settings from before the switch count as they did
- reverse charge: the customer's VAT number and who owes the VAT, in its language
- new lines start without VAT where the customer owes it, else with the settings' rate
- quantities, hours and rates have the decimal sign amounts have

**move.test.ts**

- a billed source follows its kind to the row that moved, else is none
- an issued invoice keeps its frozen customer, with the customer id that moved
- people's own rates on a project follow the people; someone who did not move is left out

**receipt-copies.test.ts**

- a copy of each receipt follows the invoice: a photo a page, a PDF receipt each of its pages
- a file that cannot be shown or is gone still gets its page, saying so; no receipts = the invoice as it was

**reconciliation-dunning.test.ts**

- parseCamtXml parses camt.054 batch credits and skips DBIT entries
- parseCamtXml parses camt.053 v04 statements and rejects invalid XML
- matchCamtEntries handles reference matches, partial payments, duplicates and invoice-number suggestions
- dunning settings, openBalance, reminder level progression, and reminderPdf QR output

**texts.test.mjs**

- every language has the same keys and {{placeholders}} as English, none empty
- no key overrides a core text
- every literal t() key in the plugin pages exists (plugin or core)
- the informal form of address: every formal German text has its informal one (or is kept formal on purpose)

**units.test.ts**

- a subproject with its own lead bills on its own; anything else with its project
- the keys the trigger's flows and the run share; what a project's own invoice leaves out

## 12. Grenzen

**Was die Firma selbst wissen und entscheiden muss**

- Welcher Steuersatz für eine Leistung gilt und ob sie steuerfrei ist; das Modul schlägt den Satz der Einstellungen vor.
- Den Hinweis auf eine andere Steuerbefreiung als die für Kleinunternehmen: Er gehört in die Bemerkung der Rechnung, auf dem PDF steht er sonst nicht.
- Ob die Grenzen für Kleinunternehmen eingehalten sind; das Modul zählt den Umsatz dafür nicht.
- Ob Mahngebühren und Fristen vereinbart sind; Verzugszinsen rechnet das Modul nicht.
- Ob der Kunde eine E-Rechnung braucht: In Deutschland dürfen Rechnungen zwischen Unternehmen für Umsätze ab 2027 nur noch bei höchstens 800’000 Euro Vorjahresumsatz auf Papier oder als gewöhnliches PDF ausgestellt werden, für Umsätze ab 2028 gar nicht mehr ([§ 27 Abs. 38 UStG](https://www.gesetze-im-internet.de/ustg_1980/__27.html); Ausnahmen für Kleinbeträge und Kleinunternehmen). Die Form wird je Kunde eingestellt; das Modul mahnt sie nicht an.

**Nicht vorhanden**

- Stornorechnung und Gutschrift: Eine Rechnung lässt sich stornieren, ein Dokument für die Kundschaft entsteht dabei nicht.
- Versand über Peppol oder die Portale der Behörden (ZRE, OZG-RE); in Österreich die e-Rechnung an den Bund (ebInterface oder Peppol).
- eBill (Schweiz), Lastschrift und Skonto.
- Zu- und Abschläge auf die ganze Rechnung; ein Rabatt ist eine eigene Zeile.
- Andere Währungen als Franken und Euro.

**In diesem Dokument nicht geprüft**

- Die Codes auf den Rechnungen wurden nicht mit einer Bank-App gescannt; verglichen ist ihr Inhalt.
- Dass das ZUGFeRD-PDF in allen Teilen dem Archivformat PDF/A-3 entspricht; geprüft ist seine XML-Datei.
- Keine Rechnung wurde einer Behörde, einem Finanzamt oder einer Bank übergeben.
- Liechtenstein: rechnet wie die Schweiz und ist durch die automatischen Tests abgedeckt.
- Das Speichern in der Datenbank: Die Beispiele laufen durch dieselben Rechenregeln wie die Anwendung, aber ohne Datenbank und Bildschirm.

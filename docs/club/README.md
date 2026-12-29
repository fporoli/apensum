# Wie Apensum einen Verein abrechnet: Beiträge, Zahlungen, Kasse und Gemeinnützigkeit, mit Beispielen und Belegen

> Noch nicht von einer Fachperson geprüft.

Dieses Dokument zeigt, wie das Vereinsmodul von Apensum rechnet, damit Kassierinnen, Revisoren und Vorstände es nachprüfen können.\
Es wird aus der Software erzeugt: Jede Angabe in der Spalte „berechnet“ kommt aus dem Modul, jede in der Spalte „erwartet“ ist von Hand eingetragen, mit der Grundlage daneben.\
Personen, Vereine und Beträge der Musterjahre sind erfunden.

## 1. Ergebnis

Alle 141 Vergleiche stimmen überein.\
Was das Modul nicht prüft oder nicht kann, steht in Kapitel 8.

| Gruppe | Vergleiche | stimmen | weichen ab |
| --- | ---: | ---: | ---: |
| Zahlungsstandards | 18 | 18 | – |
| Helferstunden | 8 | 8 | – |
| Rechnungslauf | 16 | 16 | – |
| Zahlungen | 7 | 7 | – |
| Mahnungen | 16 | 16 | – |
| Jahresrechnung | 8 | 8 | – |
| Spenden | 2 | 2 | – |
| Jugend+Sport | 18 | 18 | – |
| Deutschland: Rechnungen und Lastschrift | 18 | 18 | – |
| Deutschland: Gemeinnützigkeit | 25 | 25 | – |
| Mitgliederversammlung | 5 | 5 | – |

| Stand |  |
| --- | --- |
| Vereinsmodul | Version `6b1f745` vom 29.12.2026 |
| Kern der Software | Version `e6fd093` vom 29.12.2026 |
| Automatische Tests | 203 erfolgreich, 0 fehlgeschlagen |

**Inhalt:** 1 Ergebnis · 2 Amtliche Beispiele · 3 Musterjahr Schweiz · 4 Jugend+Sport · 5 Musterjahr Deutschland · 6 Mitgliederversammlung · 7 Automatische Tests · 8 Grenzen

## 2. Rechnungen: amtliche Beispiele

**Schweiz: QR-Rechnung**

| Fall | Grundlage | erwartet | berechnet |  |
| --- | --- | --- | --- | --- |
| Prüfziffer der QR-Referenz 21 00000 00003 13947 14300 0901? | [QR-Rechnung, Implementation Guidelines 2.3](https://www.six-group.com/dam/download/banking-services/standardization/qr-bill/ig-qr-bill-v2.3-de.pdf) | 210000000003139471430009017 | 210000000003139471430009017 | ✓ |
| Dieselbe Referenz mit falscher Prüfziffer (8 statt 7) gilt | Prüfziffer nach Modulo 10 | nein | nein | ✓ |
| Prüfziffern der Creditor Reference zu 539007547034 | [QR-Rechnung, Implementation Guidelines 2.3](https://www.six-group.com/dam/download/banking-services/standardization/qr-bill/ig-qr-bill-v2.3-de.pdf), ISO 11649 | RF18539007547034 | RF18539007547034 | ✓ |
| RF19539007547034 gilt | Prüfziffer nach Modulo 97 | nein | nein | ✓ |
| CH44 3199 9123 0008 8901 2 ist eine QR-IBAN | Instituts-Identifikation 31999, Bereich 30000–31999 | ja | ja | ✓ |
| CH58 0079 1123 0008 8901 2 ist eine QR-IBAN | Instituts-Identifikation 00791, gewöhnliche IBAN | nein | nein | ✓ |
| CH58 0079 1123 0008 8901 3 ist gültig | letzte Ziffer verändert | nein | nein | ✓ |
| Beispiel 2 des Anhangs A: Kopf und Konto | [QR-Rechnung, Implementation Guidelines 2.3](https://www.six-group.com/dam/download/banking-services/standardization/qr-bill/ig-qr-bill-v2.3-de.pdf) | SPC ⏎ 0200 ⏎ 1 ⏎ CH4431999123000889012 | SPC ⏎ 0200 ⏎ 1 ⏎ CH4431999123000889012 | ✓ |
| Beispiel 2: Zahlungsempfänger | [QR-Rechnung, Implementation Guidelines 2.3](https://www.six-group.com/dam/download/banking-services/standardization/qr-bill/ig-qr-bill-v2.3-de.pdf) | S ⏎ Max Muster & Söhne ⏎ Musterstrasse ⏎ 123 ⏎ 8000 ⏎ Seldwyla ⏎ CH | S ⏎ Max Muster & Söhne ⏎ Musterstrasse ⏎ 123 ⏎ 8000 ⏎ Seldwyla ⏎ CH | ✓ |
| Beispiel 2: Betrag und Währung | [QR-Rechnung, Implementation Guidelines 2.3](https://www.six-group.com/dam/download/banking-services/standardization/qr-bill/ig-qr-bill-v2.3-de.pdf) | 1949.75 ⏎ CHF | 1949.75 ⏎ CHF | ✓ |
| Beispiel 2: Zahlungspflichtiger | [QR-Rechnung, Implementation Guidelines 2.3](https://www.six-group.com/dam/download/banking-services/standardization/qr-bill/ig-qr-bill-v2.3-de.pdf) | S ⏎ Simon Muster ⏎ Musterstrasse ⏎ 1 ⏎ 8000 ⏎ Seldwyla ⏎ CH | S ⏎ Simon Muster ⏎ Musterstrasse ⏎ 1 ⏎ 8000 ⏎ Seldwyla ⏎ CH | ✓ |
| Beispiel 2: Referenz, Mitteilung, Schluss | [QR-Rechnung, Implementation Guidelines 2.3](https://www.six-group.com/dam/download/banking-services/standardization/qr-bill/ig-qr-bill-v2.3-de.pdf) | QRR ⏎ 210000000003139471430009017 ⏎ Auftrag vom 15.10.2020 ⏎ EPD | QRR ⏎ 210000000003139471430009017 ⏎ Auftrag vom 15.10.2020 ⏎ EPD | ✓ |

„⏎“ steht für den Zeilenwechsel im QR-Code.\
Die Rechnungsinformationen und den Parameter für eBill, die Beispiel 2 zusätzlich enthält, schreibt das Modul nicht; beide sind freiwillig.

**Euro-Länder: GiroCode**

| Fall | Grundlage | erwartet | berechnet |  |
| --- | --- | --- | --- | --- |
| Beispiel der Version 002: Kopf | [EPC069-12](https://europeanpaymentscouncil.eu/sites/default/files/kb/file/2022-09/EPC069-12%20v3.0%20Quick%20Response%20Code%20-%20Guidelines%20to%20Enable%20the%20Data%20Capture%20for%20the%20Initiation%20of%20an%20SCT_0.pdf) | BCD ⏎ 002 | BCD ⏎ 002 | ✓ |
| Zeichensatz | UTF-8 hat die Nummer 1 | 1 | 1 | ✓ |
| Art, BIC (freiwillig), Empfänger, IBAN, Betrag | [EPC069-12](https://europeanpaymentscouncil.eu/sites/default/files/kb/file/2022-09/EPC069-12%20v3.0%20Quick%20Response%20Code%20-%20Guidelines%20to%20Enable%20the%20Data%20Capture%20for%20the%20Initiation%20of%20an%20SCT_0.pdf) | SCT ⏎  ⏎ François D'Alsace S.A. ⏎ FR1420041010050500013M02606 ⏎ EUR12.3 | SCT ⏎  ⏎ François D'Alsace S.A. ⏎ FR1420041010050500013M02606 ⏎ EUR12.3 | ✓ |
| Zweck, Referenz, Text | [EPC069-12](https://europeanpaymentscouncil.eu/sites/default/files/kb/file/2022-09/EPC069-12%20v3.0%20Quick%20Response%20Code%20-%20Guidelines%20to%20Enable%20the%20Data%20Capture%20for%20the%20Initiation%20of%20an%20SCT_0.pdf) |  ⏎  ⏎ Client:Marie Louise La Lune |  ⏎  ⏎ Client:Marie Louise La Lune | ✓ |
| Gläubiger-Identifikationsnummer DE98ZZZ09999999999 gilt | Testnummer, [Bundesbank](https://www.bundesbank.de/de/aufgaben/unbarer-zahlungsverkehr/serviceangebot/sepa/glaeubiger-identifikationsnummer-626704) | ja | ja | ✓ |
| DE97ZZZ09999999999 gilt | Prüfziffer verändert | nein | nein | ✓ |

Das amtliche Beispiel nutzt den Zeichensatz ISO 8859-1 (Nummer 2) und schreibt den Betrag als EUR12.3; das Modul nutzt UTF-8 und schreibt EUR12.30.\
Beides ist erlaubt; für den Vergleich ist die Null am Ende weggelassen.

## 3. Musterjahr Schweiz: Turnverein Musterdorf

Ein erfundener Verein mit elf Mitgliedern im Jahr 2027.\
Beiträge: Aktiv 180, Jugend 90, Passiv 40, Familie 300 je Haushalt, Ehrenmitglied 0 Franken.\
Wer aktiv ist, schuldet 8 Helferstunden im Jahr, eine Familie zusammen 8; eine fehlende Stunde kostet 25 Franken.

### Helferstunden 2026

| Mitglied | Geleistet | Rechnung | fehlt (h), erwartet | berechnet | Ersatzabgabe, erwartet | berechnet |  |
| --- | --- | --- | ---: | ---: | ---: | ---: | --- |
| Marco Keller | 8 h geleistet | 8 − 8 | 0 | 0 | 0.00 | 0.00 | ✓ |
| Nina Keller | 5,5 h geleistet | 8 − 5,5 = 2,5 h × 25 | 2.5 | 2.5 | 62.50 | 62.50 | ✓ |
| Familie Rossi | Anna 3 h, Paolo 4 h | 8 − (3 + 4) = 1 h × 25 | 1 | 1 | 25.00 | 25.00 | ✓ |
| Sven Frei | 0 h geleistet | vom Vorstand auf 4 h gesenkt, nichts geleistet: 4 h × 25 | 4 | 4 | 100.00 | 100.00 | ✓ |
| Peter Brunner | 2 h geleistet | schuldet nichts, half 2 h | 0 | 0 | 0.00 | 0.00 | ✓ |

| Fall | Grundlage | erwartet | berechnet |  |
| --- | --- | --- | --- | --- |
| Zahl der Konten | Marco, Nina, Sven, Familie Rossi und Peter, der freiwillig half | 5 | 5 | ✓ |
| Schicht 08:00 bis 13:30 | 5 h 30 min | 5.5 | 5.5 | ✓ |
| Schicht 20:00 bis 01:15 | über Mitternacht: 4 h + 1 h 15 min | 5.25 | 5.25 | ✓ |

### Rechnungslauf

| Fall | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Familie Keller | 180 + 180 + 90 + 90 + 62.50 Ersatzabgabe | 602.50 | 602.50 | ✓ |
| Familie Rossi | 300 einmal für drei Mitglieder + 25 | 325.00 | 325.00 | ✓ |
| Peter Brunner | 40 | 40.00 | 40.00 | ✓ |
| Sven Frei | 180 + 100 | 280.00 | 280.00 | ✓ |
| Alle Rechnungen | 602.50 + 325 + 40 + 280 | 1’247.50 | 1’247.50 | ✓ |

| Fall | Grundlage | erwartet | berechnet |  |
| --- | --- | --- | --- | --- |
| Zahl der Rechnungen | je Haushalt oder Einzelperson eine | 4 | 4 | ✓ |
| Beitragsfrei | Rosa Huber | 1 | 1 | ✓ |
| Bereits verrechnet | Eva Lang, von Hand eingetragen | 1 | 1 | ✓ |
| Zweiter Lauf im selben Jahr | alle sind verrechnet | 0 | 0 | ✓ |
| Kategorie ohne Beitrag | das Mitglied wird nicht verrechnet, sondern gemeldet | gast | gast | ✓ |

| Fall | Grundlage | erwartet | berechnet |  |
| --- | --- | --- | --- | --- |
| Fällig | 15.01.2027 + 30 Tage | 2027-02-14 | 2027-02-14 | ✓ |
| Referenz der Rechnung 1 | Jahr 2027 und Nummer 1, Prüfziffer nach Modulo 10 | 000000000000000020270000015 | 000000000000000020270000015 | ✓ |
| Referenz der Rechnung 2 | Jahr 2027 und Nummer 2, Prüfziffer nach Modulo 10 | 000000000000000020270000020 | 000000000000000020270000020 | ✓ |
| Referenz der Rechnung 3 | Jahr 2027 und Nummer 3, Prüfziffer nach Modulo 10 | 000000000000000020270000031 | 000000000000000020270000031 | ✓ |
| Referenz der Rechnung 4 | Jahr 2027 und Nummer 4, Prüfziffer nach Modulo 10 | 000000000000000020270000046 | 000000000000000020270000046 | ✓ |
| Alle vier ergeben eine gültige QR-Rechnung | [QR-Rechnung, Implementation Guidelines 2.3](https://www.six-group.com/dam/download/banking-services/standardization/qr-bill/ig-qr-bill-v2.3-de.pdf) | ja | ja | ✓ |

Beleg: [die vier Rechnungen](beispiele/CH-Rechnungen-2027.pdf)

### Zahlungen aus der Bankdatei

| Fall | Grundlage | erwartet | berechnet |  |
| --- | --- | --- | --- | --- |
| 602.50 mit Referenz der Rechnung 1 | Referenz stimmt: zugeordnet | Rechnung 1 | Rechnung 1 | ✓ |
| 40.00 ohne Referenz, „Brunner Peter“ | Betrag und Name passen nur zu Rechnung 3; eine Person bestätigt | Vorschlag: Rechnung 3 | Vorschlag: Rechnung 3 | ✓ |
| 200.00 mit Referenz der Rechnung 2 | Teilzahlung, zugeordnet | Rechnung 2 | Rechnung 2 | ✓ |
| 55.00 von einer fremden Firma | nichts passt | ohne Vorschlag | ohne Vorschlag | ✓ |
| Dieselbe Datei noch einmal | nichts zählt doppelt | 4 | 4 | ✓ |
| Rechnung 1 nach 602.50 | ganz bezahlt | paid | paid | ✓ |
| Rechnung 2 nach 200.00 | 125.00 fehlen | open | open | ✓ |

Beleg: [die Bankdatei](beispiele/CH-Bankdatei-camt054.xml)

### Mahnungen

Eingestellt sind zwei Stufen: 10 Tage nach der Fälligkeit eine Zahlungserinnerung ohne Gebühr, dann eine letzte Mahnung mit 10 Franken; die Frist beträgt je 14 Tage.\
Ob ein Verein eine Gebühr verlangen darf, sagen seine Statuten; das Modul prüft es nicht.

| Fall | Grundlage | erwartet | berechnet |  |
| --- | --- | --- | --- | --- |
| Mahnlauf am 24.02.2027 | fällig 14.02. + 10 Tage = 24.02.: erst danach | 0 | 0 | ✓ |
| Mahnlauf am 25.02.2027 | Rechnungen 2 und 4 | 2 | 2 | ✓ |
| Neue Frist | 25.02. + 14 Tage | 2027-03-11 | 2027-03-11 | ✓ |
| Letzte Mahnung am 21.03.2027 | 11.03. + 10 Tage = 21.03.: erst danach | nein | nein | ✓ |
| Letzte Mahnung am 22.03.2027 | Stufe 2 | 2 | 2 | ✓ |
| Ihre Frist | 22.03. + 14 Tage | 2027-04-05 | 2027-04-05 | ✓ |
| Nach der letzten Mahnung | keine weitere; der Vorstand entscheidet | 1 | 1 | ✓ |
| „Nicht mahnen“ angekreuzt | keine Mahnung | 0 | 0 | ✓ |

| Fall | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Rechnung 2, Zahlungserinnerung | 325 − 200 | 125.00 | 125.00 | ✓ |
| Rechnung 4, Zahlungserinnerung | 280, keine Gebühr | 280.00 | 280.00 | ✓ |
| Rechnung 4, letzte Mahnung | 280 + 10 | 290.00 | 290.00 | ✓ |
| Rechnung 4 offen nach Zahlung von 280 | 290 − 280: die Gebühr bleibt offen, bis sie bezahlt oder erlassen ist | 10.00 | 10.00 | ✓ |

Beleg: [die letzte Mahnung an Sven Frei](beispiele/CH-Letzte-Mahnung.pdf)

Familie Rossi zahlt am 05.03. die restlichen 125 Franken, Sven Frei am 01.04. die verlangten 290.

| Fall | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Verrechnet | Summe des Rechnungslaufs | 1’247.50 | 1’247.50 | ✓ |
| Gebühren | eine letzte Mahnung | 10.00 | 10.00 | ✓ |
| Bezahlt | 1’247.50 + 10 | 1’257.50 | 1’257.50 | ✓ |
| Offen | alles bezahlt | 0.00 | 0.00 | ✓ |

### Kassabuch und Jahresrechnung

| Fall | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Einnahmen | 1’247.50 + 10 + 350 + 900 + 3’200 | 5’707.50 | 5’707.50 | ✓ |
| Ausgaben | 1’200 + 480.35 + 600 + 1’150 | 3’430.35 | 3’430.35 | ✓ |
| Gewinn | 5’707.50 − 3’430.35 | 2’277.15 | 2’277.15 | ✓ |
| Budgetiertes Ergebnis | 5’400 − 3’500 | 1’900.00 | 1’900.00 | ✓ |
| Bank am 31.12. | 5’000 + 1’257.50 + 350 + 900 + 2’000 − 2’280.35 | 7’227.15 | 7’227.15 | ✓ |
| Kasse am 31.12. | 300 + 3’200 − 1’150 − 2’000 | 350.00 | 350.00 | ✓ |
| Zuwachs des Vermögens | 7’577.15 − 5’300 = Gewinn | 2’277.15 | 2’277.15 | ✓ |

| Fall | Grundlage | erwartet | berechnet |  |
| --- | --- | --- | --- | --- |
| Bestände und Ergebnis stimmen überein | die Einzahlung ist weder Einnahme noch Ausgabe | ja | ja | ✓ |

Belege: [die Jahresrechnung](beispiele/CH-Jahresrechnung-2027.pdf), [das Journal als CSV](beispiele/CH-Journal-2027.csv)

### Spenden

| Fall | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Anna Rossi, eine Bestätigung für das Jahr | 150 + 100 | 250.00 | 250.00 | ✓ |
| Ohne Namen eingegangen | Kollekte: keine Bestätigung | 100.00 | 100.00 | ✓ |

Beleg: [die Spendenbestätigung](beispiele/CH-Spendenbestaetigung.pdf)

Ob die Spende abziehbar ist, hängt davon ab, ob der Kanton den Verein als gemeinnützig befreit hat; das Modul prüft das nicht.

## 4. Jugend+Sport (Schweiz)

Die Regeln stehen im [J+S-Leitfaden](https://www.jugendundsport.ch/de/leitfaden-sportarten).\
Das Modul zeigt, was zählen dürfte, bevor die Anwesenheit abgeschlossen wird; massgebend ist die Abrechnung in der Nationalen Datenbank Sport (NDS).

| Fall | Grundlage | erwartet | berechnet |  |
| --- | --- | --- | --- | --- |
| 3 Teilnehmende | mindestens 3 | ja | ja | ✓ |
| 2 Teilnehmende | mindestens 3 | nein | nein | ✓ |
| Ohne Leiterin | eine Leiterperson muss da sein | nein | nein | ✓ |
| Dritte Person wird im Jahr 5 | 5 bis 20 Jahre | ja | ja | ✓ |
| Dritte Person wird 4 | 5 bis 20 Jahre | nein | nein | ✓ |
| Dritte Person wird 20 | 5 bis 20 Jahre | ja | ja | ✓ |
| Dritte Person wird 21 | 5 bis 20 Jahre | nein | nein | ✓ |
| Training von 60 Minuten | 60 bis 90 Minuten | ja | ja | ✓ |
| Training von 45 Minuten | 60 bis 90 Minuten | nein | nein | ✓ |
| Trainingstag von 4 Stunden | 4 oder 5 Stunden | ja | ja | ✓ |
| Trainingstag von 3 Stunden | 4 oder 5 Stunden | nein | nein | ✓ |

| Fall | Grundlage | erwartet | berechnet |  |
| --- | --- | --- | --- | --- |
| 15 Wochen, jede Woche ein Training | 15 Kalenderwochen, 15 Trainings | ja | ja | ✓ |
| 14 Wochen, jede Woche ein Training | zu kurz | nein | nein | ✓ |
| 12 Wochen, 24 Trainings | genug Trainings, aber keine 15 Kalenderwochen | nein | nein | ✓ |
| 29 Wochen, alle zwei Wochen ein Training | 15 Trainings, aber nicht innerhalb von sechs Monaten | nein | nein | ✓ |
| Ein Schuljahr, davon 15 Trainings in 15 Wochen | innerhalb von sechs Monaten genug | ja | ja | ✓ |

| Fall | Grundlage | erwartet | berechnet |  |
| --- | --- | --- | --- | --- |
| Teilnehmerstunden des Kurses | 15 Trainings × 3 Kinder × 1,5 h | 67.5 | 67.5 | ✓ |
| Zeilen der Datei für die NDS | Kopfzeile + 15 × (1 Leiterin + 3 Kinder) | 61 | 61 | ✓ |

Beleg: [die Anwesenheiten für die NDS](beispiele/CH-JS-Anwesenheit.csv)

## 5. Musterjahr Deutschland: Sportverein Musterstadt e. V.

Ein erfundener gemeinnütziger Verein im Jahr 2027; Beträge in Euro.\
Beiträge: Erwachsene 96, Jugend 48, Familie 150 je Haushalt.\
Ines Roth und Karl Vogt haben ein SEPA-Lastschriftmandat erteilt; bei Ines Roth wurde schon im Vorjahr eingezogen.

| Fall | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Summe der vier Rechnungen | 150 + 96 + 96 + 48 | 390.00 | 390.00 | ✓ |

| Fall | Grundlage | erwartet | berechnet |  |
| --- | --- | --- | --- | --- |
| Referenz der Rechnung 1 | Jahr 2027 und Nummer 1, Prüfziffern nach ISO 11649 | RF892027000001 | RF892027000001 | ✓ |
| Referenz der Rechnung 2 | Jahr 2027 und Nummer 2, Prüfziffern nach ISO 11649 | RF622027000002 | RF622027000002 | ✓ |
| Referenz der Rechnung 3 | Jahr 2027 und Nummer 3, Prüfziffern nach ISO 11649 | RF352027000003 | RF352027000003 | ✓ |
| Referenz der Rechnung 4 | Jahr 2027 und Nummer 4, Prüfziffern nach ISO 11649 | RF082027000004 | RF082027000004 | ✓ |
| Fällig | 10.01.2027 + 30 Tage | 2027-02-09 | 2027-02-09 | ✓ |
| Einzug am | nie vor der Fälligkeit; der 09.02.2027 ist ein Dienstag | 2027-02-09 | 2027-02-09 | ✓ |
| Früheste Ausführung für eine Datei vom 25.03.2027 | Karfreitag, Wochenende und Ostermontag sind keine Bankarbeitstage; einer liegt dazwischen (30.03.) | 2027-03-31 | 2027-03-31 | ✓ |
| Rechnungen in der Datei | nur die mit Mandat | 2 | 2 | ✓ |
| Fehler in der Datei | keine | 0 | 0 | ✓ |
| Summe der Datei | 96 + 96 | 192.00 | 192.00 | ✓ |
| Zahl der Lastschriften |  | 2 | 2 | ✓ |
| Erste Lastschrift von Karl Vogt | neues Mandat: FRST | FRST | FRST | ✓ |
| Ines Roth | Folgelastschrift: RCUR | ja | ja | ✓ |

Belege: [die vier Rechnungen](beispiele/DE-Rechnungen-2027.pdf) (mit GiroCode, bei einem Mandat mit der Ankündigung des Einzugs), [die Lastschriftdatei](beispiele/DE-Lastschrift-pain008.xml)

Die Bank gibt die Lastschrift von Ines Roth mangels Deckung zurück (AM04) und belastet 3 Euro Gebühr:

| Fall | Grundlage | erwartet | berechnet |  |
| --- | --- | --- | --- | --- |
| Rücklastschrift gehört zu | Referenz im End-to-End-Feld | b2 | b2 | ✓ |
| Grund | AM04 = keine Deckung | AM04 | AM04 | ✓ |
| Rechnung 2 ist wieder | 96 − 99 | open | open | ✓ |

| Fall | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Rechnung 2 offen | 96 + 3 Gebühr der Bank | 99.00 | 99.00 | ✓ |

### Gemeinnützigkeit: die vier Bereiche

| Konto | Bezeichnung | Einnahme | Ausgabe |
| --- | --- | ---: | ---: |
| 2100 | Mitgliedsbeiträge | 18’400.00 |  |
| 2200 | Spenden | 3’200.00 |  |
| 2300 | Zuschüsse | 2’500.00 |  |
| 2500 | Verbandsbeiträge |  | 1’900.00 |
| 2510 | Übungsleiter (§ 3 Nr. 26 EStG) |  | 6’600.00 |
| 2530 | Miete und Hallen |  | 4’800.00 |
| 3100 | Zinserträge | 120.00 |  |
| 4100 | Startgelder und Kursgebühren | 2’750.00 |  |
| 4500 | Wettkämpfe und Reisen |  | 3’100.00 |
| 5100 | Erlöse Speisen | 5’400.00 |  |
| 5110 | Erlöse Getränke | 7’250.00 |  |
| 5200 | Sponsoring und Werbung | 4’000.00 |  |
| 5500 | Wareneinkauf Feste |  | 6’900.00 |

| Fall | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Ideeller Bereich | (18’400 + 3’200 + 2’500) − (1’900 + 6’600 + 4’800) | 10’800.00 | 10’800.00 | ✓ |
| Vermögensverwaltung | 120 | 120.00 | 120.00 | ✓ |
| Zweckbetrieb | 2’750 − 3’100 | −350.00 | −350.00 | ✓ |
| Wirtschaftlicher Geschäftsbetrieb, Einnahmen | 5’400 + 7’250 + 4’000 | 16’650.00 | 16’650.00 | ✓ |
| Wirtschaftlicher Geschäftsbetrieb, Ergebnis | 16’650 − 6’900 | 9’750.00 | 9’750.00 | ✓ |
| Alle Einnahmen | 24’100 + 120 + 2’750 + 16’650 | 43’620.00 | 43’620.00 | ✓ |
| Freigrenze des wirtschaftlichen Geschäftsbetriebs | [§ 64 AO](https://www.gesetze-im-internet.de/ao_1977/__64.html) Abs. 3 | 50’000.00 | 50’000.00 | ✓ |
| Bis zu diesen Einnahmen keine Pflicht zur zeitnahen Verwendung | [§ 55 AO](https://www.gesetze-im-internet.de/ao_1977/__55.html) Abs. 1 Nr. 5 | 100’000.00 | 100’000.00 | ✓ |
| Übungsleiterpauschale | [§ 3 EStG](https://www.gesetze-im-internet.de/estg/__3.html) Nr. 26 | 3’300.00 | 3’300.00 | ✓ |
| Ehrenamtspauschale | [§ 3 EStG](https://www.gesetze-im-internet.de/estg/__3.html) Nr. 26a | 960.00 | 960.00 | ✓ |

| Fall | Grundlage | erwartet | berechnet |  |
| --- | --- | --- | --- | --- |
| Hinweis im Musterjahr | 16’650 liegen unter 50’000 | nein | nein | ✓ |
| Hinweis bei genau 50’000.00 | erst wenn die Grenze überschritten ist | nein | nein | ✓ |
| Hinweis bei 50’000.01 | überschritten | ja | ja | ✓ |
| Übungsleiterin mit 1’800 + 1’500 | genau 3’300 | nein | nein | ✓ |
| Übungsleiterin mit 1’800 + 1’550 | 3’350 > 3’300 | ja | ja | ✓ |
| Platzwart mit 960 | genau 960 | nein | nein | ✓ |
| Platzwart mit 961 | 961 > 960 | ja | ja | ✓ |

### Zuwendungsbestätigungen

| Fall | Grundlage | erwartet | berechnet |  |
| --- | --- | --- | --- | --- |
| Freistellungsbescheid vom 12.06.2025, Bestätigung am 12.06.2030 | [§ 63 AO](https://www.gesetze-im-internet.de/ao_1977/__63.html) Abs. 5: nicht länger als fünf Jahre | ja | ja | ✓ |
| … am 13.06.2030 | taggenau: zu alt | nein | nein | ✓ |
| Feststellung nach § 60a AO vom 12.06.2025, Bestätigung am 12.06.2028 | nicht länger als drei Jahre | ja | ja | ✓ |
| … am 13.06.2028 | zu alt | nein | nein | ✓ |
| 1’234,50 Euro in Worten | von Hand | eintausendzweihundertvierunddreißig Euro fünfzig Cent | eintausendzweihundertvierunddreißig Euro fünfzig Cent | ✓ |
| 200 Euro in Worten | von Hand | zweihundert Euro | zweihundert Euro | ✓ |

| Fall | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Karl Vogt, Sammelbestätigung | 1’000 + 234.50; der Beitrag an einen Sportverein ist nicht abziehbar ([§ 10b EStG](https://www.gesetze-im-internet.de/estg/__10b.html) Abs. 1 Satz 8) | 1’234.50 | 1’234.50 | ✓ |
| Dasselbe bei einem Verein mit abziehbaren Beiträgen | 1’234.50 + 96 | 1’330.50 | 1’330.50 | ✓ |

Beleg: [die Bestätigungen](beispiele/DE-Zuwendungsbestaetigungen-2027.pdf), eine einzelne und eine Sammelbestätigung mit Anlage

## 6. Mitgliederversammlung

| Fall | Grundlage | erwartet | berechnet |  |
| --- | --- | --- | --- | --- |
| 14 Ja, 10 Nein, 7 Enthaltungen | mehr Ja als Nein; Mehrheit der abgegebenen Stimmen ([§ 32 BGB](https://www.gesetze-im-internet.de/bgb/__32.html)) | angenommen | angenommen | ✓ |
| 12 Ja, 12 Nein | keine Mehrheit | abgelehnt | abgelehnt | ✓ |
| Absolutes Mehr bei 31 Stimmen | mehr als die Hälfte | 16 | 16 | ✓ |
| Absolutes Mehr bei 30 Stimmen | mehr als die Hälfte | 16 | 16 | ✓ |
| Jubiläen 2027 | Eintritt 2017 (10 Jahre) und 2002 (25), nicht 2016 (11) | 25, 10 | 25, 10 | ✓ |

Enthaltungen zählen im Modul nicht mit.\
In der Schweiz spricht Art. 67 Abs. 2 ZGB von der Mehrheit der Stimmen der anwesenden Mitglieder; viele Statuten regeln es anders.\
Verlangen die Statuten das absolute Mehr der Anwesenden oder eine Zweidrittelmehrheit, entscheidet die Versammlung danach und nicht nach der Anzeige; das absolute Mehr zeigt das Modul an.\
Im ersten Beispiel fehlten dafür zwei Stimmen (14 von nötigen 16).

## 7. Automatische Tests

Das Modul hat eigene Tests, die bei jeder Änderung laufen; für diese Fassung liefen 203, davon 203 erfolgreich und 0 fehlgeschlagen.\
Die Namen sind englisch, wie der Code.

**applications.test.ts**

- an application: cleaned, with what the form needs
- others of the household: empty rows left out, each with name and birth date, at most 8
- accepting: the persons at the applicant’s address; with others a household named in their language
- possible duplicates: same name (case, accents) and birth date, the others too
- the public hash

**assembly.test.ts**

- cleanAssembly: title, day, time and deadlines up to the day
- cleanItem: votes only on a vote, the elected only in an election with its function
- majority and outcome
- electionChanges: those re-elected stay, the others end, the new start
- jubilees: round years from 10 on, every 5, in the assembly’s year, the longest first
- deadlines: answering until the answer day (else the day itself), motions only with a deadline
- invitationText: date, agenda, deadlines and the personal link; informal German says du
- personalize: the personal link, or the board when there is none (a letter)
- countsOf: voters, answers, presence and the majority of those present
- minutesPdf renders a PDF in every language

**assistant.test.ts**

- members: today's members with their category and current functions, the count per category
- members: filters by name or household, category and function; former members on request with when they left
- members: birthdays within some days, soonest first
- days to a birthday: today, later this year, next year, 29 February
- bills: open by default, overdue apart, what is owed with reminder fees, the last reminder, the totals
- helper events: coming ones by default, open places, the absent apart
- helper hours: those still missing hours by default, adjustments with their note

**bill-import.test.ts**

- ClubDesk's headers all find their field, the invoice's status before the member's
- the open invoices become rows, the others are counted
- rows that cannot be read are problems, by their file line
- status, amount and reminder cells
- the line names the subject, and what was paid of a part paid
- a person is found by e-mail, else by name (and birth date), never when several fit
- the server checks a sent row again

**cashbook.test.ts**

- amounts as typed: Swiss apostrophes, a comma, rounded to 5 centimes; zero, negative and huge refused
- an entry is cleaned or refused with the code the page shows
- a transfer needs two different accounts and takes no item
- what an entry does to an account
- the year report: items against budget, result, balances from the opening and earlier years, transfers neutral
- an account opened after the year is not in its report
- the journal as CSV: BOM, semicolons, quotes, transfers in their own column
- the year report as a PDF: a long text in the journal takes the lines it needs

**changelog.test.mjs**

- every changelog file is in the master, as an NNN-name.sql with changesets by "club"
- the changelog creates exactly the manifest permission ids and grants only those
- the module's objects are the plugin's own, and the table lives in the plugin's schema

**debits.test.ts**

- debits: only with a creditor identifier, a SEPA account and bills in euro
- mandates: the board's form and the online one checked; references numbered per year
- collection: open bills in euro with an active mandate, due by the day, not in a file nor returned
- returns: a debit with a collected bill's reference takes its payment back, the bank's charges owed on top
- a bill collected by direct debit: its texts announce the collection instead of a payment slip

**donations.test.ts**

- cleanDonor: a person wins, else a name with its address lines, else nobody
- groupDonations: one donor per person or per name and address, anonymous apart, totals in centimes
- the receipts: a PDF with a page per donor; file names without accents

**download.test.ts**

- a download takes the name the API gives it

**fees.test.ts**

- settings: IBAN checked, defaults, what a QR bill still needs
- cleanFee: Swiss number formats, no negatives
- planRun: one bill per household, one per member without; per-household fee once; 0 and missing fees left out
- a later run bills only who is not billed yet
- references from year and number; due date; totals
- reminder settings: defaults, limits, fees as typed
- the bill: a QR bill when settings and reference fit, none otherwise; texts filled
- bills and reminders say du to one member, ihr to several (German only)
- a bill paid to an account outside Switzerland: the transfer texts instead of the QR bill, money as in Germany

**groups.test.ts**

- a person counts in each group above theirs
- the tree lists each group after its parent, siblings by name
- a loop in stored data neither hangs nor hides a group
- a parent must be another group of the club, not below the group, and the tree at most four deep
- a group with every group under it

**helpers.test.ts**

- hours and shifts as typed
- who owes together: a person alone, a household once (its most), its other members count for it
- the account: required (or adjusted), done, planned, missing and its charge; helpers without duty listed
- a replacement fee goes on its household’s bill, or the bill its person is on; else it waits
- the charge’s line in the bill’s language
- the helper page’s hash: the club, and a personal link’s token
- signing up: open, not over, a free place, not in it yet; signing off only one’s own, planned, before the day
- the link’s mail and the reminder, in the person’s language
- reminders: one per address and event, its shifts with who works them
- an event opens for signing up only when asked
- the reminder greets one with du, several with ihr
- a charge of exactly half a centime goes up

**ledger-import.test.ts**

- the chart: groups, accounts with their type, the money account without a number; title, header and result left out
- classes in four languages; 28xx under Passiven is equity
- the chart onto the club's: by number (keeping the role), by name (the template's 6800 Bankspesen takes 6940), new; the unused rest switched off
- the chart refuses what the database would: a number twice, a name twice in a type, another type in use
- the cash book: the opening line, the entries signed, the voucher before the text
- income and expense in two columns, and the problems
- a row's account by number, else by name; its lines
- the server checks a sent row again

**ledger.test.ts**

- a cash book entry makes two lines that balance, and reads back as the same entry
- balanced wants two lines at least, each a debit or a credit, adding up
- an opening balance debits the account against equity, a negative one credits it, none makes no lines
- what the cash book cannot show stays out: other accounts, more lines, sides that do not fit
- the year report from ledger entries is the one from the cash book
- the names and texts are in all four languages, and the changeset names the equity account the same
- the year report from lines matches the cash book, and stays right with entries the cash book cannot show
- an entry of full accounting: lines on both sides that agree, empty rows dropped
- an entry's lines name a cost centre, none, or leave it out to keep what they had
- a cost centre: a name, an optional number, in use unless switched off
- lines written anew keep their cost centres: by account, else what their side shared
- numbers, groups and labels
- the chart for clubs: four languages, unique numbers, each role once, every account in a group, its names as the module writes them
- Germany's club chart: unique numbers, each role once, every account in a group of its sphere, names unique per type
- numbers proposed for a club that kept the cash book: by role, donations, name, first word, else free ones the template does not use
- the chart's VAT classes, proposed when a club switches VAT on: fees and own events exempt, grants and donations no consideration, sponsoring the first rate

**link-codes.test.ts**

- a code is six digits, however it was typed
- a code is short-lived and a device stays signed in far longer than a mailed link
- the mail carries the code first in the subject and right after the greeting, the link still below
- the code line follows the form of address and the number greeted
- without a code the mail is as before

**mailings.test.ts**

- who a mailing is for: all members, or members of categories, or holders of functions
- a group reaches its people, members or not; an audience saved before groups still works
- the audience and the draft are checked
- one mail per address: own first, else the household’s; a family sharing one is greeted together
- without any e-mail: one letter per household at its address, else to the person; else unreachable
- the greeting: first names joined in the language
- the text as plain text: lists, headings, links with their address
- the HTML: escaped, links only to the web or mail, no pictures

**members.test.ts**

- isoDay takes only days that exist
- cleanPerson trims, defaults and refuses
- cleanHousehold
- membershipOn finds the one in force; membershipConflict refuses overlaps
- dayBefore and ageOn
- parseDay reads what Swiss Excel lists hold
- the import knows the usual headers of every field in four languages
- importRows splits names and places, skips empty lines and names bad dates
- a person, a household and an imported row without a country get the club's own (a club in Germany: DE)
- a ClubDesk export: its columns found by their headers, groups with roles, leaving, never reminded, the country by name
- importRows: notes from several columns under their headers, an unknown country, leaving before joining
- splitGroups and groupsCell: a role in brackets after a space, several roles, a name keeps its own brackets; the cell reads back
- matchCategory by name, ignoring case, or by a unique start
- exportRows: the register as shown, with headers the import reads back (round trip)
- withAccount marks the persons whose own e-mail is an active user's, case aside, one query

**move.test.ts**

- a mailing audience keeps the categories that moved, by their new ids
- the move leaves the personal links and the sign-in codes, and maps the arrays of persons
- the move seals the Payrexx secret again, bound to the new organization's settings
- a mailing's attachments name their documents by the new ids; one that did not move is left out

**nonprofit.test.ts**

- the sphere is the first digit of the account number in the chart for Germany only
- the report sums per sphere and warns above the limit and for unassigned accounts
- allowances: limits by year, checks, totals per person and kind
- the tax status: checked, and too old or incomplete for a receipt
- amounts in German words
- membership fees join their payer on the receipts
- the official receipt is a PDF, single and collective

**on-site.test.ts**

- the helper page knows when it runs as the website's members' page

**outlays.test.ts**

- an outlay from the form: one of the link's members, a day not ahead, an amount, a text, how to pay
- phone numbers for Twint
- the steps an outlay allows in each status
- the entry's text and the mails

**payments.test.ts**

- a reference assigns at once, also in groups with spaces; a cancelled bill’s, one paid by hand or in another currency goes to the queue
- imported before, or twice in one file: left out
- suggestions: the bill number in the text, or the only open bill with that amount whose name fits; never assigned by itself
- names: umlauts and family words
- a bill from its payments: partial, paid on the last day, overpaid
- two transfers for one bill in one file both count before a suggestion by amount

**payrexx.test.ts**

- an instance is its name, however it was typed
- Twint takes francs from 0.50 to 20,000, of a bill still owed
- the form is written as PHP writes it
- a Gateway: cents, Twint only, back to the portal whatever happens
- a Gateway is paid once confirmed, failed once cancelled or expired; a declined Twint may be tried again
- a created Gateway needs an id and an https page
- a webhook names only which payment to look at: its referenceId, JSON or form
- the member comes back with the payment, never the token
- the client asks the club’s instance with its secret in the header, never in the address
- the client answers errors, never throws
- PAYREXX_API_URL points the client elsewhere (a fake Payrexx for tests)

**plans.test.ts**

- plans: the manifest names the same, free is the free plan
- plans: 50 / 100 / 250 / 1000 members, the own domain from medium

**portal.test.ts**

- withChanges takes only what a member may change; the rest stays as the register has it
- the register’s checks still apply to a member’s change
- a household’s fields: address and its bills’ e-mail, not its name

**receivables.test.ts**

- the option counts from 1 January of the year chosen
- a bill issued: the receivables debited with what it asks, each line's income account credited, lines on one account together
- two lines for an amount above zero on two accounts, else none
- what a bill issued before the first day still asked for on it
- a cancelled bill's entries turned round, per account
- an approved outlay is booked as payable on the day spent; one from before, on the first day if paid after or not yet

**reminders.test.ts**

- the first reminder comes the grace days after the due date, not before
- the next one as long after the last reminder’s due date; none past the last level
- never: paid, cancelled, marked so, or nothing open
- what a bill owes: its amount and its fees, less what was paid
- a run: each reminder with its level’s fee, what it asks for and its due date; those past the last level counted

**signin.test.ts**

- a provider only with its id and secret; Microsoft for personal accounts only
- the way out: only the address asked for, PKCE with S256, a nonce, the callback per provider
- an ID token counts only from its issuer, for this client, in time, with the nonce and a confirmed address
- back to the page with a handoff or a reason; a handoff or a sign-in is taken once and expires

**texts.test.mjs**

- every language has the same keys and {{placeholders}} as English, none empty
- no key overrides a core text
- every literal t() key in the plugin pages exists (plugin or core)

**training.test.ts**

- cleanTeam needs a name; js only when said, active unless said otherwise
- cleanSchedule checks weekday, time, duration and period
- cleanTraining: a training needs time and length, a competition neither
- dates: weekday, ISO week across the year end, schedule days
- jsAge goes by the year of birth: 5 to 20 in the activity’s calendar year
- cleanPerson takes a J+S number with spaces or dots, digits only
- jsReport: what counts, and why an activity does not
- jsReport: a course lasts 15 calendar weeks, with 15 trainings in 12 weeks within six months
- awkCsv: the NDS columns in order, leaders first, only valid activities and importable persons

**website-blocks.test.ts**

- the board: each function once with its holders, everything escaped
- the sign-up form on the website: no script, posts to the site, everything escaped, the hidden fields first
- the form drawn again: why, and what was sent, escaped
- every language has the same texts and placeholders
- what the website sends becomes the application the app's form sends
- the helper block: the events with free places only (never who helps), the link form without a script
- after asking, the same line whoever asked; a refused address comes back escaped
- after the form, the helper page as a QR code and a link (inline SVG, no script); none without the page
- the QR code encodes the address it is given
- in the link form, the other way in: Google and Microsoft as plain links after an «or», none where not set up
- in another website's frame the sign-in and the helper page open in a new tab; on the site they stay

## 8. Grenzen

**Was der Verein selbst wissen und entscheiden muss**

- Ob Beiträge, Mahngebühren und Ersatzabgaben in den Statuten oder einem Beschluss stehen.
- Welche Mehrheit die Statuten verlangen und ob Enthaltungen zählen.
- Ob der Verein steuerbefreit ist und ob Spenden abziehbar sind.
- Welches Konto zu welchem Bereich gehört, wenn der Verein eigene Konten anlegt (Deutschland).
- Dass Übungsleiter- und Ehrenamtspauschale nicht für dieselbe Tätigkeit gelten; das Modul zählt beide getrennt und warnt nicht, wenn eine Person beide erhält.
- Dass sich die Pauschalen über alle Vereine zusammen bemessen; das Modul kennt nur den eigenen.

**Jugend+Sport**

- Wohnsitz und Staatsangehörigkeit der Teilnehmenden, die Anerkennung der Leitenden und die Gruppengrössen je Sportart prüft das Modul nicht.
- Die Dauer des Kurses zählt vom ersten bis zum letzten eingetragenen Training; in der NDS gilt das gemeldete Kursdatum.
- Bei einem Trainingstag prüft das Modul die Dauer, nicht dass er aus mindestens zwei Trainings besteht.

**Nicht vorhanden**

- eBill, Firmenlastschrift (B2B) und Lastschrift in der Schweiz (LSV, Debit Direct).
- Bestätigungen für Sachspenden und den Verzicht auf Erstattung (Deutschland).
- Steuererklärungen des Vereins und die Übermittlung an ELSTER.
- Österreich: Rechnungen mit GiroCode gehen, eigene Regeln zur Gemeinnützigkeit fehlen.

**In diesem Dokument nicht geprüft**

- Keine der Dateien wurde einer Bank oder der NDS übergeben; die Lastschriftdatei wurde nicht gegen das amtliche Schema geprüft.
- Die Codes auf den Rechnungen wurden nicht mit einer Bank-App gescannt; verglichen ist ihr Inhalt.
- Die Grenzbeträge für Jahre vor 2026.
- Die Buchhaltung mit Kontenplan (Bilanz, Debitoren, MWST), Anmeldung, Rundschreiben und Mitgliederportal: durch die automatischen Tests abgedeckt, soweit dort genannt.
- Das Speichern in der Datenbank: Die Musterjahre laufen durch dieselben Rechenregeln wie die Anwendung, aber ohne Datenbank und Bildschirm.

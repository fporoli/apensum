# Wie Apensum in der Schweiz Buch führt und die MWST abrechnet: Regeln, Beispiele, Belege

> Noch nicht von einer Fachperson geprüft.

Dieses Dokument zeigt, wie das Buchhaltungsmodul von Apensum Schweizer Bücher führt und die Mehrwertsteuer abrechnet, damit Treuhänderinnen, Revisoren und Kundinnen es nachprüfen können.\
Es wird aus der Software erzeugt: Jede Zahl in der Spalte «berechnet» kommt aus dem Modul, das auch die echten Abrechnungen rechnet; jede Zahl in der Spalte «erwartet» oder «amtlich» ist von Hand eingetragen.\
Es ersetzt nicht die Prüfung der eigenen Buchhaltung.

## 1. Ergebnis

Alle 144 Vergleiche stimmen überein.\
Was das Modul nicht kann oder was die Firma selbst entscheiden muss, steht in Kapitel 9.

| Gruppe | Vergleiche | stimmen | weichen ab |
| --- | ---: | ---: | ---: |
| Steuersätze | 6 | 6 | – |
| Offizielle Beispiele: Verbuchung | 12 | 12 | – |
| Offizielle Beispiele: Rechnungen | 7 | 7 | – |
| Offizielle Beispiele: Jahrestotal | 2 | 2 | – |
| Offizielle Beispiele: Saldosteuersätze | 7 | 7 | – |
| Offizielle Beispiele: Bezugsteuer | 2 | 2 | – |
| Ziffern der Abrechnung | 24 | 24 | – |
| Musterjahr: MWST-Abrechnungen | 44 | 44 | – |
| XML gegen das Schema eCH-0217 | 4 | 4 | – |
| Musterjahr: Bilanz und Erfolgsrechnung | 14 | 14 | – |
| Musterjahr: Gliederung der Bilanz | 5 | 5 | – |
| Musterjahr: Abstimmungen | 8 | 8 | – |
| Saldosteuersätze: Musterfirma | 6 | 6 | – |
| Saldosteuersätze: Darstellung | 3 | 3 | – |

| Stand |  |
| --- | --- |
| Buchhaltungsmodul | Version `a889ef8` vom 29.12.2026 |
| Automatische Tests | 130 erfolgreich, 0 fehlgeschlagen |
| Amtliche Grundlagen | [MWST-Info 12](https://www.swissvat.ch/fileadmin/user_upload/MI_12_20.03.2026.pdf) (20.03.2026), [MWST-Info 15](https://www.swissvat.ch/fileadmin/user_upload/MI_15_27.05.2026.pdf) (27.05.2026), [MWST-Info 16](https://www.swissvat.ch/fileadmin/user_upload/MI16_06.02.2025.pdf) (06.02.2025), Schema eCH-0217 V2.0.0 |

Die MWST-Infos stammen von der ESTV; verlinkt sind die datierten Ausgaben, die swissvat.ch aufbewahrt.

**Inhalt:** 1 Ergebnis · 2 Steuersätze · 3 Offizielle Rechenbeispiele · 4 Ziffern · 5 Ein ganzes Geschäftsjahr mit allen Belegen · 6 Variante Saldosteuersätze · 7 Schutz · 8 Automatische Tests · 9 Grenzen

## 2. Steuersätze

|  | amtlich | im Modul |  |
| --- | ---: | ---: | --- |
| Normalsatz, ab 1.1.2024 | 8.1 % | 8.1 % | ✓ |
| Reduzierter Satz, ab 1.1.2024 | 2.6 % | 2.6 % | ✓ |
| Beherbergungssatz, ab 1.1.2024 | 3.8 % | 3.8 % | ✓ |
| Normalsatz, bis 31.12.2023 | 7.7 % | 7.7 % | ✓ |
| Reduzierter Satz, bis 31.12.2023 | 2.5 % | 2.5 % | ✓ |
| Beherbergungssatz, bis 31.12.2023 | 3.7 % | 3.7 % | ✓ |

Quelle: [ESTV, Schweizer Mehrwertsteuersätze](https://www.estv.admin.ch/de/mwst-steuersaetze-schweiz); die alten Sätze stehen in der [MWST-Info 15](https://www.swissvat.ch/fileadmin/user_upload/MI_15_27.05.2026.pdf), Ziffer 1.4.\
Nach dem Gesetz entscheidet der Zeitpunkt der Leistung; das Modul nimmt bei Buchungen von Hand den Satz am Buchungstag.\
Eine Leistung aus dem Jahr 2023, die später von Hand gebucht wird, bekäme den neuen Satz; aus der Fakturierung kommt der Satz der Rechnung mit.

## 3. Offizielle Rechenbeispiele

Die Eidgenössische Steuerverwaltung (ESTV) rechnet in ihren MWST-Infos Beispiele vor.\
Die Spalte «amtlich» ist daraus abgeschrieben, die Spalte «berechnet» kommt aus dem Modul.

### 3.1 Verbuchung mit der effektiven Methode

[MWST-Info 16, Buchführung und Rechnungsstellung](https://www.swissvat.ch/fileadmin/user_upload/MI16_06.02.2025.pdf), Ziffer 1.9.1.\
Eingegeben wird jeweils nur der Bruttobetrag mit dem Steuercode, das Modul trennt die Steuer heraus.\
Beim Taschenrechner rundet die ESTV die Steuer auf 5 Rappen (78.00 × 8.1 % = 6.318), das Modul rechnet auf den Rappen genau; verglichen wird dort auf 5 Rappen.

| Beispiel | Konto | amtlich | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Verkauf einer Filmkamera gegen Rechnung, 2’378.20 | 1100 Forderungen | 2’378.20 | 2’378.20 | ✓ |
| Verkauf einer Filmkamera gegen Rechnung, 2’378.20 | 3200 Warenverkauf | 2’200.00 | 2’200.00 | ✓ |
| Verkauf einer Filmkamera gegen Rechnung, 2’378.20 | 2200 Umsatzsteuer | 178.20 | 178.20 | ✓ |
| Reparatur eines Fahrrads bar, 162.15 | 1000 Kasse | 162.15 | 162.15 | ✓ |
| Reparatur eines Fahrrads bar, 162.15 | 3400 Werkstatterlös | 150.00 | 150.00 | ✓ |
| Reparatur eines Fahrrads bar, 162.15 | 2200 Umsatzsteuer | 12.15 | 12.15 | ✓ |
| Kauf von Ersatzteilen gegen Rechnung, 540.50 | 2000 Verbindlichkeiten | 540.50 | 540.50 | ✓ |
| Kauf von Ersatzteilen gegen Rechnung, 540.50 | 4200 Wareneinkauf | 500.00 | 500.00 | ✓ |
| Kauf von Ersatzteilen gegen Rechnung, 540.50 | 1170 Vorsteuer Material | 40.50 | 40.50 | ✓ |
| Kauf eines Taschenrechners bar, 84.30 | 1000 Kasse | 84.30 | 84.30 | ✓ |
| Kauf eines Taschenrechners bar, 84.30 | 6500 Büromaterial | 78.00 | 77.98 | ✓ |
| Kauf eines Taschenrechners bar, 84.30 | 1171 Vorsteuer übriger Aufwand | 6.30 | 6.32 | ✓ |

### 3.2 Steuer auf Rechnungen

| Quelle | Beispiel | amtlich | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Info 16, 2.2 | Kopierer, 5’945.50 inkl. 8.1 % | 445.50 | 445.50 | ✓ |
| Info 16, 2.4.1 | Wohnwand mit Rabatt und Transport, 3’134.90 inkl. 8.1 % | 234.90 | 234.90 | ✓ |
| Info 16, 2.4.4 | Neue Geräte, 8’648 inkl. 8.1 % | 648.00 | 648.00 | ✓ |
| Info 16, 2.4.4 | Eingetauschte Geräte, 2’162 inkl. 8.1 % | 162.00 | 162.00 | ✓ |
| Info 16, 2.4.5 | Rechnung in USD, 98’345 inkl. 8.1 % | 7’369.05 | 7’369.05 | ✓ |
| Info 16, 1.2.2 | Erlöse 525’000 inkl. 8.1 % (amtlich auf Franken gerundet) | 39’339.00 | 39’338.58 | ✓ |
| Info 16, 1.2.2 | Debitoren 10’000 inkl. 8.1 % (amtlich auf Franken gerundet) | 749.00 | 749.31 | ✓ |

### 3.3 Vier Quartale und ihr Jahrestotal

Beispiel zur Umsatzabstimmung in der [MWST-Info 16](https://www.swissvat.ch/fileadmin/user_upload/MI16_06.02.2025.pdf), Ziffer 3.2: die in vier Quartalen deklarierten Umsätze und die Steuer des Jahres.

| Quelle | Beispiel | amtlich | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Info 16, 3.2 | Deklarierter Umsatz ohne MWST, Summe der Ziffern 200 | 2’358’000.00 | 2’358’000.00 | ✓ |
| Info 16, 3.2 | Deklarierte Umsatzsteuer, Summe der Ziffern 399 | 190’998.00 | 190’998.00 | ✓ |

### 3.4 Saldosteuersätze

[MWST-Info 12, Saldosteuersätze](https://www.swissvat.ch/fileadmin/user_upload/MI_12_20.03.2026.pdf), Ziffern 1.3.2, 1.3.3 und 8, und [MWST-Info 16](https://www.swissvat.ch/fileadmin/user_upload/MI16_06.02.2025.pdf), Ziffern 1.2.2 und 1.9.2.\
Die Steuer ist der Umsatz inklusive MWST mal der bewilligte Satz.\
Die ESTV rundet in zwei Beispielen auf 5 Rappen, das Modul rechnet auf den Rappen genau; verglichen wird dort auf 5 Rappen.

| Quelle | Beispiel | amtlich | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Info 12, 1.3.3 | Hotel, Beherbergung: 1’900’000 zu 2.1 % | 39’900.00 | 39’900.00 | ✓ |
| Info 12, 1.3.3 | Hotel, Restaurant: 1’350’000 zu 5.3 % | 71’550.00 | 71’550.00 | ✓ |
| Info 12, 1.3.3 | Hotel, Steuer total | 111’450.00 | 111’450.00 | ✓ |
| Info 12, 8 | Privatanteil Fahrzeug: 3’240 zu 3.7 % | 119.90 | 119.88 | ✓ |
| Info 12, 8 | Privatanteil Fahrzeug: 3’240 zu 4.5 % | 145.80 | 145.80 | ✓ |
| Info 16, 1.2.2 | Sanitärgeschäft: 525’000 zu 3.0 % | 15’750.00 | 15’750.00 | ✓ |
| Info 16, 1.9.2 | Buchhaltungsbüro: 2’702.50 zu 6.2 % | 167.55 | 167.56 | ✓ |

### 3.5 Bezugsteuer

[MWST-Info 12](https://www.swissvat.ch/fileadmin/user_upload/MI_12_20.03.2026.pdf), Ziffer 5: Eine Werbeagentur kauft bei einer deutschen Firma Layoutvorlagen für 15’000 Franken und deklariert Betrag und Steuer in Ziffer 383.\
Das Beispiel steht bei den Saldosteuersätzen; die Steuer rechnet sich bei der effektiven Methode gleich, dort ist sie in der Regel abziehbar.

| Quelle | Beispiel | amtlich | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Info 12, 5 | Leistungen in Ziffer 383 | 15’000.00 | 15’000.00 | ✓ |
| Info 12, 5 | Steuer in Ziffer 383, 8.1 % | 1’215.00 | 1’215.00 | ✓ |

## 4. Welcher Geschäftsfall in welche Ziffer kommt

Links die Ziffer nach der [MWST-Info 15, Abrechnung und Steuerentrichtung](https://www.swissvat.ch/fileadmin/user_upload/MI_15_27.05.2026.pdf), Ziffern 1.3 bis 1.5, rechts die Ziffer, in der das Modul den Fall ausweist.

| Geschäftsfall | amtlich | im Modul | bestimmt durch |  |
| --- | ---: | ---: | --- | --- |
| Verkauf im Inland, Normalsatz | 303 | 303 | Code | ✓ |
| Verkauf im Inland, reduzierter Satz | 313 | 313 | Code | ✓ |
| Beherbergung | 343 | 343 | Code | ✓ |
| Verkauf 2023, Normalsatz | 302 | 302 | Code | ✓ |
| Verkauf 2023, reduzierter Satz | 312 | 312 | Code | ✓ |
| Beherbergung 2023 | 342 | 342 | Code | ✓ |
| Lieferung ins Ausland (Export) | 220 | 220 | Code | ✓ |
| Von der Steuer ausgenommene Leistung im Inland (Kurs, Heilbehandlung) | 230 | 230 | Code | ✓ |
| Vorsteuer auf Material und Handelswaren | 400 | 400 | Code | ✓ |
| Vorsteuer auf Investitionen | 405 | 405 | Code | ✓ |
| Subvention | 900 | 900 | Konto | ✓ |
| Schadenersatz, Spende, Dividende | 910 | 910 | Konto | ✓ |
| Rechnung aus der Fakturierung, Normalsatz | 303 | 303 | automatisch | ✓ |
| Rechnung aus der Fakturierung, ohne MWST im Inland | 230 | 230 | automatisch | ✓ |
| Spesen, Aufwand der Klasse 4 | 400 | 400 | automatisch | ✓ |
| Spesen, übriger Aufwand | 405 | 405 | automatisch | ✓ |
| Rechnung aus der Fakturierung an eine Kundin in den USA, Dienstleistung | 221 | 221 | automatisch | ✓ |
| Rechnung aus der Fakturierung an eine Firma in Deutschland, Dienstleistung | 221 | 221 | automatisch | ✓ |
| Rechnung aus der Fakturierung, ohne MWST nach Liechtenstein (gleiches Steuergebiet) | 230 | 230 | automatisch | ✓ |
| Leistung im Ausland, von Hand gebucht | 221 | 221 | Code | ✓ |
| Bezugsteuer, abziehbar als Material und Dienstleistung | 383, 400 | 383, 400 | Code | ✓ |
| Bezugsteuer, abziehbar als übriger Betriebsaufwand | 383, 405 | 383, 405 | Code | ✓ |
| Bezugsteuer, nicht abziehbar | 383 | 383 | Code | ✓ |
| Bezugsteuer 2023 | 382, 405 | 382, 405 | Code | ✓ |

**Leistungen an Kundschaft im Ausland:** Eine Rechnung ohne MWST an eine Adresse im Ausland kommt aus der Fakturierung in Ziffer 221.\
Die Fakturierung unterscheidet nicht zwischen Dienstleistung und Ware: Für einen Export (Ziffer 220) braucht es eine Korrekturbuchung mit dem Code «Exporte».\
Beide Ziffern werden gleich abgezogen und lassen den Vorsteuerabzug in der Regel zu.

**Bezugsteuer:** Eingegeben wird der Rechnungsbetrag ohne Steuer; das Modul rechnet die Steuer dazu, schuldet sie in Ziffer 383 und zieht sie in derselben Abrechnung in Ziffer 400 oder 405 ab.\
Ist sie nicht abziehbar, wird sie Teil des Aufwands.\
Ob eine Rechnung aus dem Ausland der Bezugsteuer unterliegt, entscheidet die Firma mit dem Code; das Modul fragt nicht danach.

Die vorgeschlagenen Codes, wenn die effektive Methode eingeschaltet wird:

| Konto | Vorschlag |
| --- | --- |
| 3000 Produktionserlöse | Umsatz zum Normalsatz |
| 3200 Handelserlöse | Umsatz zum Normalsatz |
| 3400 Dienstleistungserlöse | Umsatz zum Normalsatz |
| 4000 Materialaufwand | Vorsteuer Material, Normalsatz |
| 4200 Handelswarenaufwand | Vorsteuer Material, Normalsatz |
| 4400 Aufwand für Drittleistungen | Vorsteuer Material, Normalsatz |
| 6000 Raumaufwand | kein Code |
| 6500 Verwaltungsaufwand | kein Code |
| 6950 Finanzertrag | kein Code |

Alle anderen Codes setzt die Firma selbst: je Konto, je Lieferant oder auf der einzelnen Buchung.\
Erträge ohne Code nennt die Abrechnung am Schluss, damit nichts still fehlt.

## 5. Ein ganzes Geschäftsjahr mit allen Belegen

Eine erfundene Firma, die Muster Handel AG, 2027: Schweizer Kontenrahmen KMU, effektive Methode, vereinbarte Entgelte, vier Quartale.\
53 Buchungen, jede brutto eingegeben und vom Modul aufgeteilt.\
Das Journal enthält sie alle; die Zahlen in den Tabellen «Rechnung von Hand» lassen sich daraus nachrechnen.

Als PDF: [Journal 2027](beispiele/Journal-2027.pdf).

### 5.1 1. Quartal: zwei Steuersätze

| Ziffer |  | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | --- | ---: | ---: | --- |
| 200 | Total der vereinbarten Entgelte | 20’000 + 5’000 | 25’000.00 | 25’000.00 | ✓ |
| 289 | Total Abzüge | keine Abzüge | 0.00 | 0.00 | ✓ |
| 299 | Steuerbarer Gesamtumsatz | 25’000 − 0 | 25’000.00 | 25’000.00 | ✓ |
| 303 | Normalsatz, Steuer | 20’000 × 8.1 % | 1’620.00 | 1’620.00 | ✓ |
| 313 | Reduzierter Satz, Steuer | 5’000 × 2.6 % | 130.00 | 130.00 | ✓ |
| 399 | Total geschuldete Steuer | 1’620 + 130 | 1’750.00 | 1’750.00 | ✓ |
| 400 | Vorsteuer auf Material- und Dienstleistungsaufwand | 10’810 ÷ 108.1 × 8.1 | 810.00 | 810.00 | ✓ |
| 405 | Vorsteuer auf Investitionen und übrigem Betriebsaufwand | 3’243 ÷ 108.1 × 8.1 | 243.00 | 243.00 | ✓ |
| 479 | Total Vorsteuer | 810 + 243 | 1’053.00 | 1’053.00 | ✓ |
| 500 | Zu bezahlender Betrag | 1’750 − 1’053 | 697.00 | 697.00 | ✓ |

Als Datei: [MWST-Abrechnung 01.01.2027 – 31.03.2027](beispiele/MWST-2027-01-01-2027-03-31.pdf), [Vorsteuerliste 01.01.2027 – 31.03.2027](beispiele/Vorsteuer-2027-01-01-2027-03-31.pdf), [XML](beispiele/eCH-0217-2027-01-01-2027-03-31.xml).

### 5.2 2. Quartal: Export, Gutschrift, Bezugsteuer

| Ziffer |  | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | --- | ---: | ---: | --- |
| 200 | Total der vereinbarten Entgelte | 30’000 + 8’000 − 1’000 | 37’000.00 | 37’000.00 | ✓ |
| 220 | Von der Steuer befreite Leistungen (u. a. Exporte) | Lieferung nach Deutschland | 8’000.00 | 8’000.00 | ✓ |
| 289 | Total Abzüge | 8’000 | 8’000.00 | 8’000.00 | ✓ |
| 299 | Steuerbarer Gesamtumsatz | 37’000 − 8’000 | 29’000.00 | 29’000.00 | ✓ |
| 303 | Normalsatz, Steuer | 29’000 × 8.1 % | 2’349.00 | 2’349.00 | ✓ |
| 383 | Bezugsteuer, Steuer | Onlinewerbung, 2’000 × 8.1 % | 162.00 | 162.00 | ✓ |
| 399 | Total geschuldete Steuer | 2’349 + 162 | 2’511.00 | 2’511.00 | ✓ |
| 400 | Vorsteuer auf Material- und Dienstleistungsaufwand | 6’486 ÷ 108.1 × 8.1 | 486.00 | 486.00 | ✓ |
| 405 | Vorsteuer auf Investitionen und übrigem Betriebsaufwand | Bezugsteuer, abziehbar | 162.00 | 162.00 | ✓ |
| 479 | Total Vorsteuer | 486 + 162 | 648.00 | 648.00 | ✓ |
| 500 | Zu bezahlender Betrag | 2’511 − 648 | 1’863.00 | 1’863.00 | ✓ |

Als Datei: [MWST-Abrechnung 01.04.2027 – 30.06.2027](beispiele/MWST-2027-04-01-2027-06-30.pdf), [Vorsteuerliste 01.04.2027 – 30.06.2027](beispiele/Vorsteuer-2027-04-01-2027-06-30.pdf), [XML](beispiele/eCH-0217-2027-04-01-2027-06-30.xml).

### 5.3 3. Quartal: Vorsteuerüberschuss, Leistung im Ausland, ausgenommene Leistung, Beherbergung

| Ziffer |  | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | --- | ---: | ---: | --- |
| 200 | Total der vereinbarten Entgelte | 12’000 + 2’500 + 3’000 + 5’000 | 22’500.00 | 22’500.00 | ✓ |
| 221 | Leistungen im Ausland (Ort der Leistung im Ausland) | Beratung in Österreich | 3’000.00 | 3’000.00 | ✓ |
| 230 | Von der Steuer ausgenommene Inlandleistungen | Kurs | 2’500.00 | 2’500.00 | ✓ |
| 289 | Total Abzüge | 3’000 + 2’500 | 5’500.00 | 5’500.00 | ✓ |
| 299 | Steuerbarer Gesamtumsatz | 22’500 − 5’500 | 17’000.00 | 17’000.00 | ✓ |
| 303 | Normalsatz, Steuer | 12’000 × 8.1 % | 972.00 | 972.00 | ✓ |
| 343 | Beherbergungssatz, Steuer | 5’000 × 3.8 % | 190.00 | 190.00 | ✓ |
| 399 | Total geschuldete Steuer | 972 + 190 | 1’162.00 | 1’162.00 | ✓ |
| 400 | Vorsteuer auf Material- und Dienstleistungsaufwand | 2’565 ÷ 102.6 × 2.6 | 65.00 | 65.00 | ✓ |
| 405 | Vorsteuer auf Investitionen und übrigem Betriebsaufwand | 54’050 ÷ 108.1 × 8.1 | 4’050.00 | 4’050.00 | ✓ |
| 479 | Total Vorsteuer | 65 + 4’050 | 4’115.00 | 4’115.00 | ✓ |
| 510 | Guthaben der steuerpflichtigen Person | 4’115 − 1’162 | 2’953.00 | 2’953.00 | ✓ |

Als Datei: [MWST-Abrechnung 01.07.2027 – 30.09.2027](beispiele/MWST-2027-07-01-2027-09-30.pdf), [Vorsteuerliste 01.07.2027 – 30.09.2027](beispiele/Vorsteuer-2027-07-01-2027-09-30.pdf), [XML](beispiele/eCH-0217-2027-07-01-2027-09-30.xml).

### 5.4 4. Quartal: Rundung, Zinsertrag, Schadenersatz

| Ziffer |  | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | --- | ---: | ---: | --- |
| 200 | Total der vereinbarten Entgelte | 60’000 + 3 × 18.46 + 12.50 | 60’067.88 | 60’067.88 | ✓ |
| 230 | Von der Steuer ausgenommene Inlandleistungen | Bankzins | 12.50 | 12.50 | ✓ |
| 289 | Total Abzüge | 12.50 | 12.50 | 12.50 | ✓ |
| 299 | Steuerbarer Gesamtumsatz | 60’067.88 − 12.50 | 60’055.38 | 60’055.38 | ✓ |
| 303 | Normalsatz, Steuer | 60’055.38 × 8.1 % = 4’864.4858 | 4’864.49 | 4’864.49 | ✓ |
| 399 | Total geschuldete Steuer |  | 4’864.49 | 4’864.49 | ✓ |
| 400 | Vorsteuer auf Material- und Dienstleistungsaufwand | 8’648 ÷ 108.1 × 8.1 | 648.00 | 648.00 | ✓ |
| 405 | Vorsteuer auf Investitionen und übrigem Betriebsaufwand | 1’297.20 ÷ 108.1 × 8.1 | 97.20 | 97.20 | ✓ |
| 479 | Total Vorsteuer | 648 + 97.20 | 745.20 | 745.20 | ✓ |
| 500 | Zu bezahlender Betrag | 4’864.49 − 745.20 | 4’119.29 | 4’119.29 | ✓ |
| 910 | Spenden, Dividenden, Schadenersatz usw. | Schadenersatz | 500.00 | 500.00 | ✓ |

Als Datei: [MWST-Abrechnung 01.10.2027 – 31.12.2027](beispiele/MWST-2027-10-01-2027-12-31.pdf), [Vorsteuerliste 01.10.2027 – 31.12.2027](beispiele/Vorsteuer-2027-10-01-2027-12-31.pdf), [XML](beispiele/eCH-0217-2027-10-01-2027-12-31.xml).

Im vierten Quartal rundet jeder der drei Barverkäufe seine Steuer auf den Rappen (3 × 1.49 = 4.47), das Formular rechnet auf der Summe (55.38 × 8.1 % = 4.49).\
Den Unterschied von 0.02 bucht das Modul mit der Abrechnung auf das Konto 3809, damit das Konto 2200 genau die Schuld zeigt.

### 5.5 Dateien für das Portal der ESTV

Jede Abrechnung gibt es als XML nach dem Standard eCH-0217, Version 2.0.0; geprüft gegen das [Schema des Vereins eCH](https://www.ech.ch/xmlns/eCH-0217/2/eCH-0217-2-0-0.xsd).

| Datei | Ergebnis |  |
| --- | --- | --- |
| [eCH-0217-2027-01-01-2027-03-31.xml](beispiele/eCH-0217-2027-01-01-2027-03-31.xml) | gültig | ✓ |
| [eCH-0217-2027-04-01-2027-06-30.xml](beispiele/eCH-0217-2027-04-01-2027-06-30.xml) | gültig | ✓ |
| [eCH-0217-2027-07-01-2027-09-30.xml](beispiele/eCH-0217-2027-07-01-2027-09-30.xml) | gültig | ✓ |
| [eCH-0217-2027-10-01-2027-12-31.xml](beispiele/eCH-0217-2027-10-01-2027-12-31.xml) | gültig | ✓ |

Eine gültige Datei ist noch keine angenommene Abrechnung: In das Portal hochgeladen wurde bisher keine dieser Dateien.

### 5.6 Bilanz und Erfolgsrechnung

Als PDF: [Bilanz per 31.12.2027](beispiele/Bilanz-2027.pdf), [Erfolgsrechnung 2027](beispiele/Erfolgsrechnung-2027.pdf), [Saldenliste 2027](beispiele/Saldenliste-2027.pdf).

**Bilanz per 31.12.2027**

| Konto | 31.12.2027 | 31.12.2026 |
| --- | ---: | ---: |
| **1 Aktiven** | **179’935.15** | **0.00** |
| &nbsp;&nbsp;&nbsp;**10 Umlaufvermögen** | **107’935.15** | **0.00** |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;1000 Kasse | 59.85 | 0.00 |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;1020 Bank | 21’015.30 | 0.00 |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;1100 Forderungen aus Lieferungen und Leistungen | 64’860.00 | 0.00 |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;1200 Vorräte | 22’000.00 | 0.00 |
| &nbsp;&nbsp;&nbsp;**14 Anlagevermögen** | **72’000.00** | **0.00** |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;1500 Maschinen und Apparate | 70’000.00 | 0.00 |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;1520 Büromaschinen und Informatik | 2’000.00 | 0.00 |
| **Total Aktiven** | **179’935.15** | **0.00** |
| **2 Passiven** | **179’935.15** | **0.00** |
| &nbsp;&nbsp;&nbsp;**20 Kurzfristiges Fremdkapital** | **14’267.29** | **0.00** |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;2000 Verbindlichkeiten aus Lieferungen und Leistungen | 8’648.00 | 0.00 |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;2200 Geschuldete MWST | 4’119.29 | 0.00 |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;2300 Passive Rechnungsabgrenzung | 1’500.00 | 0.00 |
| &nbsp;&nbsp;&nbsp;**24 Langfristiges Fremdkapital** | **80’000.00** | **0.00** |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;2400 Bankverbindlichkeiten | 80’000.00 | 0.00 |
| &nbsp;&nbsp;&nbsp;**28 Eigenkapital** | **85’667.86** | **0.00** |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;2800 Eigenkapital | 60’000.00 | 0.00 |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;Jahresergebnis | 25’667.86 | 0.00 |
| **Total Passiven** | **179’935.15** | **0.00** |

**Erfolgsrechnung 2027**

| Konto | Rechnung 2027 |
| --- | ---: |
| **Ertrag** |  |
| **3 Betrieblicher Ertrag aus Lieferungen und Leistungen** | **144’555.36** |
| &nbsp;&nbsp;&nbsp;3200 Handelserlöse | 105’055.38 |
| &nbsp;&nbsp;&nbsp;3400 Dienstleistungserlöse | 39’500.00 |
| &nbsp;&nbsp;&nbsp;3809 MWST-Differenzen | −0.02 |
| **6 Übriger betrieblicher Aufwand, Abschreibungen und Finanzergebnis** | **12.50** |
| &nbsp;&nbsp;&nbsp;6950 Finanzertrag | 12.50 |
| **8 Betriebsfremder und ausserordentlicher Erfolg, Steuern** | **500.00** |
| &nbsp;&nbsp;&nbsp;8100 Betriebsfremder Ertrag | 500.00 |
| **Total Ertrag** | **145’067.86** |
| **Aufwand** |  |
| **4 Aufwand für Material, Handelswaren und Dienstleistungen** | **24’500.00** |
| &nbsp;&nbsp;&nbsp;4200 Handelswarenaufwand | 24’500.00 |
| **5 Personalaufwand** | **65’200.00** |
| &nbsp;&nbsp;&nbsp;5000 Lohnaufwand | 60’000.00 |
| &nbsp;&nbsp;&nbsp;5700 Sozialversicherungsaufwand | 5’200.00 |
| **6 Übriger betrieblicher Aufwand, Abschreibungen und Finanzergebnis** | **29’700.00** |
| &nbsp;&nbsp;&nbsp;6000 Raumaufwand | 12’000.00 |
| &nbsp;&nbsp;&nbsp;6300 Versicherungen | 1’200.00 |
| &nbsp;&nbsp;&nbsp;6400 Energie und Entsorgung | 1’200.00 |
| &nbsp;&nbsp;&nbsp;6500 Verwaltungsaufwand | 1’500.00 |
| &nbsp;&nbsp;&nbsp;6600 Werbeaufwand | 2’000.00 |
| &nbsp;&nbsp;&nbsp;6800 Abschreibungen | 11’000.00 |
| &nbsp;&nbsp;&nbsp;6900 Finanzaufwand | 800.00 |
| **Total Aufwand** | **119’400.00** |
| **Jahresergebnis (Gewinn)** | **25’667.86** |

Von Hand nachgerechnet:

| Fall | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Bank 1020 | 50’000 Eröffnung, alle Zahlungen des Jahres | 21’015.30 | 21’015.30 | ✓ |
| Kasse 1000 | 3 × 19.95 | 59.85 | 59.85 | ✓ |
| Forderungen 1100 | Rechnung 1006 | 64’860.00 | 64’860.00 | ✓ |
| Vorräte 1200 | 20’000 + 2’000 | 22’000.00 | 22’000.00 | ✓ |
| Maschinen 1500 | 30’000 + 50’000 − 10’000 | 70’000.00 | 70’000.00 | ✓ |
| Informatik 1520 | 3’000 − 1’000 | 2’000.00 | 2’000.00 | ✓ |
| Verbindlichkeiten 2000 | Lieferant D | 8’648.00 | 8’648.00 | ✓ |
| Geschuldete MWST 2200 | Ziffer 500 des 4. Quartals | 4’119.29 | 4’119.29 | ✓ |
| Vorsteuer 1170 und 1171 | mit den Abrechnungen verrechnet | 0.00 | 0.00 | ✓ |
| Handelswarenaufwand 4200 | 10’000 + 6’000 + 2’500 + 8’000 − 2’000 | 24’500.00 | 24’500.00 | ✓ |
| Total Ertrag | 25’000 + 37’000 + 22’500 + 60’067.88 + 500 − 0.02 | 145’067.86 | 145’067.86 | ✓ |
| Total Aufwand | 24’500 + 65’200 + 12’000 + 1’200 + 1’200 + 1’500 + 2’000 + 11’000 + 800 | 119’400.00 | 119’400.00 | ✓ |
| Gewinn | 145’067.86 − 119’400.00 | 25’667.86 | 25’667.86 | ✓ |
| Bilanzsumme | 59.85 + 21’015.30 + 64’860 + 22’000 + 70’000 + 2’000 | 179’935.15 | 179’935.15 | ✓ |

Gliederung nach Artikel 959a des Obligationenrechts:

| Fall | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Umlaufvermögen | 59.85 + 21’015.30 + 64’860 + 22’000 | 107’935.15 | 107’935.15 | ✓ |
| Anlagevermögen | 70’000 + 2’000 | 72’000.00 | 72’000.00 | ✓ |
| Kurzfristiges Fremdkapital | 8’648 + 4’119.29 + 1’500 | 14’267.29 | 14’267.29 | ✓ |
| Langfristiges Fremdkapital | Bankdarlehen | 80’000.00 | 80’000.00 | ✓ |
| Eigenkapital | 60’000 + 25’667.86 | 85’667.86 | 85’667.86 | ✓ |

Ein Konto gehört zur Gruppe, mit deren Nummer seine Nummer beginnt; die Hauptgruppen der Bilanz reichen weiter: 10 bis 13 ist Umlaufvermögen, 14 bis 19 Anlagevermögen, 20 bis 23 kurzfristiges und 24 bis 27 langfristiges Fremdkapital, 28 und 29 Eigenkapital.\
Teilt eine Firma diese Bereiche mit eigenen zweistelligen Gruppen feiner auf, gelten ihre Gruppen.

### 5.7 Abstimmungen

| Abstimmung | eine Seite | andere Seite |  |
| --- | ---: | ---: | --- |
| Summe aller Soll-Buchungen = Summe aller Haben-Buchungen | 609’299.75 | 609’299.75 | ✓ |
| Total Aktiven = Total Passiven mit Gewinn | 179’935.15 | 179’935.15 | ✓ |
| Gewinn der Erfolgsrechnung = Gewinn der Bilanz | 25’667.86 | 25’667.86 | ✓ |
| Erträge der Buchhaltung = Ziffern 200 und 910 des Jahres | 145’067.88 | 145’067.88 | ✓ |
| Ziffern 500 und 510 des Jahres = Zahlungen an die ESTV und Schuld am Jahresende | 3’726.29 | 3’726.29 | ✓ |
| Steuer (399) weniger Vorsteuer (479) = 500 und 510 des Jahres | 3’726.29 | 3’726.29 | ✓ |
| Eigenkapital am 1. Januar des Folgejahres = Eröffnung und Gewinn | 85’667.86 | 85’667.86 | ✓ |
| Erfolgskonten am 1. Januar des Folgejahres | 0.00 | 0.00 | ✓ |

Die Umsatzabstimmung verlangt Artikel 128 der Mehrwertsteuerverordnung für jedes Geschäftsjahr; das Modul erstellt sie aus denselben Buchungen.

Als PDF: [Umsatzabstimmung 2027](beispiele/Umsatzabstimmung-2027.pdf), [Kontoblatt 2200 Geschuldete MWST, 2027](beispiele/Kontoblatt-2200-2027.pdf).

| Konto | Buchhaltung CHF | Deklariert (200) CHF | Nicht-Entgelt (900/910) CHF | Nicht deklariert CHF |
| --- | ---: | ---: | ---: | ---: |
| 3200 Handelserlöse | 105’055.38 | 105’055.38 | 0.00 | 0.00 |
| 3400 Dienstleistungserlöse | 39’500.00 | 39’500.00 | 0.00 | 0.00 |
| 6950 Finanzertrag | 12.50 | 12.50 | 0.00 | 0.00 |
| 8100 Betriebsfremder Ertrag | 500.00 | 0.00 | 500.00 | 0.00 |
| **Total** | **145’067.88** | **144’567.88** | **500.00** | **0.00** |
| Gebuchte Umsatzsteuer | 10’287.47 |  |  |  |
| Deklarierte Steuer (399) | 10’287.49 |  |  |  |
| Differenz | 0.02 |  |  |  |

## 6. Variante: Saldosteuersätze

Eine zweite erfundene Firma mit zwei bewilligten Sätzen, 2.1 % für den Handel und 5.3 % für Reparaturen, erstes Halbjahr.\
Bei dieser Methode wird brutto gebucht, die Vorsteuer ist im Satz abgegolten.

| Ziffer |  | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | --- | ---: | ---: | --- |
| 200 | Total der Entgelte | 54’050 + 21’620 + 1’000 | 76’670.00 | 76’670.00 | ✓ |
| 230 | Ausgenommene Leistungen | Kurse | 1’000.00 | 1’000.00 | ✓ |
| 299 | Steuerbarer Gesamtumsatz | 76’670 − 1’000 | 75’670.00 | 75’670.00 | ✓ |
|  | Steuer zum 1. Satz | 54’050 × 2.1 % | 1’135.05 | 1’135.05 | ✓ |
|  | Steuer zum 2. Satz | 21’620 × 5.3 % | 1’145.86 | 1’145.86 | ✓ |
| 399, 500 | Zu bezahlen | 1’135.05 + 1’145.86 | 2’280.91 | 2’280.91 | ✓ |

Als PDF: [MWST-Abrechnung 01.01.2027 – 30.06.2027](beispiele/MWST-Saldosteuersatz-2027-01-01-2027-06-30.pdf).

Nach den Angaben der ESTV geprüft:

|  | erwartet | im Modul |  |
| --- | ---: | ---: | --- |
| Ziffer des 1. Satzes | 323 | 323 | ✓ |
| Ziffer des 2. Satzes | 323 | 323 | ✓ |
| Erträge ohne Zuordnung, nachdem die Abrechnung gebucht ist | 0.00 | 0.00 | ✓ |

Nach der [MWST-Info 12](https://www.swissvat.ch/fileadmin/user_upload/MI_12_20.03.2026.pdf), Ziffer 18.1.4, gehören die Umsätze aller Sätze in Ziffer 323, aufgeteilt in einem Beiblatt; die Abrechnung zeigt dafür je Satz eine Zeile.

## 7. Was die Buchhaltung schützt

- Eine Buchung, deren Soll und Haben nicht gleich sind, wird nicht gespeichert; das prüfen die Software und zusätzlich die Datenbank.
- Ist eine Abrechnung gebucht, lassen sich Tag, Konten, Beträge und Steuercodes der Buchungen dieser Periode nicht mehr ändern, bis die Abrechnung zurückgenommen ist.
- Ein abgeschlossenes Jahr nimmt keine Buchungen mehr an.
- Jede Änderung wird mit Zeitpunkt und Person in der Geschichte festgehalten.

## 8. Automatische Tests

Das Modul hat eigene Tests, die bei jeder Änderung laufen; für diese Fassung liefen 130, davon 130 erfolgreich und 0 fehlgeschlagen.\
Sie decken auch Deutschland und Österreich ab.\
Die Namen sind englisch, wie der Code.

**austria.test.ts**

- Austria's codes: its four rates, the 4.9 % only since July 2026; the other countries' stay as they were
- Bauleistungen received are entered net, their tax owed and deducted at once
- the UVA: Kennzahlen from the codes in euros and cents, the ministry's sums hold, 095 what remains
- a Kennzahl below zero is 0 on the form, its tax a correction in 090 or 067; the payment and the entry stay right
- Austria's balance sheet by the items of the UGB, in its words
- the supply in a triangular deal is in no Kennzahl
- the UVA is due on the 15th of the second month after its period

**bank.test.ts**

- a debit pays a supplier invoice by end-to-end id, then reference, then amount to its IBAN; each invoice once
- an entry already on the account: same amount within five days, the nearest; another account or sign does not count
- rules: the counterparty itself, else the longest pattern found in name or text, of the same direction
- the pattern a movement teaches: its counterparty, else the first words of its text without numbers

**bankCurrency.test.ts**

- a bank movement is booked in the organization's currency: euro in Germany, francs in Switzerland

**changelog.test.mjs**

- every changelog file is in the master, as an NNN-name.sql with changesets by "accounting"
- the changelog creates exactly the manifest permission ids, grants nothing, and the module is licensed and off by default
- the tables live in the plugin's schema
- Row-Level Security comes after the last table: org_isolation_schema runs after every CREATE TABLE

**charts.test.ts**

- the templates by country: SKR03 then SKR04 in Germany, the Einheitskontenrahmen in Austria, the SME chart elsewhere
- SKR03 and SKR04: the same accounts, unique numbers of four digits, each role once, every account in a group
- Austria's Einheitskontenrahmen: unique sorted numbers, each role once, names in four languages, every type as its class says
- an account made for a booking has the type its number has on the chart, not the Swiss one
- the VAT codes proposed in Austria come from its chart; a club's chart without codes keeps the Swiss rule
- the accounts billing starts with are the receivables, a revenue account and the bank of each country's chart

**creditors.test.ts**

- a supplier: a name, a valid IBAN, a payment term up to a year
- a supplier invoice: dates in order, a positive amount, a QR-IBAN only with a QR reference and the other way round
- a Swiss QR bill's code: creditor, address, amount, reference and message
- due day and end-to-end id
- an amount as Switzerland and Germany write it
- a supplier invoice in Germany: the decimal comma, and the organization's currency when none is named

**effective.test.ts**

- the effective method applies from its first day, switched on, with its three accounts
- a code's rate on its day and the accounts it fits
- a sale entered gross is booked net, its output tax on the liability; entered again it is gross
- purchases: input tax per account, netted; exempt sales and lines without a code stay whole; the method off, codes go
- a tax the module knows is taken as it is (not worked out again)
- a module's VAT as a code: output by kind; input by the account's code, else 4 material and the rest investments and operating costs
- the codes proposed when the effective method is chosen
- a booking's accommodation rate is the reduced one where the country has no code for it
- Austria's 13 % and 4.9 % have codes of their own; a country without them books such a line gross
- a sale without VAT to a customer abroad is a service taxed there everywhere, in Germany and Austria one to the EU of its own
- Switzerland's acquisition tax is entered net: deducted in 400 or 405, or a cost of the line and only owed
- Switzerland's codes each have their label, in every language

**effectiveReturn.test.ts**

- a rate's figure: 303, 313, 343 at the rates since 2024, 302, 312, 342 at the ones before
- the form: the consideration from the coded lines, the tax per rate as the form works it out, the input tax as booked
- the period's entry: input tax to the liability, the cents of rounding to the difference account
- the table: the figures in order, 510 for a credit, notes for what lies on no figure and for subsidies
- the UID as eCH-0217 writes it
- the XML: eCH-0217 V2 by the effective method, agreed and net, the figures by element, a credit below zero
- supplies abroad in 221; the acquisition tax in 383 and 399, not in 200, deducted in 400 or 405 or not at all
- the XML is valid against eCH-0217 V2.0.0, with supplies abroad and the acquisition tax and without

**einvoice.test.ts**

- the XML of an e-invoice: as a file, or from a ZUGFeRD PDF
- a supplier invoice filled from it: the supplier by IBAN or name, else a new one
- only VAT of the organization's own country is proposed as input tax

**files.test.ts**

- a name longer than its column takes lines of its own, on every page
- amounts as the organization's country writes them

**finanzonline.test.ts**

- U30: every Kennzahl the return can have fits the schema from July 2026
- U30: a month before July 2026 fits the schema of 2022, an empty one has 000 alone
- U30 is refused without the tax number, without the number of § 6 for box 020, and with a correction
- U13: goods, services, a triangular deal and a credit note fit the schema; an empty statement has no file
- the tax number and the number of § 6 as typed; one left out is not emptied

**germany.test.ts**

- Germany's codes: its rates, the EU's and reverse charge, none of Switzerland's accommodation rate
- reverse charge is entered net and books the tax owed and the input tax at once
- the UStVA: Kennzahlen from the codes, bases in whole euros, 83 what remains
- DATEV: pairs of debit and credit, gross with the tax key, none on automatic accounts, the EXTF header
- DATEV: an automatic account whose own tax is not the line's gets the key 40, its tax a row of its own
- a sale goes to DATEV's account for its tax, from an automatic account with another one only
- the EÜR: income and expenses net, the VAT received and paid, the payments to the Finanzamt
- the data export for a tax audit: index.xml describes the three files, zipped
- the Verfahrensdokumentation: RTF with the facts filled in and the gaps in brackets
- the SKR charts propose Germany's codes; the Swiss rule does not read their numbers
- § 13b UStG: a service of an EU business in 46/47, the other cases in 84/85, both deducted in 67
- DATEV: every automatic account of the chart is known, its own tax takes no key, another line's the key 40
- the EÜR counts what is paid to the Finanzamt on its own accounts, not what moves between them
- a Kleinunternehmer's revenue is on DATEV's account for it
- Germany's balance sheet by the items of the HGB, in its words, the same on SKR03 and SKR04

**ledger.test.ts**

- an entry whose lines do not balance is refused before it reaches the database
- an entry and its lines are written in one statement, with its cause and party
- entries are deleted only by ids or by a cause, never all of them
- an empty list of ids reads no entry
- a new account without a sort comes after the organization's last, in the same statement
- an account another's row still names is in use
- moving: an entry's cause and party follow their rows, and are let go when those stay behind
- a period's VAT is booked once: its return and an entry naming it as cause; a period booked already is refused
- a period without tax is booked without an entry; unbooking deletes its entry first
- only an income account keeps a VAT class

**reports.test.ts**

- a year carries the balance-sheet accounts, starts income and expenses at zero and carries their result into equity
- without an equity account the years before stay apart
- the balance sheet adds up on both sides, this year and the one before
- the income statement: by group, against the budget and the year before, with the result
- the chart as a tree: groups that hold an account, with subtotals, by number; accounts without one last
- the trial balance lists what moved or has a balance; its debits equal its credits
- an account's sheet runs from its balance on 1 January in its own sign, opening entries in that balance
- the journal: a row per line, the number, day and text on the first, the totals
- every report text is there in all four languages, and the columns fill the page
- each cost centre's year: income and expenses of its lines, the rest apart, balance-sheet lines left out
- the cost centres report: each one against its budget, the lines without one, totals that are the year result
- a cost centre's income statement: only its lines, against its own budget and its year before
- the journal shows the lines' cost centres when any has one
- a Swiss balance sheet: receivables and stock are current assets, 14 to 19 fixed assets, the VAT owed and accruals short-term liabilities

**sync.test.ts**

- one entry per cause, its lines netted per account (debits first); no cause or another currency left out
- a payment run: several expense accounts against the credit account
- an account's type from its number on the SME chart
- under the effective method a line is booked net with its code, the tax on its tax account; before its first day gross
- a sale to another member state names the customer's VAT number, never one of the organization's own country
- a VAT number is added to an entry booked without one; one given by hand and the cost centres stay

**texts.test.mjs**

- every language has the same keys and {{placeholders}} as English, none empty
- no key overrides a core text
- every literal t() key in the plugin pages exists (plugin or core)
- the informal form of address: every formal German text has its informal one (or is kept formal on purpose)

**vat.test.ts**

- rates are percentages below 100 with two decimals at most; switched on, the first is above zero
- off, the settings keep their rate; a class is one of the five or none
- the form: 200 taxable and exempt, 289 the exempt deducted, 299 the taxable, the tax per rate; no consideration apart
- one rate and nothing at the second: one line 323; the entry text names the period
- proposed classes: the template's for its numbers, else the fees exempt and donations no consideration
- the return booked is no turnover of its own: its entry's line on the income account 3809 is left out
- a return booked before half a cent went up keeps the tax it was booked with, a new one has it right

**vatChecks.test.ts**

- a booked period of the effective method locks the VAT of its days; before the method, after the period or switched off, nothing is locked
- an entry's VAT: the day, accounts, amounts and codes, gross; its text and cost centres do not count
- the input tax list: by figure, line by line with the entry, a credit note below zero, each figure totalled
- the turnover reconciliation: each income account with what is declared, no consideration and neither; the tax booked against the tax declared
- the acquisition tax deducted is on the input tax list, one not deducted is not

**vatCountry.test.ts**

- the views Books and Vat give their VAT codes the country themselves
- the XML for the ESTV is offered and made in Switzerland only

**zm.test.ts**

- VAT numbers of the member states, as they are typed and as the authorities take them
- an entry's line keeps the customer's VAT number only on a sale to another member state
- Austria: by the period of the UVA, due at the end of the next month
- Germany: by the quarter up to 50,000 euros of goods, whatever the period of the UStVA
- Germany: by the month from the quarter above 50,000 and for the four after it, the services in its last month
- per VAT number and kind, credit notes off, cents cut off; what names no usable number is told
- a triangular deal is marked, apart from the goods supplied to the same customer
- goods billed as a service and moved to the goods account come out as goods
- in a monthly quarter the last month takes the whole quarter's services, the others none

## 9. Grenzen

**Was die Firma selbst erkennen und eintragen muss**

- Export von Waren: Rechnungen aus der Fakturierung ins Ausland stehen in Ziffer 221; für Ziffer 220 braucht es eine Korrekturbuchung.
- Ausgenommene Leistungen an Kundschaft im Ausland, etwa Kurse oder Heilbehandlungen: Auch sie kommen aus der Fakturierung in Ziffer 221; ob die Vorsteuer dafür abziehbar ist, prüft das Modul nicht.
- Bezugsteuer: Das Modul rechnet sie, wenn der Code gewählt ist; es warnt nicht, wenn er bei einer Rechnung aus dem Ausland fehlt.

**Von Hand im Portal zu ergänzen, weil das Modul den Fall nicht kennt**

- Saldosteuersätze: Exporte (220), Leistungen im Ausland (221) und Bezugsteuer (383).
- Option für ausgenommene Leistungen (205), Meldeverfahren (225), Diverses und Wert des Bodens (280).
- Einlageentsteuerung (410), Vorsteuerkorrekturen bei gemischter Verwendung und Eigenverbrauch (415), Kürzung wegen Subventionen (420); bei Subventionen erinnert die Abrechnung daran.
- Entgeltsminderungen (235): Gutschriften, Skonti und Verluste vermindern direkt Ziffer 200, was die ESTV zulässt.
- Vereinnahmte Entgelte: Die effektive Methode rechnet nur nach vereinbarten Entgelten ab.
- Jährliche Abrechnung mit Raten, möglich seit 2025: Das Modul kennt Quartal und Halbjahr.
- Leistungen zu einem früheren Steuersatz, von Hand nach dem Satzwechsel gebucht.
- Mehr als zwei Saldosteuersätze, möglich seit 2025; die Grenzen von 5.024 Millionen Franken Umsatz und 108’000 Franken Steuer prüft das Modul nicht.
- Korrekturabrechnung und Jahresabstimmung als XML; Saldosteuersätze als XML.

**In diesem Dokument nicht geprüft**

- Lohnbuchungen: siehe das [Dokument zum Lohn](../payroll/README.md).
- Bankabgleich, Zahlungsdatei und Lieferantenrechnungen: durch die automatischen Tests abgedeckt, hier nicht vorgerechnet.
- Bewertung, Abschreibungssätze und steuerliche Abgrenzungen: Sie entscheidet die Firma mit ihrer Treuhand.
- Das Speichern in der Datenbank: Das Musterjahr läuft durch dieselben Rechenregeln wie die Anwendung, aber ohne Datenbank und Bildschirm.

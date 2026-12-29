# Wie Apensum in Österreich Buch führt: Umsatzsteuervoranmeldung, Zusammenfassende Meldung, FinanzOnline, mit Beispielen und Belegen

> Noch nicht von einer Fachperson geprüft.

Dieses Dokument zeigt, wie das Buchhaltungsmodul von Apensum österreichische Bücher führt, damit Steuerberaterinnen, Prüfer und Kundinnen es nachprüfen können.\
Es wird aus der Software erzeugt: Jede Zahl in der Spalte „berechnet“ kommt aus dem Modul, das auch die echten Voranmeldungen rechnet; jede Zahl in der Spalte „erwartet“ oder „amtlich“ ist von Hand eingetragen.\
Es ersetzt nicht die Prüfung der eigenen Buchhaltung.

## 1. Ergebnis

Alle 154 Vergleiche stimmen überein.\
Was das Modul nicht kann oder was die Firma selbst entscheiden muss, steht in Kapitel 10.

| Gruppe | Vergleiche | stimmen | weichen ab |
| --- | ---: | ---: | ---: |
| Steuersätze | 4 | 4 | – |
| Umsatzsteuerrichtlinien | 20 | 20 | – |
| Broschüre der Wirtschaftskammer | 4 | 4 | – |
| Fristen | 6 | 6 | – |
| Zusammenfassende Meldung: Beispiele U 13a | 6 | 6 | – |
| Kennzahlen der Voranmeldung | 23 | 23 | – |
| Musterjahr: Voranmeldungen | 39 | 39 | – |
| Musterjahr: Zusammenfassende Meldungen | 4 | 4 | – |
| Musterjahr: Bilanz und Erfolg | 14 | 14 | – |
| Gliederung nach UGB | 6 | 6 | – |
| Bezeichnungen | 1 | 1 | – |
| Schreibweise der Beträge | 1 | 1 | – |
| Musterjahr: Abstimmungen | 8 | 8 | – |
| Kennzahl unter null | 6 | 6 | – |
| Dateien für FinanzOnline: Schema | 6 | 6 | – |
| Dateien für FinanzOnline: Inhalt | 6 | 6 | – |

| Stand |  |
| --- | --- |
| Buchhaltungsmodul | Version `a889ef8` vom 29.12.2026 |
| Automatische Tests | 130 erfolgreich, 0 fehlgeschlagen |
| Grundlagen | [Formular U 30 für 2026](https://formulare.bmf.gv.at/service/formulare/inter-Steuern/pdfs/2026/U30.pdf?open=download), Fassung vom 13.03.2026, und [Ausfüllhilfe U 30a](https://formulare.bmf.gv.at/service/formulare/inter-Steuern/pdfd/2026/U30a.pdf), Fassung vom 20.08.2025; [Ausfüllhilfe U 13a](https://formulare.bmf.gv.at/service/formulare/inter-steuern/pdfd/9999/u13a.pdf), Fassung vom 27.02.2020; [Umsatzsteuerrichtlinien 2000](https://findok.bmf.gv.at/findok/resources/pdf/d80cb89f-423a-476e-9ecf-e7e30a1e4cfa/19969.16.1.pdf), Fassung vom 28.11.2019 (alle Bundesministerium für Finanzen); [Broschüre der Wirtschaftskammer](https://www.wko.at/ooe/steuern/einnahmen-ausgabenrechnung-broschuere.pdf); Umsatzsteuergesetz und Unternehmensgesetzbuch im Rechtsinformationssystem des Bundes |

**Inhalt:** 1 Ergebnis · 2 Steuersätze · 3 Amtliche Rechenbeispiele · 4 Kennzahlen · 5 Ein ganzes Geschäftsjahr mit allen Belegen · 6 Kennzahl unter null · 7 FinanzOnline · 8 Schutz · 9 Automatische Tests · 10 Grenzen

## 2. Steuersätze

|  | amtlich | im Modul |  |
| --- | ---: | ---: | --- |
| Normalsteuersatz, § 10 Abs. 1 | 20 % | 20 % | ✓ |
| Ermäßigter Steuersatz, § 10 Abs. 2 | 10 % | 10 % | ✓ |
| Ermäßigter Steuersatz, § 10 Abs. 3 | 13 % | 13 % | ✓ |
| Lebensmittel nach Anlage 3, § 10 Abs. 1a, seit 1.7.2026 | 4,9 % | 4,9 % | ✓ |

Quelle: [§ 10 UStG](https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10004873&Paragraf=10).\
Bei Buchungen von Hand gilt der Satz am Buchungstag, aus der Fakturierung kommt der Satz der Rechnung mit.

## 3. Amtliche Rechenbeispiele

### 3.1 Umsatzsteuerrichtlinien

Die [Umsatzsteuerrichtlinien 2000](https://findok.bmf.gv.at/findok/resources/pdf/d80cb89f-423a-476e-9ecf-e7e30a1e4cfa/19969.16.1.pdf) (UStR) des Bundesministeriums für Finanzen rechnen Beispiele vor, hier in der Fassung vom 28. November 2019.\
Es gibt neuere Fassungen; die verwendeten Steuersätze von 10, 13 und 20 % gelten weiterhin.\
Die Spalte „erwartet“ ist aus den Richtlinien abgeschrieben, die Spalte „berechnet“ kommt aus dem Modul.

| Fall | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Rz 1369, Halbpension: Beherbergung zu 13 % | 70 € ÷ 1,13 | 61,95 | 61,95 | ✓ |
| Halbpension: Verköstigung zu 10 % | 20 € ÷ 1,1 | 18,18 | 18,18 | ✓ |
| Halbpension: Umsatzsteuer |  | 9,87 | 9,87 | ✓ |
| Rz 1369 ff., Pauschalpreis 130 €: 60 % Beherbergung | 78 € ÷ 1,13 | 69,03 | 69,03 | ✓ |
| Pauschalpreis: 40 % Verköstigung | 52 € ÷ 1,1 | 47,27 | 47,27 | ✓ |
| Pauschalpreis: Umsatzsteuer |  | 13,70 | 13,70 | ✓ |
| Rz 1518, Rechnung mit zwei Steuersätzen: Entgelte | 60 + 100 + 100 + 60 | 320,00 | 320,00 | ✓ |
| Rechnung mit zwei Steuersätzen: Umsatzsteuer | 6 + 10 + 20 + 12 | 48,00 | 48,00 | ✓ |
| Endrechnung nach drei Abschlagszahlungen: Restentgelt | 9.000.000 − 6.500.000 | 2.500.000,00 | 2.500.000,00 | ✓ |
| Endrechnung: Umsatzsteuer darauf | 1.800.000 − 1.300.000 | 500.000,00 | 500.000,00 | ✓ |
| Rz 1737, zu niedrig ausgewiesene Steuer: geschuldet | 2.200 € × 0,166666, amtlich abgeschnitten | 366,66 | 366,67 | ✓ |
| Rz 2383, 3 % Skonto vom Gesamtpreis: Entgelt | 116,40 € ÷ 1,2 | 97,00 | 97,00 | ✓ |
| Skonto vom Gesamtpreis: Umsatzsteuer | 20 % von 97 € | 19,40 | 19,40 | ✓ |
| Rz 2400, Preisnachlassgutschein: Minderung beim Hersteller | 200 € − 60 € | 140,00 | 140,00 | ✓ |
| Gutschein: Verkauf an den Endabnehmer, Entgelt | 2.400 € ÷ 1,2 | 2.000,00 | 2.000,00 | ✓ |
| Rz 2573, Trafik: Umsätze zu 10 % | 22.000 € ÷ 1,1 | 20.000,00 | 20.000,00 | ✓ |
| Trafik: Umsätze zu 20 % | 24.000 € ÷ 1,2 | 20.000,00 | 20.000,00 | ✓ |
| Trafik: steuerbare Umsätze | 10.000 + 20.000 + 20.000 | 50.000,00 | 50.000,00 | ✓ |
| Rz 2953, Hotelaufenthalt um 1.130 €: Entgelt | 1.130 € ÷ 1,13 | 1.000,00 | 1.000,00 | ✓ |
| Hotelaufenthalt, Einkauf um 1.017 €: Vorsteuer | 1.017 € − 900 € | 117,00 | 117,00 | ✓ |

### 3.2 Ein Monat nach der Broschüre der Wirtschaftskammer

Die Broschüre [Die Einnahmen-Ausgaben-Rechnung](https://www.wko.at/ooe/steuern/einnahmen-ausgabenrechnung-broschuere.pdf) der Wirtschaftskammer rechnet auf Seite 23 einen März vor: Einnahmen von 7.200 € und vier Ausgaben mit Vorsteuer.

| Fall | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Umsatz netto, Kennzahl 022 | 7.200 € ÷ 1,2 | 6.000,00 | 6.000,00 | ✓ |
| Umsatzsteuer |  | 1.200,00 | 1.200,00 | ✓ |
| Vorsteuer, Kennzahl 060 | 100 + 20 + 76 + 5 | 201,00 | 201,00 | ✓ |
| Vorauszahlung, Kennzahl 095 | 1.200 − 201 | 999,00 | 999,00 | ✓ |

### 3.3 Fristen

| Fall | erwartet | im Modul |  |
| --- | --- | --- | --- |
| Voranmeldung März (Beispiel der Broschüre) | 15.05.2027 | 15.05.2027 | ✓ |
| Voranmeldung Dezember | 15.02.2028 | 15.02.2028 | ✓ |
| Voranmeldung 2. Quartal | 15.08.2027 | 15.08.2027 | ✓ |
| Zusammenfassende Meldung Jänner | 28.02.2027 | 28.02.2027 | ✓ |
| Zusammenfassende Meldung 1. Quartal | 30.04.2027 | 30.04.2027 | ✓ |
| Zusammenfassende Meldung 4. Quartal | 31.01.2028 | 31.01.2028 | ✓ |

Quellen: die Voranmeldung ist am 15. des zweitfolgenden Monats fällig ([Ausfüllhilfe U 30a](https://formulare.bmf.gv.at/service/formulare/inter-Steuern/pdfd/2026/U30a.pdf)), die Zusammenfassende Meldung am Ende des folgenden Monats ([Ausfüllhilfe U 13a](https://formulare.bmf.gv.at/service/formulare/inter-steuern/pdfd/9999/u13a.pdf)).\
Fällt der Tag auf ein Wochenende oder einen Feiertag, verschiebt sich die Frist auf den nächsten Werktag; das Modul nennt immer den Kalendertag.

### 3.4 Zusammenfassende Meldung

Die [Ausfüllhilfe U 13a](https://formulare.bmf.gv.at/service/formulare/inter-steuern/pdfd/9999/u13a.pdf) zeigt fünf Beispiele, das Ministerium beantwortet außerdem die [Frage nach den Cent](https://www.bmf.gv.at/rechtsnews/steuern-rechtsnews/aktuelle-infos-und-erlaesse/fachinformationen---umsatzsteuer/finanzonline-zm-und-vorsteuerrueckerstattungen-im-eu--ausland.html).

| Beispiel | amtlich | im Modul |  |
| --- | --- | --- | --- |
| 1, Maschine nach Deutschland | DE333333333, Lieferung, 50000 | DE333333333, Lieferung, 50000 | ✓ |
| 2, Verbringen in die eigene Betriebsstätte in Deutschland | DE444444444, Lieferung, 60000 | DE444444444, Lieferung, 60000 | ✓ |
| 3, Dreiecksgeschäft, das Unternehmen ist der erste Lieferer | SE777777777777, Lieferung, 70000 | SE777777777777, Lieferung, 70000 | ✓ |
| 4, Dreiecksgeschäft, das Unternehmen ist der Erwerber | LU99999999, Dreiecksgeschäft, 20000 | LU99999999, Dreiecksgeschäft, 20000 | ✓ |
| 5, Beförderung für ein deutsches Unternehmen | DE555555555, sonstige Leistung, 10000 | DE555555555, sonstige Leistung, 10000 | ✓ |
| Bemessungsgrundlage 2.708.892,75 € | DE333333333, Lieferung, 2708892 | DE333333333, Lieferung, 2708892 | ✓ |

Für Beispiel 4 gibt es einen eigenen Steuercode.\
Eine solche Lieferung steht nur in der Zusammenfassenden Meldung, in keiner Kennzahl der Voranmeldung (UStR Rz 4164 und 4192); den Erwerb dazu (Kennzahl 077) trägt die Firma selbst ein.

## 4. Welcher Geschäftsfall in welche Kennzahl kommt

Die Spalte „amtlich“ folgt dem [Formular U 30 für 2026](https://formulare.bmf.gv.at/service/formulare/inter-Steuern/pdfs/2026/U30.pdf?open=download) in der Fassung vom 13.03.2026 und der [Ausfüllhilfe U 30a](https://formulare.bmf.gv.at/service/formulare/inter-Steuern/pdfd/2026/U30a.pdf).\
Die Spalte „im Modul“ zeigt, wo ein Betrag landet, der mit dem genannten Steuercode gebucht oder aus der Fakturierung übernommen wird.

**Umsätze**

| Geschäftsfall | amtlich | im Modul | bestimmt durch |  |
| --- | ---: | ---: | --- | --- |
| Lieferung oder Leistung zu 20 % | 000, 022 | 000, 022 | Code | ✓ |
| Lieferung oder Leistung zu 10 % | 000, 029 | 000, 029 | Code | ✓ |
| Lieferung oder Leistung zu 13 % | 000, 006 | 000, 006 | Code | ✓ |
| Lebensmittel zu 4,9 % | 000, 124 | 000, 124 | Code | ✓ |
| Warenlieferung an ein Unternehmen im übrigen Gemeinschaftsgebiet | 000, 017 | 000, 017 | Code | ✓ |
| Ausfuhr in ein Drittland | 000, 011 | 000, 011 | Code | ✓ |
| Bauleistung an ein Bauunternehmen (§ 19 Abs. 1a) | 000, 021 | 000, 021 | Code | ✓ |
| Steuerfrei ohne Vorsteuerabzug, zum Beispiel Unterricht | 000, 020 | 000, 020 | Code | ✓ |
| Dienstleistung an ein Unternehmen im übrigen Gemeinschaftsgebiet, dort steuerbar | keine | keine | Code | ✓ |
| Leistung, deren Ort im Drittland liegt | keine | keine | Code | ✓ |
| Lieferung des Erwerbers in einem Dreiecksgeschäft (Art. 25) | keine | keine | Code | ✓ |
| Rechnung für eine Dienstleistung an eine Firma in Deutschland mit UID | keine | keine | Fakturierung | ✓ |
| Rechnung für eine Dienstleistung an eine Firma in den USA | keine | keine | Fakturierung | ✓ |
| Rechnung für eine Dienstleistung an eine Firma in der Schweiz | keine | keine | Fakturierung | ✓ |
| Steuerfreie Rechnung im Inland | 000, 020 | 000, 020 | Fakturierung | ✓ |

**Einkäufe**

| Geschäftsfall | amtlich | im Modul | bestimmt durch |  |
| --- | ---: | ---: | --- | --- |
| Eingangsrechnung mit Vorsteuer, Aufwand | 060 | 060 | Code | ✓ |
| Eingangsrechnung mit Vorsteuer, Anlagevermögen | 060 | 060 | Code | ✓ |
| Innergemeinschaftlicher Erwerb zu 20 % | 070, 072, 065 | 070, 072, 065 | Code | ✓ |
| Innergemeinschaftlicher Erwerb zu 10 % | 070, 073, 065 | 070, 073, 065 | Code | ✓ |
| Innergemeinschaftlicher Erwerb zu 13 % | 070, 008, 065 | 070, 008, 065 | Code | ✓ |
| Innergemeinschaftlicher Erwerb zu 4,9 % | 070, 125, 065 | 070, 125, 065 | Code | ✓ |
| Dienstleistung eines ausländischen Unternehmens (§ 19 Abs. 1 zweiter Satz), zum Beispiel Onlinewerbung aus Irland | 057, 066 | 057, 066 | Code | ✓ |
| Bauleistung eines Subunternehmers (§ 19 Abs. 1a) | 048, 082 | 048, 082 | Code | ✓ |

**Aus der Fakturierung:** Sie unterscheidet nicht zwischen Waren und Dienstleistungen; eine Warenlieferung ins Ausland braucht eine Korrekturbuchung mit dem Code für Kennzahl 017 oder 011.\
Eine Bauleistung mit Übergang der Steuerschuld kommt als steuerfreie Rechnung im Inland an, also in 020, und braucht eine Korrekturbuchung mit dem Code für Kennzahl 021.

## 5. Ein ganzes Geschäftsjahr mit allen Belegen

Eine erfundene Firma, die Muster Bau und Handel GmbH, 2027: Einheitskontenrahmen, Sollbesteuerung, vierteljährliche Voranmeldung.\
63 Buchungen, jede vom Modul in Netto und Steuer aufgeteilt.\
Das Journal enthält sie alle; die Zahlen in den Spalten „Rechnung von Hand“ lassen sich daraus nachrechnen.

Als PDF: [Journal 2027](beispiele/Journal-2027.pdf).

### 5.1 1. Quartal: vier Steuersätze

| Kennzahl |  | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | --- | ---: | ---: | --- |
| 000 | Gesamtbetrag der Lieferungen und sonstigen Leistungen | 20.000 + 1.000 + 5.000 + 1.000 | 27.000,00 | 27.000,00 | ✓ |
| 022 | Zu versteuern mit 20 %, Bemessungsgrundlage | 24.000 ÷ 1,2 | 20.000,00 | 20.000,00 | ✓ |
| 022 | Zu versteuern mit 20 %, Steuer | 20.000 × 20 % | 4.000,00 | 4.000,00 | ✓ |
| 124 | Zu versteuern mit 4,9 %, Bemessungsgrundlage | 1.049 ÷ 1,049 | 1.000,00 | 1.000,00 | ✓ |
| 124 | Zu versteuern mit 4,9 %, Steuer | 1.000 × 4,9 % | 49,00 | 49,00 | ✓ |
| 029 | Zu versteuern mit 10 %, Bemessungsgrundlage | 5.500 ÷ 1,1 | 5.000,00 | 5.000,00 | ✓ |
| 029 | Zu versteuern mit 10 %, Steuer | 5.000 × 10 % | 500,00 | 500,00 | ✓ |
| 006 | Zu versteuern mit 13 %, Bemessungsgrundlage | 1.130 ÷ 1,13 | 1.000,00 | 1.000,00 | ✓ |
| 006 | Zu versteuern mit 13 %, Steuer | 1.000 × 13 % | 130,00 | 130,00 | ✓ |
| 060 | Gesamtbetrag der Vorsteuern | 2.000 + 400 | 2.400,00 | 2.400,00 | ✓ |
| 095 | Vorauszahlung oder Überschuss | 4.000 + 49 + 500 + 130 − 2.400 | 2.279,00 | 2.279,00 | ✓ |

Als PDF: [Umsatzsteuervoranmeldung 01.01.2027 – 31.03.2027](beispiele/UVA-2027-01-01-2027-03-31.pdf); für FinanzOnline: [XML](beispiele/UVA-2027-01-01-2027-03-31.xml).

### 5.2 2. Quartal: EU, Ausfuhr, Bauleistungen, Gutschrift

| Kennzahl |  | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | --- | ---: | ---: | --- |
| 000 | Gesamtbetrag der Lieferungen und sonstigen Leistungen | 4.000 + 8.000 + 24.000 + 24.000 | 60.000,00 | 60.000,00 | ✓ |
| 021 | Davon Übergang der Steuerschuld auf den Leistungsempfänger (§ 19) | Rechnung 1007 | 4.000,00 | 4.000,00 | ✓ |
| 011 | Davon steuerfreie Ausfuhrlieferungen | Rechnung 1006 | 8.000,00 | 8.000,00 | ✓ |
| 017 | Davon steuerfreie innergemeinschaftliche Lieferungen | Rechnung 1003 | 24.000,00 | 24.000,00 | ✓ |
| 022 | Zu versteuern mit 20 %, Bemessungsgrundlage | 25.000 − 1.000 | 24.000,00 | 24.000,00 | ✓ |
| 022 | Zu versteuern mit 20 %, Steuer | 24.000 × 20 % | 4.800,00 | 4.800,00 | ✓ |
| 057 | Steuerschuld für Leistungen aus dem Ausland (§ 19 Abs. 1 zweiter Satz) | Irland, 1.000 × 20 % | 200,00 | 200,00 | ✓ |
| 048 | Steuerschuld für Bauleistungen (§ 19 Abs. 1a) | Subunternehmer, 2.000 × 20 % | 400,00 | 400,00 | ✓ |
| 070 | Gesamtbetrag der innergemeinschaftlichen Erwerbe | Niederlande | 6.000,00 | 6.000,00 | ✓ |
| 072 | Innergemeinschaftliche Erwerbe zu 20 %, Bemessungsgrundlage | Niederlande | 6.000,00 | 6.000,00 | ✓ |
| 072 | Innergemeinschaftliche Erwerbe zu 20 %, Steuer | 6.000 × 20 % | 1.200,00 | 1.200,00 | ✓ |
| 060 | Gesamtbetrag der Vorsteuern | 6.000 ÷ 6 | 1.000,00 | 1.000,00 | ✓ |
| 065 | Vorsteuern aus dem innergemeinschaftlichen Erwerb | wie Kennzahl 072 | 1.200,00 | 1.200,00 | ✓ |
| 066 | Vorsteuern zur Steuerschuld für Leistungen aus dem Ausland | wie Kennzahl 057 | 200,00 | 200,00 | ✓ |
| 082 | Vorsteuern zur Steuerschuld für Bauleistungen | wie Kennzahl 048 | 400,00 | 400,00 | ✓ |
| 095 | Vorauszahlung oder Überschuss | 4.800 + 200 + 400 + 1.200 − 1.000 − 1.200 − 200 − 400 | 3.800,00 | 3.800,00 | ✓ |

Als PDF: [Umsatzsteuervoranmeldung 01.04.2027 – 30.06.2027](beispiele/UVA-2027-04-01-2027-06-30.pdf); für FinanzOnline: [XML](beispiele/UVA-2027-04-01-2027-06-30.xml).

### 5.3 3. Quartal: Vorsteuerüberschuss, steuerfreie Umsätze, PKW

| Kennzahl |  | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | --- | ---: | ---: | --- |
| 000 | Gesamtbetrag der Lieferungen und sonstigen Leistungen | 65.000 + 1.200 + 10.000 | 76.200,00 | 76.200,00 | ✓ |
| 017 | Davon steuerfreie innergemeinschaftliche Lieferungen | 30.000 + 35.000 | 65.000,00 | 65.000,00 | ✓ |
| 020 | Davon übrige steuerfreie Umsätze ohne Vorsteuerabzug | Unterricht | 1.200,00 | 1.200,00 | ✓ |
| 022 | Zu versteuern mit 20 %, Bemessungsgrundlage | 12.000 ÷ 1,2 | 10.000,00 | 10.000,00 | ✓ |
| 022 | Zu versteuern mit 20 %, Steuer | 10.000 × 20 % | 2.000,00 | 2.000,00 | ✓ |
| 060 | Gesamtbetrag der Vorsteuern | 6.000 + 200, für den PKW nichts | 6.200,00 | 6.200,00 | ✓ |
| 095 | Vorauszahlung oder Überschuss | 2.000 − 6.200 | −4.200,00 | −4.200,00 | ✓ |

Als PDF: [Umsatzsteuervoranmeldung 01.07.2027 – 30.09.2027](beispiele/UVA-2027-07-01-2027-09-30.pdf); für FinanzOnline: [XML](beispiele/UVA-2027-07-01-2027-09-30.xml).

### 5.4 4. Quartal: Rundung

| Kennzahl |  | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | --- | ---: | ---: | --- |
| 000 | Gesamtbetrag der Lieferungen und sonstigen Leistungen | 60.000 + 3 × 16,66 | 60.049,98 | 60.049,98 | ✓ |
| 022 | Zu versteuern mit 20 %, Bemessungsgrundlage | 60.000 + 3 × 16,66 | 60.049,98 | 60.049,98 | ✓ |
| 022 | Zu versteuern mit 20 %, Steuer | 60.049,98 × 20 % = 12.009,996 | 12.010,00 | 12.010,00 | ✓ |
| 060 | Gesamtbetrag der Vorsteuern | 60 + 1.600 | 1.660,00 | 1.660,00 | ✓ |
| 095 | Vorauszahlung oder Überschuss | 12.010 − 1.660 | 10.350,00 | 10.350,00 | ✓ |

Als PDF: [Umsatzsteuervoranmeldung 01.10.2027 – 31.12.2027](beispiele/UVA-2027-10-01-2027-12-31.pdf); für FinanzOnline: [XML](beispiele/UVA-2027-10-01-2027-12-31.xml).

Die Bemessungsgrundlagen stehen in Euro und Cent, die Steuer rechnet das Modul auf ihre Summe.\
Im vierten Quartal sind auf den Rechnungen 12.009,99 € Steuer ausgewiesen, die Voranmeldung rechnet 12.010,00 €; den einen Cent bucht das Modul mit der Voranmeldung auf das Konto 4800.\
Die Dienstleistungen für Firmen in Frankreich und in den USA stehen in keiner Kennzahl; der Entwurf nennt ihre Summe in einer eigenen Zeile.

### 5.5 Zusammenfassende Meldungen

Wer die Voranmeldung vierteljährlich abgibt, gibt auch die Zusammenfassende Meldung vierteljährlich ab.\
Gemeldet werden volle Euro.

| Zeitraum | erwartet | im Modul |  |
| --- | --- | --- | --- |
| 01.01.2027 – 31.03.2027 | nichts zu melden, fällig 30.04.2027 | nichts zu melden, fällig 30.04.2027 | ✓ |
| 01.04.2027 – 30.06.2027 | DE333333333 L 24000; FR12345678901 S 3500, fällig 31.07.2027 | DE333333333 L 24000; FR12345678901 S 3500, fällig 31.07.2027 | ✓ |
| 01.07.2027 – 30.09.2027 | BE0123456789 L 35000; DE333333333 L 30000; FR12345678901 S 1000, fällig 31.10.2027 | BE0123456789 L 35000; DE333333333 L 30000; FR12345678901 S 1000, fällig 31.10.2027 | ✓ |
| 01.10.2027 – 31.12.2027 | nichts zu melden, fällig 31.01.2028 | nichts zu melden, fällig 31.01.2028 | ✓ |

L steht für Lieferungen, S für sonstige Leistungen. Als PDF und als Datei:

- [Zusammenfassende Meldung 01.04.2027 – 30.06.2027](beispiele/ZM-2027-04-01-2027-06-30.pdf), für FinanzOnline [XML](beispiele/ZM-2027-04-01-2027-06-30.xml)
- [Zusammenfassende Meldung 01.07.2027 – 30.09.2027](beispiele/ZM-2027-07-01-2027-09-30.pdf), für FinanzOnline [XML](beispiele/ZM-2027-07-01-2027-09-30.xml)

### 5.6 Bilanz und Gewinn- und Verlustrechnung

Als PDF: [Bilanz zum 31.12.2027](beispiele/Bilanz-2027.pdf), [Gewinn- und Verlustrechnung 2027](beispiele/Gewinn-und-Verlustrechnung-2027.pdf), [Saldenliste 2027](beispiele/Saldenliste-2027.pdf).

**Bilanz zum 31.12.2027**

| Konto | 31.12.2027 | 31.12.2026 |
| --- | ---: | ---: |
| **Aktiva** |  |  |
| **A. Anlagevermögen** | **61.500,00** | **0,00** |
| &nbsp;&nbsp;&nbsp;0600 Betriebs- und Geschäftsausstattung | 28.500,00 | 0,00 |
| &nbsp;&nbsp;&nbsp;0620 Büromaschinen, EDV-Anlagen | 10.500,00 | 0,00 |
| &nbsp;&nbsp;&nbsp;0630 PKW und Kombis | 22.500,00 | 0,00 |
| **B. Umlaufvermögen** | **162.101,67** | **0,00** |
| &nbsp;&nbsp;&nbsp;2000 Forderungen aus Lieferungen und Leistungen | 72.000,00 | 0,00 |
| &nbsp;&nbsp;&nbsp;2700 Kassa | 59,97 | 0,00 |
| &nbsp;&nbsp;&nbsp;2800 Bank | 90.041,70 | 0,00 |
| **C. Rechnungsabgrenzungsposten** | **1.000,00** | **0,00** |
| &nbsp;&nbsp;&nbsp;2900 Aktive Rechnungsabgrenzungsposten | 1.000,00 | 0,00 |
| **Summe Aktiva** | **224.601,67** | **0,00** |
| **Passiva** |  |  |
| **A. Eigenkapital** | **162.651,67** | **0,00** |
| &nbsp;&nbsp;&nbsp;9000 Gezeichnetes Kapital | 25.000,00 | 0,00 |
| &nbsp;&nbsp;&nbsp;9880 Gewinn- und Verlustvortrag | 5.000,00 | 0,00 |
| &nbsp;&nbsp;&nbsp;Jahresergebnis | 132.651,67 | 0,00 |
| **B. Rückstellungen** | **2.000,00** | **0,00** |
| &nbsp;&nbsp;&nbsp;3040 Sonstige Rückstellungen | 2.000,00 | 0,00 |
| **C. Verbindlichkeiten** | **59.950,00** | **0,00** |
| &nbsp;&nbsp;&nbsp;3150 Verbindlichkeiten gegenüber Kreditinstituten | 40.000,00 | 0,00 |
| &nbsp;&nbsp;&nbsp;3300 Verbindlichkeiten aus Lieferungen und Leistungen | 9.600,00 | 0,00 |
| &nbsp;&nbsp;&nbsp;3500 Umsatzsteuer | 10.350,00 | 0,00 |
| **Summe Passiva** | **224.601,67** | **0,00** |

**Gewinn- und Verlustrechnung 2027**

| Konto | Ist 2027 |
| --- | ---: |
| **4 Betriebliche Erträge** | **230.251,67** |
| &nbsp;&nbsp;&nbsp;4000 Umsatzerlöse | 114.049,98 |
| &nbsp;&nbsp;&nbsp;4010 Umsatzerlöse 10 % USt | 5.000,00 |
| &nbsp;&nbsp;&nbsp;4020 Umsatzerlöse 13 % USt | 1.000,00 |
| &nbsp;&nbsp;&nbsp;4030 Umsatzerlöse 4,9 % USt | 1.000,00 |
| &nbsp;&nbsp;&nbsp;4050 Steuerfreie Umsatzerlöse | 1.200,00 |
| &nbsp;&nbsp;&nbsp;4060 Innergemeinschaftliche Lieferungen | 89.000,00 |
| &nbsp;&nbsp;&nbsp;4070 Ausfuhrlieferungen | 8.000,00 |
| &nbsp;&nbsp;&nbsp;4080 Leistungen an Unternehmer in der EU | 4.501,70 |
| &nbsp;&nbsp;&nbsp;4085 Übrige im Ausland steuerbare Leistungen | 2.500,00 |
| &nbsp;&nbsp;&nbsp;4090 Umsatzerlöse mit Übergang der Steuerschuld | 4.000,00 |
| &nbsp;&nbsp;&nbsp;4800 Übrige sonstige betriebliche Erträge | −0,01 |
| **Summe Erträge** | **230.251,67** |
| **Aufwendungen** |  |
| **5 Materialaufwand und bezogene Herstellungsleistungen** | **33.000,00** |
| &nbsp;&nbsp;&nbsp;5000 Wareneinsatz | 31.000,00 |
| &nbsp;&nbsp;&nbsp;5700 Bezogene Herstellungsleistungen | 2.000,00 |
| **6 Personalaufwand** | **43.600,00** |
| &nbsp;&nbsp;&nbsp;6200 Gehälter | 36.000,00 |
| &nbsp;&nbsp;&nbsp;6500 Gesetzlicher Sozialaufwand | 7.600,00 |
| **7 Abschreibungen und sonstige betriebliche Aufwendungen** | **19.800,00** |
| &nbsp;&nbsp;&nbsp;7000 Abschreibungen auf das Anlagevermögen | 4.500,00 |
| &nbsp;&nbsp;&nbsp;7400 Miet- und Pachtaufwand | 12.000,00 |
| &nbsp;&nbsp;&nbsp;7600 Büromaterial und Drucksorten | 300,00 |
| &nbsp;&nbsp;&nbsp;7650 Werbung und Repräsentation | 1.000,00 |
| &nbsp;&nbsp;&nbsp;7750 Beratung und Prüfung | 2.000,00 |
| **8 Finanzergebnis, Steuern vom Einkommen und vom Ertrag** | **1.200,00** |
| &nbsp;&nbsp;&nbsp;8310 Zinsen und ähnliche Aufwendungen | 1.200,00 |
| **Summe Aufwendungen** | **97.600,00** |
| **Jahresergebnis (Gewinn)** | **132.651,67** |

Von Hand nachgerechnet:

| Fall | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Bank 2800 | 60.000 Eröffnung, alle Zahlungen des Jahres | 90.041,70 | 90.041,70 | ✓ |
| Kassa 2700 | 3 × 19,99 | 59,97 | 59,97 | ✓ |
| Forderungen 2000 | Rechnung 1011 | 72.000,00 | 72.000,00 | ✓ |
| Lagereinrichtung 0600 | 30.000 − 1.500 | 28.500,00 | 28.500,00 | ✓ |
| Büromaschinen 0620 | 10.000 + 2.000 − 1.500 | 10.500,00 | 10.500,00 | ✓ |
| PKW 0630 | 24.000 − 1.500, mit der Umsatzsteuer | 22.500,00 | 22.500,00 | ✓ |
| Verbindlichkeiten 3300 | Lieferant D | 9.600,00 | 9.600,00 | ✓ |
| Umsatzsteuer 3500 | Kennzahl 095 des 4. Quartals | 10.350,00 | 10.350,00 | ✓ |
| Vorsteuer 2500 | mit den Voranmeldungen verrechnet | 0,00 | 0,00 | ✓ |
| Wareneinsatz 5000 | 10.000 + 6.000 + 5.000 + 2.000 + 8.000 | 31.000,00 | 31.000,00 | ✓ |
| Summe Erträge | 114.049,98 + 7.000 + 89.000 + 8.000 + 4.501,70 + 2.500 + 4.000 + 1.200 − 0,01 | 230.251,67 | 230.251,67 | ✓ |
| Summe Aufwendungen | 31.000 + 2.000 + 1.000 + 300 + 12.000 + 43.600 + 1.200 + 4.500 + 2.000 | 97.600,00 | 97.600,00 | ✓ |
| Jahresüberschuss | 230.251,67 − 97.600 | 132.651,67 | 132.651,67 | ✓ |
| Bilanzsumme | 90.041,70 + 59,97 + 72.000 + 28.500 + 10.500 + 22.500 + 1.000 | 224.601,67 | 224.601,67 | ✓ |

Ertragsteuern sind nicht gebucht; sie gehören in den Jahresabschluss.

**Gliederung nach dem Unternehmensgesetzbuch**

[§ 198 UGB](https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10001702&Paragraf=198) verlangt, Anlagevermögen, Umlaufvermögen, Eigenkapital, Rückstellungen, Verbindlichkeiten und Rechnungsabgrenzungsposten gesondert auszuweisen; [§ 224 UGB](https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10001702&Paragraf=224) ordnet sie für Kapitalgesellschaften.\
Geprüft wird, ob die Bilanz des Moduls den Posten mit dieser Summe als eigene Zeile zeigt.

| Posten | Rechnung von Hand | Summe | im Modul |  |
| --- | --- | ---: | --- | --- |
| Anlagevermögen | 28.500 + 10.500 + 22.500 | 61.500,00 | eigene Zeile | ✓ |
| Umlaufvermögen | 90.041,70 + 59,97 + 72.000 | 162.101,67 | eigene Zeile | ✓ |
| Rechnungsabgrenzungsposten | Miete im Voraus | 1.000,00 | eigene Zeile | ✓ |
| Eigenkapital | 30.000 + 132.651,67 | 162.651,67 | eigene Zeile | ✓ |
| Rückstellungen | Jahresabschluss | 2.000,00 | eigene Zeile | ✓ |
| Verbindlichkeiten | 40.000 + 9.600 + 10.350 | 59.950,00 | eigene Zeile | ✓ |

Das Modul ordnet jedes Konto nach seiner Nummer und Art einem Posten zu.\
Aktive latente Steuern und die passive Rechnungsabgrenzung haben eigene Zeilen, sobald es sie gibt; im Musterjahr kommen sie nicht vor.\
Die weitere Unterteilung nach § 224 UGB (römische und arabische Ziffern) macht das Modul nicht, siehe Kapitel 10.

| Bezeichnung | nach [§ 193 UGB](https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10001702&Paragraf=193) | im Modul |  |
| --- | --- | --- | --- |
| Aufwendungen und Erträge des Jahres | Gewinn- und Verlustrechnung 2027 | Gewinn- und Verlustrechnung 2027 | ✓ |

| Betrag in den PDFs | wie beim [Ministerium](https://www.bmf.gv.at/rechtsnews/steuern-rechtsnews/aktuelle-infos-und-erlaesse/fachinformationen---umsatzsteuer/finanzonline-zm-und-vorsteuerrueckerstattungen-im-eu--ausland.html) | im Modul |  |
| --- | --- | --- | --- |
| 2708892,75 | 2.708.892,75 | 2.708.892,75 | ✓ |

**Kontenrahmen**

Alle 66 Konten im Modul wurden am 28.12.2026 einzeln mit dem Österreichischen Einheitskontenrahmen (Fachgutachten KFS/BW 6) verglichen.\
Jede Nummer liegt im Bereich, den das Fachgutachten für diese Kontenart vorsieht; dort hat sie drei Stellen, im Modul eine vierte.

### 5.7 Abstimmungen

| Abstimmung | eine Seite | andere Seite |  |
| --- | ---: | ---: | --- |
| Summe aller Soll-Buchungen = Summe aller Haben-Buchungen | 762.940,47 | 762.940,47 | ✓ |
| Summe Aktiva = Summe Passiva mit Jahresüberschuss | 224.601,67 | 224.601,67 | ✓ |
| Kennzahlen 022, 124, 029 und 006 = 000 − 021 − (011 + 017 + 020), wie im Formular | 121.049,98 | 121.049,98 | ✓ |
| Kennzahlen 072, 125, 073 und 008 = 070, wie im Formular | 6.000,00 | 6.000,00 | ✓ |
| Kennzahlen 095 des Jahres = Zahlungen, Rückzahlung und Schuld am Jahresende | 12.229,00 | 12.229,00 | ✓ |
| Kennzahl 017 des Jahres = Lieferungen der Zusammenfassenden Meldungen | 89.000,00 | 89.000,00 | ✓ |
| Dienstleistungen in der EU laut Konto 4080, je Quartal ohne Cent = sonstige Leistungen der Meldungen | 4.500,00 | 4.500,00 | ✓ |
| Gewinnvortrag am 1. Jänner des Folgejahres = Vortrag und Jahresüberschuss | 137.651,67 | 137.651,67 | ✓ |

## 6. Wenn eine Kennzahl unter null fällt

Übersteigen Gutschriften die Umsätze eines Zeitraums, ist in der Kennzahl null einzutragen und der negative Betrag als Berichtigung der Steuer zu erfassen: Umsatzsteuer in 090, Vorsteuer in 067 ([Ausfüllhilfe U 30a](https://formulare.bmf.gv.at/service/formulare/inter-Steuern/pdfd/2026/U30a.pdf)).\
Das Beispiel: eine Gutschrift an einen Kunden über 1.200 € zu 20 %, ein Verkauf über 5.500 € zu 10 % und eine Gutschrift eines Lieferanten über 600 € zu 20 %.

| Fall | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Kennzahl 022, Bemessungsgrundlage | null statt −1.000 | 0,00 | 0,00 | ✓ |
| Kennzahl 090, Berichtigung der Umsatzsteuer | −1.000 × 20 % | −200,00 | −200,00 | ✓ |
| Kennzahl 029, Steuer | 5.000 × 10 % | 500,00 | 500,00 | ✓ |
| Kennzahl 060 | null statt −100 | 0,00 | 0,00 | ✓ |
| Kennzahl 067, Berichtigung der Vorsteuer | −500 × 20 % | −100,00 | −100,00 | ✓ |
| Kennzahl 095 | 500 − 200 + 100 | 400,00 | 400,00 | ✓ |

Eine Datei für FinanzOnline schreibt das Modul in diesem Fall nicht, weil die Beschreibung der Datei nicht sagt, welches Vorzeichen dort gilt; die Voranmeldung ist dann von Hand einzugeben.

## 7. Dateien für FinanzOnline

Jede Datei des Musterjahres wird gegen das [Schema des Bundesministeriums für Finanzen](https://www.bmf.gv.at/services/finanzonline/informationen-fuer-softwarehersteller/softwarehersteller-erklarungen-und-antraege.html) geprüft, für die Voranmeldung in der Fassung ab Juli 2026.

| Datei | erwartet | Prüfung |  |
| --- | --- | --- | --- |
| [UVA-2027-01-01-2027-03-31.xml](beispiele/UVA-2027-01-01-2027-03-31.xml) | gültig | gültig | ✓ |
| [UVA-2027-04-01-2027-06-30.xml](beispiele/UVA-2027-04-01-2027-06-30.xml) | gültig | gültig | ✓ |
| [UVA-2027-07-01-2027-09-30.xml](beispiele/UVA-2027-07-01-2027-09-30.xml) | gültig | gültig | ✓ |
| [UVA-2027-10-01-2027-12-31.xml](beispiele/UVA-2027-10-01-2027-12-31.xml) | gültig | gültig | ✓ |
| [ZM-2027-04-01-2027-06-30.xml](beispiele/ZM-2027-04-01-2027-06-30.xml) | gültig | gültig | ✓ |
| [ZM-2027-07-01-2027-09-30.xml](beispiele/ZM-2027-07-01-2027-09-30.xml) | gültig | gültig | ✓ |

**Inhalt der Dateien**

| Datei | von Hand | in der Datei |  |
| --- | --- | --- | --- |
| Voranmeldung 1. Quartal | 000: 27000.00, 022: 20000.00, 124: 1000.00, 029: 5000.00, 006: 1000.00, 060: 2400.00 | 000: 27000.00, 022: 20000.00, 124: 1000.00, 029: 5000.00, 006: 1000.00, 060: 2400.00 | ✓ |
| Voranmeldung 2. Quartal | 000: 60000.00, 021: 4000.00, 011: 8000.00, 017: 24000.00, 022: 24000.00, 057: 200.00, 048: 400.00, 070: 6000.00, 072: 6000.00, 060: 1000.00, 065: 1200.00, 066: 200.00, 082: 400.00 | 000: 60000.00, 021: 4000.00, 011: 8000.00, 017: 24000.00, 022: 24000.00, 057: 200.00, 048: 400.00, 070: 6000.00, 072: 6000.00, 060: 1000.00, 065: 1200.00, 066: 200.00, 082: 400.00 | ✓ |
| Voranmeldung 3. Quartal | 000: 76200.00, 017: 65000.00, 020: 1200.00, 022: 10000.00, 060: 6200.00 | 000: 76200.00, 017: 65000.00, 020: 1200.00, 022: 10000.00, 060: 6200.00 | ✓ |
| Voranmeldung 4. Quartal | 000: 60049.98, 022: 60049.98, 060: 1660.00 | 000: 60049.98, 022: 60049.98, 060: 1660.00 | ✓ |
| Meldung 2. Quartal | DE333333333 24000, FR12345678901 3500 sonstige Leistung | DE333333333 24000, FR12345678901 3500 sonstige Leistung | ✓ |
| Meldung 3. Quartal | BE0123456789 35000, DE333333333 30000, FR12345678901 1000 sonstige Leistung | BE0123456789 35000, DE333333333 30000, FR12345678901 1000 sonstige Leistung | ✓ |

Bei Umsätzen und Erwerben steht in der Datei die Bemessungsgrundlage; Steuer und Kennzahl 095 rechnet FinanzOnline selbst.\
Hochgeladen wurde bisher keine dieser Dateien.

## 8. Was die Buchhaltung schützt

- Eine Buchung, deren Soll und Haben nicht gleich sind, wird nicht gespeichert; das prüfen die Software und zusätzlich die Datenbank.
- Buchungen lassen sich bis zu einem Tag festschreiben; danach sind sie nicht mehr zu ändern oder zu löschen, und die Festschreibung lässt sich nur nach vorn verschieben.
- Ist eine Voranmeldung gebucht, lassen sich Tag, Konten, Beträge und Steuercodes der Buchungen dieses Zeitraums nicht mehr ändern, bis die Voranmeldung zurückgenommen ist.
- Ein abgeschlossenes Jahr nimmt keine Buchungen mehr an.
- Jede Änderung wird mit Zeitpunkt und Person in der Historie festgehalten.

## 9. Automatische Tests

Das Modul hat eigene Tests, die bei jeder Änderung laufen; für diese Fassung liefen 130, davon 130 erfolgreich und 0 fehlgeschlagen.\
Die Dateien mit den Tests für Österreich sind hier genannt; die Namen sind englisch, wie der Code.

**austria.test.ts**

- Austria's codes: its four rates, the 4.9 % only since July 2026; the other countries' stay as they were
- Bauleistungen received are entered net, their tax owed and deducted at once
- the UVA: Kennzahlen from the codes in euros and cents, the ministry's sums hold, 095 what remains
- a Kennzahl below zero is 0 on the form, its tax a correction in 090 or 067; the payment and the entry stay right
- Austria's balance sheet by the items of the UGB, in its words
- the supply in a triangular deal is in no Kennzahl
- the UVA is due on the 15th of the second month after its period

**charts.test.ts**

- the templates by country: SKR03 then SKR04 in Germany, the Einheitskontenrahmen in Austria, the SME chart elsewhere
- SKR03 and SKR04: the same accounts, unique numbers of four digits, each role once, every account in a group
- Austria's Einheitskontenrahmen: unique sorted numbers, each role once, names in four languages, every type as its class says
- an account made for a booking has the type its number has on the chart, not the Swiss one
- the VAT codes proposed in Austria come from its chart; a club's chart without codes keeps the Swiss rule
- the accounts billing starts with are the receivables, a revenue account and the bank of each country's chart

**finanzonline.test.ts**

- U30: every Kennzahl the return can have fits the schema from July 2026
- U30: a month before July 2026 fits the schema of 2022, an empty one has 000 alone
- U30 is refused without the tax number, without the number of § 6 for box 020, and with a correction
- U13: goods, services, a triangular deal and a credit note fit the schema; an empty statement has no file
- the tax number and the number of § 6 as typed; one left out is not emptied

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

## 10. Grenzen

**Kennzahlen, die das Modul nicht kennt und die in FinanzOnline von Hand zu ergänzen sind**

- 001: Eigenverbrauch.
- 061 und 083: Einfuhrumsatzsteuer.
- 032 und 089: Übergang der Steuerschuld bei Schrott, Abfallstoffen und den weiteren Fällen der Betrugsbekämpfungsverordnung; 044 und 087: Sicherungseigentum, Vorbehaltseigentum und Zwangsversteigerung.
- 016: Umsätze der Kleinunternehmer; 019: Grundstücksumsätze; ohne Korrektur stehen sie in 020.
- 012, 015 und 018: Lohnveredelung, weitere Umsätze mit Vorsteuerabzug, Fahrzeuglieferungen ohne UID.
- 037 und 088: der Satz von 19 % in Jungholz und Mittelberg; 052 und 007: Zusatzsteuer der Land- und Forstwirtschaft.
- 056: zu Unrecht ausgewiesene Steuer und ähnliche Fälle.
- 071, 076 und 077: seltene Fälle beim innergemeinschaftlichen Erwerb, darunter der Erwerb in einem Dreiecksgeschäft (077).
- 062, 063 und 064: nicht abzugsfähige Vorsteuer, Berichtigung nach § 12 Abs. 10 und 11, neue Fahrzeuge.

**Was die Firma selbst erkennen und eintragen muss**

- Warenlieferungen ins Ausland und Bauleistungen mit Übergang der Steuerschuld aus der Fakturierung: Korrekturbuchung mit dem passenden Code.
- Leistungen aus dem Ausland, Bauleistungen und innergemeinschaftlicher Erwerb: Das Modul rechnet die Steuer, wenn der Code gewählt ist; es warnt nicht, wenn er fehlt.
- PKW und Kombis: Das Konto schlägt keinen Vorsteuercode vor; ob ein Fahrzeug doch zum Abzug berechtigt (zum Beispiel ein Fiskal-LKW), entscheidet die Firma.
- Welche Lebensmittel unter 4,9 % fallen, bestimmt Anlage 3 des UStG; das Modul prüft es nicht.
- Zeitpunkt: Rechnungen zählen am Rechnungsdatum; bei der Sollbesteuerung entsteht die Steuer mit Ablauf des Monats der Leistung, höchstens einen Monat später, wenn die Rechnung später ausgestellt wird, und bei Anzahlungen mit der Zahlung.
- Istbesteuerung: Es gilt der Buchungstag; wer Rechnungen vor der Zahlung bucht, muss selbst auf den Zahlungstag umstellen.
- Bewirtung, Repräsentation und private Nutzung: Der nicht abziehbare Teil wird nicht ausgeschieden.

**Bilanz und Gewinn- und Verlustrechnung**

- Die Bilanz zeigt die Hauptposten nach § 224 UGB, nicht die weitere Unterteilung; die Gewinn- und Verlustrechnung ist nach Konten gegliedert, nicht nach § 231 UGB.
- Diese Gliederung gilt für Bücher im Einheitskontenrahmen, deren Ergebnisvortrag auf 9880 liegt; andere Kontenpläne werden nach ihren eigenen Gruppen gegliedert.
- Ein Bankkonto mit Minussaldo bleibt auf der Aktivseite, ein Kunde mit Guthaben bei den Forderungen; negatives Eigenkapital wird nicht eigens bezeichnet.

**Nicht vorhanden**

- Einnahmen-Ausgaben-Rechnung und Beilage E 1a.
- Umsatzsteuer-Jahreserklärung (U 1), Körperschaft- und Einkommensteuererklärung, E-Bilanz, Anhang und Einreichung beim Firmenbuch.
- Übermittlung an FinanzOnline: Das Modul liefert Entwürfe und Dateien zum Hochladen.
- Registrierkasse mit Signatur nach der Registrierkassensicherheitsverordnung.
- Ein Datenexport für die Betriebsprüfung; Journal, Kontoblätter und Saldenliste gibt es als Excel und CSV.

**In diesem Dokument nicht geprüft**

- Die Umsatzsteuerrichtlinien in ihrer neuesten Fassung.
- Bankabgleich, Zahlungsdatei und E-Rechnungen: durch die automatischen Tests abgedeckt, hier nicht vorgerechnet.
- Das Speichern in der Datenbank: Das Musterjahr läuft durch dieselben Rechenregeln wie die Anwendung, aber ohne Datenbank und Bildschirm.

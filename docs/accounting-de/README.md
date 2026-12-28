# Wie Apensum in Deutschland Buch führt: Umsatzsteuer, EÜR, DATEV, mit Beispielen und Belegen

> Noch nicht von einer Fachperson geprüft.

Dieses Dokument zeigt, wie das Buchhaltungsmodul von Apensum deutsche Bücher führt, damit Steuerberaterinnen, Prüfer und Kundinnen es nachprüfen können.\
Es wird aus der Software erzeugt: Jede Zahl in der Spalte „berechnet“ kommt aus dem Modul, das auch die echten Voranmeldungen rechnet; jede Zahl in der Spalte „erwartet“ oder „amtlich“ ist von Hand eingetragen.\
Es ersetzt nicht die Prüfung der eigenen Buchhaltung.

## 1. Ergebnis

Alle 187 Vergleiche stimmen überein.\
Was das Modul nicht kann oder was die Firma selbst entscheiden muss, steht in Kapitel 11.

| Gruppe | Vergleiche | stimmen | weichen ab |
| --- | ---: | ---: | ---: |
| Steuersätze | 4 | 4 | – |
| Rechenbeispiele der Finanzverwaltung | 11 | 11 | – |
| Zusammenfassende Meldung: Fristen | 7 | 7 | – |
| Kennzahlen der Voranmeldung | 18 | 18 | – |
| Musterjahr: Voranmeldungen | 31 | 31 | – |
| Musterjahr: Zusammenfassende Meldungen | 8 | 8 | – |
| Importdatei der Zusammenfassenden Meldung | 5 | 5 | – |
| Musterjahr: Bilanz und Erfolg | 13 | 13 | – |
| Gliederung nach HGB | 10 | 10 | – |
| Bezeichnungen | 1 | 1 | – |
| Musterjahr: Abstimmungen | 6 | 6 | – |
| Musterjahr im SKR04 | 16 | 16 | – |
| Einnahmenüberschussrechnung | 10 | 10 | – |
| DATEV: Zeilen | 7 | 7 | – |
| DATEV: Datei zurückgelesen | 27 | 27 | – |
| DATEV: weitere Automatikkonten | 6 | 6 | – |
| Kontenrahmen | 2 | 2 | – |
| Datenexport für die Betriebsprüfung | 5 | 5 | – |

| Stand |  |
| --- | --- |
| Buchhaltungsmodul | Version `655a4e4` vom 28.12.2026 |
| Automatische Tests | 129 erfolgreich, 0 fehlgeschlagen |
| Grundlagen | [Vordruckmuster und Anleitung zur Umsatzsteuer-Voranmeldung 2027](https://www.bundesfinanzministerium.de/Content/DE/Downloads/BMF_Schreiben/Steuerarten/Umsatzsteuer/2026-12-22-vordruckmuster-USt-voranmeldung-2027.pdf?__blob=publicationFile&v=5) (Bundesfinanzministerium, 22.12.2026), Umsatzsteuer-Anwendungserlass im Umsatzsteuer-Handbuch 2024, [Anlage EÜR 2025](https://www.steuerschroeder.de/blog/wp-content/uploads/2025/09/2025-08-29-anlage-EUER-2025.pdf), [Benutzeranleitung ZM-Import](https://download.elster.de/bop/importsheet/Benutzeranleitung_ZM_Import.pdf), [DATEV-Kontenrahmen für 2026](https://www.datev.de/web/de/shop/produkt-details/kontenrahmen-datev-skr-03-11174) |

**Inhalt:** 1 Ergebnis · 2 Steuersätze · 3 Rechenbeispiele der Finanzverwaltung · 4 Kennzahlen · 5 Ein ganzes Geschäftsjahr mit allen Belegen · 6 Einnahmenüberschussrechnung · 7 DATEV · 8 Betriebsprüfung · 9 Schutz · 10 Automatische Tests · 11 Grenzen

## 2. Steuersätze

|  | amtlich | im Modul |  |
| --- | ---: | ---: | --- |
| Regelsteuersatz | 19 % | 19 % | ✓ |
| Ermäßigter Steuersatz | 7 % | 7 % | ✓ |
| Regelsteuersatz, 1.7. bis 31.12.2020 | 16 % | 16 % | ✓ |
| Ermäßigter Steuersatz, 1.7. bis 31.12.2020 | 5 % | 5 % | ✓ |

Quelle: [§ 12 UStG](https://www.gesetze-im-internet.de/ustg_1980/__12.html); die Sätze von 2020 nennt die [Anleitung zur Umsatzsteuer-Voranmeldung 2027](https://www.bundesfinanzministerium.de/Content/DE/Downloads/BMF_Schreiben/Steuerarten/Umsatzsteuer/2026-12-22-vordruckmuster-USt-voranmeldung-2027.pdf?__blob=publicationFile&v=5) zu Zeile 46.\
Bei Buchungen von Hand gilt der Satz am Buchungstag, aus der Fakturierung kommt der Satz der Rechnung mit.\
Den Nullsteuersatz für Photovoltaikanlagen (§ 12 Abs. 3 UStG) kennt das Modul nicht, siehe Kapitel 11.

## 3. Rechenbeispiele der Finanzverwaltung

Der Umsatzsteuer-Anwendungserlass (UStAE) rechnet Beispiele vor.\
Die Spalte „erwartet“ ist daraus abgeschrieben, die Spalte „berechnet“ kommt aus dem Modul.

| Fall | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | ---: | ---: | --- |
| [Abschnitt 17.1](https://usth.bundesfinanzministerium.de/usth/2024/A-Umsatzsteuergesetz/V-Besteuerung/Paragraf-17/inhalt.html): Lieferung, Entgelt | Forderung 11.900 € | 10.000,00 | 10.000,00 | ✓ |
| Lieferung, Steuer | 19 % | 1.900,00 | 1.900,00 | ✓ |
| Forderung teilweise uneinbringlich, Steuer | nur 8.925 € eingegangen, 2.975 € verloren | 1.425,00 | 1.425,00 | ✓ |
| [Abschnitt 17.2](https://usth.bundesfinanzministerium.de/usth/2024/A-Umsatzsteuergesetz/V-Besteuerung/Paragraf-17/inhalt.html): Vorsteuer des Zwischenhändlers | Rechnung über 1.190 € | 190,00 | 190,00 | ✓ |
| Preisnachlassgutschein, Steuer des Herstellers | 190 € − 19 € | 171,00 | 171,00 | ✓ |
| Verkauf an den Endabnehmer, Entgelt | 2.380 € ÷ 1,19 | 2.000,00 | 2.000,00 | ✓ |
| Verkauf an den Endabnehmer, Steuer |  | 380,00 | 380,00 | ✓ |
| [Abschnitt 13.7](https://usth.bundesfinanzministerium.de/usth/2024/A-Umsatzsteuergesetz/IV-Steuer-und-Vorsteuer/Paragraf-13/inhalt.html): Steuer in der Rechnung | 238 € mit 19 % | 38,00 | 38,00 | ✓ |
| [Abschnitt 15.2c](https://usth.bundesfinanzministerium.de/usth/2024/A-Umsatzsteuergesetz/IV-Steuer-und-Vorsteuer/Paragraf-15/inhalt.html): Trennwand, Vorsteuer | 1.000 € zzgl. 190 € | 190,00 | 190,00 | ✓ |
| Anbau, Vorsteuer | 50.000 € zzgl. 9.500 € | 9.500,00 | 9.500,00 | ✓ |
| [Abschnitt 10.5](https://usth.bundesfinanzministerium.de/usth/2024/A-Umsatzsteuergesetz/III-Bemessungsgrundlagen/Paragraf-10/inhalt.html): Forderungskauf mit Option, Steuer | 1.190.000 € × 19 % | 226.100,00 | 226.100,00 | ✓ |

Im Beispiel zu Abschnitt 17.1 bleibt die Steuer in Kennzahl 81 richtig; die zusätzliche Angabe in Kennzahl 50 macht das Modul nicht, siehe Kapitel 11.

### 3.1 Abgabefrist der Zusammenfassenden Meldung

Beispiel aus [Abschnitt 18a.2](https://usth.bundesfinanzministerium.de/usth/2024/A-Umsatzsteuergesetz/V-Besteuerung/Paragraf-18a/inhalt.html): Ein Maschinenhersteller liefert im Januar für 20.000 € nach Belgien, im Februar für 35.000 € nach Belgien und für 50.000 € nach Frankreich.\
Er muss die Umsätze beider Monate bis zum 25. März melden.

| Fall | erwartet | im Modul |  |
| --- | --- | --- | --- |
| Meldung Januar, fällig | 25.03.2027 | 25.03.2027 | ✓ |
| Meldung Februar, fällig | 25.03.2027 | 25.03.2027 | ✓ |
| Summe Januar | 20.000,00 | 20.000,00 | ✓ |
| Summe Februar | 85.000,00 | 85.000,00 | ✓ |
| Genau 50.000 € im Quartal: vierteljährlich, Meldungen im Jahr | 4 | 4 | ✓ |
| Keine Lieferungen, 1. Quartal fällig | 25.04.2027 | 25.04.2027 | ✓ |
| Vier Quartale nach einer Überschreitung noch monatlich, Meldungen im Folgejahr | 12 | 12 | ✓ |

## 4. Welcher Geschäftsfall in welche Kennzahl kommt

Die Spalte „amtlich“ folgt dem [Vordruckmuster 2027 und seiner Anleitung](https://www.bundesfinanzministerium.de/Content/DE/Downloads/BMF_Schreiben/Steuerarten/Umsatzsteuer/2026-12-22-vordruckmuster-USt-voranmeldung-2027.pdf?__blob=publicationFile&v=5) des Bundesfinanzministeriums.\
Die Spalte „im Modul“ zeigt, wo ein Betrag landet, der mit dem genannten Steuercode gebucht oder aus der Fakturierung übernommen wird.

**Umsätze**

| Geschäftsfall | amtlich | im Modul | bestimmt durch |  |
| --- | ---: | ---: | --- | --- |
| Lieferung oder Leistung zu 19 % | 81 | 81 | Code | ✓ |
| Lieferung oder Leistung zu 7 % | 86 | 86 | Code | ✓ |
| Warenlieferung an ein Unternehmen im übrigen Gemeinschaftsgebiet | 41 | 41 | Code | ✓ |
| Sonstige Leistung an ein Unternehmen im übrigen Gemeinschaftsgebiet | 21 | 21 | Code | ✓ |
| Ausfuhr in ein Drittland | 43 | 43 | Code | ✓ |
| Leistung, deren Ort im Drittland liegt | 45 | 45 | Code | ✓ |
| Steuerfrei ohne Vorsteuerabzug, zum Beispiel Unterricht | 48 | 48 | Code | ✓ |
| Rechnung für eine Dienstleistung an eine Firma in Frankreich mit USt-IdNr. | 21 | 21 | Fakturierung, Konto 8336 | ✓ |
| Rechnung für eine Dienstleistung an eine Firma in den USA | 45 | 45 | Fakturierung, Konto 8338 | ✓ |
| Rechnung für eine Dienstleistung an eine Firma in der Schweiz | 45 | 45 | Fakturierung, Konto 8338 | ✓ |
| Steuerfreie Rechnung im Inland | 48 | 48 | Fakturierung, Konto 8100 | ✓ |

**Einkäufe**

| Geschäftsfall | amtlich | im Modul | bestimmt durch |  |
| --- | ---: | ---: | --- | --- |
| Eingangsrechnung mit Vorsteuer, Aufwand | 66 | 66 | Code | ✓ |
| Eingangsrechnung mit Vorsteuer, Anlagevermögen | 66 | 66 | Code | ✓ |
| Innergemeinschaftlicher Erwerb zu 19 % | 89, 61 | 89, 61 | Code | ✓ |
| Innergemeinschaftlicher Erwerb zu 7 % | 93, 61 | 93, 61 | Code | ✓ |
| Dienstleistung eines Unternehmens aus dem übrigen Gemeinschaftsgebiet (§ 13b Abs. 1), zum Beispiel Onlinewerbung aus Irland | 46, 47, 67 | 46, 47, 67 | Code § 13b EU | ✓ |
| Dienstleistung eines Unternehmens aus einem Drittland (§ 13b Abs. 2 Nr. 1), zum Beispiel Software aus den USA | 84, 85, 67 | 84, 85, 67 | Code § 13b übrige Fälle | ✓ |
| Bauleistung an ein Bauunternehmen (§ 13b Abs. 2 Nr. 4) | 84, 85, 67 | 84, 85, 67 | Code § 13b übrige Fälle | ✓ |

Bei § 13b wählt die Firma zwischen zwei Codes: einem für Leistungen von Unternehmen aus dem übrigen Gemeinschaftsgebiet (46 und 47) und einem für die übrigen Fälle (84 und 85).\
Umsätze nach dem Grunderwerbsteuergesetz (73 und 74) haben keinen eigenen Code, siehe Kapitel 11.

**Waren aus der Fakturierung:** Sie unterscheidet nicht zwischen Waren und Dienstleistungen; eine Warenlieferung ins Ausland braucht eine Korrekturbuchung mit dem Code für Kennzahl 41 oder 43.

## 5. Ein ganzes Geschäftsjahr mit allen Belegen

Eine erfundene Firma, die Muster Handel GmbH, 2027: DATEV-Kontenrahmen SKR03, Soll-Versteuerung, vierteljährliche Voranmeldung.\
56 Buchungen, jede vom Modul in Netto und Steuer aufgeteilt.\
Das Journal enthält sie alle; die Zahlen in den Spalten „Rechnung von Hand“ lassen sich daraus nachrechnen.

Als PDF: [Journal 2027](beispiele/Journal-2027.pdf).

### 5.1 1. Quartal: zwei Steuersätze

| Kennzahl |  | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | --- | ---: | ---: | --- |
| 81 | Steuerpflichtige Umsätze zum Steuersatz von 19 %, Bemessungsgrundlage | 23.800 ÷ 1,19 | 20.000,00 | 20.000,00 | ✓ |
| 81 | Steuerpflichtige Umsätze zum Steuersatz von 19 %, Steuer | 20.000 × 19 % | 3.800,00 | 3.800,00 | ✓ |
| 86 | Steuerpflichtige Umsätze zum Steuersatz von 7 %, Bemessungsgrundlage | 5.350 ÷ 1,07 | 5.000,00 | 5.000,00 | ✓ |
| 86 | Steuerpflichtige Umsätze zum Steuersatz von 7 %, Steuer | 5.000 × 7 % | 350,00 | 350,00 | ✓ |
| 66 | Vorsteuer aus Rechnungen anderer Unternehmer | 1.900 + 380 | 2.280,00 | 2.280,00 | ✓ |
| 83 | Vorauszahlung oder Überschuss | 3.800 + 350 − 2.280 | 1.870,00 | 1.870,00 | ✓ |

Als PDF: [Umsatzsteuer-Voranmeldung 01.01.2027 – 31.03.2027](beispiele/UStVA-2027-01-01-2027-03-31.pdf).

### 5.2 2. Quartal: EU, Ausfuhr, Gutschrift

| Kennzahl |  | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | --- | ---: | ---: | --- |
| 81 | Steuerpflichtige Umsätze zum Steuersatz von 19 %, Bemessungsgrundlage | 25.000 − 1.000 | 24.000,00 | 24.000,00 | ✓ |
| 81 | Steuerpflichtige Umsätze zum Steuersatz von 19 %, Steuer | 24.000 × 19 % | 4.560,00 | 4.560,00 | ✓ |
| 41 | Innergemeinschaftliche Lieferungen (mit USt-IdNr.) | Rechnung 1003 | 24.000,00 | 24.000,00 | ✓ |
| 21 | Nicht steuerbare sonstige Leistungen (§ 18b UStG) | Rechnung 1004, ohne Cent | 3.500,00 | 3.500,00 | ✓ |
| 43 | Weitere steuerfreie Umsätze mit Vorsteuerabzug | Rechnung 1006 | 8.000,00 | 8.000,00 | ✓ |
| 89 | Innergemeinschaftliche Erwerbe zum Steuersatz von 19 %, Bemessungsgrundlage | Niederlande | 6.000,00 | 6.000,00 | ✓ |
| 89 | Innergemeinschaftliche Erwerbe zum Steuersatz von 19 %, Steuer | 6.000 × 19 % | 1.140,00 | 1.140,00 | ✓ |
| 46 | Leistungen von EU-Unternehmern (§ 13b Abs. 1 UStG) | Irland | 1.000,00 | 1.000,00 | ✓ |
| 47 | Leistungen von EU-Unternehmern (§ 13b Abs. 1 UStG), Steuer | 1.000 × 19 % | 190,00 | 190,00 | ✓ |
| 66 | Vorsteuer aus Rechnungen anderer Unternehmer | 5.950 ÷ 119 × 19 | 950,00 | 950,00 | ✓ |
| 61 | Vorsteuer aus innergemeinschaftlichem Erwerb | wie Kennzahl 89 | 1.140,00 | 1.140,00 | ✓ |
| 67 | Vorsteuer aus Leistungen nach § 13b UStG | wie Kennzahl 47 | 190,00 | 190,00 | ✓ |
| 83 | Vorauszahlung oder Überschuss | 4.560 + 1.140 + 190 − 950 − 1.140 − 190 | 3.610,00 | 3.610,00 | ✓ |

Als PDF: [Umsatzsteuer-Voranmeldung 01.04.2027 – 30.06.2027](beispiele/UStVA-2027-04-01-2027-06-30.pdf).

### 5.3 3. Quartal: Vorsteuerüberschuss, steuerfreie und nicht steuerbare Umsätze

| Kennzahl |  | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | --- | ---: | ---: | --- |
| 81 | Steuerpflichtige Umsätze zum Steuersatz von 19 %, Bemessungsgrundlage | 11.900 ÷ 1,19 | 10.000,00 | 10.000,00 | ✓ |
| 81 | Steuerpflichtige Umsätze zum Steuersatz von 19 %, Steuer | 10.000 × 19 % | 1.900,00 | 1.900,00 | ✓ |
| 41 | Innergemeinschaftliche Lieferungen (mit USt-IdNr.) | 30.000 + 35.000 | 65.000,00 | 65.000,00 | ✓ |
| 21 | Nicht steuerbare sonstige Leistungen (§ 18b UStG) | 1.000,90 ohne Cent | 1.000,00 | 1.000,00 | ✓ |
| 45 | Übrige nicht steuerbare Umsätze (Leistungsort nicht im Inland) | Beratung USA | 2.500,00 | 2.500,00 | ✓ |
| 48 | Steuerfreie Umsätze ohne Vorsteuerabzug | Unterricht | 1.200,00 | 1.200,00 | ✓ |
| 66 | Vorsteuer aus Rechnungen anderer Unternehmer | 5.700 + 140 | 5.840,00 | 5.840,00 | ✓ |
| 83 | Vorauszahlung oder Überschuss | 1.900 − 5.840 | −3.940,00 | −3.940,00 | ✓ |

Als PDF: [Umsatzsteuer-Voranmeldung 01.07.2027 – 30.09.2027](beispiele/UStVA-2027-07-01-2027-09-30.pdf).

### 5.4 4. Quartal: Rundung

| Kennzahl |  | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | --- | ---: | ---: | --- |
| 81 | Steuerpflichtige Umsätze zum Steuersatz von 19 %, Bemessungsgrundlage | 60.000 + 3 × 16,76 = 60.050,28, ohne Cent | 60.050,00 | 60.050,00 | ✓ |
| 81 | Steuerpflichtige Umsätze zum Steuersatz von 19 %, Steuer | 60.050 × 19 % | 11.409,50 | 11.409,50 | ✓ |
| 66 | Vorsteuer aus Rechnungen anderer Unternehmer | 57 + 1.520 | 1.577,00 | 1.577,00 | ✓ |
| 83 | Vorauszahlung oder Überschuss | 11.409,50 − 1.577 | 9.832,50 | 9.832,50 | ✓ |

Als PDF: [Umsatzsteuer-Voranmeldung 01.10.2027 – 31.12.2027](beispiele/UStVA-2027-10-01-2027-12-31.pdf).

Der Vordruck nimmt die Bemessungsgrundlagen in vollen Euro und rechnet die Steuer darauf.\
Im vierten Quartal sind auf den Rechnungen 11.409,57 € Steuer ausgewiesen, der Vordruck rechnet 11.409,50 €; die 0,07 € bucht das Modul mit der Voranmeldung auf das Konto 2700.

### 5.5 Zusammenfassende Meldungen

Bis 50.000 € Warenlieferungen im Quartal wird vierteljährlich gemeldet, darüber monatlich.\
Im August überschreitet die Firma die Grenze: Juli und August sind zusammen bis zum 25. September zu melden, danach gilt der Monat, auch im vierten Quartal.\
Die Dienstleistungen kommen dann in die Meldung für den letzten Monat des Quartals.\
Fällt der 25. auf ein Wochenende oder einen Feiertag, verschiebt sich die Frist auf den nächsten Werktag; das Modul nennt immer den 25.

| Zeitraum | erwartet | im Modul |  |
| --- | --- | --- | --- |
| 01.01.2027 – 31.03.2027 | nichts zu melden, fällig 25.04.2027 | nichts zu melden, fällig 25.04.2027 | ✓ |
| 01.04.2027 – 30.06.2027 | ATU12345678 S 3500; FR12345678901 L 24000, fällig 25.07.2027 | ATU12345678 S 3500; FR12345678901 L 24000, fällig 25.07.2027 | ✓ |
| 01.07.2027 – 31.07.2027 | FR12345678901 L 30000, fällig 25.09.2027 | FR12345678901 L 30000, fällig 25.09.2027 | ✓ |
| 01.08.2027 – 31.08.2027 | BE0123456789 L 35000, fällig 25.09.2027 | BE0123456789 L 35000, fällig 25.09.2027 | ✓ |
| 01.09.2027 – 30.09.2027 | ATU12345678 S 1000, fällig 25.10.2027 | ATU12345678 S 1000, fällig 25.10.2027 | ✓ |
| 01.10.2027 – 31.10.2027 | nichts zu melden, fällig 25.11.2027 | nichts zu melden, fällig 25.11.2027 | ✓ |
| 01.11.2027 – 30.11.2027 | nichts zu melden, fällig 25.12.2027 | nichts zu melden, fällig 25.12.2027 | ✓ |
| 01.12.2027 – 31.12.2027 | nichts zu melden, fällig 25.01.2028 | nichts zu melden, fällig 25.01.2028 | ✓ |

Als PDF und als Importdatei:

- [Zusammenfassende Meldung 01.04.2027 – 30.06.2027](beispiele/ZM-2027-04-01-2027-06-30.pdf) ([CSV](beispiele/ZM-2027-04-01-2027-06-30.csv))
- [Zusammenfassende Meldung 01.07.2027 – 31.07.2027](beispiele/ZM-2027-07-01-2027-07-31.pdf) ([CSV](beispiele/ZM-2027-07-01-2027-07-31.csv))
- [Zusammenfassende Meldung 01.08.2027 – 31.08.2027](beispiele/ZM-2027-08-01-2027-08-31.pdf) ([CSV](beispiele/ZM-2027-08-01-2027-08-31.csv))
- [Zusammenfassende Meldung 01.09.2027 – 30.09.2027](beispiele/ZM-2027-09-01-2027-09-30.pdf) ([CSV](beispiele/ZM-2027-09-01-2027-09-30.csv))

Der Aufbau der Importdatei nach der [Benutzeranleitung zum ZM-Import](https://download.elster.de/bop/importsheet/Benutzeranleitung_ZM_Import.pdf) und ihrem Beispiel, Version 3.0:

| Zeile | erwartet | im Modul |  |
| --- | --- | --- | --- |
| 1, Version | #v3.0 | #v3.0 | ✓ |
| 2, Fassung | #ve3.2.1 | #ve3.2.1 | ✓ |
| 3, Spalten | Umsatzsteuer- Identifikationsnummer ( USt-IdNr. ),Summe (Euro),Art der Leistung | Umsatzsteuer- Identifikationsnummer ( USt-IdNr. ),Summe (Euro),Art der Leistung | ✓ |
| 4, Dienstleistung | ATU12345678,3500,S | ATU12345678,3500,S | ✓ |
| 5, Warenlieferung | FR12345678901,24000,L | FR12345678901,24000,L | ✓ |

### 5.6 Bilanz und Gewinn- und Verlustrechnung

Als PDF: [Bilanz zum 31.12.2027](beispiele/Bilanz-2027.pdf), [Gewinn- und Verlustrechnung 2027](beispiele/Gewinn-und-Verlustrechnung-2027.pdf), [Saldenliste 2027](beispiele/Saldenliste-2027.pdf).

**Bilanz zum 31.12.2027**

| Konto | 31.12.2027 | 31.12.2026 |
| --- | ---: | ---: |
| **Aktiva** |  |  |
| **A. Anlagevermögen** | **38.416,67** | **0,00** |
| &nbsp;&nbsp;&nbsp;0320 Pkw | 27.916,67 | 0,00 |
| &nbsp;&nbsp;&nbsp;0420 Büroeinrichtung | 10.500,00 | 0,00 |
| **B. Umlaufvermögen** | **182.504,55** | **0,00** |
| &nbsp;&nbsp;&nbsp;1000 Kasse | 59,85 | 0,00 |
| &nbsp;&nbsp;&nbsp;1200 Bank | 111.044,70 | 0,00 |
| &nbsp;&nbsp;&nbsp;1400 Forderungen aus Lieferungen und Leistungen | 71.400,00 | 0,00 |
| **Summe Aktiva** | **220.921,22** | **0,00** |
| **Passiva** |  |  |
| **A. Eigenkapital** | **159.568,72** | **0,00** |
| &nbsp;&nbsp;&nbsp;0800 Gezeichnetes Kapital | 25.000,00 | 0,00 |
| &nbsp;&nbsp;&nbsp;0860 Gewinnvortrag vor Verwendung | 5.000,00 | 0,00 |
| &nbsp;&nbsp;&nbsp;Jahresergebnis | 129.568,72 | 0,00 |
| **B. Rückstellungen** | **2.000,00** | **0,00** |
| &nbsp;&nbsp;&nbsp;0970 Sonstige Rückstellungen | 2.000,00 | 0,00 |
| **C. Verbindlichkeiten** | **59.352,50** | **0,00** |
| &nbsp;&nbsp;&nbsp;0630 Verbindlichkeiten gegenüber Kreditinstituten | 40.000,00 | 0,00 |
| &nbsp;&nbsp;&nbsp;1600 Verbindlichkeiten aus Lieferungen und Leistungen | 9.520,00 | 0,00 |
| &nbsp;&nbsp;&nbsp;1770 Umsatzsteuer | 9.832,50 | 0,00 |
| **Summe Passiva** | **220.921,22** | **0,00** |

**Gewinn- und Verlustrechnung 2027**

| Konto | Ist 2027 |
| --- | ---: |
| **Erträge** |  |
| **2 Abgrenzungskonten** | **0,07** |
| &nbsp;&nbsp;&nbsp;2700 Sonstige betriebliche Erträge | 0,07 |
| **8 Erlöskonten** | **224.251,98** |
| &nbsp;&nbsp;&nbsp;8100 Steuerfreie Umsätze § 4 Nr. 8 ff. UStG | 1.200,00 |
| &nbsp;&nbsp;&nbsp;8120 Steuerfreie Umsätze § 4 Nr. 1a UStG (Ausfuhr) | 8.000,00 |
| &nbsp;&nbsp;&nbsp;8125 Steuerfreie innergemeinschaftliche Lieferungen | 89.000,00 |
| &nbsp;&nbsp;&nbsp;8300 Erlöse 7 % USt | 5.000,00 |
| &nbsp;&nbsp;&nbsp;8336 Sonstige Leistungen an EU-Unternehmer (§ 18b UStG) | 4.501,70 |
| &nbsp;&nbsp;&nbsp;8338 Im Drittland steuerbare Leistungen | 2.500,00 |
| &nbsp;&nbsp;&nbsp;8400 Erlöse 19 % USt | 114.050,28 |
| **Summe Erträge** | **224.252,05** |
| **Aufwendungen** |  |
| **2 Abgrenzungskonten** | **1.200,00** |
| &nbsp;&nbsp;&nbsp;2100 Zinsen und ähnliche Aufwendungen | 1.200,00 |
| **3 Wareneingangs- und Bestandskonten** | **31.000,00** |
| &nbsp;&nbsp;&nbsp;3300 Wareneingang 7 % Vorsteuer | 2.000,00 |
| &nbsp;&nbsp;&nbsp;3400 Wareneingang 19 % Vorsteuer | 29.000,00 |
| **4 Betriebliche Aufwendungen** | **62.483,33** |
| &nbsp;&nbsp;&nbsp;4120 Gehälter | 36.000,00 |
| &nbsp;&nbsp;&nbsp;4130 Gesetzliche soziale Aufwendungen | 7.600,00 |
| &nbsp;&nbsp;&nbsp;4210 Miete | 12.000,00 |
| &nbsp;&nbsp;&nbsp;4600 Werbekosten | 1.000,00 |
| &nbsp;&nbsp;&nbsp;4830 Abschreibungen auf Sachanlagen | 3.583,33 |
| &nbsp;&nbsp;&nbsp;4930 Bürobedarf | 300,00 |
| &nbsp;&nbsp;&nbsp;4955 Buchführungskosten | 2.000,00 |
| **Summe Aufwendungen** | **94.683,33** |
| **Jahresergebnis (Gewinn)** | **129.568,72** |

Von Hand nachgerechnet:

| Fall | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Bank 1200 | 60.000 Eröffnung, alle Zahlungen des Jahres | 111.044,70 | 111.044,70 | ✓ |
| Kasse 1000 | 3 × 19,95 | 59,85 | 59,85 | ✓ |
| Forderungen 1400 | Rechnung 1010 | 71.400,00 | 71.400,00 | ✓ |
| Pkw 0320 | 30.000 − 2.083,33 | 27.916,67 | 27.916,67 | ✓ |
| Büroeinrichtung 0420 | 10.000 + 2.000 − 1.500 | 10.500,00 | 10.500,00 | ✓ |
| Verbindlichkeiten 1600 | Lieferant D | 9.520,00 | 9.520,00 | ✓ |
| Umsatzsteuer 1770 | Kennzahl 83 des 4. Quartals | 9.832,50 | 9.832,50 | ✓ |
| Vorsteuer 1570 | mit den Voranmeldungen verrechnet | 0,00 | 0,00 | ✓ |
| Wareneingang 3400 | 10.000 + 6.000 + 5.000 + 8.000 | 29.000,00 | 29.000,00 | ✓ |
| Summe Erträge | 114.050,28 + 5.000 + 89.000 + 4.501,70 + 8.000 + 1.200 + 2.500 + 0,07 | 224.252,05 | 224.252,05 | ✓ |
| Summe Aufwendungen | 29.000 + 2.000 + 12.000 + 43.600 + 1.000 + 300 + 1.200 + 3.583,33 + 2.000 | 94.683,33 | 94.683,33 | ✓ |
| Jahresüberschuss | 224.252,05 − 94.683,33 | 129.568,72 | 129.568,72 | ✓ |
| Bilanzsumme | 111.044,70 + 59,85 + 71.400 + 27.916,67 + 10.500 | 220.921,22 | 220.921,22 | ✓ |

Ertragsteuern sind nicht gebucht; sie gehören in den Jahresabschluss.

**Gliederung nach dem Handelsgesetzbuch**

[§ 247 HGB](https://www.gesetze-im-internet.de/hgb/__247.html) verlangt von allen Kaufleuten, Anlagevermögen, Umlaufvermögen, Eigenkapital und Schulden gesondert auszuweisen; [§ 266 HGB](https://www.gesetze-im-internet.de/hgb/__266.html) trennt bei Kapitalgesellschaften zusätzlich Rückstellungen und Verbindlichkeiten.\
Geprüft wird, ob die Bilanz des Moduls den Posten mit dieser Summe als eigene Zeile zeigt.

| Posten | Rechnung von Hand | Summe | SKR03 |  | SKR04 |  |
| --- | --- | ---: | --- | --- | --- | --- |
| Anlagevermögen | 27.916,67 + 10.500 | 38.416,67 | eigene Zeile | ✓ | eigene Zeile | ✓ |
| Umlaufvermögen | 111.044,70 + 59,85 + 71.400 | 182.504,55 | eigene Zeile | ✓ | eigene Zeile | ✓ |
| Eigenkapital | 30.000 + 129.568,72 | 159.568,72 | eigene Zeile | ✓ | eigene Zeile | ✓ |
| Rückstellungen | Jahresabschluss | 2.000,00 | eigene Zeile | ✓ | eigene Zeile | ✓ |
| Verbindlichkeiten | 40.000 + 9.520 + 9.832,50 | 59.352,50 | eigene Zeile | ✓ | eigene Zeile | ✓ |

Das Modul ordnet jedes Konto nach seiner Nummer und Art einem Posten zu, in beiden Kontenrahmen gleich.\
Rechnungsabgrenzungsposten, latente Steuern und Sonderposten haben eigene Zeilen, sobald es sie gibt; im Musterjahr kommen sie nicht vor.\
Die weitere Unterteilung nach § 266 HGB (römische und arabische Ziffern) macht das Modul nicht, siehe Kapitel 11.

| Bezeichnung | nach [§ 242 HGB](https://www.gesetze-im-internet.de/hgb/__242.html) | im Modul |  |
| --- | --- | --- | --- |
| Aufwendungen und Erträge des Jahres | Gewinn- und Verlustrechnung 2027 | Gewinn- und Verlustrechnung 2027 | ✓ |

### 5.7 Abstimmungen

| Abstimmung | eine Seite | andere Seite |  |
| --- | ---: | ---: | --- |
| Summe aller Soll-Buchungen = Summe aller Haben-Buchungen | 719.819,75 | 719.819,75 | ✓ |
| Summe Aktiva = Summe Passiva mit Jahresüberschuss | 220.921,22 | 220.921,22 | ✓ |
| Kennzahlen 83 des Jahres = Zahlungen, Erstattung und Schuld am Jahresende | 11.372,50 | 11.372,50 | ✓ |
| Kennzahl 41 des Jahres = Warenlieferungen der Zusammenfassenden Meldungen | 89.000,00 | 89.000,00 | ✓ |
| Kennzahl 21 des Jahres = Dienstleistungen der Zusammenfassenden Meldungen | 4.500,00 | 4.500,00 | ✓ |
| Eigenkapital am 1. Januar des Folgejahres = Vortrag und Jahresüberschuss | 134.568,72 | 134.568,72 | ✓ |

### 5.8 Dasselbe Jahr im SKR04

Dieselben Buchungen im zweiten Kontenrahmen müssen dieselben Zahlen ergeben.

| Abstimmung | eine Seite | andere Seite |  |
| --- | ---: | ---: | --- |
| Jahresüberschuss | 129.568,72 | 129.568,72 | ✓ |
| Bilanzsumme | 220.921,22 | 220.921,22 | ✓ |
| Kennzahl 81, Jahr | 21.669,50 | 21.669,50 | ✓ |
| Kennzahl 86, Jahr | 350,00 | 350,00 | ✓ |
| Kennzahl 41, Jahr | 89.000,00 | 89.000,00 | ✓ |
| Kennzahl 21, Jahr | 4.500,00 | 4.500,00 | ✓ |
| Kennzahl 45, Jahr | 2.500,00 | 2.500,00 | ✓ |
| Kennzahl 43, Jahr | 8.000,00 | 8.000,00 | ✓ |
| Kennzahl 48, Jahr | 1.200,00 | 1.200,00 | ✓ |
| Kennzahl 89, Jahr | 1.140,00 | 1.140,00 | ✓ |
| Kennzahl 46, Jahr | 1.000,00 | 1.000,00 | ✓ |
| Kennzahl 47, Jahr | 190,00 | 190,00 | ✓ |
| Kennzahl 66, Jahr | 10.647,00 | 10.647,00 | ✓ |
| Kennzahl 61, Jahr | 1.140,00 | 1.140,00 | ✓ |
| Kennzahl 67, Jahr | 190,00 | 190,00 | ✓ |
| Kennzahl 83, Jahr | 11.372,50 | 11.372,50 | ✓ |

Als PDF: [Bilanz zum 31.12.2027](beispiele/SKR04-Bilanz-2027.pdf), [Gewinn- und Verlustrechnung 2027](beispiele/SKR04-Gewinn-und-Verlustrechnung-2027.pdf).

## 6. Einnahmenüberschussrechnung

Eine zweite erfundene Firma, eine freiberufliche Beratung mit Ist-Versteuerung, bucht Einnahmen und Ausgaben am Tag der Zahlung.\
Grundlage ist § 4 Abs. 3 EStG; die Kennzahlen sind die der Anlage EÜR 2025.

| Kennzahl | Position | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | --- | ---: | ---: | --- |
| 112, 103 | Betriebseinnahmen, netto | 10.000 + 2.000 + 3.000 | 15.000,00 | 15.000,00 | ✓ |
| 140 | Vereinnahmte Umsatzsteuer | 1.900 + 140 | 2.040,00 | 2.040,00 | ✓ |
| 141 | Vom Finanzamt erstattete Umsatzsteuer | 3. Quartal | 950,00 | 950,00 | ✓ |
|  | Betriebsausgaben mit Abschreibung, netto | 2.400 + 200 + 400 + 500 | 3.500,00 | 3.500,00 | ✓ |
| 185 | Gezahlte Vorsteuer | 38 + 285 + 950 | 1.273,00 | 1.273,00 | ✓ |
| 186 | An das Finanzamt gezahlte Umsatzsteuer | 1. Quartal | 1.717,00 | 1.717,00 | ✓ |
|  | Gewinn | 17.990 − 6.490 | 11.500,00 | 11.500,00 | ✓ |
|  | Gegenprobe über die Bank | Banksaldo 5.500 + Anschaffungen 6.500 − Abschreibung 500 | 11.500,00 | 11.500,00 | ✓ |

Als PDF: [Einnahmenüberschussrechnung 2027](beispiele/EUER-2027.pdf).

**Zahlung an das Finanzamt, je nach Konto**

| Fall | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Gebucht auf 1770 Umsatzsteuer | Kennzahl 186 | 1.717,00 | 1.717,00 | ✓ |
| Gebucht auf 1780 Umsatzsteuer-Vorauszahlungen | Kennzahl 186 | 1.717,00 | 1.717,00 | ✓ |

Als Zahlung an das Finanzamt zählen neben dem Umsatzsteuerkonto auch 1780, 1781, 1789, 1790 und 1791, im SKR04 3820, 3830, 3840, 3841 und 3845.\
Eine Umbuchung zwischen diesen Konten ist keine Zahlung.

## 7. DATEV

Der Buchungsstapel des Musterjahres hat 58 Zeilen: [EXTF_Buchungsstapel_2027-01-01_2027-12-31.csv](beispiele/EXTF_Buchungsstapel_2027-01-01_2027-12-31.csv).\
Eröffnungsbuchungen sind nicht darin, die trägt die Kanzlei aus dem Vorjahr vor.

### 7.1 Einzelne Zeilen

| Buchung | erwartet | in der Datei |  |
| --- | --- | --- | --- |
| Rechnung zu 19 % auf dem Automatikkonto 8400 | 23.800,00 S 1400 an 8400 | 23.800,00 S 1400 an 8400 | ✓ |
| Rechnung zu 7 % auf dem Automatikkonto 8300 | 5.350,00 S 1400 an 8300 | 5.350,00 S 1400 an 8300 | ✓ |
| Wareneingang auf dem Automatikkonto 3400 | 11.900,00 S 3400 an 1600 | 11.900,00 S 3400 an 1600 | ✓ |
| Notebook, Konto ohne Automatik | 2.380,00 S 0420 an 1200, Schlüssel 9 | 2.380,00 S 0420 an 1200, Schlüssel 9 | ✓ |
| Gutschrift auf 8400 | 1.190,00 S 8400 an 1400 | 1.190,00 S 8400 an 1400 | ✓ |
| Onlinewerbung aus Irland, § 13b | 1.000,00 S 4600 an 1200, Schlüssel 94 | 1.000,00 S 4600 an 1200, Schlüssel 94 | ✓ |
| Erwerb aus den Niederlanden auf 3400: Automatik aufgehoben, Steuer eigene Zeile | 6.000,00 H 1600 an 3400, Schlüssel 40; 1.140,00 S 1570 an 1770 | 6.000,00 H 1600 an 3400, Schlüssel 40; 1.140,00 S 1570 an 1770 | ✓ |

In einer Zeile steht der Bruttobetrag, bei § 13b der Nettobetrag; S und H gelten für das erstgenannte Konto.\
Auf einem Automatikkonto rechnet DATEV die Steuer selbst, ein Steuerschlüssel ist dort falsch.

### 7.2 Probe: Die Datei zurückgelesen

Ein eigenes kleines Leseprogramm in diesem Dokument bucht die Datei so, wie DATEV es nach den Schlüsseln und Automatikkonten tut, und vergleicht jedes Konto mit den Büchern.\
Die Regeln dafür sind unabhängig vom Modul aufgeschrieben.\
Die beiden Steuerkonten 1770 und 1570 stehen dabei für die Konten, auf die DATEV je Satz verteilt (1776, 1771, 1576, 1571 und weitere).

| Konto | Bücher | aus der Datei |  |
| --- | ---: | ---: | --- |
| 0320 Pkw | 27.916,67 | 27.916,67 | ✓ |
| 0420 Büroeinrichtung | 500,00 | 500,00 | ✓ |
| 0970 Sonstige Rückstellungen | −2.000,00 | −2.000,00 | ✓ |
| 1000 Kasse | 59,85 | 59,85 | ✓ |
| 1200 Bank | 51.044,70 | 51.044,70 | ✓ |
| 1400 Forderungen aus Lieferungen und Leistungen | 71.400,00 | 71.400,00 | ✓ |
| 1570 Abziehbare Vorsteuer | 0,00 | 0,00 | ✓ |
| 1600 Verbindlichkeiten aus Lieferungen und Leistungen | −9.520,00 | −9.520,00 | ✓ |
| 1770 Umsatzsteuer | −9.832,50 | −9.832,50 | ✓ |
| 2100 Zinsen und ähnliche Aufwendungen | 1.200,00 | 1.200,00 | ✓ |
| 2700 Sonstige betriebliche Erträge | −0,07 | −0,07 | ✓ |
| 3300 Wareneingang 7 % Vorsteuer | 2.000,00 | 2.000,00 | ✓ |
| 3400 Wareneingang 19 % Vorsteuer | 29.000,00 | 29.000,00 | ✓ |
| 4120 Gehälter | 36.000,00 | 36.000,00 | ✓ |
| 4130 Gesetzliche soziale Aufwendungen | 7.600,00 | 7.600,00 | ✓ |
| 4210 Miete | 12.000,00 | 12.000,00 | ✓ |
| 4600 Werbekosten | 1.000,00 | 1.000,00 | ✓ |
| 4830 Abschreibungen auf Sachanlagen | 3.583,33 | 3.583,33 | ✓ |
| 4930 Bürobedarf | 300,00 | 300,00 | ✓ |
| 4955 Buchführungskosten | 2.000,00 | 2.000,00 | ✓ |
| 8100 Steuerfreie Umsätze § 4 Nr. 8 ff. UStG | −1.200,00 | −1.200,00 | ✓ |
| 8120 Steuerfreie Umsätze § 4 Nr. 1a UStG (Ausfuhr) | −8.000,00 | −8.000,00 | ✓ |
| 8125 Steuerfreie innergemeinschaftliche Lieferungen | −89.000,00 | −89.000,00 | ✓ |
| 8300 Erlöse 7 % USt | −5.000,00 | −5.000,00 | ✓ |
| 8336 Sonstige Leistungen an EU-Unternehmer (§ 18b UStG) | −4.501,70 | −4.501,70 | ✓ |
| 8338 Im Drittland steuerbare Leistungen | −2.500,00 | −2.500,00 | ✓ |
| 8400 Erlöse 19 % USt | −114.050,28 | −114.050,28 | ✓ |

### 7.3 Weitere Automatikkonten

Die [DATEV-Kontenrahmen für 2026](https://www.datev.de/web/de/shop/produkt-details/kontenrahmen-datev-skr-03-11174) kennen viele weitere Automatikkonten.\
Legt eine Firma eines davon in ihren Büchern an, darf auch dort kein Steuerschlüssel stehen.

| Konto | erwartet | in der Datei |  |
| --- | --- | --- | --- |
| 3106 Fremdleistungen 19 % Vorsteuer | kein Schlüssel | kein Schlüssel | ✓ |
| 3123 Sonstige Leistungen eines EU-Unternehmens, § 13b | kein Schlüssel | kein Schlüssel | ✓ |
| 3125 Leistungen eines ausländischen Unternehmens, § 13b | kein Schlüssel | kein Schlüssel | ✓ |
| 3425 Innergemeinschaftlicher Erwerb 19 % | kein Schlüssel | kein Schlüssel | ✓ |
| 3120 Bauleistungen, § 13b | kein Schlüssel | kein Schlüssel | ✓ |
| 3736 Erhaltene Skonti 19 % Vorsteuer | kein Schlüssel | kein Schlüssel | ✓ |

Das Modul hat die Automatikkonten beider Kontenrahmen für 2026 als Liste.\
Bringt das Konto eine andere Steuer mit als die Buchung, hebt der Schlüssel 40 die Automatik auf, und die Steuer steht in einer eigenen Zeile.\
Ändert DATEV die Kontenrahmen für ein neues Jahr, ist die Liste nachzuführen.

### 7.4 Kontenrahmen

Alle 53 Konten des SKR03 und alle 53 Konten des SKR04 im Modul wurden am 28.12.2026 einzeln mit den DATEV-Kontenrahmen für 2026 (Art.-Nr. 11174 und 11175) verglichen.\
Die Nummern stimmen und die Bezeichnungen entsprechen sich.\
Die Nummer für Kleinunternehmer hat sich bei DATEV geändert, 8195 und 4185 sind für 2026 gesperrt; sie wird deshalb hier eigens geprüft:

| Konto | bei DATEV | im Modul |  |
| --- | --- | --- | --- |
| Steuerfreie Erlöse als Kleinunternehmer, SKR03 | 8192 | 8192 | ✓ |
| Steuerfreie Erlöse als Kleinunternehmer, SKR04 | 4184 | 4184 | ✓ |

Bücher, die vor dieser Änderung angelegt wurden, behalten das alte Konto; dort ist es von Hand umzunummerieren.

## 8. Datenexport für die Betriebsprüfung

Für die Datenträgerüberlassung schreibt das Modul drei Tabellen und ihre Beschreibung: [index.xml](beispiele/gobd/index.xml), [konten.csv](beispiele/gobd/konten.csv), [buchungen.csv](beispiele/gobd/buchungen.csv), [buchungszeilen.csv](beispiele/gobd/buchungszeilen.csv).

| Fall | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Buchungen in der Datei | alle des Jahres | 56,00 | 56,00 | ✓ |
| Buchungszeilen in der Datei | alle des Jahres | 137,00 | 137,00 | ✓ |
| Konten in der Datei | alle | 56,00 | 56,00 | ✓ |
| Summe Soll | wie im Journal | 719.819,75 | 719.819,75 | ✓ |
| Summe Haben | wie im Journal | 719.819,75 | 719.819,75 | ✓ |

Mit der Prüfsoftware der Finanzverwaltung (IDEA) wurde der Export noch nicht eingelesen.

## 9. Was die Buchhaltung schützt

- Eine Buchung, deren Soll und Haben nicht gleich sind, wird nicht gespeichert; das prüfen die Software und zusätzlich die Datenbank.
- Buchungen lassen sich bis zu einem Tag festschreiben; danach sind sie nicht mehr zu ändern oder zu löschen, und die Festschreibung lässt sich nur nach vorn verschieben.
- Ist eine Voranmeldung gebucht, lassen sich Tag, Konten, Beträge und Steuercodes der Buchungen dieses Zeitraums nicht mehr ändern, bis die Voranmeldung zurückgenommen ist.
- Ein abgeschlossenes Jahr nimmt keine Buchungen mehr an.
- Jede Änderung wird mit Zeitpunkt und Person in der Historie festgehalten.
- Eine Vorlage für die Verfahrensdokumentation füllt das Modul aus den Einstellungen vor.

## 10. Automatische Tests

Das Modul hat eigene Tests, die bei jeder Änderung laufen; für diese Fassung liefen 129, davon 129 erfolgreich und 0 fehlgeschlagen.\
Die für Deutschland sind hier genannt; die Namen sind englisch, wie der Code.

**charts.test.ts**

- the templates by country: SKR03 then SKR04 in Germany, the Einheitskontenrahmen in Austria, the SME chart elsewhere
- SKR03 and SKR04: the same accounts, unique numbers of four digits, each role once, every account in a group
- Austria's Einheitskontenrahmen: unique sorted numbers, each role once, names in four languages, every type as its class says
- an account made for a booking has the type its number has on the chart, not the Swiss one
- the VAT codes proposed in Austria come from its chart; a club's chart without codes keeps the Swiss rule
- the accounts billing starts with are the receivables, a revenue account and the bank of each country's chart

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

**sync.test.ts**

- one entry per cause, its lines netted per account (debits first); no cause or another currency left out
- a payment run: several expense accounts against the credit account
- an account's type from its number on the SME chart
- under the effective method a line is booked net with its code, the tax on its tax account; before its first day gross
- a sale to another member state names the customer's VAT number, never one of the organization's own country
- a VAT number is added to an entry booked without one; one given by hand and the cost centres stay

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

## 11. Grenzen

**Kennzahlen, die das Modul nicht kennt und die in ELSTER von Hand zu ergänzen sind**

- 87: Umsätze zum Steuersatz von 0 % (Photovoltaik).
- 60: Umsätze, deren Steuer der Kunde nach § 13b UStG schuldet, zum Beispiel Bauleistungen an Bauunternehmen; ohne Korrektur stehen sie in 48.
- 73 und 74: Umsätze nach dem Grunderwerbsteuergesetz, deren Steuer der Empfänger schuldet.
- 62: Einfuhrumsatzsteuer.
- 42: Dreiecksgeschäfte; auch in der Zusammenfassenden Meldung fehlt die Art D.
- 39: Sondervorauszahlung bei Dauerfristverlängerung; auch der Antrag darauf und die spätere Fälligkeit fehlen.
- 50 und 37: zusätzliche Angaben zu uneinbringlichen Forderungen; die Steuer selbst wird richtig vermindert.
- 64: Berichtigung des Vorsteuerabzugs (§ 15a UStG); 69: unrichtig ausgewiesene Steuer (§ 14c UStG); 35, 36, 76, 77, 80, 49, 44, 91, 94 bis 96: seltene Fälle.

**Was die Firma selbst erkennen und eintragen muss**

- Warenlieferungen ins Ausland aus der Fakturierung: Korrekturbuchung mit dem passenden Code.
- § 13b und innergemeinschaftlicher Erwerb: Das Modul rechnet die Steuer, wenn der Code gewählt ist; es warnt nicht, wenn er fehlt.
- § 13b: Leistungen aus Drittländern und Bauleistungen brauchen seit dieser Fassung den Code für die übrigen Fälle; früher gebuchte stehen noch in 46 und 47 und sind umzustellen.
- Zeitpunkt: Rechnungen zählen am Rechnungsdatum; die Steuer entsteht aber mit der Leistung, bei Anzahlungen mit der Zahlung.
- Bewirtungskosten, Geschenke und private Nutzung: Der nicht abziehbare Teil wird nicht ausgeschieden.

**Ist-Versteuerung und EÜR**

- Es gilt der Buchungstag: Wer Rechnungen vor der Zahlung bucht, muss Umsatzsteuer und EÜR selbst auf den Zahlungstag umstellen.
- Zahlungen kurz vor oder nach dem Jahreswechsel (10-Tage-Regel, § 11 EStG) ordnet das Modul nicht um.
- Die EÜR ist nach Konten gegliedert, nicht nach den Zeilen der Anlage EÜR; Anlageverzeichnis (AVEÜR) und Abschreibungsberechnung fehlen.

**Bilanz und Gewinn- und Verlustrechnung**

- Die Bilanz zeigt die Hauptposten nach § 266 HGB, nicht die weitere Unterteilung; die Gewinn- und Verlustrechnung ist nach Konten gegliedert, nicht nach § 275 HGB.
- Ein Bankkonto mit Minussaldo bleibt im Umlaufvermögen, ein Kunde mit Guthaben bei den Forderungen; ein nicht durch Eigenkapital gedeckter Fehlbetrag wird nicht auf die Aktivseite gestellt.
- Diese Gliederung gilt für Bücher im SKR03 oder SKR04, deren Ergebnisvortrag auf 0860 oder 2970 liegt; andere Kontenpläne werden nach ihren eigenen Gruppen gegliedert.

**Nicht vorhanden**

- Übermittlung an ELSTER, das Bundeszentralamt für Steuern oder das Unternehmensregister: Das Modul liefert Entwürfe und Importdateien.
- E-Bilanz, Umsatzsteuer-Jahreserklärung, Anhang und Steuererklärungen.
- Voranmeldungen für Kleinunternehmer (§ 19 UStG).

**In diesem Dokument nicht geprüft**

- Der Import in DATEV Rechnungswesen und in das ZM-Formular: Hochgeladen wurde bisher keine dieser Dateien.
- Die Schlüssel 94 und 19 sowie der Dateikopf gegen eine amtliche Unterlage von DATEV: Die Formatbeschreibung ist nicht frei zugänglich; den ersten Import prüft die Kanzlei. Die Datei nennt nur die ersten 14 Spalten des Formats.
- Bankabgleich, Zahlungsdatei und E-Rechnungen: durch die automatischen Tests abgedeckt, hier nicht vorgerechnet.
- Das Speichern in der Datenbank: Das Musterjahr läuft durch dieselben Rechenregeln wie die Anwendung, aber ohne Datenbank und Bildschirm.

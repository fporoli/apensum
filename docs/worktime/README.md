# Wie Apensum Arbeitszeit in der Schweiz rechnet: Regeln, Beispiele, Belege

> Noch nicht von einer Fachperson geprüft.

Dieses Dokument zeigt, wie Apensum Arbeitszeit, Überzeit, Feiertage und Ferien nach Schweizer Recht rechnet, damit Personalverantwortliche, Treuhänderinnen und Kontrollorgane es nachprüfen können.\
Es wird aus der Software erzeugt: jede Zahl in der Spalte «berechnet» kommt aus dem Programm, das auch die echten Zeiten auswertet.

Das Dokument ersetzt keine Rechtsberatung und keine Kontrolle durch das Arbeitsinspektorat.

## 1. Ergebnis

Alle 174 Vergleiche stimmen überein.\
Was die Software nicht prüft, steht in Kapitel 9.

| Gruppe | Vergleiche | stimmen | weichen ab |
| --- | ---: | ---: | ---: |
| Gesetzliche Werte | 7 | 7 | – |
| Pausen | 13 | 13 | – |
| Ruhezeit und Tageslänge | 6 | 6 | – |
| Nacht- und Sonntagsarbeit | 10 | 10 | – |
| Überzeit | 8 | 8 | – |
| Feiertage: Liste des SECO | 26 | 26 | – |
| Feiertage: Liste des BJ | 26 | 26 | – |
| Feiertage: nur in manchen Jahren | 7 | 7 | – |
| Feiertage: Daten | 3 | 3 | – |
| Sollzeit | 13 | 13 | – |
| Ferien | 13 | 13 | – |
| Musterjahr | 42 | 42 | – |

| Stand |  |
| --- | --- |
| Kern der Software | Version `2aebcbe` vom 29.12.2026 |
| Automatische Tests | 121 erfolgreich, 0 fehlgeschlagen |

**Inhalt:** 1 Ergebnis · 2 Gesetzliche Werte · 3 Arbeitsgesetz · 4 Feiertage · 5 Sollzeit, Feiertage und Absenzen · 6 Ferien · 7 Ein ganzes Jahr mit zwei Personen · 8 Automatische Tests · 9 Grenzen

## 2. Gesetzliche Werte

| Regel | Quelle | Gesetz | in der Software |  |
| --- | --- | --- | --- | --- |
| Wöchentliche Höchstarbeitszeit | [ArG Art. 9](https://www.seco.admin.ch/dam/de/sd-web/KluIVV5dudhC/ArG-Artikel-09-SECO-AB-2015-DE.pdf) | 45 oder 50 Stunden | 45 oder 50 Stunden | ✓ |
| Überzeit im Kalenderjahr | [ArG Art. 12](https://www.seco.admin.ch/dam/de/sd-web/fG3YjLc1SFQS/ArG-Artikel-12-SECO-AB-2012-DE.pdf) | 170 Stunden (bei 45), 140 Stunden (bei 50) | 170 Stunden (bei 45), 140 Stunden (bei 50) | ✓ |
| Pausen | [ArG Art. 15](https://www.seco.admin.ch/dam/de/sd-web/G5Osf8QBls5l/ArG-Artikel-15-SECO-AB-2022-DE.pdf) | 15 Minuten über 5,5 Stunden, 30 Minuten über 7 Stunden, 60 Minuten über 9 Stunden | 15 Minuten über 5,5 Stunden, 30 Minuten über 7 Stunden, 60 Minuten über 9 Stunden | ✓ |
| Tägliche Ruhezeit | [ArG Art. 15a](https://www.seco.admin.ch/dam/de/sd-web/6D0c0wTrGNRd/ArG-Artikel-15a-SECO-AB-2012-DE.pdf) | 11 Stunden | 11 Stunden | ✓ |
| Tages- und Abendarbeit mit Pausen | [ArG Art. 10](https://www.seco.admin.ch/dam/de/sd-web/JSIGuqFxFqBC/ArG-Artikel-10-SECO-AB-2012-DE.pdf) | innerhalb von 14 Stunden | innerhalb von 14 Stunden | ✓ |
| Ferien | OR Art. 329a | 4 Wochen, bis zum 20. Geburtstag 5 Wochen | 4 Wochen, bis zum 20. Geburtstag 5 Wochen | ✓ |
| Aufbewahrung der Zeiten | [ArGV 1 Art. 73](https://www.seco.admin.ch/dam/de/sd-web/KYcyETv05vIg/ArGV1_art73_de.pdf) | mindestens 5 Jahre | mindestens 5 Jahre | ✓ |

Eine Übersicht gibt die Broschüre [Arbeits- und Ruhezeiten: Das Wichtigste in Kürze](https://res.cloudinary.com/adminch/image/private/s--DDfY7dIO--/v1719952943/Bundespublikationen/710_224_d.pdf) des SECO.

## 3. Arbeitsgesetz: Beispiele aus Gesetz und Wegleitung

Das Staatssekretariat für Wirtschaft (SECO) erklärt das Arbeitsgesetz (ArG) und seine Verordnung 1 (ArGV 1) in einer Wegleitung und rechnet darin einige Fälle vor.\
Fälle mit «Beispiel» in der Spalte «Quelle» stammen von dort; die übrigen wenden den Gesetzestext auf eine einfache Zeit an.\
Die App gibt Hinweise, sie urteilt nicht: ob eine Bewilligung oder eine Ausnahme vorliegt, weiss sie nicht.

### 3.1 Pausen

| Quelle | Fall | nach Gesetz | berechnet |  |
| --- | --- | --- | --- | --- |
| [ArG Art. 15](https://www.seco.admin.ch/dam/de/sd-web/G5Osf8QBls5l/ArG-Artikel-15-SECO-AB-2022-DE.pdf), Beispiel | 06:00–11:40 mit 10 Minuten Pause: genügt | kein Hinweis | kein Hinweis | ✓ |
| [ArG Art. 15](https://www.seco.admin.ch/dam/de/sd-web/G5Osf8QBls5l/ArG-Artikel-15-SECO-AB-2022-DE.pdf) | 06:00–11:40 ohne Pause (5:40 Arbeit) | Hinweis | Hinweis | ✓ |
| [ArG Art. 15](https://www.seco.admin.ch/dam/de/sd-web/G5Osf8QBls5l/ArG-Artikel-15-SECO-AB-2022-DE.pdf), Beispiel | 06:00–13:20 mit 20 Minuten Pause: genügt | kein Hinweis | kein Hinweis | ✓ |
| [ArG Art. 15](https://www.seco.admin.ch/dam/de/sd-web/G5Osf8QBls5l/ArG-Artikel-15-SECO-AB-2022-DE.pdf) | 5½ Stunden ohne Pause | kein Hinweis | kein Hinweis | ✓ |
| [ArG Art. 15](https://www.seco.admin.ch/dam/de/sd-web/G5Osf8QBls5l/ArG-Artikel-15-SECO-AB-2022-DE.pdf) | 7½ Stunden mit 15 Minuten Pause | Hinweis | Hinweis | ✓ |
| [ArG Art. 15](https://www.seco.admin.ch/dam/de/sd-web/G5Osf8QBls5l/ArG-Artikel-15-SECO-AB-2022-DE.pdf) | 9 Stunden mit 30 Minuten Pause | kein Hinweis | kein Hinweis | ✓ |
| [ArG Art. 15](https://www.seco.admin.ch/dam/de/sd-web/G5Osf8QBls5l/ArG-Artikel-15-SECO-AB-2022-DE.pdf) | 9½ Stunden mit 30 Minuten Pause | Hinweis | Hinweis | ✓ |
| [ArGV 1 Art. 18](https://www.seco.admin.ch/dam/de/sd-web/jXQQUhVJHpN6/ArGV1_art18_de.pdf) Abs. 2, Beispiel | 06:30–12:00 und 13:00–16:30: Vormittag genau 5½ Stunden | kein Hinweis | kein Hinweis | ✓ |
| [ArGV 1 Art. 18](https://www.seco.admin.ch/dam/de/sd-web/jXQQUhVJHpN6/ArGV1_art18_de.pdf) Abs. 2, Beispiel | 06:00–12:00 und 13:00–16:00: Vormittag über 5½ Stunden, es fehlt eine Pause von 15 Minuten | Hinweis | Hinweis | ✓ |
| [ArGV 1 Art. 18](https://www.seco.admin.ch/dam/de/sd-web/jXQQUhVJHpN6/ArGV1_art18_de.pdf) Abs. 2, Beispiel | 08:00–12:00 und 13:00–18:30: Nachmittag genau 5½ Stunden | kein Hinweis | kein Hinweis | ✓ |
| [ArGV 1 Art. 18](https://www.seco.admin.ch/dam/de/sd-web/jXQQUhVJHpN6/ArGV1_art18_de.pdf) Abs. 2, Beispiel | 08:00–12:00 und 13:00–18:45: Nachmittag über 5½ Stunden | Hinweis | Hinweis | ✓ |
| [ArGV 1 Art. 18](https://www.seco.admin.ch/dam/de/sd-web/jXQQUhVJHpN6/ArGV1_art18_de.pdf) Abs. 3 | 7½ Stunden mit zweimal 15 Minuten: eine halbe Stunde darf nicht aufgeteilt werden | Hinweis | Hinweis | ✓ |
| [ArGV 1 Art. 18](https://www.seco.admin.ch/dam/de/sd-web/jXQQUhVJHpN6/ArGV1_art18_de.pdf) Abs. 3 | 10 Stunden mit 30 Minuten und drei Kurzpausen von 10 Minuten: erlaubt | kein Hinweis | kein Hinweis | ✓ |

Unterbrüche unter 15 Minuten zählt die App nicht als Pause.\
Die Ausnahme sind Kurzpausen ab 10 Minuten neben der halben Stunde, wenn jemand mehr als 9 Stunden arbeitet; die 10 Minuten sind eine Festlegung der App, das Gesetz nennt keine Zahl.

### 3.2 Ruhezeit und Länge des Arbeitstags

| Quelle | Fall | Es fehlen nach Gesetz | berechnet |  |
| --- | --- | ---: | ---: | --- |
| [ArG Art. 15a](https://www.seco.admin.ch/dam/de/sd-web/6D0c0wTrGNRd/ArG-Artikel-15a-SECO-AB-2012-DE.pdf) | Ende 21:00, Beginn 08:00 | 0:00 | 0:00 | ✓ |
| [ArG Art. 15a](https://www.seco.admin.ch/dam/de/sd-web/6D0c0wTrGNRd/ArG-Artikel-15a-SECO-AB-2012-DE.pdf) | Ende 22:00, Beginn 06:00 (8 Stunden) | 3:00 | 3:00 | ✓ |
| [ArG Art. 15a](https://www.seco.admin.ch/dam/de/sd-web/6D0c0wTrGNRd/ArG-Artikel-15a-SECO-AB-2012-DE.pdf) | Nachtschicht bis 06:00, nächste Schicht am gleichen Tag um 15:00 | 2:00 | 2:00 | ✓ |
| [ArG Art. 15a](https://www.seco.admin.ch/dam/de/sd-web/6D0c0wTrGNRd/ArG-Artikel-15a-SECO-AB-2012-DE.pdf) | Ruhe über die Umstellung auf Sommerzeit: Ende Sa 20:00, Beginn So 07:00 | 1:00 | 1:00 | ✓ |

Einmal pro Woche darf die Ruhezeit auf 8 Stunden sinken, wenn der Durchschnitt über zwei Wochen 11 Stunden erreicht.\
Die App zeigt darum jede kürzere Ruhezeit mit der fehlenden Zeit, und eine Person beurteilt sie.

| Quelle | Fall | Zu lang um nach Gesetz | berechnet |  |
| --- | --- | ---: | ---: | --- |
| [ArG Art. 10](https://www.seco.admin.ch/dam/de/sd-web/JSIGuqFxFqBC/ArG-Artikel-10-SECO-AB-2012-DE.pdf) Abs. 3 | 06:00–20:00 mit Pausen | 0:00 | 0:00 | ✓ |
| [ArG Art. 10](https://www.seco.admin.ch/dam/de/sd-web/JSIGuqFxFqBC/ArG-Artikel-10-SECO-AB-2012-DE.pdf) Abs. 3 | 06:00–20:30 mit Pausen | 0:30 | 0:30 | ✓ |

### 3.3 Nacht- und Sonntagsarbeit

| Quelle | Fall | Stunden nach Gesetz | berechnet |  |
| --- | --- | ---: | ---: | --- |
| [ArGV 1 Art. 33](https://www.seco.admin.ch/dam/de/sd-web/ZpIlpt9rudZS/ArGV1_art33_de.pdf), Beispiel | Nachtarbeit: Sa 23:00 bis So 07:00 | 7:00 | 7:00 | ✓ |
| [ArG Art. 10](https://www.seco.admin.ch/dam/de/sd-web/JSIGuqFxFqBC/ArG-Artikel-10-SECO-AB-2012-DE.pdf) | Nachtarbeit: 21:00–24:00, davon Abendarbeit bis 23:00 | 1:00 | 1:00 | ✓ |
| [ArG Art. 10](https://www.seco.admin.ch/dam/de/sd-web/JSIGuqFxFqBC/ArG-Artikel-10-SECO-AB-2012-DE.pdf) | Nachtarbeit: Beginn 05:00 | 1:00 | 1:00 | ✓ |
| [ArGV 1 Art. 33](https://www.seco.admin.ch/dam/de/sd-web/ZpIlpt9rudZS/ArGV1_art33_de.pdf), Beispiel | Sonntagsarbeit: Sa 23:00 bis So 07:00 | 8:00 | 8:00 | ✓ |
| [ArG Art. 18](https://www.seco.admin.ch/dam/de/sd-web/LVUj1jLMyOZl/ArG-Artikel-18-SECO-AB-2012-DE.pdf) Abs. 1 | Sonntagsarbeit: So 10:00–14:00 | 4:00 | 4:00 | ✓ |
| [ArG Art. 18](https://www.seco.admin.ch/dam/de/sd-web/LVUj1jLMyOZl/ArG-Artikel-18-SECO-AB-2012-DE.pdf) Abs. 1 | Sonntagsarbeit: So 22:00–24:00, der Sonntag endet um 23:00 | 1:00 | 1:00 | ✓ |
| [ArG Art. 20a](https://www.seco.admin.ch/dam/de/sd-web/kRYaojkWzLf1/ArG-Artikel-20a-SECO-AB-2012-DE.pdf) Abs. 1 | Arbeit am 1. August 2028 (Dienstag), 08:00–12:00: dem Sonntag gleichgestellt | 4:00 | 4:00 | ✓ |
| [Liste des SECO](https://www.seco.admin.ch/dam/de/sd-web/x5LtHPJdNis5/Anhang-Feiertage-Schweiz-Auszug-ArG-ArGV1-5-SECO-SB-2024-DE.pdf) | Arbeit am 1. Mai 2028 in Solothurn, 08:00–12:00 und 13:00–17:00: gleichgestellt ab 12 Uhr | 4:00 | 4:00 | ✓ |
| [ArG Art. 20a](https://www.seco.admin.ch/dam/de/sd-web/kRYaojkWzLf1/ArG-Artikel-20a-SECO-AB-2012-DE.pdf) Abs. 1 | Arbeit an Pfingstmontag 2027 in Uri: nicht gleichgestellt, arbeitsrechtlich ein Werktag | 0:00 | 0:00 | ✓ |
| [ArG Art. 20a](https://www.seco.admin.ch/dam/de/sd-web/kRYaojkWzLf1/ArG-Artikel-20a-SECO-AB-2012-DE.pdf) Abs. 1 | Arbeit an Auffahrt 2027 (in allen Kantonen gleichgestellt), 08:00–12:00 | 4:00 | 4:00 | ✓ |

Der Sonntag dauert von Samstag 23 Uhr bis Sonntag 23 Uhr; ein gleichgestellter Feiertag beginnt und endet ebenso.\
Welche Feiertage gelten, richtet sich nach dem Arbeitsort der Person; nimmt die Firma einen Tag aus ihrem Kalender, meldet die App dort keine Feiertagsarbeit.

### 3.4 Überzeit

| Quelle | Fall | Stunden nach Gesetz | berechnet |  |
| --- | --- | ---: | ---: | --- |
| [ArG Art. 9](https://www.seco.admin.ch/dam/de/sd-web/KluIVV5dudhC/ArG-Artikel-09-SECO-AB-2015-DE.pdf) Abs. 1 lit. a | 50 Stunden, Höchstarbeitszeit 45 Stunden | 5:00 | 5:00 | ✓ |
| [ArG Art. 9](https://www.seco.admin.ch/dam/de/sd-web/KluIVV5dudhC/ArG-Artikel-09-SECO-AB-2015-DE.pdf) Abs. 1 lit. b | 50 Stunden, Höchstarbeitszeit 50 Stunden | 0:00 | 0:00 | ✓ |
| [ArGV 1 Art. 16](https://www.seco.admin.ch/dam/de/sd-web/ej713XxcOsv9/ArGV1_art16_de.pdf) Abs. 1 | 45 Stunden bis Freitag, dann So 22:00 bis Mo 02:00: die Woche endet am Sonntag um 24:00 | 2:00 | 2:00 | ✓ |
| [ArG Art. 12](https://www.seco.admin.ch/dam/de/sd-web/fG3YjLc1SFQS/ArG-Artikel-12-SECO-AB-2012-DE.pdf) Abs. 2 lit. a | 16 Wochen zu 56 Stunden = 176 Stunden Überzeit, erlaubt sind 170 | 6:00 | 6:00 | ✓ |
| [ArG Art. 12](https://www.seco.admin.ch/dam/de/sd-web/fG3YjLc1SFQS/ArG-Artikel-12-SECO-AB-2012-DE.pdf) Abs. 2 lit. b | 16 Wochen zu 59 Stunden = 144 Stunden Überzeit bei 50 Stunden, erlaubt sind 140 | 4:00 | 4:00 | ✓ |
| [ArGV 1 Art. 23](https://www.seco.admin.ch/dam/de/sd-web/Vk5CdWJls9Fa/ArGV1_art23_de.pdf) Abs. 1, Beispiel | Woche mit Auffahrt, Do sonst 8,5 von 41,5 Stunden: Höchstarbeitszeit 35,8 statt 45 Stunden; gearbeitet 38 | 2:13 | 2:13 | ✓ |
| [ArGV 1 Art. 23](https://www.seco.admin.ch/dam/de/sd-web/Vk5CdWJls9Fa/ArGV1_art23_de.pdf) Abs. 1 | Gleiche Woche im Betrieb mit 50 Stunden: Höchstarbeitszeit 39,8 Stunden; gearbeitet 38 | 0:00 | 0:00 | ✓ |
| [ArGV 1 Art. 23](https://www.seco.admin.ch/dam/de/sd-web/Vk5CdWJls9Fa/ArGV1_art23_de.pdf) Abs. 1 | Woche mit Auffahrt, wer nur von Montag bis Mittwoch arbeitet: keine Verkürzung; gearbeitet 47 | 2:00 | 2:00 | ✓ |

Fällt ein gleichgestellter Feiertag auf einen Arbeitstag, sinkt die Höchstarbeitszeit dieser Woche im gleichen Verhältnis, und die Überzeit beginnt früher.\
Wer am Feiertag selbst mehr als fünf Stunden arbeitet, bekommt einen Ersatzruhetag, und nach dem Gesetz sinkt die Höchstarbeitszeit erst in dessen Woche.\
Den Ersatzruhetag kennt die App nicht (Kapitel 9).

## 4. Feiertage

### 4.1 Den Sonntagen gleichgestellte Feiertage

Massgebend für das Arbeitsgesetz ist die [Liste des SECO](https://www.seco.admin.ch/dam/de/sd-web/x5LtHPJdNis5/Anhang-Feiertage-Schweiz-Auszug-ArG-ArGV1-5-SECO-SB-2024-DE.pdf), Stand 12. Dezember 2024.\
Verglichen wird, ob die App genau diese Tage im Kanton als gleichgestellt führt: nur sie zählen als Sonntagsarbeit und verkürzen die Höchstarbeitszeit.

| Kanton | gleichgestellt nach SECO | davon in der App | fehlt | zu viel | nur in einzelnen Gemeinden, nicht in der App |  |
| --- | ---: | ---: | --- | --- | --- | --- |
| AG | 13 | 12 | – | – | Mariä Empfängnis | ✓ |
| AI | 9 | 9 | – | – | – | ✓ |
| AR | 8 | 8 | – | – | – | ✓ |
| BE | 9 | 9 | – | – | – | ✓ |
| BL | 9 | 9 | – | – | – | ✓ |
| BS | 9 | 9 | – | – | – | ✓ |
| FR | 13 | 13 | – | – | – | ✓ |
| GE | 9 | 9 | – | – | – | ✓ |
| GL | 9 | 9 | – | – | – | ✓ |
| GR | 8 | 8 | – | – | – | ✓ |
| JU | 9 | 9 | – | – | – | ✓ |
| LU | 9 | 9 | – | – | – | ✓ |
| NE | 10 | 9 | – | – | Fronleichnam | ✓ |
| NW | 9 | 9 | – | – | – | ✓ |
| OW | 9 | 9 | – | – | – | ✓ |
| SG | 9 | 9 | – | – | – | ✓ |
| SH | 9 | 9 | – | – | – | ✓ |
| SO | 9 | 9 | – | – | – | ✓ |
| SZ | 9 | 9 | – | – | – | ✓ |
| TG | 9 | 9 | – | – | – | ✓ |
| TI | 9 | 9 | – | – | – | ✓ |
| UR | 9 | 9 | – | – | – | ✓ |
| VD | 9 | 9 | – | – | – | ✓ |
| VS | 9 | 9 | – | – | – | ✓ |
| ZG | 9 | 9 | – | – | – | ✓ |
| ZH | 9 | 9 | – | – | – | ✓ |

Mariä Empfängnis gilt im Aargau nur in Laufenburg, Muri und einigen Gemeinden im Bezirk Rheinfelden ([Merkblatt des Kantons](https://www.ag.ch/media/kanton-aargau/dvi/dokumente/awa/awa/arbeitnehmerschutz-im-betrieb/feiertage.pdf)), Fronleichnam in Neuenburg nur in Le Landeron.\
Für den ganzen Kanton wären diese Tage falsch; eine Firma dort trägt sie in den Einstellungen selbst ein.\
Im Aargau und in Freiburg gelten auch andere Tage nur in einem Teil des Kantons: dort nimmt die Firma heraus, was bei ihr nicht gilt.\
Der 1. Mai ist im Kanton Solothurn ab 12 Uhr Feiertag, in der App ein halber Tag.

### 4.2 Alle Feiertage im Kanton

Das Bundesamt für Justiz (BJ) führt die [gesetzlichen Feiertage und die Tage, die so behandelt werden](https://web.archive.org/web/20260110202636/https://www.bj.admin.ch/dam/bj/de/data/publiservice/service/zivilprozessrecht/kant-feiertage.pdf).\
Die Liste ist vom 1. Januar 2011 und auf der Website des BJ nicht mehr unter der alten Adresse abrufbar; hier steht die archivierte Fassung.\
Sie ist für Fristen gemacht: ob ein Tag bezahlt frei ist, regelt der Arbeitsvertrag.

| Kanton | nach BJ | in der App | fehlt | zu viel | nicht in der App: kein gesetzlicher Feiertag, nur so behandelt |  |
| --- | ---: | ---: | --- | --- | --- | --- |
| AG | 12 | 12 | – | – | – | ✓ |
| AI | 12 | 12 | – | – | – | ✓ |
| AR | 8 | 8 | – | – | – | ✓ |
| BE | 9 | 9 | – | – | – | ✓ |
| BL | 9 | 9 | – | – | – | ✓ |
| BS | 9 | 9 | – | – | – | ✓ |
| FR | 13 | 13 | – | – | – | ✓ |
| GE | 9 | 9 | – | – | – | ✓ |
| GL | 11 | 11 | – | – | – | ✓ |
| GR | 8 | 8 | – | – | – | ✓ |
| JU | 13 | 13 | – | – | – | ✓ |
| LU | 13 | 13 | – | – | – | ✓ |
| NE | 9 | 9 | – | – | – | ✓ |
| NW | 14 | 13 | – | – | Berchtoldstag | ✓ |
| OW | 14 | 14 | – | – | – | ✓ |
| SG | 10 | 9 | – | – | Berchtoldstag | ✓ |
| SH | 10 | 10 | – | – | – | ✓ |
| SO | 13 | 13 | – | – | – | ✓ |
| SZ | 14 | 14 | – | – | – | ✓ |
| TG | 10 | 10 | – | – | – | ✓ |
| TI | 15 | 15 | – | – | – | ✓ |
| UR | 14 | 14 | – | – | – | ✓ |
| VD | 9 | 9 | – | – | – | ✓ |
| VS | 13 | 9 | – | – | Berchtoldstag, Ostermontag, Pfingstmontag, Stephanstag | ✓ |
| ZG | 13 | 13 | – | – | – | ✓ |
| ZH | 10 | 10 | – | – | – | ✓ |

Das BJ trennt gesetzliche Feiertage von Tagen, die nur wie solche behandelt werden; einige der zweiten Gruppe führt die App nicht.\
Gibt eine Firma dort frei, trägt sie den Tag selbst ein.\
Beim 1. Mai im Aargau folgt der Vergleich dem neueren [Merkblatt des Kantons](https://www.ag.ch/media/kanton-aargau/dvi/dokumente/awa/awa/arbeitnehmerschutz-im-betrieb/feiertage.pdf): er ist dort kein gesetzlicher Feiertag.\
In Neuenburg sind Ostermontag und Pfingstmontag nach dem [Gesetz](https://rsn.ne.ch/DATA/program/books/rsne/pdf/94102.pdf) keine Feiertage; eine Firma, die sie frei gibt, trägt sie ein.

### 4.3 Tage, die nur in manchen Jahren gelten

| Kanton | Fall | amtlich | berechnet |  |
| --- | --- | --- | --- | --- |
| AR | Stephanstag 2026: Weihnachten ist ein Freitag | kein Feiertag | kein Feiertag | ✓ |
| AR | Stephanstag 2029: Weihnachten ist ein Dienstag | Feiertag | Feiertag | ✓ |
| AI | Stephanstag 2028: Weihnachten ist ein Montag | kein Feiertag | kein Feiertag | ✓ |
| UR | Stephanstag 2026: Weihnachten ist ein Freitag | Feiertag | Feiertag | ✓ |
| NE | 2. Januar 2034: Neujahr ist ein Sonntag | Feiertag | Feiertag | ✓ |
| NE | 2. Januar 2026: Neujahr ist ein Donnerstag | kein Feiertag | kein Feiertag | ✓ |
| NE | 26. Dezember 2033: Weihnachten ist ein Sonntag | Feiertag | Feiertag | ✓ |

Der Stephanstag entfällt in den beiden Appenzell (SECO und BJ), wenn Weihnachten auf einen Montag oder Freitag fällt.\
In Uri nennt das BJ 2011 die gleiche Bedingung; die [Übersicht des Kantons](https://ur.ch/_doc/404812) von 2023 und das Gesetz über den Ladenschluss und die Sonntagsruhe (Art. 9) kennen sie nicht, darum gilt der Tag dort in jedem Jahr.\
In Neuenburg gelten der 2. Januar und der 26. Dezember nur, wenn der Tag davor ein Sonntag ist ([Gesetz](https://rsn.ne.ch/DATA/program/books/rsne/pdf/94102.pdf), Art. 3).

### 4.4 Daten der beweglichen Feiertage

| Amtliche Liste | Tage | gleich in der App |  |
| --- | ---: | ---: | --- |
| [Kanton Schwyz 2026](https://sz.ch/public/upload/assets/57061/Feiertage_im_Kanton_Schwyz_fuer_das_Jahr_2025.pdf?fp=8) | 14 | 14 | ✓ |
| [Kanton Schwyz 2027](https://sz.ch/public/upload/assets/57061/Feiertage_im_Kanton_Schwyz_fuer_das_Jahr_2025.pdf?fp=8) | 14 | 14 | ✓ |
| [Kanton Basel-Stadt 2027](https://media.bs.ch/original_file/ce182f269733eda2222a3887126a23238c5bfc5e/frei-und-feiertage-2027.pdf) | 9 | 9 | ✓ |

Oster- und Pfingstsonntag führt die App nicht auf, weil sie immer Sonntage sind.

## 5. Sollzeit, Feiertage und Absenzen

Die Sollzeit eines Tages ist die geplante Zeit minus Feiertag minus bewilligte Absenz.\
Alle Fälle: 42-Stunden-Woche (8:24 pro Tag), Kanton Zürich, wenn nichts anderes steht.

| Fall | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Vollzeit, Dienstag | 42 ÷ 5 | 8:24 | 8:24 | ✓ |
| 80 % an vier Tagen, Montag | 42 × 80 % ÷ 4 | 8:24 | 8:24 | ✓ |
| 90 % an fünf Tagen, ganze Woche | 42 × 90 % | 37:48 | 37:48 | ✓ |
| Woche mit Auffahrt, Vollzeit | 4 × 8:24 | 33:36 | 33:36 | ✓ |
| Pfingstmontag, 60 % von Dienstag bis Donnerstag: ganze Woche | kein Nachbezug ([Basel-Stadt, Ziffer 5](https://media.bs.ch/original_file/939c699609eb0bff3a59b19452d541898087506d/05-merkblatt-ferien-2025-v-0.pdf)): 3 × 8:24 | 25:12 | 25:12 | ✓ |
| 1. Mai 2028 (Montag) in Solothurn, Vollzeit | Feiertag ab 12 Uhr: 8:24 ÷ 2 | 4:12 | 4:12 | ✓ |
| Halber Ferientag | 8:24 ÷ 2 | 4:12 | 4:12 | ✓ |
| Kompensation eines ganzen Tages | Sollzeit bleibt, der Saldo sinkt | 8:24 | 8:24 | ✓ |
| Halber Tag krank bei 8 Stunden, 6:30 gearbeitet: angerechnet | krank 4:00, also höchstens 4:00 | 4:00 | 4:00 | ✓ |
| Vor Karfreitag eine Stunde frei (Einstellung der Firma), Vollzeit | 8:24 − 1:00 | 7:24 | 7:24 | ✓ |
| Das Gleiche bei 50 % an fünf Tagen | 4:12 − 0:30 | 3:42 | 3:42 | ✓ |
| Nachtschicht 22:00–06:00 bei der Umstellung auf Sommerzeit | 8:00 − 1:00 | 7:00 | 7:00 | ✓ |
| Nachtschicht 22:00–06:00 bei der Umstellung auf Winterzeit | 8:00 + 1:00 | 9:00 | 9:00 | ✓ |

## 6. Ferien

Die App rechnet Ferien in Vollzeittagen: ein Tag bei 40 % kostet so viel, wie an diesem Tag geplant war.\
Vergleichswerte aus dem [Merkblatt Ferien des Kantons Basel-Stadt](https://media.bs.ch/original_file/939c699609eb0bff3a59b19452d541898087506d/05-merkblatt-ferien-2025-v-0.pdf) (Stand 30.10.2025) sind mit «Merkblatt» bezeichnet.

| Fall | Rechnung oder Quelle | erwartet (Tage) | berechnet |  |
| --- | --- | ---: | ---: | --- |
| 40 % an zwei Tagen, 4 Wochen Ferien | Merkblatt, Beispiel Ziffer 1: 8 Tage | 8 | 8 | ✓ |
| Unter 20 Jahren, Firma gibt 20 Tage | Merkblatt Ziffer 1: 5 Wochen | 25 | 25 | ✓ |
| 20. Geburtstag am 1. Juli 2027 | Merkblatt Ziffer 1, anteilsmässig: (181 × 25 + 184 × 20) ÷ 365 | 22,48 | 22,48 | ✓ |
| Eintritt am 1. März, 20 Tage | 306 ÷ 365 × 20 | 16,77 | 16,77 | ✓ |
| Austritt am 31. August, 20 Tage | 243 ÷ 365 × 20 | 13,32 | 13,32 | ✓ |
| Ab 1. Juli 60 % statt 100 %, 25 Tage | (181 + 184 × 60 %) ÷ 365 × 25 | 19,96 | 19,96 | ✓ |
| Ferien vom 3. bis 7. Mai mit Auffahrt: bezogen | Merkblatt Ziffer 5: Feiertage zählen nicht | 4 | 4 | ✓ |
| Kürzung pro Monat bei 4 Wochen | Merkblatt Ziffer 7: 1,67 | 1,67 | 1,67 | ✓ |
| Kürzung pro Monat bei 5 Wochen | Merkblatt Ziffer 7: 2,08 | 2,08 | 2,08 | ✓ |
| Kürzung pro Monat bei 6 Wochen | Merkblatt Ziffer 7: 2,5 | 2,5 | 2,5 | ✓ |
| Unbezahlter Urlaub 1. bis 31. März (23 Arbeitstage), 20 Tage | Merkblatt Ziffer 7: über 21,75 Arbeitstage, 1/12 | 1,67 | 1,67 | ✓ |
| Unbezahlter Urlaub 1. Juni bis 31. August (66 Arbeitstage), 20 Tage | Merkblatt Ziffer 7: ab 65,25 Arbeitstagen, 3/12 | 5 | 5 | ✓ |
| Unbezahlter Urlaub 1. bis 30. Mai (20 Arbeitstage), 20 Tage | Merkblatt Ziffer 7: bis 21,75 Arbeitstage keine Kürzung | 0 | 0 | ✓ |

Das Gesetz sagt nur «Monat» (OR Art. 329b); die App nimmt wie der Kanton Basel-Stadt 21,75 Arbeitstage von Montag bis Freitag, auch bei Teilzeit.\
Ein einzelner Monat mit weniger als 22 Arbeitstagen, zum Beispiel der Februar, kürzt darum nicht.

Bei Ein- und Austritt rechnet die App auf den Tag genau, nicht in ganzen Monaten (10 ÷ 12 von 20 Tagen wären 16,67).

## 7. Ein ganzes Jahr mit zwei Personen

Zwei erfundene Personen, Jahr 2027, 42-Stunden-Woche.\
Die Spalte «erwartet» zählt die Arbeitstage von Hand im Kalender.

### 7.1 Anna Muster

Vollzeit im Büro in Zürich, Höchstarbeitszeit 45 Stunden, 25 Ferientage.\
Im März eine Woche mit 50 Stunden, im April ein Tag Kompensation, am 14. September ein Abendeinsatz bis 22:30, im Oktober eine Woche mit 47 Stunden, im November zwei Tage krank und 2 Stunden Überzeit ausbezahlt, 15,5 Tage Ferien.

Monatsblätter als PDF, wie die Person sie erhält: [März 2027](beispiele/Arbeitszeit-2027-03-Anna-Muster.pdf), [September 2027](beispiele/Arbeitszeit-2027-09-Anna-Muster.pdf), [November 2027](beispiele/Arbeitszeit-2027-11-Anna-Muster.pdf).\
Alle erfassten Zeiten: [Zeiten-2027-Anna-Muster.csv](beispiele/Zeiten-2027-Anna-Muster.csv).

| Monat | Arbeitstage von Hand | Soll erwartet | Soll berechnet |  | gearbeitet | Differenz | Buchung | Saldo | davon Überzeit | Ferien |
| --- | ---: | ---: | ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Januar | 20 | 168:00 | 168:00 | ✓ | 168:00 | 0:00 |  | 0:00 | 0:00 |  |
| Februar | 20 | 168:00 | 168:00 | ✓ | 168:00 | 0:00 |  | 0:00 | 0:00 |  |
| März | 21 | 176:24 | 176:24 | ✓ | 184:24 | 8:00 |  | 8:00 | 5:00 |  |
| April | 22 | 184:48 | 184:48 | ✓ | 176:24 | −8:24 |  | −0:24 | 5:00 |  |
| Mai | 19 | 159:36 | 159:36 | ✓ | 159:36 | 0:00 |  | −0:24 | 5:00 |  |
| Juni | 22 | 184:48 | 184:48 | ✓ | 184:48 | 0:00 |  | −0:24 | 5:00 |  |
| Juli | 12 | 100:48 | 100:48 | ✓ | 100:48 | 0:00 |  | −0:24 | 5:00 | 10 |
| August | 22 | 184:48 | 184:48 | ✓ | 184:48 | 0:00 |  | −0:24 | 5:00 |  |
| September | 22 | 184:48 | 184:48 | ✓ | 187:18 | 2:30 |  | 2:06 | 5:00 |  |
| Oktober | 21 | 176:24 | 176:24 | ✓ | 181:24 | 5:00 |  | 7:06 | 7:00 |  |
| November | 20 | 168:00 | 168:00 | ✓ | 168:00 | 0:00 | −2:00 | 5:06 | 5:00 |  |
| Dezember | 17,5 | 147:00 | 147:00 | ✓ | 147:00 | 0:00 |  | 5:06 | 5:00 | 5,5 |

| Fall | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Saldo am Jahresende | +8:00 − 8:24 + 2:30 + 5:00 − 2:00 | 5:06 | 5:06 | ✓ |
| Überzeit im Jahr | (50 − 45) + (47 − 45); eine Auszahlung baut das Jahreskontingent nicht ab | 7:00 | 7:00 | ✓ |
| Überzeit, die noch offen ist | 7:00 − 2:00 | 5:00 | 5:00 | ✓ |
| Gearbeitete Zeit im Jahr | Summe der erfassten Zeiten (CSV) | 2010:30 | 2010:30 | ✓ |

| Ferien | Rechnung | erwartet (Tage) | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Ferienanspruch | ganzes Jahr, Vollzeit | 25 | 25 | ✓ |
| Bezogen | 10 + 0,5 + 5 | 15,5 | 15,5 | ✓ |
| Rest | 25 − 15,5 | 9,5 | 9,5 | ✓ |

Hinweise zum Arbeitsgesetz im ganzen Jahr:

In der Märzwoche dauert der Nachmittag von 13 bis 19 Uhr, also 6 Stunden: es fehlt jeden Tag eine zusätzliche Pause von 15 Minuten.

| Tag | Hinweis | erwartet | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Mo 08.03.2027 | Pause zu kurz | 0:15 | 0:15 | ✓ |
| Di 09.03.2027 | Pause zu kurz | 0:15 | 0:15 | ✓ |
| Mi 10.03.2027 | Pause zu kurz | 0:15 | 0:15 | ✓ |
| Do 11.03.2027 | Pause zu kurz | 0:15 | 0:15 | ✓ |
| Fr 12.03.2027 | Pause zu kurz | 0:15 | 0:15 | ✓ |
| Mo 08.03.2027 | Überzeit in der Woche | 5:00 | 5:00 | ✓ |
| Di 14.09.2027 | Tag länger als 14 Stunden | 0:30 | 0:30 | ✓ |
| Mi 15.09.2027 | Ruhezeit unter 11 Stunden | 1:30 | 1:30 | ✓ |
| Mo 04.10.2027 | Überzeit in der Woche | 2:00 | 2:00 | ✓ |

### 7.2 Luca Beispiel

60 % von Dienstag bis Donnerstag in Luzern, Höchstarbeitszeit 50 Stunden, Eintritt am 1. Juni, 25 Ferientage bei Vollzeit.\
Im September an zehn Tagen eine halbe Stunde länger, im Oktober drei Tage Ferien.

Monatsblätter als PDF, wie die Person sie erhält: [September 2027](beispiele/Arbeitszeit-2027-09-Luca-Beispiel.pdf), [Dezember 2027](beispiele/Arbeitszeit-2027-12-Luca-Beispiel.pdf).\
Alle erfassten Zeiten: [Zeiten-2027-Luca-Beispiel.csv](beispiele/Zeiten-2027-Luca-Beispiel.csv).

| Monat | Arbeitstage von Hand | Soll erwartet | Soll berechnet |  | gearbeitet | Differenz | Buchung | Saldo | davon Überzeit | Ferien |
| --- | ---: | ---: | ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Juni | 14 | 117:36 | 117:36 | ✓ | 117:36 | 0:00 |  | 0:00 | 0:00 |  |
| Juli | 13 | 109:12 | 109:12 | ✓ | 109:12 | 0:00 |  | 0:00 | 0:00 |  |
| August | 13 | 109:12 | 109:12 | ✓ | 109:12 | 0:00 |  | 0:00 | 0:00 |  |
| September | 14 | 117:36 | 117:36 | ✓ | 122:36 | 5:00 |  | 5:00 | 0:00 |  |
| Oktober | 9 | 75:36 | 75:36 | ✓ | 75:36 | 0:00 |  | 5:00 | 0:00 | 3 |
| November | 13 | 109:12 | 109:12 | ✓ | 109:12 | 0:00 |  | 5:00 | 0:00 |  |
| Dezember | 13 | 109:12 | 109:12 | ✓ | 109:12 | 0:00 |  | 5:00 | 0:00 |  |

| Fall | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Saldo am Jahresende | 10 × 0:30 | 5:00 | 5:00 | ✓ |
| Überzeit im Jahr | nie über 50 Stunden in der Woche | 0:00 | 0:00 | ✓ |
| Gearbeitete Zeit im Jahr | Summe der erfassten Zeiten (CSV) | 752:36 | 752:36 | ✓ |

| Ferien | Rechnung | erwartet (Tage) | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Ferienanspruch | 25 × 60 % × 214 ÷ 365 | 8,79 | 8,79 | ✓ |
| Bezogen | 3 Tage zu 8:24 | 3 | 3 | ✓ |
| Rest | 8,79 − 3 | 5,79 | 5,79 | ✓ |

Hinweise zum Arbeitsgesetz im ganzen Jahr:

| Hinweise | erwartet | berechnet |  |
| --- | ---: | ---: | --- |
| alle | 0 | 0 | ✓ |

## 8. Automatische Tests

Zur Arbeitszeit gehören eigene Tests, die bei jeder Änderung laufen; für diese Fassung liefen 121, davon 121 erfolgreich und 0 fehlgeschlagen.\
Die Namen sind englisch, wie der Code; einige betreffen auch andere Länder.

**working-time-act.test.ts**

- requiredBreakMinutes follows the 5½ / 7 / 9 hour thresholds
- a normal day with a lunch break has no findings
- breaks: 8h without a break misses 30 minutes; a 10-minute gap is not a break
- daily rest under 11 hours and a day longer than 14 hours
- night work: the minutes between 23:00 and 06:00, on the day they fall on
- Sunday work is listed with its minutes
- weekly maximum: a 50-hour week is 5 hours of Überzeit, on its Monday
- yearly Überzeit: reported on the day the limit is passed
- only days in the period are reported; earlier sessions still count for the rest
- breaks: another quarter of an hour for more than 5½ hours before or after a break (ArGV 1 art. 18 para. 2)
- breaks: half an hour in one piece, the rest of the hour in short breaks (ArGV 1 art. 18 para. 3)
- a Sunday runs from Saturday 23:00 to Sunday 23:00 (ArG art. 18)
- holidays set equal to Sundays: work on them is told, and they lower the weekly maximum

**work-time-day.test.ts**

- sessions overlap when they share a minute; touching ends do not
- an open session runs until it is closed, on either side
- the edited session is not its own overlap
- context covers the year for Überzeit and the week plus the next day
- the day shows a too short break with the draft in place of the stored session
- a short rest before the next day is shown on the edited day
- Sunday work is a hint on that day only
- past midnight is one entry; past a month end (in the person's zone) it is not
- a check-out past a month end is cut at local midnight
- night work of a shift past midnight counts in full on the day it starts
- seconds from check-in and check-out are no overlap; a shared minute is

**balances.test.ts**

- balanceRangeEnd covers the year and the current month
- attendance skips frozen months but retains the Monday before the first live or legacy month
- computeYearBalances: months before the start are empty, open months run live up to today
- employedSpan: a closed month counts only the days of the employment
- computeYearBalances: nothing is counted after the employment ends
- computeYearBalances: closed months keep their numbers and count as booked
- computeYearBalances: adjustments move the running balance from their month
- computeYearBalances: the next year opens with the previous closing
- computeYearBalances: after a year-end closing, the next year opens from it and nothing before is computed
- computeYearBalances: a closing of a later year is ignored for an earlier one
- computeYearBalances: vacation entitlement prorated from the start, taken and planned in days
- computeYearBalances: Überzeit begins earlier in the week of a holiday equal to a Sunday
- computeYearBalances: a full month of unpaid leave cuts a twelfth of the entitlement
- computeYearBalances: carry-over, overrides and vacation adjustments
- computeYearBalances: each month carries over the previous month balances
- computeYearBalances: part-time workload halves entitlement
- computeYearBalances: a submitted month shows its timesheet status
- reportAlerts flags balances beyond the thresholds and missing timesheets
- computeYearBalances: Überzeit is the share beyond 45 h a week, kept as its own account
- computeYearBalances: a closed month keeps its frozen Überzeit, older closings compute it
- validateAdjustment
- balances: own always visible, others need nav.balances
- balances: adjustments need edit beyond own
- balances: nothing changes in a closed year (adjustments, entitlements)
- balances report: month format checked, people limited to what the caller may list
- balances: Austria gives the year of joining in full after six months, else a twelfth per month begun (§ 2 Abs. 4 UrlG)

**time-recording.test.ts**

- no time recording: no target, overtime or open month, vacation still counts
- a change in the middle of a month leaves that month a timesheet
- after the employment ended, its months stay without timesheet
- a month beginning after the last working day is "after the end", not open (a leaver's year can close)
- HR sets the entitlement; the calculated days stay visible
- the birth date is kept per organization
- the personnel number is kept per organization, and an imported one is shown

**work-schedules.test.ts**

- saveSchedule needs edit on section.workTime.schedule for that person
- saveSchedule validates and refuses settled months
- saveSchedule stores the schedule for an editor
- organization settings and holidays need Organization settings edit
- parseWorkTimeSettings applies defaults and ignores bad values
- localDate uses the time zone
- checkProjectTime compares the day's project time with its attendance
- checkProjectTime checks both days of an entry past midnight
- minutesByLocalDay splits a session at local midnight
- minutesByLocalDay follows daylight saving: the night of the switch is one hour shorter
- localDaysOf: the days a span touches; ending at 00:00 does not touch the next
- parseWorkTimeSettings reads the minutes given before holidays and the holidays left out

**timesheets.test.ts**

- nextMonthStart rolls over within and across years

**worktime.test.mjs**

- easterSunday matches known dates
- weekdayIndex is Monday-based
- dayMinutesFor spreads a workload over the working days
- scheduleOn picks the latest schedule starting on or before the date
- validateSchedule checks date, workload and minutes
- cantonHolidays: Zurich 2026
- cantonHolidays: canton-specific days
- cantonHolidays: days that apply in some years or from noon only
- cantonHolidays: the days set equal to Sundays, at most eight a canton could choose at once beside 1 August
- weekMaximum: a holiday equal to a Sunday lowers its week by its share (ArGV 1 art. 23)
- holidaysBetween applies organization rows on top of the canton
- dayTarget subtracts holidays and absences
- dayTargets over a month follows schedule changes and holidays
- projectTimeWithinAttendance allows the tolerance
- dayTarget records the absence type
- month helpers
- summarizeDays totals targets, absences per type and vacation in full-time days
- summarizeDays: a part-timer half day off is half a vacation day
- vacationEntitlement prorates by workload and membership
- legalOvertimeByDay: the excess lands on the day the week passes its maximum
- Switzerland's Überzeit limit: 170 h at 45 h a week, 140 h at 50 h
- a published shift plan sets the target of its days; absence days keep the schedule
- date helpers: across months, leap days, years and centuries, both ways
- an absence taken from overtime (compensation) keeps the target: the day off uses up overtime
- the eve of a holiday: minutes off on the last working day before it, by workload, holidays left out by id
- a sick day earns no overtime: attendance counts up to the target, the rest is forfeited

**vacation.test.mjs**

- management replaces the base, the highest age step reached adds to it
- a step applies from the birthday, management from its date
- a rule applies from its date, the earliest also before it
- the legal minimum: 20 days, 25 until the 20th birthday
- 62, management, 80%: 26.4 days
- without saved rules the old single number stays the base
- rules are checked
- probation ends the day before the month is over, or on the date HR set
- no time recording needs a reason; hours per day is not offered yet
- unpaid leave: working days (Monday to Friday) of the year, a half day half, each day once
- unpaid leave cuts a twelfth per full month, never before one (Art. 329b para. 1 CO)
- the minimum is the country's: Germany 20 days, more for young people by their age at the start of the year
- a country without a pack sets no minimum, no probation limit and no cut for unpaid leave

**country.test.mjs**

- an organization's country picks its pack; none set = the default, unknown = no pack
- regions belong to their country only
- every pack is complete: names, region label, holiday names in every language, holidays in its regions
- labour law: Switzerland's Überzeit and checks; nothing for a country without a pack
- Germany: the Länder's holidays (2026), the newer ones from their year, Buss- und Bettag the Wednesday before 23 November
- record keeping: retention, late entries and exemptions by country
- the pack sets the locale, currency and time zone; no pack = the fallbacks
- payroll exports, working-time checks and residence permits come from the pack
- each pack's personal numbers: postcode and social security number, the old name ahv too
- countryCodeOf: a code or a name in four languages, else null
- Austria: thirteen holidays, the same in every Bundesland; vacation, recording and the social security number
- Liechtenstein: its own thirteen holidays, Switzerland's money and VAT, its own AHV number

## 9. Grenzen

**Was die App im Arbeitsgesetz nicht prüft**

- Der Ersatzruhetag nach Arbeit an einem Feiertag: seine Woche hat eine kürzere Höchstarbeitszeit ([ArGV 1 Art. 23](https://www.seco.admin.ch/dam/de/sd-web/Vk5CdWJls9Fa/ArGV1_art23_de.pdf) Abs. 2; im Beispiel des SECO 36 statt 45 Stunden). Die App rechnet dort mit der vollen Höchstarbeitszeit und zeigt zu wenig Überzeit.
- Höchstens zwei Stunden Überzeit am Tag (ArG Art. 12 Abs. 2).
- Nachtarbeit: höchstens 9 Stunden in 10 Stunden, Zuschläge in Lohn oder Zeit (ArG Art. 17a und 17b).
- Wöchentlicher Ruhetag von 35 Stunden, höchstens sechs Arbeitstage nacheinander, freier Sonntag in zwei Wochen, freier Halbtag und Ersatzruhe ([ArGV 1 Art. 21](https://www.seco.admin.ch/dam/de/sd-web/mWZmGhGm-1lp/ArGV1_art21_de.pdf)).
- Jugendliche: 12 Stunden Ruhezeit und höchstens 9 Stunden am Tag.
- Schwangere und Stillende.
- Pikettdienst und das Verkürzen der Ruhezeit durch Piketteinsätze.
- Sonderbestimmungen einzelner Branchen (ArGV 2), Bewilligungen und Gesamtarbeitsverträge.
- Das betriebliche Verschieben von Tag, Abend und Sonntag um eine Stunde.
- Die Frist von 14 Wochen, in der Überzeit mit Freizeit ausgeglichen wird, und die 60 Stunden ohne Zuschlag im Büro (ArG Art. 13).

**Was von Hand zu tun ist**

- Ferien bei langer Krankheit, Unfall oder Schwangerschaft kürzt die App nicht; die Beispiele A bis D im [Merkblatt Ferien](https://media.bs.ch/original_file/939c699609eb0bff3a59b19452d541898087506d/05-merkblatt-ferien-2025-v-0.pdf) rechnet HR selbst und trägt den Anspruch ein.
- Die Kürzung bei unbezahltem Urlaub zählt nach Kalenderjahr, das Gesetz nach Dienstjahr.
- Feiertage, die nur in einzelnen Gemeinden gelten, und im Aargau und in Freiburg die Tage, die am Arbeitsort nicht gelten.
- Der Dienstplan prüft geplante Wochen mit der vollen Höchstarbeitszeit, auch wenn ein Feiertag darin liegt.
- Bereits abgeschlossene Monate behalten die Überzeit, mit der sie abgeschlossen wurden.

**Wie gerechnet wird**

- Die Prüfung sieht nur, was erfasst ist: eine Pause ohne Ausstempeln fehlt ihr.
- Ein Arbeitstag sind alle Einsätze, die an diesem Kalendertag beginnen; eine Nachtschicht gehört zum Tag, an dem sie anfängt, auch nach einem Unterbruch von höchstens drei Stunden nach Mitternacht.
- Bei Gleitzeit misst das Gesetz die Pause an der durchschnittlichen Sollzeit; die App nimmt die Arbeitszeit des Tages.

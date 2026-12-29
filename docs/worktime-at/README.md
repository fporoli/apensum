# Wie Apensum Arbeitszeit in Österreich rechnet: Regeln, Beispiele, Belege

> Noch nicht von einer Fachperson geprüft.

Dieses Dokument zeigt, wie Apensum Arbeitszeit, Ruhezeiten, Feiertage und Urlaub nach österreichischem Recht rechnet, damit Personalverrechnung, Steuerberatung und Betriebsrat es nachprüfen können.\
Es wird aus der Software erzeugt: jede Zahl in der Spalte «berechnet» kommt aus dem Programm, das auch die echten Zeiten auswertet.\
Es ersetzt keine Rechtsberatung und keine Kontrolle durch die Arbeitsinspektion.

## 1. Ergebnis

Alle 97 Vergleiche stimmen überein.\
Was die Software nicht prüft, steht in Kapitel 9.

| Gruppe | Vergleiche | stimmen | weichen ab |
| --- | ---: | ---: | ---: |
| Gesetzliche Werte | 7 | 7 | – |
| Ruhepausen | 8 | 8 | – |
| Tägliche Ruhezeit | 5 | 5 | – |
| Höchstarbeitszeit | 4 | 4 | – |
| Durchschnitt über 17 Wochen | 5 | 5 | – |
| Wochenruhe | 4 | 4 | – |
| Sonn- und Feiertage | 6 | 6 | – |
| Feiertage | 3 | 3 | – |
| Sollzeit | 10 | 10 | – |
| Urlaub | 11 | 11 | – |
| Musterjahr | 34 | 34 | – |

| Stand |  |
| --- | --- |
| Kern der Software | Version `2aebcbe` vom 29.12.2026 |
| Automatische Tests | 121 erfolgreich, 0 fehlgeschlagen |

**Inhalt:** 1 Ergebnis · 2 Gesetzliche Werte · 3 Arbeitszeit und Arbeitsruhe · 4 Feiertage · 5 Sollzeit, Feiertage und Absenzen · 6 Urlaub · 7 Ein ganzes Jahr mit zwei Personen · 8 Automatische Tests · 9 Grenzen

## 2. Gesetzliche Werte

| Regel | Quelle | Gesetz | in der Software |  |
| --- | --- | --- | --- | --- |
| Höchstarbeitszeit am Tag | [AZG § 9](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008238) Abs. 1 | 12 Stunden | 12 Stunden | ✓ |
| Höchstarbeitszeit in der Woche | [AZG § 9](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008238) Abs. 1 | 60 Stunden | 60 Stunden | ✓ |
| Tägliche Ruhezeit | [AZG § 12](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008238) Abs. 1 | 11 Stunden | 11 Stunden | ✓ |
| Gesetzliche Feiertage | [ARG § 7](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008541) Abs. 2 | 13 | 13 | ✓ |
| Urlaub bei fünf Arbeitstagen | [UrlG § 2](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008376) Abs. 1 | 5 Wochen | 5 Wochen | ✓ |
| Probezeit | AngG § 19 Abs. 2, ABGB § 1158 Abs. 2 | höchstens 1 Monat | höchstens 1 Monat | ✓ |
| Aufbewahrung der Zeiten | OGH 9 ObA 103/18i | mindestens 1 Jahr | mindestens 1 Jahr | ✓ |

Eine Übersicht gibt die [Broschüre der Arbeiterkammer Niederösterreich](https://noe.arbeiterkammer.at/service/broschueren/arbeitundrecht/Arbeitszeit_Ruhezeit_2026.pdf).\
Verjährung und Verfall von Ansprüchen können verlangen, Aufzeichnungen länger aufzubewahren.

## 3. Arbeitszeit und Arbeitsruhe: Beispiele

Fälle mit «Beispiel» in der Spalte «Quelle» stammen aus einer Broschüre der Arbeiterkammer (AK) oder von der Wirtschaftskammer (WKO); die übrigen wenden den Gesetzestext auf eine einfache Zeit an.\
Die App gibt Hinweise, sie urteilt nicht: ob eine Ausnahme oder ein Kollektivvertrag mehr erlaubt, weiss sie nicht.

### 3.1 Ruhepausen

| Quelle | Fall | nach Gesetz | berechnet |  |
| --- | --- | --- | --- | --- |
| [AZG § 11](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008238) Abs. 1 | 6 Stunden ohne Pause | kein Hinweis | kein Hinweis | ✓ |
| [AZG § 11](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008238) Abs. 1 | 6½ Stunden ohne Pause | Hinweis | Hinweis | ✓ |
| [AZG § 11](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008238) Abs. 1 | 8 Stunden mit einer halben Stunde Pause | kein Hinweis | kein Hinweis | ✓ |
| [AZG § 11](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008238) Abs. 1 | 8 Stunden mit 20 Minuten Pause | Hinweis | Hinweis | ✓ |
| [AZG § 11](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008238) Abs. 1 | 8 Stunden mit zweimal einer Viertelstunde | kein Hinweis | kein Hinweis | ✓ |
| [AZG § 11](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008238) Abs. 1 | 8 Stunden mit dreimal 10 Minuten | kein Hinweis | kein Hinweis | ✓ |
| [AZG § 11](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008238) Abs. 1 | 8 Stunden mit viermal 8 Minuten: ein Teil hat mindestens 10 Minuten | Hinweis | Hinweis | ✓ |
| [AZG § 11](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008238) Abs. 1 | Nachtschicht 22:00–06:30 mit Pause von 02:00 bis 02:30 | kein Hinweis | kein Hinweis | ✓ |

Das Gesetz erlaubt die Teilung der halben Stunde in zwei oder drei Teile, wenn sie im Interesse der Beschäftigten liegt oder betrieblich nötig ist; ob das zutrifft, prüft die App nicht.

### 3.2 Tägliche Ruhezeit

| Quelle | Fall | Es fehlen nach Gesetz | berechnet |  |
| --- | --- | ---: | ---: | --- |
| [AZG § 12](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008238) Abs. 1 | Ende 21:00, Beginn 08:00 | 0:00 | 0:00 | ✓ |
| [AZG § 12](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008238) Abs. 1 | Ende 22:00, Beginn 06:00 (8 Stunden) | 3:00 | 3:00 | ✓ |
| [AZG § 12](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008238) Abs. 1 | Nachtschicht mit Pause nach Mitternacht: die Pause ist keine Ruhezeit | 0:00 | 0:00 | ✓ |
| [AZG § 12](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008238) Abs. 1 | Nachtschicht bis 06:00, nächste Schicht am gleichen Tag um 15:00 | 2:00 | 2:00 | ✓ |
| [AZG § 12](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008238) Abs. 1 | Ruhe über die Umstellung auf Sommerzeit: Ende Sa 20:00, Beginn So 07:00 | 1:00 | 1:00 | ✓ |

Ein Kollektivvertrag kann die Ruhezeit auf mindestens acht Stunden verkürzen (§ 12 Abs. 2 AZG); die App zeigt jede Ruhezeit unter 11 Stunden.

### 3.3 Höchstgrenzen der Arbeitszeit

| Quelle | Fall | Zu viel nach Gesetz | berechnet |  |
| --- | --- | ---: | ---: | --- |
| [AZG § 9](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008238) Abs. 1, [AK Niederösterreich](https://noe.arbeiterkammer.at/service/broschueren/arbeitundrecht/Arbeitszeit_Ruhezeit_2026.pdf) | 12 Stunden an einem Tag | 0:00 | 0:00 | ✓ |
| [AZG § 9](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008238) Abs. 1 | 12½ Stunden an einem Tag | 0:30 | 0:30 | ✓ |
| [AZG § 9](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008238) Abs. 1, [AK Niederösterreich](https://noe.arbeiterkammer.at/service/broschueren/arbeitundrecht/Arbeitszeit_Ruhezeit_2026.pdf) | 60 Stunden in der Woche: 5 × 12 | 0:00 | 0:00 | ✓ |
| [AZG § 9](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008238) Abs. 1 | 64 Stunden in der Woche: 5 × 12 und am Samstag 4 | 4:00 | 4:00 | ✓ |

| Quelle | Fall | nach Gesetz | berechnet |  |
| --- | --- | --- | --- | --- |
| [AZG § 9](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008238) Abs. 4 | 17 Wochen zu 48 Stunden | kein Hinweis | kein Hinweis | ✓ |
| [AZG § 9](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008238) Abs. 4 | 17 Wochen zu 50 Stunden | Hinweis | Hinweis | ✓ |
| [WKO](https://www.wko.at/arbeitszeit/faqs-arbeitszeit), Beispiel | Jänner und Februar 40, März bis Juni 50, Juli und August 40 Stunden: jeder mögliche Zeitraum zählt, März bis Juni liegt darüber | Hinweis | Hinweis | ✓ |
| [WKO](https://www.wko.at/arbeitszeit/faqs-arbeitszeit), Beispiel (Methode 2) | 14 Wochen zu 50 Stunden, danach drei Wochen Urlaub: mit 38,5 Stunden pro Urlaubswoche sind es 47,97 | kein Hinweis | kein Hinweis | ✓ |
| [WKO](https://www.wko.at/arbeitszeit/faqs-arbeitszeit), Methode 2 | 14 Wochen zu 52 Stunden, drei Wochen Urlaub, danach wieder eine Woche zu 52: (13 × 52 + 3 × 38,5 + 52) ÷ 17 = 49,62 | Hinweis | Hinweis | ✓ |

Der Durchschnitt zählt jede Folge von 17 Kalenderwochen, nicht nur fixe Abschnitte des Jahres; die WKO nennt fixe Abschnitte praxisnah, aber rechtlich strittig.\
Urlaub, Krankheit und andere bewilligte Absenzen zählen mit der Zeit, die sonst geplant war (Methode 2 der WKO).\
Nach Methode 1 der WKO fallen diese Wochen ganz weg: im vierten Fall läge der Schnitt dann bei 50 Stunden, und das wäre zu viel.\
Die App zeigt dort keinen Hinweis.

### 3.4 Wochenruhe

| Quelle | Fall | Es fehlen nach Gesetz | berechnet |  |
| --- | --- | ---: | ---: | --- |
| [AK Niederösterreich](https://noe.arbeiterkammer.at/service/broschueren/arbeitundrecht/Arbeitszeit_Ruhezeit_2026.pdf), Beispiel | Wochenruhe von Mi 19:00 bis Fr 07:00: 36 Stunden mit dem ganzen Donnerstag | 0:00 | 0:00 | ✓ |
| [ARG § 3](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008541) | Fünftagewoche, Wochenende frei | 0:00 | 0:00 | ✓ |
| [ARG § 3](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008541) | Samstag bis 13:00, Montag ab 01:00: genau 36 Stunden mit dem Sonntag | 0:00 | 0:00 | ✓ |

| Quelle | Fall | nach Gesetz | berechnet |  |
| --- | --- | --- | --- | --- |
| [AK Niederösterreich](https://noe.arbeiterkammer.at/service/broschueren/arbeitundrecht/Arbeitszeit_Ruhezeit_2026.pdf), Beispiel | Ruhe von Mi 06:00 bis Do 18:00, sonst jeden Tag Arbeit: 36 Stunden, aber kein ganzer Kalendertag | Hinweis | Hinweis | ✓ |

Die Wochenendruhe soll am Samstag spätestens um 13 Uhr beginnen (§ 3 Abs. 2 ARG), für manche Arbeiten später.\
Die App prüft nur, ob die 36 Stunden mit einem ganzen Kalendertag in der Woche liegen, nicht wann sie beginnen.

### 3.5 Arbeit an Sonntagen und Feiertagen

| Quelle | Fall | Stunden nach Gesetz | berechnet |  |
| --- | --- | ---: | ---: | --- |
| [ARG § 3](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008541) Abs. 1 | Arbeit am Sonntag, 08:00–12:00 | 4:00 | 4:00 | ✓ |
| [ARG § 7](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008541) Abs. 2 | Arbeit am Nationalfeiertag (Dienstag, 26. Oktober), 08:00–12:00 | 4:00 | 4:00 | ✓ |
| [ARG § 7](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008541) Abs. 1, [Arbeitsinspektion](https://www.arbeitsinspektion.gv.at/arbeitsschutz/arbeitszeit/arbeitszeit_arbeitsruhe.html) | Nachtschicht vor dem Feiertag bis 06:00, danach frei: die Feiertagsruhe beginnt spätestens um 6 Uhr | 0:00 | 0:00 | ✓ |
| [ARG § 7](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008541) Abs. 1 | Nachtschicht vor dem Feiertag bis 07:00: 7 Stunden am Feiertag | 7:00 | 7:00 | ✓ |
| [ARG § 7](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008541) Abs. 2 | Arbeit am Karfreitag 2027: kein gesetzlicher Feiertag | 0:00 | 0:00 | ✓ |
| [ARG § 7](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008541) Abs. 2 | Feiertag an einem Sonntag (15. August 2027): einmal gezählt, als Sonntag | 4:00 | 4:00 | ✓ |

Ob die Arbeit erlaubt ist (§§ 10 bis 18 ARG, Ausnahmenverordnung, Kollektivvertrag), entscheidet eine Person.

## 4. Feiertage

In allen neun Bundesländern gelten die gleichen 13 gesetzlichen Feiertage (§ 7 Abs. 2 ARG).

| Jahr | nach Gesetz | gleich in der App |  |
| --- | ---: | ---: | --- |
| 2027 | 13 | 13 | ✓ |
| 2028 | 13 | 13 | ✓ |

| Vergleich | nach Gesetz | in der App |  |
| --- | ---: | ---: | --- |
| Bundesländer mit genau diesen Feiertagen 2027 | 9 | 9 | ✓ |

Die Feiertage 2027: Neujahr (01.01.), Heilige Drei Könige (06.01.), Ostermontag (29.03.), Staatsfeiertag (1. Mai) (01.05.), Christi Himmelfahrt (06.05.), Pfingstmontag (17.05.), Fronleichnam (27.05.), Mariä Himmelfahrt (15.08.), Nationalfeiertag (26.10.), Allerheiligen (01.11.), Mariä Empfängnis (08.12.), Christtag (25.12.), Stefanitag (26.12.).

Die Tage der Landespatrone und der Karfreitag sind keine gesetzlichen Feiertage.\
Eine Firma, die sie freigibt, trägt sie selbst ein; der «persönliche Feiertag» ist ein Urlaubstag, den die Person wählt.

## 5. Sollzeit, Feiertage und Absenzen

Die Sollzeit eines Tages ist die geplante Zeit minus Feiertag minus bewilligte Absenz.\
Alle Fälle: 38,5-Stunden-Woche (7:42 pro Tag), wenn nichts anderes steht.

| Fall | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Vollzeit, Dienstag | 38,5 ÷ 5 | 7:42 | 7:42 | ✓ |
| Montag bis Donnerstag 9 Stunden, Freitag 4 (Beispiel der AK): ganze Woche | 4 × 9 + 4 | 40:00 | 40:00 | ✓ |
| Das Gleiche in der Woche mit Christi Himmelfahrt (Donnerstag) | 40 − 9 | 31:00 | 31:00 | ✓ |
| 80 % an vier Tagen, Montag | 38,5 × 80 % ÷ 4 | 7:42 | 7:42 | ✓ |
| Woche mit Pfingstmontag, 60 % von Dienstag bis Donnerstag | der Feiertag fällt auf einen freien Tag: 3 × 7:42 | 23:06 | 23:06 | ✓ |
| Halber Urlaubstag | 7:42 ÷ 2 | 3:51 | 3:51 | ✓ |
| Zeitausgleich für einen ganzen Tag | Sollzeit bleibt, der Saldo sinkt | 7:42 | 7:42 | ✓ |
| Halber Tag krank bei 8 Stunden, 6:30 gearbeitet: angerechnet | krank 4:00, also höchstens 4:00 | 4:00 | 4:00 | ✓ |
| Nachtschicht 22:00–06:00 bei der Umstellung auf Sommerzeit | 8:00 − 1:00 | 7:00 | 7:00 | ✓ |
| Nachtschicht 22:00–06:00 bei der Umstellung auf Winterzeit | 8:00 + 1:00 | 9:00 | 9:00 | ✓ |

## 6. Urlaub

Die App rechnet Urlaub in Arbeitstagen einer Fünftagewoche und nach Kalenderjahr: 30 Werktage nach dem Gesetz sind 25 Arbeitstage.\
Das Kalenderjahr als Urlaubsjahr muss vereinbart sein (§ 2 Abs. 4 UrlG); sonst gilt das Arbeitsjahr, und HR passt den Anspruch an.

| Fall | Rechnung oder Quelle | erwartet (Tage) | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Ganzes Jahr, Vollzeit | [UrlG § 2](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008376) Abs. 1: 30 Werktage | 25 | 25 | ✓ |
| Firma gibt nur 20 Tage: es gilt das Gesetz | [UrlG § 2](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008376) Abs. 1 | 25 | 25 | ✓ |
| Ganzes Jahr, 60 % | 25 × 60 % | 15 | 15 | ✓ |
| Eintritt am 1. März | [UrlG § 2](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008376) Abs. 4 Z 1: sechs Monate vor Jahresende erreicht, voller Urlaub | 25 | 25 | ✓ |
| Eintritt am 1. Juli | gleich: am 1. Jänner sind sechs Monate erreicht | 25 | 25 | ✓ |
| Eintritt am 1. September | [UrlG § 2](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008376) Abs. 4 Z 1: ein Zwölftel pro begonnenen Monat, 4 ÷ 12 × 25 | 8,33 | 8,33 | ✓ |
| Eintritt am 15. Oktober | 3 begonnene Monate: 3 ÷ 12 × 25 | 6,25 | 6,25 | ✓ |
| Austritt am 31. August, seit Jahren angestellt | [UrlG § 10](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008376) Abs. 1: 243 ÷ 365 × 25 | 16,64 | 16,64 | ✓ |
| Eintritt am 1. März, Austritt am 30. September | [UrlG § 10](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008376) Abs. 1: 214 ÷ 365 × 25 | 14,66 | 14,66 | ✓ |
| Urlaub vom 3. bis 7. Mai mit Christi Himmelfahrt: verbraucht | der Feiertag zählt nicht | 4 | 4 | ✓ |
| Drei Monate unbezahlter Urlaub: Kürzung | [UrlG § 2](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008376) Abs. 2: keine, wenn kein Gesetz es sagt | 0 | 0 | ✓ |

Die sechste Woche nach 25 Dienstjahren rechnet die App nicht aus, weil Zeiten bei früheren Arbeitgebern und die Schulzeit zum Teil mitzählen (§ 3 UrlG).\
HR bucht diese fünf Tage bei der Person.

## 7. Ein ganzes Jahr mit zwei Personen

Zwei erfundene Personen, Jahr 2027, 38,5-Stunden-Woche.\
Die Spalte «Arbeitstage von Hand» zählt die Tage im Kalender.

### 7.1 Eva Muster

Vollzeit in Wien, 38,5 Stunden, 25 Urlaubstage.\
Im März eine Woche mit 50 Stunden, am 9. April ein Tag Zeitausgleich, am 14. September ein Tag mit 13 Stunden, am Sonntag, 17. Oktober, und am Nationalfeiertag je 4 Stunden, im November zwei Tage krank und 5 Überstunden ausbezahlt, 16 Tage Urlaub.

Monatsblätter als PDF, wie die Person sie erhält: [März 2027](beispiele/Arbeitszeit-2027-03-Eva-Muster.pdf), [September 2027](beispiele/Arbeitszeit-2027-09-Eva-Muster.pdf), [Oktober 2027](beispiele/Arbeitszeit-2027-10-Eva-Muster.pdf), [November 2027](beispiele/Arbeitszeit-2027-11-Eva-Muster.pdf).\
Alle erfassten Zeiten: [Zeiten-2027-Eva-Muster.csv](beispiele/Zeiten-2027-Eva-Muster.csv).

| Monat | Arbeitstage von Hand | Soll erwartet | Soll berechnet |  | gearbeitet | Differenz | Buchung | Saldo | Urlaub |
| --- | ---: | ---: | ---: | --- | ---: | ---: | ---: | ---: | ---: |
| Jänner | 19 | 146:18 | 146:18 | ✓ | 146:18 | 0:00 |  | 0:00 |  |
| Februar | 20 | 154:00 | 154:00 | ✓ | 154:00 | 0:00 |  | 0:00 |  |
| März | 22 | 169:24 | 169:24 | ✓ | 180:54 | 11:30 |  | 11:30 |  |
| April | 22 | 169:24 | 169:24 | ✓ | 161:42 | −7:42 |  | 3:48 |  |
| Mai | 18 | 138:36 | 138:36 | ✓ | 138:36 | 0:00 |  | 3:48 |  |
| Juni | 22 | 169:24 | 169:24 | ✓ | 169:24 | 0:00 |  | 3:48 |  |
| Juli | 12 | 92:24 | 92:24 | ✓ | 92:24 | 0:00 |  | 3:48 | 10 |
| August | 22 | 169:24 | 169:24 | ✓ | 169:24 | 0:00 |  | 3:48 |  |
| September | 22 | 169:24 | 169:24 | ✓ | 174:42 | 5:18 |  | 9:06 |  |
| Oktober | 20 | 154:00 | 154:00 | ✓ | 162:00 | 8:00 |  | 17:06 |  |
| November | 19 | 146:18 | 146:18 | ✓ | 146:18 | 0:00 | −5:00 | 12:06 |  |
| Dezember | 16 | 123:12 | 123:12 | ✓ | 123:12 | 0:00 |  | 12:06 | 6 |

| Fall | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Saldo am Jahresende | +11:30 − 7:42 + 5:18 + 4:00 + 4:00 − 5:00 | 12:06 | 12:06 | ✓ |
| Gearbeitete Zeit im Jahr | Summe der erfassten Zeiten (CSV) | 1818:54 | 1818:54 | ✓ |

| Urlaub | Rechnung | erwartet (Tage) | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Urlaubsanspruch | ganzes Jahr, Vollzeit | 25 | 25 | ✓ |
| Verbraucht | 10 + 1 + 5 | 16 | 16 | ✓ |
| Rest | 25 − 16 | 9 | 9 | ✓ |

Hinweise im ganzen Jahr:

| Tag | Hinweis | erwartet | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Di 14.09.2027 | über 12 Stunden am Tag | 1:00 | 1:00 | ✓ |
| Mi 15.09.2027 | Ruhezeit unter 11 Stunden | 1:18 | 1:18 | ✓ |
| So 17.10.2027 | Sonntagsarbeit | 4:00 | 4:00 | ✓ |
| Di 26.10.2027 | Feiertagsarbeit | 4:00 | 4:00 | ✓ |

Die Woche mit 50 Stunden gibt keinen Hinweis: erlaubt sind 60, im Schnitt 48.

### 7.2 Jakob Beispiel

60 % von Dienstag bis Donnerstag in Wien, Eintritt am 1. Juni, 25 Urlaubstage bei Vollzeit.\
Im September an zehn Tagen eine halbe Stunde länger, im Oktober drei Tage Urlaub.

Monatsblätter als PDF, wie die Person sie erhält: [September 2027](beispiele/Arbeitszeit-2027-09-Jakob-Beispiel.pdf), [Dezember 2027](beispiele/Arbeitszeit-2027-12-Jakob-Beispiel.pdf).\
Alle erfassten Zeiten: [Zeiten-2027-Jakob-Beispiel.csv](beispiele/Zeiten-2027-Jakob-Beispiel.csv).

| Monat | Arbeitstage von Hand | Soll erwartet | Soll berechnet |  | gearbeitet | Differenz | Buchung | Saldo | Urlaub |
| --- | ---: | ---: | ---: | --- | ---: | ---: | ---: | ---: | ---: |
| Juni | 14 | 107:48 | 107:48 | ✓ | 107:48 | 0:00 |  | 0:00 |  |
| Juli | 13 | 100:06 | 100:06 | ✓ | 100:06 | 0:00 |  | 0:00 |  |
| August | 13 | 100:06 | 100:06 | ✓ | 100:06 | 0:00 |  | 0:00 |  |
| September | 14 | 107:48 | 107:48 | ✓ | 112:48 | 5:00 |  | 5:00 |  |
| Oktober | 8 | 61:36 | 61:36 | ✓ | 61:36 | 0:00 |  | 5:00 | 3 |
| November | 13 | 100:06 | 100:06 | ✓ | 100:06 | 0:00 |  | 5:00 |  |
| Dezember | 13 | 100:06 | 100:06 | ✓ | 100:06 | 0:00 |  | 5:00 |  |

| Fall | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Saldo am Jahresende | 10 × 0:30 | 5:00 | 5:00 | ✓ |
| Gearbeitete Zeit im Jahr | Summe der erfassten Zeiten (CSV) | 682:36 | 682:36 | ✓ |

| Urlaub | Rechnung | erwartet (Tage) | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Urlaubsanspruch | sechs Monate vor Jahresende erreicht: 25 × 60 % | 15 | 15 | ✓ |
| Verbraucht | 3 Tage zu 7:42 | 3 | 3 | ✓ |
| Rest | 15 − 3 | 12 | 12 | ✓ |

Hinweise im ganzen Jahr:

| Hinweise | erwartet | berechnet |  |
| --- | ---: | ---: | --- |
| alle | 0 | 0 | ✓ |

## 8. Automatische Tests

Zur Arbeitszeit gehören eigene Tests, die bei jeder Änderung laufen; für diese Fassung liefen 121, davon 121 erfolgreich und 0 fehlgeschlagen.\
Die Namen sind englisch, wie der Code; einige betreffen auch andere Länder.

**working-time-countries.test.ts**

- every check of every country has its texts, in the report and in the day editor
- AT: an ordinary week has no findings
- AT: rest under 11 hours, half an hour of breaks over 6 hours of work (in parts of 10 minutes), more than 12 hours a day
- AT: over 60 hours a week, and no 36 hours of rest in it; a Saturday evening to Monday morning is enough
- AT and LI: the average of 17 weeks above 48 hours, looked at from each week; one hard week alone is none
- work on a public holiday, by the country: 8 December in both, 26 October in Austria alone, 8 September in Liechtenstein alone
- LI: the day within 13 hours, breaks as in Switzerland, over 48 hours a week, night and Sunday work
- a break after midnight goes on with the night shift: no short rest, one working day, in every country
- AT: the weekly rest has a whole calendar day in it; a holiday may begin after a night shift, by 6 o'clock
- LI: a holiday lowers its week's maximum by the day's share (ArGV I Art. 23), an organization's day taken out is none
- DE: rest, breaks (30 minutes over 6 hours, 45 over 9, never more than 6 hours without), ten hours a day
- DE: 48 hours a week on average over 24 weeks, holidays of the Land, Sundays beyond those that leave 15 free
- averages: a vacation or sickness counts as what would have been worked, a day off from overtime as nothing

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

**Was die App nicht prüft**

- Normalarbeitszeit, Mehrarbeit und Überstunden mit ihren Zuschlägen (§§ 3 bis 4c, 6, 10, 19d AZG): die App führt einen Saldo in Stunden, ohne Zuschlag.
- Das Recht, Überstunden über 10 Stunden am Tag oder 50 in der Woche abzulehnen (§ 7 Abs. 6 AZG).
- Den Beginn der Wochenendruhe am Samstag um 13 Uhr und die Regeln für Schichtpläne (§§ 3 und 5 ARG).
- Die Ersatzruhe nach Arbeit in der Wochenruhe (§ 6 ARG).
- Kollektivverträge, Betriebsvereinbarungen und Verordnungen, die andere Grenzen erlauben, auch einen längeren Zeitraum für den Schnitt von 48 Stunden.
- Nachtarbeit, Rufbereitschaft, Reisezeiten und Lenkzeiten.
- Betriebe mit eigenem Gesetz: Krankenanstalten (KA-AZG), Bäckereien, Landarbeit, öffentlicher Dienst.

**Was von Hand zu tun ist**

- Die sechste Urlaubswoche nach 25 Dienstjahren und ein Urlaubsjahr, das nicht das Kalenderjahr ist.
- Feiertage, die nur eine Firma oder ein Land freigibt, zum Beispiel der Tag des Landespatrons.

**Wie gerechnet wird**

- Die Prüfung sieht nur, was erfasst ist: eine Pause ohne Ausstempeln fehlt ihr.
- Eine Nachtschicht gehört zum Tag, an dem sie anfängt; ein Unterbruch von höchstens drei Stunden nach Mitternacht trennt sie nicht.
- Jugendliche, Schwangere und Stillende haben eigene Regeln in der App; sie sind nicht Teil dieses Dokuments.

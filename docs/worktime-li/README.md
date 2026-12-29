# Wie Apensum Arbeitszeit in Liechtenstein rechnet: Regeln, Beispiele, Belege

> Noch nicht von einer Fachperson geprüft.

Dieses Dokument zeigt, wie Apensum Arbeitszeit, Feiertage und Ferien nach liechtensteinischem Recht rechnet, damit Personalverantwortliche, Treuhandbüros und Kontrollorgane es nachprüfen können.\
Es wird aus der Software erzeugt: jede Zahl in der Spalte «berechnet» kommt aus dem Programm, das auch die echten Zeiten auswertet.\
Es ersetzt keine Rechtsberatung und keine Kontrolle durch das Amt für Volkswirtschaft.

## 1. Ergebnis

Alle 103 Vergleiche stimmen überein.\
Was die Software nicht prüft, steht in Kapitel 9.

| Gruppe | Vergleiche | stimmen | weichen ab |
| --- | ---: | ---: | ---: |
| Gesetzliche Werte | 7 | 7 | – |
| Pausen | 7 | 7 | – |
| Ruhezeit und Tageslänge | 6 | 6 | – |
| Nacht-, Sonntags- und Feiertagsarbeit | 8 | 8 | – |
| Höchstarbeitszeit | 4 | 4 | – |
| Durchschnitt über vier Monate | 4 | 4 | – |
| Feiertage | 2 | 2 | – |
| Sollstunden der Landesverwaltung | 13 | 13 | – |
| Sollzeit | 9 | 9 | – |
| Ferien | 9 | 9 | – |
| Musterjahr | 34 | 34 | – |

| Stand |  |
| --- | --- |
| Kern der Software | Version `2aebcbe` vom 29.12.2026 |
| Automatische Tests | 121 erfolgreich, 0 fehlgeschlagen |

**Inhalt:** 1 Ergebnis · 2 Gesetzliche Werte · 3 Arbeitsgesetz · 4 Feiertage · 5 Sollzeit, Feiertage und Absenzen · 6 Ferien · 7 Ein ganzes Jahr mit zwei Personen · 8 Automatische Tests · 9 Grenzen

## 2. Gesetzliche Werte

| Regel | Quelle | Gesetz | in der Software |  |
| --- | --- | --- | --- | --- |
| Wöchentliche Höchstarbeitszeit, soweit nicht 45 Stunden gelten | [ArG Art. 9](https://www.gesetze.li/konso/1967006000) Abs. 1 Bst. b | 48 Stunden | 48 Stunden | ✓ |
| Pausen | [ArG Art. 15](https://www.gesetze.li/konso/1967006000) Abs. 1 | 15 Minuten über 5,5 Stunden, 30 Minuten über 7 Stunden, 60 Minuten über 9 Stunden | 15 Minuten über 5,5 Stunden, 30 Minuten über 7 Stunden, 60 Minuten über 9 Stunden | ✓ |
| Tägliche Ruhezeit | [ArG Art. 15a](https://www.gesetze.li/konso/1967006000) Abs. 1 | 11 Stunden | 11 Stunden | ✓ |
| Tagesarbeit mit Pausen | [ArG Art. 10](https://www.gesetze.li/konso/1967006000) Abs. 3 | innerhalb von 13 Stunden | innerhalb von 13 Stunden | ✓ |
| Feiertage, den Sonntagen gleichgestellt | [ArG Art. 18](https://www.gesetze.li/konso/1967006000) Abs. 2 | 13 | 13 | ✓ |
| Ferien | § 1173a Art. 30 ABGB | 4 Wochen, bis zum 20. Geburtstag 5 Wochen | 4 Wochen, bis zum 20. Geburtstag 5 Wochen | ✓ |
| Aufbewahrung der Zeiten | [ArGV I Art. 59](https://www.gesetze.li/konso/pdf/2005067000) Abs. 3 | mindestens 5 Jahre | mindestens 5 Jahre | ✓ |

## 3. Arbeitsgesetz: Beispiele

Die Fälle wenden den Text des Arbeitsgesetzes (ArG) und seiner Verordnung I (ArGV I) auf eine einfache Zeit an; amtlich vorgerechnete Beispiele haben wir für Liechtenstein nicht gefunden.\
Die App gibt Hinweise, sie urteilt nicht: ob eine Bewilligung oder eine Ausnahme vorliegt, weiss sie nicht.

### 3.1 Pausen

| Quelle | Fall | nach Gesetz | berechnet |  |
| --- | --- | --- | --- | --- |
| [ArG Art. 15](https://www.gesetze.li/konso/1967006000) Abs. 1 | 5½ Stunden ohne Pause | kein Hinweis | kein Hinweis | ✓ |
| [ArG Art. 15](https://www.gesetze.li/konso/1967006000) Abs. 1 Bst. a | 5:40 Stunden ohne Pause | Hinweis | Hinweis | ✓ |
| [ArG Art. 15](https://www.gesetze.li/konso/1967006000) Abs. 1 Bst. a | 6½ Stunden mit einer Viertelstunde | kein Hinweis | kein Hinweis | ✓ |
| [ArG Art. 15](https://www.gesetze.li/konso/1967006000) Abs. 1 Bst. b | 7½ Stunden mit 15 Minuten Pause | Hinweis | Hinweis | ✓ |
| [ArG Art. 15](https://www.gesetze.li/konso/1967006000) Abs. 1 Bst. b | 9 Stunden mit 30 Minuten Pause | kein Hinweis | kein Hinweis | ✓ |
| [ArG Art. 15](https://www.gesetze.li/konso/1967006000) Abs. 1 Bst. c | 9½ Stunden mit 30 Minuten Pause | Hinweis | Hinweis | ✓ |
| [ArGV I Art. 18](https://www.gesetze.li/konso/pdf/2005067000) Abs. 2 | 9½ Stunden mit zweimal 30 Minuten: die Stunde darf geteilt werden | kein Hinweis | kein Hinweis | ✓ |

Das Gesetz spricht von «zusammenhängender Arbeitsdauer»; die App nimmt die Arbeitszeit des ganzen Tages und ist damit eher streng.\
Unterbrüche unter 15 Minuten zählt sie nicht als Pause; das ist eine Festlegung der App.\
Eine halbe Stunde Pause, die auf zwei Viertelstunden verteilt ist, meldet sie nicht, obwohl die Verordnung nur längere Pausen ausdrücklich teilen lässt.

### 3.2 Ruhezeit und Länge des Arbeitstags

| Quelle | Fall | Es fehlen nach Gesetz | berechnet |  |
| --- | --- | ---: | ---: | --- |
| [ArG Art. 15a](https://www.gesetze.li/konso/1967006000) Abs. 1 | Ende 21:00, Beginn 08:00 | 0:00 | 0:00 | ✓ |
| [ArG Art. 15a](https://www.gesetze.li/konso/1967006000) Abs. 1 | Ende 22:00, Beginn 06:00 (8 Stunden) | 3:00 | 3:00 | ✓ |
| [ArG Art. 15a](https://www.gesetze.li/konso/1967006000) Abs. 1 | Nachtschicht mit Pause nach Mitternacht: die Pause ist keine Ruhezeit | 0:00 | 0:00 | ✓ |
| [ArG Art. 15a](https://www.gesetze.li/konso/1967006000) Abs. 1 | Nachtschicht bis 06:00, nächste Schicht am gleichen Tag um 15:00 | 2:00 | 2:00 | ✓ |

Beim Schichtwechsel darf die Ruhezeit einmal in der Woche auf 8 Stunden sinken, wenn der Durchschnitt über zwei Wochen 11 Stunden erreicht.\
Die App zeigt jede kürzere Ruhezeit, und eine Person beurteilt sie.

| Quelle | Fall | Zu lang um nach Gesetz | berechnet |  |
| --- | --- | ---: | ---: | --- |
| [ArG Art. 10](https://www.gesetze.li/konso/1967006000) Abs. 3 | 07:00–20:00 mit Pausen: genau 13 Stunden | 0:00 | 0:00 | ✓ |
| [ArG Art. 10](https://www.gesetze.li/konso/1967006000) Abs. 3 | 07:00–20:30 mit Pausen | 0:30 | 0:30 | ✓ |

### 3.3 Nacht-, Sonntags- und Feiertagsarbeit

| Quelle | Fall | Stunden nach Gesetz | berechnet |  |
| --- | --- | ---: | ---: | --- |
| [ArG Art. 10](https://www.gesetze.li/konso/1967006000) Abs. 1, 16 | Nachtarbeit: 22:00–24:00, die Tagesarbeit dauert bis 23:00 | 1:00 | 1:00 | ✓ |
| [ArG Art. 10](https://www.gesetze.li/konso/1967006000) Abs. 1, 16 | Nachtarbeit: Beginn 05:00, die Tagesarbeit beginnt um 6 Uhr | 1:00 | 1:00 | ✓ |
| [ArG Art. 18](https://www.gesetze.li/konso/1967006000) Abs. 1 | Sonntagsarbeit: So 10:00–14:00 | 4:00 | 4:00 | ✓ |
| [ArG Art. 18](https://www.gesetze.li/konso/1967006000) Abs. 1 | Sonntagsarbeit: Sa 23:00 bis So 07:00 | 8:00 | 8:00 | ✓ |
| [ArG Art. 18](https://www.gesetze.li/konso/1967006000) Abs. 1 | Sonntagsarbeit: So 22:00–24:00, der Sonntag endet um 23 Uhr | 1:00 | 1:00 | ✓ |
| [ArG Art. 18](https://www.gesetze.li/konso/1967006000) Abs. 2 | Feiertagsarbeit: Mariä Geburt (Mittwoch, 8. September), 08:00–12:00 | 4:00 | 4:00 | ✓ |
| [ArG Art. 18](https://www.gesetze.li/konso/1967006000) Abs. 2 | Feiertagsarbeit: am Abend davor von 22:00 bis 24:00, der Feiertag beginnt um 23 Uhr | 1:00 | 1:00 | ✓ |
| [ArG Art. 18](https://www.gesetze.li/konso/1967006000) Abs. 2 | Arbeit am Karfreitag 2027: kein Feiertag nach dem Arbeitsgesetz | 0:00 | 0:00 | ✓ |

### 3.4 Höchstarbeitszeit

| Quelle | Fall | Zu viel nach Gesetz | berechnet |  |
| --- | --- | ---: | ---: | --- |
| [ArG Art. 9](https://www.gesetze.li/konso/1967006000) Abs. 1 Bst. b | 47½ Stunden: 5 × 9½ | 0:00 | 0:00 | ✓ |
| [ArG Art. 9](https://www.gesetze.li/konso/1967006000) Abs. 1 Bst. b | 50 Stunden: 5 × 10 | 2:00 | 2:00 | ✓ |
| [ArGV I Art. 23](https://www.gesetze.li/konso/pdf/2005067000) Abs. 1 | Woche mit Auffahrt, 4 × 10 Stunden: die Höchstarbeitszeit sinkt um einen Fünftel auf 38,4 Stunden | 1:36 | 1:36 | ✓ |
| [ArGV I Art. 23](https://www.gesetze.li/konso/pdf/2005067000) Abs. 1 | Gleiche Woche, wer von Montag bis Mittwoch arbeitet: keine Verkürzung, 3 × 10 Stunden | 0:00 | 0:00 | ✓ |

| Quelle | Fall | nach Gesetz | berechnet |  |
| --- | --- | --- | --- | --- |
| [ArG Art. 12](https://www.gesetze.li/konso/1967006000) Abs. 2 | 17 Wochen zu 48 Stunden | kein Hinweis | kein Hinweis | ✓ |
| [ArG Art. 12](https://www.gesetze.li/konso/1967006000) Abs. 2 | 17 Wochen zu 50 Stunden | Hinweis | Hinweis | ✓ |
| [ArG Art. 12](https://www.gesetze.li/konso/1967006000) Abs. 2 | 16 Wochen zu 50 Stunden, davor keine Arbeit: 47,1 im Schnitt | kein Hinweis | kein Hinweis | ✓ |
| [ArG Art. 12](https://www.gesetze.li/konso/1967006000) Abs. 2 | 14 Wochen zu 50 Stunden, zwei Wochen Ferien (je 42) und eine zu 50: 49,1 im Schnitt | Hinweis | Hinweis | ✓ |

Für die vier Monate des Gesetzes nimmt die App 17 Kalenderwochen, und zwar jede mögliche Folge.\
Ferien, Krankheit und andere bewilligte Absenzen zählen mit der Zeit, die sonst geplant war.

Die App rechnet für alle mit 48 Stunden.\
In industriellen Betrieben, im Büro und im Verkauf grosser Detailhändler sind es 45 Stunden: eine Woche zwischen 45 und 48 Stunden meldet sie dort nicht.

## 4. Feiertage

Art. 18 Abs. 2 ArG nennt 13 Feiertage, die den Sonntagen gleichgestellt sind.

| Jahr | nach Gesetz | gleich in der App |  |
| --- | ---: | ---: | --- |
| 2027 | 13 | 13 | ✓ |
| 2028 | 13 | 13 | ✓ |

Die Feiertage 2027: Neujahr (01.01.), Heilige Drei Könige (06.01.), Ostermontag (29.03.), Tag der Arbeit (01.05.), Auffahrt (06.05.), Pfingstmontag (17.05.), Fronleichnam (27.05.), Staatsfeiertag (Mariä Himmelfahrt) (15.08.), Mariä Geburt (08.09.), Allerheiligen (01.11.), Mariä Empfängnis (08.12.), Weihnachten (25.12.), Stephanstag (26.12.).

Berchtoldstag, Mariä Lichtmess, Josefstag und Karfreitag gehören nicht dazu.\
Eine Firma, die sie freigibt, trägt sie in den Einstellungen selbst ein.

## 5. Sollzeit, Feiertage und Absenzen

### 5.1 Vergleich mit den Sollstunden der Landesverwaltung

Die Liechtensteinische Landesverwaltung veröffentlicht ihre [Sollarbeitsstunden 2027](https://www.llv.li/serviceportal2/amtsstellen/amt-fuer-personal-und-organisation/kalender-der-llv/kalender-2027.pdf).\
Verglichen wird eine Vollzeitstelle mit 42 Stunden, mit den Feiertagen der App und den 9 weiteren dienstfreien Tagen der Verwaltung als eigenen Tagen: Berchtoldstag (02.01.), Maria Lichtmess (02.02.), Fasnachtsdienstag (09.02.), Josefstag (19.03.), Karfreitag (26.03.), Feiertagsbrücke (07.05.), Feiertagsbrücke (28.05.), Heiliger Abend (24.12.), Silvester (31.12.).

| Monat | Landesverwaltung (Stunden) | berechnet |  |
| --- | ---: | ---: | --- |
| Januar | 159,60 | 159,60 | ✓ |
| Februar | 151,20 | 151,20 | ✓ |
| März | 168,00 | 168,00 | ✓ |
| April | 184,80 | 184,80 | ✓ |
| Mai | 134,40 | 134,40 | ✓ |
| Juni | 184,80 | 184,80 | ✓ |
| Juli | 184,80 | 184,80 | ✓ |
| August | 184,80 | 184,80 | ✓ |
| September | 176,40 | 176,40 | ✓ |
| Oktober | 176,40 | 176,40 | ✓ |
| November | 176,40 | 176,40 | ✓ |
| Dezember | 168,00 | 168,00 | ✓ |
| Jahr | 2049,60 | 2049,60 | ✓ |

### 5.2 Einzelne Fälle

Die Sollzeit eines Tages ist die geplante Zeit minus Feiertag minus bewilligte Absenz.\
Alle Fälle: 42-Stunden-Woche (8:24 pro Tag), wenn nichts anderes steht.

| Fall | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Vollzeit, Dienstag | 42 ÷ 5 | 8:24 | 8:24 | ✓ |
| 80 % an vier Tagen, Montag | 42 × 80 % ÷ 4 | 8:24 | 8:24 | ✓ |
| Woche mit Auffahrt, Vollzeit | 4 × 8:24 | 33:36 | 33:36 | ✓ |
| Woche mit Pfingstmontag, 60 % von Dienstag bis Donnerstag | der Feiertag fällt auf einen freien Tag: 3 × 8:24 | 25:12 | 25:12 | ✓ |
| Halber Ferientag | 8:24 ÷ 2 | 4:12 | 4:12 | ✓ |
| Kompensation eines ganzen Tages | Sollzeit bleibt, der Saldo sinkt | 8:24 | 8:24 | ✓ |
| Halber Tag krank bei 8 Stunden, 6:30 gearbeitet: angerechnet | krank 4:00, also höchstens 4:00 | 4:00 | 4:00 | ✓ |
| Nachtschicht 22:00–06:00 bei der Umstellung auf Sommerzeit | 8:00 − 1:00 | 7:00 | 7:00 | ✓ |
| Nachtschicht 22:00–06:00 bei der Umstellung auf Winterzeit | 8:00 + 1:00 | 9:00 | 9:00 | ✓ |

## 6. Ferien

Vier Wochen im Jahr, fünf bis zum 20. Geburtstag (§ 1173a Art. 30 ABGB).\
Die App rechnet Ferien in Vollzeittagen und nach Kalenderjahr: ein Tag kostet so viel, wie an diesem Tag geplant war.

| Fall | Rechnung oder Quelle | erwartet (Tage) | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Ganzes Jahr, Vollzeit, Firma gibt 20 Tage | 4 Wochen zu 5 Tagen | 20 | 20 | ✓ |
| Unter 20 Jahren, Firma gibt 20 Tage | 5 Wochen | 25 | 25 | ✓ |
| 20. Geburtstag am 1. Juli 2027 | anteilsmässig: (181 × 25 + 184 × 20) ÷ 365 | 22,48 | 22,48 | ✓ |
| Firma gibt nur 15 Tage: es gilt das Gesetz | 4 Wochen | 20 | 20 | ✓ |
| Ganzes Jahr, 60 %, 25 Tage | 25 × 60 % | 15 | 15 | ✓ |
| Eintritt am 1. März, 20 Tage | 306 ÷ 365 × 20 | 16,77 | 16,77 | ✓ |
| Austritt am 31. August, 20 Tage | 243 ÷ 365 × 20 | 13,32 | 13,32 | ✓ |
| Ab 1. Juli 60 % statt 100 %, 25 Tage | (181 + 184 × 60 %) ÷ 365 × 25 | 19,96 | 19,96 | ✓ |
| Ferien vom 3. bis 7. Mai mit Auffahrt: bezogen | der Feiertag zählt nicht | 4 | 4 | ✓ |

Bei Ein- und Austritt rechnet die App auf den Tag genau, nicht in ganzen Monaten.\
Bei unbezahltem Urlaub kürzt sie nicht; wo eine Kürzung zulässig ist, trägt HR den Anspruch ein.

## 7. Ein ganzes Jahr mit zwei Personen

Zwei erfundene Personen, Jahr 2027, 42-Stunden-Woche, nur die gesetzlichen Feiertage.\
Die Spalte «Arbeitstage von Hand» zählt die Tage im Kalender.

### 7.1 Marie Muster

Vollzeit in Vaduz, 42 Stunden, 25 Ferientage.\
Im März eine Woche mit 50 Stunden, am 9. April ein Tag Kompensation, am 14. September ein Abendeinsatz bis 22:30, an Mariä Geburt 4 Stunden, im November zwei Tage krank und 5 Stunden ausbezahlt, 16 Tage Ferien.

Monatsblätter als PDF, wie die Person sie erhält: [März 2027](beispiele/Arbeitszeit-2027-03-Marie-Muster.pdf), [September 2027](beispiele/Arbeitszeit-2027-09-Marie-Muster.pdf), [November 2027](beispiele/Arbeitszeit-2027-11-Marie-Muster.pdf).\
Alle erfassten Zeiten: [Zeiten-2027-Marie-Muster.csv](beispiele/Zeiten-2027-Marie-Muster.csv).

| Monat | Arbeitstage von Hand | Soll erwartet | Soll berechnet |  | gearbeitet | Differenz | Buchung | Saldo | Ferien |
| --- | ---: | ---: | ---: | --- | ---: | ---: | ---: | ---: | ---: |
| Januar | 19 | 159:36 | 159:36 | ✓ | 159:36 | 0:00 |  | 0:00 |  |
| Februar | 20 | 168:00 | 168:00 | ✓ | 168:00 | 0:00 |  | 0:00 |  |
| März | 22 | 184:48 | 184:48 | ✓ | 192:48 | 8:00 |  | 8:00 |  |
| April | 22 | 184:48 | 184:48 | ✓ | 176:24 | −8:24 |  | −0:24 |  |
| Mai | 18 | 151:12 | 151:12 | ✓ | 151:12 | 0:00 |  | −0:24 |  |
| Juni | 22 | 184:48 | 184:48 | ✓ | 184:48 | 0:00 |  | −0:24 |  |
| Juli | 12 | 100:48 | 100:48 | ✓ | 100:48 | 0:00 |  | −0:24 | 10 |
| August | 22 | 184:48 | 184:48 | ✓ | 184:48 | 0:00 |  | −0:24 |  |
| September | 21 | 176:24 | 176:24 | ✓ | 182:54 | 6:30 |  | 6:06 |  |
| Oktober | 21 | 176:24 | 176:24 | ✓ | 176:24 | 0:00 |  | 6:06 |  |
| November | 19 | 159:36 | 159:36 | ✓ | 159:36 | 0:00 | −5:00 | 1:06 |  |
| Dezember | 16 | 134:24 | 134:24 | ✓ | 134:24 | 0:00 |  | 1:06 | 6 |

| Fall | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Saldo am Jahresende | +8:00 − 8:24 + 2:30 + 4:00 − 5:00 | 1:06 | 1:06 | ✓ |
| Gearbeitete Zeit im Jahr | Summe der erfassten Zeiten (CSV) | 1971:42 | 1971:42 | ✓ |

| Ferien | Rechnung | erwartet (Tage) | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Ferienanspruch | ganzes Jahr, Vollzeit | 25 | 25 | ✓ |
| Bezogen | 10 + 1 + 5 | 16 | 16 | ✓ |
| Rest | 25 − 16 | 9 | 9 | ✓ |

Hinweise im ganzen Jahr:

| Tag | Hinweis | erwartet | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Mo 08.03.2027 | Woche über der Höchstarbeitszeit | 2:00 | 2:00 | ✓ |
| Mi 08.09.2027 | Feiertagsarbeit | 4:00 | 4:00 | ✓ |
| Di 14.09.2027 | Tag länger als 13 Stunden | 1:30 | 1:30 | ✓ |
| Mi 15.09.2027 | Ruhezeit unter 11 Stunden | 1:30 | 1:30 | ✓ |

### 7.2 Noah Beispiel

60 % von Dienstag bis Donnerstag, Eintritt am 1. Juni, 25 Ferientage bei Vollzeit.\
Im September an zehn Tagen eine halbe Stunde länger, im Oktober drei Tage Ferien.

Monatsblätter als PDF, wie die Person sie erhält: [September 2027](beispiele/Arbeitszeit-2027-09-Noah-Beispiel.pdf), [Dezember 2027](beispiele/Arbeitszeit-2027-12-Noah-Beispiel.pdf).\
Alle erfassten Zeiten: [Zeiten-2027-Noah-Beispiel.csv](beispiele/Zeiten-2027-Noah-Beispiel.csv).

| Monat | Arbeitstage von Hand | Soll erwartet | Soll berechnet |  | gearbeitet | Differenz | Buchung | Saldo | Ferien |
| --- | ---: | ---: | ---: | --- | ---: | ---: | ---: | ---: | ---: |
| Juni | 14 | 117:36 | 117:36 | ✓ | 117:36 | 0:00 |  | 0:00 |  |
| Juli | 13 | 109:12 | 109:12 | ✓ | 109:12 | 0:00 |  | 0:00 |  |
| August | 13 | 109:12 | 109:12 | ✓ | 109:12 | 0:00 |  | 0:00 |  |
| September | 13 | 109:12 | 109:12 | ✓ | 114:12 | 5:00 |  | 5:00 |  |
| Oktober | 9 | 75:36 | 75:36 | ✓ | 75:36 | 0:00 |  | 5:00 | 3 |
| November | 13 | 109:12 | 109:12 | ✓ | 109:12 | 0:00 |  | 5:00 |  |
| Dezember | 13 | 109:12 | 109:12 | ✓ | 109:12 | 0:00 |  | 5:00 |  |

| Fall | Rechnung von Hand | erwartet | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Saldo am Jahresende | 10 × 0:30 | 5:00 | 5:00 | ✓ |
| Gearbeitete Zeit im Jahr | Summe der erfassten Zeiten (CSV) | 744:12 | 744:12 | ✓ |

| Ferien | Rechnung | erwartet (Tage) | berechnet |  |
| --- | --- | ---: | ---: | --- |
| Ferienanspruch | 25 × 60 % × 214 ÷ 365 | 8,79 | 8,79 | ✓ |
| Bezogen | 3 Tage zu 8:24 | 3 | 3 | ✓ |
| Rest | 8,79 − 3 | 5,79 | 5,79 | ✓ |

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

**Was die App im Arbeitsgesetz nicht prüft**

- Die Höchstarbeitszeit von 45 Stunden (Kapitel 3.4) und die Überzeit mit ihrem Zuschlag: die App führt einen Saldo in Stunden, ohne Zuschlag.
- Höchstens zwei Stunden Überzeit am Tag (ArG Art. 12 Abs. 2).
- Den Ersatzruhetag nach Arbeit an einem Feiertag: arbeitet jemand mehr als fünf Stunden am Feiertag, nimmt die App die volle Höchstarbeitszeit, auch in der Woche des Ersatzruhetags (ArGV I Art. 23 Abs. 2).
- Nachtarbeit: höchstens 8 Stunden innerhalb von 9 Stunden (ArG Art. 17a), Zuschläge und Bewilligungen.
- Die wöchentliche Ruhezeit von 35 Stunden, den freien Sonntag in zwei Wochen und den freien Halbtag (ArG Art. 20 und 21, ArGV I Art. 20 und 21).
- Jugendliche, Schwangere und Stillende: ihre besonderen Regeln kennt die App für Liechtenstein noch nicht.
- Pikettdienst, das betriebliche Verschieben der Tagesarbeit und des Sonntags, Sonderbestimmungen einzelner Branchen und Gesamtarbeitsverträge.

**Was von Hand zu tun ist**

- Dienstfreie Tage, die nicht im Arbeitsgesetz stehen, trägt die Firma ein.
- Kürzungen des Ferienanspruchs trägt HR ein.

**Wie gerechnet wird**

- Die Prüfung sieht nur, was erfasst ist: eine Pause ohne Ausstempeln fehlt ihr.
- Eine Nachtschicht gehört zum Tag, an dem sie anfängt; ein Unterbruch von höchstens drei Stunden nach Mitternacht trennt sie nicht.
- Bei Gleitzeit misst die Verordnung die Pause an der durchschnittlichen täglichen Arbeitszeit; die App nimmt die Arbeitszeit des Tages.

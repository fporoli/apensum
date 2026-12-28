// The terms and conditions (AGB) of the hosted Apensum, in German, the binding version: the page `terms` shows them in
// every language, with a note in the others that the German version applies (docs/WEBSITE.md "Terms").
// Placeholders: {{company}} (the operator's company, else name), {{address}}, {{uid}} (the UID, else that registration
// is pending), {{email}}, {{venue}} (the court's place). Each section: a title and its paragraphs ("1.1 ..."); a
// paragraph that is a list is an array (its first entry the lead-in).
// Keep them true to the app and the pricing page; a change that is not only to the customer's benefit is announced
// 6 weeks ahead (section 14), so date it in TERMS_UPDATED.

/** The date of this version (UTC). */
export const TERMS_UPDATED = new Date(Date.UTC(2026, 11, 28));

export const TERMS_SECTIONS = [
  ['Geltungsbereich und Vertragspartner', [
    '1.1 Diese Allgemeinen Geschäftsbedingungen (AGB) gelten für die Nutzung der Software Apensum, die wir unter apensum.ch und seinen Subdomains als Dienst betreiben (der «Dienst»). Vertragspartner ist {{company}}, {{address}} ({{uid}}; «wir»).',
    '1.2 Kunde ist die Organisation, die ein Konto für den Dienst eröffnet: ein Unternehmen, eine Verwaltung oder ein Verein («Kunde»). Der Dienst richtet sich an Organisationen, nicht an Konsumentinnen und Konsumenten.',
    '1.3 Wer für den Kunden ein Konto eröffnet oder eine Lizenz bestellt, erklärt, dass er dazu befugt ist.',
    '1.4 Es gelten in dieser Reihenfolge: eine schriftliche Offerte oder Vereinbarung, diese AGB und die Beschreibung der Leistungen und Preise auf apensum.ch in der Fassung bei Vertragsschluss. Allgemeine Geschäftsbedingungen des Kunden gelten nicht.',
    '1.5 Wer den Open-Source-Kern afundum selbst betreibt, schliesst mit uns keinen Vertrag nach diesen AGB; für den Quellcode gilt die GNU AGPL-3.0.',
  ]],
  ['Leistungen', [
    '2.1 Wir stellen dem Kunden den Dienst über das Internet zur Verfügung, im Umfang der gewählten Module und Lizenzen, wie sie auf apensum.ch beschrieben sind. Der Dienst wird weiterentwickelt: Wir dürfen Funktionen ändern, ersetzen oder entfernen, solange der vereinbarte Zweck der lizenzierten Module erhalten bleibt.',
    '2.2 Gratisangebot: Organisationen mit bis zu 2 Personen nutzen den Dienst ohne Gebühr. Für Vereine gilt Ziffer 13. Auf das Gratisangebot besteht kein Anspruch auf Support, eine bestimmte Verfügbarkeit oder Weiterführung; wir können es mit einer Frist von 3 Monaten ändern oder einstellen.',
    '2.3 Tests: Module und zusätzliche Personen lassen sich 30 Tage gratis testen. Eine Woche vor dem Ende eines Tests oder einer Lizenz erinnern wir den Kunden. Endet ein Test oder eine Lizenz ohne Verlängerung, bleiben die Daten lesbar, und Stempeln und die eigene Zeiterfassung gehen weiter; die übrigen Funktionen des Moduls stehen nach einer Verlängerung wieder zur Verfügung.',
    '2.4 Anpassungen, Schnittstellen und Einrichtung nach Mass erbringen wir nur auf Grund einer separaten Offerte, nach Aufwand.',
    '2.5 Support leisten wir per E-Mail, über das Kontaktformular und den Chat auf apensum.ch, in der Regel an Werktagen, auf Deutsch, Französisch, Italienisch oder Englisch.',
  ]],
  ['Vertragsschluss, Laufzeit und Kündigung', [
    '3.1 Der Vertrag kommt zustande, wenn der Kunde ein Konto eröffnet oder eine Lizenz bestellt.',
    '3.2 Unternehmen: Lizenzen laufen jeweils ein Jahr ab der ersten Bestellung (Vertragsjahr) und verlängern sich um ein weiteres Jahr, wenn sie nicht spätestens einen Monat vor dessen Ende gekündigt werden. Kommen während des Vertragsjahres Personen oder Module hinzu, laufen sie bis zu dessen Ende mit. Verringert der Kunde die Zahl der Personen oder bestellt er ein Modul ab, gilt das ab dem nächsten Vertragsjahr.',
    '3.3 Vereine: Das Vereinsabonnement läuft pro Kalenderjahr und verlängert sich jeweils um ein Jahr, wenn es nicht spätestens einen Monat vor Jahresende gekündigt wird.',
    '3.4 Wir können den Vertrag mit einer Frist von 3 Monaten auf das Ende eines Monats kündigen, bei Vereinen auf das Ende des Kalenderjahres.',
    '3.5 Beide Seiten können aus wichtigem Grund fristlos kündigen, wir insbesondere bei schwerem oder wiederholtem Verstoss gegen Ziffer 6 oder 7 oder bei einem Zahlungsverzug von mehr als 60 Tagen trotz Mahnung.',
    '3.6 Kündigungen erfolgen in der App oder per E-Mail an {{email}}. Wir bestätigen sie per E-Mail.',
    '3.7 Bezahlte Gebühren erstatten wir bei einer Kündigung durch den Kunden nicht zurück. Kündigen wir ohne wichtigen Grund, erstatten wir den nicht genutzten Teil.',
  ]],
  ['Preise und Zahlung', [
    '4.1 Es gelten die Preise auf apensum.ch bei Vertragsschluss: für Kunden mit Rechnungsadresse in der Schweiz oder in Liechtenstein in Schweizer Franken, für alle anderen mit denselben Zahlen in Euro. Wir sind nicht mehrwertsteuerpflichtig und stellen keine Mehrwertsteuer in Rechnung; werden wir es, kommt sie zu den Preisen hinzu, und wir teilen das nach Ziffer 4.5 mit.',
    '4.2 Massgebend für die Lizenzgebühren der Unternehmen ist die Zahl der aktiven Personen der Organisation, für Vereine die Grösse des Mitgliederverzeichnisses nach Ziffer 13.',
    '4.3 Die Preise sind pro Monat angegeben; Rechnungen stellen wir jährlich im Voraus, für Unternehmen auf das Vertragsjahr und für Vereine auf das Kalenderjahr. Personen und Module, die während des Vertragsjahres hinzukommen, verrechnen wir anteilig ab dem Monat, in dem sie hinzukommen, bis zu dessen Ende mit einer Nachtragsrechnung. Rechnungen sind innert 30 Tagen zu bezahlen; danach ist der Kunde ohne Mahnung in Verzug.',
    '4.4 Bei Zahlungsverzug mahnen wir mit einer Frist von 14 Tagen. Danach können wir die lizenzierten Funktionen auf den Stand nach Ziffer 2.3 beschränken (lesen, stempeln, eigene Zeiterfassung), bis bezahlt ist. Gelöscht wird dabei nichts.',
    '4.5 Preisänderungen teilen wir mindestens 2 Monate im Voraus per E-Mail mit. Sie gelten ab dem nächsten Vertragsjahr (Unternehmen) bzw. dem nächsten Kalenderjahr (Vereine). Ist der Kunde nicht einverstanden, kann er auf ihr Inkrafttreten hin kündigen. Preise, die auf apensum.ch schon für später angekündigt sind, etwa die Vereinspreise ab 2028, sind keine Preisänderung.',
  ]],
  ['Verfügbarkeit, Wartung und Sicherungen', [
    '5.1 Wir betreiben den Dienst sorgfältig und bemühen uns um eine hohe Verfügbarkeit; eine bestimmte Verfügbarkeit sichern wir nicht zu.',
    '5.2 Wartungsarbeiten führen wir wenn möglich ausserhalb der Bürozeiten durch. Längere Unterbrüche kündigen wir mindestens 48 Stunden im Voraus in der App oder per E-Mail an.',
    '5.3 Wir sichern die Daten tagsüber jede Stunde und jede Nacht, verschlüsselt und auf Speicher eines anderen Anbieters in der Schweiz. Sicherungen bewahren wir bis zu 12 Monate auf, nach dem Alter ausgedünnt, und wir prüfen jeden Monat, ob sich die neueste wiederherstellen lässt. Wiederhergestellt wird jeweils die ganze Installation; einzelne Daten eines Kunden stellen wir auf Anfrage und nach Aufwand aus einer Sicherung zur Verfügung.',
  ]],
  ['Fair Use', [
    '6.1 Der Dienst ist für die übliche Verwaltung einer Organisation gedacht. Damit er für alle Kunden schnell und bezahlbar bleibt, gelten die folgenden Grenzen; für einzelne Angebote können sie auf apensum.ch höher sein.',
    '6.2 E-Mail-Versand an viele Empfänger (Mailings, Rechnungen per E-Mail, News, Einladungen zu Terminen): bis 100 Empfänger pro Organisation und Tag über unseren Versand; was darüber hinausgeht, verschickt der Dienst an den Folgetagen. Wer mehr versenden will, verbindet sein eigenes Mailkonto (Organisationseinstellungen → E-Mail-Versand) oder lässt die Grenze von uns anheben. Einzelne Mitteilungen des Dienstes (Einladungen, Passwort, Genehmigungen, Erinnerungen) zählen nicht dazu. Werbung an Empfänger, die nicht eingewilligt haben und weder Mitglieder noch Kunden oder Mitarbeitende des Kunden sind, ist über unseren Versand nicht erlaubt.',
    '6.3 KI-Funktionen: Jede Organisation hat ein monatliches Limit für KI-Funktionen. Ist es erreicht, pausieren die KI-Funktionen bis zum nächsten Monat; alles andere geht weiter. Wer mehr braucht, verbindet eine eigene Azure-OpenAI-Ressource oder bittet uns, das Limit anzuheben.',
    '6.4 Speicherplatz für Dokumente steht im Rahmen der üblichen Verwaltung zur Verfügung. Der Dienst ist kein allgemeiner Dateispeicher und kein Archiv für Videos oder grosse Mediendateien.',
    '6.5 Ein Konto gehört einer Person und wird nicht geteilt. Konten, die als Funktionskonten bezeichnet sind (z. B. für ein Gerät zum Stempeln), sind erlaubt.',
    '6.6 Schnittstellen und Exporte nutzt der Kunde für die eigene Verwaltung. Nicht erlaubt sind Lasttests, Sicherheitstests ohne unsere vorgängige schriftliche Zustimmung, das massenhafte automatisierte Auslesen des Dienstes (ausser über die Verbindung zu KI-Clients nach Ziffer 10.3 im Rahmen ihrer Limits) und Versuche, Grenzen, Zugangsschranken oder die Verschlüsselung zu umgehen.',
    ['6.7 Überschreitet ein Kunde diese Grenzen, gehen wir so vor:',
      'Wir weisen ihn per E-Mail darauf hin und schlagen eine Lösung vor, etwa ein eigenes Mailkonto, ein höheres Limit, Aufräumen oder ein anderes Angebot.',
      'Besteht die Überschreitung nach 30 Tagen weiter, können wir die betroffene Funktion drosseln oder für das Mehr eine Gebühr nach Vereinbarung verlangen.',
      'Nur bei andauernder Überschreitung trotz Hinweis, oder wenn der Betrieb für andere Kunden gefährdet ist, können wir die betroffene Funktion sperren oder nach Ziffer 3.5 kündigen.'],
    '6.8 Gefährdet eine Nutzung den Dienst unmittelbar (Spam, Angriffe, Schadsoftware), dürfen wir die betroffene Funktion sofort sperren; wir informieren den Kunden danach.',
  ]],
  ['Pflichten des Kunden', [
    '7.1 Der Kunde hält die Zugangsdaten geheim, verlangt für Personen mit weiten Rechten die Anmeldung in zwei Schritten und meldet uns einen Verdacht auf Missbrauch sofort.',
    '7.2 Der Kunde ist für die Daten verantwortlich, die er und seine Personen erfassen, und dafür, dass er sie bearbeiten darf. Er vergibt Rollen und Rechte selbst und prüft sie.',
    '7.3 Der Kunde prüft die Ergebnisse des Dienstes (Saldi, Abrechnungen, MWST-Abrechnungen, Lohnexporte, Lohnabrechnungen, Lohnausweise und Lohndeklarationen, Rechnungen, Vorschläge der KI), bevor er sie verwendet. Der Dienst unterstützt die Einhaltung des Arbeitsgesetzes mit Hinweisen; verantwortlich für die Einhaltung bleibt der Kunde.',
    '7.4 Für das Lohnmodul führen wir die gesetzlichen Werte der Sozialversicherungen und die Quellensteuertarife der ESTV jedes Jahr nach. Die Angaben zu den Personen, den Versicherungen und den Verträgen erfasst der Kunde; verantwortlich für die richtige Abrechnung der Löhne und für die Meldungen an Behörden und Versicherungen bleibt er. In Deutschland rechnet der Dienst keine Löhne; er liefert Daten für DATEV.',
    '7.5 Der Kunde nutzt den Dienst nicht für rechtswidrige Inhalte oder Zwecke.',
  ]],
  ['Daten des Kunden', [
    '8.1 Die Daten, die der Kunde im Dienst erfasst, gehören dem Kunden. Wir nutzen sie nur, um den Dienst zu erbringen, und nicht für eigene Zwecke, für Werbung oder für das Training von KI.',
    '8.2 Der Kunde kann seine Daten jederzeit selbst exportieren: mit den Exporten der Module (CSV, Excel, PDF), den Dokumenten und, als Ganzes, mit dem verschlüsselten Umzug auf eine andere Installation (Organisationseinstellungen → Umzug), etwa auf einen eigenen Server mit dem Open-Source-Kern. Einen weiteren Export in einem gängigen, maschinenlesbaren Format erstellen wir auf Anfrage während der Laufzeit und bis 30 Tage danach kostenlos.',
    '8.3 Nach dem Ende des Vertrags bleiben die Daten 30 Tage gespeichert, damit der Kunde sie exportieren kann; danach löschen wir die Organisation. Dabei löschen wir auch die Schlüssel der Organisation und ihrer Personen, womit Dokumente und versiegelte Felder unlesbar werden, auch in den Sicherungen. Die übrigen Daten verschwinden aus den Sicherungen, wenn diese nach Ziffer 5.3 ablaufen, spätestens nach 12 Monaten. Auf Wunsch löschen wir früher. Was wir von Gesetzes wegen aufbewahren müssen (z. B. unsere Rechnungen an den Kunden), bleibt bis zum Ende der Aufbewahrungsfrist.',
    '8.4 Ende-zu-Ende-verschlüsselte Daten (z. B. vertrauliche Dokumente oder Fälle mit Passphrase) können wir nicht lesen und nicht wiederherstellen. Geht die Passphrase oder der Schlüssel verloren, sind diese Daten verloren.',
  ]],
  ['Datenschutz und Auftragsbearbeitung', [
    '9.1 Für die Personendaten, die der Kunde im Dienst bearbeitet, ist der Kunde verantwortlich; wir bearbeiten sie in seinem Auftrag (Art. 9 DSG, Art. 28 DSGVO). Diese Ziffer ist die Vereinbarung darüber.',
    '9.2 Wir bearbeiten die Daten nur, um den Dienst zu erbringen, und nur nach den Weisungen des Kunden, die er mit den Einstellungen des Dienstes und schriftlich gibt. Wer bei uns Zugang zu den Daten hat, ist zur Vertraulichkeit verpflichtet.',
    '9.3 Wir schützen die Daten mit angemessenen technischen und organisatorischen Massnahmen, wie sie auf apensum.ch unter «Sicherheit» beschrieben sind, insbesondere: verschlüsselte Übertragung, verschlüsselte Ablage der Dokumente mit Schlüsseln in einem Schlüsseltresor in der Schweiz, Trennung der Organisationen in der Datenbank, Berechtigungen nach Rollen, ein Audit-Protokoll und verschlüsselte Sicherungen.',
    '9.4 Wir speichern und bearbeiten die Daten in der Schweiz. Wir setzen diese Unterauftragsbearbeiter ein: HOSTKEY B.V., Niederlande (Server in Zürich), Infomaniak Network SA, Genf (E-Mail-Versand und Sicherungen), und Microsoft (Schlüsseltresor und KI-Funktionen, Azure-Region Schweiz). Einen neuen Unterauftragsbearbeiter kündigen wir 30 Tage im Voraus an; der Kunde kann deswegen auf dessen Einsatz hin kündigen.',
    '9.5 Wir unterstützen den Kunden bei Begehren betroffener Personen und bei Fragen der Aufsichtsbehörde, soweit er sie nicht selbst mit dem Dienst beantworten kann. Eine Verletzung der Datensicherheit, die seine Daten betrifft, melden wir ihm ohne Verzug, wenn möglich innert 72 Stunden. Nach dem Ende des Vertrags löschen wir die Daten nach Ziffer 8.3.',
    '9.6 Für die Daten, die wir als Verantwortliche bearbeiten (Konto, Rechnungen, Support, Website), gilt unsere Datenschutzerklärung auf apensum.ch.',
  ]],
  ['KI-Funktionen', [
    '10.1 Die KI-Funktionen des Dienstes laufen ausschliesslich über Azure OpenAI in der Schweiz. Die Inhalte werden nicht zum Training verwendet.',
    '10.2 Ergebnisse der KI können falsch sein. Der Kunde prüft sie, bevor er sie übernimmt.',
    '10.3 Schaltet der Kunde die Verbindung zu eigenen KI-Clients (MCP) ein, holen die KI-Dienste, die seine Personen verbinden, Daten mit deren Rechten ab und können, wenn er es erlaubt, Daten ändern. Diese Anbieter wählt der Kunde; sie sind nicht unsere Unterauftragsbearbeiter, und für die Weitergabe an sie ist der Kunde verantwortlich. Die Verbindung ist standardmässig aus; nur ein Inhaber der Organisation schaltet sie ein, und er kann sie jederzeit ausschalten, womit alle Verbindungen enden.',
  ]],
  ['Rechte am Dienst', [
    '11.1 Der Kunde erhält für die Laufzeit das nicht übertragbare Recht, den Dienst für die eigene Organisation zu nutzen.',
    '11.2 Der Kern afundum ist Open Source unter der GNU AGPL-3.0; die Module, die auf apensum.ch als proprietär bezeichnet sind, bleiben unser Eigentum. Die Rechte aus der AGPL-3.0 bleiben von diesen AGB unberührt.',
  ]],
  ['Haftung', [
    '12.1 Wir haften unbeschränkt für Schäden, die wir absichtlich oder grobfahrlässig verursachen, und für Personenschäden.',
    '12.2 Für leichte Fahrlässigkeit haften wir nur für direkte Schäden und höchstens bis zur Höhe der Gebühren, die der Kunde in den 12 Monaten vor dem Schadenereignis bezahlt hat, mindestens aber bis CHF 1\'000. Im Gratisangebot und solange ein Verein den Dienst gratis nutzt, haften wir für leichte Fahrlässigkeit nicht.',
    '12.3 Für Datenverlust haften wir im Rahmen von Ziffer 12.2 nur für den Aufwand, die Daten aus der letzten Sicherung wiederherzustellen.',
    '12.4 Wir haften nicht für indirekte Schäden und Folgeschäden wie entgangenen Gewinn, für Störungen des Internets oder von Diensten Dritter ausserhalb unseres Einflusses, für höhere Gewalt und für Folgen einer Verletzung von Ziffer 7.',
    '12.5 Dieselben Grenzen gelten für unsere Hilfspersonen.',
  ]],
  ['Besondere Bestimmungen für Vereine', [
    '13.1 Vereine zahlen einen Jahrespreis nach der Grösse ihres Mitgliederverzeichnisses, wie er auf apensum.ch steht; Vereine mit bis zu 50 Mitgliedern nutzen den Dienst gratis, im Umfang, den apensum.ch für diese Stufe nennt. Es zählen die Personen mit aktiver Mitgliedschaft am 1. Januar bzw. bei Vertragsschluss; wächst das Verzeichnis im Lauf des Jahres über die Stufe, gilt die höhere Stufe ab dem nächsten Jahr.',
    '13.2 Konten für den Vorstand und für Trainerinnen und Trainer sind im Jahrespreis inbegriffen. Mitglieder nutzen ihr Mitgliederportal über ihren persönlichen Link, ohne eigenes Konto.',
    '13.3 Die ersten 5 Vereine nutzen den Dienst bis 31. Dezember 2027 gratis. Danach gelten die dann auf apensum.ch genannten Preise; wir erinnern spätestens am 31. Oktober 2027 daran, und der Verein kann bis 30. November 2027 auf Ende 2027 kündigen.',
    '13.4 Der Verein ist gegenüber seinen Mitgliedern für die Bearbeitung ihrer Daten verantwortlich und informiert sie darüber, etwa in seiner Datenschutzerklärung oder an der Generalversammlung.',
    '13.5 Wer die Organisation des Vereins verwaltet (Inhaber), bestimmt der Verein. Bei einem Wechsel im Vorstand übertragen die bisherigen Inhaber die Rolle in der App; ist das nicht möglich, übertragen wir sie gegen Nachweis (Protokoll der Generalversammlung oder des Vorstands, Statuten). Bei einem Streit darüber, wer den Verein vertritt, können wir Änderungen an den Inhaberrollen aussetzen, bis der Verein einen Nachweis erbringt; die Daten bleiben unverändert.',
    '13.6 Zieht ein Verein auf eine eigene Installation um, nimmt er seine Daten mit dem Umzug nach Ziffer 8.2 mit.',
    '13.7 Die MWST-Abrechnung, die der Dienst aus der Buchhaltung eines MWST-pflichtigen Vereins vorbereitet, ist ein Entwurf. Der Verein oder seine Treuhänderin prüft sie selbst, bevor er sie bei der Eidgenössischen Steuerverwaltung einreicht. Für die eingereichte Abrechnung und die geschuldete Steuer bleibt der Verein verantwortlich.',
  ]],
  ['Änderungen dieser AGB', [
    '14.1 Wir können diese AGB ändern. Änderungen teilen wir mindestens 6 Wochen vor ihrem Inkrafttreten per E-Mail an die Inhaber der Organisation und in der App mit, mit einem Hinweis auf das Widerspruchsrecht.',
    '14.2 Ist der Kunde nicht einverstanden, kann er bis zum Inkrafttreten widersprechen und den Vertrag auf diesen Zeitpunkt kündigen; er erhält den nicht genutzten Teil der im Voraus bezahlten Gebühren zurück. Widerspricht er nicht, gelten die neuen AGB als angenommen.',
    '14.3 Änderungen, die nur zugunsten des Kunden sind oder die ein Gesetz verlangt, gelten ab ihrer Mitteilung.',
  ]],
  ['Schlussbestimmungen', [
    '15.1 Mitteilungen erfolgen per E-Mail an die Adresse der Inhaber der Organisation bzw. an {{email}}, oder in der App.',
    '15.2 Ist eine Bestimmung unwirksam, bleiben die übrigen gültig; an ihre Stelle tritt eine Regelung, die ihrem Zweck am nächsten kommt.',
    '15.3 Es gilt Schweizer Recht unter Ausschluss des Wiener Kaufrechts (CISG). Gerichtsstand ist {{venue}}.',
  ]],
];

// Writes docs/club/README.md and docs/club/beispiele/*: how the Verein module bills fees, matches payments, reminds,
// collects by direct debit, keeps the cash book and shows what a German non-profit club has to watch, on official
// examples and on a sample year of a Swiss and a German club. Every "berechnet" comes from the module itself
// (.core/plugins/club, the payment standards from the core's packages/shared), every "erwartet" is written here by hand
// from the source named beside it. A case that differs is shown as differing, never left out.
//
//   npm run core:setup && (cd .core && npm install)
//   cd .core/apps/api && NODE_PATH=./node_modules npx tsx --conditions=source ../../../scripts/club-doc.ts
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseCamtMovements, parseCamtXml } from '../.core/packages/shared/src/camt';
import { creditorReference, isQrIban, isValidCreditorReference, isValidIban, isValidQrReference, paymentReference, qrPayload, qrReference } from '../.core/packages/shared/src/country/ch-qr-bill';
import { giroCodePayload } from '../.core/packages/shared/src/sepa';
import { debitFileProblems, earliestCollection, isValidCreditorId, pain008Xml, type DebitFile } from '../.core/packages/shared/src/sepa-debit';
import { billsPdf, qrData, remindersPdf, type PdfBill } from '../.core/plugins/club/api/bill-pdf';
import { CASH_TEXTS, cashbookPdf } from '../.core/plugins/club/api/cashbook-pdf';
import { donationPdf, germanReceiptPdf } from '../.core/plugins/club/api/donation-pdf';
import { jubilees, majority, outcome } from '../.core/plugins/club/shared/assembly';
import { journalCsv, yearReport, type CashAccount, type CashEntry, type CashItem } from '../.core/plugins/club/shared/cashbook';
import { DE_CHART } from '../.core/plugins/club/shared/charts/de';
import { billsToCollect, debitEndToEnd, defaultCollection, type DebitBill } from '../.core/plugins/club/shared/debits';
import { DEFAULT_DONATION_TEXT, groupDonations, type DonationRow } from '../.core/plugins/club/shared/donations';
import { DEFAULT_CLUB_SETTINGS, addDays, billBase, billCurrency, billTotals, planRun, type ClubSettings, type PlannedBill, type RunPerson } from '../.core/plugins/club/shared/fees';
import { account, chargeText, shiftHours, unitsOf, type HelperPerson } from '../.core/plugins/club/shared/helpers';
import { allowanceLimit, allowanceTotals, euroWords, receiptProblem, smallClubIncome, sphereOf, sphereReport, taxLimit, withFees, type TaxStatus } from '../.core/plugins/club/shared/nonprofit';
import { billFromPayments, planPayments, planReturns, type PaymentBill } from '../.core/plugins/club/shared/payments';
import { nextLevel, openOf, planReminders, type RemindableBill } from '../.core/plugins/club/shared/reminders';
import { awkCsv, jsReport, type JsAttendance, type JsPerson, type JsTraining } from '../.core/plugins/club/shared/training';
import { ROOT, chf, createDoc, git, runTests } from './doc-lib';

const MODULE = join(ROOT, '.core/plugins/club');
const OUT = join(ROOT, 'docs/club');
const SAMPLES = join(OUT, 'beispiele');
mkdirSync(SAMPLES, { recursive: true });

const link = (text: string, url: string) => `[${text}](${url})`;
const gii = (law: string, n: string, text: string) => link(text, `https://www.gesetze-im-internet.de/${law}/__${n}.html`);
const QR = link('QR-Rechnung, Implementation Guidelines 2.3', 'https://www.six-group.com/dam/download/banking-services/standardization/qr-bill/ig-qr-bill-v2.3-de.pdf');
const EPC = link('EPC069-12', 'https://europeanpaymentscouncil.eu/sites/default/files/kb/file/2022-09/EPC069-12%20v3.0%20Quick%20Response%20Code%20-%20Guidelines%20to%20Enable%20the%20Data%20Capture%20for%20the%20Initiation%20of%20an%20SCT_0.pdf');
const BUBA = link('Bundesbank', 'https://www.bundesbank.de/de/aufgaben/unbarer-zahlungsverkehr/serviceangebot/sepa/glaeubiger-identifikationsnummer-626704');
const JS = link('J+S-Leitfaden', 'https://www.jugendundsport.ch/de/leitfaden-sportarten');
const AO55 = gii('ao_1977', '55', '§ 55 AO'), AO63 = gii('ao_1977', '63', '§ 63 AO'), AO64 = gii('ao_1977', '64', '§ 64 AO');
const ESTG3 = gii('estg', '3', '§ 3 EStG'), ESTG10B = gii('estg', '10b', '§ 10b EStG'), BGB32 = gii('bgb', '32', '§ 32 BGB');

const { out, p, para, table, note, checks, summary, text } = createDoc(chf);
const day = (d: string) => d.split('-').reverse().join('.');
const shown = (v: unknown) => (v === true ? 'ja' : v === false ? 'nein' : String(v).replace(/\n/g, ' ⏎ ').replace(/\|/g, '\\|'));
type Same = [what: string, why: string, expected: string | number | boolean, actual: string | number | boolean];
/** Comparisons of something other than an amount: equal or not. */
const same = (group: string, rows: Same[]) =>
  table(['Fall', 'Grundlage', 'erwartet', 'berechnet', ''], rows.map(([a, b, e, x]) => [a, b, shown(e), shown(x), note(group, e === x)]));
const save = (name: string, data: Buffer | string) => writeFileSync(join(SAMPLES, name), data);
const file = (name: string, label = name) => `[${label}](beispiele/${name})`;

// ---- The two clubs
const CH: ClubSettings = {
  ...DEFAULT_CLUB_SETTINGS, name: 'Turnverein Musterdorf', street: 'Dorfstrasse 1', zip: '8000', city: 'Musterdorf', country: 'CH', iban: 'CH4431999123000889012',
  email: 'kasse@example.org', message: 'Herzlichen Dank für die pünktliche Zahlung.', reminderFees: [0, 10, 0], helperRate: 25,
};
const DE: ClubSettings = {
  ...DEFAULT_CLUB_SETTINGS, name: 'Sportverein Musterstadt e. V.', street: 'Am Sportplatz 3', zip: '50667', city: 'Musterstadt', country: 'DE', iban: 'DE89370400440532013000',
  email: 'kasse@example.org', creditorId: 'DE98ZZZ09999999999',
};
const person = (id: string, firstName: string, lastName: string, birthDate: string, categoryId: string, over: Partial<RunPerson> = {}): RunPerson => ({
  id, firstName, lastName, birthDate, categoryId, householdId: null, street: 'Musterweg 5', zip: '8000', city: 'Musterdorf', country: 'CH', email: null, language: 'de', ...over,
});
const house = (id: string, name: string, over = {}) => ({ id, name, street: 'Musterweg 7', zip: '8000', city: 'Musterdorf', country: 'CH', email: null, ...over });

/** A bank file's entry as Swiss and German banks write it (camt.054). */
interface Booking { id: string; day: string; amount: number; name: string; reference?: string; text?: string; back?: string; endToEnd?: string }
const camt = (iban: string, currency: string, list: Booking[]) => `<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:camt.054.001.08"><BkToCstmrDbtCdtNtfctn><Ntfctn><Acct><Id><IBAN>${iban}</IBAN></Id></Acct>
${list.map((b) => `<Ntry><Amt Ccy="${currency}">${b.amount.toFixed(2)}</Amt><CdtDbtInd>${b.back ? 'DBIT' : 'CRDT'}</CdtDbtInd><Sts><Cd>BOOK</Cd></Sts><BookgDt><Dt>${b.day}</Dt></BookgDt><AcctSvcrRef>${b.id}</AcctSvcrRef>
<NtryDtls><TxDtls><Refs><AcctSvcrRef>${b.id}</AcctSvcrRef>${b.endToEnd ? `<EndToEndId>${b.endToEnd}</EndToEndId>` : ''}</Refs><RltdPties><Dbtr><Nm>${b.name}</Nm></Dbtr></RltdPties>${b.back ? `<RtrInf><Rsn><Cd>${b.back}</Cd></Rsn></RtrInf>` : ''}${b.reference ? `<RmtInf><Strd><CdtrRefInf><Ref>${b.reference}</Ref></CdtrRefInf></Strd></RmtInf>` : b.text ? `<RmtInf><Ustrd>${b.text}</Ustrd></RmtInf>` : ''}</TxDtls></NtryDtls></Ntry>`).join('\n')}
</Ntfctn></BkToCstmrDbtCdtNtfctn></Document>
`;
const pdfBills = (s: ClubSettings, planned: PlannedBill[], issuedOn: string): PdfBill[] => planned.map((b, i) => {
  const ref = paymentReference(s.iban, billBase(2027, i + 1));
  return {
    year: 2027, number: i + 1, name: b.name, street: b.street, zip: b.zip, city: b.city, country: b.country, language: b.language, amount: b.amount, currency: billCurrency(s), iban: s.iban,
    referenceType: ref.type as 'QRR' | 'SCOR', reference: ref.reference, issuedOn, dueOn: addDays(issuedOn, s.dueDays), status: 'open', lines: b.lines, several: b.lines.some((l) => l.personIds.length > 1) || b.lines.length > 1, form: 'formal',
  };
});
const asPayment = (b: PdfBill, paid = 0): PaymentBill => ({ id: `b${b.number}`, number: b.number, name: b.name, reference: b.reference, amount: b.amount, paid, status: 'open', currency: b.currency });
const remindable = (b: PdfBill, paid: number, reminders: RemindableBill['reminders'] = []): RemindableBill => ({ id: `b${b.number}`, status: 'open', amount: b.amount, dueOn: b.dueOn, noReminders: false, paid, reminders });
const must = <T extends { ok: boolean }>(r: T) => { if (!r.ok) throw new Error('bank file not read'); return r as Extract<T, { ok: true }>; };

async function main() {
  const tests = runTests('club');

  // ------------------------------------------------------------------ 2 payment standards
  p('## 2. Rechnungen: amtliche Beispiele', '');
  const G2 = 'Zahlungsstandards';
  p('**Schweiz: QR-Rechnung**', '');
  const ex2 = qrPayload({
    iban: 'CH44 3199 9123 0008 8901 2', amount: 1949.75, currency: 'CHF', referenceType: 'QRR', reference: '210000000003139471430009017', message: 'Auftrag vom 15.10.2020',
    creditor: { name: 'Max Muster & Söhne', street: 'Musterstrasse', houseNumber: '123', zip: '8000', city: 'Seldwyla', country: 'CH' },
    debtor: { name: 'Simon Muster', street: 'Musterstrasse', houseNumber: '1', zip: '8000', city: 'Seldwyla', country: 'CH' },
  }).split('\n');
  same(G2, [
    ['Prüfziffer der QR-Referenz 21 00000 00003 13947 14300 0901?', QR, '210000000003139471430009017', qrReference('21000000000313947143000901')],
    ['Dieselbe Referenz mit falscher Prüfziffer (8 statt 7) gilt', 'Prüfziffer nach Modulo 10', false, isValidQrReference('210000000003139471430009018')],
    ['Prüfziffern der Creditor Reference zu 539007547034', `${QR}, ISO 11649`, 'RF18539007547034', creditorReference('539007547034')],
    ['RF19539007547034 gilt', 'Prüfziffer nach Modulo 97', false, isValidCreditorReference('RF19539007547034')],
    ['CH44 3199 9123 0008 8901 2 ist eine QR-IBAN', 'Instituts-Identifikation 31999, Bereich 30000–31999', true, isQrIban('CH4431999123000889012')],
    ['CH58 0079 1123 0008 8901 2 ist eine QR-IBAN', 'Instituts-Identifikation 00791, gewöhnliche IBAN', false, isQrIban('CH5800791123000889012')],
    ['CH58 0079 1123 0008 8901 3 ist gültig', 'letzte Ziffer verändert', false, isValidIban('CH5800791123000889013')],
    ['Beispiel 2 des Anhangs A: Kopf und Konto', QR, 'SPC\n0200\n1\nCH4431999123000889012', ex2.slice(0, 4).join('\n')],
    ['Beispiel 2: Zahlungsempfänger', QR, 'S\nMax Muster & Söhne\nMusterstrasse\n123\n8000\nSeldwyla\nCH', ex2.slice(4, 11).join('\n')],
    ['Beispiel 2: Betrag und Währung', QR, '1949.75\nCHF', ex2.slice(18, 20).join('\n')],
    ['Beispiel 2: Zahlungspflichtiger', QR, 'S\nSimon Muster\nMusterstrasse\n1\n8000\nSeldwyla\nCH', ex2.slice(20, 27).join('\n')],
    ['Beispiel 2: Referenz, Mitteilung, Schluss', QR, 'QRR\n210000000003139471430009017\nAuftrag vom 15.10.2020\nEPD', ex2.slice(27, 31).join('\n')],
  ]);
  para('„⏎“ steht für den Zeilenwechsel im QR-Code.', 'Die Rechnungsinformationen und den Parameter für eBill, die Beispiel 2 zusätzlich enthält, schreibt das Modul nicht; beide sind freiwillig.');
  p('**Euro-Länder: GiroCode**', '');
  const giro = giroCodePayload({ name: "François D'Alsace S.A.", iban: 'FR14 2004 1010 0505 0001 3M02 606', amount: 12.3, text: 'Client:Marie Louise La Lune' }).split('\n');
  same(G2, [
    ['Beispiel der Version 002: Kopf', EPC, 'BCD\n002', giro.slice(0, 2).join('\n')],
    ['Zeichensatz', 'UTF-8 hat die Nummer 1', '1', giro[2]],
    ['Art, BIC (freiwillig), Empfänger, IBAN, Betrag', EPC, "SCT\n\nFrançois D'Alsace S.A.\nFR1420041010050500013M02606\nEUR12.3", giro.slice(3, 8).join('\n').replace('EUR12.30', 'EUR12.3')],
    ['Zweck, Referenz, Text', EPC, '\n\nClient:Marie Louise La Lune', giro.slice(8, 11).join('\n')],
    ['Gläubiger-Identifikationsnummer DE98ZZZ09999999999 gilt', `Testnummer, ${BUBA}`, true, isValidCreditorId('DE98ZZZ09999999999')],
    ['DE97ZZZ09999999999 gilt', 'Prüfziffer verändert', false, isValidCreditorId('DE97ZZZ09999999999')],
  ]);
  para('Das amtliche Beispiel nutzt den Zeichensatz ISO 8859-1 (Nummer 2) und schreibt den Betrag als EUR12.3; das Modul nutzt UTF-8 und schreibt EUR12.30.', 'Beides ist erlaubt; für den Vergleich ist die Null am Ende weggelassen.');

  // ------------------------------------------------------------------ 3 the Swiss club's year
  p('## 3. Musterjahr Schweiz: Turnverein Musterdorf', '');
  para('Ein erfundener Verein mit elf Mitgliedern im Jahr 2027.', 'Beiträge: Aktiv 180, Jugend 90, Passiv 40, Familie 300 je Haushalt, Ehrenmitglied 0 Franken.', 'Wer aktiv ist, schuldet 8 Helferstunden im Jahr, eine Familie zusammen 8; eine fehlende Stunde kostet 25 Franken.');
  const persons = [
    person('marco', 'Marco', 'Keller', '1982-03-01', 'aktiv', { householdId: 'keller' }), person('nina', 'Nina', 'Keller', '1984-06-12', 'aktiv', { householdId: 'keller' }),
    person('lea', 'Lea', 'Keller', '2014-05-02', 'jugend', { householdId: 'keller' }), person('tim', 'Tim', 'Keller', '2016-09-20', 'jugend', { householdId: 'keller' }),
    person('anna', 'Anna', 'Rossi', '1980-01-15', 'familie', { householdId: 'rossi' }), person('paolo', 'Paolo', 'Rossi', '1979-11-03', 'familie', { householdId: 'rossi' }), person('gina', 'Gina', 'Rossi', '2012-02-28', 'familie', { householdId: 'rossi' }),
    person('peter', 'Peter', 'Brunner', '1955-07-07', 'passiv'), person('sven', 'Sven', 'Frei', '1995-04-18', 'aktiv'), person('rosa', 'Rosa', 'Huber', '1940-12-01', 'ehren'), person('eva', 'Eva', 'Lang', '1990-08-08', 'aktiv'),
  ];
  const households = [house('keller', 'Familie Keller'), house('rossi', 'Familie Rossi', { street: 'Seestrasse 12' })];
  const names = new Map([['aktiv', 'Aktiv'], ['jugend', 'Jugend'], ['passiv', 'Passiv'], ['familie', 'Familie'], ['ehren', 'Ehrenmitglied']]);

  p('### Helferstunden 2026', '');
  const helpers: HelperPerson[] = persons.filter((x) => x.id !== 'eva').map((x) => ({ id: x.id, firstName: x.firstName, lastName: x.lastName, householdId: x.householdId, categoryId: x.categoryId }));
  const units = unitsOf(helpers, new Map(households.map((h) => [h.id, h.name])), [{ categoryId: 'aktiv', hours: 8, perHousehold: false }, { categoryId: 'familie', hours: 8, perHousehold: true }]);
  const rows = account({ units, persons: helpers, done: new Map([['marco', 8], ['nina', 5.5], ['anna', 3], ['paolo', 4], ['peter', 2]]), planned: new Map(), adjustments: new Map([['p:sven', { required: 4, note: 'Unfall' }]]), rate: 25 });
  const G3a = 'Helferstunden';
  const want: [string, string, number, number, string][] = [
    ['Marco Keller', '8 − 8', 0, 0, '8 h geleistet'], ['Nina Keller', '8 − 5,5 = 2,5 h × 25', 2.5, 62.5, '5,5 h geleistet'], ['Familie Rossi', '8 − (3 + 4) = 1 h × 25', 1, 25, 'Anna 3 h, Paolo 4 h'],
    ['Sven Frei', 'vom Vorstand auf 4 h gesenkt, nichts geleistet: 4 h × 25', 4, 100, '0 h geleistet'], ['Peter Brunner', 'schuldet nichts, half 2 h', 0, 0, '2 h geleistet'],
  ];
  table(['Mitglied', 'Geleistet', 'Rechnung', 'fehlt (h), erwartet', 'berechnet', 'Ersatzabgabe, erwartet', 'berechnet', ''], want.map(([n, w, h, c, d]) => {
    const r = rows.find((x) => x.name === n)!;
    return [n, d, w, h, r.missing, chf(c), chf(r.charge), note(G3a, r.missing === h && r.charge === c)];
  }), [3, 4, 5, 6]);
  same(G3a, [
    ['Zahl der Konten', 'Marco, Nina, Sven, Familie Rossi und Peter, der freiwillig half', 5, rows.length],
    ['Schicht 08:00 bis 13:30', '5 h 30 min', 5.5, shiftHours('08:00', '13:30')], ['Schicht 20:00 bis 01:15', 'über Mitternacht: 4 h + 1 h 15 min', 5.25, shiftHours('20:00', '01:15')],
  ]);

  p('### Rechnungslauf', '');
  const charges = rows.filter((r) => r.charge > 0).map((r) => ({ id: r.key, householdId: r.householdId, personId: r.personId, amount: r.charge, textFor: (l: 'de' | 'fr' | 'it' | 'en') => chargeText({ year: 2026, hours: r.missing, rate: 25 }, l) }));
  const fees = [{ categoryId: 'aktiv', amount: 180, perHousehold: false }, { categoryId: 'jugend', amount: 90, perHousehold: false }, { categoryId: 'passiv', amount: 40, perHousehold: false }, { categoryId: 'familie', amount: 300, perHousehold: true }, { categoryId: 'ehren', amount: 0, perHousehold: false }];
  const plan = planRun({ persons, households, fees, billed: new Set(['eva']), categoryNames: names, charges });
  const G3b = 'Rechnungslauf';
  const amountOf = (n: string) => plan.bills.find((b) => b.name === n)?.amount ?? 0;
  checks(G3b, [
    { what: 'Familie Keller', why: '180 + 180 + 90 + 90 + 62.50 Ersatzabgabe', expected: 602.5, actual: amountOf('Familie Keller') },
    { what: 'Familie Rossi', why: '300 einmal für drei Mitglieder + 25', expected: 325, actual: amountOf('Familie Rossi') },
    { what: 'Peter Brunner', why: '40', expected: 40, actual: amountOf('Peter Brunner') },
    { what: 'Sven Frei', why: '180 + 100', expected: 280, actual: amountOf('Sven Frei') },
    { what: 'Alle Rechnungen', why: '602.50 + 325 + 40 + 280', expected: 1247.5, actual: plan.bills.reduce((s, b) => s + b.amount, 0) },
  ]);
  same(G3b, [
    ['Zahl der Rechnungen', 'je Haushalt oder Einzelperson eine', 4, plan.bills.length], ['Beitragsfrei', 'Rosa Huber', 1, plan.free], ['Bereits verrechnet', 'Eva Lang, von Hand eingetragen', 1, plan.alreadyBilled],
    ['Zweiter Lauf im selben Jahr', 'alle sind verrechnet', 0, planRun({ persons, households, fees, billed: new Set(persons.map((x) => x.id)), categoryNames: names }).bills.length],
    ['Kategorie ohne Beitrag', 'das Mitglied wird nicht verrechnet, sondern gemeldet', 'gast', planRun({ persons: [person('x', 'Uwe', 'Gast', '1990-01-01', 'gast')], households, fees, billed: new Set(), categoryNames: names }).missingFee.join()],
  ]);
  const bills = pdfBills(CH, plan.bills, '2027-01-15');
  same(G3b, [
    ['Fällig', '15.01.2027 + 30 Tage', '2027-02-14', bills[0].dueOn],
    ...(['000000000000000020270000015', '000000000000000020270000020', '000000000000000020270000031', '000000000000000020270000046'].map((r, i): Same => [`Referenz der Rechnung ${i + 1}`, `Jahr 2027 und Nummer ${i + 1}, Prüfziffer nach Modulo 10`, r, bills[i].reference])),
    ['Alle vier ergeben eine gültige QR-Rechnung', QR, true, bills.every((b) => qrData(b, CH) !== null)],
  ]);
  save('CH-Rechnungen-2027.pdf', await billsPdf(bills, CH));
  p(`Beleg: ${file('CH-Rechnungen-2027.pdf', 'die vier Rechnungen')}`, '');

  p('### Zahlungen aus der Bankdatei', '');
  const [r1, r2, r3, r4] = bills;
  const bank1 = camt(CH.iban, 'CHF', [
    { id: 'Z1', day: '2027-02-01', amount: 602.5, name: 'Marco Keller', reference: r1.reference }, { id: 'Z2', day: '2027-02-10', amount: 40, name: 'Brunner Peter', text: 'Beitrag 2027' },
    { id: 'Z3', day: '2027-02-20', amount: 200, name: 'Anna Rossi', reference: r2.reference }, { id: 'Z4', day: '2027-02-22', amount: 55, name: 'Kiosk Muster GmbH', text: 'Danke' },
  ]);
  save('CH-Bankdatei-camt054.xml', bank1);
  const entries = must(parseCamtXml(bank1)).entries;
  const planned = planPayments(entries, bills.map((b) => asPayment(b)), new Set());
  const G3c = 'Zahlungen';
  const said = (x: (typeof planned)[number]) => (x.status === 'assigned' ? `Rechnung ${x.billId!.slice(1)}` : x.status === 'duplicate' ? 'schon eingelesen' : x.suggestedBillId ? `Vorschlag: Rechnung ${x.suggestedBillId.slice(1)}` : 'ohne Vorschlag');
  same(G3c, [
    ["602.50 mit Referenz der Rechnung 1", 'Referenz stimmt: zugeordnet', 'Rechnung 1', said(planned[0])], ['40.00 ohne Referenz, „Brunner Peter“', 'Betrag und Name passen nur zu Rechnung 3; eine Person bestätigt', 'Vorschlag: Rechnung 3', said(planned[1])],
    ['200.00 mit Referenz der Rechnung 2', 'Teilzahlung, zugeordnet', 'Rechnung 2', said(planned[2])], ['55.00 von einer fremden Firma', 'nichts passt', 'ohne Vorschlag', said(planned[3])],
    ['Dieselbe Datei noch einmal', 'nichts zählt doppelt', 4, planPayments(entries, bills.map((b) => asPayment(b)), new Set(entries.map((e) => e.externalId))).filter((x) => x.status === 'duplicate').length],
    ['Rechnung 1 nach 602.50', 'ganz bezahlt', 'paid', billFromPayments(602.5, [{ amount: 602.5, bookingDate: '2027-02-01' }]).status], ['Rechnung 2 nach 200.00', '125.00 fehlen', 'open', billFromPayments(325, [{ amount: 200, bookingDate: '2027-02-20' }]).status],
  ]);
  p(`Beleg: ${file('CH-Bankdatei-camt054.xml', 'die Bankdatei')}`, '');

  p('### Mahnungen', '');
  para('Eingestellt sind zwei Stufen: 10 Tage nach der Fälligkeit eine Zahlungserinnerung ohne Gebühr, dann eine letzte Mahnung mit 10 Franken; die Frist beträgt je 14 Tage.', 'Ob ein Verein eine Gebühr verlangen darf, sagen seine Statuten; das Modul prüft es nicht.');
  const G3d = 'Mahnungen';
  const open1 = [remindable(r2, 200), remindable(r4, 0)];
  const run1 = planReminders(open1, '2027-02-25', CH);
  const after1 = remindable(r4, 0, [{ level: 1, dueOn: run1.reminders[1].dueOn, fee: 0 }]);
  const run2 = planReminders([after1], '2027-03-22', CH);
  const after2 = remindable(r4, 0, [...after1.reminders, { level: 2, dueOn: run2.reminders[0].dueOn, fee: 10 }]);
  same(G3d, [
    ['Mahnlauf am 24.02.2027', 'fällig 14.02. + 10 Tage = 24.02.: erst danach', 0, planReminders(open1, '2027-02-24', CH).reminders.length], ['Mahnlauf am 25.02.2027', 'Rechnungen 2 und 4', 2, run1.reminders.length],
    ['Neue Frist', '25.02. + 14 Tage', '2027-03-11', run1.reminders[0].dueOn], ['Letzte Mahnung am 21.03.2027', '11.03. + 10 Tage = 21.03.: erst danach', false, nextLevel(after1, '2027-03-21', CH) !== null],
    ['Letzte Mahnung am 22.03.2027', 'Stufe 2', 2, run2.reminders[0].level], ['Ihre Frist', '22.03. + 14 Tage', '2027-04-05', run2.reminders[0].dueOn],
    ['Nach der letzten Mahnung', 'keine weitere; der Vorstand entscheidet', 1, planReminders([after2], '2027-05-01', CH).done], ['„Nicht mahnen“ angekreuzt', 'keine Mahnung', 0, planReminders([{ ...open1[1], noReminders: true }], '2027-02-25', CH).reminders.length],
  ]);
  checks(G3d, [
    { what: 'Rechnung 2, Zahlungserinnerung', why: '325 − 200', expected: 125, actual: run1.reminders[0].owed }, { what: 'Rechnung 4, Zahlungserinnerung', why: '280, keine Gebühr', expected: 280, actual: run1.reminders[1].owed },
    { what: 'Rechnung 4, letzte Mahnung', why: '280 + 10', expected: 290, actual: run2.reminders[0].owed }, { what: 'Rechnung 4 offen nach Zahlung von 280', why: '290 − 280: die Gebühr bleibt offen, bis sie bezahlt oder erlassen ist', expected: 10, actual: openOf({ ...after2, paid: 280 }) },
  ]);
  save('CH-Letzte-Mahnung.pdf', await remindersPdf([{ bill: r4, level: 2, final: true, issuedOn: '2027-03-22', dueOn: run2.reminders[0].dueOn, fees: 10, paid: 0, owed: run2.reminders[0].owed }], CH));
  p(`Beleg: ${file('CH-Letzte-Mahnung.pdf', 'die letzte Mahnung an Sven Frei')}`, '', 'Familie Rossi zahlt am 05.03. die restlichen 125 Franken, Sven Frei am 01.04. die verlangten 290.', '');
  const totals = billTotals([{ status: 'paid', amount: 602.5, paidAmount: 602.5 }, { status: 'paid', amount: 325, paidAmount: 325 }, { status: 'paid', amount: 40, paidAmount: 40 }, { status: 'paid', amount: 280, fees: 10, paidAmount: 290 }]);
  checks(G3d, [
    { what: 'Verrechnet', why: 'Summe des Rechnungslaufs', expected: 1247.5, actual: totals.billed }, { what: 'Gebühren', why: 'eine letzte Mahnung', expected: 10, actual: totals.fees },
    { what: 'Bezahlt', why: '1’247.50 + 10', expected: 1257.5, actual: totals.paid }, { what: 'Offen', why: 'alles bezahlt', expected: 0, actual: totals.open },
  ]);

  p('### Kassabuch und Jahresrechnung', '');
  const accounts: CashAccount[] = [{ id: 'bank', name: 'Bank', kind: 'bank', openingOn: '2027-01-01', openingBalance: 5000, sort: 0, active: true }, { id: 'kasse', name: 'Kasse', kind: 'cash', openingOn: '2027-01-01', openingBalance: 300, sort: 1, active: true }];
  const item = (id: string, name: string, kind: 'income' | 'expense', sort: number, role: CashItem['role'] = null): CashItem => ({ id, name, kind, role, sort, active: true });
  const items = [item('beitrag', 'Mitgliederbeiträge', 'income', 0, 'fees'), item('mahn', 'Mahngebühren', 'income', 1, 'reminders'), item('spende', 'Spenden', 'income', 2), item('js', 'J+S-Beiträge', 'income', 3), item('fest', 'Sommerfest, Einnahmen', 'income', 4),
    item('halle', 'Hallenmiete', 'expense', 5), item('material', 'Material', 'expense', 6), item('verband', 'Verbandsbeiträge', 'expense', 7), item('einkauf', 'Sommerfest, Einkauf', 'expense', 8)];
  const cash = ([
    ['02-01', 'bank', 'beitrag', 602.5, 'Rechnung 1, Familie Keller'], ['02-10', 'bank', 'beitrag', 40, 'Rechnung 3, Peter Brunner'], ['02-20', 'bank', 'beitrag', 200, 'Rechnung 2, Familie Rossi'], ['03-05', 'bank', 'beitrag', 125, 'Rechnung 2, Familie Rossi, Rest'],
    ['03-10', 'bank', 'material', 480.35, 'Bälle und Matten'], ['03-15', 'bank', 'spende', 150, 'Spende Anna Rossi'], ['04-01', 'bank', 'beitrag', 280, 'Rechnung 4, Sven Frei'], ['04-01', 'bank', 'mahn', 10, 'Rechnung 4, Mahngebühr'], ['04-30', 'bank', 'verband', 600, 'Kantonalverband 2027'],
    ['06-26', 'kasse', 'einkauf', 1150, 'Getränke und Grillgut'], ['06-26', 'kasse', 'fest', 3200, 'Einnahmen Sommerfest'], ['06-28', 'kasse', null, 2000, 'Einzahlung auf die Bank'], ['06-30', 'bank', 'spende', 100, 'Kollekte am Sommerfest'],
    ['09-30', 'bank', 'halle', 1200, 'Gemeinde Musterdorf'], ['10-15', 'bank', 'spende', 100, 'Spende Anna Rossi'], ['11-20', 'bank', 'js', 900, 'J+S-Kurs Jugend'],
  ] as [string, string, string | null, number, string][]).map(([d, a, i, amount, t], n): CashEntry => ({
    id: `k${n}`, kind: i ? items.find((x) => x.id === i)!.kind : 'transfer', accountId: a, toAccountId: i ? null : 'bank', itemId: i, bookedOn: `2027-${d}`, amount, text: t, documentId: null, paymentId: null, billId: null,
  }));
  const budget = new Map([['beitrag', 1200], ['spende', 300], ['js', 900], ['fest', 3000], ['halle', 1200], ['material', 500], ['verband', 600], ['einkauf', 1200]]);
  const report = yearReport(2027, accounts, items, budget, cash);
  const G3e = 'Jahresrechnung';
  const endOf = (id: string) => report.accounts.find((a) => a.id === id)!.end;
  checks(G3e, [
    { what: 'Einnahmen', why: '1’247.50 + 10 + 350 + 900 + 3’200', expected: 5707.5, actual: report.totals.income }, { what: 'Ausgaben', why: '1’200 + 480.35 + 600 + 1’150', expected: 3430.35, actual: report.totals.expense },
    { what: 'Gewinn', why: '5’707.50 − 3’430.35', expected: 2277.15, actual: report.totals.result }, { what: 'Budgetiertes Ergebnis', why: '5’400 − 3’500', expected: 1900, actual: report.totals.budgetIncome - report.totals.budgetExpense },
    { what: 'Bank am 31.12.', why: '5’000 + 1’257.50 + 350 + 900 + 2’000 − 2’280.35', expected: 7227.15, actual: endOf('bank') }, { what: 'Kasse am 31.12.', why: '300 + 3’200 − 1’150 − 2’000', expected: 350, actual: endOf('kasse') },
    { what: 'Zuwachs des Vermögens', why: '7’577.15 − 5’300 = Gewinn', expected: 2277.15, actual: endOf('bank') + endOf('kasse') - 5300 },
  ]);
  same(G3e, [['Bestände und Ergebnis stimmen überein', 'die Einzahlung ist weder Einnahme noch Ausgabe', true, report.balanced]]);
  const byName = (list: { id: string; name: string }[]) => new Map(list.map((x) => [x.id, x.name]));
  save('CH-Jahresrechnung-2027.pdf', await cashbookPdf({ club: CH.name, report, entries: cash, accounts: byName(accounts), items: byName(items), closedOn: '2028-01-20', language: 'de' }));
  save('CH-Journal-2027.csv', `\ufeff${journalCsv(cash, byName(accounts), byName(items), CASH_TEXTS.de.csvHead, CASH_TEXTS.de.transfer)}`);
  p(`Belege: ${file('CH-Jahresrechnung-2027.pdf', 'die Jahresrechnung')}, ${file('CH-Journal-2027.csv', 'das Journal als CSV')}`, '');

  p('### Spenden', '');
  const gift = (id: string, bookedOn: string, amount: number, t: string, over: Partial<DonationRow> = {}): DonationRow => ({ id, bookedOn, amount, text: t, personId: null, personName: null, personLines: [], personLanguage: null, donorName: null, donorAddress: null, ...over });
  const anna = { personId: 'anna', personName: 'Anna Rossi', personLines: ['Seestrasse 12', '8000 Musterdorf'], personLanguage: 'de' as const };
  const gifts = groupDonations([gift('1', '2027-10-15', 100, 'Spende', anna), gift('2', '2027-03-15', 150, 'Spende', anna), gift('3', '2027-06-30', 100, 'Kollekte am Sommerfest')]);
  const G3f = 'Spenden';
  checks(G3f, [{ what: 'Anna Rossi, eine Bestätigung für das Jahr', why: '150 + 100', expected: 250, actual: gifts.donors[0].total }, { what: 'Ohne Namen eingegangen', why: 'Kollekte: keine Bestätigung', expected: 100, actual: gifts.anonymous.total }]);
  save('CH-Spendenbestaetigung.pdf', await donationPdf({ club: CH, year: 2027, donors: gifts.donors, text: DEFAULT_DONATION_TEXT.de, today: '2028-01-20', currency: 'CHF', fallbackLanguage: 'de' }));
  p(`Beleg: ${file('CH-Spendenbestaetigung.pdf', 'die Spendenbestätigung')}`, '');
  para('Ob die Spende abziehbar ist, hängt davon ab, ob der Kanton den Verein als gemeinnützig befreit hat; das Modul prüft das nicht.');

  // ------------------------------------------------------------------ 4 J+S
  p('## 4. Jugend+Sport (Schweiz)', '');
  para(`Die Regeln stehen im ${JS}.`, 'Das Modul zeigt, was zählen dürfte, bevor die Anwesenheit abgeschlossen wird; massgebend ist die Abrechnung in der Nationalen Datenbank Sport (NDS).');
  const G4 = 'Jugend+Sport';
  const kids: JsPerson[] = [['L', 'Leiterin Muster', '1990-01-01'], ['A', 'Lea Keller', '2014-05-02'], ['B', 'Tim Keller', '2016-09-20'], ['C', 'Gina Rossi', '2012-02-28'], ['K5', 'Kind, wird 5', '2022-12-31'], ['K4', 'Kind, wird 4', '2023-01-01'], ['K20', 'Person, wird 20', '2007-01-01'], ['K21', 'Person, wird 21', '2006-12-31']]
    .map(([id, name, birthDate], i) => ({ id, name, birthDate, jsNumber: String(1000001 + i) }));
  const training = (id: string, d: string, over: Partial<JsTraining> = {}): JsTraining => ({ id, day: d, starts: '18:00', minutes: 90, kind: 'training', place: 'Turnhalle', cancelled: false, takenAt: `${d}T20:00:00Z`, ...over });
  const there = (id: string, ids: string[]): JsAttendance[] => ids.map((x) => ({ trainingId: id, personId: x, role: x === 'L' ? 'leader' : 'athlete', present: true }));
  const one = (over: Partial<JsTraining>, ids = ['L', 'A', 'B', 'C']) => jsReport([training('t', '2027-01-12', over)], there('t', ids), kids);
  const counts = (r: ReturnType<typeof one>) => r.valid === 1;
  same(G4, [
    ['3 Teilnehmende', 'mindestens 3', true, counts(one({}))], ['2 Teilnehmende', 'mindestens 3', false, counts(one({}, ['L', 'A', 'B']))], ['Ohne Leiterin', 'eine Leiterperson muss da sein', false, counts(one({}, ['A', 'B', 'C']))],
    ['Dritte Person wird im Jahr 5', '5 bis 20 Jahre', true, counts(one({}, ['L', 'A', 'B', 'K5']))], ['Dritte Person wird 4', '5 bis 20 Jahre', false, counts(one({}, ['L', 'A', 'B', 'K4']))],
    ['Dritte Person wird 20', '5 bis 20 Jahre', true, counts(one({}, ['L', 'A', 'B', 'K20']))], ['Dritte Person wird 21', '5 bis 20 Jahre', false, counts(one({}, ['L', 'A', 'B', 'K21']))],
    ['Training von 60 Minuten', '60 bis 90 Minuten', true, counts(one({ minutes: 60 }))], ['Training von 45 Minuten', '60 bis 90 Minuten', false, counts(one({ minutes: 45 }))],
    ['Trainingstag von 4 Stunden', '4 oder 5 Stunden', true, counts(one({ kind: 'trainingday', minutes: 240 }))], ['Trainingstag von 3 Stunden', '4 oder 5 Stunden', false, counts(one({ kind: 'trainingday', minutes: 180 }))],
  ]);
  const course = (days: string[]) => { const t = days.map((d, i) => training(`t${i}`, d)); return { t, a: t.flatMap((x) => there(x.id, ['L', 'A', 'B', 'C'])) }; };
  const every = (from: string, n: number, step: number) => Array.from({ length: n }, (_, i) => addDays(from, i * step));
  const isCourse = (days: string[]) => { const c = course(days); return jsReport(c.t, c.a, kids).courseOk; };
  same(G4, [
    ['15 Wochen, jede Woche ein Training', '15 Kalenderwochen, 15 Trainings', true, isCourse(every('2027-01-12', 15, 7))], ['14 Wochen, jede Woche ein Training', 'zu kurz', false, isCourse(every('2027-01-12', 14, 7))],
    ['12 Wochen, 24 Trainings', 'genug Trainings, aber keine 15 Kalenderwochen', false, isCourse([...every('2027-01-12', 12, 7), ...every('2027-01-14', 12, 7)])],
    ['29 Wochen, alle zwei Wochen ein Training', '15 Trainings, aber nicht innerhalb von sechs Monaten', false, isCourse(every('2027-01-12', 15, 14))],
    ['Ein Schuljahr, davon 15 Trainings in 15 Wochen', 'innerhalb von sechs Monaten genug', true, isCourse([...every('2027-01-12', 15, 7), '2027-10-05', '2027-11-02'])],
  ]);
  const c15 = course(every('2027-01-12', 15, 7)), full = jsReport(c15.t, c15.a, kids);
  same(G4, [['Teilnehmerstunden des Kurses', '15 Trainings × 3 Kinder × 1,5 h', 67.5, full.hours], ['Zeilen der Datei für die NDS', 'Kopfzeile + 15 × (1 Leiterin + 3 Kinder)', 61, awkCsv(c15.t, c15.a, kids).trim().split('\r\n').length]]);
  save('CH-JS-Anwesenheit.csv', awkCsv(c15.t, c15.a, kids));
  p(`Beleg: ${file('CH-JS-Anwesenheit.csv', 'die Anwesenheiten für die NDS')}`, '');

  // ------------------------------------------------------------------ 5 the German club's year
  p('## 5. Musterjahr Deutschland: Sportverein Musterstadt e. V.', '');
  para('Ein erfundener gemeinnütziger Verein im Jahr 2027; Beträge in Euro.', 'Beiträge: Erwachsene 96, Jugend 48, Familie 150 je Haushalt.', 'Ines Roth und Karl Vogt haben ein SEPA-Lastschriftmandat erteilt; bei Ines Roth wurde schon im Vorjahr eingezogen.');
  const de = { zip: '50667', city: 'Musterstadt', country: 'DE' };
  const dePlan = planRun({
    persons: [person('jan', 'Jan', 'Becker', '1981-02-02', 'familie', { ...de, householdId: 'becker' }), person('mia', 'Mia', 'Becker', '2013-03-03', 'familie', { ...de, householdId: 'becker' }), person('karl', 'Karl', 'Vogt', '1970-10-10', 'erw', de), person('ines', 'Ines', 'Roth', '1988-05-05', 'erw', de), person('ole', 'Ole', 'Sommer', '2011-07-07', 'jugend', de)],
    households: [house('becker', 'Familie Becker', de)], fees: [{ categoryId: 'erw', amount: 96, perHousehold: false }, { categoryId: 'jugend', amount: 48, perHousehold: false }, { categoryId: 'familie', amount: 150, perHousehold: true }], billed: new Set(),
    categoryNames: new Map([['erw', 'Erwachsene'], ['jugend', 'Jugend'], ['familie', 'Familie']]),
  });
  const deBills = pdfBills(DE, dePlan.bills, '2027-01-10');
  const G5a = 'Deutschland: Rechnungen und Lastschrift';
  checks(G5a, [{ what: 'Summe der vier Rechnungen', why: '150 + 96 + 96 + 48', expected: 390, actual: deBills.reduce((s, b) => s + b.amount, 0) }]);
  const debitBills: DebitBill[] = deBills.map((b) => ({ id: `b${b.number}`, number: b.number, status: 'open', currency: 'EUR', dueOn: b.dueOn, owed: b.amount, mandateId: ['Ines Roth', 'Karl Vogt'].includes(b.name) ? `m${b.number}` : null, mandateActive: true, exported: false, returned: false }));
  const collectOn = defaultCollection('2027-01-11', debitBills);
  const toCollect = billsToCollect(debitBills, collectOn);
  for (const b of deBills) if (toCollect.some((x) => x.number === b.number)) b.debit = { mandateReference: b.name === 'Ines Roth' ? 'M-2026-0001' : 'M-2027-0001', ibanHint: b.name === 'Ines Roth' ? 'DE02 •••• 2051' : 'DE89 •••• 3000', collectionDate: collectOn };
  const debitFile: DebitFile = {
    messageId: 'SVM-2027-0001', createdAt: '2027-01-11T10:00:00+01:00', creditor: { name: DE.name, iban: DE.iban, creditorId: DE.creditorId }, collectionDate: collectOn,
    debits: deBills.filter((b) => b.debit).map((b) => ({ endToEndId: debitEndToEnd(b.reference), amount: b.amount, mandateReference: b.debit!.mandateReference, signedOn: b.name === 'Ines Roth' ? '2026-01-05' : '2027-01-04', sequence: b.name === 'Ines Roth' ? 'RCUR' : 'FRST', debtorName: b.name, debtorIban: b.name === 'Ines Roth' ? 'DE02120300000000202051' : 'DE89370400440532013000', text: `Beitrag 2027 Rechnung ${b.number}` })),
  };
  const xml = pain008Xml(debitFile);
  const tag = (t: string, from = xml) => new RegExp(`<${t}(?: [^>]*)?>([^<]*)</${t}>`).exec(from)?.[1] ?? '';
  same(G5a, [
    ...['RF892027000001', 'RF622027000002', 'RF352027000003', 'RF082027000004'].map((r, i): Same => [`Referenz der Rechnung ${i + 1}`, `Jahr 2027 und Nummer ${i + 1}, Prüfziffern nach ISO 11649`, r, deBills[i].reference]),
    ['Fällig', '10.01.2027 + 30 Tage', '2027-02-09', deBills[0].dueOn], ['Einzug am', 'nie vor der Fälligkeit; der 09.02.2027 ist ein Dienstag', '2027-02-09', collectOn],
    ['Früheste Ausführung für eine Datei vom 25.03.2027', 'Karfreitag, Wochenende und Ostermontag sind keine Bankarbeitstage; einer liegt dazwischen (30.03.)', '2027-03-31', earliestCollection('2027-03-25', '2027-03-26')],
    ['Rechnungen in der Datei', 'nur die mit Mandat', 2, toCollect.length], ['Fehler in der Datei', 'keine', 0, debitFileProblems(debitFile).length], ['Summe der Datei', '96 + 96', '192.00', tag('CtrlSum')], ['Zahl der Lastschriften', '', '2', tag('NbOfTxs')],
    ['Erste Lastschrift von Karl Vogt', 'neues Mandat: FRST', 'FRST', tag('SeqTp')], ['Ines Roth', 'Folgelastschrift: RCUR', true, xml.includes('<SeqTp>RCUR</SeqTp>')],
  ]);
  save('DE-Rechnungen-2027.pdf', await billsPdf(deBills, DE));
  save('DE-Lastschrift-pain008.xml', xml);
  p(`Belege: ${file('DE-Rechnungen-2027.pdf', 'die vier Rechnungen')} (mit GiroCode, bei einem Mandat mit der Ankündigung des Einzugs), ${file('DE-Lastschrift-pain008.xml', 'die Lastschriftdatei')}`, '');
  const back = must(parseCamtMovements(camt(DE.iban, 'EUR', [{ id: 'R1', day: '2027-02-12', amount: 99, name: DE.name, back: 'AM04', endToEnd: deBills[1].reference }]))).movements;
  const returned = planReturns(back, deBills.map((b) => ({ ...asPayment(b), debitExported: !!b.debit })), new Set());
  const state = billFromPayments(96, [{ amount: 96, bookingDate: '2027-02-09' }, { amount: -99, bookingDate: '2027-02-12' }]);
  p('Die Bank gibt die Lastschrift von Ines Roth mangels Deckung zurück (AM04) und belastet 3 Euro Gebühr:', '');
  same(G5a, [['Rücklastschrift gehört zu', 'Referenz im End-to-End-Feld', 'b2', returned[0]?.billId ?? ''], ['Grund', 'AM04 = keine Deckung', 'AM04', back[0]?.returnReason ?? ''], ['Rechnung 2 ist wieder', '96 − 99', 'open', state.status]]);
  checks(G5a, [{ what: 'Rechnung 2 offen', why: '96 + 3 Gebühr der Bank', expected: 99, actual: openOf({ amount: 96, paid: state.paidAmount ?? 0, reminders: [] }) }]);

  p('### Gemeinnützigkeit: die vier Bereiche', '');
  const amounts: [string, number][] = [['2100', 18400], ['2200', 3200], ['2300', 2500], ['2500', 1900], ['2510', 6600], ['2530', 4800], ['3100', 120], ['4100', 2750], ['4500', 3100], ['5100', 5400], ['5110', 7250], ['5200', 4000], ['5500', 6900]];
  const lines = amounts.map(([number, amount]) => { const a = DE_CHART.accounts.find((x) => x.number === number)!; return { accountId: number, number, name: a.names.de, type: a.type as 'income' | 'expense', amount, sphere: sphereOf('club-de', number) }; });
  const sph = sphereReport(lines, 2027);
  table(['Konto', 'Bezeichnung', 'Einnahme', 'Ausgabe'], lines.map((l) => [l.number, l.name, l.type === 'income' ? chf(l.amount) : '', l.type === 'expense' ? chf(l.amount) : '']), [2, 3]);
  const res = (s: string) => sph.spheres.find((x) => x.sphere === s)!;
  const G5b = 'Deutschland: Gemeinnützigkeit';
  checks(G5b, [
    { what: 'Ideeller Bereich', why: '(18’400 + 3’200 + 2’500) − (1’900 + 6’600 + 4’800)', expected: 10800, actual: res('ideell').result }, { what: 'Vermögensverwaltung', why: '120', expected: 120, actual: res('assets').result },
    { what: 'Zweckbetrieb', why: '2’750 − 3’100', expected: -350, actual: res('purpose').result }, { what: 'Wirtschaftlicher Geschäftsbetrieb, Einnahmen', why: '5’400 + 7’250 + 4’000', expected: 16650, actual: res('commercial').income },
    { what: 'Wirtschaftlicher Geschäftsbetrieb, Ergebnis', why: '16’650 − 6’900', expected: 9750, actual: res('commercial').result }, { what: 'Alle Einnahmen', why: '24’100 + 120 + 2’750 + 16’650', expected: 43620, actual: sph.income },
    { what: 'Freigrenze des wirtschaftlichen Geschäftsbetriebs', why: `${AO64} Abs. 3`, expected: 50000, actual: taxLimit(2027) }, { what: 'Bis zu diesen Einnahmen keine Pflicht zur zeitnahen Verwendung', why: `${AO55} Abs. 1 Nr. 5`, expected: 100000, actual: smallClubIncome(2027) },
    { what: 'Übungsleiterpauschale', why: `${ESTG3} Nr. 26`, expected: 3300, actual: allowanceLimit('uebungsleiter', 2027) }, { what: 'Ehrenamtspauschale', why: `${ESTG3} Nr. 26a`, expected: 960, actual: allowanceLimit('ehrenamt', 2027) },
  ]);
  const commercial = (n: number) => sphereReport([{ accountId: '5100', number: '5100', name: '', type: 'income', amount: n, sphere: 'commercial' }], 2027).warnings.includes('commercial-over-limit');
  const over = (kind: 'uebungsleiter' | 'ehrenamt', ...n: number[]) => allowanceTotals(n.map((amount) => ({ personId: 'x', kind, amount })), 2027)[0].over;
  const status: TaxStatus = { taxOffice: 'Musterstadt', taxNumber: '123/456/78901', exemptionKind: 'notice', exemptionDate: '2025-06-12', exemptionPeriod: '2022–2024', purposes: 'des Sports', feesDeductible: false };
  same(G5b, [
    ['Hinweis im Musterjahr', '16’650 liegen unter 50’000', false, sph.warnings.length > 0], ['Hinweis bei genau 50’000.00', 'erst wenn die Grenze überschritten ist', false, commercial(50000)], ['Hinweis bei 50’000.01', 'überschritten', true, commercial(50000.01)],
    ['Übungsleiterin mit 1’800 + 1’500', 'genau 3’300', false, over('uebungsleiter', 1800, 1500)], ['Übungsleiterin mit 1’800 + 1’550', '3’350 > 3’300', true, over('uebungsleiter', 1800, 1550)], ['Platzwart mit 960', 'genau 960', false, over('ehrenamt', 960)], ['Platzwart mit 961', '961 > 960', true, over('ehrenamt', 961)],
  ]);
  p('### Zuwendungsbestätigungen', '');
  const same5 = (kind: 'notice' | '60a', d: string, today: string) => receiptProblem({ ...status, exemptionKind: kind, exemptionDate: d }, today) === null;
  const vogt = { personId: 'karl', personName: 'Karl Vogt', personLines: ['Musterweg 5', '50667 Musterstadt'], personLanguage: 'de' as const };
  const deGifts = groupDonations([gift('d1', '2027-04-02', 1000, 'Spende', vogt), gift('d2', '2027-12-06', 234.5, 'Spende', vogt), gift('d3', '2027-08-01', 200, 'Spende', { donorName: 'Muster Bau GmbH', donorAddress: 'Hafenstrasse 9\n50667 Musterstadt' })]);
  const paidFee = { billId: 'b3', number: 3, personId: 'karl', householdId: null, name: 'Karl Vogt', lines: vogt.personLines, language: 'de' as const, paidOn: '2027-02-09', amount: 96 };
  same(G5b, [
    ['Freistellungsbescheid vom 12.06.2025, Bestätigung am 12.06.2030', `${AO63} Abs. 5: nicht länger als fünf Jahre`, true, same5('notice', '2025-06-12', '2030-06-12')], ['… am 13.06.2030', 'taggenau: zu alt', false, same5('notice', '2025-06-12', '2030-06-13')],
    ['Feststellung nach § 60a AO vom 12.06.2025, Bestätigung am 12.06.2028', 'nicht länger als drei Jahre', true, same5('60a', '2025-06-12', '2028-06-12')], ['… am 13.06.2028', 'zu alt', false, same5('60a', '2025-06-12', '2028-06-13')],
    ['1’234,50 Euro in Worten', 'von Hand', 'eintausendzweihundertvierunddreißig Euro fünfzig Cent', euroWords(1234.5)], ['200 Euro in Worten', 'von Hand', 'zweihundert Euro', euroWords(200)],
  ]);
  checks(G5b, [
    { what: 'Karl Vogt, Sammelbestätigung', why: `1’000 + 234.50; der Beitrag an einen Sportverein ist nicht abziehbar (${ESTG10B} Abs. 1 Satz 8)`, expected: 1234.5, actual: deGifts.donors.find((d) => d.name === 'Karl Vogt')!.total },
    { what: 'Dasselbe bei einem Verein mit abziehbaren Beiträgen', why: '1’234.50 + 96', expected: 1330.5, actual: withFees(deGifts.donors, [paidFee], 2027).find((d) => d.name === 'Karl Vogt')!.total },
  ]);
  save('DE-Zuwendungsbestaetigungen-2027.pdf', await germanReceiptPdf({ club: DE, status, year: 2027, donors: deGifts.donors, today: '2028-01-20' }));
  p(`Beleg: ${file('DE-Zuwendungsbestaetigungen-2027.pdf', 'die Bestätigungen')}, eine einzelne und eine Sammelbestätigung mit Anlage`, '');

  // ------------------------------------------------------------------ 6 the assembly
  p('## 6. Mitgliederversammlung', '');
  const G6 = 'Mitgliederversammlung';
  const vote = (y: number, n: number) => (outcome({ votesYes: y, votesNo: n }) === 'accepted' ? 'angenommen' : 'abgelehnt');
  same(G6, [
    ['14 Ja, 10 Nein, 7 Enthaltungen', `mehr Ja als Nein; Mehrheit der abgegebenen Stimmen (${BGB32})`, 'angenommen', vote(14, 10)], ['12 Ja, 12 Nein', 'keine Mehrheit', 'abgelehnt', vote(12, 12)],
    ['Absolutes Mehr bei 31 Stimmen', 'mehr als die Hälfte', 16, majority(31)], ['Absolutes Mehr bei 30 Stimmen', 'mehr als die Hälfte', 16, majority(30)],
    ['Jubiläen 2027', 'Eintritt 2017 (10 Jahre) und 2002 (25), nicht 2016 (11)', '25, 10', jubilees([{ personId: 'a', since: '2017-05-01' }, { personId: 'b', since: '2002-01-01' }, { personId: 'c', since: '2016-01-01' }], '2027-03-19').map((j) => j.years).join(', ')],
  ]);
  para('Enthaltungen zählen im Modul nicht mit.', 'In der Schweiz spricht Art. 67 Abs. 2 ZGB von der Mehrheit der Stimmen der anwesenden Mitglieder; viele Statuten regeln es anders.', 'Verlangen die Statuten das absolute Mehr der Anwesenden oder eine Zweidrittelmehrheit, entscheidet die Versammlung danach und nicht nach der Anzeige; das absolute Mehr zeigt das Modul an.', 'Im ersten Beispiel fehlten dafür zwei Stimmen (14 von nötigen 16).');

  // ------------------------------------------------------------------ 7 tests, 8 limits
  p('## 7. Automatische Tests', '');
  para(`Das Modul hat eigene Tests, die bei jeder Änderung laufen; für diese Fassung liefen ${tests.pass + tests.fail}, davon ${tests.pass} erfolgreich und ${tests.fail} fehlgeschlagen.`, 'Die Namen sind englisch, wie der Code.');
  for (const t of tests.files) if (t.tests.length) p(`**${t.name}**`, '', ...t.tests.map((x) => `- ${x.replace(/\\'/g, "'")}`), '');

  p('## 8. Grenzen', '');
  p('**Was der Verein selbst wissen und entscheiden muss**', '',
    '- Ob Beiträge, Mahngebühren und Ersatzabgaben in den Statuten oder einem Beschluss stehen.', '- Welche Mehrheit die Statuten verlangen und ob Enthaltungen zählen.', '- Ob der Verein steuerbefreit ist und ob Spenden abziehbar sind.',
    '- Welches Konto zu welchem Bereich gehört, wenn der Verein eigene Konten anlegt (Deutschland).', '- Dass Übungsleiter- und Ehrenamtspauschale nicht für dieselbe Tätigkeit gelten; das Modul zählt beide getrennt und warnt nicht, wenn eine Person beide erhält.',
    '- Dass sich die Pauschalen über alle Vereine zusammen bemessen; das Modul kennt nur den eigenen.', '',
    '**Jugend+Sport**', '',
    '- Wohnsitz und Staatsangehörigkeit der Teilnehmenden, die Anerkennung der Leitenden und die Gruppengrössen je Sportart prüft das Modul nicht.', '- Die Dauer des Kurses zählt vom ersten bis zum letzten eingetragenen Training; in der NDS gilt das gemeldete Kursdatum.', '- Bei einem Trainingstag prüft das Modul die Dauer, nicht dass er aus mindestens zwei Trainings besteht.', '',
    '**Nicht vorhanden**', '',
    '- eBill, Firmenlastschrift (B2B) und Lastschrift in der Schweiz (LSV, Debit Direct).', '- Bestätigungen für Sachspenden und den Verzicht auf Erstattung (Deutschland).', '- Steuererklärungen des Vereins und die Übermittlung an ELSTER.', '- Österreich: Rechnungen mit GiroCode gehen, eigene Regeln zur Gemeinnützigkeit fehlen.', '',
    '**In diesem Dokument nicht geprüft**', '',
    '- Keine der Dateien wurde einer Bank oder der NDS übergeben; die Lastschriftdatei wurde nicht gegen das amtliche Schema geprüft.', '- Die Codes auf den Rechnungen wurden nicht mit einer Bank-App gescannt; verglichen ist ihr Inhalt.', '- Die Grenzbeträge für Jahre vor 2026.',
    '- Die Buchhaltung mit Kontenplan (Bilanz, Debitoren, MWST), Anmeldung, Rundschreiben und Mitgliederportal: durch die automatischen Tests abgedeckt, soweit dort genannt.', '- Das Speichern in der Datenbank: Die Musterjahre laufen durch dieselben Rechenregeln wie die Anwendung, aber ohne Datenbank und Bildschirm.', '');

  // ---- Head
  const { groups, all, ok } = summary();
  const body = out.splice(0);
  p('# Wie Apensum einen Verein abrechnet: Beiträge, Zahlungen, Kasse und Gemeinnützigkeit, mit Beispielen und Belegen', '', '> Noch nicht von einer Fachperson geprüft.', '');
  para('Dieses Dokument zeigt, wie das Vereinsmodul von Apensum rechnet, damit Kassierinnen, Revisoren und Vorstände es nachprüfen können.',
    'Es wird aus der Software erzeugt: Jede Angabe in der Spalte „berechnet“ kommt aus dem Modul, jede in der Spalte „erwartet“ ist von Hand eingetragen, mit der Grundlage daneben.', 'Personen, Vereine und Beträge der Musterjahre sind erfunden.');
  p('## 1. Ergebnis', '');
  para(ok === all ? `Alle ${ok} Vergleiche stimmen überein.` : `${ok} von ${all} Vergleichen stimmen überein, ${all - ok} weichen ab.`, 'Was das Modul nicht prüft oder nicht kann, steht in Kapitel 8.');
  table(['Gruppe', 'Vergleiche', 'stimmen', 'weichen ab'], groups.map((g) => [g.name, g.all, g.ok, g.all - g.ok || '–']), [1, 2, 3]);
  const dirty = (dir: string) => (git(dir, 'status', '--porcelain') !== '' ? ' mit noch nicht veröffentlichten Änderungen' : '');
  const version = (dir: string) => `Version \`${git(dir, 'log', '-1', '--format=%h')}\`${dirty(dir)} vom ${git(dir, 'log', '-1', '--format=%cd', '--date=format:%d.%m.%Y')}`;
  table(['Stand', ''], [['Vereinsmodul', version(MODULE)], ['Kern der Software', version(join(ROOT, '.core'))], ['Automatische Tests', `${tests.pass} erfolgreich, ${tests.fail} fehlgeschlagen`]]);
  p('**Inhalt:** 1 Ergebnis · 2 Amtliche Beispiele · 3 Musterjahr Schweiz · 4 Jugend+Sport · 5 Musterjahr Deutschland · 6 Mitgliederversammlung · 7 Automatische Tests · 8 Grenzen', '');
  writeFileSync(join(OUT, 'README.md'), text([...out, ...body]));
  console.log(`${ok}/${all} agree; tests ${tests.pass}/${tests.pass + tests.fail}`);
  for (const g of groups) if (g.ok < g.all) console.log('  differs:', g.name, g.all - g.ok);
}
void main().catch((e) => { console.error(e); process.exit(1); });

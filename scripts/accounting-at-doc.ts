// Writes docs/accounting-at/README.md and docs/accounting-at/beispiele/*: how the accounting module keeps Austrian books,
// works out the Umsatzsteuervoranmeldung and the Zusammenfassende Meldung and writes both files for FinanzOnline, shown
// on official examples and on a sample year. Every "berechnet" comes from the module itself (.core/plugins/accounting),
// every "erwartet" is written here by hand from the source named beside it. A case that differs is shown as differing,
// never left out.
//
//   npm run core:setup && (cd .core && npm install)
//   cd .core/apps/api && NODE_PATH=./node_modules npx tsx --conditions=source ../../../scripts/accounting-at-doc.ts
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { validateXML } from '../.core/node_modules/xmllint-wasm';
import type { BookingVat, SourcedBookingLine } from '../.core/packages/shared/src/bookings';
import { balanced, cents, vatPeriods, type DatedLine, type LedgerAccount, type LedgerEntry, type LedgerGroup, type VatCode } from '../.core/packages/shared/src/ledger';
import { money, reportPdf } from '../.core/plugins/accounting/api/files';
import { entriesOf } from '../.core/plugins/accounting/api/sync';
import { EKR_CHART } from '../.core/plugins/accounting/shared/charts/ekr';
import { codeOfBooking, codeRate, splitVat, type GrossLine } from '../.core/plugins/accounting/shared/effective';
import { settleLines } from '../.core/plugins/accounting/shared/effectiveReturn';
import { uvaXml, zmXml, type Sender } from '../.core/plugins/accounting/shared/finanzonline';
import { balanceSheet, incomeStatement, journalTable, trialBalance, yearBalances, type ReportTable } from '../.core/plugins/accounting/shared/reports';
import { UVA_TEXTS, uvaDue, uvaForm, uvaTable, type UvaForm } from '../.core/plugins/accounting/shared/uva';
import { vatEntryText } from '../.core/plugins/accounting/shared/vat';
import { zmFilings, zmForm, zmTable } from '../.core/plugins/accounting/shared/zm';
import { vatCategoryOf } from '../.core/plugins/billing/shared/billing';
import { ROOT, createDoc, eur, git, runTests, type Check } from './doc-lib';

const MODULE = join(ROOT, '.core/plugins/accounting');
const OUT = join(ROOT, 'docs/accounting-at');
const SAMPLES = join(OUT, 'beispiele');
mkdirSync(SAMPLES, { recursive: true });

const U30 = 'https://formulare.bmf.gv.at/service/formulare/inter-Steuern/pdfs/2026/U30.pdf?open=download';
const U30A = 'https://formulare.bmf.gv.at/service/formulare/inter-Steuern/pdfd/2026/U30a.pdf';
const U13A = 'https://formulare.bmf.gv.at/service/formulare/inter-steuern/pdfd/9999/u13a.pdf';
const USTR = 'https://findok.bmf.gv.at/findok/resources/pdf/d80cb89f-423a-476e-9ecf-e7e30a1e4cfa/19969.16.1.pdf';
const WKO = 'https://www.wko.at/ooe/steuern/einnahmen-ausgabenrechnung-broschuere.pdf';
const ZM_INFO = 'https://www.bmf.gv.at/rechtsnews/steuern-rechtsnews/aktuelle-infos-und-erlaesse/fachinformationen---umsatzsteuer/finanzonline-zm-und-vorsteuerrueckerstattungen-im-eu--ausland.html';
const SCHEMAS = 'https://www.bmf.gv.at/services/finanzonline/informationen-fuer-softwarehersteller/softwarehersteller-erklarungen-und-antraege.html';
const ris = (law: string, n: string) => `https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=${law}&Paragraf=${n}`;
const UGB = (n: string) => `[§ ${n} UGB](${ris('10001702', n)})`;
const USTG = (n: string) => `[§ ${n} UStG](${ris('10004873', n)})`;

const { out, p, para, table, note, verdict, checks, summary, text } = createDoc(eur);
const YEAR = 2027;
const ORG = 'Muster Bau und Handel GmbH';
const UID = 'ATU12345678';
const day = (d: string) => d.split('-').reverse().join('.');

// ---- The books: the chart as the module sets it up, an account's id its number
const TAX = { output: '3500', input: '2500', invest: '2500', country: 'AT' };
const DIFFERENCE = '4800';
const ACCOUNTS: LedgerAccount[] = EKR_CHART.accounts.map((a, i) => ({ id: a.number, number: a.number, type: a.type, name: a.names.de, role: a.role ?? null, donations: false, openingOn: null, sort: i, active: true, vat: null }));
const GROUPS: LedgerGroup[] = EKR_CHART.groups.map((g) => ({ id: `g${g.number}`, number: g.number, name: g.names.de }));
const entries: LedgerEntry[] = [];
const returns = new Set<string>();
const forms: { from: string; to: string; form: UvaForm }[] = [];

type Line = [account: string, debit: number, credit: number, code?: VatCode, partner?: string];
/** An entry as the page books it: entered gross (reverse charge and acquisitions net), split by the module; it must balance. */
function entry(d: string, what: string, lines: Line[], over: Partial<LedgerEntry> = {}): LedgerEntry {
  for (const [a] of lines) if (!ACCOUNTS.some((x) => x.id === a)) throw new Error(`no account ${a}: ${what}`);
  const gross: GrossLine[] = lines.map(([accountId, debit, credit, vatCode, vatPartner]) => ({ accountId, debit, credit, costCentreId: null, vatCode: vatCode ?? null, vatPartner: vatPartner ?? null }));
  const n = entries.length + 1;
  const e: LedgerEntry = {
    id: `e${n}`, number: n, bookedOn: d, text: what, documentId: null, cause: null, openingFor: null,
    party: { table: null, id: null, name: null, address: null }, importRef: null, lines: splitVat(gross, d, TAX), ...over,
  };
  if (!balanced(e.lines)) throw new Error(`does not balance: ${d} ${what}`);
  entries.push(e);
  return e;
}
const dated = (): DatedLine[] => entries.flatMap((e) => e.lines.map((l) => ({ ...l, entryId: e.id, bookedOn: e.bookedOn, opening: e.openingFor !== null })));
/** A quarter's return worked out and booked, as "Buchen" on the page does. */
function closeQuarter(i: number) {
  const period = vatPeriods(YEAR, 'quarter')[i];
  const form = uvaForm(ACCOUNTS, dated(), period.from, period.to, returns);
  const lines = settleLines(form, { ...TAX, difference: DIFFERENCE });
  if (lines.length) returns.add(entry(period.to, vatEntryText('de', period.from, period.to, 'AT'), lines.map((l): Line => [l.accountId, l.debit, l.credit])).id);
  forms.push({ ...period, form });
}

// ---- The sample year
const DE = 'DE333333333', FR = 'FR12345678901', BE = 'BE0123456789';
function sampleYear() {
  const book = (d: string, what: string, ...lines: Line[]) => entry(`${YEAR}-${d}`, what, lines);
  const opening = (a: string, amount: number) => entry(`${YEAR}-01-01`, `Eröffnung ${a}`, amount > 0 ? [[a, amount, 0], ['9880', 0, amount]] : [['9880', -amount, 0], [a, 0, -amount]], { openingFor: a });
  const everyQuarter = (month: string) => {
    book(`${month}-05`, 'Miete Quartal', ['7400', 3000, 0], ['2800', 0, 3000]);
    book(`${month}-25`, 'Gehälter und Sozialaufwand Quartal', ['6200', 9000, 0], ['6500', 1900, 0], ['2800', 0, 10900]);
  };
  opening('2800', 60000); opening('0620', 10000); opening('3150', -40000); opening('9000', -25000);
  // 1st quarter: the four rates
  book('01-12', 'Rechnung 1001, Handelswaren', ['2000', 24000, 0], ['4000', 0, 24000, 'out-standard']);
  book('01-18', 'Lieferant A, Handelswaren', ['5000', 12000, 0, 'in-standard'], ['3300', 0, 12000]);
  book('02-05', 'Rechnung 1002, Fachbücher', ['2000', 5500, 0], ['4010', 0, 5500, 'out-reduced']);
  book('02-10', 'Zahlung Rechnung 1001', ['2800', 24000, 0], ['2000', 0, 24000]);
  book('02-15', 'Zahlung Lieferant A', ['3300', 12000, 0], ['2800', 0, 12000]);
  book('02-16', 'Pflanzen, sofort bezahlt', ['2800', 1130, 0], ['4020', 0, 1130, 'out-reduced2']);
  book('02-20', 'Lebensmittel nach Anlage 3, sofort bezahlt', ['2800', 1049, 0], ['4030', 0, 1049, 'out-superReduced']);
  book('02-22', 'Notebook', ['0620', 2400, 0, 'inv-standard'], ['2800', 0, 2400]);
  everyQuarter('03'); closeQuarter(0);
  // 2nd quarter: the EU, an export, Bauleistungen, a credit note
  book('04-08', 'Zahlung Rechnung 1002', ['2800', 5500, 0], ['2000', 0, 5500]);
  book('04-14', 'Rechnung 1003, Lieferung nach Deutschland', ['2000', 24000, 0], ['4060', 0, 24000, 'out-eu', DE]);
  book('04-20', 'Rechnung 1004, Beratung für eine Firma in Frankreich', ['2000', 3500.8, 0], ['4080', 0, 3500.8, 'out-eu-service', FR]);
  book('04-28', 'Rechnung 1005, Handelswaren', ['2000', 30000, 0], ['4000', 0, 30000, 'out-standard']);
  book('05-04', 'Rechnung 1006, Ausfuhr in die Schweiz', ['2000', 8000, 0], ['4070', 0, 8000, 'out-export']);
  book('05-06', 'Rechnung 1007, Bauleistung für ein Bauunternehmen', ['2000', 4000, 0], ['4090', 0, 4000, 'out-rc']);
  book('05-12', 'Umsatzsteuer 1. Quartal bezahlt', ['3500', 2279, 0], ['2800', 0, 2279]);
  book('05-13', 'Handelswaren aus den Niederlanden', ['5000', 6000, 0, 'acq-standard'], ['3300', 0, 6000]);
  book('05-18', 'Onlinewerbung einer Firma in Irland', ['7650', 1000, 0, 'rc-standard'], ['2800', 0, 1000]);
  book('05-25', 'Bauleistung eines Subunternehmers', ['5700', 2000, 0, 'rc-construction'], ['2800', 0, 2000]);
  book('06-02', 'Gutschrift zu Rechnung 1005', ['4000', 1200, 0, 'out-standard'], ['2000', 0, 1200]);
  book('06-10', 'Zahlungen Rechnungen 1003, 1004, 1006 und 1007', ['2800', 39500.8, 0], ['2000', 0, 39500.8]);
  book('06-15', 'Zahlung Niederlande', ['3300', 6000, 0], ['2800', 0, 6000]);
  book('06-20', 'Lieferant B, Handelswaren', ['5000', 6000, 0, 'in-standard'], ['2800', 0, 6000]);
  everyQuarter('06'); closeQuarter(1);
  // 3rd quarter: more input tax than output tax, a car without input tax
  book('07-06', 'Zahlung Rechnung 1005', ['2800', 28800, 0], ['2000', 0, 28800]);
  book('07-14', 'Rechnung 1008, Lieferung nach Deutschland', ['2000', 30000, 0], ['4060', 0, 30000, 'out-eu', DE]);
  book('08-12', 'Umsatzsteuer 2. Quartal bezahlt', ['3500', 3800, 0], ['2800', 0, 3800]);
  book('08-17', 'Rechnung 1009, Lieferung nach Belgien', ['2000', 35000, 0], ['4060', 0, 35000, 'out-eu', BE]);
  book('08-20', 'Lagereinrichtung', ['0600', 36000, 0, 'inv-standard'], ['2800', 0, 36000]);
  book('08-25', 'Lieferant C, Fachbücher', ['5000', 2200, 0, 'in-reduced'], ['2800', 0, 2200]);
  book('09-02', 'Unterricht, steuerfrei', ['2800', 1200, 0], ['4050', 0, 1200, 'out-exempt']);
  book('09-10', 'Rechnung 1010, Handelswaren, sofort bezahlt', ['2800', 12000, 0], ['4000', 0, 12000, 'out-standard']);
  book('09-15', 'Beratung für eine Firma in den USA', ['2800', 2500, 0], ['4085', 0, 2500, 'out-abroad']);
  book('09-20', 'Beratung für eine Firma in Frankreich', ['2800', 1000.9, 0], ['4080', 0, 1000.9, 'out-eu-service', FR]);
  book('09-22', 'PKW, kein Vorsteuerabzug', ['0630', 24000, 0], ['2800', 0, 24000]);
  everyQuarter('09'); closeQuarter(2);
  // 4th quarter: rounding, the year's end
  book('10-05', 'Zahlungen Rechnungen 1008 und 1009', ['2800', 65000, 0], ['2000', 0, 65000]);
  book('10-12', 'Rechnung 1011, Handelswaren', ['2000', 72000, 0], ['4000', 0, 72000, 'out-standard']);
  for (const d of ['03', '10', '17']) book(`11-${d}`, 'Barverkauf', ['2700', 19.99, 0], ['4000', 0, 19.99, 'out-standard']);
  book('11-18', 'Rückzahlung Umsatzsteuer 3. Quartal', ['2800', 4200, 0], ['3500', 0, 4200]);
  book('11-20', 'Büromaterial', ['7600', 360, 0, 'in-standard'], ['2800', 0, 360]);
  book('12-04', 'Lieferant D, Handelswaren, offen', ['5000', 9600, 0, 'in-standard'], ['3300', 0, 9600]);
  everyQuarter('12');
  book('12-28', `Miete Jänner ${YEAR + 1} im Voraus`, ['2900', 1000, 0], ['2800', 0, 1000]);
  book('12-31', 'Kreditzinsen', ['8310', 1200, 0], ['2800', 0, 1200]);
  book('12-31', 'Abschreibung Lagereinrichtung, ein halbes von 10 Jahren', ['7000', 1500, 0], ['0600', 0, 1500]);
  book('12-31', 'Abschreibung PKW, ein halbes von 8 Jahren', ['7000', 1500, 0], ['0630', 0, 1500]);
  book('12-31', 'Abschreibung Büromaschinen', ['7000', 1500, 0], ['0620', 0, 1500]);
  book('12-31', 'Rückstellung Jahresabschluss', ['7750', 2000, 0], ['3040', 0, 2000]);
  closeQuarter(3);
}

// ---- The return's Kennzahlen
type What = 'base' | 'tax';
const RATED = ['022', '124', '029', '006', '072', '125', '073', '008'] as const, BASES = ['021', '011', '017', '020'] as const;
const KZ = ['000', '021', '011', '017', '020', '022', '124', '029', '006', '057', '048', '070', '072', '125', '073', '008', '090', '060', '065', '066', '082', '067', '095'];
function valueOf(f: UvaForm, kz: string, what: What = 'tax'): number {
  if ((RATED as readonly string[]).includes(kz)) return f.rated[kz as (typeof RATED)[number]][what];
  if ((BASES as readonly string[]).includes(kz)) return f.bases[kz as (typeof BASES)[number]];
  return f[`k${kz}` as 'k000'];
}
const RATE: Record<string, string> = { '022': '20', '124': '4,9', '029': '10', '006': '13', '072': '20', '125': '4,9', '073': '10', '008': '13' };
const kzText = (kz: string, what: What) => {
  const x = UVA_TEXTS.de as unknown as Record<string, string>;
  if (kz === '095') return 'Vorauszahlung oder Überschuss';
  if (RATE[kz]) return `${(['022', '124', '029', '006'].includes(kz) ? x.supplies : x.acquisitions).replace('{{rate}}', RATE[kz])}${what === 'base' ? ', Bemessungsgrundlage' : ', Steuer'}`;
  return x[`k${kz}`];
};
/** The hand-worked returns: Kennzahl, base or tax, the working, the amount. */
type Hand = [kz: string, what: What, why: string, expected: number];
const HAND: { title: string; rows: Hand[] }[] = [
  { title: '1. Quartal: vier Steuersätze', rows: [
    ['000', 'base', '20.000 + 1.000 + 5.000 + 1.000', 27000], ['022', 'base', '24.000 ÷ 1,2', 20000], ['022', 'tax', '20.000 × 20 %', 4000], ['124', 'base', '1.049 ÷ 1,049', 1000], ['124', 'tax', '1.000 × 4,9 %', 49],
    ['029', 'base', '5.500 ÷ 1,1', 5000], ['029', 'tax', '5.000 × 10 %', 500], ['006', 'base', '1.130 ÷ 1,13', 1000], ['006', 'tax', '1.000 × 13 %', 130], ['060', 'tax', '2.000 + 400', 2400], ['095', 'tax', '4.000 + 49 + 500 + 130 − 2.400', 2279]] },
  { title: '2. Quartal: EU, Ausfuhr, Bauleistungen, Gutschrift', rows: [
    ['000', 'base', '4.000 + 8.000 + 24.000 + 24.000', 60000], ['021', 'base', 'Rechnung 1007', 4000], ['011', 'base', 'Rechnung 1006', 8000], ['017', 'base', 'Rechnung 1003', 24000], ['022', 'base', '25.000 − 1.000', 24000], ['022', 'tax', '24.000 × 20 %', 4800],
    ['057', 'tax', 'Irland, 1.000 × 20 %', 200], ['048', 'tax', 'Subunternehmer, 2.000 × 20 %', 400], ['070', 'base', 'Niederlande', 6000], ['072', 'base', 'Niederlande', 6000], ['072', 'tax', '6.000 × 20 %', 1200],
    ['060', 'tax', '6.000 ÷ 6', 1000], ['065', 'tax', 'wie Kennzahl 072', 1200], ['066', 'tax', 'wie Kennzahl 057', 200], ['082', 'tax', 'wie Kennzahl 048', 400], ['095', 'tax', '4.800 + 200 + 400 + 1.200 − 1.000 − 1.200 − 200 − 400', 3800]] },
  { title: '3. Quartal: Vorsteuerüberschuss, steuerfreie Umsätze, PKW', rows: [
    ['000', 'base', '65.000 + 1.200 + 10.000', 76200], ['017', 'base', '30.000 + 35.000', 65000], ['020', 'base', 'Unterricht', 1200], ['022', 'base', '12.000 ÷ 1,2', 10000], ['022', 'tax', '10.000 × 20 %', 2000],
    ['060', 'tax', '6.000 + 200, für den PKW nichts', 6200], ['095', 'tax', '2.000 − 6.200', -4200]] },
  { title: '4. Quartal: Rundung', rows: [
    ['000', 'base', '60.000 + 3 × 16,66', 60049.98], ['022', 'base', '60.000 + 3 × 16,66', 60049.98], ['022', 'tax', '60.049,98 × 20 % = 12.009,996', 12010], ['060', 'tax', '60 + 1.600', 1660], ['095', 'tax', '12.010 − 1.660', 10350]] },
];

// ---- Single cases
const oneLine = (account: string, side: 'debit' | 'credit', code: VatCode, amount = 1000, partner?: string, d = `${YEAR}-05-10`): DatedLine[] =>
  splitVat([{ accountId: account, debit: side === 'debit' ? amount : 0, credit: side === 'credit' ? amount : 0, vatCode: code, vatPartner: partner ?? null }], d, TAX).map((l) => ({ ...l, entryId: 'x', bookedOn: d, opening: false }));
const formOf = (lines: DatedLine[]) => uvaForm(ACCOUNTS, lines, '2000-01-01', '2099-12-31');
/** The Kennzahlen lines land on, without 095. */
const kzOf = (lines: DatedLine[]) => { const f = formOf(lines); return KZ.filter((k) => k !== '095' && valueOf(f, k, 'base') !== 0).join(', ') || 'keine'; };
/** An invoice without VAT to a customer in a country, as billing hands it over and the sync books it. */
function invoiced(country: string, vatNumber: string | null): string {
  const category = vatCategoryOf(0, { country: 'AT', vatNumber: UID, smallBusiness: false }, { country, vatNumber });
  const vat: BookingVat = { side: 'output', kind: 'exempt', rate: 0, amount: 0, ...(category === 'AE' ? { abroad: 'eu' as const } : category === 'O' ? { abroad: 'other' as const } : {}) };
  const line: SourcedBookingLine = {
    source: 'billing', date: `${YEAR}-05-10`, doc: '1', description: 'Rechnung', debit: '2000', credit: '4000', amount: 1000, currency: 'EUR', vatCode: '', vatAmount: 0, costCenter: '', vat,
    cause: { kind: 'billing.invoice', table: 'billing.invoices', id: '1' },
  };
  const { booked } = entriesOf([line], { on: () => true, codeOf: (v, number) => codeOfBooking(v, { number }, 'AT'), country: 'AT' }, 'EUR');
  return kzOf(booked.flatMap((b) => b.lines.map((l): DatedLine => ({ accountId: l.number!, debit: l.debit, credit: l.credit, ...(l.vat ? { vat: l.vat } : {}), entryId: 'x', bookedOn: b.bookedOn, opening: false }))));
}

// ---- Writing
async function pdf(t: ReportTable, name?: string): Promise<string> {
  const file = `${name ?? t.fileName}.pdf`;
  writeFileSync(join(SAMPLES, file), await reportPdf(t, ORG, 'AT'));
  return `[${t.title}](beispiele/${file})`;
}
/** A report's rows as Markdown, groups and totals bold, accounts indented as the chart's tree. */
function report(t: ReportTable) {
  const numbers = t.columns.flatMap((c, i) => (c.kind === 'number' ? [i] : []));
  table(t.columns.map((c) => c.header), t.rows.map((r) => r.cells.map((c, i) => {
    const s = c === null || c === '' ? '' : typeof c === 'number' && t.columns[i].kind === 'number' ? eur(c) : String(c);
    const pad = i === 0 && r.depth ? '&nbsp;'.repeat(r.depth * 3) : '';
    return s ? `${pad}${r.style === 'account' || r.style === 'note' ? s : `**${s}**`}` : '';
  })), numbers);
}
const compared = (g: string, rows: [string, string, number, number, number?][]) => checks(g, rows.map(([what, why, expected, actual, tolerance]): Check => ({ what, why, expected, actual, tolerance })));
const same = (g: string, head: string[], rows: [string, string, string][]) => table([...head, ''], rows.map(([what, e, a]) => [what, e, a, note(g, e === a)]));
const sender = (d: string, packet: number): Sender => ({ taxNumber: '123456789', exemptRef: '11', date: d, time: '09:30:00', packet });
async function valid(xml: string, schema: string): Promise<string> {
  const r = await validateXML({ xml: [{ fileName: 'file.xml', contents: xml }], schema: [{ fileName: schema, contents: readFileSync(join(MODULE, 'test/xsd', schema), 'latin1') }] });
  if (!r.valid) console.log(schema, r.errors.map((e) => e.message));
  return r.valid ? 'gültig' : 'ungültig';
}

async function main() {
  const tests = runTests('accounting');
  const version = git(MODULE, 'rev-parse', '--short', 'HEAD');
  const dirty = git(MODULE, 'status', '--porcelain');
  sampleYear();
  const lines = dated();

  // ---- Body first, the summary needs its results
  p('## 2. Steuersätze', '');
  const pct = (n: number) => `${String(n).replace('.', ',')} %`;
  const rate = (what: string, e: number, code: VatCode) => { const a = codeRate(code, `${YEAR}-01-01`, 'AT'); return [what, pct(e), pct(a), verdict('Steuersätze', e, a)]; };
  table(['', 'amtlich', 'im Modul', ''], [
    rate('Normalsteuersatz, § 10 Abs. 1', 20, 'out-standard'), rate('Ermäßigter Steuersatz, § 10 Abs. 2', 10, 'out-reduced'), rate('Ermäßigter Steuersatz, § 10 Abs. 3', 13, 'out-reduced2'),
    rate('Lebensmittel nach Anlage 3, § 10 Abs. 1a, seit 1.7.2026', 4.9, 'out-superReduced'),
  ], [1, 2]);
  para(`Quelle: ${USTG('10')}.`, 'Bei Buchungen von Hand gilt der Satz am Buchungstag, aus der Fakturierung kommt der Satz der Rechnung mit.');

  // ---- Official examples
  p('## 3. Amtliche Rechenbeispiele', '');
  p('### 3.1 Umsatzsteuerrichtlinien', '');
  para(`Die [Umsatzsteuerrichtlinien 2000](${USTR}) (UStR) des Bundesministeriums für Finanzen rechnen Beispiele vor, hier in der Fassung vom 28. November 2019.`, 'Es gibt neuere Fassungen; die verwendeten Steuersätze von 10, 13 und 20 % gelten weiterhin.', 'Die Spalte „erwartet“ ist aus den Richtlinien abgeschrieben, die Spalte „berechnet“ kommt aus dem Modul.');
  const sale = (...parts: [VatCode, number][]) => formOf(parts.flatMap(([code, gross]) => oneLine('4000', gross < 0 ? 'debit' : 'credit', code, Math.abs(gross))));
  const taxOf = (f: UvaForm) => f.tax;
  const half = sale(['out-reduced2', 70], ['out-reduced', 20]), split = sale(['out-reduced2', 78], ['out-reduced', 52]);
  const discount = sale(['out-standard', 120], ['out-standard', -3.6]), bill = sale(['out-reduced', 66], ['out-reduced', 110], ['out-standard', 120], ['out-standard', 72]);
  const kiosk = sale(['out-exempt', 10000], ['out-reduced', 22000], ['out-standard', 24000]);
  const last = sale(['out-standard', 10800000], ['out-standard', -1800000], ['out-standard', -2400000], ['out-standard', -3600000]);
  compared('Umsatzsteuerrichtlinien', [
    ['Rz 1369, Halbpension: Beherbergung zu 13 %', '70 € ÷ 1,13', 61.95, half.rated['006'].base], ['Halbpension: Verköstigung zu 10 %', '20 € ÷ 1,1', 18.18, half.rated['029'].base], ['Halbpension: Umsatzsteuer', '', 9.87, taxOf(half)],
    ['Rz 1369 ff., Pauschalpreis 130 €: 60 % Beherbergung', '78 € ÷ 1,13', 69.03, split.rated['006'].base], ['Pauschalpreis: 40 % Verköstigung', '52 € ÷ 1,1', 47.27, split.rated['029'].base], ['Pauschalpreis: Umsatzsteuer', '', 13.7, taxOf(split)],
    ['Rz 1518, Rechnung mit zwei Steuersätzen: Entgelte', '60 + 100 + 100 + 60', 320, bill.taxable], ['Rechnung mit zwei Steuersätzen: Umsatzsteuer', '6 + 10 + 20 + 12', 48, taxOf(bill)],
    ['Endrechnung nach drei Abschlagszahlungen: Restentgelt', '9.000.000 − 6.500.000', 2500000, last.rated['022'].base], ['Endrechnung: Umsatzsteuer darauf', '1.800.000 − 1.300.000', 500000, taxOf(last)],
    ['Rz 1737, zu niedrig ausgewiesene Steuer: geschuldet', '2.200 € × 0,166666, amtlich abgeschnitten', 366.66, taxOf(sale(['out-standard', 2200])), 0.0101],
    ['Rz 2383, 3 % Skonto vom Gesamtpreis: Entgelt', '116,40 € ÷ 1,2', 97, discount.rated['022'].base], ['Skonto vom Gesamtpreis: Umsatzsteuer', '20 % von 97 €', 19.4, taxOf(discount)],
    ['Rz 2400, Preisnachlassgutschein: Minderung beim Hersteller', '200 € − 60 €', 140, taxOf(sale(['out-standard', 1200], ['out-standard', -360]))], ['Gutschein: Verkauf an den Endabnehmer, Entgelt', '2.400 € ÷ 1,2', 2000, sale(['out-standard', 2400]).rated['022'].base],
    ['Rz 2573, Trafik: Umsätze zu 10 %', '22.000 € ÷ 1,1', 20000, kiosk.rated['029'].base], ['Trafik: Umsätze zu 20 %', '24.000 € ÷ 1,2', 20000, kiosk.rated['022'].base], ['Trafik: steuerbare Umsätze', '10.000 + 20.000 + 20.000', 50000, kiosk.k000],
    ['Rz 2953, Hotelaufenthalt um 1.130 €: Entgelt', '1.130 € ÷ 1,13', 1000, sale(['out-reduced2', 1130]).rated['006'].base], ['Hotelaufenthalt, Einkauf um 1.017 €: Vorsteuer', '1.017 € − 900 €', 117, formOf(oneLine('5700', 'debit', 'in-reduced2', 1017)).k060],
  ]);
  p('### 3.2 Ein Monat nach der Broschüre der Wirtschaftskammer', '');
  para(`Die Broschüre [Die Einnahmen-Ausgaben-Rechnung](${WKO}) der Wirtschaftskammer rechnet auf Seite 23 einen März vor: Einnahmen von 7.200 € und vier Ausgaben mit Vorsteuer.`);
  const march = formOf([...oneLine('4000', 'credit', 'out-standard', 5600), ...oneLine('4000', 'credit', 'out-standard', 1200), ...oneLine('4000', 'credit', 'out-standard', 400), ...([['7400', 600], ['5000', 120], ['7600', 456], ['7600', 30]] as [string, number][]).flatMap(([a, n]) => oneLine(a, 'debit', 'in-standard', n))]);
  compared('Broschüre der Wirtschaftskammer', [['Umsatz netto, Kennzahl 022', '7.200 € ÷ 1,2', 6000, march.rated['022'].base], ['Umsatzsteuer', '', 1200, march.tax], ['Vorsteuer, Kennzahl 060', '100 + 20 + 76 + 5', 201, march.k060], ['Vorauszahlung, Kennzahl 095', '1.200 − 201', 999, march.k095]]);
  p('### 3.3 Fristen', '');
  const quarters = zmFilings('AT', YEAR, 'quarter', []), months = zmFilings('AT', YEAR, 'month', []);
  same('Fristen', ['Fall', 'erwartet', 'im Modul'], [
    ['Voranmeldung März (Beispiel der Broschüre)', `15.05.${YEAR}`, day(uvaDue(`${YEAR}-03-31`))], ['Voranmeldung Dezember', `15.02.${YEAR + 1}`, day(uvaDue(`${YEAR}-12-31`))], ['Voranmeldung 2. Quartal', `15.08.${YEAR}`, day(uvaDue(`${YEAR}-06-30`))],
    ['Zusammenfassende Meldung Jänner', `28.02.${YEAR}`, day(months[0].due)], ['Zusammenfassende Meldung 1. Quartal', `30.04.${YEAR}`, day(quarters[0].due)], ['Zusammenfassende Meldung 4. Quartal', `31.01.${YEAR + 1}`, day(quarters[3].due)],
  ]);
  para(`Quellen: die Voranmeldung ist am 15. des zweitfolgenden Monats fällig ([Ausfüllhilfe U 30a](${U30A})), die Zusammenfassende Meldung am Ende des folgenden Monats ([Ausfüllhilfe U 13a](${U13A})).`, 'Fällt der Tag auf ein Wochenende oder einen Feiertag, verschiebt sich die Frist auf den nächsten Werktag; das Modul nennt immer den Kalendertag.');
  p('### 3.4 Zusammenfassende Meldung', '');
  para(`Die [Ausfüllhilfe U 13a](${U13A}) zeigt fünf Beispiele, das Ministerium beantwortet außerdem die [Frage nach den Cent](${ZM_INFO}).`);
  const listed = (code: VatCode, amount: number, partner: string) => zmForm('AT', quarters[1], oneLine('4060', 'credit', code, amount, partner)).rows.map((r) => `${r.partner}, ${{ L: 'Lieferung', S: 'sonstige Leistung', D: 'Dreiecksgeschäft' }[r.kind]}, ${r.amount}`).join('; ') || 'nichts';
  same('Zusammenfassende Meldung: Beispiele U 13a', ['Beispiel', 'amtlich', 'im Modul'], [
    ['1, Maschine nach Deutschland', 'DE333333333, Lieferung, 50000', listed('out-eu', 50000, 'DE333333333')], ['2, Verbringen in die eigene Betriebsstätte in Deutschland', 'DE444444444, Lieferung, 60000', listed('out-eu', 60000, 'DE444444444')],
    ['3, Dreiecksgeschäft, das Unternehmen ist der erste Lieferer', 'SE777777777777, Lieferung, 70000', listed('out-eu', 70000, 'SE777777777777')], ['4, Dreiecksgeschäft, das Unternehmen ist der Erwerber', 'LU99999999, Dreiecksgeschäft, 20000', listed('out-triangular', 20000, 'LU99999999')],
    ['5, Beförderung für ein deutsches Unternehmen', 'DE555555555, sonstige Leistung, 10000', listed('out-eu-service', 10000, 'DE555555555')], ['Bemessungsgrundlage 2.708.892,75 €', 'DE333333333, Lieferung, 2708892', listed('out-eu', 2708892.75, 'DE333333333')],
  ]);
  para('Für Beispiel 4 gibt es einen eigenen Steuercode.', 'Eine solche Lieferung steht nur in der Zusammenfassenden Meldung, in keiner Kennzahl der Voranmeldung (UStR Rz 4164 und 4192); den Erwerb dazu (Kennzahl 077) trägt die Firma selbst ein.');

  // ---- Which Kennzahl
  p('## 4. Welcher Geschäftsfall in welche Kennzahl kommt', '');
  para(`Die Spalte „amtlich“ folgt dem [Formular U 30 für 2026](${U30}) in der Fassung vom 13.03.2026 und der [Ausfüllhilfe U 30a](${U30A}).`, 'Die Spalte „im Modul“ zeigt, wo ein Betrag landet, der mit dem genannten Steuercode gebucht oder aus der Fakturierung übernommen wird.');
  const g4 = 'Kennzahlen der Voranmeldung';
  const kz = (rows: [string, string, string, string][]) => table(['Geschäftsfall', 'amtlich', 'im Modul', 'bestimmt durch', ''], rows.map(([w, e, a, by]) => [w, e, a, by, note(g4, e === a)]), [1, 2]);
  const sold = (code: VatCode) => kzOf(oneLine('4000', 'credit', code)), bought = (code: VatCode, account = '5000') => kzOf(oneLine(account, 'debit', code));
  p('**Umsätze**', '');
  kz([
    ['Lieferung oder Leistung zu 20 %', '000, 022', sold('out-standard'), 'Code'], ['Lieferung oder Leistung zu 10 %', '000, 029', sold('out-reduced'), 'Code'], ['Lieferung oder Leistung zu 13 %', '000, 006', sold('out-reduced2'), 'Code'], ['Lebensmittel zu 4,9 %', '000, 124', sold('out-superReduced'), 'Code'],
    ['Warenlieferung an ein Unternehmen im übrigen Gemeinschaftsgebiet', '000, 017', sold('out-eu'), 'Code'], ['Ausfuhr in ein Drittland', '000, 011', sold('out-export'), 'Code'], ['Bauleistung an ein Bauunternehmen (§ 19 Abs. 1a)', '000, 021', sold('out-rc'), 'Code'],
    ['Steuerfrei ohne Vorsteuerabzug, zum Beispiel Unterricht', '000, 020', sold('out-exempt'), 'Code'], ['Dienstleistung an ein Unternehmen im übrigen Gemeinschaftsgebiet, dort steuerbar', 'keine', sold('out-eu-service'), 'Code'], ['Leistung, deren Ort im Drittland liegt', 'keine', sold('out-abroad'), 'Code'],
    ['Lieferung des Erwerbers in einem Dreiecksgeschäft (Art. 25)', 'keine', sold('out-triangular'), 'Code'],
    ['Rechnung für eine Dienstleistung an eine Firma in Deutschland mit UID', 'keine', invoiced('DE', DE), 'Fakturierung'], ['Rechnung für eine Dienstleistung an eine Firma in den USA', 'keine', invoiced('US', null), 'Fakturierung'],
    ['Rechnung für eine Dienstleistung an eine Firma in der Schweiz', 'keine', invoiced('CH', null), 'Fakturierung'], ['Steuerfreie Rechnung im Inland', '000, 020', invoiced('AT', null), 'Fakturierung'],
  ]);
  p('**Einkäufe**', '');
  kz([
    ['Eingangsrechnung mit Vorsteuer, Aufwand', '060', bought('in-standard'), 'Code'], ['Eingangsrechnung mit Vorsteuer, Anlagevermögen', '060', bought('inv-standard', '0600'), 'Code'],
    ['Innergemeinschaftlicher Erwerb zu 20 %', '070, 072, 065', bought('acq-standard'), 'Code'], ['Innergemeinschaftlicher Erwerb zu 10 %', '070, 073, 065', bought('acq-reduced'), 'Code'], ['Innergemeinschaftlicher Erwerb zu 13 %', '070, 008, 065', bought('acq-reduced2'), 'Code'], ['Innergemeinschaftlicher Erwerb zu 4,9 %', '070, 125, 065', bought('acq-superReduced'), 'Code'],
    ['Dienstleistung eines ausländischen Unternehmens (§ 19 Abs. 1 zweiter Satz), zum Beispiel Onlinewerbung aus Irland', '057, 066', bought('rc-standard', '7650'), 'Code'], ['Bauleistung eines Subunternehmers (§ 19 Abs. 1a)', '048, 082', bought('rc-construction', '5700'), 'Code'],
  ]);
  para('**Aus der Fakturierung:** Sie unterscheidet nicht zwischen Waren und Dienstleistungen; eine Warenlieferung ins Ausland braucht eine Korrekturbuchung mit dem Code für Kennzahl 017 oder 011.', 'Eine Bauleistung mit Übergang der Steuerschuld kommt als steuerfreie Rechnung im Inland an, also in 020, und braucht eine Korrekturbuchung mit dem Code für Kennzahl 021.');

  // ---- The sample year
  p('## 5. Ein ganzes Geschäftsjahr mit allen Belegen', '');
  para(`Eine erfundene Firma, die ${ORG}, ${YEAR}: Einheitskontenrahmen, Sollbesteuerung, vierteljährliche Voranmeldung.`, `${entries.length} Buchungen, jede vom Modul in Netto und Steuer aufgeteilt.`, 'Das Journal enthält sie alle; die Zahlen in den Spalten „Rechnung von Hand“ lassen sich daraus nachrechnen.');
  const ctx = { year: YEAR, language: 'de' as const, closedOn: null, country: 'AT' };
  p(`Als PDF: ${await pdf(journalTable(ctx, entries, ACCOUNTS))}.`, '');
  const returnFiles: { xml: string; name: string }[] = [];
  for (const [i, q] of forms.entries()) {
    const h = HAND[i];
    p(`### 5.${i + 1} ${h.title}`, '');
    table(['Kennzahl', '', 'Rechnung von Hand', 'erwartet', 'berechnet', ''], h.rows.map(([k, w, why, e]) => { const a = valueOf(q.form, k, w); return [k, kzText(k, w), why, eur(e), eur(a), verdict('Musterjahr: Voranmeldungen', e, a)]; }), [3, 4]);
    // Nothing on a Kennzahl the hand-worked return does not name.
    const named = new Set(h.rows.map((r) => r[0]));
    const others = KZ.filter((k) => !named.has(k) && valueOf(q.form, k, 'base') !== 0);
    if (others.length || q.form.unmarked) throw new Error(`quarter ${i + 1}: not worked by hand: ${others.join(', ')} ${q.form.unmarked}`);
    const file = uvaXml(q, q.form, sender(uvaDue(q.to), i + 1));
    if (!file.ok) throw new Error(`quarter ${i + 1}: ${file.error}`);
    const t = uvaTable('de', q, { number: UID }, q.form, q.to), name = `${t.fileName}.xml`;
    writeFileSync(join(SAMPLES, name), file.xml);
    returnFiles.push({ xml: file.xml, name });
    p(`Als PDF: ${await pdf(t)}; für FinanzOnline: [XML](beispiele/${name}).`, '');
  }
  para('Die Bemessungsgrundlagen stehen in Euro und Cent, die Steuer rechnet das Modul auf ihre Summe.', 'Im vierten Quartal sind auf den Rechnungen 12.009,99 € Steuer ausgewiesen, die Voranmeldung rechnet 12.010,00 €; den einen Cent bucht das Modul mit der Voranmeldung auf das Konto 4800.', 'Die Dienstleistungen für Firmen in Frankreich und in den USA stehen in keiner Kennzahl; der Entwurf nennt ihre Summe in einer eigenen Zeile.');

  p('### 5.5 Zusammenfassende Meldungen', '');
  para('Wer die Voranmeldung vierteljährlich abgibt, gibt auch die Zusammenfassende Meldung vierteljährlich ab.', 'Gemeldet werden volle Euro.');
  const zmHand: [string, string][] = [['nichts zu melden', `30.04.${YEAR}`], [`${DE} L 24000; ${FR} S 3500`, `31.07.${YEAR}`], [`${BE} L 35000; ${DE} L 30000; ${FR} S 1000`, `31.10.${YEAR}`], ['nichts zu melden', `31.01.${YEAR + 1}`]];
  const zmForms = quarters.map((x) => zmForm('AT', x, lines));
  table(['Zeitraum', 'erwartet', 'im Modul', ''], quarters.map((x, i) => {
    const e = `${zmHand[i][0]}, fällig ${zmHand[i][1]}`, a = `${zmForms[i].rows.map((r) => `${r.partner} ${r.kind} ${r.amount}`).join('; ') || 'nichts zu melden'}, fällig ${day(x.due)}`;
    return [`${day(x.from)} – ${day(x.to)}`, e, a, note('Musterjahr: Zusammenfassende Meldungen', e === a)];
  }));
  const zmFiles: { xml: string; name: string }[] = [], zmLinks: string[] = [];
  for (const [i, x] of quarters.entries()) if (zmForms[i].rows.length) {
    const t = zmTable('de', 'AT', x, zmForms[i], UID), name = `${t.fileName}.xml`;
    const file = zmXml(x, zmForms[i], sender(x.due, 10 + i));
    if (!file.ok) throw new Error(file.error);
    writeFileSync(join(SAMPLES, name), file.xml);
    zmFiles.push({ xml: file.xml, name });
    zmLinks.push(`${await pdf(t)}, für FinanzOnline [XML](beispiele/${name})`);
  }
  p('L steht für Lieferungen, S für sonstige Leistungen. Als PDF und als Datei:', '', ...zmLinks.map((x) => `- ${x}`), '');

  p('### 5.6 Bilanz und Gewinn- und Verlustrechnung', '');
  const bs = balanceSheet(ctx, ACCOUNTS, GROUPS, lines), is = incomeStatement(ctx, ACCOUNTS, GROUPS, lines, new Map());
  p(`Als PDF: ${await pdf(bs)}, ${await pdf(is)}, ${await pdf(trialBalance(ctx, ACCOUNTS, lines))}.`, '');
  p(`**${bs.title}**`, ''); report(bs);
  // Budget and the year before are empty in the first year.
  p(`**${is.title}**`, ''); report({ ...is, columns: is.columns.slice(0, 2), rows: is.rows.map((r) => ({ ...r, cells: r.cells.slice(0, 2) })) });
  const y = yearBalances(YEAR, ACCOUNTS, lines);
  const end = (n: string) => y.rows.get(n)!.end;
  const sums = (type: string) => cents(ACCOUNTS.filter((a) => a.type === type).reduce((s, a) => s + y.rows.get(a.id)!.end, 0));
  p('Von Hand nachgerechnet:', '');
  compared('Musterjahr: Bilanz und Erfolg', [
    ['Bank 2800', '60.000 Eröffnung, alle Zahlungen des Jahres', 90041.7, end('2800')], ['Kassa 2700', '3 × 19,99', 59.97, end('2700')], ['Forderungen 2000', 'Rechnung 1011', 72000, end('2000')],
    ['Lagereinrichtung 0600', '30.000 − 1.500', 28500, end('0600')], ['Büromaschinen 0620', '10.000 + 2.000 − 1.500', 10500, end('0620')], ['PKW 0630', '24.000 − 1.500, mit der Umsatzsteuer', 22500, end('0630')], ['Verbindlichkeiten 3300', 'Lieferant D', 9600, -end('3300')],
    ['Umsatzsteuer 3500', 'Kennzahl 095 des 4. Quartals', 10350, -end('3500')], ['Vorsteuer 2500', 'mit den Voranmeldungen verrechnet', 0, end('2500')], ['Wareneinsatz 5000', '10.000 + 6.000 + 5.000 + 2.000 + 8.000', 31000, end('5000')],
    ['Summe Erträge', '114.049,98 + 7.000 + 89.000 + 8.000 + 4.501,70 + 2.500 + 4.000 + 1.200 − 0,01', 230251.67, -sums('income')], ['Summe Aufwendungen', '31.000 + 2.000 + 1.000 + 300 + 12.000 + 43.600 + 1.200 + 4.500 + 2.000', 97600, sums('expense')],
    ['Jahresüberschuss', '230.251,67 − 97.600', 132651.67, y.result], ['Bilanzsumme', '90.041,70 + 59,97 + 72.000 + 28.500 + 10.500 + 22.500 + 1.000', 224601.67, sums('asset')],
  ]);
  para('Ertragsteuern sind nicht gebucht; sie gehören in den Jahresabschluss.');
  p('**Gliederung nach dem Unternehmensgesetzbuch**', '');
  para(`${UGB('198')} verlangt, Anlagevermögen, Umlaufvermögen, Eigenkapital, Rückstellungen, Verbindlichkeiten und Rechnungsabgrenzungsposten gesondert auszuweisen; ${UGB('224')} ordnet sie für Kapitalgesellschaften.`, 'Geprüft wird, ob die Bilanz des Moduls den Posten mit dieser Summe als eigene Zeile zeigt.');
  const has = (what: string, n: number) => (bs.rows.some((r) => r.style === 'group' && String(r.cells[0]).endsWith(`. ${what}`) && Math.abs(Number(r.cells[1]) - n) < 0.005) ? 'eigene Zeile' : 'keine eigene Zeile');
  table(['Posten', 'Rechnung von Hand', 'Summe', 'im Modul', ''], ([
    ['Anlagevermögen', '28.500 + 10.500 + 22.500', 61500], ['Umlaufvermögen', '90.041,70 + 59,97 + 72.000', 162101.67], ['Rechnungsabgrenzungsposten', 'Miete im Voraus', 1000],
    ['Eigenkapital', '30.000 + 132.651,67', 162651.67], ['Rückstellungen', 'Jahresabschluss', 2000], ['Verbindlichkeiten', '40.000 + 9.600 + 10.350', 59950],
  ] as [string, string, number][]).map(([w, why, n]) => { const a = has(w, n); return [w, why, eur(n), a, note('Gliederung nach UGB', a === 'eigene Zeile')]; }), [2]);
  para('Das Modul ordnet jedes Konto nach seiner Nummer und Art einem Posten zu.', 'Aktive latente Steuern und die passive Rechnungsabgrenzung haben eigene Zeilen, sobald es sie gibt; im Musterjahr kommen sie nicht vor.', 'Die weitere Unterteilung nach § 224 UGB (römische und arabische Ziffern) macht das Modul nicht, siehe Kapitel 10.');
  same('Bezeichnungen', ['Bezeichnung', `nach ${UGB('193')}`, 'im Modul'], [['Aufwendungen und Erträge des Jahres', `Gewinn- und Verlustrechnung ${YEAR}`, is.title]]);
  same('Schreibweise der Beträge', ['Betrag in den PDFs', `wie beim [Ministerium](${ZM_INFO})`, 'im Modul'], [['2708892,75', '2.708.892,75', money(2708892.75, 'AT')]]);

  p('**Kontenrahmen**', '');
  para(`Alle ${EKR_CHART.accounts.length} Konten im Modul wurden am 28.12.2026 einzeln mit dem Österreichischen Einheitskontenrahmen (Fachgutachten KFS/BW 6) verglichen.`, 'Jede Nummer liegt im Bereich, den das Fachgutachten für diese Kontenart vorsieht; dort hat sie drei Stellen, im Modul eine vierte.');

  p('### 5.7 Abstimmungen', '');
  const total = (k: string, what: What = 'tax') => cents(forms.reduce((s, x) => s + valueOf(x.form, k, what), 0));
  const listedYear = (kind: string) => zmForms.flatMap((x) => x.rows).filter((r) => r.kind === kind).reduce((s, r) => s + r.amount, 0);
  const next = yearBalances(YEAR + 1, ACCOUNTS, lines);
  table(['Abstimmung', 'eine Seite', 'andere Seite', ''], ([
    ['Summe aller Soll-Buchungen = Summe aller Haben-Buchungen', cents(lines.reduce((s, l) => s + l.debit, 0)), cents(lines.reduce((s, l) => s + l.credit, 0))],
    ['Summe Aktiva = Summe Passiva mit Jahresüberschuss', sums('asset'), cents(-sums('liability') - sums('equity') + y.result)],
    ['Kennzahlen 022, 124, 029 und 006 = 000 − 021 − (011 + 017 + 020), wie im Formular', cents(['022', '124', '029', '006'].reduce((s, k) => s + total(k, 'base'), 0)), cents(total('000') - total('021') - total('011') - total('017') - total('020'))],
    ['Kennzahlen 072, 125, 073 und 008 = 070, wie im Formular', cents(['072', '125', '073', '008'].reduce((s, k) => s + total(k, 'base'), 0)), total('070')],
    ['Kennzahlen 095 des Jahres = Zahlungen, Rückzahlung und Schuld am Jahresende', total('095'), cents(2279 + 3800 - 4200 - end('3500'))],
    ['Kennzahl 017 des Jahres = Lieferungen der Zusammenfassenden Meldungen', total('017'), listedYear('L')],
    ['Dienstleistungen in der EU laut Konto 4080, je Quartal ohne Cent = sonstige Leistungen der Meldungen', Math.trunc(3500.8) + Math.trunc(-end('4080') - 3500.8), listedYear('S')],
    ['Gewinnvortrag am 1. Jänner des Folgejahres = Vortrag und Jahresüberschuss', -next.rows.get('9880')!.start, cents(5000 + y.result)],
  ] as [string, number, number][]).map(([w, a, b]) => [w, eur(a), eur(b), verdict('Musterjahr: Abstimmungen', a, b)]), [1, 2]);

  // ---- Below zero
  p('## 6. Wenn eine Kennzahl unter null fällt', '');
  para(`Übersteigen Gutschriften die Umsätze eines Zeitraums, ist in der Kennzahl null einzutragen und der negative Betrag als Berichtigung der Steuer zu erfassen: Umsatzsteuer in 090, Vorsteuer in 067 ([Ausfüllhilfe U 30a](${U30A})).`,
    'Das Beispiel: eine Gutschrift an einen Kunden über 1.200 € zu 20 %, ein Verkauf über 5.500 € zu 10 % und eine Gutschrift eines Lieferanten über 600 € zu 20 %.');
  const below = formOf([...oneLine('4000', 'debit', 'out-standard', 1200), ...oneLine('4010', 'credit', 'out-reduced', 5500), ...oneLine('5000', 'credit', 'in-standard', 600)]);
  compared('Kennzahl unter null', [['Kennzahl 022, Bemessungsgrundlage', 'null statt −1.000', 0, below.rated['022'].base], ['Kennzahl 090, Berichtigung der Umsatzsteuer', '−1.000 × 20 %', -200, below.k090], ['Kennzahl 029, Steuer', '5.000 × 10 %', 500, below.rated['029'].tax],
    ['Kennzahl 060', 'null statt −100', 0, below.k060], ['Kennzahl 067, Berichtigung der Vorsteuer', '−500 × 20 %', -100, below.k067], ['Kennzahl 095', '500 − 200 + 100', 400, below.k095]]);
  para('Eine Datei für FinanzOnline schreibt das Modul in diesem Fall nicht, weil die Beschreibung der Datei nicht sagt, welches Vorzeichen dort gilt; die Voranmeldung ist dann von Hand einzugeben.');

  // ---- FinanzOnline
  p('## 7. Dateien für FinanzOnline', '');
  para(`Jede Datei des Musterjahres wird gegen das [Schema des Bundesministeriums für Finanzen](${SCHEMAS}) geprüft, für die Voranmeldung in der Fassung ab Juli 2026.`);
  const XML = 'Dateien für FinanzOnline: Schema', checked: [string, string, string][] = [];
  for (const f of returnFiles) checked.push([`[${f.name}](beispiele/${f.name})`, 'gültig', await valid(f.xml, 'U30_202607.xsd')]);
  for (const f of zmFiles) checked.push([`[${f.name}](beispiele/${f.name})`, 'gültig', await valid(f.xml, 'U13.xsd')]);
  same(XML, ['Datei', 'erwartet', 'Prüfung'], checked);
  p('**Inhalt der Dateien**', '');
  const read = (xml: string) => [...xml.matchAll(/<KZ(\d{3}) type="kz">([^<]*)</g)].map((m) => `${m[1]}: ${m[2]}`).join(', ');
  const readZm = (xml: string) => [...xml.matchAll(/<UID_MS>(\w+)<\/UID_MS>\n<SUM_BGL type="kz">(\d+)<\/SUM_BGL>(\n<SOLEI>J)?/g)].map((m) => `${m[1]} ${m[2]}${m[3] ? ' sonstige Leistung' : ''}`).join(', ');
  same('Dateien für FinanzOnline: Inhalt', ['Datei', 'von Hand', 'in der Datei'], [
    ['Voranmeldung 1. Quartal', '000: 27000.00, 022: 20000.00, 124: 1000.00, 029: 5000.00, 006: 1000.00, 060: 2400.00', read(returnFiles[0].xml)],
    ['Voranmeldung 2. Quartal', '000: 60000.00, 021: 4000.00, 011: 8000.00, 017: 24000.00, 022: 24000.00, 057: 200.00, 048: 400.00, 070: 6000.00, 072: 6000.00, 060: 1000.00, 065: 1200.00, 066: 200.00, 082: 400.00', read(returnFiles[1].xml)],
    ['Voranmeldung 3. Quartal', '000: 76200.00, 017: 65000.00, 020: 1200.00, 022: 10000.00, 060: 6200.00', read(returnFiles[2].xml)], ['Voranmeldung 4. Quartal', '000: 60049.98, 022: 60049.98, 060: 1660.00', read(returnFiles[3].xml)],
    ['Meldung 2. Quartal', `${DE} 24000, ${FR} 3500 sonstige Leistung`, readZm(zmFiles[0].xml)], ['Meldung 3. Quartal', `${BE} 35000, ${DE} 30000, ${FR} 1000 sonstige Leistung`, readZm(zmFiles[1].xml)],
  ]);
  para('Bei Umsätzen und Erwerben steht in der Datei die Bemessungsgrundlage; Steuer und Kennzahl 095 rechnet FinanzOnline selbst.', 'Hochgeladen wurde bisher keine dieser Dateien.');

  p('## 8. Was die Buchhaltung schützt', '');
  p('- Eine Buchung, deren Soll und Haben nicht gleich sind, wird nicht gespeichert; das prüfen die Software und zusätzlich die Datenbank.',
    '- Buchungen lassen sich bis zu einem Tag festschreiben; danach sind sie nicht mehr zu ändern oder zu löschen, und die Festschreibung lässt sich nur nach vorn verschieben.',
    '- Ist eine Voranmeldung gebucht, lassen sich Tag, Konten, Beträge und Steuercodes der Buchungen dieses Zeitraums nicht mehr ändern, bis die Voranmeldung zurückgenommen ist.',
    '- Ein abgeschlossenes Jahr nimmt keine Buchungen mehr an.', '- Jede Änderung wird mit Zeitpunkt und Person in der Historie festgehalten.', '');

  p('## 9. Automatische Tests', '');
  para(`Das Modul hat eigene Tests, die bei jeder Änderung laufen; für diese Fassung liefen ${tests.pass + tests.fail}, davon ${tests.pass} erfolgreich und ${tests.fail} fehlgeschlagen.`, 'Die Dateien mit den Tests für Österreich sind hier genannt; die Namen sind englisch, wie der Code.');
  for (const t of tests.files) if (['austria.test.ts', 'finanzonline.test.ts', 'zm.test.ts', 'charts.test.ts'].includes(t.name)) p(`**${t.name}**`, '', ...t.tests.map((x) => `- ${x.replace(/\\'/g, "'")}`), '');

  p('## 10. Grenzen', '');
  p('**Kennzahlen, die das Modul nicht kennt und die in FinanzOnline von Hand zu ergänzen sind**', '',
    '- 001: Eigenverbrauch.', '- 061 und 083: Einfuhrumsatzsteuer.', '- 032 und 089: Übergang der Steuerschuld bei Schrott, Abfallstoffen und den weiteren Fällen der Betrugsbekämpfungsverordnung; 044 und 087: Sicherungseigentum, Vorbehaltseigentum und Zwangsversteigerung.',
    '- 016: Umsätze der Kleinunternehmer; 019: Grundstücksumsätze; ohne Korrektur stehen sie in 020.', '- 012, 015 und 018: Lohnveredelung, weitere Umsätze mit Vorsteuerabzug, Fahrzeuglieferungen ohne UID.',
    '- 037 und 088: der Satz von 19 % in Jungholz und Mittelberg; 052 und 007: Zusatzsteuer der Land- und Forstwirtschaft.', '- 056: zu Unrecht ausgewiesene Steuer und ähnliche Fälle.', '- 071, 076 und 077: seltene Fälle beim innergemeinschaftlichen Erwerb, darunter der Erwerb in einem Dreiecksgeschäft (077).', '- 062, 063 und 064: nicht abzugsfähige Vorsteuer, Berichtigung nach § 12 Abs. 10 und 11, neue Fahrzeuge.', '',
    '**Was die Firma selbst erkennen und eintragen muss**', '',
    '- Warenlieferungen ins Ausland und Bauleistungen mit Übergang der Steuerschuld aus der Fakturierung: Korrekturbuchung mit dem passenden Code.', '- Leistungen aus dem Ausland, Bauleistungen und innergemeinschaftlicher Erwerb: Das Modul rechnet die Steuer, wenn der Code gewählt ist; es warnt nicht, wenn er fehlt.',
    '- PKW und Kombis: Das Konto schlägt keinen Vorsteuercode vor; ob ein Fahrzeug doch zum Abzug berechtigt (zum Beispiel ein Fiskal-LKW), entscheidet die Firma.', '- Welche Lebensmittel unter 4,9 % fallen, bestimmt Anlage 3 des UStG; das Modul prüft es nicht.',
    '- Zeitpunkt: Rechnungen zählen am Rechnungsdatum; bei der Sollbesteuerung entsteht die Steuer mit Ablauf des Monats der Leistung, höchstens einen Monat später, wenn die Rechnung später ausgestellt wird, und bei Anzahlungen mit der Zahlung.', '- Istbesteuerung: Es gilt der Buchungstag; wer Rechnungen vor der Zahlung bucht, muss selbst auf den Zahlungstag umstellen.', '- Bewirtung, Repräsentation und private Nutzung: Der nicht abziehbare Teil wird nicht ausgeschieden.', '',
    '**Bilanz und Gewinn- und Verlustrechnung**', '',
    '- Die Bilanz zeigt die Hauptposten nach § 224 UGB, nicht die weitere Unterteilung; die Gewinn- und Verlustrechnung ist nach Konten gegliedert, nicht nach § 231 UGB.', '- Diese Gliederung gilt für Bücher im Einheitskontenrahmen, deren Ergebnisvortrag auf 9880 liegt; andere Kontenpläne werden nach ihren eigenen Gruppen gegliedert.', '- Ein Bankkonto mit Minussaldo bleibt auf der Aktivseite, ein Kunde mit Guthaben bei den Forderungen; negatives Eigenkapital wird nicht eigens bezeichnet.', '',
    '**Nicht vorhanden**', '',
    '- Einnahmen-Ausgaben-Rechnung und Beilage E 1a.', '- Umsatzsteuer-Jahreserklärung (U 1), Körperschaft- und Einkommensteuererklärung, E-Bilanz, Anhang und Einreichung beim Firmenbuch.', '- Übermittlung an FinanzOnline: Das Modul liefert Entwürfe und Dateien zum Hochladen.', '- Registrierkasse mit Signatur nach der Registrierkassensicherheitsverordnung.', '- Ein Datenexport für die Betriebsprüfung; Journal, Kontoblätter und Saldenliste gibt es als Excel und CSV.', '',
    '**In diesem Dokument nicht geprüft**', '',
    '- Die Umsatzsteuerrichtlinien in ihrer neuesten Fassung.', '- Bankabgleich, Zahlungsdatei und E-Rechnungen: durch die automatischen Tests abgedeckt, hier nicht vorgerechnet.', '- Das Speichern in der Datenbank: Das Musterjahr läuft durch dieselben Rechenregeln wie die Anwendung, aber ohne Datenbank und Bildschirm.', '');

  // ---- Head
  const { groups, all, ok } = summary();
  const body = out.splice(0);
  p('# Wie Apensum in Österreich Buch führt: Umsatzsteuervoranmeldung, Zusammenfassende Meldung, FinanzOnline, mit Beispielen und Belegen', '');
  p('> Noch nicht von einer Fachperson geprüft.', '');
  para('Dieses Dokument zeigt, wie das Buchhaltungsmodul von Apensum österreichische Bücher führt, damit Steuerberaterinnen, Prüfer und Kundinnen es nachprüfen können.',
    'Es wird aus der Software erzeugt: Jede Zahl in der Spalte „berechnet“ kommt aus dem Modul, das auch die echten Voranmeldungen rechnet; jede Zahl in der Spalte „erwartet“ oder „amtlich“ ist von Hand eingetragen.', 'Es ersetzt nicht die Prüfung der eigenen Buchhaltung.');
  p('## 1. Ergebnis', '');
  para(ok === all ? `Alle ${ok} Vergleiche stimmen überein.` : `${ok} von ${all} Vergleichen stimmen überein, ${all - ok} weichen ab.`,
    ...(ok === all ? ['Was das Modul nicht kann oder was die Firma selbst entscheiden muss, steht in Kapitel 10.'] : ['Die Tabelle nennt die Gruppen, in denen sie liegen; die Zeilen sind in den Kapiteln gekennzeichnet.', 'Was das Modul gar nicht kann, steht in Kapitel 10.']));
  table(['Gruppe', 'Vergleiche', 'stimmen', 'weichen ab'], groups.map((g) => [g.name, g.all, g.ok, g.all - g.ok || '–']), [1, 2, 3]);
  table(['Stand', ''], [['Buchhaltungsmodul', `Version \`${version}\`${dirty ? ' mit noch nicht veröffentlichten Änderungen' : ''} vom ${git(MODULE, 'log', '-1', '--format=%cd', '--date=format:%d.%m.%Y')}`],
    ['Automatische Tests', `${tests.pass} erfolgreich, ${tests.fail} fehlgeschlagen`],
    ['Grundlagen', `[Formular U 30 für 2026](${U30}), Fassung vom 13.03.2026, und [Ausfüllhilfe U 30a](${U30A}), Fassung vom 20.08.2025; [Ausfüllhilfe U 13a](${U13A}), Fassung vom 27.02.2020; [Umsatzsteuerrichtlinien 2000](${USTR}), Fassung vom 28.11.2019 (alle Bundesministerium für Finanzen); [Broschüre der Wirtschaftskammer](${WKO}); Umsatzsteuergesetz und Unternehmensgesetzbuch im Rechtsinformationssystem des Bundes`]]);
  p('**Inhalt:** 1 Ergebnis · 2 Steuersätze · 3 Amtliche Rechenbeispiele · 4 Kennzahlen · 5 Ein ganzes Geschäftsjahr mit allen Belegen · 6 Kennzahl unter null · 7 FinanzOnline · 8 Schutz · 9 Automatische Tests · 10 Grenzen', '');
  writeFileSync(join(OUT, 'README.md'), text([...out, ...body]));
  console.log(`${ok}/${all} agree; tests ${tests.pass}/${tests.pass + tests.fail}`);
  for (const g of groups) if (g.ok < g.all) console.log('  differs:', g.name, g.all - g.ok);
}
void main().catch((e) => { console.error(e); process.exit(1); });

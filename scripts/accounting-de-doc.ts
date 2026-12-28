// Writes docs/accounting-de/README.md and docs/accounting-de/beispiele/*: how the accounting module keeps German books,
// works out the Umsatzsteuer-Voranmeldung, the Zusammenfassende Meldung and the EÜR, and writes the DATEV file, shown on
// the finance administration's examples and on a sample year. Every "berechnet" comes from the module itself
// (.core/plugins/accounting), every "erwartet" is written here by hand from the source named beside it. A case that
// differs is shown as differing, never left out.
//
//   npm run core:setup && (cd .core && npm install)
//   cd .core/apps/api && NODE_PATH=./node_modules npx tsx --conditions=source ../../../scripts/accounting-de-doc.ts
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { BookingVat, SourcedBookingLine } from '../.core/packages/shared/src/bookings';
import { balanced, cents, vatPeriods, type Chart, type DatedLine, type LedgerAccount, type LedgerEntry, type LedgerGroup, type VatCode } from '../.core/packages/shared/src/ledger';
import { reportPdf } from '../.core/plugins/accounting/api/files';
import { entriesOf } from '../.core/plugins/accounting/api/sync';
import { SKR03_CHART, SKR04_CHART } from '../.core/plugins/accounting/shared/charts/skr';
import { datevCsv, datevRows, revenueAccountOf, windows1252 } from '../.core/plugins/accounting/shared/datev';
import { codeOfBooking, codeRate, splitVat, type GrossLine } from '../.core/plugins/accounting/shared/effective';
import { settleLines } from '../.core/plugins/accounting/shared/effectiveReturn';
import { euer, euerTable, finanzamtAccounts } from '../.core/plugins/accounting/shared/euer';
import { gdpduFiles } from '../.core/plugins/accounting/shared/gdpdu';
import { balanceSheet, incomeStatement, journalTable, trialBalance, yearBalances, type ReportTable } from '../.core/plugins/accounting/shared/reports';
import { USTVA_TEXTS, ustvaForm, ustvaTable, type UstvaForm } from '../.core/plugins/accounting/shared/ustva';
import { vatEntryText } from '../.core/plugins/accounting/shared/vat';
import { zmFilings, zmForm, zmImport, zmTable } from '../.core/plugins/accounting/shared/zm';
import { vatCategoryOf } from '../.core/plugins/billing/shared/billing';
import { ROOT, createDoc, eur, git, runTests, type Check } from './doc-lib';

const MODULE = join(ROOT, '.core/plugins/accounting');
const OUT = join(ROOT, 'docs/accounting-de');
const SAMPLES = join(OUT, 'beispiele');
mkdirSync(join(SAMPLES, 'gobd'), { recursive: true });

const USTVA = 'https://www.bundesfinanzministerium.de/Content/DE/Downloads/BMF_Schreiben/Steuerarten/Umsatzsteuer/2026-12-22-vordruckmuster-USt-voranmeldung-2027.pdf?__blob=publicationFile&v=5';
const law = (part: string, n: string) => `https://usth.bundesfinanzministerium.de/usth/2024/A-Umsatzsteuergesetz/${part}/Paragraf-${n}/inhalt.html`;
const P10 = law('III-Bemessungsgrundlagen', '10'), P13 = law('IV-Steuer-und-Vorsteuer', '13'), P15 = law('IV-Steuer-und-Vorsteuer', '15'), P17 = law('V-Besteuerung', '17'), P18A = law('V-Besteuerung', '18a');
const UST12 = 'https://www.gesetze-im-internet.de/ustg_1980/__12.html';
const ZM_IMPORT = 'https://download.elster.de/bop/importsheet/Benutzeranleitung_ZM_Import.pdf';
const EUER = 'https://www.steuerschroeder.de/blog/wp-content/uploads/2025/09/2025-08-29-anlage-EUER-2025.pdf';
const SKR03 = 'https://www.datev.de/web/de/shop/produkt-details/kontenrahmen-datev-skr-03-11174';
const HGB = (n: string) => `[§ ${n} HGB](https://www.gesetze-im-internet.de/hgb/__${n}.html)`;

const { out, p, para, table, note, verdict, checks, summary, text } = createDoc(eur);
const YEAR = 2027;
const ORG = 'Muster Handel GmbH';
const day = (d: string) => d.split('-').reverse().join('.');

// ---- The books: a chart as the module sets it up, an account's id its number
interface Books { chart: Chart; skr: 'skr03' | 'skr04'; accounts: LedgerAccount[]; groups: LedgerGroup[]; tax: { output: string; input: string; invest: string; country: string }; difference: string; entries: LedgerEntry[]; returns: Set<string>; forms: { from: string; to: string; form: UstvaForm }[] }
function books(skr: 'skr03' | 'skr04'): Books {
  const chart = skr === 'skr03' ? SKR03_CHART : SKR04_CHART;
  const [output, input, difference] = skr === 'skr03' ? ['1770', '1570', '2700'] : ['3800', '1400', '4830'];
  const extra = [
    { number: output, type: 'liability' as const, name: 'Umsatzsteuer', role: null }, { number: input, type: 'asset' as const, name: 'Abziehbare Vorsteuer', role: null },
    { number: difference, type: 'income' as const, name: 'Sonstige betriebliche Erträge', role: null },
  ];
  const accounts: LedgerAccount[] = [...chart.accounts.map((a) => ({ number: a.number, type: a.type, name: a.names.de, role: a.role ?? null })), ...extra]
    .sort((a, b) => (a.number < b.number ? -1 : 1)).map((a, i) => ({ ...a, id: a.number, donations: false, openingOn: null, sort: i, active: true, vat: null }));
  return { chart, skr, accounts, groups: chart.groups.map((g) => ({ id: `g${g.number}`, number: g.number, name: g.names.de })), tax: { output, input, invest: input, country: 'DE' }, difference, entries: [], returns: new Set(), forms: [] };
}
/** SKR03's number as the chart in use has it (the same account by name). */
const numberIn = (b: Books, n: string): string => {
  if (b.skr === 'skr03') return n;
  const vat = ({ 1770: '3800', 1570: '1400', 2700: '4830' } as Record<string, string>)[n];
  if (vat) return vat;
  const own = SKR03_CHART.accounts.find((a) => a.number === n)!;
  return b.chart.accounts.find((a) => a.names.de === own.names.de)!.number;
};

type Line = [account: string, debit: number, credit: number, code?: VatCode, partner?: string];
/** An entry as the page books it: entered gross (reverse charge and acquisitions net), split by the module; it must balance. */
function entry(b: Books, d: string, what: string, lines: Line[], over: Partial<LedgerEntry> = {}): LedgerEntry {
  const gross: GrossLine[] = lines.map(([a, debit, credit, vatCode, vatPartner]) => ({ accountId: numberIn(b, a), debit, credit, costCentreId: null, vatCode: vatCode ?? null, vatPartner: vatPartner ?? null }));
  const n = b.entries.length + 1;
  const e: LedgerEntry = {
    id: `e${n}`, number: n, bookedOn: d, text: what, documentId: null, cause: null, openingFor: null,
    party: { table: null, id: null, name: null, address: null }, importRef: null, lines: splitVat(gross, d, b.tax), ...over,
  };
  if (!balanced(e.lines)) throw new Error(`does not balance: ${d} ${what}`);
  b.entries.push(e);
  return e;
}
const dated = (entries: readonly LedgerEntry[]): DatedLine[] => entries.flatMap((e) => e.lines.map((l) => ({ ...l, entryId: e.id, bookedOn: e.bookedOn, opening: e.openingFor !== null })));
/** A quarter's return worked out and booked, as "Buchen" on the page does. */
function closeQuarter(b: Books, i: number) {
  const period = vatPeriods(YEAR, 'quarter')[i];
  const form = ustvaForm(b.accounts, dated(b.entries), period.from, period.to, b.returns);
  const lines = settleLines(form, { ...b.tax, difference: b.difference });
  if (lines.length) b.returns.add(entry(b, period.to, vatEntryText('de', period.from, period.to, 'DE'), lines.map((l) => [b.skr === 'skr03' ? l.accountId : back(b, l.accountId), l.debit, l.credit])).id);
  b.forms.push({ ...period, form });
}
/** The chart's number back to SKR03's, for `entry`. */
const back = (b: Books, n: string) => ({ [b.tax.output]: '1770', [b.tax.input]: '1570', [b.difference]: '2700' })[n]!;

// ---- The sample year
const FR = 'FR12345678901', AT = 'ATU12345678', BE = 'BE0123456789';
function sampleYear(b: Books) {
  const book = (d: string, what: string, ...lines: Line[]) => entry(b, `${YEAR}-${d}`, what, lines);
  const opening = (a: string, amount: number) => entry(b, `${YEAR}-01-01`, `Eröffnung ${a}`, amount > 0 ? [[a, amount, 0], ['0860', 0, amount]] : [['0860', -amount, 0], [a, 0, -amount]], { openingFor: numberIn(b, a) });
  const everyQuarter = (month: string) => {
    book(`${month}-05`, 'Miete Quartal', ['4210', 3000, 0], ['1200', 0, 3000]);
    book(`${month}-25`, 'Gehälter und Sozialabgaben Quartal', ['4120', 9000, 0], ['4130', 1900, 0], ['1200', 0, 10900]);
  };
  opening('1200', 60000); opening('0420', 10000); opening('0630', -40000); opening('0800', -25000);
  // 1st quarter: both rates
  book('01-12', 'Rechnung 1001, Handelswaren', ['1400', 23800, 0], ['8400', 0, 23800, 'out-standard']);
  book('01-18', 'Lieferant A, Handelswaren', ['3400', 11900, 0, 'in-standard'], ['1600', 0, 11900]);
  book('02-05', 'Rechnung 1002, Fachbücher', ['1400', 5350, 0], ['8300', 0, 5350, 'out-reduced']);
  book('02-10', 'Zahlung Rechnung 1001', ['1200', 23800, 0], ['1400', 0, 23800]);
  book('02-15', 'Zahlung Lieferant A', ['1600', 11900, 0], ['1200', 0, 11900]);
  book('02-22', 'Notebook', ['0420', 2380, 0, 'inv-standard'], ['1200', 0, 2380]);
  everyQuarter('03'); closeQuarter(b, 0);
  // 2nd quarter: the EU, an export, a credit note
  book('04-08', 'Zahlung Rechnung 1002', ['1200', 5350, 0], ['1400', 0, 5350]);
  book('04-14', 'Rechnung 1003, Lieferung nach Frankreich', ['1400', 24000, 0], ['8125', 0, 24000, 'out-eu', FR]);
  book('04-20', 'Rechnung 1004, Beratung für eine Firma in Österreich', ['1400', 3500.8, 0], ['8336', 0, 3500.8, 'out-eu-service', AT]);
  book('04-28', 'Rechnung 1005, Handelswaren', ['1400', 29750, 0], ['8400', 0, 29750, 'out-standard']);
  book('05-04', 'Rechnung 1006, Ausfuhr in die Schweiz', ['1400', 8000, 0], ['8120', 0, 8000, 'out-export']);
  book('05-10', 'Umsatzsteuer 1. Quartal bezahlt', ['1770', 1870, 0], ['1200', 0, 1870]);
  book('05-12', 'Handelswaren aus den Niederlanden', ['3400', 6000, 0, 'acq-standard'], ['1600', 0, 6000]);
  book('05-18', 'Onlinewerbung einer Firma in Irland', ['4600', 1000, 0, 'rc-standard'], ['1200', 0, 1000]);
  book('06-02', 'Gutschrift zu Rechnung 1005', ['8400', 1190, 0, 'out-standard'], ['1400', 0, 1190]);
  book('06-10', 'Zahlungen Rechnungen 1003, 1004 und 1006', ['1200', 35500.8, 0], ['1400', 0, 35500.8]);
  book('06-15', 'Zahlung Niederlande', ['1600', 6000, 0], ['1200', 0, 6000]);
  book('06-20', 'Lieferant B, Handelswaren', ['3400', 5950, 0, 'in-standard'], ['1200', 0, 5950]);
  everyQuarter('06'); closeQuarter(b, 1);
  // 3rd quarter: more input tax than output tax, over 50,000 euros of goods to the EU
  book('07-06', 'Zahlung Rechnung 1005', ['1200', 28560, 0], ['1400', 0, 28560]);
  book('07-14', 'Rechnung 1007, Lieferung nach Frankreich', ['1400', 30000, 0], ['8125', 0, 30000, 'out-eu', FR]);
  book('08-10', 'Umsatzsteuer 2. Quartal bezahlt', ['1770', 3610, 0], ['1200', 0, 3610]);
  book('08-17', 'Rechnung 1008, Lieferung nach Belgien', ['1400', 35000, 0], ['8125', 0, 35000, 'out-eu', BE]);
  book('08-20', 'Lieferwagen', ['0320', 35700, 0, 'inv-standard'], ['1200', 0, 35700]);
  book('08-25', 'Lieferant C, Fachbücher', ['3300', 2140, 0, 'in-reduced'], ['1200', 0, 2140]);
  book('09-02', 'Unterricht, steuerfrei', ['1200', 1200, 0], ['8100', 0, 1200, 'out-exempt']);
  book('09-10', 'Rechnung 1009, Handelswaren, sofort bezahlt', ['1200', 11900, 0], ['8400', 0, 11900, 'out-standard']);
  book('09-15', 'Beratung für eine Firma in den USA', ['1200', 2500, 0], ['8338', 0, 2500, 'out-abroad']);
  book('09-20', 'Beratung für eine Firma in Österreich', ['1200', 1000.9, 0], ['8336', 0, 1000.9, 'out-eu-service', AT]);
  everyQuarter('09'); closeQuarter(b, 2);
  // 4th quarter: rounding, the year's end
  book('10-05', 'Zahlungen Rechnungen 1007 und 1008', ['1200', 65000, 0], ['1400', 0, 65000]);
  book('10-12', 'Rechnung 1010, Handelswaren', ['1400', 71400, 0], ['8400', 0, 71400, 'out-standard']);
  for (const d of ['03', '10', '17']) book(`11-${d}`, 'Barverkauf', ['1000', 19.95, 0], ['8400', 0, 19.95, 'out-standard']);
  book('11-12', 'Erstattung Umsatzsteuer 3. Quartal', ['1200', 3940, 0], ['1770', 0, 3940]);
  book('11-20', 'Bürobedarf', ['4930', 357, 0, 'in-standard'], ['1200', 0, 357]);
  book('12-04', 'Lieferant D, Handelswaren, offen', ['3400', 9520, 0, 'in-standard'], ['1600', 0, 9520]);
  everyQuarter('12');
  book('12-31', 'Darlehenszinsen', ['2100', 1200, 0], ['1200', 0, 1200]);
  book('12-31', 'Abschreibung Lieferwagen, 5 von 72 Monaten', ['4830', 2083.33, 0], ['0320', 0, 2083.33]);
  book('12-31', 'Abschreibung Büroeinrichtung', ['4830', 1500, 0], ['0420', 0, 1500]);
  book('12-31', 'Rückstellung Jahresabschluss', ['4955', 2000, 0], ['0970', 0, 2000]);
  closeQuarter(b, 3);
}

/** The hand-worked returns: Kennzahl, base or tax, amount, the working beside. */
type Hand = [kz: string, what: 'base' | 'tax', why: string, expected: number];
const HAND: { title: string; rows: Hand[] }[] = [
  { title: '1. Quartal: zwei Steuersätze', rows: [
    ['81', 'base', '23.800 ÷ 1,19', 20000], ['81', 'tax', '20.000 × 19 %', 3800], ['86', 'base', '5.350 ÷ 1,07', 5000], ['86', 'tax', '5.000 × 7 %', 350],
    ['66', 'tax', '1.900 + 380', 2280], ['83', 'tax', '3.800 + 350 − 2.280', 1870]] },
  { title: '2. Quartal: EU, Ausfuhr, Gutschrift', rows: [
    ['81', 'base', '25.000 − 1.000', 24000], ['81', 'tax', '24.000 × 19 %', 4560], ['41', 'base', 'Rechnung 1003', 24000], ['21', 'base', 'Rechnung 1004, ohne Cent', 3500], ['43', 'base', 'Rechnung 1006', 8000],
    ['89', 'base', 'Niederlande', 6000], ['89', 'tax', '6.000 × 19 %', 1140], ['46', 'base', 'Irland', 1000], ['47', 'tax', '1.000 × 19 %', 190],
    ['66', 'tax', '5.950 ÷ 119 × 19', 950], ['61', 'tax', 'wie Kennzahl 89', 1140], ['67', 'tax', 'wie Kennzahl 47', 190], ['83', 'tax', '4.560 + 1.140 + 190 − 950 − 1.140 − 190', 3610]] },
  { title: '3. Quartal: Vorsteuerüberschuss, steuerfreie und nicht steuerbare Umsätze', rows: [
    ['81', 'base', '11.900 ÷ 1,19', 10000], ['81', 'tax', '10.000 × 19 %', 1900], ['41', 'base', '30.000 + 35.000', 65000], ['21', 'base', '1.000,90 ohne Cent', 1000], ['45', 'base', 'Beratung USA', 2500], ['48', 'base', 'Unterricht', 1200],
    ['66', 'tax', '5.700 + 140', 5840], ['83', 'tax', '1.900 − 5.840', -3940]] },
  { title: '4. Quartal: Rundung', rows: [
    ['81', 'base', '60.000 + 3 × 16,76 = 60.050,28, ohne Cent', 60050], ['81', 'tax', '60.050 × 19 %', 11409.5], ['66', 'tax', '57 + 1.520', 1577], ['83', 'tax', '11.409,50 − 1.577', 9832.5]] },
];
const KZ = ['81', '86', '41', '21', '45', '43', '48', '89', '93', '46', '47', '84', '85', '66', '61', '67', '83'];
function valueOf(f: UstvaForm, kz: string, what: 'base' | 'tax' = 'tax'): number {
  if (kz === '47') return f.k46.tax;
  if (kz === '46') return f.k46.base;
  if (kz === '85') return f.k84.tax;
  if (kz === '84') return f.k84.base;
  const v = (f as unknown as Record<string, number | { base: number; tax: number }>)[`k${kz}`];
  return typeof v === 'number' ? v : v[what];
}
const kzText = (kz: string, what: 'base' | 'tax') => {
  const x = USTVA_TEXTS.de as unknown as Record<string, string>;
  if (kz === '47') return `${x.k46}, Steuer`;
  if (kz === '85') return `${x.k84}, Steuer`;
  if (kz === '83') return 'Vorauszahlung oder Überschuss';
  return `${x[`k${kz}`]}${['81', '86', '89', '93'].includes(kz) ? (what === 'base' ? ', Bemessungsgrundlage' : ', Steuer') : ''}`;
};

// ---- Single cases
const MAIN = books('skr03'), OTHER = books('skr04');
/** The Kennzahlen lines land on, without 83. */
const kzOf = (lines: DatedLine[]) => { const f = ustvaForm(MAIN.accounts, lines, '2000-01-01', '2099-12-31'); return KZ.filter((k) => k !== '83' && valueOf(f, k, 'base') !== 0).join(', ') || 'keine'; };
const oneLine = (account: string, side: 'debit' | 'credit', code: VatCode, amount = 1000, d = `${YEAR}-05-10`): DatedLine[] =>
  splitVat([{ accountId: account, debit: side === 'debit' ? amount : 0, credit: side === 'credit' ? amount : 0, vatCode: code }], d, MAIN.tax).map((l) => ({ ...l, entryId: 'x', bookedOn: d, opening: false }));
/** An invoice without VAT to a customer in a country, as billing hands it over and the sync books it: account and Kennzahl. */
function invoiced(country: string, vatNumber: string | null): { kz: string; account: string } {
  const category = vatCategoryOf(0, { country: 'DE', vatNumber: 'DE123456789', smallBusiness: false }, { country, vatNumber });
  const vat: BookingVat = { side: 'output', kind: 'exempt', rate: 0, amount: 0, ...(category === 'AE' ? { abroad: 'eu' as const } : category === 'O' ? { abroad: 'other' as const } : {}) };
  const line: SourcedBookingLine = {
    source: 'billing', date: `${YEAR}-05-10`, doc: '1', description: 'Rechnung', debit: '1400', credit: '8400', amount: 1000, currency: 'EUR', vatCode: '', vatAmount: 0, costCenter: '', vat,
    cause: { kind: 'billing.invoice', table: 'billing.invoices', id: '1' },
  };
  const { booked } = entriesOf([line], { on: () => true, codeOf: (v, number) => codeOfBooking(v, { number }, 'DE'), country: 'DE' }, 'EUR');
  const lines = booked.flatMap((b) => b.lines.map((l): DatedLine => ({ accountId: (l.vat && l.number ? revenueAccountOf('skr03', l.number, l.vat.code) : null) ?? l.number!, debit: l.debit, credit: l.credit, ...(l.vat ? { vat: l.vat } : {}), entryId: 'x', bookedOn: b.bookedOn, opening: false })));
  return { kz: kzOf(lines), account: lines.find((l) => l.vat)?.accountId ?? 'keines' };
}

// ---- DATEV: the file read back as DATEV books it, by rules written here and not taken from the module
/** The automatic accounts DATEV's SKR03 for 2026 has among those of the sample: rate and side. */
const AUTOMATIC: Record<string, ['output' | 'input' | 'none', number]> = { 3300: ['input', 7], 3400: ['input', 19], 8100: ['none', 0], 8120: ['none', 0], 8125: ['none', 0], 8300: ['output', 7], 8336: ['none', 0], 8338: ['none', 0], 8400: ['output', 19] };
const KEYS: Record<string, ['output' | 'input' | 'both', number]> = { 2: ['output', 7], 3: ['output', 19], 8: ['input', 7], 9: ['input', 19], 18: ['both', 7], 19: ['both', 19], 91: ['both', 7], 94: ['both', 19] };
/** The balances (debits less credits) a file's rows make, the tax worked out from the keys and automatic accounts; the taxes on the books' two tax accounts. */
function readDatev(csv: string): Map<string, number> {
  const sums = new Map<string, number>();
  const add = (a: string, n: number) => sums.set(a, cents((sums.get(a) ?? 0) + n));
  for (const row of csv.split('\r\n').slice(2).filter(Boolean)) {
    const c = row.split(';').map((x) => x.replace(/^"|"$/g, ''));
    const amount = Number(c[0].replace(',', '.')) * (c[1] === 'S' ? 1 : -1), key = c[8];
    const sides: [string, number][] = [[c[6], amount], [c[7], -amount]];
    // The key belongs to the row's account; without one an automatic account works out its own tax.
    const taxed = key && key !== '40' ? 0 : key === '40' ? -1 : sides.findIndex(([a]) => a in AUTOMATIC && AUTOMATIC[a][1] > 0);
    sides.forEach(([a, n], i) => {
      if (i !== taxed) { add(a, n); return; }
      const [kind, rate] = key ? KEYS[key] : AUTOMATIC[a];
      if (kind === 'both') { const t = cents((n * rate) / 100); add(a, n); add('1570', t); add('1770', -t); return; }
      const t = cents(n - n / (1 + rate / 100));
      add(a, cents(n - t)); add(kind === 'output' ? '1770' : '1570', t);
    });
  }
  return sums;
}

async function pdf(t: ReportTable, name?: string, org = ORG): Promise<string> {
  const file = `${name ?? t.fileName}.pdf`;
  writeFileSync(join(SAMPLES, file), await reportPdf(t, org, 'DE'));
  return `[${t.title}](beispiele/${file})`;
}
/** A report's rows as Markdown, groups and totals bold, accounts indented as the chart's tree. */
function report(t: ReportTable) {
  const numbers = t.columns.flatMap((c, i) => (c.kind === 'number' ? [i] : []));
  table(t.columns.map((c) => c.header), t.rows.map((r) => r.cells.map((c, i) => {
    const s = c === null || c === '' ? '' : typeof c === 'number' && t.columns[i].kind === 'number' ? eur(c) : t.columns[i].kind === 'date' ? day(String(c)) : String(c);
    const pad = i === 0 && r.depth ? '&nbsp;'.repeat(r.depth * 3) : '';
    return s ? `${pad}${r.style === 'account' || r.style === 'note' ? s : `**${s}**`}` : '';
  })), numbers);
}
const compared = (g: string, rows: [string, string, number, number][]) => checks(g, rows.map(([what, why, expected, actual]): Check => ({ what, why, expected, actual })));
/** Texts compared instead of amounts. */
const same = (g: string, head: string[], rows: [string, string, string, string?][]) =>
  table([...head, ''], rows.map(([what, e, a, more]) => [what, e, a, ...(more === undefined ? [] : [more]), note(g, e === a)]));

async function main() {
  const tests = runTests('accounting');
  const version = git(MODULE, 'rev-parse', '--short', 'HEAD');
  const dirty = git(MODULE, 'status', '--porcelain');
  sampleYear(MAIN); sampleYear(OTHER);
  const lines = dated(MAIN.entries);

  // ---- Body first, the summary needs its results
  p('## 2. Steuersätze', '');
  const rate = (what: string, e: number, code: VatCode, d: string) => { const a = codeRate(code, d, 'DE'); return [what, `${e} %`, `${a} %`, verdict('Steuersätze', e, a)]; };
  table(['', 'amtlich', 'im Modul', ''], [
    rate('Regelsteuersatz', 19, 'out-standard', `${YEAR}-01-01`), rate('Ermäßigter Steuersatz', 7, 'out-reduced', `${YEAR}-01-01`),
    rate('Regelsteuersatz, 1.7. bis 31.12.2020', 16, 'out-standard', '2020-08-01'), rate('Ermäßigter Steuersatz, 1.7. bis 31.12.2020', 5, 'out-reduced', '2020-08-01'),
  ], [1, 2]);
  para(`Quelle: [§ 12 UStG](${UST12}); die Sätze von 2020 nennt die [Anleitung zur Umsatzsteuer-Voranmeldung 2027](${USTVA}) zu Zeile 46.`,
    'Bei Buchungen von Hand gilt der Satz am Buchungstag, aus der Fakturierung kommt der Satz der Rechnung mit.', 'Den Nullsteuersatz für Photovoltaikanlagen (§ 12 Abs. 3 UStG) kennt das Modul nicht, siehe Kapitel 11.');

  // ---- Official examples
  p('## 3. Rechenbeispiele der Finanzverwaltung', '');
  para('Der Umsatzsteuer-Anwendungserlass (UStAE) rechnet Beispiele vor.', 'Die Spalte „erwartet“ ist daraus abgeschrieben, die Spalte „berechnet“ kommt aus dem Modul.');
  const f = (l: DatedLine[]) => ustvaForm(MAIN.accounts, l, '2000-01-01', '2099-12-31');
  const sale = (gross: number) => f(oneLine('8400', 'credit', 'out-standard', gross)), bought = (gross: number) => f(oneLine('4900', 'debit', 'in-standard', gross));
  const lost = f([...oneLine('8400', 'credit', 'out-standard', 11900), ...oneLine('8400', 'debit', 'out-standard', 2975)]);
  const coupon = f([...oneLine('8400', 'credit', 'out-standard', 1190), ...oneLine('8400', 'debit', 'out-standard', 119)]);
  compared('Rechenbeispiele der Finanzverwaltung', [
    [`[Abschnitt 17.1](${P17}): Lieferung, Entgelt`, 'Forderung 11.900 €', 10000, sale(11900).k81.base], ['Lieferung, Steuer', '19 %', 1900, sale(11900).k81.tax],
    ['Forderung teilweise uneinbringlich, Steuer', 'nur 8.925 € eingegangen, 2.975 € verloren', 1425, lost.k81.tax],
    [`[Abschnitt 17.2](${P17}): Vorsteuer des Zwischenhändlers`, 'Rechnung über 1.190 €', 190, bought(1190).k66], ['Preisnachlassgutschein, Steuer des Herstellers', '190 € − 19 €', 171, coupon.k81.tax],
    ['Verkauf an den Endabnehmer, Entgelt', '2.380 € ÷ 1,19', 2000, sale(2380).k81.base], ['Verkauf an den Endabnehmer, Steuer', '', 380, sale(2380).k81.tax],
    [`[Abschnitt 13.7](${P13}): Steuer in der Rechnung`, '238 € mit 19 %', 38, sale(238).k81.tax],
    [`[Abschnitt 15.2c](${P15}): Trennwand, Vorsteuer`, '1.000 € zzgl. 190 €', 190, bought(1190).k66], ['Anbau, Vorsteuer', '50.000 € zzgl. 9.500 €', 9500, bought(59500).k66],
    [`[Abschnitt 10.5](${P10}): Forderungskauf mit Option, Steuer`, '1.190.000 € × 19 %', 226100, sale(1416100).k81.tax],
  ]);
  para('Im Beispiel zu Abschnitt 17.1 bleibt die Steuer in Kennzahl 81 richtig; die zusätzliche Angabe in Kennzahl 50 macht das Modul nicht, siehe Kapitel 11.');
  p('### 3.1 Abgabefrist der Zusammenfassenden Meldung', '');
  para(`Beispiel aus [Abschnitt 18a.2](${P18A}): Ein Maschinenhersteller liefert im Januar für 20.000 € nach Belgien, im Februar für 35.000 € nach Belgien und für 50.000 € nach Frankreich.`, 'Er muss die Umsätze beider Monate bis zum 25. März melden.');
  const goods = (d: string, amount: number, partner: string): DatedLine => ({ accountId: '8125', debit: 0, credit: amount, vat: { code: 'out-eu', rate: 0, amount: 0, partner }, entryId: d, bookedOn: d, opening: false });
  const M = [goods(`${YEAR}-01-15`, 20000, BE), goods(`${YEAR}-02-10`, 35000, BE), goods(`${YEAR}-02-20`, 50000, FR)];
  const filed = zmFilings('DE', YEAR, 'quarter', M);
  const small = (list: DatedLine[]) => zmFilings('DE', YEAR, 'quarter', list);
  const ZM = 'Zusammenfassende Meldung: Fristen';
  const sumOf = (i: number) => zmForm('DE', filed[i], M).total;
  same(ZM, ['Fall', 'erwartet', 'im Modul'], [
    ['Meldung Januar, fällig', `25.03.${YEAR}`, day(filed[0].due)], ['Meldung Februar, fällig', `25.03.${YEAR}`, day(filed[1].due)],
    ['Summe Januar', eur(20000), eur(sumOf(0))], ['Summe Februar', eur(85000), eur(sumOf(1))],
    ['Genau 50.000 € im Quartal: vierteljährlich, Meldungen im Jahr', '4', String(small([goods(`${YEAR}-02-10`, 50000, BE)]).length)],
    ['Keine Lieferungen, 1. Quartal fällig', `25.04.${YEAR}`, day(small([])[0].due)],
    ['Vier Quartale nach einer Überschreitung noch monatlich, Meldungen im Folgejahr', '12', String(zmFilings('DE', YEAR + 1, 'quarter', [goods(`${YEAR}-12-10`, 60000, BE)]).length)],
  ]);

  // ---- Which Kennzahl
  p('## 4. Welcher Geschäftsfall in welche Kennzahl kommt', '');
  para(`Die Spalte „amtlich“ folgt dem [Vordruckmuster 2027 und seiner Anleitung](${USTVA}) des Bundesfinanzministeriums.`, 'Die Spalte „im Modul“ zeigt, wo ein Betrag landet, der mit dem genannten Steuercode gebucht oder aus der Fakturierung übernommen wird.');
  const eu = invoiced('FR', FR), usa = invoiced('US', null), ch = invoiced('CH', null), home = invoiced('DE', null);
  const g4 = 'Kennzahlen der Voranmeldung';
  const kz = (rows: [string, string, string, string][]) => table(['Geschäftsfall', 'amtlich', 'im Modul', 'bestimmt durch', ''], rows.map(([w, e, a, by]) => [w, e, a, by, note(g4, e === a)]), [1, 2]);
  p('**Umsätze**', '');
  kz([
    ['Lieferung oder Leistung zu 19 %', '81', kzOf(oneLine('8400', 'credit', 'out-standard')), 'Code'], ['Lieferung oder Leistung zu 7 %', '86', kzOf(oneLine('8300', 'credit', 'out-reduced')), 'Code'],
    ['Warenlieferung an ein Unternehmen im übrigen Gemeinschaftsgebiet', '41', kzOf(oneLine('8125', 'credit', 'out-eu')), 'Code'], ['Sonstige Leistung an ein Unternehmen im übrigen Gemeinschaftsgebiet', '21', kzOf(oneLine('8336', 'credit', 'out-eu-service')), 'Code'],
    ['Ausfuhr in ein Drittland', '43', kzOf(oneLine('8120', 'credit', 'out-export')), 'Code'], ['Leistung, deren Ort im Drittland liegt', '45', kzOf(oneLine('8338', 'credit', 'out-abroad')), 'Code'],
    ['Steuerfrei ohne Vorsteuerabzug, zum Beispiel Unterricht', '48', kzOf(oneLine('8100', 'credit', 'out-exempt')), 'Code'],
    ['Rechnung für eine Dienstleistung an eine Firma in Frankreich mit USt-IdNr.', '21', eu.kz, `Fakturierung, Konto ${eu.account}`], ['Rechnung für eine Dienstleistung an eine Firma in den USA', '45', usa.kz, `Fakturierung, Konto ${usa.account}`],
    ['Rechnung für eine Dienstleistung an eine Firma in der Schweiz', '45', ch.kz, `Fakturierung, Konto ${ch.account}`], ['Steuerfreie Rechnung im Inland', '48', home.kz, `Fakturierung, Konto ${home.account}`],
  ]);
  p('**Einkäufe**', '');
  const rc = kzOf(oneLine('4600', 'debit', 'rc-standard')), rcOther = kzOf(oneLine('4600', 'debit', 'rcother-standard'));
  kz([
    ['Eingangsrechnung mit Vorsteuer, Aufwand', '66', kzOf(oneLine('4930', 'debit', 'in-standard')), 'Code'], ['Eingangsrechnung mit Vorsteuer, Anlagevermögen', '66', kzOf(oneLine('0420', 'debit', 'inv-standard')), 'Code'],
    ['Innergemeinschaftlicher Erwerb zu 19 %', '89, 61', kzOf(oneLine('3400', 'debit', 'acq-standard')), 'Code'], ['Innergemeinschaftlicher Erwerb zu 7 %', '93, 61', kzOf(oneLine('3300', 'debit', 'acq-reduced')), 'Code'],
    ['Dienstleistung eines Unternehmens aus dem übrigen Gemeinschaftsgebiet (§ 13b Abs. 1), zum Beispiel Onlinewerbung aus Irland', '46, 47, 67', rc, 'Code § 13b EU'],
    ['Dienstleistung eines Unternehmens aus einem Drittland (§ 13b Abs. 2 Nr. 1), zum Beispiel Software aus den USA', '84, 85, 67', rcOther, 'Code § 13b übrige Fälle'],
    ['Bauleistung an ein Bauunternehmen (§ 13b Abs. 2 Nr. 4)', '84, 85, 67', rcOther, 'Code § 13b übrige Fälle'],
  ]);
  para('Bei § 13b wählt die Firma zwischen zwei Codes: einem für Leistungen von Unternehmen aus dem übrigen Gemeinschaftsgebiet (46 und 47) und einem für die übrigen Fälle (84 und 85).',
    'Umsätze nach dem Grunderwerbsteuergesetz (73 und 74) haben keinen eigenen Code, siehe Kapitel 11.');
  para('**Waren aus der Fakturierung:** Sie unterscheidet nicht zwischen Waren und Dienstleistungen; eine Warenlieferung ins Ausland braucht eine Korrekturbuchung mit dem Code für Kennzahl 41 oder 43.');

  // ---- The sample year
  p('## 5. Ein ganzes Geschäftsjahr mit allen Belegen', '');
  para(`Eine erfundene Firma, die ${ORG}, ${YEAR}: DATEV-Kontenrahmen SKR03, Soll-Versteuerung, vierteljährliche Voranmeldung.`, `${MAIN.entries.length} Buchungen, jede vom Modul in Netto und Steuer aufgeteilt.`, 'Das Journal enthält sie alle; die Zahlen in den Spalten „Rechnung von Hand“ lassen sich daraus nachrechnen.');
  const ctx = { year: YEAR, language: 'de' as const, closedOn: null, country: 'DE' };
  p(`Als PDF: ${await pdf(journalTable(ctx, MAIN.entries, MAIN.accounts))}.`, '');
  for (const [i, q] of MAIN.forms.entries()) {
    const h = HAND[i];
    p(`### 5.${i + 1} ${h.title}`, '');
    table(['Kennzahl', '', 'Rechnung von Hand', 'erwartet', 'berechnet', ''], h.rows.map(([k, w, why, e]) => { const a = valueOf(q.form, k, w); return [k, kzText(k, w), why, eur(e), eur(a), verdict('Musterjahr: Voranmeldungen', e, a)]; }), [3, 4]);
    // Nothing on a Kennzahl the hand-worked return does not name.
    const named = new Set(h.rows.map((r) => r[0]));
    const others = KZ.filter((k) => !named.has(k) && valueOf(q.form, k, 'base') !== 0);
    if (others.length || q.form.unmarked) throw new Error(`quarter ${i + 1}: not worked by hand: ${others.join(', ')} ${q.form.unmarked}`);
    p(`Als PDF: ${await pdf(ustvaTable('de', q, { number: '143/123/45678' }, q.form, q.to))}.`, '');
  }
  para('Der Vordruck nimmt die Bemessungsgrundlagen in vollen Euro und rechnet die Steuer darauf.', 'Im vierten Quartal sind auf den Rechnungen 11.409,57 € Steuer ausgewiesen, der Vordruck rechnet 11.409,50 €; die 0,07 € bucht das Modul mit der Voranmeldung auf das Konto 2700.');

  p('### 5.5 Zusammenfassende Meldungen', '');
  para('Bis 50.000 € Warenlieferungen im Quartal wird vierteljährlich gemeldet, darüber monatlich.', 'Im August überschreitet die Firma die Grenze: Juli und August sind zusammen bis zum 25. September zu melden, danach gilt der Monat, auch im vierten Quartal.', 'Die Dienstleistungen kommen dann in die Meldung für den letzten Monat des Quartals.', 'Fällt der 25. auf ein Wochenende oder einen Feiertag, verschiebt sich die Frist auf den nächsten Werktag; das Modul nennt immer den 25.');
  const zmHand: [string, string, string][] = [
    ['01-01', '25.04.2027', 'nichts zu melden'], ['04-01', '25.07.2027', `${AT} S 3500; ${FR} L 24000`], ['07-01', '25.09.2027', `${FR} L 30000`], ['08-01', '25.09.2027', `${BE} L 35000`], ['09-01', '25.10.2027', `${AT} S 1000`],
    ['10-01', '25.11.2027', 'nichts zu melden'], ['11-01', '25.12.2027', 'nichts zu melden'], ['12-01', '25.01.2028', 'nichts zu melden'],
  ];
  const filings = zmFilings('DE', YEAR, 'quarter', lines);
  if (filings.length !== zmHand.length) throw new Error(`statements: ${filings.length}`);
  const zmForms = filings.map((x) => zmForm('DE', x, lines));
  table(['Zeitraum', 'erwartet', 'im Modul', ''], filings.map((x, i) => {
    const e = `${zmHand[i][2]}, fällig ${zmHand[i][1]}`, a = `${zmForms[i].rows.map((r) => `${r.partner} ${r.kind} ${r.amount}`).join('; ') || 'nichts zu melden'}, fällig ${day(x.due)}`;
    return [`${day(x.from)} – ${day(x.to)}`, e, a, note('Musterjahr: Zusammenfassende Meldungen', e === a && x.from === `${YEAR}-${zmHand[i][0]}`)];
  }));
  const zmFiles: string[] = [];
  for (const [i, x] of filings.entries()) if (zmForms[i].rows.length) {
    const t = zmTable('de', 'DE', x, zmForms[i], null), csv = `${t.fileName}.csv`;
    writeFileSync(join(SAMPLES, csv), zmImport(zmForms[i]));
    zmFiles.push(`${await pdf(t)} ([CSV](beispiele/${csv}))`);
  }
  p('Als PDF und als Importdatei:', '', ...zmFiles.map((x) => `- ${x}`), '');
  p(`Der Aufbau der Importdatei nach der [Benutzeranleitung zum ZM-Import](${ZM_IMPORT}) und ihrem Beispiel, Version 3.0:`, '');
  const file = zmImport(zmForms[1]).split('\r\n');
  same('Importdatei der Zusammenfassenden Meldung', ['Zeile', 'erwartet', 'im Modul'], [
    ['1, Version', '#v3.0', file[0]], ['2, Fassung', '#ve3.2.1', file[1]], ['3, Spalten', 'Umsatzsteuer- Identifikationsnummer ( USt-IdNr. ),Summe (Euro),Art der Leistung', file[2]],
    ['4, Dienstleistung', `${AT},3500,S`, file[3]], ['5, Warenlieferung', `${FR},24000,L`, file[4]],
  ]);

  p('### 5.6 Bilanz und Gewinn- und Verlustrechnung', '');
  const bs = balanceSheet(ctx, MAIN.accounts, MAIN.groups, lines), is = incomeStatement(ctx, MAIN.accounts, MAIN.groups, lines, new Map());
  p(`Als PDF: ${await pdf(bs)}, ${await pdf(is)}, ${await pdf(trialBalance(ctx, MAIN.accounts, lines))}.`, '');
  p(`**${bs.title}**`, ''); report(bs);
  // Budget and the year before are empty in the first year.
  p(`**${is.title}**`, ''); report({ ...is, columns: is.columns.slice(0, 2), rows: is.rows.map((r) => ({ ...r, cells: r.cells.slice(0, 2) })) });
  const y = yearBalances(YEAR, MAIN.accounts, lines), y4 = yearBalances(YEAR, OTHER.accounts, dated(OTHER.entries));
  const end = (n: string) => y.rows.get(n)!.end;
  const sums = (b: Books, bal: typeof y, type: string) => cents(b.accounts.filter((a) => a.type === type).reduce((s, a) => s + bal.rows.get(a.id)!.end, 0));
  p('Von Hand nachgerechnet:', '');
  compared('Musterjahr: Bilanz und Erfolg', [
    ['Bank 1200', '60.000 Eröffnung, alle Zahlungen des Jahres', 111044.7, end('1200')], ['Kasse 1000', '3 × 19,95', 59.85, end('1000')], ['Forderungen 1400', 'Rechnung 1010', 71400, end('1400')],
    ['Pkw 0320', '30.000 − 2.083,33', 27916.67, end('0320')], ['Büroeinrichtung 0420', '10.000 + 2.000 − 1.500', 10500, end('0420')], ['Verbindlichkeiten 1600', 'Lieferant D', 9520, -end('1600')],
    ['Umsatzsteuer 1770', 'Kennzahl 83 des 4. Quartals', 9832.5, -end('1770')], ['Vorsteuer 1570', 'mit den Voranmeldungen verrechnet', 0, end('1570')],
    ['Wareneingang 3400', '10.000 + 6.000 + 5.000 + 8.000', 29000, end('3400')], ['Summe Erträge', '114.050,28 + 5.000 + 89.000 + 4.501,70 + 8.000 + 1.200 + 2.500 + 0,07', 224252.05, -sums(MAIN, y, 'income')],
    ['Summe Aufwendungen', '29.000 + 2.000 + 12.000 + 43.600 + 1.000 + 300 + 1.200 + 3.583,33 + 2.000', 94683.33, sums(MAIN, y, 'expense')], ['Jahresüberschuss', '224.252,05 − 94.683,33', 129568.72, y.result],
    ['Bilanzsumme', '111.044,70 + 59,85 + 71.400 + 27.916,67 + 10.500', 220921.22, sums(MAIN, y, 'asset')],
  ]);
  para('Ertragsteuern sind nicht gebucht; sie gehören in den Jahresabschluss.');
  p('**Gliederung nach dem Handelsgesetzbuch**', '');
  para(`${HGB('247')} verlangt von allen Kaufleuten, Anlagevermögen, Umlaufvermögen, Eigenkapital und Schulden gesondert auszuweisen; ${HGB('266')} trennt bei Kapitalgesellschaften zusätzlich Rückstellungen und Verbindlichkeiten.`, 'Geprüft wird, ob die Bilanz des Moduls den Posten mit dieser Summe als eigene Zeile zeigt.');
  const bs4 = balanceSheet(ctx, OTHER.accounts, OTHER.groups, dated(OTHER.entries)), is4 = incomeStatement(ctx, OTHER.accounts, OTHER.groups, dated(OTHER.entries), new Map());
  const has = (t: ReportTable, what: string, n: number) => (t.rows.some((r) => r.style === 'group' && String(r.cells[0]).endsWith(`. ${what}`) && Math.abs(Number(r.cells[1]) - n) < 0.005) ? 'eigene Zeile' : 'keine eigene Zeile');
  const parts: [string, string, number][] = [
    ['Anlagevermögen', '27.916,67 + 10.500', 38416.67], ['Umlaufvermögen', '111.044,70 + 59,85 + 71.400', 182504.55], ['Eigenkapital', '30.000 + 129.568,72', 159568.72], ['Rückstellungen', 'Jahresabschluss', 2000], ['Verbindlichkeiten', '40.000 + 9.520 + 9.832,50', 59352.5],
  ];
  const HG = 'Gliederung nach HGB';
  table(['Posten', 'Rechnung von Hand', 'Summe', 'SKR03', '', 'SKR04', ''], parts.map(([w, why, n]) => { const a = has(bs, w, n), b = has(bs4, w, n); return [w, why, eur(n), a, note(HG, a === 'eigene Zeile'), b, note(HG, b === 'eigene Zeile')]; }), [2]);
  para('Das Modul ordnet jedes Konto nach seiner Nummer und Art einem Posten zu, in beiden Kontenrahmen gleich.', 'Rechnungsabgrenzungsposten, latente Steuern und Sonderposten haben eigene Zeilen, sobald es sie gibt; im Musterjahr kommen sie nicht vor.',
    'Die weitere Unterteilung nach § 266 HGB (römische und arabische Ziffern) macht das Modul nicht, siehe Kapitel 11.');
  same('Bezeichnungen', ['Bezeichnung', `nach ${HGB('242')}`, 'im Modul'], [['Aufwendungen und Erträge des Jahres', `Gewinn- und Verlustrechnung ${YEAR}`, is.title]]);

  p('### 5.7 Abstimmungen', '');
  const forms = MAIN.forms.map((x) => x.form), forms4 = OTHER.forms.map((x) => x.form);
  const total = (get: (x: UstvaForm) => number, list = forms) => cents(list.reduce((s, x) => s + get(x), 0));
  const next = yearBalances(YEAR + 1, MAIN.accounts, lines);
  const reconcile = (g: string, rows: [string, number, number][]) => table(['Abstimmung', 'eine Seite', 'andere Seite', ''], rows.map(([w, a, b]) => [w, eur(a), eur(b), verdict(g, a, b)]), [1, 2]);
  reconcile('Musterjahr: Abstimmungen', [
    ['Summe aller Soll-Buchungen = Summe aller Haben-Buchungen', cents(lines.reduce((s, l) => s + l.debit, 0)), cents(lines.reduce((s, l) => s + l.credit, 0))],
    ['Summe Aktiva = Summe Passiva mit Jahresüberschuss', sums(MAIN, y, 'asset'), cents(-sums(MAIN, y, 'liability') - sums(MAIN, y, 'equity') + y.result)],
    ['Kennzahlen 83 des Jahres = Zahlungen, Erstattung und Schuld am Jahresende', total((x) => x.k83), cents(1870 + 3610 - 3940 - end('1770'))],
    ['Kennzahl 41 des Jahres = Warenlieferungen der Zusammenfassenden Meldungen', total((x) => x.k41), zmForms.flatMap((x) => x.rows).filter((r) => r.kind === 'L').reduce((s, r) => s + r.amount, 0)],
    ['Kennzahl 21 des Jahres = Dienstleistungen der Zusammenfassenden Meldungen', total((x) => x.k21), zmForms.flatMap((x) => x.rows).filter((r) => r.kind === 'S').reduce((s, r) => s + r.amount, 0)],
    ['Eigenkapital am 1. Januar des Folgejahres = Vortrag und Jahresüberschuss', -next.rows.get('0860')!.start, cents(5000 + y.result)],
  ]);

  p('### 5.8 Dasselbe Jahr im SKR04', '');
  para('Dieselben Buchungen im zweiten Kontenrahmen müssen dieselben Zahlen ergeben.');
  reconcile('Musterjahr im SKR04', [
    ['Jahresüberschuss', y.result, y4.result], ['Bilanzsumme', sums(MAIN, y, 'asset'), sums(OTHER, y4, 'asset')],
    ...KZ.filter((k) => forms.some((x) => valueOf(x, k) !== 0)).map((k): [string, number, number] => [`Kennzahl ${k}, Jahr`, total((x) => valueOf(x, k)), total((x) => valueOf(x, k), forms4)]),
  ]);
  p(`Als PDF: ${await pdf(bs4, `SKR04-${bs4.fileName}`)}, ${await pdf(is4, `SKR04-${is4.fileName}`)}.`, '');

  // ---- EÜR
  p('## 6. Einnahmenüberschussrechnung', '');
  para('Eine zweite erfundene Firma, eine freiberufliche Beratung mit Ist-Versteuerung, bucht Einnahmen und Ausgaben am Tag der Zahlung.', 'Grundlage ist § 4 Abs. 3 EStG; die Kennzahlen sind die der Anlage EÜR 2025.');
  const FREE = books('skr03');
  const free = (d: string, what: string, ...l: Line[]) => entry(FREE, `${YEAR}-${d}`, what, l);
  free('01-20', 'Honorar Januar', ['1200', 11900, 0], ['8400', 0, 11900, 'out-standard']); free('02-10', 'Miete', ['4210', 2400, 0], ['1200', 0, 2400]);
  free('02-15', 'Bürobedarf', ['4930', 238, 0, 'in-standard'], ['1200', 0, 238]); free('03-08', 'Verkauf Fachbuch', ['1200', 2140, 0], ['8300', 0, 2140, 'out-reduced']);
  free('03-20', 'Laptop', ['0420', 1785, 0, 'inv-standard'], ['1200', 0, 1785]); closeQuarter(FREE, 0);
  free('04-10', 'Umsatzsteuer 1. Quartal bezahlt', ['1770', 1717, 0], ['1200', 0, 1717]); free('06-12', 'Honorar aus Österreich', ['1200', 3000, 0], ['8336', 0, 3000, 'out-eu-service', AT]); closeQuarter(FREE, 1);
  free('08-05', 'Büromöbel', ['0420', 5950, 0, 'inv-standard'], ['1200', 0, 5950]); free('09-18', 'Onlinedienst aus Irland', ['4900', 400, 0, 'rc-standard'], ['1200', 0, 400]); closeQuarter(FREE, 2);
  free('11-10', 'Erstattung Umsatzsteuer 3. Quartal', ['1200', 950, 0], ['1770', 0, 950]); free('12-31', 'Abschreibung', ['4830', 500, 0], ['0420', 0, 500]); closeQuarter(FREE, 3);
  const e = euer(YEAR, FREE.accounts, dated(FREE.entries), finanzamtAccounts('skr03', FREE.accounts, '1770'), FREE.returns);
  const EG = 'Einnahmenüberschussrechnung';
  table(['Kennzahl', 'Position', 'Rechnung von Hand', 'erwartet', 'berechnet', ''], ([
    ['112, 103', 'Betriebseinnahmen, netto', '10.000 + 2.000 + 3.000', 15000, e.incomeTotal], ['140', 'Vereinnahmte Umsatzsteuer', '1.900 + 140', 2040, e.vatReceived], ['141', 'Vom Finanzamt erstattete Umsatzsteuer', '3. Quartal', 950, e.vatRefunded],
    ['', 'Betriebsausgaben mit Abschreibung, netto', '2.400 + 200 + 400 + 500', 3500, e.expenseTotal], ['185', 'Gezahlte Vorsteuer', '38 + 285 + 950', 1273, e.inputPaid], ['186', 'An das Finanzamt gezahlte Umsatzsteuer', '1. Quartal', 1717, e.vatPaid],
    ['', 'Gewinn', '17.990 − 6.490', 11500, e.surplus], ['', 'Gegenprobe über die Bank', 'Banksaldo 5.500 + Anschaffungen 6.500 − Abschreibung 500', 11500, cents(yearBalances(YEAR, FREE.accounts, dated(FREE.entries)).rows.get('1200')!.end + 6500 - 500)],
  ] as [string, string, string, number, number][]).map(([k, w, why, a, b]) => [k, w, why, eur(a), eur(b), verdict(EG, a, b)]), [3, 4]);
  p(`Als PDF: ${await pdf(euerTable('de', YEAR, FREE.accounts, e, null), undefined, 'Musterberatung')}.`, '');
  p('**Zahlung an das Finanzamt, je nach Konto**', '');
  const paid = (account: string) => { const b = books('skr03'); entry(b, `${YEAR}-04-10`, 'Umsatzsteuer 1. Quartal', [[account, 1717, 0], ['1200', 0, 1717]]); return euer(YEAR, b.accounts, dated(b.entries), finanzamtAccounts('skr03', b.accounts, '1770')).vatPaid; };
  compared(EG, [['Gebucht auf 1770 Umsatzsteuer', 'Kennzahl 186', 1717, paid('1770')], ['Gebucht auf 1780 Umsatzsteuer-Vorauszahlungen', 'Kennzahl 186', 1717, paid('1780')]]);
  para('Als Zahlung an das Finanzamt zählen neben dem Umsatzsteuerkonto auch 1780, 1781, 1789, 1790 und 1791, im SKR04 3820, 3830, 3840, 3841 und 3845.', 'Eine Umbuchung zwischen diesen Konten ist keine Zahlung.');

  // ---- DATEV
  p('## 7. DATEV', '');
  const { rows, problems } = datevRows(MAIN.entries, MAIN.accounts, 'skr03', MAIN.tax);
  if (problems.length) throw new Error('DATEV: accounts without a number');
  const csv = datevCsv({ adviser: 29098, client: 55003, fiscalYearStart: `${YEAR}-01-01`, from: `${YEAR}-01-01`, to: `${YEAR}-12-31`, createdAt: `${YEAR + 1}0115080000000`, label: `Muster ${YEAR}`, chart: 'skr03', locked: false }, rows);
  const name = `EXTF_Buchungsstapel_${YEAR}-01-01_${YEAR}-12-31.csv`;
  writeFileSync(join(SAMPLES, name), windows1252(csv));
  para(`Der Buchungsstapel des Musterjahres hat ${rows.length} Zeilen: [${name}](beispiele/${name}).`, 'Eröffnungsbuchungen sind nicht darin, die trägt die Kanzlei aus dem Vorjahr vor.');
  p('### 7.1 Einzelne Zeilen', '');
  const D = 'DATEV: Zeilen', rowOf = (t: string) => rows.filter((r) => r.text === t).map((r) => `${eur(r.amount)} ${r.side} ${r.account} an ${r.contra}${r.taxKey ? `, Schlüssel ${r.taxKey}` : ''}`).join('; ');
  same(D, ['Buchung', 'erwartet', 'in der Datei'], [
    ['Rechnung zu 19 % auf dem Automatikkonto 8400', '23.800,00 S 1400 an 8400', rowOf('Rechnung 1001, Handelswaren')], ['Rechnung zu 7 % auf dem Automatikkonto 8300', '5.350,00 S 1400 an 8300', rowOf('Rechnung 1002, Fachbücher')],
    ['Wareneingang auf dem Automatikkonto 3400', '11.900,00 S 3400 an 1600', rowOf('Lieferant A, Handelswaren')], ['Notebook, Konto ohne Automatik', '2.380,00 S 0420 an 1200, Schlüssel 9', rowOf('Notebook')],
    ['Gutschrift auf 8400', '1.190,00 S 8400 an 1400', rowOf('Gutschrift zu Rechnung 1005')], ['Onlinewerbung aus Irland, § 13b', '1.000,00 S 4600 an 1200, Schlüssel 94', rowOf('Onlinewerbung einer Firma in Irland')],
    ['Erwerb aus den Niederlanden auf 3400: Automatik aufgehoben, Steuer eigene Zeile', '6.000,00 H 1600 an 3400, Schlüssel 40; 1.140,00 S 1570 an 1770', rowOf('Handelswaren aus den Niederlanden')],
  ]);
  para('In einer Zeile steht der Bruttobetrag, bei § 13b der Nettobetrag; S und H gelten für das erstgenannte Konto.', 'Auf einem Automatikkonto rechnet DATEV die Steuer selbst, ein Steuerschlüssel ist dort falsch.');
  p('### 7.2 Probe: Die Datei zurückgelesen', '');
  para('Ein eigenes kleines Leseprogramm in diesem Dokument bucht die Datei so, wie DATEV es nach den Schlüsseln und Automatikkonten tut, und vergleicht jedes Konto mit den Büchern.', 'Die Regeln dafür sind unabhängig vom Modul aufgeschrieben.', 'Die beiden Steuerkonten 1770 und 1570 stehen dabei für die Konten, auf die DATEV je Satz verteilt (1776, 1771, 1576, 1571 und weitere).');
  const read = readDatev(csv);
  const booked = new Map<string, number>();
  for (const x of MAIN.entries) if (!x.openingFor) for (const l of x.lines) booked.set(l.accountId, cents((booked.get(l.accountId) ?? 0) + l.debit - l.credit));
  const numbers = [...new Set([...read.keys(), ...booked.keys()])].sort();
  table(['Konto', 'Bücher', 'aus der Datei', ''], numbers.map((n) => [`${n} ${MAIN.accounts.find((a) => a.id === n)?.name ?? ''}`, eur(booked.get(n) ?? 0), eur(read.get(n) ?? 0), verdict('DATEV: Datei zurückgelesen', booked.get(n) ?? 0, read.get(n) ?? 0)]), [1, 2]);
  p('### 7.3 Weitere Automatikkonten', '');
  para(`Die [DATEV-Kontenrahmen für 2026](${SKR03}) kennen viele weitere Automatikkonten.`, 'Legt eine Firma eines davon in ihren Büchern an, darf auch dort kein Steuerschlüssel stehen.');
  const keyOn = (n: string, code: VatCode | null) => {
    const e2: LedgerEntry = { ...MAIN.entries[0], id: 'k', number: 1, openingFor: null, lines: splitVat([{ accountId: 'x', debit: 100, credit: 0, vatCode: code }, { accountId: '1200', debit: 0, credit: 100 }], `${YEAR}-05-10`, MAIN.tax) };
    return datevRows([e2], [...MAIN.accounts, { id: 'x', number: n }], 'skr03', MAIN.tax).rows.map((r) => r.taxKey).join('') || 'kein Schlüssel';
  };
  same('DATEV: weitere Automatikkonten', ['Konto', 'erwartet', 'in der Datei'], ([
    ['3106 Fremdleistungen 19 % Vorsteuer', '3106', 'in-standard'], ['3123 Sonstige Leistungen eines EU-Unternehmens, § 13b', '3123', 'rc-standard'], ['3125 Leistungen eines ausländischen Unternehmens, § 13b', '3125', 'rcother-standard'], ['3425 Innergemeinschaftlicher Erwerb 19 %', '3425', 'acq-standard'],
    ['3120 Bauleistungen, § 13b', '3120', 'rcother-standard'], ['3736 Erhaltene Skonti 19 % Vorsteuer', '3736', 'in-standard'],
  ] as [string, string, VatCode][]).map(([w, n, c]) => [w, 'kein Schlüssel', keyOn(n, c)]));
  para('Das Modul hat die Automatikkonten beider Kontenrahmen für 2026 als Liste.', 'Bringt das Konto eine andere Steuer mit als die Buchung, hebt der Schlüssel 40 die Automatik auf, und die Steuer steht in einer eigenen Zeile.', 'Ändert DATEV die Kontenrahmen für ein neues Jahr, ist die Liste nachzuführen.');
  p('### 7.4 Kontenrahmen', '');
  para(`Alle ${SKR03_CHART.accounts.length} Konten des SKR03 und alle ${SKR04_CHART.accounts.length} Konten des SKR04 im Modul wurden am 28.12.2026 einzeln mit den DATEV-Kontenrahmen für 2026 (Art.-Nr. 11174 und 11175) verglichen.`, 'Die Nummern stimmen und die Bezeichnungen entsprechen sich.', 'Die Nummer für Kleinunternehmer hat sich bei DATEV geändert, 8195 und 4185 sind für 2026 gesperrt; sie wird deshalb hier eigens geprüft:');
  const smallOn = (c: Chart) => c.accounts.find((a) => a.names.de.includes('Kleinunternehmer'))!.number;
  same('Kontenrahmen', ['Konto', 'bei DATEV', 'im Modul'], [['Steuerfreie Erlöse als Kleinunternehmer, SKR03', '8192', smallOn(SKR03_CHART)], ['Steuerfreie Erlöse als Kleinunternehmer, SKR04', '4184', smallOn(SKR04_CHART)]]);
  para('Bücher, die vor dieser Änderung angelegt wurden, behalten das alte Konto; dort ist es von Hand umzunummerieren.');

  // ---- GoBD
  p('## 8. Datenexport für die Betriebsprüfung', '');
  const files = gdpduFiles({ organization: ORG, location: 'Köln', year: YEAR, product: 'Apensum' }, MAIN.accounts, MAIN.entries, []);
  for (const x of files) writeFileSync(join(SAMPLES, 'gobd', x.name), x.content);
  const content = (n: string) => files.find((x) => x.name === n)!.content.split('\r\n').filter(Boolean);
  const column = (i: number) => cents(content('buchungszeilen.csv').reduce((s, l) => s + Number(l.split(';')[i].replace(',', '.')), 0));
  para(`Für die Datenträgerüberlassung schreibt das Modul drei Tabellen und ihre Beschreibung: ${files.map((x) => `[${x.name}](beispiele/gobd/${x.name})`).join(', ')}.`);
  compared('Datenexport für die Betriebsprüfung', [
    ['Buchungen in der Datei', 'alle des Jahres', MAIN.entries.length, content('buchungen.csv').length], ['Buchungszeilen in der Datei', 'alle des Jahres', lines.length, content('buchungszeilen.csv').length], ['Konten in der Datei', 'alle', MAIN.accounts.length, content('konten.csv').length],
    ['Summe Soll', 'wie im Journal', cents(lines.reduce((s, l) => s + l.debit, 0)), column(3)], ['Summe Haben', 'wie im Journal', cents(lines.reduce((s, l) => s + l.credit, 0)), column(4)],
  ]);
  para('Mit der Prüfsoftware der Finanzverwaltung (IDEA) wurde der Export noch nicht eingelesen.');

  p('## 9. Was die Buchhaltung schützt', '');
  p('- Eine Buchung, deren Soll und Haben nicht gleich sind, wird nicht gespeichert; das prüfen die Software und zusätzlich die Datenbank.',
    '- Buchungen lassen sich bis zu einem Tag festschreiben; danach sind sie nicht mehr zu ändern oder zu löschen, und die Festschreibung lässt sich nur nach vorn verschieben.',
    '- Ist eine Voranmeldung gebucht, lassen sich Tag, Konten, Beträge und Steuercodes der Buchungen dieses Zeitraums nicht mehr ändern, bis die Voranmeldung zurückgenommen ist.',
    '- Ein abgeschlossenes Jahr nimmt keine Buchungen mehr an.', '- Jede Änderung wird mit Zeitpunkt und Person in der Historie festgehalten.',
    '- Eine Vorlage für die Verfahrensdokumentation füllt das Modul aus den Einstellungen vor.', '');

  p('## 10. Automatische Tests', '');
  para(`Das Modul hat eigene Tests, die bei jeder Änderung laufen; für diese Fassung liefen ${tests.pass + tests.fail}, davon ${tests.pass} erfolgreich und ${tests.fail} fehlgeschlagen.`, 'Die für Deutschland sind hier genannt; die Namen sind englisch, wie der Code.');
  for (const t of tests.files) if (['germany.test.ts', 'zm.test.ts', 'charts.test.ts', 'sync.test.ts'].includes(t.name)) p(`**${t.name}**`, '', ...t.tests.map((x) => `- ${x.replace(/\\'/g, "'")}`), '');

  p('## 11. Grenzen', '');
  p('**Kennzahlen, die das Modul nicht kennt und die in ELSTER von Hand zu ergänzen sind**', '',
    '- 87: Umsätze zum Steuersatz von 0 % (Photovoltaik).', '- 60: Umsätze, deren Steuer der Kunde nach § 13b UStG schuldet, zum Beispiel Bauleistungen an Bauunternehmen; ohne Korrektur stehen sie in 48.',
    '- 73 und 74: Umsätze nach dem Grunderwerbsteuergesetz, deren Steuer der Empfänger schuldet.', '- 62: Einfuhrumsatzsteuer.', '- 42: Dreiecksgeschäfte; auch in der Zusammenfassenden Meldung fehlt die Art D.', '- 39: Sondervorauszahlung bei Dauerfristverlängerung; auch der Antrag darauf und die spätere Fälligkeit fehlen.',
    '- 50 und 37: zusätzliche Angaben zu uneinbringlichen Forderungen; die Steuer selbst wird richtig vermindert.', '- 64: Berichtigung des Vorsteuerabzugs (§ 15a UStG); 69: unrichtig ausgewiesene Steuer (§ 14c UStG); 35, 36, 76, 77, 80, 49, 44, 91, 94 bis 96: seltene Fälle.', '',
    '**Was die Firma selbst erkennen und eintragen muss**', '',
    '- Warenlieferungen ins Ausland aus der Fakturierung: Korrekturbuchung mit dem passenden Code.', '- § 13b und innergemeinschaftlicher Erwerb: Das Modul rechnet die Steuer, wenn der Code gewählt ist; es warnt nicht, wenn er fehlt.', '- § 13b: Leistungen aus Drittländern und Bauleistungen brauchen seit dieser Fassung den Code für die übrigen Fälle; früher gebuchte stehen noch in 46 und 47 und sind umzustellen.',
    '- Zeitpunkt: Rechnungen zählen am Rechnungsdatum; die Steuer entsteht aber mit der Leistung, bei Anzahlungen mit der Zahlung.', '- Bewirtungskosten, Geschenke und private Nutzung: Der nicht abziehbare Teil wird nicht ausgeschieden.', '',
    '**Ist-Versteuerung und EÜR**', '',
    '- Es gilt der Buchungstag: Wer Rechnungen vor der Zahlung bucht, muss Umsatzsteuer und EÜR selbst auf den Zahlungstag umstellen.', '- Zahlungen kurz vor oder nach dem Jahreswechsel (10-Tage-Regel, § 11 EStG) ordnet das Modul nicht um.',
    '- Die EÜR ist nach Konten gegliedert, nicht nach den Zeilen der Anlage EÜR; Anlageverzeichnis (AVEÜR) und Abschreibungsberechnung fehlen.', '',
    '**Bilanz und Gewinn- und Verlustrechnung**', '',
    '- Die Bilanz zeigt die Hauptposten nach § 266 HGB, nicht die weitere Unterteilung; die Gewinn- und Verlustrechnung ist nach Konten gegliedert, nicht nach § 275 HGB.', '- Ein Bankkonto mit Minussaldo bleibt im Umlaufvermögen, ein Kunde mit Guthaben bei den Forderungen; ein nicht durch Eigenkapital gedeckter Fehlbetrag wird nicht auf die Aktivseite gestellt.',
    '- Diese Gliederung gilt für Bücher im SKR03 oder SKR04, deren Ergebnisvortrag auf 0860 oder 2970 liegt; andere Kontenpläne werden nach ihren eigenen Gruppen gegliedert.', '',
    '**Nicht vorhanden**', '',
    '- Übermittlung an ELSTER, das Bundeszentralamt für Steuern oder das Unternehmensregister: Das Modul liefert Entwürfe und Importdateien.', '- E-Bilanz, Umsatzsteuer-Jahreserklärung, Anhang und Steuererklärungen.', '- Voranmeldungen für Kleinunternehmer (§ 19 UStG).', '',
    '**In diesem Dokument nicht geprüft**', '',
    '- Der Import in DATEV Rechnungswesen und in das ZM-Formular: Hochgeladen wurde bisher keine dieser Dateien.', '- Die Schlüssel 94 und 19 sowie der Dateikopf gegen eine amtliche Unterlage von DATEV: Die Formatbeschreibung ist nicht frei zugänglich; den ersten Import prüft die Kanzlei. Die Datei nennt nur die ersten 14 Spalten des Formats.',
    '- Bankabgleich, Zahlungsdatei und E-Rechnungen: durch die automatischen Tests abgedeckt, hier nicht vorgerechnet.', '- Das Speichern in der Datenbank: Das Musterjahr läuft durch dieselben Rechenregeln wie die Anwendung, aber ohne Datenbank und Bildschirm.', '');

  // ---- Head
  const { groups, all, ok } = summary();
  const body = out.splice(0);
  p('# Wie Apensum in Deutschland Buch führt: Umsatzsteuer, EÜR, DATEV, mit Beispielen und Belegen', '');
  p('> Noch nicht von einer Fachperson geprüft.', '');
  para('Dieses Dokument zeigt, wie das Buchhaltungsmodul von Apensum deutsche Bücher führt, damit Steuerberaterinnen, Prüfer und Kundinnen es nachprüfen können.',
    'Es wird aus der Software erzeugt: Jede Zahl in der Spalte „berechnet“ kommt aus dem Modul, das auch die echten Voranmeldungen rechnet; jede Zahl in der Spalte „erwartet“ oder „amtlich“ ist von Hand eingetragen.', 'Es ersetzt nicht die Prüfung der eigenen Buchhaltung.');
  p('## 1. Ergebnis', '');
  para(ok === all ? `Alle ${ok} Vergleiche stimmen überein.` : `${ok} von ${all} Vergleichen stimmen überein, ${all - ok} weichen ab.`,
    ...(ok === all ? ['Was das Modul nicht kann oder was die Firma selbst entscheiden muss, steht in Kapitel 11.'] : ['Die Tabelle nennt die Gruppen, in denen sie liegen; die Zeilen sind in den Kapiteln gekennzeichnet.', 'Was das Modul gar nicht kann, steht in Kapitel 11.']));
  table(['Gruppe', 'Vergleiche', 'stimmen', 'weichen ab'], groups.map((g) => [g.name, g.all, g.ok, g.all - g.ok || '–']), [1, 2, 3]);
  table(['Stand', ''], [['Buchhaltungsmodul', `Version \`${version}\`${dirty ? ' mit noch nicht veröffentlichten Änderungen' : ''} vom ${git(MODULE, 'log', '-1', '--format=%cd', '--date=format:%d.%m.%Y')}`],
    ['Automatische Tests', `${tests.pass} erfolgreich, ${tests.fail} fehlgeschlagen`],
    ['Grundlagen', `[Vordruckmuster und Anleitung zur Umsatzsteuer-Voranmeldung 2027](${USTVA}) (Bundesfinanzministerium, 22.12.2026), Umsatzsteuer-Anwendungserlass im Umsatzsteuer-Handbuch 2024, [Anlage EÜR 2025](${EUER}), [Benutzeranleitung ZM-Import](${ZM_IMPORT}), [DATEV-Kontenrahmen für 2026](${SKR03})`]]);
  p('**Inhalt:** 1 Ergebnis · 2 Steuersätze · 3 Rechenbeispiele der Finanzverwaltung · 4 Kennzahlen · 5 Ein ganzes Geschäftsjahr mit allen Belegen · 6 Einnahmenüberschussrechnung · 7 DATEV · 8 Betriebsprüfung · 9 Schutz · 10 Automatische Tests · 11 Grenzen', '');
  writeFileSync(join(OUT, 'README.md'), text([...out, ...body]));
  console.log(`${ok}/${all} agree; tests ${tests.pass}/${tests.pass + tests.fail}`);
  for (const g of groups) if (g.ok < g.all) console.log('  differs:', g.name, g.all - g.ok);
}
void main().catch((e) => { console.error(e); process.exit(1); });

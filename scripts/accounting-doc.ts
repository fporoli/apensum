// Writes docs/accounting/README.md and docs/accounting/beispiele/*: how the accounting module keeps Swiss books and
// works out the VAT, shown on the tax administration's examples and on a sample year. Every "berechnet" comes from the
// module itself (.core/plugins/accounting), every "erwartet" is written here by hand from the source named beside it.
// A case that differs is shown as differing, never left out.
//
//   npm run core:setup && (cd .core && npm install)
//   cd .core/apps/api && NODE_PATH=./node_modules npx tsx --conditions=source ../../../scripts/accounting-doc.ts
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { validateXML } from '../.core/node_modules/xmllint-wasm';
import type { BookingVat, SourcedBookingLine } from '../.core/packages/shared/src/bookings';
import { balanced, cents, vatPeriods, vatTax, type DatedLine, type LedgerAccount, type LedgerEntry, type LedgerGroup, type VatClass, type VatCode } from '../.core/packages/shared/src/ledger';
import { reportPdf } from '../.core/plugins/accounting/api/files';
import { entriesOf } from '../.core/plugins/accounting/api/sync';
import { KMU_CHART } from '../.core/plugins/accounting/shared/charts/kmu';
import { codeOfBooking, codeRate, splitVat, type GrossLine } from '../.core/plugins/accounting/shared/effective';
import { EFFECTIVE_TEXTS, effectiveForm, effectiveTable, effectiveXml, settleLines, type EffectiveForm } from '../.core/plugins/accounting/shared/effectiveReturn';
import { balanceSheet, incomeStatement, journalTable, sheetTable, trialBalance, yearBalances, type ReportTable } from '../.core/plugins/accounting/shared/reports';
import { VAT_TEXTS, flatForm, proposedVatCode, vatEntryText, vatForm, vatTable } from '../.core/plugins/accounting/shared/vat';
import { inputTaxTable, reconciliationTable } from '../.core/plugins/accounting/shared/vatChecks';
import { vatCategoryOf } from '../.core/plugins/billing/shared/billing';
import { ROOT, chf, createDoc, git, runTests, type Check } from './doc-lib';

const MODULE = join(ROOT, '.core/plugins/accounting');
const OUT = join(ROOT, 'docs/accounting');
const SAMPLES = join(OUT, 'beispiele');
const XSD = join(MODULE, 'test/xsd');
mkdirSync(SAMPLES, { recursive: true });

const INFO15 = 'https://www.swissvat.ch/fileadmin/user_upload/MI_15_27.05.2026.pdf';
const INFO16 = 'https://www.swissvat.ch/fileadmin/user_upload/MI16_06.02.2025.pdf';
const INFO12 = 'https://www.swissvat.ch/fileadmin/user_upload/MI_12_20.03.2026.pdf';
const RATES = 'https://www.estv.admin.ch/de/mwst-steuersaetze-schweiz';
const ECH = 'https://www.ech.ch/xmlns/eCH-0217/2/eCH-0217-2-0-0.xsd';

const { out, p, para, table, note, verdict, checks, summary, text } = createDoc();
const YEAR = 2027;
const ORG = 'Muster Handel AG';
const VAT_NUMBER = 'CHE-123.456.788 MWST';
const swissDay = (d: string) => d.split('-').reverse().join('.');

// ---- The books: the SME chart as the module sets it up, an account's id its number
const extra = [{ number: '3809', type: 'income' as const, name: 'MWST-Differenzen' }];
const CLASSES: Record<string, VatClass> = { 8100: 'donation' };
const ACCOUNTS: LedgerAccount[] = [
  ...KMU_CHART.accounts.map((a) => ({ number: a.number, type: a.type, name: a.names.de, role: a.role ?? null })), ...extra.map((a) => ({ ...a, role: null })),
].sort((a, b) => a.number.localeCompare(b.number)).map((a, i) => ({ ...a, id: a.number, donations: false, openingOn: null, sort: i, active: true, vat: CLASSES[a.number] ?? null }));
const GROUPS: LedgerGroup[] = KMU_CHART.groups.map((g) => ({ id: `g${g.number}`, number: g.number, name: g.names.de }));
const TAX = { output: '2200', input: '1170', invest: '1171', country: 'CH' };
const SETTLE = { output: '2200', input: '1170', invest: '1171', difference: '3809' };
const nameOf = new Map(ACCOUNTS.map((a) => [a.id, `${a.number} ${a.name}`]));

type Line = [account: string, debit: number, credit: number, code?: VatCode];
/** An entry as the page books it: entered gross, split by the module; it must balance. */
function entry(books: LedgerEntry[], day: string, what: string, lines: Line[], over: Partial<LedgerEntry> = {}): LedgerEntry {
  const gross: GrossLine[] = lines.map(([accountId, debit, credit, vatCode]) => ({ accountId, debit, credit, costCentreId: null, vatCode: vatCode ?? null }));
  const e: LedgerEntry = {
    id: `e${books.length + 1}`, number: books.length + 1, bookedOn: day, text: what, documentId: null, cause: null, openingFor: null,
    party: { table: null, id: null, name: null, address: null }, importRef: null, lines: splitVat(gross, day, TAX), ...over,
  };
  if (!balanced(e.lines)) throw new Error(`does not balance: ${day} ${what}`);
  books.push(e);
  return e;
}
const dated = (books: readonly LedgerEntry[]): DatedLine[] => books.flatMap((e) => e.lines.map((l) => ({ ...l, entryId: e.id, bookedOn: e.bookedOn, opening: e.openingFor !== null })));
const amountOn = (e: { lines: readonly { accountId: string; debit: number; credit: number }[] }, account: string) => cents(e.lines.filter((l) => l.accountId === account).reduce((s, l) => s + l.debit - l.credit, 0));

// ---- The sample year
const BOOKS: LedgerEntry[] = [];
const book = (day: string, what: string, ...lines: Line[]) => entry(BOOKS, `${YEAR}-${day}`, what, lines);
const opening = (account: string, amount: number) => entry(BOOKS, `${YEAR}-01-01`, `Eröffnung ${nameOf.get(account)}`,
  amount > 0 ? [[account, amount, 0], ['2800', 0, amount]] : [['2800', -amount, 0], [account, 0, -amount]], { openingFor: account });
const RETURNS = new Set<string>();
const FORMS: { from: string; to: string; form: EffectiveForm }[] = [];
/** A quarter's return worked out and booked, as "Buchen" on the VAT page does. */
function closeQuarter(i: number) {
  const period = vatPeriods(YEAR, 'quarter')[i];
  const form = effectiveForm(ACCOUNTS, dated(BOOKS), period.from, period.to, RETURNS);
  const lines = settleLines(form, SETTLE);
  RETURNS.add(entry(BOOKS, period.to, vatEntryText('de', period.from, period.to), lines.map((l) => [l.accountId, l.debit, l.credit])).id);
  FORMS.push({ ...period, form });
}
const everyQuarter = (month: string, day: string) => {
  book(`${month}-05`, 'Miete Quartal', ['6000', 3000, 0], ['1020', 0, 3000]);
  book(`${month}-${day}`, 'Löhne und Sozialversicherungen Quartal', ['5000', 15000, 0], ['5700', 1300, 0], ['1020', 0, 16300]);
};
function sampleYear() {
  opening('1020', 50000); opening('1200', 20000); opening('1500', 30000); opening('2400', -40000);
  // 1st quarter
  book('01-15', 'Rechnung 1001, Handelswaren', ['1100', 21620, 0], ['3200', 0, 21620, 'out-standard']);
  book('01-20', 'Lieferant A, Handelswaren', ['4200', 10810, 0, 'in-standard'], ['2000', 0, 10810]);
  book('02-10', 'Zahlung Rechnung 1001', ['1020', 21620, 0], ['1100', 0, 21620]);
  book('02-15', 'Zahlung Lieferant A', ['2000', 10810, 0], ['1020', 0, 10810]);
  book('02-20', 'Notebook', ['1520', 3243, 0, 'inv-standard'], ['1020', 0, 3243]);
  book('02-28', 'Rechnung 1002, Fachbücher', ['1100', 5130, 0], ['3200', 0, 5130, 'out-reduced']);
  everyQuarter('03', '25'); closeQuarter(0);
  // 2nd quarter
  book('04-10', 'Zahlung Rechnung 1002', ['1020', 5130, 0], ['1100', 0, 5130]);
  book('04-15', 'Rechnung 1003, Montage', ['1100', 32430, 0], ['3400', 0, 32430, 'out-standard']);
  book('04-30', 'Rechnung 1004, Lieferung nach Deutschland (Export)', ['1100', 8000, 0], ['3200', 0, 8000, 'out-export']);
  book('05-10', 'Gutschrift zu Rechnung 1003', ['3400', 1081, 0, 'out-standard'], ['1100', 0, 1081]);
  book('05-20', 'Lieferant B, Handelswaren bar bezahlt ab Bank', ['4200', 6486, 0, 'in-standard'], ['1020', 0, 6486]);
  book('05-25', 'Onlinewerbung einer Firma in Irland (Bezugsteuer), netto', ['6600', 2000, 0, 'rcinv-standard'], ['1020', 0, 2000]);
  book('05-28', 'MWST 1. Quartal bezahlt', ['2200', 697, 0], ['1020', 0, 697]);
  book('05-31', 'Versicherungsprämie (ohne MWST)', ['6300', 1200, 0], ['1020', 0, 1200]);
  book('06-15', 'Zahlungen Rechnungen 1003 und 1004', ['1020', 39349, 0], ['1100', 0, 39349]);
  everyQuarter('06', '25'); closeQuarter(1);
  // 3rd quarter: more input tax than output tax
  book('07-01', 'Erhöhung Bankdarlehen', ['1020', 40000, 0], ['2400', 0, 40000]);
  book('07-10', 'Verpackungsmaschine', ['1500', 54050, 0, 'inv-standard'], ['1020', 0, 54050]);
  book('08-15', 'Rechnung 1005, Handelswaren, sofort bezahlt', ['1020', 12972, 0], ['3200', 0, 12972, 'out-standard']);
  book('08-20', 'Kurs (von der Steuer ausgenommen)', ['1020', 2500, 0], ['3400', 0, 2500, 'out-exempt']);
  book('08-22', 'Beratung für eine Firma in Österreich', ['1020', 3000, 0], ['3400', 0, 3000, 'out-abroad']);
  book('08-25', 'MWST 2. Quartal bezahlt', ['2200', 1863, 0], ['1020', 0, 1863]);
  book('08-31', 'Gästezimmer mit Frühstück', ['1020', 5190, 0], ['3400', 0, 5190, 'out-accommodation']);
  book('09-10', 'Lieferant C, Fachbücher', ['4200', 2565, 0, 'in-reduced'], ['1020', 0, 2565]);
  everyQuarter('09', '25'); closeQuarter(2);
  // 4th quarter
  book('10-15', 'Rechnung 1006, Handelswaren', ['1100', 64860, 0], ['3200', 0, 64860, 'out-standard']);
  for (const d of ['04', '11', '18']) book(`11-${d}`, 'Barverkauf', ['1000', 19.95, 0], ['3200', 0, 19.95, 'out-standard']);
  book('11-10', 'Strom', ['6400', 1297.2, 0, 'inv-standard'], ['1020', 0, 1297.2]);
  book('11-20', 'Guthaben MWST 3. Quartal erhalten', ['1020', 2953, 0], ['2200', 0, 2953]);
  book('11-30', 'Schadenersatz der Versicherung', ['1020', 500, 0], ['8100', 0, 500]);
  book('12-10', 'Lieferant D, Handelswaren, offen', ['4200', 8648, 0, 'in-standard'], ['2000', 0, 8648]);
  everyQuarter('12', '20');
  book('12-31', 'Bankzins, Gutschrift', ['1020', 12.5, 0], ['6950', 0, 12.5, 'out-exempt']);
  book('12-31', 'Darlehenszins', ['6900', 800, 0], ['1020', 0, 800]);
  book('12-31', 'Zunahme Vorräte', ['1200', 2000, 0], ['4200', 0, 2000]);
  book('12-31', 'Abschreibung Maschinen', ['6800', 10000, 0], ['1500', 0, 10000]);
  book('12-31', 'Abschreibung Informatik', ['6800', 1000, 0], ['1520', 0, 1000]);
  book('12-31', 'Abgrenzung Revision', ['6500', 1500, 0], ['2300', 0, 1500]);
  closeQuarter(3);
}

/** The hand-worked returns: figure to amount (510 a credit), the working beside. */
const HAND: { title: string; rows: [string, string, number][] }[] = [
  { title: '1. Quartal: zwei Steuersätze', rows: [
    ['200', '20’000 + 5’000', 25000], ['289', 'keine Abzüge', 0], ['299', '25’000 − 0', 25000], ['303', '20’000 × 8.1 %', 1620], ['313', '5’000 × 2.6 %', 130], ['399', '1’620 + 130', 1750],
    ['400', '10’810 ÷ 108.1 × 8.1', 810], ['405', '3’243 ÷ 108.1 × 8.1', 243], ['479', '810 + 243', 1053], ['500', '1’750 − 1’053', 697]] },
  { title: '2. Quartal: Export, Gutschrift, Bezugsteuer', rows: [
    ['200', '30’000 + 8’000 − 1’000', 37000], ['220', 'Lieferung nach Deutschland', 8000], ['289', '8’000', 8000], ['299', '37’000 − 8’000', 29000], ['303', '29’000 × 8.1 %', 2349], ['383', 'Onlinewerbung, 2’000 × 8.1 %', 162], ['399', '2’349 + 162', 2511],
    ['400', '6’486 ÷ 108.1 × 8.1', 486], ['405', 'Bezugsteuer, abziehbar', 162], ['479', '486 + 162', 648], ['500', '2’511 − 648', 1863]] },
  { title: '3. Quartal: Vorsteuerüberschuss, Leistung im Ausland, ausgenommene Leistung, Beherbergung', rows: [
    ['200', '12’000 + 2’500 + 3’000 + 5’000', 22500], ['221', 'Beratung in Österreich', 3000], ['230', 'Kurs', 2500], ['289', '3’000 + 2’500', 5500], ['299', '22’500 − 5’500', 17000], ['303', '12’000 × 8.1 %', 972], ['343', '5’000 × 3.8 %', 190], ['399', '972 + 190', 1162],
    ['400', '2’565 ÷ 102.6 × 2.6', 65], ['405', '54’050 ÷ 108.1 × 8.1', 4050], ['479', '65 + 4’050', 4115], ['510', '4’115 − 1’162', 2953]] },
  { title: '4. Quartal: Rundung, Zinsertrag, Schadenersatz', rows: [
    ['200', '60’000 + 3 × 18.46 + 12.50', 60067.88], ['230', 'Bankzins', 12.5], ['289', '12.50', 12.5], ['299', '60’067.88 − 12.50', 60055.38], ['303', '60’055.38 × 8.1 % = 4’864.4858', 4864.49], ['399', '', 4864.49],
    ['400', '8’648 ÷ 108.1 × 8.1', 648], ['405', '1’297.20 ÷ 108.1 × 8.1', 97.2], ['479', '648 + 97.20', 745.2], ['500', '4’864.49 − 745.20', 4119.29], ['910', 'Schadenersatz', 500]] },
];
const figure = (f: EffectiveForm, z: string): number => {
  const fixed: Record<string, number> = { 200: f.total, 220: f.exports, 221: f.abroad, 230: f.exempt, 289: f.deductions, 299: f.taxable, 399: f.tax, 400: f.input, 405: f.invest, 479: f.inputTotal, 500: Math.max(f.payable, 0), 510: Math.max(-f.payable, 0), 900: f.subsidy, 910: f.donation };
  return z in fixed ? fixed[z] : z.startsWith('38') ? cents(f.acquisitions.filter((r) => r.figure === z).reduce((s, r) => s + r.tax, 0)) : f.rates.find((r) => r.figure === z)?.tax ?? 0;
};

/** The figure a single line lands on, read from the return it makes. */
function figureOf(lines: DatedLine[], classes: Record<string, VatClass> = {}): string {
  const f = effectiveForm(ACCOUNTS.map((a) => ({ ...a, vat: classes[a.id] ?? a.vat })), lines, '2000-01-01', '2099-12-31');
  if (f.rates.length) return f.rates.map((r) => r.figure).join(', ');
  return ['220', '221', '230', '382', '383', '400', '405', '900', '910'].filter((z) => figure(f, z) !== 0).join(', ') || 'keine';
}
const oneLine = (account: string, side: 'debit' | 'credit', code: VatCode | null, day = `${YEAR}-05-10`): DatedLine[] =>
  splitVat([{ accountId: account, debit: side === 'debit' ? 1000 : 0, credit: side === 'credit' ? 1000 : 0, vatCode: code }], day, TAX).map((l) => ({ ...l, entryId: 'x', bookedOn: day, opening: false }));
/** A module's booking line (an invoice, a receipt) taken over into the books, as the sync does. */
function takenOver(debit: string, credit: string, amount: number, vat: BookingVat | undefined, day = `${YEAR}-05-10`) {
  const line: SourcedBookingLine = {
    source: 'billing', date: day, doc: '1', description: 'Rechnung', debit, credit, amount, currency: 'CHF', vatCode: '', vatAmount: vat?.amount ?? 0, costCenter: '', ...(vat ? { vat } : {}),
    cause: { kind: 'billing.invoice', table: 'billing.invoices', id: '1' },
  };
  const { booked } = entriesOf([line], { on: () => true, codeOf: (v, number) => codeOfBooking(v, { number }, 'CH'), country: 'CH' });
  const id = (l: { number: string | null; target?: string }) => l.number ?? (l.target === 'output' ? '2200' : l.target === 'input' ? '1170' : '1171');
  return booked.flatMap((b) => b.lines.map((l) => ({ accountId: id(l), debit: l.debit, credit: l.credit, ...(l.vat ? { vat: l.vat } : {}), ...(l.target ? { vatTax: true } : {}), entryId: 'x', bookedOn: b.bookedOn, opening: false })));
}

/** An invoice without VAT to a customer in a country, as billing hands it over (`bookings.ts` of the billing module). */
function invoiced(country: string, vatNumber: string | null = null) {
  const category = vatCategoryOf(0, { country: 'CH', vatNumber: VAT_NUMBER, smallBusiness: false }, { country, vatNumber });
  return figureOf(takenOver('1100', '3400', 1000, { side: 'output', kind: 'exempt', rate: 0, amount: 0, ...(category === 'AE' ? { abroad: 'eu' as const } : category === 'O' ? { abroad: 'other' as const } : {}) }));
}

/** Problems of an XML against eCH-0217 V2.0.0; the schemas' imports are resolved among the files beside them. */
async function schemaProblems(xml: string): Promise<string[]> {
  const files = readdirSync(XSD).filter((f) => f.startsWith('eCH-')).map((fileName) => ({
    fileName, contents: readFileSync(join(XSD, fileName), 'utf8').replace(/^\uFEFF/, '').replace(/schemaLocation="[^"]*\/([^"/]+)"/g, 'schemaLocation="$1"'),
  }));
  const main = files.find((f) => f.fileName === 'eCH-0217-2-0-0.xsd')!;
  const r = await validateXML({ xml: [{ fileName: 'return.xml', contents: xml }], schema: [main], preload: files.filter((f) => f !== main) });
  return r.valid ? [] : r.errors.map((e) => e.message);
}

async function pdf(t: ReportTable, name?: string): Promise<string> {
  const file = `${name ?? t.fileName}.pdf`;
  writeFileSync(join(SAMPLES, file), await reportPdf(t, ORG));
  return `[${t.title}](beispiele/${file})`;
}
/** A report's rows as Markdown, groups and totals bold, accounts indented as the chart's tree. */
function report(t: ReportTable) {
  const numbers = t.columns.flatMap((c, i) => (c.kind === 'number' ? [i] : []));
  table(t.columns.map((c) => c.header), t.rows.map((r) => r.cells.map((c, i) => {
    const s = c === null || c === '' ? '' : typeof c === 'number' && t.columns[i].kind === 'number' ? chf(c) : t.columns[i].kind === 'date' ? swissDay(String(c)) : String(c);
    const pad = i === 0 && r.depth ? '&nbsp;'.repeat(r.depth * 3) : '';
    return s ? `${pad}${r.style === 'account' || r.style === 'note' ? s : `**${s}**`}` : '';
  })), numbers);
}

async function main() {
  const tests = runTests('accounting');
  const version = git(MODULE, 'rev-parse', '--short', 'HEAD');
  const dirty = git(MODULE, 'status', '--porcelain');
  sampleYear();

  // ---- Body first, the summary needs its results
  p('## 2. Steuersätze', '');
  const day = (d: string) => ['out-standard', 'out-reduced', 'out-accommodation'].map((c) => codeRate(c as VatCode, d, 'CH'));
  const now = day(`${YEAR}-01-01`), before = day('2023-12-31');
  const rate = (what: string, e: number, a: number) => [what, `${e.toFixed(1)} %`, `${a.toFixed(1)} %`, verdict('Steuersätze', e, a)];
  table(['', 'amtlich', 'im Modul', ''], [
    rate('Normalsatz, ab 1.1.2024', 8.1, now[0]), rate('Reduzierter Satz, ab 1.1.2024', 2.6, now[1]), rate('Beherbergungssatz, ab 1.1.2024', 3.8, now[2]),
    rate('Normalsatz, bis 31.12.2023', 7.7, before[0]), rate('Reduzierter Satz, bis 31.12.2023', 2.5, before[1]), rate('Beherbergungssatz, bis 31.12.2023', 3.7, before[2]),
  ], [1, 2]);
  para(`Quelle: [ESTV, Schweizer Mehrwertsteuersätze](${RATES}); die alten Sätze stehen in der [MWST-Info 15](${INFO15}), Ziffer 1.4.`,
    'Nach dem Gesetz entscheidet der Zeitpunkt der Leistung; das Modul nimmt bei Buchungen von Hand den Satz am Buchungstag.', 'Eine Leistung aus dem Jahr 2023, die später von Hand gebucht wird, bekäme den neuen Satz; aus der Fakturierung kommt der Satz der Rechnung mit.');

  // ---- Official examples
  p('## 3. Offizielle Rechenbeispiele', '');
  para('Die Eidgenössische Steuerverwaltung (ESTV) rechnet in ihren MWST-Infos Beispiele vor.', 'Die Spalte «amtlich» ist daraus abgeschrieben, die Spalte «berechnet» kommt aus dem Modul.');
  p('### 3.1 Verbuchung mit der effektiven Methode', '');
  para(`[MWST-Info 16, Buchführung und Rechnungsstellung](${INFO16}), Ziffer 1.9.1.`, 'Eingegeben wird jeweils nur der Bruttobetrag mit dem Steuercode, das Modul trennt die Steuer heraus.',
    'Beim Taschenrechner rundet die ESTV die Steuer auf 5 Rappen (78.00 × 8.1 % = 6.318), das Modul rechnet auf den Rappen genau; verglichen wird dort auf 5 Rappen.');
  const scratch: LedgerEntry[] = [];
  const posting = (what: string, lines: Line[], expected: [string, string, number][], tolerance?: number) => {
    const e = entry(scratch, '2024-03-19', what, lines);
    return expected.map(([label, account, amount]) => { const a = Math.abs(amountOn(e, account)); return [what, `${account} ${label}`, chf(amount), chf(a), verdict('Offizielle Beispiele: Verbuchung', amount, a, tolerance)]; });
  };
  table(['Beispiel', 'Konto', 'amtlich', 'berechnet', ''], [
    ...posting('Verkauf einer Filmkamera gegen Rechnung, 2’378.20', [['1100', 2378.2, 0], ['3200', 0, 2378.2, 'out-standard']], [['Forderungen', '1100', 2378.2], ['Warenverkauf', '3200', 2200], ['Umsatzsteuer', '2200', 178.2]]),
    ...posting('Reparatur eines Fahrrads bar, 162.15', [['1000', 162.15, 0], ['3400', 0, 162.15, 'out-standard']], [['Kasse', '1000', 162.15], ['Werkstatterlös', '3400', 150], ['Umsatzsteuer', '2200', 12.15]]),
    ...posting('Kauf von Ersatzteilen gegen Rechnung, 540.50', [['4200', 540.5, 0, 'in-standard'], ['2000', 0, 540.5]], [['Verbindlichkeiten', '2000', 540.5], ['Wareneinkauf', '4200', 500], ['Vorsteuer Material', '1170', 40.5]]),
    ...posting('Kauf eines Taschenrechners bar, 84.30', [['6500', 84.3, 0, 'inv-standard'], ['1000', 0, 84.3]], [['Kasse', '1000', 84.3], ['Büromaterial', '6500', 78], ['Vorsteuer übriger Aufwand', '1171', 6.3]], 0.05),
  ], [2, 3]);
  p('### 3.2 Steuer auf Rechnungen', '');
  const taxIn = (gross: number) => Math.abs(amountOn(entry(scratch, '2024-05-22', 'x', [['1100', gross, 0], ['3200', 0, gross, 'out-standard']]), '2200'));
  const official = (group: string, rows: [string, string, number, number, number?][]) =>
    table(['Quelle', 'Beispiel', 'amtlich', 'berechnet', ''], rows.map(([src, w, e, a, t]) => [src, w, chf(e), chf(a), verdict(group, e, a, t)]), [2, 3]);
  official('Offizielle Beispiele: Rechnungen', [
    ['Info 16, 2.2', 'Kopierer, 5’945.50 inkl. 8.1 %', 445.5, taxIn(5945.5)], ['Info 16, 2.4.1', 'Wohnwand mit Rabatt und Transport, 3’134.90 inkl. 8.1 %', 234.9, taxIn(3134.9)],
    ['Info 16, 2.4.4', 'Neue Geräte, 8’648 inkl. 8.1 %', 648, taxIn(8648)], ['Info 16, 2.4.4', 'Eingetauschte Geräte, 2’162 inkl. 8.1 %', 162, taxIn(2162)],
    ['Info 16, 2.4.5', 'Rechnung in USD, 98’345 inkl. 8.1 %', 7369.05, taxIn(98345)],
    ['Info 16, 1.2.2', 'Erlöse 525’000 inkl. 8.1 % (amtlich auf Franken gerundet)', 39339, taxIn(525000), 0.6], ['Info 16, 1.2.2', 'Debitoren 10’000 inkl. 8.1 % (amtlich auf Franken gerundet)', 749, taxIn(10000), 0.6],
  ]);
  p('### 3.3 Vier Quartale und ihr Jahrestotal', '');
  para(`Beispiel zur Umsatzabstimmung in der [MWST-Info 16](${INFO16}), Ziffer 3.2: die in vier Quartalen deklarierten Umsätze und die Steuer des Jahres.`);
  const quarters = [498000, 657000, 702000, 501000];
  const quarterForms = vatPeriods(2024, 'quarter').map((q, i) => effectiveForm(ACCOUNTS, [{ entryId: `q${i}`, bookedOn: q.to, opening: false, accountId: '3200', debit: 0, credit: quarters[i], vat: { code: 'out-standard', rate: 8.1, amount: vatTax(quarters[i], 8.1) } }], q.from, q.to));
  official('Offizielle Beispiele: Jahrestotal', [
    ['Info 16, 3.2', 'Deklarierter Umsatz ohne MWST, Summe der Ziffern 200', 2358000, quarterForms.reduce((s, f) => s + f.total, 0)],
    ['Info 16, 3.2', 'Deklarierte Umsatzsteuer, Summe der Ziffern 399', 190998, cents(quarterForms.reduce((s, f) => s + f.tax, 0))],
  ]);
  p('### 3.4 Saldosteuersätze', '');
  para(`[MWST-Info 12, Saldosteuersätze](${INFO12}), Ziffern 1.3.2, 1.3.3 und 8, und [MWST-Info 16](${INFO16}), Ziffern 1.2.2 und 1.9.2.`,
    'Die Steuer ist der Umsatz inklusive MWST mal der bewilligte Satz.', 'Die ESTV rundet in zwei Beispielen auf 5 Rappen, das Modul rechnet auf den Rappen genau; verglichen wird dort auf 5 Rappen.');
  const flat = (turnover: number, r1: number) => vatForm({ rate1: turnover, rate2: 0, exempt: 0, subsidy: 0, donation: 0, unmarked: 0 }, { rate1: r1, rate2: null }).tax;
  const edelweiss = vatForm({ rate1: 1900000, rate2: 1350000, exempt: 0, subsidy: 0, donation: 0, unmarked: 0 }, { rate1: 2.1, rate2: 5.3 });
  official('Offizielle Beispiele: Saldosteuersätze', [
    ['Info 12, 1.3.3', 'Hotel, Beherbergung: 1’900’000 zu 2.1 %', 39900, edelweiss.rate1.tax], ['Info 12, 1.3.3', 'Hotel, Restaurant: 1’350’000 zu 5.3 %', 71550, edelweiss.rate2!.tax], ['Info 12, 1.3.3', 'Hotel, Steuer total', 111450, edelweiss.tax],
    ['Info 12, 8', 'Privatanteil Fahrzeug: 3’240 zu 3.7 %', 119.9, flat(3240, 3.7), 0.05], ['Info 12, 8', 'Privatanteil Fahrzeug: 3’240 zu 4.5 %', 145.8, flat(3240, 4.5)],
    ['Info 16, 1.2.2', 'Sanitärgeschäft: 525’000 zu 3.0 %', 15750, flat(525000, 3)], ['Info 16, 1.9.2', 'Buchhaltungsbüro: 2’702.50 zu 6.2 %', 167.55, flat(2702.5, 6.2), 0.05],
  ]);

  p('### 3.5 Bezugsteuer', '');
  para(`[MWST-Info 12](${INFO12}), Ziffer 5: Eine Werbeagentur kauft bei einer deutschen Firma Layoutvorlagen für 15’000 Franken und deklariert Betrag und Steuer in Ziffer 383.`,
    'Das Beispiel steht bei den Saldosteuersätzen; die Steuer rechnet sich bei der effektiven Methode gleich, dort ist sie in der Regel abziehbar.');
  const layout = effectiveForm(ACCOUNTS, dated([entry([], '2026-05-15', 'Layoutvorlagen', [['4400', 15000, 0, 'rc-standard'], ['2000', 0, 15000]])]), '2026-04-01', '2026-06-30');
  official('Offizielle Beispiele: Bezugsteuer', [
    ['Info 12, 5', 'Leistungen in Ziffer 383', 15000, layout.acquisitions[0]?.turnover ?? 0], ['Info 12, 5', 'Steuer in Ziffer 383, 8.1 %', 1215, figure(layout, '383')],
  ]);

  // ---- Figures
  p('## 4. Welcher Geschäftsfall in welche Ziffer kommt', '');
  para(`Links die Ziffer nach der [MWST-Info 15, Abrechnung und Steuerentrichtung](${INFO15}), Ziffern 1.3 bis 1.5, rechts die Ziffer, in der das Modul den Fall ausweist.`);
  const cases: [string, string, string, string][] = [
    ['Verkauf im Inland, Normalsatz', '303', figureOf(oneLine('3200', 'credit', 'out-standard')), 'Code'], ['Verkauf im Inland, reduzierter Satz', '313', figureOf(oneLine('3200', 'credit', 'out-reduced')), 'Code'],
    ['Beherbergung', '343', figureOf(oneLine('3400', 'credit', 'out-accommodation')), 'Code'],
    ['Verkauf 2023, Normalsatz', '302', figureOf(oneLine('3200', 'credit', 'out-standard', '2023-11-10')), 'Code'], ['Verkauf 2023, reduzierter Satz', '312', figureOf(oneLine('3200', 'credit', 'out-reduced', '2023-11-10')), 'Code'], ['Beherbergung 2023', '342', figureOf(oneLine('3400', 'credit', 'out-accommodation', '2023-11-10')), 'Code'],
    ['Lieferung ins Ausland (Export)', '220', figureOf(oneLine('3200', 'credit', 'out-export')), 'Code'], ['Von der Steuer ausgenommene Leistung im Inland (Kurs, Heilbehandlung)', '230', figureOf(oneLine('3400', 'credit', 'out-exempt')), 'Code'],
    ['Vorsteuer auf Material und Handelswaren', '400', figureOf(oneLine('4200', 'debit', 'in-standard')), 'Code'], ['Vorsteuer auf Investitionen', '405', figureOf(oneLine('1500', 'debit', 'inv-standard')), 'Code'],
    ['Subvention', '900', figureOf(oneLine('8100', 'credit', null), { 8100: 'subsidy' }), 'Konto'], ['Schadenersatz, Spende, Dividende', '910', figureOf(oneLine('8100', 'credit', null), { 8100: 'donation' }), 'Konto'],
    ['Rechnung aus der Fakturierung, Normalsatz', '303', figureOf(takenOver('1100', '3400', 1081, { side: 'output', kind: 'standard', rate: 8.1, amount: 81 })), 'automatisch'],
    ['Rechnung aus der Fakturierung, ohne MWST im Inland', '230', invoiced('CH'), 'automatisch'],
    ['Spesen, Aufwand der Klasse 4', '400', figureOf(takenOver('4400', '2000', 108.1, { side: 'input', kind: 'standard', rate: 8.1, amount: 8.1 })), 'automatisch'],
    ['Spesen, übriger Aufwand', '405', figureOf(takenOver('6500', '2000', 108.1, { side: 'input', kind: 'standard', rate: 8.1, amount: 8.1 })), 'automatisch'],
    ['Rechnung aus der Fakturierung an eine Kundin in den USA, Dienstleistung', '221', invoiced('US'), 'automatisch'],
    ['Rechnung aus der Fakturierung an eine Firma in Deutschland, Dienstleistung', '221', invoiced('DE', 'DE123456789'), 'automatisch'],
    ['Rechnung aus der Fakturierung, ohne MWST nach Liechtenstein (gleiches Steuergebiet)', '230', invoiced('LI'), 'automatisch'],
    ['Leistung im Ausland, von Hand gebucht', '221', figureOf(oneLine('3400', 'credit', 'out-abroad')), 'Code'],
    ['Bezugsteuer, abziehbar als Material und Dienstleistung', '383, 400', figureOf(oneLine('4400', 'debit', 'rc-standard')), 'Code'],
    ['Bezugsteuer, abziehbar als übriger Betriebsaufwand', '383, 405', figureOf(oneLine('6500', 'debit', 'rcinv-standard')), 'Code'],
    ['Bezugsteuer, nicht abziehbar', '383', figureOf(oneLine('6500', 'debit', 'rcnone-standard')), 'Code'],
    ['Bezugsteuer 2023', '382, 405', figureOf(oneLine('6500', 'debit', 'rcinv-standard', '2023-11-10')), 'Code'],
  ];
  table(['Geschäftsfall', 'amtlich', 'im Modul', 'bestimmt durch', ''], cases.map(([w, e, a, by]) => [w, e, a, by, note('Ziffern der Abrechnung', e === a)]), [1, 2]);
  para('**Leistungen an Kundschaft im Ausland:** Eine Rechnung ohne MWST an eine Adresse im Ausland kommt aus der Fakturierung in Ziffer 221.',
    'Die Fakturierung unterscheidet nicht zwischen Dienstleistung und Ware: Für einen Export (Ziffer 220) braucht es eine Korrekturbuchung mit dem Code «Exporte».',
    'Beide Ziffern werden gleich abgezogen und lassen den Vorsteuerabzug in der Regel zu.');
  para('**Bezugsteuer:** Eingegeben wird der Rechnungsbetrag ohne Steuer; das Modul rechnet die Steuer dazu, schuldet sie in Ziffer 383 und zieht sie in derselben Abrechnung in Ziffer 400 oder 405 ab.',
    'Ist sie nicht abziehbar, wird sie Teil des Aufwands.', 'Ob eine Rechnung aus dem Ausland der Bezugsteuer unterliegt, entscheidet die Firma mit dem Code; das Modul fragt nicht danach.');
  p('Die vorgeschlagenen Codes, wenn die effektive Methode eingeschaltet wird:', '');
  const proposed = (n: string) => proposedVatCode(ACCOUNTS.find((a) => a.id === n)!, KMU_CHART, 'CH');
  const codeName: Record<string, string> = { 'out-standard': 'Umsatz zum Normalsatz', 'in-standard': 'Vorsteuer Material, Normalsatz' };
  table(['Konto', 'Vorschlag'], ['3000', '3200', '3400', '4000', '4200', '4400', '6000', '6500', '6950'].map((n) => [nameOf.get(n)!, codeName[proposed(n) ?? ''] ?? 'kein Code']));
  para('Alle anderen Codes setzt die Firma selbst: je Konto, je Lieferant oder auf der einzelnen Buchung.', 'Erträge ohne Code nennt die Abrechnung am Schluss, damit nichts still fehlt.');

  // ---- The sample year
  p('## 5. Ein ganzes Geschäftsjahr mit allen Belegen', '');
  para(`Eine erfundene Firma, die ${ORG}, ${YEAR}: Schweizer Kontenrahmen KMU, effektive Methode, vereinbarte Entgelte, vier Quartale.`, `${BOOKS.length} Buchungen, jede brutto eingegeben und vom Modul aufgeteilt.`, 'Das Journal enthält sie alle; die Zahlen in den Tabellen «Rechnung von Hand» lassen sich daraus nachrechnen.');
  const ctx = { year: YEAR, language: 'de' as const, closedOn: null };
  const lines = dated(BOOKS);
  p(`Als PDF: ${await pdf(journalTable(ctx, BOOKS, ACCOUNTS))}.`, '');
  const xmlRows: string[][] = [];
  for (const [i, q] of FORMS.entries()) {
    const h = HAND[i];
    p(`### 5.${i + 1} ${h.title}`, '');
    const label = (z: string) => { const x = EFFECTIVE_TEXTS.de; const k = { 303: 'standard', 313: 'reduced', 343: 'accommodation' }[z] as 'standard' | undefined; return z === '383' ? `${x.r383}, Steuer` : k ? `${x.kind[k]}, Steuer` : (x as unknown as Record<string, string>)[`r${z}`]; };
    table(['Ziffer', '', 'Rechnung von Hand', 'erwartet', 'berechnet', ''], h.rows.map(([z, why, e]) => [z, label(z), why, chf(e), chf(figure(q.form, z)), verdict('Musterjahr: MWST-Abrechnungen', e, figure(q.form, z))]), [3, 4]);
    // Nothing on a figure the hand-worked return does not name.
    const named = new Set(h.rows.map((r) => r[0]));
    const others = ['220', '221', '230', '302', '303', '312', '313', '342', '343', '382', '383', '500', '510', '900', '910'].filter((z) => !named.has(z) && figure(q.form, z) !== 0);
    if (others.length || q.form.unmarked) throw new Error(`quarter ${i + 1}: not worked by hand: ${others.join(', ')} ${q.form.unmarked}`);
    const xml = effectiveXml({ uid: 'CHE123456788', name: ORG, period: q, form: q.form, generatedAt: `${YEAR + (i === 3 ? 1 : 0)}-${['04', '07', '10', '01'][i]}-15T08:00:00Z`, application: { manufacturer: 'Apensum', product: 'Apensum accounting', version: '0.1.0' } });
    const file = `eCH-0217-${q.from}-${q.to}.xml`;
    writeFileSync(join(SAMPLES, file), xml);
    const problems = await schemaProblems(xml);
    if (problems.length) console.log(file, problems);
    xmlRows.push([`[${file}](beispiele/${file})`, problems.length ? problems[0] : 'gültig', note('XML gegen das Schema eCH-0217', !problems.length)]);
    p(`Als Datei: ${await pdf(effectiveTable('de', VAT_TEXTS.de, q, VAT_NUMBER, q.form, q.to))}, ${await pdf(inputTaxTable('de', q, BOOKS, ACCOUNTS))}, [XML](beispiele/${file}).`, '');
  }
  para('Im vierten Quartal rundet jeder der drei Barverkäufe seine Steuer auf den Rappen (3 × 1.49 = 4.47), das Formular rechnet auf der Summe (55.38 × 8.1 % = 4.49).', 'Den Unterschied von 0.02 bucht das Modul mit der Abrechnung auf das Konto 3809, damit das Konto 2200 genau die Schuld zeigt.');
  p('### 5.5 Dateien für das Portal der ESTV', '');
  para(`Jede Abrechnung gibt es als XML nach dem Standard eCH-0217, Version 2.0.0; geprüft gegen das [Schema des Vereins eCH](${ECH}).`);
  table(['Datei', 'Ergebnis', ''], xmlRows);
  para('Eine gültige Datei ist noch keine angenommene Abrechnung: In das Portal hochgeladen wurde bisher keine dieser Dateien.');

  p('### 5.6 Bilanz und Erfolgsrechnung', '');
  const bs = balanceSheet(ctx, ACCOUNTS, GROUPS, lines), is = incomeStatement(ctx, ACCOUNTS, GROUPS, lines, new Map());
  p(`Als PDF: ${await pdf(bs)}, ${await pdf(is)}, ${await pdf(trialBalance(ctx, ACCOUNTS, lines))}.`, '');
  p(`**${bs.title}**`, ''); report(bs);
  // Budget and the year before are empty in the first year.
  p(`**${is.title}**`, ''); report({ ...is, columns: is.columns.slice(0, 2), rows: is.rows.map((r) => ({ ...r, cells: r.cells.slice(0, 2) })) });
  const y = yearBalances(YEAR, ACCOUNTS, lines);
  const end = (n: string) => y.rows.get(n)!.end;
  const sums = (type: string) => cents(ACCOUNTS.filter((a) => a.type === type).reduce((s, a) => s + end(a.id), 0));
  const rowsOf = (g: string, rows: [string, string, number, number][]) => checks(g, rows.map(([what, why, expected, actual]): Check => ({ what, why, expected, actual })));
  p('Von Hand nachgerechnet:', '');
  rowsOf('Musterjahr: Bilanz und Erfolgsrechnung', [
    ['Bank 1020', '50’000 Eröffnung, alle Zahlungen des Jahres', 21015.3, end('1020')], ['Kasse 1000', '3 × 19.95', 59.85, end('1000')], ['Forderungen 1100', 'Rechnung 1006', 64860, end('1100')],
    ['Vorräte 1200', '20’000 + 2’000', 22000, end('1200')], ['Maschinen 1500', '30’000 + 50’000 − 10’000', 70000, end('1500')], ['Informatik 1520', '3’000 − 1’000', 2000, end('1520')],
    ['Verbindlichkeiten 2000', 'Lieferant D', 8648, -end('2000')], ['Geschuldete MWST 2200', 'Ziffer 500 des 4. Quartals', 4119.29, -end('2200')], ['Vorsteuer 1170 und 1171', 'mit den Abrechnungen verrechnet', 0, cents(end('1170') + end('1171'))],
    ['Handelswarenaufwand 4200', '10’000 + 6’000 + 2’500 + 8’000 − 2’000', 24500, end('4200')], ['Total Ertrag', '25’000 + 37’000 + 22’500 + 60’067.88 + 500 − 0.02', 145067.86, -sums('income')],
    ['Total Aufwand', '24’500 + 65’200 + 12’000 + 1’200 + 1’200 + 1’500 + 2’000 + 11’000 + 800', 119400, sums('expense')], ['Gewinn', '145’067.86 − 119’400.00', 25667.86, y.result],
    ['Bilanzsumme', '59.85 + 21’015.30 + 64’860 + 22’000 + 70’000 + 2’000', 179935.15, sums('asset')],
  ]);

  p('Gliederung nach Artikel 959a des Obligationenrechts:', '');
  const group = (start: string) => Number(bs.rows.find((x) => String(x.cells[0]).startsWith(start))?.cells[1] ?? 0);
  rowsOf('Musterjahr: Gliederung der Bilanz', [
    ['Umlaufvermögen', '59.85 + 21’015.30 + 64’860 + 22’000', 107935.15, group('10 ')], ['Anlagevermögen', '70’000 + 2’000', 72000, group('14 ')],
    ['Kurzfristiges Fremdkapital', '8’648 + 4’119.29 + 1’500', 14267.29, group('20 ')], ['Langfristiges Fremdkapital', 'Bankdarlehen', 80000, group('24 ')], ['Eigenkapital', '60’000 + 25’667.86', 85667.86, group('28 ')],
  ]);
  para('Ein Konto gehört zur Gruppe, mit deren Nummer seine Nummer beginnt; die Hauptgruppen der Bilanz reichen weiter: 10 bis 13 ist Umlaufvermögen, 14 bis 19 Anlagevermögen, 20 bis 23 kurzfristiges und 24 bis 27 langfristiges Fremdkapital, 28 und 29 Eigenkapital.',
    'Teilt eine Firma diese Bereiche mit eigenen zweistelligen Gruppen feiner auf, gelten ihre Gruppen.');

  p('### 5.7 Abstimmungen', '');
  const next = yearBalances(YEAR + 1, ACCOUNTS, lines);
  const forms = FORMS.map((f) => f.form);
  const total = (k: 'total' | 'tax' | 'inputTotal' | 'payable') => cents(forms.reduce((s, f) => s + f[k], 0));
  const debits = cents(lines.reduce((s, l) => s + l.debit, 0)), credits = cents(lines.reduce((s, l) => s + l.credit, 0));
  const incomeBooked = cents(lines.filter((l) => ACCOUNTS.find((a) => a.id === l.accountId)?.type === 'income' && l.accountId !== '3809').reduce((s, l) => s + l.credit - l.debit, 0));
  const reconcile = (rows: [string, number, number][]) => table(['Abstimmung', 'eine Seite', 'andere Seite', ''], rows.map(([w, a, b]) => [w, chf(a), chf(b), verdict('Musterjahr: Abstimmungen', a, b)]), [1, 2]);
  reconcile([
    ['Summe aller Soll-Buchungen = Summe aller Haben-Buchungen', debits, credits],
    ['Total Aktiven = Total Passiven mit Gewinn', sums('asset'), cents(-sums('liability') - sums('equity') + y.result)],
    ['Gewinn der Erfolgsrechnung = Gewinn der Bilanz', y.result, cents(-sums('income') - sums('expense'))],
    ['Erträge der Buchhaltung = Ziffern 200 und 910 des Jahres', incomeBooked, cents(total('total') + forms.reduce((s, f) => s + f.donation, 0))],
    ['Ziffern 500 und 510 des Jahres = Zahlungen an die ESTV und Schuld am Jahresende', total('payable'), cents(697 + 1863 - 2953 - end('2200'))],
    ['Steuer (399) weniger Vorsteuer (479) = 500 und 510 des Jahres', cents(total('tax') - total('inputTotal')), total('payable')],
    ['Eigenkapital am 1. Januar des Folgejahres = Eröffnung und Gewinn', -next.rows.get('2800')!.start, cents(60000 + y.result)],
    ['Erfolgskonten am 1. Januar des Folgejahres', 0, cents(ACCOUNTS.filter((a) => a.type === 'income' || a.type === 'expense').reduce((s, a) => s + Math.abs(next.rows.get(a.id)!.start), 0))],
  ]);
  const rec = reconciliationTable('de', YEAR, `${YEAR}-01-01`, `${YEAR}-12-31`, ACCOUNTS, lines, RETURNS, forms);
  const debt = ACCOUNTS.find((a) => a.id === '2200')!;
  para('Die Umsatzabstimmung verlangt Artikel 128 der Mehrwertsteuerverordnung für jedes Geschäftsjahr; das Modul erstellt sie aus denselben Buchungen.');
  p(`Als PDF: ${await pdf(rec)}, ${await pdf(sheetTable(ctx, debt, y.rows.get('2200')!, BOOKS, ACCOUNTS), `Kontoblatt-2200-${YEAR}`)}.`, '');
  report(rec);

  // ---- Flat rates
  p('## 6. Variante: Saldosteuersätze', '');
  para('Eine zweite erfundene Firma mit zwei bewilligten Sätzen, 2.1 % für den Handel und 5.3 % für Reparaturen, erstes Halbjahr.', 'Bei dieser Methode wird brutto gebucht, die Vorsteuer ist im Satz abgegolten.');
  const SMALL: LedgerEntry[] = [];
  const small = (d: string, what: string, account: string, amount: number) => SMALL.push({
    id: `s${SMALL.length + 1}`, number: SMALL.length + 1, bookedOn: `${YEAR}-${d}`, text: what, documentId: null, cause: null, openingFor: null, party: { table: null, id: null, name: null, address: null }, importRef: null,
    lines: splitVat([{ accountId: '1020', debit: amount, credit: 0 }, { accountId: account, debit: 0, credit: amount }], `${YEAR}-${d}`, null),
  });
  small('02-28', 'Verkäufe Januar und Februar', '3200', 30000); small('05-31', 'Verkäufe März bis Mai', '3200', 24050); small('06-30', 'Reparaturen', '3400', 21620); small('06-30', 'Kurse, ausgenommen', '3000', 1000);
  const flatAccounts = ACCOUNTS.map((a) => ({ ...a, vat: ({ 3200: 'rate1', 3400: 'rate2', 3000: 'exempt' } as Record<string, VatClass>)[a.id] ?? null }));
  const half = vatPeriods(YEAR, 'half')[0];
  const settings = { rate1: 2.1, rate2: 5.3 };
  const ff = flatForm(flatAccounts, dated(SMALL), half.from, half.to, settings);
  table(['Ziffer', '', 'Rechnung von Hand', 'erwartet', 'berechnet', ''], ([
    ['200', 'Total der Entgelte', '54’050 + 21’620 + 1’000', 76670, ff.total], ['230', 'Ausgenommene Leistungen', 'Kurse', 1000, ff.exempt], ['299', 'Steuerbarer Gesamtumsatz', '76’670 − 1’000', 75670, ff.taxable],
    ['', 'Steuer zum 1. Satz', '54’050 × 2.1 %', 1135.05, ff.rate1.tax], ['', 'Steuer zum 2. Satz', '21’620 × 5.3 %', 1145.86, ff.rate2!.tax], ['399, 500', 'Zu bezahlen', '1’135.05 + 1’145.86', 2280.91, ff.tax],
  ] as [string, string, string, number, number][]).map(([z, l, why, e, a]) => [z, l, why, chf(e), chf(a), verdict('Saldosteuersätze: Musterfirma', e, a)]), [3, 4]);
  // The return booked as `POST vat/returns` does at flat rates: 3809 against 2200, on the period's last day.
  SMALL.push({ ...SMALL[0], id: 'sr', number: SMALL.length + 1, bookedOn: half.to, text: vatEntryText('de', half.from, half.to), lines: [{ accountId: '3809', debit: ff.tax, credit: 0 }, { accountId: '2200', debit: 0, credit: ff.tax }] });
  const after = flatForm(flatAccounts, dated(SMALL), half.from, half.to, settings, new Set(['sr']));
  p(`Als PDF: ${await pdf(vatTable('de', half, VAT_NUMBER, ff, null), `MWST-Saldosteuersatz-${half.from}-${half.to}`)}.`, '');
  p('Nach den Angaben der ESTV geprüft:', '');
  const flatRows = vatTable('de', half, VAT_NUMBER, ff, null).rows;
  const figureAt = (turnover: number) => String(flatRows.find((r) => r.cells[2] === turnover && r.cells[3] !== null)?.cells[0] ?? 'keine');
  const at1 = figureAt(ff.rate1.turnover), at2 = figureAt(ff.rate2!.turnover);
  table(['', 'erwartet', 'im Modul', ''], [
    ['Ziffer des 1. Satzes', '323', at1, note('Saldosteuersätze: Darstellung', at1 === '323')], ['Ziffer des 2. Satzes', '323', at2, note('Saldosteuersätze: Darstellung', at2 === '323')],
    ['Erträge ohne Zuordnung, nachdem die Abrechnung gebucht ist', chf(0), chf(after.unmarked), verdict('Saldosteuersätze: Darstellung', 0, after.unmarked)],
  ], [1, 2]);
  para(`Nach der [MWST-Info 12](${INFO12}), Ziffer 18.1.4, gehören die Umsätze aller Sätze in Ziffer 323, aufgeteilt in einem Beiblatt; die Abrechnung zeigt dafür je Satz eine Zeile.`);

  // ---- Protection
  p('## 7. Was die Buchhaltung schützt', '');
  p('- Eine Buchung, deren Soll und Haben nicht gleich sind, wird nicht gespeichert; das prüfen die Software und zusätzlich die Datenbank.',
    '- Ist eine Abrechnung gebucht, lassen sich Tag, Konten, Beträge und Steuercodes der Buchungen dieser Periode nicht mehr ändern, bis die Abrechnung zurückgenommen ist.',
    '- Ein abgeschlossenes Jahr nimmt keine Buchungen mehr an.',
    '- Jede Änderung wird mit Zeitpunkt und Person in der Geschichte festgehalten.', '');

  p('## 8. Automatische Tests', '');
  para(`Das Modul hat eigene Tests, die bei jeder Änderung laufen; für diese Fassung liefen ${tests.pass + tests.fail}, davon ${tests.pass} erfolgreich und ${tests.fail} fehlgeschlagen.`,
    'Sie decken auch Deutschland und Österreich ab.', 'Die Namen sind englisch, wie der Code.');
  for (const f of tests.files) if (f.tests.length) p(`**${f.name}**`, '', ...f.tests.map((t) => `- ${t.replace(/\\'/g, "'")}`), '');

  p('## 9. Grenzen', '');
  p('**Was die Firma selbst erkennen und eintragen muss**', '',
    '- Export von Waren: Rechnungen aus der Fakturierung ins Ausland stehen in Ziffer 221; für Ziffer 220 braucht es eine Korrekturbuchung.',
    '- Ausgenommene Leistungen an Kundschaft im Ausland, etwa Kurse oder Heilbehandlungen: Auch sie kommen aus der Fakturierung in Ziffer 221; ob die Vorsteuer dafür abziehbar ist, prüft das Modul nicht.',
    '- Bezugsteuer: Das Modul rechnet sie, wenn der Code gewählt ist; es warnt nicht, wenn er bei einer Rechnung aus dem Ausland fehlt.', '',
    '**Von Hand im Portal zu ergänzen, weil das Modul den Fall nicht kennt**', '',
    '- Saldosteuersätze: Exporte (220), Leistungen im Ausland (221) und Bezugsteuer (383).',
    '- Option für ausgenommene Leistungen (205), Meldeverfahren (225), Diverses und Wert des Bodens (280).',
    '- Einlageentsteuerung (410), Vorsteuerkorrekturen bei gemischter Verwendung und Eigenverbrauch (415), Kürzung wegen Subventionen (420); bei Subventionen erinnert die Abrechnung daran.',
    '- Entgeltsminderungen (235): Gutschriften, Skonti und Verluste vermindern direkt Ziffer 200, was die ESTV zulässt.',
    '- Vereinnahmte Entgelte: Die effektive Methode rechnet nur nach vereinbarten Entgelten ab.',
    '- Jährliche Abrechnung mit Raten, möglich seit 2025: Das Modul kennt Quartal und Halbjahr.',
    '- Leistungen zu einem früheren Steuersatz, von Hand nach dem Satzwechsel gebucht.',
    '- Mehr als zwei Saldosteuersätze, möglich seit 2025; die Grenzen von 5.024 Millionen Franken Umsatz und 108’000 Franken Steuer prüft das Modul nicht.',
    '- Korrekturabrechnung und Jahresabstimmung als XML; Saldosteuersätze als XML.', '',
    '**In diesem Dokument nicht geprüft**', '',
    '- Lohnbuchungen: siehe das [Dokument zum Lohn](../payroll/README.md).',
    '- Bankabgleich, Zahlungsdatei und Lieferantenrechnungen: durch die automatischen Tests abgedeckt, hier nicht vorgerechnet.',
    '- Bewertung, Abschreibungssätze und steuerliche Abgrenzungen: Sie entscheidet die Firma mit ihrer Treuhand.',
    '- Das Speichern in der Datenbank: Das Musterjahr läuft durch dieselben Rechenregeln wie die Anwendung, aber ohne Datenbank und Bildschirm.', '');

  // ---- Head
  const { groups, all, ok } = summary();
  const body = out.splice(0);
  p('# Wie Apensum in der Schweiz Buch führt und die MWST abrechnet: Regeln, Beispiele, Belege', '');
  p('> Noch nicht von einer Fachperson geprüft.', '');
  para('Dieses Dokument zeigt, wie das Buchhaltungsmodul von Apensum Schweizer Bücher führt und die Mehrwertsteuer abrechnet, damit Treuhänderinnen, Revisoren und Kundinnen es nachprüfen können.',
    'Es wird aus der Software erzeugt: Jede Zahl in der Spalte «berechnet» kommt aus dem Modul, das auch die echten Abrechnungen rechnet; jede Zahl in der Spalte «erwartet» oder «amtlich» ist von Hand eingetragen.',
    'Es ersetzt nicht die Prüfung der eigenen Buchhaltung.');
  p('## 1. Ergebnis', '');
  para(ok === all ? `Alle ${ok} Vergleiche stimmen überein.` : `${ok} von ${all} Vergleichen stimmen überein, ${all - ok} weichen ab.`,
    ...(ok === all ? ['Was das Modul nicht kann oder was die Firma selbst entscheiden muss, steht in Kapitel 9.'] : ['Die Tabelle nennt die Gruppen, in denen sie liegen; die Zeilen sind in den Kapiteln gekennzeichnet.']));
  table(['Gruppe', 'Vergleiche', 'stimmen', 'weichen ab'], groups.map((g) => [g.name, g.all, g.ok, g.all - g.ok || '–']), [1, 2, 3]);
  table(['Stand', ''], [['Buchhaltungsmodul', `Version \`${version}\`${dirty ? ' mit noch nicht veröffentlichten Änderungen' : ''} vom ${git(MODULE, 'log', '-1', '--format=%cd', '--date=format:%d.%m.%Y')}`],
    ['Automatische Tests', `${tests.pass} erfolgreich, ${tests.fail} fehlgeschlagen`], ['Amtliche Grundlagen', `[MWST-Info 12](${INFO12}) (20.03.2026), [MWST-Info 15](${INFO15}) (27.05.2026), [MWST-Info 16](${INFO16}) (06.02.2025), Schema eCH-0217 V2.0.0`]]);
  p('Die MWST-Infos stammen von der ESTV; verlinkt sind die datierten Ausgaben, die swissvat.ch aufbewahrt.', '');
  p('**Inhalt:** 1 Ergebnis · 2 Steuersätze · 3 Offizielle Rechenbeispiele · 4 Ziffern · 5 Ein ganzes Geschäftsjahr mit allen Belegen · 6 Variante Saldosteuersätze · 7 Schutz · 8 Automatische Tests · 9 Grenzen', '');
  writeFileSync(join(OUT, 'README.md'), text([...out, ...body]));
  console.log(`${ok}/${all} agree; tests ${tests.pass}/${tests.pass + tests.fail}`);
  for (const g of groups) if (g.ok < g.all) console.log('  differs:', g.name, g.all - g.ok);
}
void main().catch((e) => { console.error(e); process.exit(1); });

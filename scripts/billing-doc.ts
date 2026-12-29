// Writes docs/billing/README.md and docs/billing/beispiele/*: what is on an invoice in Switzerland, Germany and Austria,
// how it is worked out, paid, reminded and booked, and that KoSIT's official validator accepts the e-invoices. Every
// "berechnet" comes from the module itself (.core/plugins/billing, e-invoices and payment parts from the core's
// packages/shared), every "erwartet" is written here by hand from the source named beside it. A case that differs is
// shown as differing, never left out.
//
//   npm run core:setup && (cd .core && npm install)
//   cd .core/apps/api && NODE_PATH=./node_modules npx tsx --conditions=source ../../../scripts/billing-doc.ts
//
// Needs Java, unzip and, the first time, the network: it fetches the validator, its rules and the test suite (KOSIT below,
// each checked against its SHA-256) into the temporary folder.
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { inflateSync } from 'node:zlib';
import { parseCamtXml } from '../.core/packages/shared/src/camt';
import { creditorReference, isQrIban, isValidIban, paymentReference, qrBillProblems, qrPayload, qrReference, type QrBillData } from '../.core/packages/shared/src/country/ch-qr-bill';
import { ciiXml, eInvoiceProblems, eInvoiceTotals, isValidLeitwegId, type EInvoiceProfile, type VatCategory } from '../.core/packages/shared/src/einvoice';
import { giroCodePayload, paymentSlip } from '../.core/packages/shared/src/sepa';
import { vatRateOn, type VatKind } from '../.core/packages/shared/src/vat';
import { invoicePdf, reminderPdf, type PdfInvoice } from '../.core/plugins/billing/api/invoice-pdf';
import { pdfTexts } from '../.core/plugins/billing/api/pdf-texts';
import {
  addDays, billingLines, bookingCsv, bookingLines, capWarning, chargesVat, depositAmount, depositDeductionLines, eInvoiceOf, invoiceTotals, isOverdue, lacksCustomerVatId, lacksTaxId, lineAmount, nextReminderLevel,
  openBalance, paymentBookingLines, settingsFor, startingVatRate, vatCategoryOf, type BillingLine, type BillingSettings, type InvoiceLine, type Pricing,
} from '../.core/plugins/billing/shared/billing';
import { matchCamtEntries, type CamtInvoiceCandidate } from '../.core/plugins/billing/shared/camt';
import { ROOT, chf, createDoc, eur, git, runTests } from './doc-lib';

const MODULE = join(ROOT, '.core/plugins/billing');
const OUT = join(ROOT, 'docs/billing');
const SAMPLES = join(OUT, 'beispiele');
mkdirSync(SAMPLES, { recursive: true });

const link = (text: string, url: string) => `[${text}](${url})`;
const gii = (law: string, n: string, text: string) => link(text, `https://www.gesetze-im-internet.de/${law}/__${n}.html`);
const ris = (n: string, text: string) => link(text, `https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10004873&Paragraf=${n}`);
const MWSTG = (n: string) => link(`Art. ${n} MWSTG`, `https://www.fedlex.admin.ch/eli/cc/2009/615/de#art_${n}`);
const USTG14 = gii('ustg_1980', '14', '§ 14 Abs. 4 UStG'), USTG14A = gii('ustg_1980', '14a', '§ 14a UStG'), USTG12 = gii('ustg_1980', '12', '§ 12 UStG'), USTG27 = gii('ustg_1980', '27', '§ 27 Abs. 38 UStG');
const USTDV34A = gii('ustdv_1980', '34a', '§ 34a UStDV');
const AT11 = ris('11', '§ 11 UStG 1994'), AT10 = ris('10', '§ 10 UStG 1994'), AT6 = ris('6', '§ 6 Abs. 1 Z 27 UStG 1994');
const QR = link('QR-Rechnung, Implementation Guidelines 2.3', 'https://www.six-group.com/dam/download/banking-services/standardization/qr-bill/ig-qr-bill-v2.3-de.pdf');
const KOSIT_LINK = link('KoSIT', 'https://github.com/itplr-kosit');

const { out, p, para, table, note, checks, summary, text } = createDoc(chf);
/** Amounts in euro: the same table with Germany's and Austria's numbers. */
const checksEur = (group: string, rows: Parameters<typeof checks>[1]) =>
  table(['Fall', 'Rechnung von Hand', 'erwartet', 'berechnet', ''], rows.map((r) => [r.what, r.why, eur(r.expected), eur(r.actual), note(group, Math.abs(r.expected - r.actual) <= 0.004)]), [2, 3]);
const shown = (v: unknown) => (v === true ? 'ja' : v === false ? 'nein' : String(v).replace(/\n/g, ' ⏎ ').replace(/\|/g, '\\|'));
type Same = [what: string, why: string, expected: string | number | boolean, actual: string | number | boolean];
const same = (group: string, rows: Same[]) => table(['Fall', 'Grundlage', 'erwartet', 'berechnet', ''], rows.map(([a, b, e, x]) => [a, b, shown(e), shown(x), note(group, e === x)]));
const save = (name: string, data: Buffer | string) => writeFileSync(join(SAMPLES, name), data);
const file = (name: string, label = name) => `[${label}](beispiele/${name})`;

// ---- The official validator
const KOSIT = {
  dir: join(tmpdir(), 'apensum-kosit'),
  files: [
    ['validator.jar', 'validator/releases/download/v1.6.3/validator-1.6.3-standalone.jar', '799e64befca97d4080e03608c80b85dd5a5ecc5f4ae4f35d1116ec2855b9a7c9'],
    ['rules.zip', 'validator-configuration-xrechnung/releases/download/v2026-08-31/xrechnung-3.0.2-validator-configuration-2026-08-31.zip', '2530cd107c414511c5d0462ec10f886910395abfca820db82e83d70bf01221a8'],
    ['suite.zip', 'xrechnung-testsuite/releases/download/v2026-08-31/xrechnung-3.0.2-testsuite-2026-08-31.zip', '1e81ef7563e0fa04c0e0b0631318a7e0843a3c0beb57d83ef95ac0c4a095e3d7'],
  ] as const,
};
async function fetchKosit() {
  mkdirSync(KOSIT.dir, { recursive: true });
  await Promise.all(KOSIT.files.map(async ([name, path, sha]) => {
    const target = join(KOSIT.dir, name);
    const good = () => existsSync(target) && createHash('sha256').update(readFileSync(target)).digest('hex') === sha;
    if (!good()) writeFileSync(target, Buffer.from(await (await fetch(`https://github.com/itplr-kosit/${path}`)).arrayBuffer()));
    if (!good()) throw new Error(`${name}: not the file expected (SHA-256)`);
    if (name.endsWith('.zip')) execFileSync('unzip', ['-qo', target, '-d', join(KOSIT.dir, name.slice(0, -4))]);
  }));
}
/** The validator's verdict per file: accepted, and the rules it names. */
function validate(files: Record<string, string>): Record<string, { ok: boolean; rules: string }> {
  const dir = join(KOSIT.dir, 'run');
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(join(dir, 'reports'), { recursive: true });
  for (const [name, xml] of Object.entries(files)) writeFileSync(join(dir, `${name}.xml`), xml);
  const rules = join(KOSIT.dir, 'rules');
  const run = spawnSync('java', ['-jar', join(KOSIT.dir, 'validator.jar'), '-s', join(rules, 'scenarios.xml'), '-r', rules, '-o', join(dir, 'reports'), ...Object.keys(files).map((n) => join(dir, `${n}.xml`))], { maxBuffer: 1 << 28 });
  return Object.fromEntries(Object.keys(files).map((n) => {
    const report = join(dir, 'reports', `${n}-report.xml`);
    if (!existsSync(report)) throw new Error(`the validator gave no report for ${n}: ${run.stderr}`);
    const xml = readFileSync(report, 'utf8');
    const codes = [...new Set([...xml.matchAll(/<rep:message[^>]*?code="([^"]*)"/g)].map((m) => m[1]))].sort();
    return [n, { ok: xml.includes('<rep:accept'), rules: codes.join(', ') }];
  }));
}

/** The words drawn on a PDF, one text per line. */
function wordsOf(pdf: Buffer): string {
  return [...pdf.toString('latin1').matchAll(/stream\r?\n([\s\S]*?)\r?\nendstream/g)].map((m) => {
    try {
      const s = inflateSync(Buffer.from(m[1], 'latin1')).toString('latin1');
      return [...s.matchAll(/\[([^\]]*)\] TJ/g)].map((o) => [...o[1].matchAll(/<([0-9a-f]*)>/g)].map((h) => Buffer.from(h[1], 'hex').toString('latin1')).join('')).join('\n');
    } catch { return ''; }
  }).join('\n').replace(/\x96/g, '–').replace(/\x92/g, '’');
}

// ---- The three companies
const CH: BillingSettings = {
  ...settingsFor('CH', '2027-01-01'), name: 'Muster Beratung AG', street: 'Dorfstrasse', houseNumber: '1', zip: '8000', city: 'Zürich', iban: 'CH4431999123000889012',
  vatNumber: 'CHE-123.456.789 MWST', footer: 'Vielen Dank für Ihren Auftrag.', financeEmail: 'rechnung@example.org', contactName: 'Ada Muster', contactPhone: '+41 44 123 45 67',
};
const DE: BillingSettings = {
  ...settingsFor('DE', '2027-01-01'), name: 'Muster Beratung GmbH', street: 'Hauptstraße', houseNumber: '1', zip: '80331', city: 'München', iban: 'DE89370400440532013000',
  vatNumber: 'DE123456789', footer: 'Vielen Dank für Ihren Auftrag.', financeEmail: 'rechnung@example.org', contactName: 'Anna Muster', contactPhone: '+49 89 1234567',
};
const AT: BillingSettings = {
  ...settingsFor('AT', '2027-01-01'), name: 'Donau Beratung GmbH', street: 'Ringstraße', houseNumber: '1', zip: '1010', city: 'Wien', iban: 'AT611904300234573201',
  vatNumber: 'ATU12345678', footer: 'Vielen Dank für Ihren Auftrag.', financeEmail: 'rechnung@example.org', contactName: 'Eva Muster', contactPhone: '+43 1 1234567',
};
const SMALL_DE: BillingSettings = { ...DE, smallBusiness: true, vatNumber: '', taxNumber: '143/123/45678' };
const SMALL_AT: BillingSettings = { ...AT, smallBusiness: true, vatNumber: '', taxNumber: '12 345/6789' };

type Customer = PdfInvoice['customer'] & { email: string; leitweg?: string };
const customer = (name: string, street: string, houseNumber: string, zip: string, city: string, country: string, over: Partial<Customer> = {}): Customer =>
  ({ name, street, houseNumber, zip, city, country, contact: null, language: 'de', email: 'eingang@example.org', ...over });
const SCHULE = customer('Schule Musterdorf', 'Schulweg', '4', '8001', 'Zürich', 'CH');
const STADT = customer('Stadtwerke Musterstadt', 'Am Wasserwerk', '3', '80335', 'München', 'DE', { leitweg: '991-01234-38' });
const HUBER = customer('Brauerei Huber', 'Hopfenweg', '12', '85354', 'Freising', 'DE');
const GRAZ = customer('Handel Graz GmbH', 'Hauptplatz', '1', '8010', 'Graz', 'AT', { vatNumber: 'ATU87654321' });

interface Inv { number: number; kind?: 'invoice' | 'deposit'; from: string | null; to: string | null; date: string; title: string | null; s: BillingSettings; c: Customer; lines: InvoiceLine[]; extra?: Partial<PdfInvoice> }
const dueOf = (i: Inv) => addDays(i.date, i.s.paymentDays);
const refOf = (i: Inv) => paymentReference(i.s.iban, i.number);
const amounts = (lines: readonly InvoiceLine[]) => lines.map((l) => ({ description: l.description, quantity: l.quantity, unit: l.unit, unitPrice: l.unitPrice, vatRate: l.vatRate, amount: lineAmount(l) }));
const totalsOf = (i: Inv) => invoiceTotals(i.lines, chargesVat(i.s));
const pdfOf = (i: Inv, xml?: string) => invoicePdf({
  number: i.number, status: 'issued', kind: i.kind ?? 'invoice', title: i.title, invoiceDate: i.date, dueDate: dueOf(i), periodFrom: i.from, periodTo: i.to, currency: i.s.currency,
  referenceType: refOf(i).type, reference: refOf(i).reference, notes: null, customer: i.c, lines: amounts(i.lines), total: totalsOf(i).total, ...i.extra,
}, i.s, xml ? { xml } : undefined);
const eOf = (i: Inv) => eInvoiceOf({
  number: i.number, kind: i.kind ?? 'invoice', invoiceDate: i.date, dueDate: dueOf(i), periodFrom: i.from, periodTo: i.to, currency: i.s.currency, reference: refOf(i).reference, theirReference: 'Auftrag 77',
  title: i.title, total: totalsOf(i).total, lines: amounts(i.lines),
}, i.s, { name: i.c.name, street: i.c.street, house_number: i.c.houseNumber, zip: i.c.zip, city: i.c.city, country: i.c.country, email: i.c.email, vat_number: i.c.vatNumber ?? null, leitweg_id: i.c.leitweg ?? null });
const line = (description: string, quantity: number, unit: string, unitPrice: number, vatRate: number, kind: InvoiceLine['kind'] = 'manual'): InvoiceLine => ({ kind, description, quantity, unit, unitPrice, vatRate });
const at = (s: BillingSettings, c: Customer, lines: InvoiceLine[], over: Partial<Inv> = {}): Inv => ({ number: 17, from: '2027-01-01', to: '2027-01-31', date: '2027-01-31', title: null, s, c, lines, ...over });

/** The lines the module makes from project time, expenses and what was agreed. */
const work = (id: string, user: string, minutes: number, projectId = 'P') => ({ id, projectId, projectName: 'Beratung', userId: user, userName: user, minutes, subprojectId: null });
const cost = (id: string, date: string, description: string, amount: number, projectId = 'P') => ({ id, projectId, projectName: 'Beratung', subprojectId: null, date, description, amount });
function linesOf(s: BillingSettings, input: { time?: ReturnType<typeof work>[]; expenses?: ReturnType<typeof cost>[]; rate: number; person?: [string, number][]; pricing?: Partial<Pricing>; billed?: boolean; capUsed?: number }): BillingLine[] {
  const t = pdfTexts('de', s.country);
  const pricings: Pricing[] = input.pricing ? [{ id: 'V', projectId: 'P', subprojectId: null, kind: 'fixed', amount: null, text: null, expensesIncluded: false, name: 'Beratung', ...input.pricing }] : [];
  return billingLines({
    time: input.time ?? [], expenses: input.expenses ?? [], rates: { project: new Map([['P', input.rate]]), person: new Map((input.person ?? []).map(([u, r]) => [`P|${u}`, r])) },
    vatRate: s.vatRate, period: '01.01.2027 – 31.01.2027', pricings, fixedBilled: new Set(input.billed ? ['V'] : []), capUsed: new Map(input.capUsed ? [['V', input.capUsed]] : []), withUnbilledFixed: () => true,
    texts: { fixed: (n) => t.pricingFixed.replace('{name}', n), extra: (n) => t.pricingExtra.replace('{name}', n), cap: (n, c) => t.pricingCap.replace('{name}', n).replace('{cap}', c) },
    money: s.country === 'CH' ? chf : eur,
  });
}

async function main() {
  await fetchKosit();
  const tests = runTests('billing');

  // ---- The invoices of the sample companies
  const chWork = at(CH, SCHULE, linesOf(CH, { time: [work('a', 'Ada Muster', 675), work('b', 'Ada Muster', 450), work('c', 'Luca Beispiel', 440)], rate: 180, person: [['Luca Beispiel', 140]], expenses: [cost('x', '2027-01-18', 'Bahnbillett Bern', 48.6)] }), {
    number: 1, title: 'Beratung im Januar', extra: {
      hours: [{ date: '2027-01-12', person: 'Ada Muster', project: 'Beratung', description: 'Workshop vorbereiten und leiten', minutes: 675 }, { date: '2027-01-18', person: 'Ada Muster', project: 'Beratung', description: 'Besprechung in Bern', minutes: 450 },
        { date: '2027-01-20', person: 'Luca Beispiel', project: 'Beratung', description: 'Auswertung', minutes: 440 }], hoursTotal: 26.08,
      expenses: [{ date: '2027-01-18', person: 'Ada Muster', project: 'Beratung', description: 'Bahnbillett Bern', amount: 48.6 }],
    },
  });
  const dep = depositAmount({ percent: 30 }, 12000);
  if (!dep.ok) throw new Error(dep.error);
  const chDeposit = at(CH, SCHULE, [line(pdfTexts('de', 'CH').depositLine.replace('{name}', 'Konzept'), 1, '', dep.amount, 8.1, 'deposit')], { number: 2, kind: 'deposit', title: 'Konzept', from: null, to: null, date: '2027-02-01' });
  const deduction = depositDeductionLines([{ id: 'd', number: 2, invoiceDate: '2027-02-01', projectId: 'P', subprojectId: null, net: [{ vatRate: 8.1, amount: dep.amount }] }], (n, d) => pdfTexts('de', 'CH').depositDeduction.replace('{number}', String(n)).replace('{date}', d));
  const chFinal = at(CH, SCHULE, [...linesOf(CH, { time: [work('a', 'Ada Muster', 3600)], rate: 180, pricing: { kind: 'fixed', amount: 12000, name: 'Konzept' } }), ...deduction], { number: 3, title: 'Konzept', from: '2027-02-01', to: '2027-03-31', date: '2027-03-31' });
  const deMixed = at(DE, STADT, [line('Beratung: Anna Muster, 01.01.2027 – 31.01.2027', 7.33, 'h', 120, 19, 'time'), line('Fachbuch', 1, '', 40, 7)], { number: 1, title: 'Beratung im Januar' });
  const deCap = at(DE, HUBER, linesOf(DE, { time: [work('a', 'Anna Muster', 840)], rate: 110, pricing: { kind: 'cap', amount: 5000 }, capUsed: 3800 }), { number: 2, title: 'Beratung mit Kostenobergrenze' });
  const deReverse = at(DE, customer('Handel Graz GmbH', 'Hauptplatz', '1', '8010', 'Graz', 'AT', { vatNumber: 'ATU87654321' }), [line('Beratung', 10, 'h', 120, 0)], { number: 3 });
  const deSmall = at(SMALL_DE, HUBER, [line('Beratung', 10, 'h', 60, 0)], { number: 4 });
  const atWork = at(AT, GRAZ, [line('Beratung: Eva Muster, 01.01.2027 – 31.01.2027', 40, 'h', 95, 20, 'time'), line('Fachbuch', 2, '', 19.9, 10)], { number: 1, title: 'Beratung im Jänner' });
  const atSmall = at(SMALL_AT, GRAZ, [line('Beratung', 10, 'h', 60, 0)], { number: 2 });
  const atReverse = at(AT, customer('Brauerei Huber', 'Hopfenweg', '12', '85354', 'Freising', 'DE', { vatNumber: 'DE123456789' }), [line('Beratung', 10, 'h', 95, 0)], { number: 3 });

  // ------------------------------------------------------------------ 2 what is on an invoice
  p('## 2. Pflichtangaben', '');
  para('Verglichen ist der Text, der auf dem erzeugten PDF steht.', 'Die Pflichtangaben stammen aus dem Gesetz des Landes, in dem die Firma sitzt.');
  const G2 = 'Pflichtangaben';
  const on = async (i: Inv, rows: [what: string, why: string, needle: string][]) => {
    const w = wordsOf(await pdfOf(i)).split('\n');
    same(G2, rows.map(([a, b, n]): Same => [a, b, n, w.find((x) => x === n) ?? w.find((x) => x.includes(n)) ?? 'fehlt']));
  };
  p(`### Schweiz (${MWSTG('26')} Abs. 2)`, '');
  await on(chWork, [
    ['Name der Firma', 'Bst. a', 'Muster Beratung AG'], ['Ort der Firma', 'Bst. a', '8000 Zürich'], ['Nummer im MWST-Register, mit dem Zusatz MWST', 'Bst. a', 'CHE-123.456.789 MWST'],
    ['Name der Kundschaft', 'Bst. b', 'Schule Musterdorf'], ['Ort der Kundschaft', 'Bst. b', '8001 Zürich'], ['Zeitraum der Leistung', 'Bst. c', '01.01.2027 – 31.01.2027'],
    ['Art der Leistung', 'Bst. d', 'Beratung: Ada Muster, 01.01.2027 – 31.01.2027'], ['Umfang', 'Bst. d', '18.75'], ['Entgelt', 'Bst. e', '4\'449.80'], ['Steuersatz und Entgelt dazu', 'Bst. f', 'MWST 8.1% auf 4\'449.80'], ['Steuerbetrag', 'Bst. f', '360.43'],
  ]);
  p(`### Deutschland (${USTG14})`, '');
  await on(deMixed, [
    ['Name der Firma', 'Nr. 1', 'Muster Beratung GmbH'], ['Anschrift der Firma', 'Nr. 1', 'Hauptstraße 1'], ['Name des Empfängers', 'Nr. 1', 'Stadtwerke Musterstadt'], ['Anschrift des Empfängers', 'Nr. 1', 'Am Wasserwerk 3'],
    ['USt-IdNr.', 'Nr. 2', 'USt-IdNr. DE123456789'], ['Ausstellungsdatum', 'Nr. 3', '31.01.2027'], ['Rechnungsnummer', 'Nr. 4', 'Rechnung 1'], ['Umfang', 'Nr. 5', '7,33'], ['Art der Leistung', 'Nr. 5', 'Fachbuch'],
    ['Leistungszeitraum', 'Nr. 6', '01.01.2027 – 31.01.2027'], ['Entgelt zu 19 %', 'Nr. 7 und 8', 'USt. 19% auf 879,60'], ['Steuer zu 19 %', 'Nr. 8', '167,12'], ['Entgelt zu 7 %', 'Nr. 7 und 8', 'USt. 7% auf 40,00'], ['Steuer zu 7 %', 'Nr. 8', '2,80'],
  ]);
  await on(deReverse, [
    ['Kunde in Österreich: seine USt-IdNr.', `${USTG14A} Abs. 1 Satz 3`, 'ATU87654321'], ['… und wer die Steuer schuldet', `${USTG14A} Abs. 1 Satz 1`, 'Steuerschuldnerschaft des Leistungsempfängers (Reverse Charge).'],
  ]);
  await on(deSmall, [['Kleinunternehmen: Steuernummer', `${USTDV34A} Nr. 2`, 'Steuernummer 143/123/45678'], ['… und der Hinweis auf die Befreiung', `${USTDV34A} Nr. 5`, 'Kein Ausweis von Umsatzsteuer, da Kleinunternehmer gemäß § 19 UStG.']]);
  p(`### Österreich (${AT11} Abs. 1 Z 3)`, '');
  await on(atWork, [
    ['Name der Firma', 'lit. a', 'Donau Beratung GmbH'], ['Anschrift der Firma', 'lit. a', '1010 Wien'], ['Name des Empfängers', 'lit. b', 'Handel Graz GmbH'], ['UID des Empfängers', 'lit. b, über 10’000 Euro Pflicht', 'ATU87654321'],
    ['Umfang', 'lit. c', '40'], ['Art der Leistung', 'lit. c', 'Fachbuch'], ['Zeitraum', 'lit. d', '01.01.2027 – 31.01.2027'], ['Entgelt und Satz 20 %', 'lit. e', 'USt. 20% auf 3.800,00'], ['Entgelt und Satz 10 %', 'lit. e', 'USt. 10% auf 39,80'],
    ['Steuer 20 %', 'lit. f', '760,00'], ['Steuer 10 %', 'lit. f', '3,98'], ['Ausstellungsdatum', 'lit. g', '31.01.2027'], ['Rechnungsnummer', 'lit. h', 'Rechnung 1'], ['UID der Firma', 'lit. i', 'UID-Nr. ATU12345678'],
  ]);
  await on(atSmall, [['Kleinunternehmen: der Hinweis auf die Befreiung', `lit. e, ${AT6}`, 'Umsatzsteuerfrei aufgrund der Kleinunternehmerregelung (§ 6 Abs. 1 Z 27 UStG 1994).']]);
  await on(atReverse, [['Kunde in Deutschland: wer die Steuer schuldet', `${AT11} Abs. 1a`, 'Steuerschuldnerschaft des Leistungsempfängers (Reverse Charge).'], ['… und seine USt-IdNr.', `${AT11} Abs. 1a`, 'DE123456789']]);
  p('**Was das Modul vermisst und meldet**', '');
  same(G2, [
    ['Deutschland, weder USt-IdNr. noch Steuernummer', USTG14, true, lacksTaxId({ ...DE, vatNumber: '' })], ['Deutschland, nur Steuernummer', 'genügt', false, lacksTaxId({ ...DE, vatNumber: '', taxNumber: '143/123/45678' })],
    ['Österreich, nur Steuernummer', `${AT11} Abs. 1 Z 3 lit. i: die UID`, true, lacksTaxId({ ...AT, vatNumber: '', taxNumber: '12 345/6789' })], ['Österreich, Kleinunternehmen ohne UID', 'kein Vorsteuerabzug, also keine UID nötig', false, lacksTaxId(SMALL_AT)],
    ['Österreich, 10’000.00 Euro ohne UID des Kunden', 'erst über 10’000 Euro', false, lacksCustomerVatId(AT, null, 10000)], ['Österreich, 10’000.01 Euro ohne UID des Kunden', 'über 10’000 Euro', true, lacksCustomerVatId(AT, null, 10000.01)],
  ]);
  para('Das sind Warnungen: Ausgestellt wird die Rechnung trotzdem, denn eine Privatperson hat keine UID.');

  // ------------------------------------------------------------------ 3 amounts
  p('## 3. Beträge und Steuer', '');
  const G3 = 'Beträge und Steuer';
  const rate = (c: string, k: VatKind) => vatRateOn(c, k, '2027-01-31') ?? 'fehlt';
  same(G3, [
    ['Schweiz: Normalsatz', `${MWSTG('25')} Abs. 1`, 8.1, rate('CH', 'standard')], ['Schweiz: reduzierter Satz', `${MWSTG('25')} Abs. 2`, 2.6, rate('CH', 'reduced')], ['Schweiz: Sondersatz Beherbergung', `${MWSTG('25')} Abs. 4`, 3.8, rate('CH', 'accommodation')],
    ['Deutschland: Regelsatz', `${USTG12} Abs. 1`, 19, rate('DE', 'standard')], ['Deutschland: ermässigter Satz', `${USTG12} Abs. 2`, 7, rate('DE', 'reduced')],
    ['Österreich: Normalsatz', `${AT10} Abs. 1`, 20, rate('AT', 'standard')], ['Österreich: ermässigter Satz', `${AT10} Abs. 2`, 10, rate('AT', 'reduced')], ['Österreich: ermässigter Satz', `${AT10} Abs. 3`, 13, rate('AT', 'reduced2')], ['Österreich: Lebensmittel der Anlage 3', `${AT10} Abs. 1a`, 4.9, rate('AT', 'superReduced')],
  ]);
  para('Jede Zeile wird auf den Rappen oder Cent gerundet, dann die Steuer je Satz auf die Summe der Zeilen.', 'Genau ein halber Rappen oder Cent wird aufgerundet.', 'Stunden stehen mit zwei Stellen auf der Rechnung: 7 Stunden 20 Minuten sind 7.33.');
  const ct = totalsOf(chWork), l1 = chWork.lines;
  p('**Schweiz: Rechnung 1**', '');
  checks(G3, [
    { what: 'Ada Muster', why: '11 h 15 + 7 h 30 = 18.75 h × 180', expected: 3375, actual: lineAmount(l1[0]) }, { what: 'Luca Beispiel', why: '7 h 20 = 7.33 h × 140 (eigener Ansatz)', expected: 1026.2, actual: lineAmount(l1[1]) },
    { what: 'Bahnbillett', why: 'weiterverrechnete Spese', expected: 48.6, actual: lineAmount(l1[2]) }, { what: 'Zwischensumme', why: '3’375 + 1’026.20 + 48.60', expected: 4449.8, actual: ct.subtotal },
    { what: 'MWST 8.1 %', why: '4’449.80 × 0.081 = 360.4338', expected: 360.43, actual: ct.vatTotal }, { what: 'Total', why: '4’449.80 + 360.43', expected: 4810.23, actual: ct.total },
  ]);
  const dt = totalsOf(deMixed), ot = totalsOf(atWork);
  p('**Deutschland: Rechnung 1, zwei Sätze**', '');
  checksEur(G3, [
    { what: 'Beratung', why: '7,33 h × 120', expected: 879.6, actual: lineAmount(deMixed.lines[0]) }, { what: 'USt. 19 %', why: '879,60 × 0,19 = 167,124', expected: 167.12, actual: dt.vat[1].vat },
    { what: 'USt. 7 %', why: '40,00 × 0,07', expected: 2.8, actual: dt.vat[0].vat }, { what: 'Total', why: '919,60 + 167,12 + 2,80', expected: 1089.52, actual: dt.total },
  ]);
  p('**Österreich: Rechnung 1, zwei Sätze**', '');
  checksEur(G3, [
    { what: 'Beratung', why: '40 h × 95', expected: 3800, actual: lineAmount(atWork.lines[0]) }, { what: 'USt. 20 %', why: '3.800 × 0,20', expected: 760, actual: ot.vat[1].vat },
    { what: 'USt. 10 %', why: '2 × 19,90 = 39,80; × 0,10', expected: 3.98, actual: ot.vat[0].vat }, { what: 'Total', why: '3.839,80 + 763,98', expected: 4603.78, actual: ot.total },
  ]);
  p('**Genau ein halber Rappen oder Cent**', '');
  const vatOf = (net: number, r: number) => invoiceTotals([line('', 1, '', net, r)]).vatTotal;
  checks(G3, [
    { what: '0.35 h × 95.50', why: '33.425, aufgerundet', expected: 33.43, actual: lineAmount({ quantity: 0.35, unitPrice: 95.5 }) }, { what: 'Abzug von 0.35 h × 95.50', why: '−33.425: der Abzug nimmt zurück, was verrechnet war', expected: -33.43, actual: lineAmount({ quantity: -0.35, unitPrice: 95.5 }) },
    { what: '8.1 % auf 425.00', why: '34.425', expected: 34.43, actual: vatOf(425, 8.1) }, { what: '19 % auf 42.50', why: '8.075', expected: 8.08, actual: vatOf(42.5, 19) }, { what: '7 % auf 30.50', why: '2.135', expected: 2.14, actual: vatOf(30.5, 7) }, { what: '10 % auf 21.35', why: '2.135', expected: 2.14, actual: vatOf(21.35, 10) },
  ]);
  let wrong = 0, many = 0;
  for (const r of [81, 26, 38, 190, 70, 200, 100, 130, 49]) for (let c = 1; c <= 100_000; c++) { many++; if (vatOf(c / 100, r / 10) !== Math.floor((2 * c * r + 1000) / 2000) / 100) wrong++; }
  same(G3, [[`Alle Beträge von 0.01 bis 1’000.00 zu allen neun Sätzen (${chf(many).slice(0, -3)} Rechnungen)`, 'mit ganzen Zahlen nachgerechnet; Abweichungen:', 0, wrong]]);

  // ------------------------------------------------------------------ 4 agreed prices
  p('## 4. Pauschale, Kostendach und Akonto', '');
  const G4 = 'Preise und Akonto';
  const ft = totalsOf(chFinal), at2 = totalsOf(chDeposit);
  p('**Pauschale von 12’000 mit 30 % Akonto (Schweiz, Rechnungen 2 und 3)**', '');
  checks(G4, [
    { what: 'Akontorechnung, netto', why: '30 % von 12’000', expected: 3600, actual: at2.subtotal }, { what: 'MWST darauf', why: '3’600 × 0.081', expected: 291.6, actual: at2.vatTotal }, { what: 'Akontorechnung, Total', why: '3’600 + 291.60', expected: 3891.6, actual: at2.total },
    { what: 'Pauschale auf der Schlussrechnung', why: 'wie vereinbart; die 60 geleisteten Stunden ändern nichts', expected: 12000, actual: lineAmount(chFinal.lines[0]) }, { what: 'Abzug der Akontorechnung', why: '−3’600', expected: -3600, actual: lineAmount(chFinal.lines[1]) },
    { what: 'MWST der Schlussrechnung', why: '(12’000 − 3’600) × 0.081', expected: 680.4, actual: ft.vatTotal }, { what: 'Schlussrechnung, Total', why: '8’400 + 680.40', expected: 9080.4, actual: ft.total },
    { what: 'Beide zusammen', why: '12’000 × 1.081', expected: 12972, actual: at2.total + ft.total },
  ]);
  const second = depositAmount({ percent: 80 }, 12000, 3600);
  const extra = linesOf(CH, { time: [work('a', 'Ada Muster', 90)], rate: 180, pricing: { kind: 'fixed', amount: 12000, name: 'Konzept' }, billed: true });
  same(G4, [
    ['Zweite Akontorechnung über 80 %', '3’600 + 9’600 sind mehr als die Pauschale: abgelehnt', false, second.ok], ['Arbeit nach der verrechneten Pauschale', 'als Mehraufwand zum Ansatz', 'Konzept: Mehraufwand ausserhalb der Pauschale: Ada Muster, 01.01.2027 – 31.01.2027', extra[0].description],
  ]);
  checks(G4, [{ what: 'Mehraufwand', why: '1.5 h × 180', expected: 270, actual: lineAmount(extra[0]) }]);
  const cap = totalsOf(deCap);
  p('**Kostenobergrenze von 5.000 Euro, davon 3.800 schon verrechnet (Deutschland, Rechnung 2)**', '');
  checksEur(G4, [
    { what: 'Stunden', why: '14 h × 110', expected: 1540, actual: lineAmount(deCap.lines[0]) }, { what: 'Abzug', why: 'offen sind noch 1.200; 1.540 − 1.200', expected: -340, actual: lineAmount(deCap.lines[1]) },
    { what: 'USt. 19 %', why: '1.200 × 0,19', expected: 228, actual: cap.vatTotal }, { what: 'Total', why: '1.200 + 228', expected: 1428, actual: cap.total },
  ]);
  same(G4, [
    ['Warnung bei 3.999 von 5.000 Euro', '79,98 %, unter 80 %', false, capWarning(5000, 80, 3999, null).notify], ['Warnung bei 4.000 von 5.000 Euro', 'genau 80 %', true, capWarning(5000, 80, 4000, null).notify], ['Nochmals bei 4.500 Euro', 'schon gemeldet', false, capWarning(5000, 80, 4500, 80).notify], ['Bei 5.000 Euro', '100 %', true, capWarning(5000, 80, 5000, 80).notify],
  ]);

  // ------------------------------------------------------------------ 5 abroad
  p('## 5. Kundschaft im Ausland und Kleinunternehmen', '');
  para('Der Vorschlag gilt für Beratung und ähnliche Dienstleistungen an Unternehmen.', 'Er lässt sich je Zeile ändern, etwa für Leistungen an einem Grundstück oder Eintritte, die dort besteuert werden, wo sie stattfinden.');
  const G5 = 'Ausland und Kleinunternehmen';
  const names: Partial<Record<VatCategory, string>> = { S: 'mit Steuer', AE: 'Empfänger schuldet die Steuer', O: 'hier nicht steuerbar', E: 'steuerfrei' };
  const none = (s: BillingSettings, country: string, vatNumber: string | null) => names[vatCategoryOf(0, s, { country, vatNumber })]!;
  same(G5, [
    ['Deutschland → Österreich, mit UID: Satz im Entwurf', `${USTG14A} Abs. 1`, 0, startingVatRate(DE, { country: 'AT', vat_number: 'ATU87654321' })], ['… als', 'Reverse Charge', 'Empfänger schuldet die Steuer', none(DE, 'AT', 'ATU87654321')],
    ['Deutschland → Österreich, ohne UID: Satz im Entwurf', 'gilt als Privatperson', 19, startingVatRate(DE, { country: 'AT', vat_number: null })], ['Österreich → Deutschland, mit USt-IdNr.', `${AT11} Abs. 1a`, 'Empfänger schuldet die Steuer', none(AT, 'DE', 'DE123456789')],
    ['Deutschland → Schweiz, Zeile ohne Steuer', 'ausserhalb der EU', 'hier nicht steuerbar', none(DE, 'CH', null)], ['Schweiz → Deutschland, Zeile ohne Steuer', `${MWSTG('8')} Abs. 1: Ort des Empfängers`, 'hier nicht steuerbar', none(CH, 'DE', null)],
    ['Schweiz → Liechtenstein, Zeile ohne Steuer', 'gleiches MWST-Gebiet, also Inland', 'steuerfrei', none(CH, 'LI', null)],
    ['Kleinunternehmen in Deutschland: weist Steuer aus', gii('ustg_1980', '19', '§ 19 UStG'), false, chargesVat(SMALL_DE)], ['Kleinunternehmen in Österreich: weist Steuer aus', AT6, false, chargesVat(SMALL_AT)], ['Schweizer Firma ohne MWST-Nummer: weist Steuer aus', MWSTG('27'), false, chargesVat({ ...CH, vatNumber: '' })],
  ]);
  para('Bei Kundschaft ausserhalb der EU schlägt der Entwurf den Satz der Einstellungen vor; wer dort nicht steuerbar leistet, setzt ihn auf 0.');

  // ------------------------------------------------------------------ 6 payment part
  p('## 6. Zahlteil', '');
  const G6 = 'Zahlteil';
  const c1 = refOf(chWork), d1 = refOf(deMixed);
  const party = (s: BillingSettings) => ({ name: s.name, street: s.street, houseNumber: s.houseNumber, zip: s.zip, city: s.city, country: s.country });
  const qr: QrBillData = { iban: CH.iban, creditor: party(CH), amount: ct.total, currency: 'CHF', debtor: SCHULE, referenceType: c1.type, reference: c1.reference, message: 'Rechnung 1' };
  same(G6, [
    ['Prüfziffer der QR-Referenz 21 00000 00003 13947 14300 0901?', QR, '210000000003139471430009017', qrReference('21000000000313947143000901')], ['Creditor Reference zu 539007547034', `${QR}, ISO 11649`, 'RF18539007547034', creditorReference('539007547034')],
    ['CH44 3199 9123 0008 8901 2 ist eine QR-IBAN', `${QR}: Institut 30000 bis 31999`, true, isValidIban(CH.iban) && isQrIban(CH.iban)], ['Schweizer Konto, Franken', '', 'qr-bill', paymentSlip(CH.iban, 'CHF')], ['Deutsches Konto, Euro', '', 'girocode', paymentSlip(DE.iban, 'EUR')], ['Österreichisches Konto, Euro', '', 'girocode', paymentSlip(AT.iban, 'EUR')],
    ['Referenz der Schweizer Rechnung 1', 'QR-IBAN verlangt eine QR-Referenz', 'QRR', c1.type], ['Einwände gegen die QR-Rechnung 1', 'keine', '', qrBillProblems(qr).join(', ')],
    ['Inhalt des Swiss QR Codes der Rechnung 1', `${QR}, Kapitel 4`, `SPC\n0200\n1\n${CH.iban}\nS\nMuster Beratung AG\nDorfstrasse\n1\n8000\nZürich\nCH\n\n\n\n\n\n\n\n4810.23\nCHF\nS\nSchule Musterdorf\nSchulweg\n4\n8001\nZürich\nCH\nQRR\n${qrReference('1')}\nRechnung 1\nEPD`, qrPayload(qr)],
    ['Inhalt des GiroCodes der deutschen Rechnung 1', 'EPC069-12, Version 002', `BCD\n002\n1\nSCT\n\nMuster Beratung GmbH\n${DE.iban}\nEUR1089.52\n\n${creditorReference('1')}`, giroCodePayload({ name: DE.name, iban: DE.iban, amount: dt.total, reference: d1.reference })],
  ]);

  // ------------------------------------------------------------------ 7 e-invoices
  p('## 7. E-Rechnung', '');
  para(`Das Modul schreibt E-Rechnungen nach EN 16931: als ZUGFeRD (das PDF mit der XML-Datei darin) und als XRechnung (nur XML).`, `Geprüft sind sie mit dem amtlichen Prüfprogramm der Koordinierungsstelle für IT-Standards (${KOSIT_LINK}): Validator 1.6.3 mit den Regeln zu XRechnung 3.0.2 vom 31.08.2026.`);
  const G7a = 'E-Rechnung: amtliche Beispiele', G7b = 'E-Rechnung: amtliche Prüfung';
  p('### Amtliche Beispielrechnungen nachgerechnet', '');
  para('Aus den Zeilen der Beispielrechnungen der KoSIT-Testsuite rechnet das Modul Summe, Steuer und Total; daneben steht, was die Beispielrechnung selbst nennt.', 'Rechnungen mit Zu- oder Abschlägen auf die ganze Rechnung sind weggelassen, weil das Modul keine schreibt.');
  const suite = join(KOSIT.dir, 'suite/instances/standard');
  const one = (s: string, tag: string) => new RegExp(`<ram:${tag}[^>]*>([^<]*)<`).exec(s)?.[1] ?? '';
  const rows: (string | number)[][] = [];
  for (const f of readdirSync(suite).filter((x) => x.endsWith('_uncefact.xml')).sort()) {
    const xml = readFileSync(join(suite, f), 'utf8');
    const head = xml.slice(xml.lastIndexOf('<ram:ApplicableHeaderTradeSettlement'));
    if (head.includes('SpecifiedTradeAllowanceCharge')) continue;
    const lines = [...xml.matchAll(/<ram:IncludedSupplyChainTradeLineItem>[\s\S]*?<\/ram:IncludedSupplyChainTradeLineItem>/g)].map((m) => {
      const settle = m[0].slice(m[0].indexOf('<ram:SpecifiedLineTradeSettlement'));
      return { description: '', quantity: 1, unitCode: 'C62', netPrice: 0, netAmount: Number(one(settle, 'LineTotalAmount')), category: one(settle, 'CategoryCode') as VatCategory, rate: Number(one(settle, 'RateApplicablePercent') || 0) };
    });
    const t = eInvoiceTotals({ lines });
    const said = ['LineTotalAmount', 'TaxTotalAmount', 'GrandTotalAmount'].map((tag) => Number(one(head, tag)));
    const got = [t.lineTotal, t.taxTotal, t.grandTotal];
    rows.push([f.replace('-INVOICE_uncefact.xml', ''), lines.length, said.map(eur).join(' / '), got.map(eur).join(' / '), note(G7a, said.every((x, i) => Math.abs(x - got[i]) < 0.004))]);
  }
  table(['Beispiel', 'Zeilen', 'laut Beispiel: Summe / Steuer / Total', 'berechnet', ''], rows, [1]);
  same(G7a, [['Leitweg-ID 04011000-1234512345-06', 'Beispiel der KoSIT: gültig', true, isValidLeitwegId('04011000-1234512345-06')], ['Leitweg-ID 04011000-1234512345-07', 'falsche Prüfziffer', false, isValidLeitwegId('04011000-1234512345-07')]]);

  p('### Die Rechnungen des Moduls im amtlichen Prüfprogramm', '');
  const abroad = customer('Kunde AG', 'Seeweg', '2', '8002', 'Zürich', 'CH');
  const cases: [string, string, Inv][] = [
    ['de-1', 'Deutschland: 19 und 7 %, an eine Behörde mit Leitweg-ID', deMixed], ['de-2', 'Deutschland: Kostenobergrenze mit Abzug', deCap], ['de-3', 'Deutschland → Österreich: Reverse Charge', deReverse], ['de-4', 'Deutschland: Kleinunternehmen mit Steuernummer', deSmall],
    ['de-5', 'Deutschland: 19 %, nur Steuernummer', at({ ...DE, vatNumber: '', taxNumber: '143/123/45678' }, HUBER, [line('Beratung', 1, 'h', 120, 19)])], ['de-6', 'Deutschland: Abschlagsrechnung', at(DE, HUBER, [line('Abschlag', 1, '', 1500, 19, 'deposit')], { kind: 'deposit', from: null, to: null })],
    ['de-7', 'Deutschland: Schlussrechnung mit Abzug des Abschlags', at(DE, HUBER, [line('Pauschale', 1, '', 5000, 19), line('Abzug', 1, '', -1500, 19, 'deposit_deduction')])], ['de-8', 'Deutschland: mit einer steuerfreien Zeile', at(DE, HUBER, [line('Beratung', 1, 'h', 120, 19), line('Porto', 1, '', 5, 0)])],
    ['de-9', 'Deutschland → Schweiz: nicht steuerbar', at(DE, abroad, [line('Beratung', 1, 'h', 120, 0)])], ['de-10', 'Deutschland → Schweiz: nicht steuerbar und 7 % gemischt', at(DE, abroad, [line('Beratung', 1, 'h', 120, 0), line('Übernachtung', 1, '', 100, 7)])],
    ['at-1', 'Österreich: 20 und 10 %', atWork], ['at-2', 'Österreich: Kleinunternehmen', atSmall], ['at-3', 'Österreich → Deutschland: Reverse Charge', atReverse], ['at-4', 'Österreich: 13 und 4,9 %', at(AT, GRAZ, [line('Wein', 1, '', 100, 13), line('Brot', 1, '', 10, 4.9)])],
    ['ch-1', 'Schweiz: 8.1 %', chWork], ['ch-2', 'Schweiz → Deutschland: nicht steuerbar', at(CH, HUBER, [line('Beratung', 1, 'h', 180, 0)])],
  ];
  const profiles: [EInvoiceProfile, string][] = [['en16931', 'ZUGFeRD'], ['xrechnung', 'XRechnung']];
  const verdicts = validate(Object.fromEntries(cases.flatMap(([id, , i]) => profiles.map(([profile]) => [`${id}.${profile}`, ciiXml(eOf(i), profile)]))));
  table(['Rechnung', 'Form', 'Modul', 'Prüfprogramm', ''], cases.flatMap(([id, what, i]) => profiles.map(([profile, name]) => {
    const mine = eInvoiceProblems(eOf(i), profile).length === 0;
    const v = verdicts[`${id}.${profile}`];
    return [what, name, mine ? 'stellt sie aus' : 'lehnt sie ab', v.ok ? `angenommen${v.rules ? `, Hinweis ${v.rules}` : ''}` : `abgelehnt (${v.rules})`, note(G7b, mine === v.ok && !(v.ok && v.rules))];
  })));
  para('Richtig ist, wenn beide gleich urteilen: Was das Modul ausstellt, nimmt das Prüfprogramm ohne Hinweis an, und was das Prüfprogramm ablehnt, lehnt schon das Modul ab.', 'Nicht steuerbare und steuerpflichtige Zeilen verträgt die Norm nicht auf derselben Rechnung (Regeln BR-O-11 und BR-O-12); dafür braucht es zwei.');

  // ------------------------------------------------------------------ 8 payments and reminders
  p('## 8. Zahlungen und Mahnungen', '');
  const G8 = 'Zahlungen und Mahnungen';
  const book = (id: string, day: string, amount: number, info: string) => `<Ntry><Amt Ccy="CHF">${amount.toFixed(2)}</Amt><CdtDbtInd>CRDT</CdtDbtInd><Sts><Cd>BOOK</Cd></Sts><BookgDt><Dt>${day}</Dt></BookgDt><AcctSvcrRef>${id}</AcctSvcrRef><NtryDtls><TxDtls><Refs><AcctSvcrRef>${id}</AcctSvcrRef></Refs>${info}</TxDtls></NtryDtls></Ntry>`;
  const byRef = (i: Inv) => `<RmtInf><Strd><CdtrRefInf><Ref>${refOf(i).reference}</Ref></CdtrRefInf></Strd></RmtInf>`;
  const camt = `<?xml version="1.0" encoding="UTF-8"?>\n<Document xmlns="urn:iso:std:iso:20022:tech:xsd:camt.054.001.08"><BkToCstmrDbtCdtNtfctn><Ntfctn><Acct><Id><IBAN>${CH.iban}</IBAN></Id></Acct>\n${[
    book('Z1', '2027-02-26', 4810.23, byRef(chWork)), book('Z2', '2027-02-26', 2000, byRef(chDeposit)), book('Z3', '2027-03-01', 1891.6, byRef(chDeposit)), book('Z4', '2027-04-20', 9000, '<RmtInf><Ustrd>Rechnung 3 abz. Skonto</Ustrd></RmtInf>'), book('Z5', '2027-04-21', 77.7, '<RmtInf><Ustrd>Danke</Ustrd></RmtInf>'),
  ].join('\n')}\n</Ntfctn></BkToCstmrDbtCdtNtfctn></Document>\n`;
  save('CH-Bankdatei-camt054.xml', camt);
  const read = parseCamtXml(camt);
  if (!read.ok) throw new Error(read.error);
  const open: CamtInvoiceCandidate[] = [chWork, chDeposit, chFinal].map((i) => ({ id: String(i.number), number: i.number, customerId: 'k', customerName: i.c.name, status: 'issued', currency: 'CHF', reference: refOf(i).reference, total: totalsOf(i).total, paidAmount: 0 }));
  const hits = matchCamtEntries(read.entries, open, new Set());
  const say = (n: number) => { const h = hits[n]; return h.status === 'unmatched' ? 'nicht zugeordnet' : `Rechnung ${h.invoiceNumber}, ${h.status === 'matched' ? 'zugeordnet' : 'vorgeschlagen'}, ${h.willComplete ? 'bezahlt' : 'teilweise'}`; };
  same(G8, [
    ['4’810.23 mit der Referenz der Rechnung 1', 'ganzer Betrag', 'Rechnung 1, zugeordnet, bezahlt', say(0)], ['2’000 mit der Referenz der Rechnung 2', 'von 3’891.60', 'Rechnung 2, zugeordnet, teilweise', say(1)], ['1’891.60 mit derselben Referenz', '2’000 + 1’891.60 = 3’891.60', 'Rechnung 2, zugeordnet, bezahlt', say(2)],
    ['9’000 mit dem Text «Rechnung 3 abz. Skonto»', 'keine Referenz: nur ein Vorschlag; 80.40 fehlen', 'Rechnung 3, vorgeschlagen, teilweise', say(3)], ['77.70 mit dem Text «Danke»', 'passt zu nichts', 'nicht zugeordnet', say(4)],
    ['Dieselbe Datei nochmals', 'jede Buchung ist schon bekannt', 5, matchCamtEntries(read.entries, open, new Set(read.entries.map((e) => e.externalId))).filter((h) => h.status === 'duplicate').length],
  ]);
  const due = dueOf(chFinal), rest = openBalance({ total: ft.total, paidAmount: 9000 });
  checks(G8, [{ what: 'Offen auf Rechnung 3', why: '9’080.40 − 9’000', expected: 80.4, actual: rest }, { what: 'Zu zahlen mit der 2. Mahnung', why: '80.40 + Mahngebühr 20', expected: 100.4, actual: rest + CH.reminderFees[1] }]);
  same(G8, [
    ['Rechnung vom 31.03.2027, 30 Tage', 'von Hand', '2027-04-30', due], ['Überfällig am 30.04.2027', 'letzter Tag der Frist', false, isOverdue({ status: 'issued', dueDate: due }, '2027-04-30')], ['Überfällig am 01.05.2027', 'einen Tag danach', true, isOverdue({ status: 'issued', dueDate: due }, '2027-05-01')],
    ['Mahnstufen', 'höchstens drei', '1, 2, 3, null', [0, 1, 2, 3].map((n) => String(nextReminderLevel(n))).join(', ')],
  ]);
  const reminder = await reminderPdf({
    level: 2, reminderDate: '2027-05-20', dueDate: '2027-05-30', fee: CH.reminderFees[1], notes: null, invoiceNumber: 3, invoiceDate: chFinal.date, invoiceDueDate: due, invoiceTotal: ft.total, paidAmount: 9000, currency: 'CHF', referenceType: refOf(chFinal).type, reference: refOf(chFinal).reference, customer: SCHULE,
  }, CH);
  save('CH-Mahnung-2.pdf', reminder);
  const rw = wordsOf(reminder);
  same(G8, [['Titel der Mahnung', '2. Stufe', true, rw.includes('2. Mahnung')], ['Zu zahlender Betrag auf der Mahnung', '100.40', true, rw.includes('100.40')]]);
  para('Die Mahngebühren (0, 20 und 40 in der Grundeinstellung) sind ein Vorschlag des Moduls; geschuldet sind sie nur, wenn sie vereinbart sind.');

  // ------------------------------------------------------------------ 9 bookings
  p('## 9. Buchungen', '');
  const G9 = 'Buchungen';
  const entries = (s: BillingSettings, ...list: Inv[]) => bookingLines(list.map((i) => ({ number: i.number, date: i.date, customer: i.c.name, currency: i.s.currency, totals: totalsOf(i), withVat: chargesVat(i.s) })), s)!;
  const chBooks = [...entries(CH, chWork, chDeposit, chFinal), ...paymentBookingLines([{ date: '2027-02-26', invoiceNumber: 1, customer: SCHULE.name, amount: 4810.23, currency: 'CHF' }], CH)!];
  const deBooks = entries(DE, deMixed), atBooks = entries(AT, atWork);
  const as = (b: { debit: string; credit: string; amount: number; vatAmount: number }) => `${b.debit} an ${b.credit}: ${b.amount.toFixed(2)}, davon Steuer ${b.vatAmount.toFixed(2)}`;
  same(G9, [
    ['Schweiz, Rechnung 1', 'Debitoren 1100 an Dienstleistungsertrag 3400', '1100 an 3400: 4810.23, davon Steuer 360.43', as(chBooks[0])], ['Schweiz, Zahlung dazu', 'Bank 1020 an Debitoren 1100', '1020 an 1100: 4810.23, davon Steuer 0.00', as(chBooks.at(-1)!)],
    ['Deutschland, Rechnung 1, Satz 7 %', 'SKR03: 1400 an 8400; 40 + 2,80', '1400 an 8400: 42.80, davon Steuer 2.80', as(deBooks[0])], ['Deutschland, Rechnung 1, Satz 19 %', '879,60 + 167,12', '1400 an 8400: 1046.72, davon Steuer 167.12', as(deBooks[1])],
    ['Österreich, Rechnung 1, Satz 10 %', 'Einheitskontenrahmen: 2000 an 4000; 39,80 + 3,98', '2000 an 4000: 43.78, davon Steuer 3.98', as(atBooks[0])], ['Österreich, Rechnung 1, Satz 20 %', '3.800 + 760', '2000 an 4000: 4560.00, davon Steuer 760.00', as(atBooks[1])],
  ]);
  checks(G9, [{ what: 'Schweiz: alle Rechnungen im Soll der Debitoren', why: '4’810.23 + 3’891.60 + 9’080.40', expected: 17782.23, actual: chBooks.filter((b) => b.debit === '1100').reduce((s, b) => s + b.amount, 0) }]);
  save('CH-Buchungen-2027.csv', bookingCsv(chBooks));
  para('Das Ertragskonto ist für alle Sätze dasselbe; wer je Satz ein eigenes führt (in Deutschland etwa 8300 für 7 %), bucht um oder nutzt das Buchhaltungsmodul, das die Steuer je Satz übernimmt.');

  // ------------------------------------------------------------------ 10 the documents
  p('## 10. Die Musterrechnungen', '');
  const samples: [string, string, Inv, EInvoiceProfile?][] = [
    ['CH-Rechnung-1.pdf', 'Schweiz: Stunden und Spesen, mit Stundenrapport, Spesenaufstellung und QR-Rechnung', chWork], ['CH-Rechnung-2-Akonto.pdf', 'Schweiz: Akontorechnung', chDeposit], ['CH-Rechnung-3-Schluss.pdf', 'Schweiz: Schlussrechnung mit Abzug', chFinal],
    ['DE-Rechnung-1.pdf', 'Deutschland: zwei Steuersätze, mit GiroCode', deMixed], ['DE-Rechnung-2-ZUGFeRD.pdf', 'Deutschland: Kostenobergrenze, als ZUGFeRD (XML im PDF)', deCap, 'en16931'], ['DE-Rechnung-3-Reverse-Charge.pdf', 'Deutschland → Österreich', deReverse], ['DE-Rechnung-4-Kleinunternehmen.pdf', 'Deutschland: Kleinunternehmen', deSmall],
    ['AT-Rechnung-1.pdf', 'Österreich: zwei Steuersätze, mit GiroCode', atWork], ['AT-Rechnung-2-Kleinunternehmen.pdf', 'Österreich: Kleinunternehmen', atSmall],
  ];
  for (const [name, , i, profile] of samples) save(name, await pdfOf(i, profile ? ciiXml(eOf(i), profile) : undefined));
  save('DE-Rechnung-1-XRechnung.xml', ciiXml(eOf(deMixed), 'xrechnung'));
  p(...samples.map(([name, what]) => `- ${file(name, what)}`), `- ${file('DE-Rechnung-1-XRechnung.xml', 'Deutschland: Rechnung 1 als XRechnung')}`, `- ${file('CH-Mahnung-2.pdf', 'Schweiz: 2. Mahnung')}`, `- ${file('CH-Bankdatei-camt054.xml', 'Schweiz: die Bankdatei zu Kapitel 8')}`, `- ${file('CH-Buchungen-2027.csv', 'Schweiz: die Buchungen als CSV')}`, '');

  // ------------------------------------------------------------------ 11 tests, 12 limits
  p('## 11. Automatische Tests', '');
  para(`Das Modul hat eigene Tests, die bei jeder Änderung laufen; für diese Fassung liefen ${tests.pass + tests.fail}, davon ${tests.pass} erfolgreich und ${tests.fail} fehlgeschlagen.`, 'Die Namen sind englisch, wie der Code.');
  for (const t of tests.files) if (t.tests.length) p(`**${t.name}**`, '', ...t.tests.map((x) => `- ${x.replace(/\\'/g, "'")}`), '');
  p('## 12. Grenzen', '');
  p('**Was die Firma selbst wissen und entscheiden muss**', '',
    '- Welcher Steuersatz für eine Leistung gilt und ob sie steuerfrei ist; das Modul schlägt den Satz der Einstellungen vor.', '- Den Hinweis auf eine andere Steuerbefreiung als die für Kleinunternehmen: Er gehört in die Bemerkung der Rechnung, auf dem PDF steht er sonst nicht.', '- Ob die Grenzen für Kleinunternehmen eingehalten sind; das Modul zählt den Umsatz dafür nicht.',
    '- Ob Mahngebühren und Fristen vereinbart sind; Verzugszinsen rechnet das Modul nicht.', `- Ob der Kunde eine E-Rechnung braucht: In Deutschland dürfen Rechnungen zwischen Unternehmen für Umsätze ab 2027 nur noch bei höchstens 800’000 Euro Vorjahresumsatz auf Papier oder als gewöhnliches PDF ausgestellt werden, für Umsätze ab 2028 gar nicht mehr (${USTG27}; Ausnahmen für Kleinbeträge und Kleinunternehmen). Die Form wird je Kunde eingestellt; das Modul mahnt sie nicht an.`, '',
    '**Nicht vorhanden**', '',
    '- Stornorechnung und Gutschrift: Eine Rechnung lässt sich stornieren, ein Dokument für die Kundschaft entsteht dabei nicht.', '- Versand über Peppol oder die Portale der Behörden (ZRE, OZG-RE); in Österreich die e-Rechnung an den Bund (ebInterface oder Peppol).', '- eBill (Schweiz), Lastschrift und Skonto.', '- Zu- und Abschläge auf die ganze Rechnung; ein Rabatt ist eine eigene Zeile.', '- Andere Währungen als Franken und Euro.', '',
    '**In diesem Dokument nicht geprüft**', '',
    '- Die Codes auf den Rechnungen wurden nicht mit einer Bank-App gescannt; verglichen ist ihr Inhalt.', '- Dass das ZUGFeRD-PDF in allen Teilen dem Archivformat PDF/A-3 entspricht; geprüft ist seine XML-Datei.', '- Keine Rechnung wurde einer Behörde, einem Finanzamt oder einer Bank übergeben.',
    '- Liechtenstein: rechnet wie die Schweiz und ist durch die automatischen Tests abgedeckt.', '- Das Speichern in der Datenbank: Die Beispiele laufen durch dieselben Rechenregeln wie die Anwendung, aber ohne Datenbank und Bildschirm.', '');

  // ---- Head
  const { groups, all, ok } = summary();
  const body = out.splice(0);
  p('# Wie Apensum Rechnungen stellt: Schweiz, Deutschland und Österreich, mit Beispielen und Belegen', '', '> Noch nicht von einer Fachperson geprüft.', '');
  para('Dieses Dokument zeigt, was auf den Rechnungen des Moduls Kundenrechnungen steht und wie es rechnet, damit Buchhaltung, Treuhand und Steuerberatung es nachprüfen können.',
    'Es wird aus der Software erzeugt: Jede Angabe in der Spalte „berechnet“ kommt aus dem Modul, jede in der Spalte „erwartet“ ist von Hand eingetragen, mit der Grundlage daneben.', 'Firmen, Personen, Nummern und Beträge sind erfunden.');
  p('## 1. Ergebnis', '');
  para(ok === all ? `Alle ${ok} Vergleiche stimmen überein.` : `${ok} von ${all} Vergleichen stimmen überein, ${all - ok} weichen ab.`, 'Was das Modul nicht prüft oder nicht kann, steht in Kapitel 12.');
  table(['Gruppe', 'Vergleiche', 'stimmen', 'weichen ab'], groups.map((g) => [g.name, g.all, g.ok, g.all - g.ok || '–']), [1, 2, 3]);
  const dirty = (dir: string) => (git(dir, 'status', '--porcelain') !== '' ? ' mit noch nicht veröffentlichten Änderungen' : '');
  const version = (dir: string) => `Version \`${git(dir, 'log', '-1', '--format=%h')}\`${dirty(dir)} vom ${git(dir, 'log', '-1', '--format=%cd', '--date=format:%d.%m.%Y')}`;
  table(['Stand', ''], [['Modul Kundenrechnungen', version(MODULE)], ['Kern der Software', version(join(ROOT, '.core'))], ['Prüfprogramm der KoSIT', 'Validator 1.6.3, Regeln und Testsuite zu XRechnung 3.0.2 vom 31.08.2026'], ['Automatische Tests', `${tests.pass} erfolgreich, ${tests.fail} fehlgeschlagen`]]);
  p('**Inhalt:** 1 Ergebnis · 2 Pflichtangaben · 3 Beträge und Steuer · 4 Pauschale, Kostendach und Akonto · 5 Ausland und Kleinunternehmen · 6 Zahlteil · 7 E-Rechnung · 8 Zahlungen und Mahnungen · 9 Buchungen · 10 Musterrechnungen · 11 Automatische Tests · 12 Grenzen', '');
  writeFileSync(join(OUT, 'README.md'), text([...out, ...body]));
  console.log(`${ok}/${all} agree; tests ${tests.pass}/${tests.pass + tests.fail}`);
  for (const g of groups) if (g.ok < g.all) console.log('  differs:', g.name, g.all - g.ok);
}
void main().catch((e) => { console.error(e); process.exit(1); });

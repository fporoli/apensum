// Writes docs/payroll/README.md and docs/payroll/beispiele/*: how the payroll module computes, shown on official and
// worked examples. Every "berechnet" comes from the module itself (.core/plugins/payroll), every "erwartet" is written
// here by hand from the source named beside it. A case that differs is shown as differing, never left out.
//
//   npm run core:setup && (cd .core && npm install)
//   cd .core/apps/api && NODE_PATH=./node_modules npx tsx --conditions=source ../../../scripts/payroll-doc.ts
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pain001 } from '../.core/packages/shared/src/pain001';
import { CANTONS } from '../.core/packages/shared/src/worktime';
import { runBookingLines } from '../.core/plugins/payroll/shared/booking';
import { backpayLines, monthsBetween, paidFor } from '../.core/plugins/payroll/shared/backpay';
import { EMPTY_YTD, computeSlip, insuranceDays, type MonthInput, type Slip, type YearToDate } from '../.core/plugins/payroll/shared/compute';
import { correctionsOf, effectiveFacts, withholdingYearOf, type CorrectionRequest } from '../.core/plugins/payroll/shared/corrections';
import { YEAR_PARAMS, paramsFor, referenceAgeMonth } from '../.core/plugins/payroll/shared/params';
import { DEFAULT_SETTINGS, EMPTY_PERSON, STANDARD_WAGE_TYPES, type PayrollSettings, type PersonPayroll } from '../.core/plugins/payroll/shared/payroll';
import { EMPTY_WITHHOLDING_YEAR, addToYear, computeWithholding, statementEntries, statementsOf, type TariffFile, type WithholdingInput } from '../.core/plugins/payroll/shared/withholding';
import { CERTIFICATE_ORDER, SUM_NAMES, certificateOf, payrollAccountOf, yearBasesOf, type YearSlip } from '../.core/plugins/payroll/shared/yearend';
import { payslipPdf } from '../.core/plugins/payroll/api/payslip-pdf';
import { FIELD_LABELS, certificatePdf } from '../.core/plugins/payroll/api/yearend-pdf';
import { tariffOf, tariffYears } from '../.core/plugins/payroll/api/tariffs';

const ROOT = join(__dirname, '..');
const MODULE = join(ROOT, '.core/plugins/payroll');
const OUT = join(ROOT, 'docs/payroll');
mkdirSync(join(OUT, 'beispiele'), { recursive: true });

const KS45 = 'https://www.estv2.admin.ch/dvs/kreisschreiben/dbst-ks-2019-1-045-d-de.pdf';
const FAMZWL = 'https://sozialversicherungen.admin.ch/de/d/6348/download';
const NEW2027 = 'https://sozialesicherheit.ch/de/sozialversicherungen-was-aendert-sich-2027/';

// ---- Writing
const out: string[] = [];
const p = (...s: string[]) => out.push(...s);
/** A paragraph: one sentence per line, joined with a backslash. */
const para = (...sentences: string[]) => p(sentences.join('\\\n'), '');
const table = (head: string[], rows: (string | number)[][], right: number[] = []) => {
  p(`| ${head.join(' | ')} |`, `| ${head.map((_, i) => (right.includes(i) ? '---:' : '---')).join(' | ')} |`);
  for (const r of rows) p(`| ${r.join(' | ')} |`);
  p('');
};
const chf = (x: number) => {
  const [i, d] = Math.abs(x).toFixed(2).split('.');
  return `${x < 0 ? '−' : ''}${i.replace(/\B(?=(\d{3})+(?!\d))/g, '’')}.${d}`;
};
const pct = (x: number) => `${x} %`;
const git = (dir: string, ...a: string[]) => execFileSync('git', ['-C', dir, ...a]).toString().trim();

// ---- Comparing
interface Result { ok: boolean; group: string }
const results: Result[] = [];
const same = (a: number, b: number, tolerance = 0.005) => Math.abs(a - b) <= tolerance;
function verdict(group: string, expected: number, actual: number, tolerance?: number): string {
  const ok = same(expected, actual, tolerance);
  results.push({ ok, group });
  return ok ? '✓' : '**weicht ab**';
}

// ---- The organization and the months of the worked cases
const SETTINGS: PayrollSettings = {
  ...DEFAULT_SETTINGS,
  ahv: { office: 'Ausgleichskasse Muster', member: '000.0000', adminPercent: 2.9 },
  fak: { canton: 'ZH', percent: 1.025, child: 215, education: 268 },
  uvg: { insurer: 'Unfallversicherung Muster', policy: '1', codes: [{ code: 'A1', buPercent: 0.12, nbuPercent: 1.15 }] },
  ktg: { insurer: 'Taggeldversicherung Muster', policy: '2', codes: [{ code: 'K1', employeePercent: 0.5, employerPercent: 0.5 }] },
  bvg: { institution: 'Pensionskasse Muster', contract: '3', plans: [{ id: 'basis', name: 'Basis', employeePercent: 6, employerPercent: 6, coordinated: true }] },
  accounts: { ...DEFAULT_SETTINGS.accounts, expenses: '1091' },
  payout: { iban: 'CH9300762011623852957', bic: '' },
};
const P = paramsFor(2027)!;
const NO_HOURS = { actual: 0, target: 184, overtimePayout: 0, legalOvertime: 0, unpaidLeave: 0 };
const month = (over: Partial<MonthInput> = {}): MonthInput => ({
  month: '2027-03', startDate: '2020-01-01', lastDay: null, birthDate: '1985-06-15', gender: 'male', hours: NO_HOURS, items: [], manual: [], ytd: EMPTY_YTD, ...over,
});
const person = (over: Partial<PersonPayroll> = {}): PersonPayroll => ({ ...EMPTY_PERSON, amount: 8200, uvgCode: 'A1', ktgCode: 'K1', bvgPlan: 'basis', ...over });
const slip = (who: Partial<PersonPayroll>, when: Partial<MonthInput> = {}) => computeSlip(SETTINGS, person(who), month(when), P);
const lineOf = (s: Slip, n: string) => [...s.lines, ...s.employer].find((l) => l.number === n)?.amount ?? 0;
const names = new Map(STANDARD_WAGE_TYPES.map((w) => [w.number, w.names.de]));

interface Check { what: string; why: string; expected: number; actual: number }
function checks(group: string, rows: Check[]) {
  table(['Fall', 'Rechnung von Hand', 'erwartet', 'berechnet', ''], rows.map((r) => [r.what, r.why, chf(r.expected), chf(r.actual), verdict(group, r.expected, r.actual)]), [2, 3]);
}

// ---- Withholding tax: the circular's examples
const ZH = tariffOf(2027, 'ZH')!;
const W: WithholdingInput = {
  canton: 'ZH', tariff: 'A0N', fixedPercent: 0, otherJobs: false, level: 100, regular: 0, thirteenth: 0, irregular: 0,
  days: 30, thirteenthDays: 360, settle: false, year: EMPTY_WITHHOLDING_YEAR,
};
const rateIncome = (over: Partial<WithholdingInput>) => computeWithholding({ ...W, ...over }, ZH).rateIncome;
const jobs = (regular: number, level: number, more: Partial<WithholdingInput> = {}) => rateIncome({ regular, level, otherJobs: true, ...more });

/** The rates the circular's annual examples use (their tariffs are illustrative): yearly income from, rate in %. */
const KS_RATES: Record<string, [number, number][]> = {
  A0: [[30000, 3.2], [34285, 3.9], [60000, 9.5], [65000, 10.4], [68000, 10.9], [72000, 11.5], [73000, 11.7], [78000, 12.4], [80000, 12.7], [95000, 14.4], [97094, 14.6], [104000, 15.4]],
  B0: [[52000, 3], [65000, 5], [95000, 9.3], [114000, 11.7]],
  B1: [[79000, 4.1], [95000, 6.4]],
  C0: [[52000, 7.2], [72000, 11.3], [78000, 12], [79000, 12.1], [79800, 12.2], [80000, 12.3], [114000, 15.3]],
  C1: [[79000, 9.8], [79800, 9.9], [80400, 10]],
};
const KS_FILE: TariffFile = {
  canton: 'GE', year: 2021, validFrom: '2021-01-01', provision: {}, median: 0,
  codes: Object.fromEntries(Object.entries(KS_RATES).map(([k, v]) => [`${k}N`, v.map(([income, rate]) => [Math.floor(income / 12), 0, Math.round(rate * 100)] as [number, number, number])])),
};
interface AnnualMonth { tariff: string; regular: number; thirteenth?: number; thirteenthDays?: number; irregular?: number; days?: number; level?: number; canton?: string }
/** A year month by month as the runs do it, the last one settling: the year's tax of one canton. */
function annualTax(months: AnnualMonth[], canton = 'GE'): number {
  let year = EMPTY_WITHHOLDING_YEAR;
  months.forEach((m, i) => {
    const facts = computeWithholding({
      ...W, canton: m.canton ?? 'GE', tariff: `${m.tariff}N`, regular: m.regular, thirteenth: m.thirteenth ?? 0, thirteenthDays: m.thirteenthDays ?? 360, irregular: m.irregular ?? 0, days: m.days ?? 30,
      otherJobs: m.level !== undefined, level: m.level ?? 100, settle: i === months.length - 1, year,
    }, KS_FILE);
    year = addToYear(year, facts);
  });
  return Math.round(year.filter((x) => x.canton === canton).reduce((t, x) => t + x.tax, 0) * 100) / 100;
}
const times = (n: number, m: AnnualMonth): AnnualMonth[] => Array.from({ length: n }, () => ({ ...m }));

// ---- Corrections of earlier months, over several runs
type Tax = NonNullable<PersonPayroll['withholding']>;
const taxed = (tariff: string, canton = 'ZH'): Tax => ({ tariff, canton, percent: 0, otherJobs: false, totalPercent: 0 });
/** The slip of `m` after the approved ones in `before`, with HR's corrections, as a run computes it. */
function runSlip(m: string, before: YearSlip[], who: Partial<PersonPayroll>, requests: CorrectionRequest[] = [], over: Partial<MonthInput> = {}): Slip {
  const corrections = correctionsOf(requests, before, SETTINGS, (x) => x.slip.taxTerms!, tariffOf);
  const facts = effectiveFacts(before);
  for (const c of corrections) facts.set(c.month, c.new);
  const w = who.withholding;
  return computeSlip(SETTINGS, person(who), month({
    month: m, ytd: { ...EMPTY_YTD, withholding: withholdingYearOf(m.slice(0, 4), facts) }, corrections, tariff: w ? tariffOf(Number(m.slice(0, 4)), w.canton) : null, ...over,
  }), paramsFor(Number(m.slice(0, 4)))!);
}
function runs(from: string, to: string, who: Partial<PersonPayroll>, before: YearSlip[] = []): YearSlip[] {
  const all = [...before];
  for (const m of monthsBetween(from, to)) all.push({ month: m, slip: runSlip(m, all, who) });
  return all;
}
/** What the module proposes for `months` once the pay data are `now`. */
const proposal = (before: YearSlip[], now: Partial<PersonPayroll>, months: string[], over: Partial<MonthInput> = {}) =>
  months.flatMap((m) => backpayLines(m, paidFor(m, before, SETTINGS), paidFor(m, [{ month: m, slip: runSlip(m, [], now, [], over) }], SETTINGS)));
const sumOfLines = (lines: readonly { number: string; amount: number }[], n: string) => lines.filter((l) => l.number === n).reduce((x, l) => x + l.amount, 0);

// ---- The sample year: two invented people, computed month by month as the runs do
interface Sample { name: string; ahv: string; iban: string; address: string; number: string; birthDate: string; gender: string; start: string; pay: PersonPayroll; over: (m: number) => Partial<MonthInput>; from: number }
const ANNA: Sample = {
  name: 'Anna Muster', ahv: '756.1234.5678.97', iban: 'CH9300762011623852957', address: 'Musterstrasse 1, 8000 Zürich', number: '1001', birthDate: '1985-06-15', gender: 'female', start: '2020-01-01', from: 1,
  pay: person({ thirteenth: 'december', costCentre: '200', children: [{ born: '2018-05-04', education: false }, { born: '2011-03-20', education: false }] }),
  over: (m) => ({
    ...(m === 3 ? { items: [{ wageType: '3000', amount: 84.4 }] } : {}),
    ...(m === 6 ? { manual: [{ number: '1400', quantity: null, rate: null, amount: 3000, text: 'Jahresprämie' }] } : {}),
    ...(m === 9 ? { hours: { ...NO_HOURS, target: 176, unpaidLeave: 16 } } : {}),
  }),
};
const LUCA: Sample = {
  name: 'Luca Beispiel', ahv: '756.9217.0769.85', iban: 'CH9300762011623852957', address: 'Beispielweg 2, 8400 Winterthur', number: '1002', birthDate: '1990-02-01', gender: 'male', start: '2027-03-16', from: 3,
  pay: person({ amount: 5900, thirteenth: 'december', costCentre: '300', withholding: { tariff: 'A0N', canton: 'ZH', percent: 0, otherJobs: false } }),
  over: (m) => (m === 5 ? { hours: { ...NO_HOURS, target: 168, overtimePayout: 6 } } : {}),
};
function sampleYear(s: Sample): YearSlip[] {
  const slips: YearSlip[] = [];
  let ytd: YearToDate = { ...EMPTY_YTD };
  for (let m = s.from; m <= 12; m++) {
    const key = `2027-${String(m).padStart(2, '0')}`;
    const one = computeSlip(SETTINGS, s.pay, month({ month: key, startDate: s.start, birthDate: s.birthDate, gender: s.gender, tariff: s.pay.withholding ? ZH : null, ytd, ...s.over(m) }), P);
    const w = one.totals.withholding;
    ytd = {
      alvBase: ytd.alvBase + one.totals.bases.alv, uvgBase: ytd.uvgBase + one.totals.bases.uvg, thirteenthBase: ytd.thirteenthBase + one.totals.thirteenthBase,
      ...(w ? { withholding: addToYear(ytd.withholding ?? EMPTY_WITHHOLDING_YEAR, w) } : {}),
    };
    slips.push({ month: key, slip: one });
  }
  return slips;
}
const slipTable = (s: Slip) => {
  const kind = (l: { quantity: number | null; rate: number | null; number: string }) => (l.rate === null ? '' : ['1000', '1010'].includes(l.number) || Number(l.number) >= 5000 ? (l.number === '1000' ? chf(l.rate) : pct(l.rate)) : chf(l.rate));
  const quantity = (l: { quantity: number | null; number: string }) => (l.quantity === null ? '' : l.number === '1000' ? pct(l.quantity) : chf(l.quantity));
  table(['Lohnart', '', 'Menge / Basis', 'Ansatz', 'Betrag'], [
    ...s.lines.map((l) => [l.number, `${names.get(l.number)}${l.text ? ` (${l.text})` : ''}`, quantity(l), kind(l), chf(l.amount)]),
    ['', '**Bruttolohn**', '', '', `**${chf(s.totals.gross)}**`], ['', '**Nettolohn (Auszahlung)**', '', '', `**${chf(s.totals.net)}**`],
    ...s.employer.map((l) => [l.number, `*${names.get(l.number)}*`, quantity(l), kind(l), `*${chf(l.amount)}*`]),
  ], [2, 3, 4]);
};

/** The module's own test suite: run now, counted from node:test's summary. */
function runTests(): { files: { name: string; tests: string[] }[]; pass: number; fail: number } {
  const dir = join(MODULE, 'test');
  const files = readdirSync(dir).filter((f) => /\.test\.(ts|mjs)$/.test(f)).sort().map((name) => ({
    name, tests: [...readFileSync(join(dir, name), 'utf8').matchAll(/^test\((['"`])(.*?)\1,/gm)].map((m) => m[2]),
  }));
  let log = '';
  try {
    log = execFileSync(process.execPath, ['scripts/plugins.mjs', 'test', 'payroll'], { cwd: join(ROOT, '.core'), env: { PATH: process.env.PATH, HOME: process.env.HOME }, maxBuffer: 1 << 28 }).toString();
  } catch (e) {
    log = String((e as { stdout?: Buffer }).stdout ?? '');
  }
  const section = /plugin payroll: \d+ test files([\s\S]*?)(?=\nplugin [a-z]+: \d+ test files|$)/.exec(log)?.[1] ?? '';
  const count = (word: string) => [...section.matchAll(new RegExp(`^(?:#|ℹ) ${word} (\\d+)`, 'gm'))].reduce((s, m) => s + Number(m[1]), 0);
  return { files, pass: count('pass'), fail: count('fail') };
}

async function main() {
  const tests = runTests();
  if (!tests.pass) throw new Error('the module\'s tests gave no result');
  const version = git(MODULE, 'rev-parse', '--short', 'HEAD');
  const dirty = git(MODULE, 'status', '--porcelain');

  // ---- Body first, the summary needs its results
  p('## 3. Offizielle Rechenbeispiele der Quellensteuer', '');
  para(`Die Eidgenössische Steuerverwaltung (ESTV) rechnet im [Kreisschreiben Nr. 45](${KS45}) Beispiele vor.`,
    'Die Spalte «amtlich» ist aus dem Kreisschreiben abgeschrieben, die Spalte «berechnet» kommt aus dem Lohnmodul.',
    'Eine Abweichung würde als solche gezeigt.');

  p('### 3.1 Monatsmodell: satzbestimmendes Einkommen', '');
  const official = (group: string, rows: [string, string, number, number, number?][], unit = 'satzbestimmend') =>
    table(['Ziffer', 'Beispiel', `amtlich (${unit})`, 'berechnet', ''], rows.map(([z, w, e, a, t]) => [z, w, chf(e), chf(a), verdict(group, e, a, t)]), [2, 3]);
  official('Quellensteuer: Monatsmodell', [
    ['6.4 / 1', 'Zwei Stellen, F. AG: 4’500 bei 50 %', 9000, jobs(4500, 50)],
    ['6.4 / 1', 'Zwei Stellen, K. AG: 4’000 bei 50 %', 8000, jobs(4000, 50)],
    ['6.4 / 2', 'Pensum der anderen Stelle unbekannt, M. AG: 4’500 bei 50 %', 9000, jobs(4500, 50)],
    ['6.4 / 2', 'Pensum der anderen Stelle unbekannt, T. AG: 4’400 bei 40 %', 11000, jobs(4400, 40)],
    ['6.4 / 3', 'Gesamtpensum 90 % bekannt, M. AG: 4’500 bei 50 %', 8100, jobs(4500, 50, { totalLevel: 90 })],
    ['6.4 / 3', 'Gesamtpensum 90 % bekannt, T. AG: 4’400 bei 40 %', 9900, jobs(4400, 40, { totalLevel: 90 })],
    ['6.4 / 4', 'G. AG: 4’550 bei 70 % und Bonus 2’000', 8500, jobs(4550, 70, { irregular: 2000 })],
    ['6.4 / 4', 'H. AG: 1’200 bei 30 %', 4000, jobs(1200, 30)],
    ['6.4 / 5', 'Z. AG: 3’400 bei 60 % (amtlich auf Franken gerundet)', 5667, jobs(3400, 60), 0.5],
    ['6.4 / 5', 'J. AG: Stundenlohn, 1’050 für 35 von 182 Stunden', 5460, jobs(1050, (35 / 182) * 100), 0.5],
    ['6.4 / 7', 'Stelle im Ausland, Gesamtpensum 70 % bekannt: 4’500 bei 50 %', 6300, jobs(4500, 50, { totalLevel: 70 })],
    ['6.5 / 2', 'R. AG: Stundenlohn, 1’540 für 70 von 182 Stunden', 4004, jobs(1540, (70 / 182) * 100), 0.5],
    ['6.6 / 1', 'Austritt am 16.: 3’500, dazu 1’000 Ferien und 5’000 Abgangsentschädigung', 12562.5, rateIncome({ regular: 3500, irregular: 6000, days: 16 })],
    ['6.6 / 2', 'M. AG: 2’600 bei 50 %', 5200, jobs(2600, 50)],
    ['6.6 / 2', 'C. AG: Austritt am 15. März, 40 %, Gesamtpensum 90 % bekannt', 9500, jobs(1000, 40, { totalLevel: 90, days: 15, thirteenth: 416.67, thirteenthDays: 75, irregular: 500 }), 0.5],
    ['6.6 / 6', 'Austritt am 15. Dezember mit 13. Monatslohn 5’750', 12000, rateIncome({ regular: 3000, thirteenth: 5750, days: 15, thirteenthDays: 345 })],
    ['6.6 / 7', 'Vom 1. April bis 15. Oktober mit 13. Monatslohn 3’250', 12000, rateIncome({ regular: 3000, thirteenth: 3250, days: 15, thirteenthDays: 195 })],
  ]);
  p('Nicht nachgerechnet, weil die Software den Fall nicht kennt (Kapitel 7):', '',
    '- 6.3 und 6.6 / 3 bis 5: 13. Monatslohn halb- oder vierteljährlich ausbezahlt.',
    '- 6.4 / 6, 8 und 9: zwei Verträge beim gleichen Arbeitgeber, Rente neben dem Lohn, Nebenamt ohne Pensum.',
    '- 6.5 / 1, 3 bis 6 und die P. AG in 6.5 / 2: Stunden- und Tageslöhne, die auf 180 Stunden oder 21.667 Tage umgerechnet werden.',
    '- 6.7: im Ausland geleistete Arbeitstage.', '');

  p('### 3.2 Tage im Ein- und Austrittsmonat', '');
  para('Ziffer 6.6 zählt jeden Monat zu 30 Tagen und nennt die Spezialfälle einzeln.');
  const days: [string, 'Eintritt' | 'Austritt', number][] = [
    ['2023-03-31', 'Eintritt', 1], ['2023-03-30', 'Eintritt', 1], ['2023-03-29', 'Eintritt', 2], ['2024-02-29', 'Eintritt', 1], ['2024-02-28', 'Eintritt', 1], ['2023-02-28', 'Eintritt', 1], ['2023-02-27', 'Eintritt', 4],
    ['2023-03-31', 'Austritt', 30], ['2023-03-30', 'Austritt', 30], ['2023-03-29', 'Austritt', 29], ['2024-02-29', 'Austritt', 30], ['2024-02-28', 'Austritt', 30], ['2023-02-28', 'Austritt', 30], ['2023-02-27', 'Austritt', 27],
  ];
  table(['', 'Datum', 'amtlich (Tage)', 'berechnet', ''], days.map(([d, kind, n]) => {
    const got = kind === 'Eintritt' ? insuranceDays(d.slice(0, 7), d, null) : insuranceDays(d.slice(0, 7), null, d);
    return [kind, `${d.slice(8)}.${d.slice(5, 7)}.${d.slice(0, 4)}`, n, got, verdict('Quellensteuer: Tage im Ein- und Austrittsmonat', n, got)];
  }), [2, 3]);

  p('### 3.3 Jahresmodell (FR, GE, TI, VD, VS): Steuer des ganzen Jahres', '');
  para('Das Lohnmodul zieht während des Jahres nach dem Monatslohn ab und gleicht im Dezember oder im letzten Monat auf das Jahr aus.',
    'Das Kreisschreiben lässt das ausdrücklich zu (Ziffer 7.2); darum wird hier die Steuer des ganzen Jahres verglichen, nicht der einzelne Monat.',
    'Verwendet werden die Steuersätze, die das Kreisschreiben in seinen Beispielen nennt, nicht die Tarife eines Kantons.');
  official('Quellensteuer: Jahresmodell', [
    ['7.3.1 / 1', '12 × 5’000', 5700, annualTax(times(12, { tariff: 'A0', regular: 5000 }))],
    ['7.3.1 / 2', '12 × 5’000 und 13. Monatslohn', 6760, annualTax([...times(11, { tariff: 'A0', regular: 5000 }), { tariff: 'A0', regular: 5000, thirteenth: 5000 }])],
    ['7.3.1 / 4', 'Lohn steigt: 4 × 5’000, 6 × 6’000, 2 × 8’000', 8280, annualTax([...times(4, { tariff: 'A0', regular: 5000 }), ...times(6, { tariff: 'A0', regular: 6000 }), ...times(2, { tariff: 'A0', regular: 8000 })])],
    ['7.3.1 / 5', '13. Monatslohn und Bonus 8’000 im April', 8541, annualTax([...times(3, { tariff: 'A0', regular: 5000 }), { tariff: 'A0', regular: 5000, irregular: 8000 }, ...times(7, { tariff: 'A0', regular: 5000 }), { tariff: 'A0', regular: 5000, thirteenth: 5000 }])],
    ['7.3.2 / 1', 'Zwei Stellen zu 50 %, 13 × 3’000', 4836, annualTax([...times(11, { tariff: 'A0', regular: 3000, level: 50 }), { tariff: 'A0', regular: 3000, thirteenth: 3000, level: 50 }])],
    ['7.3.2 / 2', 'Zwei Stellen zu 50 %, Arbeitgeber 2: 13 × 4’000', 8008, annualTax([...times(11, { tariff: 'A0', regular: 4000, level: 50 }), { tariff: 'A0', regular: 4000, thirteenth: 4000, level: 50 }])],
    ['7.3.2 / 3', 'Arbeitgeber 1: 12 × 2’000 bei 70 %', 936, annualTax(times(12, { tariff: 'A0', regular: 2000, level: 70 }))],
    ['7.3.2 / 3', 'Arbeitgeber 2: 12 × 500 bei 20 %', 192, annualTax(times(12, { tariff: 'A0', regular: 500, level: 20 }))],
    ['7.3.4', 'Drei Einsätze von 15, 20 und 18 Tagen, Bonus 2’000 (amtlich auf Franken gerundet)', 2336, annualTax([{ tariff: 'A0', regular: 5000, days: 15 }, { tariff: 'A0', regular: 6000, days: 20 }, { tariff: 'A0', regular: 3000, irregular: 2000, days: 18 }]), 1],
    ['7.4 / 3', 'Arbeitgeber 1: Januar bis April mit anteiligem 13. Monatslohn', 2253.35, annualTax([...times(3, { tariff: 'A0', regular: 5000 }), { tariff: 'A0', regular: 5000, thirteenth: 1666.65, thirteenthDays: 120 }]), 0.05],
  ], 'Steuer im Jahr');
  para('Nicht nachgerechnet: 7.3.1 / 3 (13. Monatslohn halbjährlich) und das Beispiel in 7.3.3 (Stundenlohn, wöchentlich ausbezahlt).');
  p('**Wechsel des Tarifs während des Jahres** (Heirat, Scheidung, Geburt, Erwerbstätigkeit des Ehepartners; Ziffer 7.4):', '');
  official('Quellensteuer: Tarifwechsel im Jahresmodell', [
    ['7.4 / 1', 'Heirat im Mai, A0 zu B0', 4600, annualTax([...times(5, { tariff: 'A0', regular: 5000 }), ...times(6, { tariff: 'B0', regular: 5000 }), { tariff: 'B0', regular: 5000, thirteenth: 5000 }])],
    ['7.4 / 2', 'Scheidung im August, B0 zu A0', 4600, annualTax([...times(8, { tariff: 'B0', regular: 5000 }), ...times(3, { tariff: 'A0', regular: 5000 }), { tariff: 'A0', regular: 5000, thirteenth: 5000 }])],
    ['7.4 / 3', 'Arbeitgeber 2: Eintritt im Mai, ab Juni B0', 2436.65, annualTax([{ tariff: 'A0', regular: 5000 }, ...times(6, { tariff: 'B0', regular: 5000 }), { tariff: 'B0', regular: 5000, thirteenth: 3333.35, thirteenthDays: 240 }]), 0.05],
    ['7.4 / 4', 'Heirat im Mai, Geburt im Oktober, Bonus 30’000 im Februar', 11205, annualTax([{ tariff: 'A0', regular: 5000 }, { tariff: 'A0', regular: 5000, irregular: 30000 }, ...times(3, { tariff: 'A0', regular: 5000 }), ...times(5, { tariff: 'B0', regular: 5000 }), { tariff: 'B1', regular: 5000 }, { tariff: 'B1', regular: 5000, thirteenth: 5000 }])],
    ['7.4 / 5', 'Ehepartner nimmt im September Arbeit auf, B0 zu C0', 2232, annualTax([...times(9, { tariff: 'B0', regular: 4000 }), ...times(2, { tariff: 'C0', regular: 4000 }), { tariff: 'C0', regular: 4000, thirteenth: 4000 }])],
    ['7.4 / 6', 'Geburt im August, Ehepartner hört im Oktober auf, C0 zu C1 zu B1', 7801.8, annualTax([...times(7, { tariff: 'C0', regular: 6000 }), { tariff: 'C0', regular: 6200 }, ...times(2, { tariff: 'C1', regular: 6200 }), { tariff: 'B1', regular: 6200 }, { tariff: 'B1', regular: 6200, thirteenth: 6000 }])],
    ['7.4 / 7', 'Lohnerhöhung im Juli, ab Oktober C0', 14526, annualTax([...times(6, { tariff: 'B0', regular: 8000 }), ...times(3, { tariff: 'B0', regular: 11000 }), ...times(3, { tariff: 'C0', regular: 11000 })])],
    ['7.4 / 8', 'Heirat im April, Lohnerhöhung im September', 9936, annualTax([...times(4, { tariff: 'A0', regular: 6000 }), ...times(4, { tariff: 'C0', regular: 6000 }), ...times(4, { tariff: 'C0', regular: 8000 })])],
    ['7.4 / 9', 'Kind wird im September volljährig, C1 zu C0', 8452.2, annualTax([...times(9, { tariff: 'C1', regular: 6200 }), ...times(2, { tariff: 'C0', regular: 6000 }), { tariff: 'C0', regular: 6000, thirteenth: 6000 }])],
  ], 'Steuer im Jahr');
  para('Jeder Monat wird mit dem Tarif besteuert, der damals galt, zum Satz des ganzen Jahreseinkommens.');
  p('**Wechsel des Kantons während des Jahres** (Ziffer 8): verglichen wird die Steuer des neuen Kantons.', '');
  const moved = (from: string): AnnualMonth[] => [{ tariff: 'A0', regular: 5000, canton: from }, { tariff: 'A0', regular: 5000, irregular: 30000, canton: from }, ...times(6, { tariff: 'A0', regular: 5000, canton: from }),
    ...times(3, { tariff: 'A0', regular: 5000, canton: 'TI' }), { tariff: 'A0', regular: 5000, thirteenth: 5000, canton: 'TI' }];
  official('Quellensteuer: Kantonswechsel', [
    ['8.3', 'Umzug von Bern ins Tessin im August, Steuer Tessin September bis Dezember', 2600, annualTax(moved('BE'), 'TI')],
  ], 'Steuer im neuen Kanton');

  p('### 3.4 Tarife der Kantone', '');
  const year = Math.max(...tariffYears());
  const files = CANTONS.map((c) => tariffOf(year, c)).filter((f): f is TariffFile => !!f);
  para(`Die Steuersätze stammen unverändert aus den Tarifdateien der ESTV für ${year}: ${files.length} Kantone, ${files.reduce((s, f) => s + Object.keys(f.codes).length, 0).toString().replace(/\B(?=(\d{3})+$)/g, '’')} Tarifcodes.`,
    'Fehlt die Datei eines Kantons oder ein Tarifcode, rechnet das Modul keine Steuer, und der Lohnlauf kann nicht freigegeben werden.');
  const at = (c: string, code: string, income: number) => computeWithholding({ ...W, canton: c, tariff: code, regular: income }, tariffOf(year, c));
  p(`Stichproben für den Vergleich mit dem Tarifrechner des Kantons (Tarif A0N, ohne Kirchensteuer; im Jura A0Y, weil es den Tarif A dort nur mit Kirchensteuer gibt; ${year}):`, '');
  table(['Kanton', '5’000', '7’500', '10’000'], CANTONS.map((c) => [c, ...[5000, 7500, 10000].map((i) => { const f = at(c, c === 'JU' ? 'A0Y' : 'A0N', i); return f.missing ? 'kein Tarif' : `${chf(f.tax)} (${f.percent.toFixed(2)} %)`; })]), [1, 2, 3]);

  // ---- Rules
  p('## 4. Regeln mit Rechnung von Hand', '');
  para('Wenn nichts anderes steht: März 2027, Monatslohn 8’200, geboren 1985, Kanton Zürich.',
    `Die Sätze der Versicherungen sind Beispiele: NBU 1.15 %, BU 0.12 %, Krankentaggeld je 0.5 %, Pensionskasse je 6 % des koordinierten Lohns, Familienausgleichskasse 1.025 %, Kinderzulage 215, Ausbildungszulage 268.`,
    'Jede Zeile wird auf 5 Rappen gerundet.');
  const base = slip({});
  p('### 4.1 Sozialversicherungen', '');
  checks('Sozialversicherungen', [
    { what: 'AHV/IV/EO', why: '8’200 × 5.3 %', expected: -434.6, actual: lineOf(base, '5000') },
    { what: 'ALV', why: '8’200 × 1.1 %', expected: -90.2, actual: lineOf(base, '5010') },
    { what: 'Nichtberufsunfall', why: '8’200 × 1.15 %', expected: -94.3, actual: lineOf(base, '5020') },
    { what: 'Krankentaggeld', why: '8’200 × 0.5 %', expected: -41, actual: lineOf(base, '5030') },
    { what: 'BVG, 13 Monatslöhne', why: '(92’160 − 26’880) ÷ 12 = 5’440, davon 6 %', expected: -326.4, actual: lineOf(slip({ thirteenth: 'december' }), '5040') },
    { what: 'BVG, Lohn unter der Eintrittsschwelle', why: '1’900 × 12 = 22’800, unter 23’040', expected: 0, actual: lineOf(slip({ amount: 1900 }), '5040') },
    { what: 'BVG, kleinster koordinierter Lohn', why: '2’000 × 12 = 24’000, abzüglich 26’880 unter 3’840, also 3’840 ÷ 12 × 6 %', expected: -19.2, actual: lineOf(slip({ amount: 2000 }), '5040') },
    { what: 'Verwaltungskosten AHV (Arbeitgeber)', why: '8’200 × 10.6 % × 2.9 % = 25.21', expected: 25.2, actual: lineOf(base, '6005') },
    { what: 'Familienausgleichskasse (Arbeitgeber)', why: '8’200 × 1.025 %', expected: 84.05, actual: lineOf(base, '6020') },
    { what: 'Berufsunfall (Arbeitgeber)', why: '8’200 × 0.12 % = 9.84', expected: 9.85, actual: lineOf(base, '6030') },
  ]);
  p('### 4.2 Höchstbeträge und Alter', '');
  const used = { ...EMPTY_YTD, alvBase: 36050, uvgBase: 37050 };
  const topped = slip({ amount: 20000 }, { ytd: used });
  checks('Höchstbeträge und Alter', [
    { what: 'ALV-Basis am Höchstbetrag', why: '148’200 × 3 ÷ 12 = 37’050, davon 36’050 schon abgerechnet', expected: 1000, actual: topped.totals.bases.alv },
    { what: 'UVG-Basis am Höchstbetrag', why: '37’050 schon abgerechnet', expected: 0, actual: topped.totals.bases.uvg },
    { what: 'AHV-Basis ohne Höchstbetrag', why: 'ganzer Lohn', expected: 20000, actual: topped.totals.bases.ahv },
    { what: 'AHV-Basis nach dem Referenzalter', why: '8’200 − 1’400 Freibetrag (geboren Mai 1962, Juni 2027)', expected: 6800, actual: slip({}, { month: '2027-06', birthDate: '1962-05-10' }).totals.bases.ahv },
    { what: 'ALV nach dem Referenzalter', why: 'keine Beiträge', expected: 0, actual: slip({}, { month: '2027-06', birthDate: '1962-05-10' }).totals.bases.alv },
    { what: 'AHV im Monat des Referenzalters', why: 'noch ohne Freibetrag (Mai 2027)', expected: 8200, actual: slip({}, { month: '2027-05', birthDate: '1962-05-10' }).totals.bases.ahv },
    { what: 'Jugendliche, 17. Geburtstag 2027', why: 'Beiträge erst ab 1. Januar 2028', expected: 0, actual: slip({ amount: 1200 }, { birthDate: '2010-02-01' }).totals.bases.ahv },
    { what: 'Jugendliche, 17. Geburtstag 2026', why: 'Beiträge ab 1. Januar 2027', expected: 1200, actual: slip({ amount: 1200 }, { birthDate: '2009-12-31' }).totals.bases.ahv },
  ]);
  p('Referenzalter der Übergangsjahrgänge (AHV 21):', '');
  table(['Geboren', 'Geschlecht', 'Referenzalter erreicht im'], [['1960-05-10', 'female'], ['1961-05-10', 'female'], ['1962-05-10', 'female'], ['1963-05-10', 'female'], ['1964-05-10', 'female'], ['1962-05-10', 'male']]
    .map(([b, g]) => [`${b.slice(5, 7)}.${b.slice(0, 4)}`, g === 'female' ? 'Frau' : 'Mann', (referenceAgeMonth(b, g) ?? '').split('-').reverse().join('.')]));
  p('### 4.3 Familienzulagen', '');
  para(`Anspruch bis zum Ende des Monats, in dem das Kind 16 wird, in Ausbildung vom Monat des 15. bis zum Ende des Monats des 25. Geburtstags (Art. 3 FamZG).`,
    `Bei Ein- und Austritt im Monat ein Dreissigstel pro Tag, auf 5 Rappen aufgerundet: 7.20 bei 215, 8.95 bei 268 ([Wegleitung FamZWL](${FAMZWL}), Rz. 510 bis 512).`);
  const kid = (born: string, education = false) => ({ children: [{ born, education }] });
  checks('Familienzulagen', [
    { what: '16. Geburtstag am 20. März, Abrechnung März', why: 'ganzer Monat', expected: 215, actual: lineOf(slip(kid('2011-03-20')), '3500') },
    { what: '16. Geburtstag am 20. März, Abrechnung April', why: 'kein Anspruch mehr', expected: 0, actual: lineOf(slip(kid('2011-03-20'), { month: '2027-04' }), '3500') },
    { what: 'In Ausbildung, 25. Geburtstag im März, Abrechnung März', why: 'ganzer Monat', expected: 268, actual: lineOf(slip(kid('2002-03-20', true)), '3510') },
    { what: 'In Ausbildung, 25. Geburtstag im März, Abrechnung April', why: 'kein Anspruch mehr', expected: 0, actual: lineOf(slip(kid('2002-03-20', true), { month: '2027-04' }), '3510') },
    { what: 'Geburt am 31. März', why: 'ganzer Geburtsmonat', expected: 215, actual: lineOf(slip(kid('2027-03-31')), '3500') },
    { what: 'Eintritt am 16. März', why: '15 Tage × 7.20', expected: 108, actual: lineOf(slip(kid('2018-01-01'), { startDate: '2027-03-16' }), '3500') },
    { what: 'Austritt am 10. März, in Ausbildung', why: '10 Tage × 8.95', expected: 89.5, actual: lineOf(slip(kid('2008-01-01', true), { lastDay: '2027-03-10' }), '3510') },
    { what: 'Austritt am 28. Februar', why: 'ganzer Monat', expected: 215, actual: lineOf(slip(kid('2018-01-01'), { month: '2027-02', lastDay: '2027-02-28' }), '3500') },
  ]);
  p('### 4.4 Lohn', '');
  const hours = (over: Partial<typeof NO_HOURS>) => ({ hours: { ...NO_HOURS, ...over } });
  const hourly = slip({ salaryType: 'hourly', amount: 32.5, holidayPercent: 8.33 }, hours({ actual: 40, target: 0 }));
  checks('Lohn', [
    { what: 'Pensum 60 %', why: '8’200 × 60 %', expected: 4920, actual: lineOf(slip({ percent: 60 }), '1000') },
    { what: 'Eintritt am 15. Februar', why: '8’200 × 14 ÷ 28', expected: 4100, actual: lineOf(slip({}, { month: '2027-02', startDate: '2027-02-15' }), '1000') },
    { what: 'Stundenlohn', why: '40 × 32.50', expected: 1300, actual: lineOf(hourly, '1005') },
    { what: 'Ferienentschädigung', why: '1’300 × 8.33 % = 108.29', expected: 108.3, actual: lineOf(hourly, '1010') },
    { what: '13. Monatslohn im Dezember', why: '12 × 8’200 ÷ 12', expected: 8200, actual: lineOf(slip({ thirteenth: 'december' }, { month: '2027-12', ytd: { ...EMPTY_YTD, thirteenthBase: 11 * 8200 } }), '1300') },
    { what: '13. Monatslohn bei Austritt Ende Juni', why: '6 × 8’200 ÷ 12', expected: 4100, actual: lineOf(slip({ thirteenth: 'december' }, { month: '2027-06', lastDay: '2027-06-30', ytd: { ...EMPTY_YTD, thirteenthBase: 5 * 8200 } }), '1300') },
    { what: '13. Monatslohn monatlich', why: '8’200 ÷ 12 = 683.33', expected: 683.35, actual: lineOf(slip({ thirteenth: 'monthly' }), '1300') },
    { what: 'Überstunden, 4 von 184 Sollstunden', why: '4 × 8’200 ÷ 184 = 178.26', expected: 178.25, actual: lineOf(slip({}, hours({ overtimePayout: 4 })), '1200') },
    { what: 'Überzeit, 2 Stunden mit 25 % Zuschlag', why: '2 × 8’200 ÷ 184 × 1.25 = 111.41', expected: 111.4, actual: lineOf(slip({}, hours({ legalOvertime: 2 })), '1250') },
    { what: 'Unbezahlter Urlaub, 8 Stunden', why: '8 × 8’200 ÷ 184 = 356.52', expected: -356.5, actual: lineOf(slip({}, hours({ unpaidLeave: 8 })), '2000') },
  ]);

  p('### 4.5 Nachzahlung und Rückforderung', '');
  para('Ein freigegebener Monat wird nicht mehr geändert.', 'Was darin zu wenig oder zu viel bezahlt wurde, kommt in den laufenden Lohnlauf und wird dort abgerechnet (Realisierungsprinzip).',
    'Apensum rechnet die früheren Monate mit den heutigen Lohndaten nochmals und schlägt die Differenz vor; die Personalabteilung prüft und speichert sie.');
  const JanFeb = ['2027-01', '2027-02'];
  const paid = runs('2027-01', '2027-02', {});
  const raise = proposal(paid, { amount: 8500 }, JanFeb);
  const raised = slip({ amount: 8500 }, { manual: raise });
  const lowered = proposal(paid, { amount: 8000 }, JanFeb);
  const child = proposal(paid, { children: [{ born: '2027-01-10', education: false }] }, JanFeb);
  const hourlyPay = { salaryType: 'hourly' as const, amount: 32.5 };
  const lateHours = proposal([{ month: '2027-02', slip: slip(hourlyPay, { month: '2027-02', ...hours({ actual: 100, target: 0 }) }) }], hourlyPay, ['2027-02'], hours({ actual: 110, target: 0 }));
  const small = { amount: 5000, withholding: taxed('A0N') };
  const smallPaid = runs('2027-01', '2027-02', small);
  const smallRaise = proposal(smallPaid, { ...small, amount: 5300 }, JanFeb);
  const smallRaised = runSlip('2027-03', smallPaid, { ...small, amount: 5300 }, [], { manual: smallRaise });
  checks('Nachzahlung und Rückforderung', [
    { what: 'Lohn ab Januar 8’500 statt 8’200, erfasst im März', why: '2 × 300', expected: 600, actual: sumOfLines(raise, '1000') },
    { what: 'AHV/IV/EO im März auf Lohn und Nachzahlung', why: '(8’500 + 600) × 5.3 %', expected: -482.3, actual: lineOf(raised, '5000') },
    { what: 'BVG im März: ohne die Nachzahlung', why: '(92’160 − 26’880) ÷ 12 × 6 %', expected: -326.4, actual: lineOf(raised, '5040') },
    { what: 'Lohn ab Januar 8’000 statt 8’200', why: '2 × −200', expected: -400, actual: sumOfLines(lowered, '1000') },
    { what: 'Kind, geboren am 10. Januar, gemeldet im März', why: '2 × 215', expected: 430, actual: sumOfLines(child, '3500') },
    { what: 'Februar: 110 statt 100 Stunden gemeldet', why: '10 × 32.50', expected: 325, actual: sumOfLines(lateHours, '1005') },
    { what: 'Quellensteuer auf Lohn und Nachzahlung, 5’300 statt 5’000 ab Januar', why: '(5’300 + 600) × 6.40 % (ZH, A0N, 5’900)', expected: -377.6, actual: lineOf(smallRaised, '5050') },
    { what: 'Zweiter Vorschlag nach der Freigabe', why: 'nichts mehr offen', expected: 0, actual: proposal([...paid, { month: '2027-03', slip: raised }], { amount: 8500 }, JanFeb).reduce((x, l) => x + l.amount, 0) },
  ]);
  para('Beiträge werden zu den Sätzen und Höchstbeträgen des laufenden Monats abgerechnet.',
    'Für die Quellensteuer gilt ein neuer Anspruch (Lohnerhöhung, Kind) als aperiodisch, nur verspätet gemeldete Stunden als periodisch.',
    'Deckt der Lohn des Monats eine Rückforderung nicht, lässt sich der Lauf nicht freigeben; sie ist auf mehrere Monate zu verteilen.');

  p('### 4.6 Korrektur der Quellensteuer früherer Monate', '');
  para(`Galt in einem freigegebenen Monat ein falscher Tarif, ein falscher Kanton oder eine falsche Steuerpflicht, darf der Arbeitgeber selbst korrigieren, bis zum 31. März des Folgejahres ([Kreisschreiben Nr. 45](${KS45}), Ziffer 9.4; Fälle nach den Swissdec-Richtlinien ELM 5.0, Ziffer 9.9.1).`,
    'Jeder Monat wird mit den Tarifen seines Jahres neu gerechnet; die Differenz steht im laufenden Lohnlauf als Lohnart 5051.',
    'Lohn in allen Fällen 5’000 im Monat; ein positiver Betrag geht an die Person zurück.');
  const five = (w: Tax | null) => ({ amount: 5000, withholding: w });
  const wrong = runs('2027-02', '2027-03', five(taxed('A0N')));
  const ask = (months: string[], withholding: Tax | null): CorrectionRequest[] => months.map((m) => ({ month: m, withholding }));
  const FebMar = ['2027-02', '2027-03'];
  const married = runSlip('2027-04', wrong, five(taxed('B0N')), ask(FebMar, taxed('B0N')));
  const otherCanton = runSlip('2027-04', wrong, five(taxed('A0N', 'AG')), ask(['2027-03'], taxed('A0N', 'AG')));
  const free = runSlip('2027-04', wrong, five(null), ask(FebMar, null));
  const due = runSlip('2027-04', runs('2027-02', '2027-03', five(null)), five(taxed('A0N')), ask(['2027-03'], taxed('A0N')));
  const lastYear = runSlip('2027-02', runs('2026-12', '2027-01', five(taxed('A0N'))), five(taxed('B0N')), ask(['2026-12'], taxed('B0N')));
  const again = runSlip('2027-05', [...wrong, { month: '2027-04', slip: married }], five(taxed('B1N')), ask(['2027-03'], taxed('B1N')));
  const geneva = runs('2026-01', '2026-12', five(taxed('A0N', 'GE')));
  const genevaFixed = runSlip('2027-01', geneva, five(taxed('B0N', 'GE')), ask(monthsBetween('2026-07', '2026-12'), taxed('B0N', 'GE')));
  const stOf = (s: Slip) => statementsOf(statementEntries('x', s), (c) => tariffOf(2027, c)!.provision.PEL);
  const cantonTax = (s: Slip, c: string) => stOf(s).find((x) => x.canton === c)?.tax ?? 0;
  const difference = (s: Slip) => sumOfLines(s.lines, '5051');
  checks('Korrektur der Quellensteuer', [
    { what: 'Heirat im Januar, gemeldet im April: Februar und März mit B0N statt A0N', why: '2 × (264.00 − 148.00)', expected: 232, actual: difference(married) },
    { what: '… Abrechnung ZH im April: April neu, Februar und März storniert und neu', why: '148 − 264 + 148 − 264 + 148', expected: -84, actual: cantonTax(married, 'ZH') },
    { what: '… Bezugsprovision ZH auf dem Saldo', why: '−84.00 × 2 %, auf 5 Rappen', expected: -1.7, actual: stOf(married)[0].provision },
    { what: 'März: Kanton AG statt ZH, Differenz für die Person', why: '264.00 − 295.00', expected: -31, actual: difference(otherCanton) },
    { what: '… Abrechnung ZH: nur das Storno', why: '−264.00', expected: -264, actual: cantonTax(otherCanton, 'ZH') },
    { what: '… Abrechnung AG: April und März', why: '2 × 295.00', expected: 590, actual: cantonTax(otherCanton, 'AG') },
    { what: 'Februar und März gar nicht quellensteuerpflichtig', why: '2 × 264.00', expected: 528, actual: difference(free) },
    { what: 'März doch quellensteuerpflichtig', why: '264.00 nachbelastet', expected: -264, actual: difference(due) },
    { what: 'Dezember 2026, korrigiert im Februar 2027: Tarife 2026', why: '276.00 − 150.50', expected: 125.5, actual: difference(lastYear) },
    { what: 'Zweite Korrektur des März, B1N statt B0N: Ausgangspunkt ist die erste', why: '148.00 − 66.00', expected: 82, actual: difference(again) },
    { what: 'Jahresmodell (GE), 2026 ab Juli B0N statt A0N, korrigiert im Januar 2027', why: '12 × 381.00 − (6 × 381.00 + 6 × 8.50)', expected: 2235, actual: difference(genevaFixed) },
  ]);
  para('Die Abrechnung für den Kanton zeigt jeden korrigierten Monat zweimal: die gemeldeten Werte mit negativem Vorzeichen und die richtigen.', 'Beim ersten Fall sieht sie im April so aus:');
  table(['Monat', '', 'Tarif', 'Quellensteuerpflichtiger Lohn', 'Satzbestimmend', 'Quellensteuer'], stOf(married)[0].rows.map((x) =>
    [(x.month ?? '2027-04').split('-').reverse().join('/'), x.entry === 'old' ? 'Storno' : x.entry === 'new' ? 'Neu' : '', x.tariff, chf(x.base), chf(x.rateIncome), chf(x.tax)]), [3, 4, 5]);
  para('Nach dem 31. März des Folgejahres nimmt Apensum eine Korrektur nur an, wenn bestätigt ist, dass der Kanton einverstanden ist.',
    'Swissdec hat zu solchen Korrekturen eigene Rechenbeispiele (Richtlinien ELM 5.0, Anhang 1); damit sind diese Fälle noch nicht verglichen.');

  // ---- Samples
  p('## 5. Ein ganzes Lohnjahr mit allen Belegen', '');
  para('Zwei erfundene Personen, Monat für Monat gerechnet wie im Lohnlauf.', 'Namen, Adressen, AHV-Nummern und Konten sind Muster.');
  const org = 'Muster AG';
  const years: { s: Sample; slips: YearSlip[] }[] = [];
  for (const s of [ANNA, LUCA]) {
    const slips = sampleYear(s);
    years.push({ s, slips });
    const id = s.name.replace(' ', '-');
    const pdfs: string[] = [];
    for (const m of ['2027-03', '2027-12']) {
      const one = slips.find((x) => x.month === m)!;
      const file = `Lohnabrechnung-${m}-${id}.pdf`;
      writeFileSync(join(OUT, 'beispiele', file), await payslipPdf(one.slip, { month: m, payDate: `${m}-25`, organization: org, person: s.name, personnelNumber: s.number, ahvNumber: s.ahv, iban: s.iban, draft: false }, STANDARD_WAGE_TYPES as never, 'de'));
      pdfs.push(`[Lohnabrechnung ${m.slice(5)}/2027](beispiele/${file})`);
    }
    const cert = certificateOf(2027, slips, SETTINGS, s.start, null);
    const file = `Lohnausweis-2027-${id}.pdf`;
    writeFileSync(join(OUT, 'beispiele', file), await certificatePdf(cert, { organization: org, organizationAddress: 'Musterplatz 1, 8001 Zürich', person: s.name, personAddress: s.address, ahvNumber: s.ahv, issuedOn: '2028-01-15', draft: false }, 'de'));
    pdfs.push(`[Lohnausweis 2027](beispiele/${file})`);

    p(`### 5.${years.length} ${s.name}`, '');
    if (s === ANNA) para('Monatslohn 8’200 mit 13. Monatslohn im Dezember, zwei Kinder (eines wird im März 16), Spesen im März, Prämie 3’000 im Juni, 16 Stunden unbezahlter Urlaub im September.');
    else para('Monatslohn 5’900 mit 13. Monatslohn im Dezember, Eintritt am 16. März, Quellensteuer Kanton Zürich mit Tarif A0N, 6 Überstunden im Mai ausbezahlt.');
    p(`Als PDF, wie die Person sie erhält: ${pdfs.join(', ')}.`, '');
    for (const m of ['2027-03', '2027-12']) {
      const one = slips.find((x) => x.month === m)!.slip;
      p(`**Lohnabrechnung ${m.slice(5)}/2027** (kursiv: Beiträge des Arbeitgebers)`, '');
      slipTable(one);
      const w = one.totals.withholding;
      if (w) para(`Quellensteuer: satzbestimmendes Einkommen ${chf(w.rateIncome)}, Satz ${w.percent.toFixed(2)} %, auf ${chf(w.base)} also ${chf(w.tax)}.`);
    }
    p('**Lohnkonto 2027**', '');
    const account = payrollAccountOf(2027, slips, SETTINGS);
    table(['Lohnart', '', ...account.months.map((m) => m.slice(5)), 'Jahr'], account.rows.map((r) => [r.number, names.get(r.number) ?? '', ...account.months.map((m) => (r.amounts[m] ? chf(r.amounts[m]) : '')), chf(r.total)])
      .concat(account.sums.map((r) => ['', `**${SUM_NAMES[r.key].de}**`, ...account.months.map((m) => (r.amounts[m] ? chf(r.amounts[m]) : '')), chf(r.total)])), account.months.map((_, i) => i + 2).concat(14));
    p('**Lohnausweis 2027** (ganze Franken)', '');
    table(['Ziffer', '', 'Betrag'], CERTIFICATE_ORDER.filter((k) => cert.fields[k]).map((k) => [k, FIELD_LABELS.de[k], chf(cert.fields[k]).slice(0, -3)]), [2]);
  }

  p('### 5.3 Meldungen des Arbeitgebers am Jahresende', '');
  const bases = years.map(({ s, slips }) => ({ s, b: yearBasesOf(slips) }));
  const cols: [string, keyof (typeof bases)[number]['b']][] = [['AHV-Lohn', 'ahv'], ['ALV-Lohn', 'alv'], ['UVG-Lohn', 'uvg'], ['KTG-Lohn', 'ktg'], ['BVG versichert', 'bvg'], ['Quellensteuer', 'withholding']];
  table(['Person', ...cols.map((c) => c[0])], [...bases.map(({ s, b }) => [s.name, ...cols.map((c) => chf(b[c[1]] as number))]), ['**Total**', ...cols.map((c) => `**${chf(bases.reduce((t, x) => t + (x.b[c[1]] as number), 0))}**`)]], [1, 2, 3, 4, 5, 6]);
  p('Abstimmung der Jahressummen mit allen Abrechnungen:', '');
  const sumOf = (n: string) => years.reduce((t, y) => t + y.slips.reduce((x, s) => x + (s.slip.lines.find((l) => l.number === n)?.amount ?? 0), 0), 0);
  const total = (k: 'ahv' | 'alv') => bases.reduce((t, x) => t + x.b[k], 0);
  table(['', 'Lohnsumme × Satz', 'Summe der Abzüge', ''], ([['AHV/IV/EO', total('ahv') * 0.053, -sumOf('5000')], ['ALV', total('alv') * 0.011, -sumOf('5010')]] as [string, number, number][])
    .map(([n, e, a]) => [n, chf(e), chf(a), verdict('Abstimmungen im Musterjahr', e, a, 0.6)]), [1, 2]);
  para('Ein Unterschied von wenigen Rappen ist die Rundung jeder Zeile auf 5 Rappen.');

  p('### 5.4 Buchungen und Zahlungsdatei des Laufs März 2027', '');
  const march = years.map((y) => y.slips.find((x) => x.month === '2027-03')!.slip);
  const booked = runBookingLines({ month: '2027-03', payDate: '2027-03-25' }, march, SETTINGS, 'de');
  if (!booked.ok) throw new Error(booked.problem);
  table(['Soll', 'Haben', 'Kostenstelle', 'Betrag'], booked.lines.map((l) => [l.debit, l.credit, l.costCenter, chf(l.amount)]), [3]);
  const bank = booked.lines.reduce((s, l) => s + (l.credit === '1020' ? l.amount : 0) - (l.debit === '1020' ? l.amount : 0), 0);
  const net = march.reduce((s, x) => s + x.totals.net, 0);
  const pain = pain001({
    messageId: 'MUSTER-LOHN-2027-03', createdAt: '2027-03-23T08:00:00.000Z', executionDate: '2027-03-25', debtor: { name: org, iban: SETTINGS.payout.iban, bic: '' },
    payments: years.map(({ s }, i) => ({ endToEndId: `LOHN-2027-03-${s.number}`, name: s.name, iban: s.iban, amount: march[i].totals.net, currency: 'CHF', address: null, remittance: 'Lohn März 2027' })),
  });
  if (!pain.ok) throw new Error(pain.error);
  const xml = Object.values(pain).find((v) => typeof v === 'string' && v.startsWith('<?xml')) as string | undefined;
  if (!xml) throw new Error('pain001 gave no XML');
  writeFileSync(join(OUT, 'beispiele', 'Zahlungsdatei-2027-03.xml'), xml);
  const ctrl = Number(/<CtrlSum>([\d.]+)<\/CtrlSum>/.exec(xml)?.[1] ?? 'NaN');
  table(['Abstimmung', 'erwartet', 'berechnet', ''], [
    ['Abgang auf dem Bankkonto 1020 = Summe der Nettolöhne', chf(net), chf(bank), verdict('Abstimmungen im Musterjahr', net, bank)],
    ['Kontrollsumme der Zahlungsdatei = Summe der Nettolöhne', chf(net), chf(ctrl), verdict('Abstimmungen im Musterjahr', net, ctrl)],
  ], [1, 2]);
  p('Die Datei: [Zahlungsdatei-2027-03.xml](beispiele/Zahlungsdatei-2027-03.xml) (pain.001).', '');

  p('## 6. Automatische Tests', '');
  para(`Das Lohnmodul hat eigene Tests, die bei jeder Änderung laufen; für diese Fassung liefen ${tests.pass + tests.fail}, davon ${tests.pass} erfolgreich und ${tests.fail} fehlgeschlagen.`,
    'Die Namen sind englisch, wie der Code.', 'Fehlen die gesetzlichen Werte oder die Steuertarife des laufenden Jahres, ab Oktober auch des kommenden, schlägt ein Test fehl.');
  for (const f of tests.files) if (f.tests.length) p(`**${f.name}**`, '', ...f.tests.map((t) => `- ${t.replace(/\\'/g, "'")}`), '');

  p('## 7. Grenzen und bekannte Abweichungen', '');
  p('**Von Hand zu lösen, weil die Software den Fall nicht kennt**', '',
    '- 13. Monatslohn halb- oder vierteljährlich: vorgesehen sind monatlich und Dezember.',
    '- Mehrere Verträge einer Person beim gleichen Arbeitgeber, Renten und Nebenämter ohne Pensum.',
    '- Stunden- und Tageslöhne, die nicht monatlich ausbezahlt werden.',
    '- Im Ausland geleistete Arbeitstage und Leistungen nach dem Austritt.',
    '- Beiträge der Arbeitnehmenden, die nur einzelne Kantone kennen (zum Beispiel Familienzulagen im Wallis, Mutterschaftsversicherung in Genf): als eigene Lohnart und von Hand.',
    '- Wegzug aus einem Kanton mit Jahresmodell während des Jahres: der alte Kanton wird nicht automatisch ausgeglichen, seine Monate bleiben wie abgezogen.',
    '- Quellensteuer von Personen, die ausgetreten sind: ihre früheren Monate lassen sich nicht mehr korrigieren.',
    '- Pensionskasse bei rückwirkenden Lohnänderungen: Beiträge für frühere Monate werden nicht nachgerechnet, das ist mit der Kasse zu klären.',
    '- Beginn während des Jahres: Löhne, die vorher mit einer anderen Software abgerechnet wurden, fehlen für Höchstbeträge, 13. Monatslohn und Jahresausgleich.', '',
    '**Festgelegt, aber Ansichtssache**', '',
    '- Der Stundenansatz für Überstunden ist der Monatslohn geteilt durch die Sollstunden dieses Monats; er ist in kurzen Monaten höher als in langen.',
    '- Eine im Februar korrigierte Quellensteuer vom Dezember steht im Lohnausweis des Jahres, in dem sie ausgeglichen wird, nicht in dem des Vorjahres.',
    '- Der 13. Monatslohn im Stundenlohn wird ohne die Ferienentschädigung gerechnet.', '');

  // ---- Head
  const ok = results.filter((r) => r.ok).length;
  const groups = [...new Set(results.map((r) => r.group))];
  const body = out.splice(0);
  p('# Wie Apensum Löhne rechnet: Regeln, Beispiele, Belege', '');
  p('> Noch nicht von einer Fachperson geprüft.', '');
  para('Dieses Dokument zeigt, wie das Lohnmodul von Apensum Schweizer Löhne rechnet, damit Treuhänderinnen, Revisoren und Kundinnen es nachprüfen können.',
    'Es wird aus der Software erzeugt: jede Zahl in der Spalte «berechnet» kommt aus dem Modul, das auch die echten Lohnläufe rechnet.');
  para('Apensum ist nicht von Swissdec zertifiziert und übermittelt keine Lohndaten über ELM.',
    'Das Dokument ersetzt weder eine Zertifizierung noch die Prüfung der eigenen Löhne.');
  p('## 1. Ergebnis', '');
  para(`${ok === results.length ? `Alle ${ok} Vergleiche stimmen überein.` : `${ok} von ${results.length} Vergleichen stimmen überein, ${results.length - ok} weichen ab.`}`, 'Was die Software nicht rechnet, steht in Kapitel 7.');
  table(['Gruppe', 'Vergleiche', 'stimmen', 'weichen ab'], groups.map((g) => { const r = results.filter((x) => x.group === g); const good = r.filter((x) => x.ok).length; return [g, r.length, good, r.length - good || '–']; }), [1, 2, 3]);
  table(['Stand', ''], [['Lohnmodul', `Version \`${version}\`${dirty ? ' mit noch nicht veröffentlichten Änderungen' : ''} vom ${git(MODULE, 'log', '-1', '--format=%cd', '--date=format:%d.%m.%Y')}`], ['Automatische Tests', `${tests.pass} erfolgreich, ${tests.fail} fehlgeschlagen`], ['Gesetzliche Werte', Object.keys(YEAR_PARAMS).join(', ')], ['Steuertarife', tariffYears().join(', ')]]);
  p('**Inhalt:** 1 Ergebnis · 2 Gesetzliche Werte · 3 Offizielle Rechenbeispiele der Quellensteuer · 4 Regeln mit Rechnung von Hand · 5 Ein ganzes Lohnjahr mit allen Belegen · 6 Automatische Tests · 7 Grenzen und bekannte Abweichungen', '');
  p('## 2. Gesetzliche Werte', '');
  const ys = Object.values(YEAR_PARAMS);
  const row = (n: string, f: (y: (typeof ys)[number]) => string) => [n, ...ys.map(f)];
  table(['', ...ys.map((y) => String(y.year))], [
    row('AHV/IV/EO, je Arbeitnehmer und Arbeitgeber', (y) => `${pct(y.ahv.employee)} / ${pct(y.ahv.employer)}`), row('ALV, je Arbeitnehmer und Arbeitgeber', (y) => `${pct(y.alv.employee)} / ${pct(y.alv.employer)}`),
    row('ALV, Höchstbetrag im Jahr', (y) => chf(y.alv.ceiling)), row('UVG, höchster versicherter Lohn', (y) => chf(y.uvgCeiling)), row('BVG, Eintrittsschwelle', (y) => chf(y.bvg.threshold)),
    row('BVG, Koordinationsabzug', (y) => chf(y.bvg.coordination)), row('BVG, obere Grenze', (y) => chf(y.bvg.upper)), row('BVG, kleinster koordinierter Lohn', (y) => chf(y.bvg.minCoordinated)),
    row('AHV-Freibetrag nach dem Referenzalter, im Monat', (y) => chf(y.retireeAllowance)),
  ], ys.map((_, i) => i + 1));
  para(`Quelle für 2027: [Sozialversicherungen: Was ändert sich 2027?](${NEW2027})`,
    'Sätze der Familienausgleichskasse, der Unfall- und Taggeldversicherung und der Pensionskasse gibt jede Firma selbst ein, so wie sie in ihren Policen stehen.');
  writeFileSync(join(OUT, 'README.md'), `${[...out, ...body].join('\n').replace(/\n{3,}/g, '\n\n').trimEnd()}\n`);
  console.log(`${ok}/${results.length} agree; tests ${tests.pass}/${tests.pass + tests.fail}`);
  for (const g of groups) { const r = results.filter((x) => x.group === g); if (r.some((x) => !x.ok)) console.log('  differs:', g, r.filter((x) => !x.ok).length); }
}
void main().catch((e) => { console.error(e); process.exit(1); });

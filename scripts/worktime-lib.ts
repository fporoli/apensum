// What the working-time documents of Austria and Liechtenstein share (scripts/worktime-at-doc.ts,
// scripts/worktime-li-doc.ts; Switzerland's, scripts/worktime-doc.ts, is older and has its own): sessions in local time,
// targets, a sample year with its month sheets and CSV, the country's checks, and the document's head. Every computed
// value comes from the core (.core); what is expected is written in the country's script.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { computeYearBalances, type Adjustment, type YearBalances } from '../.core/apps/api/src/balances.service';
import { renderTimesheetPdf } from '../.core/apps/api/src/timesheet-documents.service';
import { countryPack } from '../.core/packages/shared/src/country/index';
import { vacationDaysOn, type VacationRule } from '../.core/packages/shared/src/vacation';
import {
  creditedAttendance, dayMinutesFor, dayTargets, defaultSchedule, holidayName, holidaysBetween, summarizeDays, weekPlanOf, weekdayIndex,
  type AbsenceSpan, type Holiday, type WorkSchedule, type WorkTimeModel,
} from '../.core/packages/shared/src/worktime';
import { minutesByLocalDay, zoneOffsetMinutes, type TimeSpan } from '../.core/packages/shared/src/zones';
import { ROOT, createDoc, git, runCoreTests } from './doc-lib';

export type { AbsenceSpan, Adjustment, TimeSpan, WorkSchedule, WorkTimeModel, YearBalances };

/** Minutes as hours: 8:24, negative with a minus. */
export const hm = (m: number) => { const a = Math.round(Math.abs(m)); return `${m <= -0.5 ? '−' : ''}${Math.floor(a / 60)}:${String(a % 60).padStart(2, '0')}`; };
export const H = (h: number, m = 0) => h * 60 + m;
export const days2 = (d: number) => `${Math.round(d * 100) / 100}`.replace('.', ',');
export const date = (d: string) => d.split('-').reverse().join('.');
export const plus = (d: string, n: number) => new Date(Date.parse(`${d}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
const WEEKDAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
export const wday = (d: string) => `${WEEKDAYS[weekdayIndex(d)]} ${date(d)}`;
export const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
export const MO_FR = [true, true, true, true, true, false, false];
export const TUE_THU = [false, true, true, true, false, false, false];

export interface Case { source: string; what: string; expected: number; actual: number }
export interface HintCase { source: string; what: string; expected: boolean; sessions: TimeSpan[] }

export interface Sample {
  name: string; intro: string[]; schedule: WorkSchedule; start: string; vacationDays: number; birthDate: string; absences: AbsenceSpan[]; adjustments: Adjustment[];
  /** The hours of a planned day, and the days worked otherwise. */
  plan: string[];
  other: Record<string, string[]>;
  /** By hand: days with a target per month. */
  targetDays: number[];
  /** By hand: the balance at the year's end, how it comes about, and the vacation. */
  overtime: [string, number];
  vacation: [string, string, number][];
  /** By hand: the hints of the year [check, day, minutes]. */
  hints: [string, string, number][];
  /** Months written as PDF. */
  pdfs: number[];
}

export interface WorktimeCountry {
  code: string; region: string; zone: string;
  /** Minutes of a full-time week. */
  full: number;
  organization: string;
  /** Under docs/. */
  folder: string;
  /** Of the generated file names and the regional number formats. */
  locale: string;
  checkNames: Record<string, string>;
}

export function worktimeDoc(c: WorktimeCountry) {
  const OUT = join(ROOT, 'docs', c.folder);
  const SAMPLES = join(OUT, 'beispiele');
  mkdirSync(SAMPLES, { recursive: true });
  const doc = createDoc(hm);
  const { out, p, para, table, note, verdict, checks, summary, text } = doc;
  const law = countryPack(c.code)!.laborLaw!;
  const holidays = holidaysBetween('2024-01-01', '2029-02-01', c.region, [], c.code);

  // ---- Sessions in local time
  /** "2027-03-02 08:00" as an instant (24:00 is the next midnight). */
  const at = (local: string): Date => {
    const [d, t] = local.split(' ');
    const [h, m] = t.split(':').map(Number);
    const utc = Date.UTC(Number(d.slice(0, 4)), Number(d.slice(5, 7)) - 1, Number(d.slice(8, 10)), h, m);
    const first = utc - zoneOffsetMinutes(new Date(utc), c.zone) * 60_000;
    return new Date(utc - zoneOffsetMinutes(new Date(first), c.zone) * 60_000);
  };
  /** A day's sessions: on('2027-03-02', '08:00-12:00', '13:00-17:00'). */
  const on = (d: string, ...spans: string[]): TimeSpan[] => spans.map((s) => { const [a, b] = s.split('-'); return { start: at(`${d} ${a}`), end: at(`${d} ${b}`) }; });
  const over = (a: string, b: string): TimeSpan => ({ start: at(a), end: at(b) });
  /** The same hours on `n` days from Monday `monday`. */
  const week = (monday: string, spans: string[], n = 5) => Array.from({ length: n }, (_, i) => on(plus(monday, i), ...spans)).flat();
  const weeks = (monday: string, n: number, spans: string[], perWeek = 5) => Array.from({ length: n }, (_, i) => week(plus(monday, 7 * i), spans, perWeek)).flat();

  // ---- Targets
  const schedule = (percent: number, days: boolean[], validFrom = '2020-01-01', full = c.full): WorkSchedule => ({ validFrom, workloadPercent: percent, dayMinutes: dayMinutesFor(full, percent, days) });
  const model = (s: WorkSchedule | WorkSchedule[], absences: AbsenceSpan[] = [], more: Partial<WorkTimeModel> = {}): WorkTimeModel =>
    ({ schedules: Array.isArray(s) ? s : [s], fallback: defaultSchedule(c.full), holidays, absences, ...more });
  const target = (d: string, m: WorkTimeModel) => dayTargets(d, plus(d, 1), m)[0];
  const targetSum = (from: string, to: string, m: WorkTimeModel) => dayTargets(from, plus(to, 1), m).reduce((s, x) => s + x.target, 0);
  const absence = (dateStart: string, dateEnd: string, type: string, moreOf: Partial<AbsenceSpan> = {}): AbsenceSpan => ({ dateStart, dateEnd, halfDay: false, type, ...moreOf });
  const vacationTaken = (from: string, to: string, m: WorkTimeModel) => summarizeDays(dayTargets(from, plus(to, 1), m), new Map(), c.full).vacationDays;
  const rules = (baseDays: number): VacationRule[] => [{ validFrom: '2000-01-01', baseDays, managementDays: null, ageSteps: [] }];
  const vacationOn = (d: string, birthDate: string, baseDays: number) => vacationDaysOn(d, rules(baseDays), { country: c.code, birthDate, management: [] }).days;
  const credited = (d: string, m: WorkTimeModel, worked: number) => creditedAttendance(target(d, m), worked);
  const minutes = (sessions: TimeSpan[]) => [...minutesByLocalDay(sessions, '2027-01-01', '2028-01-01', c.zone).values()].reduce((a, b) => a + b, 0);

  // ---- The checks
  const FULLTIME = schedule(100, MO_FR);
  const findings = (sessions: TimeSpan[], s: WorkSchedule = FULLTIME, absences: AbsenceSpan[] = []) =>
    law.workingTimeChecks!.check(sessions, { week: weekPlanOf(model(s, absences)), timeZone: c.zone, from: '2027-01-01', toExclusive: '2028-01-03', maxWeeklyMinutes: 0, yearLimitMinutes: 0 });
  /** The minutes one check finds. */
  const found = (check: string, sessions: TimeSpan[], s?: WorkSchedule) => findings(sessions, s).filter((f) => f.check === check).reduce((sum, f) => sum + f.minutes, 0);
  const cases = (group: string, unit: string, rows: Case[]) =>
    table(['Quelle', 'Fall', `${unit} nach Gesetz`, 'berechnet', ''], rows.map((r) => [r.source, r.what, hm(r.expected), hm(r.actual), verdict(group, r.expected, r.actual, 0.5)]), [2, 3]);
  const said = (b: boolean) => (b ? 'Hinweis' : 'kein Hinweis');
  const hintCases = (group: string, check: string, rows: HintCase[]) =>
    table(['Quelle', 'Fall', 'nach Gesetz', 'berechnet', ''], rows.map((r) => { const a = found(check, r.sessions) > 0; return [r.source, r.what, said(r.expected), said(a), note(group, a === r.expected)]; }));
  const dayTable = (group: string, rows: [string, string, number, number][]) =>
    table(['Fall', 'Rechnung oder Quelle', 'erwartet (Tage)', 'berechnet', ''], rows.map(([a, b, e, x]) => [a, b, days2(e), days2(x), verdict(group, e, x)]), [2, 3]);

  // ---- One person's year
  const yearOf = (s: Pick<Sample, 'schedule' | 'absences' | 'adjustments' | 'start' | 'vacationDays' | 'birthDate'>, sessions: TimeSpan[], until: string | null = null): YearBalances => computeYearBalances({
    year: 2027, today: '2028-01-05', start: s.start > '2027-01-01' ? s.start : '2027-01-01', entry: s.start, until, model: model(s.schedule, s.absences),
    attendance: minutesByLocalDay(sessions, '2027-01-01', '2028-01-01', c.zone), closed: [], periodStatus: new Map(), adjustments: s.adjustments, entitlementOverrides: new Map(),
    settings: { fullTimeWeeklyMinutes: c.full, vacationDaysPerYear: s.vacationDays, legalMaxWeeklyMinutes: null, legalOvertimeYearLimitMinutes: 0, country: c.code },
    vacation: { country: c.code, birthDate: s.birthDate, management: [], rules: rules(s.vacationDays) },
  });
  /** The year's entitlement for someone employed from `start` (until the day before `until`). */
  const entitlement = (start: string, until: string | null = null, vacationDays = 25, s: WorkSchedule | WorkSchedule[] = FULLTIME, birthDate = '1990-05-05') => computeYearBalances({
    year: 2027, today: '2028-01-05', start: start > '2027-01-01' ? start : '2027-01-01', entry: start, until, model: model(s), attendance: new Map(), closed: [], periodStatus: new Map(), adjustments: [], entitlementOverrides: new Map(),
    settings: { fullTimeWeeklyMinutes: c.full, vacationDaysPerYear: vacationDays, legalMaxWeeklyMinutes: null, legalOvertimeYearLimitMinutes: 0, country: c.code },
    vacation: { country: c.code, birthDate, management: [], rules: rules(vacationDays) },
  }).vacation.entitlement;

  const ABSENCE_NAMES: Record<string, string> = { vacation: c.code === 'AT' ? 'Urlaub' : 'Ferien', sickness: 'Krankheit', compensation: c.code === 'AT' ? 'Zeitausgleich' : 'Kompensation' };
  const VACATION = ABSENCE_NAMES.vacation;
  const monthName = (n: number) => (c.code === 'AT' && n === 0 ? 'Jänner' : MONTHS[n]);
  async function samplePerson(s: Sample): Promise<void> {
    const G = 'Musterjahr';
    const m = model(s.schedule, s.absences);
    const from = s.start > '2027-01-01' ? s.start : '2027-01-01';
    const sessions = dayTargets(from, '2028-01-01', m).flatMap((d) => (s.other[d.date] ? on(d.date, ...s.other[d.date]) : d.target > 0 && !d.fromOvertime ? on(d.date, ...s.plan) : []));
    const attendance = minutesByLocalDay(sessions, '2027-01-01', '2028-01-01', c.zone);
    const b = yearOf(s, sessions);
    para(...s.intro);
    const links: string[] = [];
    for (const month of s.pdfs) {
      const first = `2027-${String(month).padStart(2, '0')}-01`;
      const next = month === 12 ? '2028-01-01' : `2027-${String(month + 1).padStart(2, '0')}-01`;
      const row = b.months[month - 1];
      const file = `Arbeitszeit-${first.slice(0, 7)}-${s.name.replace(' ', '-')}.pdf`;
      writeFileSync(join(SAMPLES, file), await renderTimesheetPdf({
        organization: c.organization, country: c.code, person: s.name, periodStart: first, approvedBy: 'Vera Vorgesetzt', approvedAt: `${next}T08:00:00.000Z`, submittedAt: `${next}T07:00:00.000Z`, autoApproved: false, timeZone: c.zone,
        days: dayTargets(first, next, m).map((d) => {
          const h: Holiday | undefined = holidays.get(d.date);
          const worked = attendance.get(d.date) ?? 0;
          return { date: d.date, target: d.target, actual: worked, forfeited: worked - creditedAttendance(d, worked) || undefined, holiday: h && d.holiday ? holidayName(h, 'de') : undefined, absence: d.absence && d.absenceType ? ABSENCE_NAMES[d.absenceType] : undefined };
        }),
        totals: { ...row, absenceByType: Object.fromEntries(Object.entries(row.absenceByType).map(([k, v]) => [ABSENCE_NAMES[k], v])) },
      }, 'de', `${next}T09:00:00.000Z`));
      links.push(`[${monthName(month - 1)} 2027](beispiele/${file})`);
    }
    const csv = `Zeiten-2027-${s.name.replace(' ', '-')}.csv`;
    const local = (d: Date) => new Intl.DateTimeFormat(c.locale, { timeZone: c.zone, hour: '2-digit', minute: '2-digit' }).format(d);
    const localDay = (d: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: c.zone }).format(d);
    writeFileSync(join(SAMPLES, csv), `\uFEFFDatum;Von;Bis\r\n${sessions.map((x) => `${date(localDay(x.start as Date))};${local(x.start as Date)};${local(x.end as Date)}`).join('\r\n')}\r\n`);
    para(`Monatsblätter als PDF, wie die Person sie erhält: ${links.join(', ')}.`, `Alle erfassten Zeiten: [${csv}](beispiele/${csv}).`);
    const perDay = Math.max(...s.schedule.dayMinutes);
    const months = b.months.filter((x) => x.status !== 'before-start');
    table(['Monat', 'Arbeitstage von Hand', 'Soll erwartet', 'Soll berechnet', '', 'gearbeitet', 'Differenz', 'Buchung', 'Saldo', VACATION], months.map((x) => {
      const n = Number(x.month.slice(5, 7)) - 1;
      const want = s.targetDays[n] * perDay;
      return [monthName(n), days2(s.targetDays[n]), hm(want), hm(x.target), verdict(G, want, x.target, 0.5), hm(x.actual), hm(x.delta), x.adjustmentMinutes ? hm(x.adjustmentMinutes) : '', hm(x.overtimeBalance), x.vacationDays ? days2(x.vacationDays) : ''];
    }), [1, 2, 3, 5, 6, 7, 8, 9]);
    checks(G, [
      { what: 'Saldo am Jahresende', why: s.overtime[0], expected: s.overtime[1], actual: b.overtime.closing },
      { what: 'Gearbeitete Zeit im Jahr', why: 'Summe der erfassten Zeiten (CSV)', expected: sessions.reduce((sum, x) => sum + ((x.end as Date).getTime() - (x.start as Date).getTime()) / 60000, 0), actual: months.reduce((sum, x) => sum + x.actual, 0) },
    ]);
    const have = [b.vacation.entitlement, b.vacation.taken, b.vacation.remaining];
    table([VACATION, 'Rechnung', 'erwartet (Tage)', 'berechnet', ''], s.vacation.map(([a, w, e], i) => [a, w, days2(e), days2(have[i]), verdict(G, e, have[i])]), [2, 3]);
    const f = findings(sessions, s.schedule, s.absences);
    p('Hinweise im ganzen Jahr:', '');
    const seen = [...new Set([...s.hints.map(([k, d]) => `${k}|${d}`), ...f.map((x) => `${x.check}|${x.date}`)])];
    if (!seen.length) table(['Hinweise', 'erwartet', 'berechnet', ''], [['alle', 0, f.length, note(G, true)]], [1, 2]);
    else table(['Tag', 'Hinweis', 'erwartet', 'berechnet', ''], seen.map((k) => {
      const [check, d] = k.split('|');
      const e = s.hints.find((x) => x[0] === check && x[1] === d)?.[2] ?? 0;
      const a = f.find((x) => x.check === check && x.date === d)?.minutes ?? 0;
      return [wday(d), c.checkNames[check] ?? check, hm(e), hm(a), verdict(G, e, a, 0.5)];
    }), [2, 3]);
  }

  /** The chapter on the core's own tests. */
  function testsChapter(tests: ReturnType<typeof runCoreTests>): void {
    para(`Zur Arbeitszeit gehören eigene Tests, die bei jeder Änderung laufen; für diese Fassung liefen ${tests.pass + tests.fail}, davon ${tests.pass} erfolgreich und ${tests.fail} fehlgeschlagen.`, 'Die Namen sind englisch, wie der Code; einige betreffen auch andere Länder.');
    for (const f of tests.files) if (f.tests.length) p(`**${f.name}**`, '', ...f.tests.map((t) => `- ${t.replace(/\\'/g, "'")}`), '');
  }

  /** Writes README.md: the head with the result, the legal values, then what was written so far. */
  function write(o: { title: string; intro: string[]; contents: string; limits: number; law: [string, string, string, string][]; lawNote: string[]; tests: { pass: number; fail: number } }): void {
    const body = out.splice(0);
    const G = 'Gesetzliche Werte';
    p('## 2. Gesetzliche Werte', '');
    table(['Regel', 'Quelle', 'Gesetz', 'in der Software', ''], o.law.map(([a, b, e, x]) => [a, b, e, x, note(G, e === x)]));
    if (o.lawNote.length) para(...o.lawNote);
    const values = out.splice(0);
    const { groups, all, ok } = summary();
    const core = join(ROOT, '.core');
    const dirty = git(core, 'status', '--porcelain') !== '';
    p(`# ${o.title}`, '', '> Noch nicht von einer Fachperson geprüft.', '');
    para(...o.intro);
    p('## 1. Ergebnis', '');
    para(ok === all ? `Alle ${ok} Vergleiche stimmen überein.` : `${ok} von ${all} Vergleichen stimmen überein, ${all - ok} weichen ab.`, ...(ok === all ? [] : ['Unter jeder Tabelle mit Abweichungen steht, warum.']), `Was die Software nicht prüft, steht in Kapitel ${o.limits}.`);
    table(['Gruppe', 'Vergleiche', 'stimmen', 'weichen ab'], [...groups.filter((g) => g.name === G), ...groups.filter((g) => g.name !== G)].map((g) => [g.name, g.all, g.ok, g.all - g.ok || '–']), [1, 2, 3]);
    table(['Stand', ''], [
      ['Kern der Software', `Version \`${git(core, 'log', '-1', '--format=%h')}\`${dirty ? ' mit noch nicht veröffentlichten Änderungen' : ''} vom ${git(core, 'log', '-1', '--format=%cd', '--date=format:%d.%m.%Y')}`],
      ['Automatische Tests', `${o.tests.pass} erfolgreich, ${o.tests.fail} fehlgeschlagen`],
    ]);
    p(`**Inhalt:** ${o.contents}`, '');
    writeFileSync(join(OUT, 'README.md'), text([...out, ...values, ...body]));
    console.log(`${ok}/${all} agree; tests ${o.tests.pass}/${o.tests.pass + o.tests.fail}`);
    for (const g of groups) if (g.ok < g.all) console.log('  differs:', g.name, g.all - g.ok);
  }

  return { ...doc, law, holidays, at, on, over, week, weeks, schedule, model, target, targetSum, absence, vacationTaken, vacationOn, credited, minutes, FULLTIME, findings, found, cases, hintCases, dayTable, entitlement, samplePerson, testsChapter, write };
}

/** The core's tests that belong to a country's working time. */
export const COUNTRY_TESTS = [
  'test/api/working-time-countries.test.ts', 'test/api/work-time-day.test.ts', 'test/api/balances.test.ts', 'test/api/time-recording.test.ts', 'test/api/work-schedules.test.ts', 'test/api/timesheets.test.ts',
  'packages/shared/src/worktime.test.mjs', 'packages/shared/src/vacation.test.mjs', 'packages/shared/src/country.test.mjs',
];

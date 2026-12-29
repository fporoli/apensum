// Writes docs/worktime/README.md and docs/worktime/beispiele/*: how the app counts working time in Switzerland (the checks
// of the Working Hours Act, Überzeit, public holidays, targets, vacation, balances), shown on official examples and on a
// sample year. Every "berechnet" comes from the core itself (.core), every "erwartet" is written here by hand from the
// source named beside it. A case that differs is shown as differing, never left out.
//
//   npm run core:setup && (cd .core && npm install)
//   cd .core/apps/api && NODE_PATH=./node_modules npx tsx --conditions=source ../../../scripts/worktime-doc.ts
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { computeYearBalances, type Adjustment, type YearBalances } from '../.core/apps/api/src/balances.service';
import { renderTimesheetPdf } from '../.core/apps/api/src/timesheet-documents.service';
import { BREAK_RULES, MAX_DAY_SPAN_MINUTES, MIN_DAILY_REST_MINUTES, checkWorkingTimeAct, type ActCheck } from '../.core/packages/shared/src/country/ch-working-time-act';
import { CANTONS, CH_LABOR_LAW, HOLIDAY_NAMES, cantonHolidays, type Canton } from '../.core/packages/shared/src/country/ch';
import { unpaidLeaveCut, unpaidLeaveDays, vacationDaysOn, type VacationRule } from '../.core/packages/shared/src/vacation';
import {
  creditedAttendance, dayMinutesFor, dayTargets, defaultSchedule, holidayName, holidaysBetween, summarizeDays, vacationEntitlement, weekPlanOf, weekdayIndex,
  type AbsenceSpan, type Holiday, type WeekPlan, type WorkSchedule, type WorkTimeModel,
} from '../.core/packages/shared/src/worktime';
import { minutesByLocalDay, zoneOffsetMinutes, type TimeSpan } from '../.core/packages/shared/src/zones';
import { ROOT, createDoc, git, runCoreTests } from './doc-lib';

const CORE = join(ROOT, '.core');
const OUT = join(ROOT, 'docs/worktime');
const SAMPLES = join(OUT, 'beispiele');
mkdirSync(SAMPLES, { recursive: true });

// ---- Sources
const SECO = 'https://www.seco.admin.ch/dam/de/sd-web/';
const ARG: Record<string, string> = {
  9: `${SECO}KluIVV5dudhC/ArG-Artikel-09-SECO-AB-2015-DE.pdf`, 10: `${SECO}JSIGuqFxFqBC/ArG-Artikel-10-SECO-AB-2012-DE.pdf`, 12: `${SECO}fG3YjLc1SFQS/ArG-Artikel-12-SECO-AB-2012-DE.pdf`,
  15: `${SECO}G5Osf8QBls5l/ArG-Artikel-15-SECO-AB-2022-DE.pdf`, '15a': `${SECO}6D0c0wTrGNRd/ArG-Artikel-15a-SECO-AB-2012-DE.pdf`, 18: `${SECO}LVUj1jLMyOZl/ArG-Artikel-18-SECO-AB-2012-DE.pdf`,
  '20a': `${SECO}kRYaojkWzLf1/ArG-Artikel-20a-SECO-AB-2012-DE.pdf`,
};
const V1: Record<string, string> = {
  16: `${SECO}ej713XxcOsv9/ArGV1_art16_de.pdf`, 18: `${SECO}jXQQUhVJHpN6/ArGV1_art18_de.pdf`, 21: `${SECO}mWZmGhGm-1lp/ArGV1_art21_de.pdf`, 23: `${SECO}Vk5CdWJls9Fa/ArGV1_art23_de.pdf`,
  33: `${SECO}ZpIlpt9rudZS/ArGV1_art33_de.pdf`, 73: `${SECO}KYcyETv05vIg/ArGV1_art73_de.pdf`,
};
const arg = (n: string | number) => `[ArG Art. ${n}](${ARG[n]})`;
const v1 = (n: number) => `[ArGV 1 Art. ${n}](${V1[n]})`;
const SECO_DAYS = `${SECO}x5LtHPJdNis5/Anhang-Feiertage-Schweiz-Auszug-ArG-ArGV1-5-SECO-SB-2024-DE.pdf`;
const LEAFLET = 'https://res.cloudinary.com/adminch/image/private/s--DDfY7dIO--/v1719952943/Bundespublikationen/710_224_d.pdf';
const BJ = 'https://web.archive.org/web/20260110202636/https://www.bj.admin.ch/dam/bj/de/data/publiservice/service/zivilprozessrecht/kant-feiertage.pdf';
const SZ = 'https://sz.ch/public/upload/assets/57061/Feiertage_im_Kanton_Schwyz_fuer_das_Jahr_2025.pdf?fp=8';
const BS = 'https://media.bs.ch/original_file/ce182f269733eda2222a3887126a23238c5bfc5e/frei-und-feiertage-2027.pdf';
const AG_DAYS = 'https://www.ag.ch/media/kanton-aargau/dvi/dokumente/awa/awa/arbeitnehmerschutz-im-betrieb/feiertage.pdf';
const NE_LAW = 'https://rsn.ne.ch/DATA/program/books/rsne/pdf/94102.pdf';
const UR_DAYS = 'https://ur.ch/_doc/404812';
const BS_VACATION = 'https://media.bs.ch/original_file/939c699609eb0bff3a59b19452d541898087506d/05-merkblatt-ferien-2025-v-0.pdf';

/** Minutes as hours: 8:24, negative with a minus. */
const hm = (m: number) => { const a = Math.round(Math.abs(m)); return `${m <= -0.5 ? '−' : ''}${Math.floor(a / 60)}:${String(a % 60).padStart(2, '0')}`; };
const H = (h: number, m = 0) => h * 60 + m;
const days2 = (d: number) => `${Math.round(d * 100) / 100}`.replace('.', ',');
const { out, p, para, table, note, verdict, checks, summary, text } = createDoc(hm);
const ZONE = 'Europe/Zurich';
const date = (d: string) => d.split('-').reverse().join('.');
const WEEKDAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
const wday = (d: string) => `${WEEKDAYS[weekdayIndex(d)]} ${date(d)}`;

// ---- Sessions in Swiss local time
/** "2027-03-02 08:00" in Zurich as an instant (24:00 is the next midnight). */
function at(local: string): Date {
  const [d, t] = local.split(' ');
  const [h, m] = t.split(':').map(Number);
  const utc = Date.UTC(Number(d.slice(0, 4)), Number(d.slice(5, 7)) - 1, Number(d.slice(8, 10)), h, m);
  const first = utc - zoneOffsetMinutes(new Date(utc), ZONE) * 60_000;
  return new Date(utc - zoneOffsetMinutes(new Date(first), ZONE) * 60_000);
}
/** A day's sessions: on('2027-03-02', '08:00-12:00', '13:00-17:00'). */
const on = (d: string, ...spans: string[]): TimeSpan[] => spans.map((s) => { const [a, b] = s.split('-'); return { start: at(`${d} ${a}`), end: at(`${d} ${b}`) }; });
const over = (a: string, b: string): TimeSpan => ({ start: at(a), end: at(b) });
const plus = (d: string, n: number) => new Date(Date.parse(`${d}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
const MAX45 = 45 * 60, MAX50 = 50 * 60;
/** The planned week of the checks: Zurich's holidays and the same hours on each day (the last for the rest of the week). */
const plan = (canton: Canton, ...minutes: number[]): WeekPlan => ({ holidays: holidaysBetween('2026-12-01', '2029-01-10', canton, []), scheduledMinutes: (d) => minutes[weekdayIndex(d)] ?? 0 });
const WEEK42 = plan('ZH', 504, 504, 504, 504, 504);
const findings = (sessions: TimeSpan[], max = MAX45, week = WEEK42) =>
  checkWorkingTimeAct(sessions, { week, timeZone: ZONE, from: '2027-01-01', toExclusive: '2029-01-01', maxWeeklyMinutes: max, yearLimitMinutes: CH_LABOR_LAW.extraTime!.yearlyLimit(max) });
/** The minutes one check finds. */
const found = (check: ActCheck, sessions: TimeSpan[], max = MAX45, week = WEEK42) => findings(sessions, max, week).filter((f) => f.check === check).reduce((s, f) => s + f.minutes, 0);

interface Case { source: string; what: string; expected: number; actual: number }
const cases = (group: string, unit: string, rows: Case[]) =>
  table(['Quelle', 'Fall', `${unit} nach Gesetz`, 'berechnet', ''], rows.map((r) => [r.source, r.what, hm(r.expected), hm(r.actual), verdict(group, r.expected, r.actual, 0.5)]), [2, 3]);
const yes = (b: boolean) => (b ? 'Hinweis' : 'kein Hinweis');

// ---- 3.1 Breaks: said or not
interface BreakCase { source: string; what: string; expected: boolean; sessions: TimeSpan[] }
const D = '2027-03-02'; // a Tuesday
const BREAKS: BreakCase[] = [
  { source: `${arg(15)}, Beispiel`, what: '06:00–11:40 mit 10 Minuten Pause: genügt', expected: false, sessions: on(D, '06:00-09:00', '09:10-11:40') },
  { source: arg(15), what: '06:00–11:40 ohne Pause (5:40 Arbeit)', expected: true, sessions: on(D, '06:00-11:40') },
  { source: `${arg(15)}, Beispiel`, what: '06:00–13:20 mit 20 Minuten Pause: genügt', expected: false, sessions: on(D, '06:00-09:40', '10:00-13:20') },
  { source: arg(15), what: '5½ Stunden ohne Pause', expected: false, sessions: on(D, '08:00-13:30') },
  { source: arg(15), what: '7½ Stunden mit 15 Minuten Pause', expected: true, sessions: on(D, '08:00-12:00', '12:15-15:45') },
  { source: arg(15), what: '9 Stunden mit 30 Minuten Pause', expected: false, sessions: on(D, '08:00-12:30', '13:00-17:30') },
  { source: arg(15), what: '9½ Stunden mit 30 Minuten Pause', expected: true, sessions: on(D, '08:00-12:30', '13:00-18:00') },
  { source: `${v1(18)} Abs. 2, Beispiel`, what: '06:30–12:00 und 13:00–16:30: Vormittag genau 5½ Stunden', expected: false, sessions: on(D, '06:30-12:00', '13:00-16:30') },
  { source: `${v1(18)} Abs. 2, Beispiel`, what: '06:00–12:00 und 13:00–16:00: Vormittag über 5½ Stunden, es fehlt eine Pause von 15 Minuten', expected: true, sessions: on(D, '06:00-12:00', '13:00-16:00') },
  { source: `${v1(18)} Abs. 2, Beispiel`, what: '08:00–12:00 und 13:00–18:30: Nachmittag genau 5½ Stunden', expected: false, sessions: on(D, '08:00-12:00', '13:00-18:30') },
  { source: `${v1(18)} Abs. 2, Beispiel`, what: '08:00–12:00 und 13:00–18:45: Nachmittag über 5½ Stunden', expected: true, sessions: on(D, '08:00-12:00', '13:00-18:45') },
  { source: `${v1(18)} Abs. 3`, what: '7½ Stunden mit zweimal 15 Minuten: eine halbe Stunde darf nicht aufgeteilt werden', expected: true, sessions: on(D, '08:00-11:00', '11:15-14:00', '14:15-16:00') },
  { source: `${v1(18)} Abs. 3`, what: '10 Stunden mit 30 Minuten und drei Kurzpausen von 10 Minuten: erlaubt', expected: false, sessions: on(D, '08:00-10:00', '10:10-12:00', '12:30-15:00', '15:10-17:00', '17:10-19:00') },
];

// ---- 3.2 Rest, span, night, Sunday
const REST: Case[] = [
  { source: arg('15a'), what: 'Ende 21:00, Beginn 08:00', expected: 0, actual: found('dailyRest', [...on(D, '13:00-21:00'), ...on('2027-03-03', '08:00-12:00')]) },
  { source: arg('15a'), what: 'Ende 22:00, Beginn 06:00 (8 Stunden)', expected: H(3), actual: found('dailyRest', [...on(D, '14:00-22:00'), ...on('2027-03-03', '06:00-11:00')]) },
  { source: arg('15a'), what: 'Nachtschicht bis 06:00, nächste Schicht am gleichen Tag um 15:00', expected: H(2), actual: found('dailyRest', [over(`${D} 22:00`, '2027-03-03 06:00'), ...on('2027-03-03', '15:00-19:00')]) },
  { source: arg('15a'), what: 'Ruhe über die Umstellung auf Sommerzeit: Ende Sa 20:00, Beginn So 07:00', expected: H(1), actual: found('dailyRest', [...on('2027-03-27', '14:00-20:00'), ...on('2027-03-28', '07:00-11:00')]) },
];
const SPAN: Case[] = [
  { source: `${arg(10)} Abs. 3`, what: '06:00–20:00 mit Pausen', expected: 0, actual: found('span', on(D, '06:00-11:00', '12:00-16:00', '17:00-20:00')) },
  { source: `${arg(10)} Abs. 3`, what: '06:00–20:30 mit Pausen', expected: 30, actual: found('span', on(D, '06:00-11:00', '12:00-16:00', '17:00-20:30')) },
];
const SAT_NIGHT = [over('2027-08-07 23:00', '2027-08-08 07:00')];
const NIGHT: Case[] = [
  { source: `${v1(33)}, Beispiel`, what: 'Nachtarbeit: Sa 23:00 bis So 07:00', expected: H(7), actual: found('night', SAT_NIGHT) },
  { source: arg(10), what: 'Nachtarbeit: 21:00–24:00, davon Abendarbeit bis 23:00', expected: H(1), actual: found('night', on(D, '21:00-24:00')) },
  { source: arg(10), what: 'Nachtarbeit: Beginn 05:00', expected: H(1), actual: found('night', on(D, '05:00-09:00')) },
  { source: `${v1(33)}, Beispiel`, what: 'Sonntagsarbeit: Sa 23:00 bis So 07:00', expected: H(8), actual: found('sunday', SAT_NIGHT) },
  { source: `${arg(18)} Abs. 1`, what: 'Sonntagsarbeit: So 10:00–14:00', expected: H(4), actual: found('sunday', on('2027-08-08', '10:00-14:00')) },
  { source: `${arg(18)} Abs. 1`, what: 'Sonntagsarbeit: So 22:00–24:00, der Sonntag endet um 23:00', expected: H(1), actual: found('sunday', on('2027-08-08', '22:00-24:00')) },
  { source: `${arg('20a')} Abs. 1`, what: 'Arbeit am 1. August 2028 (Dienstag), 08:00–12:00: dem Sonntag gleichgestellt', expected: H(4), actual: found('sunday', on('2028-08-01', '08:00-12:00')) },
  { source: `[Liste des SECO](${SECO_DAYS})`, what: 'Arbeit am 1. Mai 2028 in Solothurn, 08:00–12:00 und 13:00–17:00: gleichgestellt ab 12 Uhr', expected: H(4), actual: found('sunday', on('2028-05-01', '08:00-12:00', '13:00-17:00'), MAX45, plan('SO', 504, 504, 504, 504, 504)) },
  { source: `${arg('20a')} Abs. 1`, what: 'Arbeit an Pfingstmontag 2027 in Uri: nicht gleichgestellt, arbeitsrechtlich ein Werktag', expected: 0, actual: found('sunday', on('2027-05-17', '08:00-12:00'), MAX45, plan('UR', 504, 504, 504, 504, 504)) },
  { source: `${arg('20a')} Abs. 1`, what: 'Arbeit an Auffahrt 2027 (in allen Kantonen gleichgestellt), 08:00–12:00', expected: H(4), actual: found('sunday', on('2027-05-06', '08:00-12:00')) },
];

// ---- 3.3 Überzeit
const TEN = ['07:00-12:00', '13:00-18:00'];
const week = (monday: string, spans: string[], n = 5, saturday?: string[]) => [
  ...Array.from({ length: n }, (_, i) => on(plus(monday, i), ...spans)).flat(), ...(saturday ? on(plus(monday, 5), ...saturday) : []),
];
const sixteen = (saturday: string[]) => Array.from({ length: 16 }, (_, i) => week(plus('2027-05-24', 7 * i), TEN, 5, saturday)).flat();
const NINE_AND_HALF = ['07:00-12:00', '13:00-17:30'];
const ASCENSION_WEEK = ['2027-05-03', '2027-05-04', '2027-05-05', '2027-05-07'].flatMap((d) => on(d, ...NINE_AND_HALF));
// SECO's example: Monday to Thursday 8.5 hours, Friday 7.5.
const SECO_WEEK = plan('ZH', 510, 510, 510, 510, 450);
const EXTRA: Case[] = [
  { source: `${arg(9)} Abs. 1 lit. a`, what: '50 Stunden, Höchstarbeitszeit 45 Stunden', expected: H(5), actual: found('weeklyMaximum', week('2027-06-07', TEN)) },
  { source: `${arg(9)} Abs. 1 lit. b`, what: '50 Stunden, Höchstarbeitszeit 50 Stunden', expected: 0, actual: found('weeklyMaximum', week('2027-06-07', TEN), MAX50) },
  { source: `${v1(16)} Abs. 1`, what: '45 Stunden bis Freitag, dann So 22:00 bis Mo 02:00: die Woche endet am Sonntag um 24:00', expected: H(2), actual: found('weeklyMaximum', [...week('2027-06-07', ['07:00-12:00', '13:00-17:00']), over('2027-06-13 22:00', '2027-06-14 02:00')]) },
  { source: `${arg(12)} Abs. 2 lit. a`, what: '16 Wochen zu 56 Stunden = 176 Stunden Überzeit, erlaubt sind 170', expected: H(6), actual: found('yearlyOvertime', sixteen(['07:00-13:00'])) },
  { source: `${arg(12)} Abs. 2 lit. b`, what: '16 Wochen zu 59 Stunden = 144 Stunden Überzeit bei 50 Stunden, erlaubt sind 140', expected: H(4), actual: found('yearlyOvertime', sixteen(['07:00-12:00', '13:00-17:00']), MAX50) },
  { source: `${v1(23)} Abs. 1, Beispiel`, what: 'Woche mit Auffahrt, Do sonst 8,5 von 41,5 Stunden: Höchstarbeitszeit 35,8 statt 45 Stunden; gearbeitet 38', expected: 38 * 60 - 45 * 60 * (1 - 8.5 / 41.5), actual: found('weeklyMaximum', ASCENSION_WEEK, MAX45, SECO_WEEK) },
  { source: `${v1(23)} Abs. 1`, what: 'Gleiche Woche im Betrieb mit 50 Stunden: Höchstarbeitszeit 39,8 Stunden; gearbeitet 38', expected: 0, actual: found('weeklyMaximum', ASCENSION_WEEK, MAX50, SECO_WEEK) },
  { source: `${v1(23)} Abs. 1`, what: 'Woche mit Auffahrt, wer nur von Montag bis Mittwoch arbeitet: keine Verkürzung; gearbeitet 47', expected: H(2), actual: found('weeklyMaximum', ['2027-05-03', '2027-05-04', '2027-05-05', '2027-05-07'].flatMap((d) => on(d, ...(d === '2027-05-07' ? ['08:00-12:00', '13:00-17:00'] : ['06:00-12:00', '13:00-20:00']))), MAX45, plan('ZH', 510, 510, 510)) },
];

// ---- 4 Holidays: two official lists, copied by hand
const ALL = [...CANTONS] as Canton[];
const but = (...c: Canton[]) => ALL.filter((x) => !c.includes(x));
const of = (s: string) => s.split(' ') as Canton[];
/** SECO, days set equal to Sundays (as of 12.12.2024): a dot in the canton's column. */
const EQUAL: Record<string, Canton[]> = {
  newYear: ALL, berchtold: of('AG BE FR NE TG VD'), epiphany: of('TI'), neRepublic: of('NE'), stJoseph: of('SZ VS'), naefelserFahrt: of('GL'), goodFriday: but('TI', 'VS'),
  easterMonday: of('AG AI AR BE BL BS FR GE GL GR JU SG SH TG TI VD ZH'), labourDay: of('BL BS JU NE SH SO ZH'), ascension: ALL, whitMonday: of('AG AI AR BE BL BS FR GE GR JU SG SH TG VD ZH'),
  corpusChristi: of('AG AI FR JU LU NE NW OW SO SZ UR VS ZG'), nationalDay: ALL, assumption: of('AG FR LU NW OW SO SZ TI UR VS ZG'), genevaFast: of('GE'), federalFastMonday: of('VD'),
  allSaints: of('AG FR GL LU NW OW SG SO SZ TI UR VS ZG'), immaculateConception: of('AG FR NW OW UR VS ZG'), christmas: ALL, stStephen: of('AG AI AR BE BL BS FR GL GR LU NE SG SH TG TI ZH'), genevaRestoration: of('GE'),
};
/** BJ, days that are or count as public holidays (as of 1.1.2011), for the whole canton (or named with its exceptions); without Aargau's 1 May, which the canton's own leaflet denies. */
const LISTED: Record<string, Canton[]> = {
  newYear: ALL, berchtold: of('AG BE FR GL JU LU NE NW OW SG SH SO TG VD VS ZG ZH'), epiphany: of('SZ TI UR'), neRepublic: of('NE'), stJoseph: of('NW SZ TI UR VS'), naefelserFahrt: of('GL'), goodFriday: but('TI', 'VS'),
  easterMonday: but('NE'), labourDay: of('BL BS JU NE SH SO TG TI ZH'), ascension: ALL, whitMonday: but('NE'), corpusChristi: of('AG AI FR JU LU NW OW SO SZ TI UR VS ZG'), juIndependence: of('JU'), peterPaul: of('TI'), nationalDay: ALL,
  assumption: of('AG AI FR JU LU NW OW SO SZ TI UR VS ZG'), genevaFast: of('GE'), federalFastMonday: of('VD'), bruderKlaus: of('OW'), allSaints: of('AG AI FR GL JU LU NW OW SG SO SZ TI UR VS ZG'),
  immaculateConception: of('AG AI FR LU NW OW SZ TI UR VS ZG'), christmas: ALL, stStephen: but('GE', 'JU', 'VD'), genevaRestoration: of('GE'),
};
/** Days only some municipalities have, which the app leaves to the organization (Aargau's by its own leaflet). */
const LOCAL: Partial<Record<Canton, string[]>> = { AG: ['immaculateConception'], NE: ['corpusChristi'] };
/** BJ, group b: no legal holidays, only treated like them (for deadlines), where the app leaves them out. */
const TREATED: Partial<Record<Canton, string[]>> = { NW: ['berchtold'], SG: ['berchtold'], VS: ['berchtold', 'easterMonday', 'whitMonday', 'stStephen'] };
const keysOf = (list: Record<string, Canton[]>, c: Canton) => Object.keys(list).filter((k) => list[k].includes(c));
const appKeys = (year: number, c: Canton) => cantonHolidays(year, c).map((h) => h.key);
/** The days of any year: some apply in some years only. */
const everKeys = (c: Canton) => [...new Set(Array.from({ length: 12 }, (_, i) => appKeys(2026 + i, c)).flat())];
const names = (keys: string[]) => keys.map((k) => HOLIDAY_NAMES[k].de).join(', ') || '–';
const datesOf = (year: number, c: Canton) => cantonHolidays(year, c).map((h) => h.date);

// ---- 5, 6 Targets and vacation
const FULL = 2520; // 42 hours
const MO_FR = [true, true, true, true, true, false, false];
const schedule = (percent: number, days: boolean[], validFrom = '2020-01-01', full = FULL): WorkSchedule => ({ validFrom, workloadPercent: percent, dayMinutes: dayMinutesFor(full, percent, days) });
const model = (s: WorkSchedule | WorkSchedule[], absences: AbsenceSpan[] = [], canton: Canton = 'ZH', more: Partial<WorkTimeModel> = {}): WorkTimeModel => ({
  schedules: Array.isArray(s) ? s : [s], fallback: defaultSchedule(FULL), holidays: holidaysBetween('2026-12-01', '2028-02-01', canton, []), absences, ...more,
});
const target = (d: string, m: WorkTimeModel) => dayTargets(d, plus(d, 1), m)[0];
const targetSum = (from: string, to: string, m: WorkTimeModel) => dayTargets(from, plus(to, 1), m).reduce((s, x) => s + x.target, 0);
const absence = (dateStart: string, dateEnd: string, type: string, moreOf: Partial<AbsenceSpan> = {}): AbsenceSpan => ({ dateStart, dateEnd, halfDay: false, type, ...moreOf });
const FULLTIME = schedule(100, MO_FR);
const HOURS40 = schedule(100, MO_FR, '2020-01-01', 2400);
const TUE_THU = [false, true, true, true, false, false, false];
const eves = (percent: number) => model(schedule(percent, MO_FR), [], 'ZH', { holidayEves: { minutes: 60, excluded: [], holidays: holidaysBetween('2026-12-01', '2028-02-01', 'ZH', []) } });
const sickHalf = target('2027-11-10', model(HOURS40, [absence('2027-11-10', '2027-11-10', 'sickness', { halfDay: true, noOvertime: true })]));
const RULE = (baseDays: number): VacationRule[] => [{ validFrom: '2000-01-01', baseDays, managementDays: null, ageSteps: [] }];
const youngDays = (birthDate: string) => (d: string) => vacationDaysOn(d, RULE(20), { country: 'CH', birthDate, management: [] }).days;
const unpaid = (from: string, to: string, days = 20) => unpaidLeaveCut(days, unpaidLeaveDays(2027, [{ dateStart: from, dateEnd: to, halfDay: false }]), 'CH');
const taken = (from: string, to: string, m: WorkTimeModel) => summarizeDays(dayTargets(from, plus(to, 1), m), new Map(), FULL).vacationDays;

// ---- 7 The sample year
interface Sample {
  name: string; canton: Canton; schedule: WorkSchedule; max: number; start: string; vacationDays: number; absences: AbsenceSpan[]; adjustments: Adjustment[];
  /** Days worked otherwise than by the plan 08:00–12:00, 13:00–17:24. */
  other: Record<string, string[]>;
  /** By hand: days with a target per month, and what is worked above it in the year. */
  targetDays: number[];
}
const PLAN = ['08:00-12:00', '13:00-17:24'];
const each = (from: string, n: number, spans: string[]) => Object.fromEntries(Array.from({ length: n }, (_, i) => [plus(from, i), spans]));
const ANNA: Sample = {
  name: 'Anna Muster', canton: 'ZH', schedule: FULLTIME, max: MAX45, start: '2024-01-01', vacationDays: 25,
  absences: [
    absence('2027-07-12', '2027-07-23', 'vacation'), absence('2027-12-24', '2027-12-24', 'vacation', { halfDay: true }), absence('2027-12-27', '2027-12-31', 'vacation'),
    absence('2027-04-09', '2027-04-09', 'compensation', { fromOvertime: true }), absence('2027-11-16', '2027-11-17', 'sickness', { noOvertime: true }),
  ],
  adjustments: [{ id: '1', balance: 'legal_overtime', kind: 'payout', effectiveDate: '2027-11-30', amount: -120, note: 'Auszahlung' }],
  other: { ...each('2027-03-08', 5, ['08:00-12:00', '13:00-19:00']), ...each('2027-10-04', 5, ['08:00-12:00', '13:00-18:24']), '2027-09-14': [...PLAN, '20:00-22:30'], '2027-12-24': ['08:00-12:12'] },
  targetDays: [20, 20, 21, 22, 19, 22, 12, 22, 22, 21, 20, 17.5],
};
const LUCA: Sample = {
  name: 'Luca Beispiel', canton: 'LU', schedule: schedule(60, TUE_THU), max: MAX50, start: '2027-06-01', vacationDays: 25,
  absences: [absence('2027-10-12', '2027-10-14', 'vacation')], adjustments: [],
  other: Object.fromEntries(['07', '08', '09', '14', '15', '16', '21', '22', '23', '28'].map((d) => [`2027-09-${d}`, ['08:00-12:00', '13:00-17:54']])),
  targetDays: [0, 0, 0, 0, 0, 14, 13, 13, 14, 9, 13, 13],
};
interface SampleYear { s: Sample; m: WorkTimeModel; sessions: TimeSpan[]; attendance: Map<string, number>; holidays: Map<string, Holiday>; balances: YearBalances }
function sampleYear(s: Sample): SampleYear {
  const holidays = holidaysBetween('2024-01-01', '2028-02-01', s.canton, []);
  const m = model(s.schedule, s.absences, s.canton, { holidays });
  const from = s.start > '2027-01-01' ? s.start : '2027-01-01';
  const sessions = dayTargets(from, '2028-01-01', m).flatMap((d) => {
    if (s.other[d.date]) return on(d.date, ...s.other[d.date]);
    return d.target > 0 && !d.fromOvertime ? on(d.date, ...PLAN) : [];
  });
  const attendance = minutesByLocalDay(sessions, '2027-01-01', '2028-01-01', ZONE);
  const balances = computeYearBalances({
    year: 2027, today: '2028-01-05', start: from, until: null, model: m, attendance, closed: [], periodStatus: new Map(), adjustments: s.adjustments, entitlementOverrides: new Map(),
    settings: { fullTimeWeeklyMinutes: FULL, vacationDaysPerYear: s.vacationDays, legalMaxWeeklyMinutes: s.max, legalOvertimeYearLimitMinutes: CH_LABOR_LAW.extraTime!.yearlyLimit(s.max), country: 'CH' },
    vacation: { country: 'CH', birthDate: '1990-05-05', management: [], rules: RULE(s.vacationDays) },
  });
  return { s, m, sessions, attendance, holidays, balances };
}
const ABSENCE_NAMES: Record<string, string> = { vacation: 'Ferien', sickness: 'Krankheit', compensation: 'Kompensation' };
const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const CHECK_NAMES: Record<ActCheck, string> = {
  dailyRest: 'Ruhezeit unter 11 Stunden', breaks: 'Pause zu kurz', span: 'Tag länger als 14 Stunden', weeklyMaximum: 'Überzeit in der Woche', yearlyOvertime: 'Überzeit im Jahr über der Grenze', night: 'Nachtarbeit', sunday: 'Sonntagsarbeit',
};
async function timesheet(y: SampleYear, month: number): Promise<string> {
  const first = `2027-${String(month).padStart(2, '0')}-01`;
  const next = month === 12 ? '2028-01-01' : `2027-${String(month + 1).padStart(2, '0')}-01`;
  const row = y.balances.months[month - 1];
  const file = `Arbeitszeit-${first.slice(0, 7)}-${y.s.name.replace(' ', '-')}.pdf`;
  writeFileSync(join(SAMPLES, file), await renderTimesheetPdf({
    organization: 'Muster AG', country: 'CH', person: y.s.name, periodStart: first, approvedBy: 'Vera Vorgesetzt', approvedAt: `${next}T08:00:00.000Z`, submittedAt: `${next}T07:00:00.000Z`, autoApproved: false, timeZone: ZONE,
    days: dayTargets(first, next, y.m).map((d) => {
      const h = y.holidays.get(d.date);
      const worked = y.attendance.get(d.date) ?? 0;
      return { date: d.date, target: d.target, actual: worked, forfeited: worked - creditedAttendance(d, worked) || undefined, holiday: h && d.holiday ? holidayName(h, 'de') : undefined, absence: d.absence && d.absenceType ? ABSENCE_NAMES[d.absenceType] : undefined };
    }),
    totals: { ...row, absenceByType: Object.fromEntries(Object.entries(row.absenceByType).map(([k, v]) => [ABSENCE_NAMES[k], v])) },
  }, 'de', `${next}T09:00:00.000Z`));
  return `[${MONTHS[month - 1]} 2027](beispiele/${file})`;
}

const TESTS = [
  'test/api/working-time-act.test.ts', 'test/api/work-time-day.test.ts', 'test/api/balances.test.ts', 'test/api/time-recording.test.ts', 'test/api/work-schedules.test.ts', 'test/api/timesheets.test.ts',
  'packages/shared/src/worktime.test.mjs', 'packages/shared/src/vacation.test.mjs', 'packages/shared/src/country.test.mjs',
];

async function main() {
  const tests = runCoreTests(TESTS);
  const version = git(CORE, 'log', '-1', '--format=%h');
  const dirty = git(CORE, 'status', '--porcelain') !== '';

  p('## 3. Arbeitsgesetz: Beispiele aus Gesetz und Wegleitung', '');
  para('Das Staatssekretariat für Wirtschaft (SECO) erklärt das Arbeitsgesetz (ArG) und seine Verordnung 1 (ArGV 1) in einer Wegleitung und rechnet darin einige Fälle vor.',
    'Fälle mit «Beispiel» in der Spalte «Quelle» stammen von dort; die übrigen wenden den Gesetzestext auf eine einfache Zeit an.',
    'Die App gibt Hinweise, sie urteilt nicht: ob eine Bewilligung oder eine Ausnahme vorliegt, weiss sie nicht.');
  p('### 3.1 Pausen', '');
  table(['Quelle', 'Fall', 'nach Gesetz', 'berechnet', ''], BREAKS.map((c) => { const a = found('breaks', c.sessions) > 0; return [c.source, c.what, yes(c.expected), yes(a), note('Pausen', a === c.expected)]; }));
  para('Unterbrüche unter 15 Minuten zählt die App nicht als Pause.',
    'Die Ausnahme sind Kurzpausen ab 10 Minuten neben der halben Stunde, wenn jemand mehr als 9 Stunden arbeitet; die 10 Minuten sind eine Festlegung der App, das Gesetz nennt keine Zahl.');
  p('### 3.2 Ruhezeit und Länge des Arbeitstags', '');
  cases('Ruhezeit und Tageslänge', 'Es fehlen', REST);
  para('Einmal pro Woche darf die Ruhezeit auf 8 Stunden sinken, wenn der Durchschnitt über zwei Wochen 11 Stunden erreicht.',
    'Die App zeigt darum jede kürzere Ruhezeit mit der fehlenden Zeit, und eine Person beurteilt sie.');
  cases('Ruhezeit und Tageslänge', 'Zu lang um', SPAN);
  p('### 3.3 Nacht- und Sonntagsarbeit', '');
  cases('Nacht- und Sonntagsarbeit', 'Stunden', NIGHT);
  para('Der Sonntag dauert von Samstag 23 Uhr bis Sonntag 23 Uhr; ein gleichgestellter Feiertag beginnt und endet ebenso.',
    'Welche Feiertage gelten, richtet sich nach dem Arbeitsort der Person; nimmt die Firma einen Tag aus ihrem Kalender, meldet die App dort keine Feiertagsarbeit.');
  p('### 3.4 Überzeit', '');
  cases('Überzeit', 'Stunden', EXTRA);
  para('Fällt ein gleichgestellter Feiertag auf einen Arbeitstag, sinkt die Höchstarbeitszeit dieser Woche im gleichen Verhältnis, und die Überzeit beginnt früher.',
    'Wer am Feiertag selbst mehr als fünf Stunden arbeitet, bekommt einen Ersatzruhetag, und nach dem Gesetz sinkt die Höchstarbeitszeit erst in dessen Woche.',
    'Den Ersatzruhetag kennt die App nicht (Kapitel 9).');

  p('## 4. Feiertage', '');
  p('### 4.1 Den Sonntagen gleichgestellte Feiertage', '');
  para(`Massgebend für das Arbeitsgesetz ist die [Liste des SECO](${SECO_DAYS}), Stand 12. Dezember 2024.`,
    'Verglichen wird, ob die App genau diese Tage im Kanton als gleichgestellt führt: nur sie zählen als Sonntagsarbeit und verkürzen die Höchstarbeitszeit.');
  const equalKeys = (c: Canton) => [...new Set(Array.from({ length: 12 }, (_, i) => cantonHolidays(2026 + i, c).filter((h) => h.sundayFromHour !== undefined).map((h) => h.key)).flat())];
  table(['Kanton', 'gleichgestellt nach SECO', 'davon in der App', 'fehlt', 'zu viel', 'nur in einzelnen Gemeinden, nicht in der App', ''], ALL.map((c) => {
    const local = LOCAL[c] ?? [], want = keysOf(EQUAL, c), have = equalKeys(c);
    const miss = want.filter((k) => !have.includes(k) && !local.includes(k)), extra = have.filter((k) => !want.includes(k));
    return [c, want.length, want.filter((k) => have.includes(k)).length, names(miss), names(extra), names(local), note('Feiertage: Liste des SECO', !miss.length && !extra.length)];
  }), [1, 2]);
  para(`Mariä Empfängnis gilt im Aargau nur in Laufenburg, Muri und einigen Gemeinden im Bezirk Rheinfelden ([Merkblatt des Kantons](${AG_DAYS})), Fronleichnam in Neuenburg nur in Le Landeron.`,
    'Für den ganzen Kanton wären diese Tage falsch; eine Firma dort trägt sie in den Einstellungen selbst ein.',
    'Im Aargau und in Freiburg gelten auch andere Tage nur in einem Teil des Kantons: dort nimmt die Firma heraus, was bei ihr nicht gilt.',
    'Der 1. Mai ist im Kanton Solothurn ab 12 Uhr Feiertag, in der App ein halber Tag.');
  p('### 4.2 Alle Feiertage im Kanton', '');
  para(`Das Bundesamt für Justiz (BJ) führt die [gesetzlichen Feiertage und die Tage, die so behandelt werden](${BJ}).`,
    'Die Liste ist vom 1. Januar 2011 und auf der Website des BJ nicht mehr unter der alten Adresse abrufbar; hier steht die archivierte Fassung.',
    'Sie ist für Fristen gemacht: ob ein Tag bezahlt frei ist, regelt der Arbeitsvertrag.');
  table(['Kanton', 'nach BJ', 'in der App', 'fehlt', 'zu viel', 'nicht in der App: kein gesetzlicher Feiertag, nur so behandelt', ''], ALL.map((c) => {
    const treated = TREATED[c] ?? [], want = keysOf(LISTED, c).filter((k) => !(LOCAL[c] ?? []).includes(k)), have = everKeys(c);
    const miss = want.filter((k) => !have.includes(k) && !treated.includes(k)), extra = have.filter((k) => !want.includes(k));
    return [c, want.length, have.length, names(miss), names(extra), names(treated), note('Feiertage: Liste des BJ', !miss.length && !extra.length)];
  }), [1, 2]);
  para('Das BJ trennt gesetzliche Feiertage von Tagen, die nur wie solche behandelt werden; einige der zweiten Gruppe führt die App nicht.',
    'Gibt eine Firma dort frei, trägt sie den Tag selbst ein.',
    `Beim 1. Mai im Aargau folgt der Vergleich dem neueren [Merkblatt des Kantons](${AG_DAYS}): er ist dort kein gesetzlicher Feiertag.`,
    `In Neuenburg sind Ostermontag und Pfingstmontag nach dem [Gesetz](${NE_LAW}) keine Feiertage; eine Firma, die sie frei gibt, trägt sie ein.`);
  p('### 4.3 Tage, die nur in manchen Jahren gelten', '');
  const has = (y: number, c: Canton, k: string) => appKeys(y, c).includes(k);
  const conditional: [string, string, number, Canton, string, boolean][] = [
    ['AR', 'Stephanstag 2026: Weihnachten ist ein Freitag', 2026, 'AR', 'stStephen', false], ['AR', 'Stephanstag 2029: Weihnachten ist ein Dienstag', 2029, 'AR', 'stStephen', true],
    ['AI', 'Stephanstag 2028: Weihnachten ist ein Montag', 2028, 'AI', 'stStephen', false], ['UR', 'Stephanstag 2026: Weihnachten ist ein Freitag', 2026, 'UR', 'stStephen', true],
    ['NE', '2. Januar 2034: Neujahr ist ein Sonntag', 2034, 'NE', 'berchtold', true], ['NE', '2. Januar 2026: Neujahr ist ein Donnerstag', 2026, 'NE', 'berchtold', false],
    ['NE', '26. Dezember 2033: Weihnachten ist ein Sonntag', 2033, 'NE', 'stStephen', true],
  ];
  table(['Kanton', 'Fall', 'amtlich', 'berechnet', ''], conditional.map(([c, what, y, k, key, want]) => { const a = has(y, k, key); return [c, what, want ? 'Feiertag' : 'kein Feiertag', a ? 'Feiertag' : 'kein Feiertag', note('Feiertage: nur in manchen Jahren', a === want)]; }));
  para('Der Stephanstag entfällt in den beiden Appenzell (SECO und BJ), wenn Weihnachten auf einen Montag oder Freitag fällt.',
    `In Uri nennt das BJ 2011 die gleiche Bedingung; die [Übersicht des Kantons](${UR_DAYS}) von 2023 und das Gesetz über den Ladenschluss und die Sonntagsruhe (Art. 9) kennen sie nicht, darum gilt der Tag dort in jedem Jahr.`,
    `In Neuenburg gelten der 2. Januar und der 26. Dezember nur, wenn der Tag davor ein Sonntag ist ([Gesetz](${NE_LAW}), Art. 3).`);
  p('### 4.4 Daten der beweglichen Feiertage', '');
  const SZ26 = '01-01 01-06 03-19 04-03 04-06 05-14 05-25 06-04 08-01 08-15 11-01 12-08 12-25 12-26';
  const SZ27 = '01-01 01-06 03-19 03-26 03-29 05-06 05-17 05-27 08-01 08-15 11-01 12-08 12-25 12-26';
  const BS27 = '01-01 03-26 03-29 05-01 05-06 05-17 08-01 12-25 12-26';
  table(['Amtliche Liste', 'Tage', 'gleich in der App', ''], ([[`[Kanton Schwyz 2026](${SZ})`, 2026, 'SZ', SZ26], [`[Kanton Schwyz 2027](${SZ})`, 2027, 'SZ', SZ27], [`[Kanton Basel-Stadt 2027](${BS})`, 2027, 'BS', BS27]] as [string, number, Canton, string][]).map(([n, y, c, list]) => {
    const want = list.split(' ').map((d) => `${y}-${d}`), have = datesOf(y, c);
    return [n, want.length, want.filter((d) => have.includes(d)).length, note('Feiertage: Daten', want.join() === have.join())];
  }), [1, 2]);
  para('Oster- und Pfingstsonntag führt die App nicht auf, weil sie immer Sonntage sind.');

  p('## 5. Sollzeit, Feiertage und Absenzen', '');
  para('Die Sollzeit eines Tages ist die geplante Zeit minus Feiertag minus bewilligte Absenz.', 'Alle Fälle: 42-Stunden-Woche (8:24 pro Tag), Kanton Zürich, wenn nichts anderes steht.');
  checks('Sollzeit', [
    { what: 'Vollzeit, Dienstag', why: '42 ÷ 5', expected: H(8, 24), actual: target('2027-03-02', model(FULLTIME)).target },
    { what: '80 % an vier Tagen, Montag', why: '42 × 80 % ÷ 4', expected: H(8, 24), actual: target('2027-03-01', model(schedule(80, [true, true, true, true, false, false, false]))).target },
    { what: '90 % an fünf Tagen, ganze Woche', why: '42 × 90 %', expected: H(37, 48), actual: targetSum('2027-06-07', '2027-06-13', model(schedule(90, MO_FR))) },
    { what: 'Woche mit Auffahrt, Vollzeit', why: '4 × 8:24', expected: H(33, 36), actual: targetSum('2027-05-03', '2027-05-09', model(FULLTIME)) },
    { what: 'Pfingstmontag, 60 % von Dienstag bis Donnerstag: ganze Woche', why: `kein Nachbezug ([Basel-Stadt, Ziffer 5](${BS_VACATION})): 3 × 8:24`, expected: H(25, 12), actual: targetSum('2027-05-17', '2027-05-23', model(schedule(60, TUE_THU))) },
    { what: '1. Mai 2028 (Montag) in Solothurn, Vollzeit', why: 'Feiertag ab 12 Uhr: 8:24 ÷ 2', expected: H(4, 12), actual: target('2028-05-01', model(FULLTIME, [], 'SO', { holidays: holidaysBetween('2028-01-01', '2029-01-01', 'SO', []) })).target },
    { what: 'Halber Ferientag', why: '8:24 ÷ 2', expected: H(4, 12), actual: target('2027-03-02', model(FULLTIME, [absence('2027-03-02', '2027-03-02', 'vacation', { halfDay: true })])).target },
    { what: 'Kompensation eines ganzen Tages', why: 'Sollzeit bleibt, der Saldo sinkt', expected: H(8, 24), actual: target('2027-04-09', model(FULLTIME, [absence('2027-04-09', '2027-04-09', 'compensation', { fromOvertime: true })])).target },
    { what: 'Halber Tag krank bei 8 Stunden, 6:30 gearbeitet: angerechnet', why: 'krank 4:00, also höchstens 4:00', expected: H(4), actual: creditedAttendance(sickHalf, H(6, 30)) },
    { what: 'Vor Karfreitag eine Stunde frei (Einstellung der Firma), Vollzeit', why: '8:24 − 1:00', expected: H(7, 24), actual: target('2027-03-25', eves(100)).target },
    { what: 'Das Gleiche bei 50 % an fünf Tagen', why: '4:12 − 0:30', expected: H(3, 42), actual: target('2027-03-25', eves(50)).target },
    { what: 'Nachtschicht 22:00–06:00 bei der Umstellung auf Sommerzeit', why: '8:00 − 1:00', expected: H(7), actual: [...minutesByLocalDay([over('2027-03-27 22:00', '2027-03-28 06:00')], '2027-01-01', '2028-01-01', ZONE).values()].reduce((a, b) => a + b, 0) },
    { what: 'Nachtschicht 22:00–06:00 bei der Umstellung auf Winterzeit', why: '8:00 + 1:00', expected: H(9), actual: [...minutesByLocalDay([over('2027-10-30 22:00', '2027-10-31 06:00')], '2027-01-01', '2028-01-01', ZONE).values()].reduce((a, b) => a + b, 0) },
  ]);

  p('## 6. Ferien', '');
  para('Die App rechnet Ferien in Vollzeittagen: ein Tag bei 40 % kostet so viel, wie an diesem Tag geplant war.',
    `Vergleichswerte aus dem [Merkblatt Ferien des Kantons Basel-Stadt](${BS_VACATION}) (Stand 30.10.2025) sind mit «Merkblatt» bezeichnet.`);
  const vac: [string, string, number, number][] = [
    ['40 % an zwei Tagen, 4 Wochen Ferien', 'Merkblatt, Beispiel Ziffer 1: 8 Tage', 8, vacationEntitlement(2027, 20, [schedule(40, [true, true, false, false, false, false, false])], defaultSchedule(FULL))],
    ['Unter 20 Jahren, Firma gibt 20 Tage', 'Merkblatt Ziffer 1: 5 Wochen', 25, vacationEntitlement(2027, youngDays('2009-02-01'), [FULLTIME], FULLTIME)],
    ['20. Geburtstag am 1. Juli 2027', 'Merkblatt Ziffer 1, anteilsmässig: (181 × 25 + 184 × 20) ÷ 365', 22.48, vacationEntitlement(2027, youngDays('2007-07-01'), [FULLTIME], FULLTIME)],
    ['Eintritt am 1. März, 20 Tage', '306 ÷ 365 × 20', 16.77, vacationEntitlement(2027, 20, [FULLTIME], FULLTIME, '2027-03-01')],
    ['Austritt am 31. August, 20 Tage', '243 ÷ 365 × 20', 13.32, vacationEntitlement(2027, 20, [FULLTIME], FULLTIME, null, '2027-09-01')],
    ['Ab 1. Juli 60 % statt 100 %, 25 Tage', '(181 + 184 × 60 %) ÷ 365 × 25', 19.96, vacationEntitlement(2027, 25, [FULLTIME, schedule(60, TUE_THU, '2027-07-01')], FULLTIME)],
    ['Ferien vom 3. bis 7. Mai mit Auffahrt: bezogen', 'Merkblatt Ziffer 5: Feiertage zählen nicht', 4, taken('2027-05-03', '2027-05-07', model(FULLTIME, [absence('2027-05-03', '2027-05-07', 'vacation')]))],
    ['Kürzung pro Monat bei 4 Wochen', 'Merkblatt Ziffer 7: 1,67', 1.67, unpaidLeaveCut(20, 22, 'CH')],
    ['Kürzung pro Monat bei 5 Wochen', 'Merkblatt Ziffer 7: 2,08', 2.08, unpaidLeaveCut(25, 22, 'CH')],
    ['Kürzung pro Monat bei 6 Wochen', 'Merkblatt Ziffer 7: 2,5', 2.5, unpaidLeaveCut(30, 22, 'CH')],
    ['Unbezahlter Urlaub 1. bis 31. März (23 Arbeitstage), 20 Tage', 'Merkblatt Ziffer 7: über 21,75 Arbeitstage, 1/12', 1.67, unpaid('2027-03-01', '2027-03-31')],
    ['Unbezahlter Urlaub 1. Juni bis 31. August (66 Arbeitstage), 20 Tage', 'Merkblatt Ziffer 7: ab 65,25 Arbeitstagen, 3/12', 5, unpaid('2027-06-01', '2027-08-31')],
    ['Unbezahlter Urlaub 1. bis 30. Mai (20 Arbeitstage), 20 Tage', 'Merkblatt Ziffer 7: bis 21,75 Arbeitstage keine Kürzung', 0, unpaid('2027-05-01', '2027-05-30')],
  ];
  table(['Fall', 'Rechnung oder Quelle', 'erwartet (Tage)', 'berechnet', ''], vac.map(([a, b, e, x]) => [a, b, days2(e), days2(x), verdict('Ferien', e, x)]), [2, 3]);
  para('Das Gesetz sagt nur «Monat» (OR Art. 329b); die App nimmt wie der Kanton Basel-Stadt 21,75 Arbeitstage von Montag bis Freitag, auch bei Teilzeit.',
    'Ein einzelner Monat mit weniger als 22 Arbeitstagen, zum Beispiel der Februar, kürzt darum nicht.');
  para('Bei Ein- und Austritt rechnet die App auf den Tag genau, nicht in ganzen Monaten (10 ÷ 12 von 20 Tagen wären 16,67).');

  p('## 7. Ein ganzes Jahr mit zwei Personen', '');
  para('Zwei erfundene Personen, Jahr 2027, 42-Stunden-Woche.', 'Die Spalte «erwartet» zählt die Arbeitstage von Hand im Kalender.');
  const years = [ANNA, LUCA].map(sampleYear);
  const G = 'Musterjahr';
  const intro = [
    ['Vollzeit im Büro in Zürich, Höchstarbeitszeit 45 Stunden, 25 Ferientage.', 'Im März eine Woche mit 50 Stunden, im April ein Tag Kompensation, am 14. September ein Abendeinsatz bis 22:30, im Oktober eine Woche mit 47 Stunden, im November zwei Tage krank und 2 Stunden Überzeit ausbezahlt, 15,5 Tage Ferien.'],
    ['60 % von Dienstag bis Donnerstag in Luzern, Höchstarbeitszeit 50 Stunden, Eintritt am 1. Juni, 25 Ferientage bei Vollzeit.', 'Im September an zehn Tagen eine halbe Stunde länger, im Oktober drei Tage Ferien.'],
  ];
  const samplePdfs = [[3, 9, 11], [9, 12]];
  for (const [i, y] of years.entries()) {
    const b = y.balances;
    p(`### 7.${i + 1} ${y.s.name}`, '');
    para(...intro[i]);
    const links: string[] = [];
    for (const m of samplePdfs[i]) links.push(await timesheet(y, m));
    const csv = `Zeiten-2027-${y.s.name.replace(' ', '-')}.csv`;
    const local = (d: Date) => new Intl.DateTimeFormat('de-CH', { timeZone: ZONE, hour: '2-digit', minute: '2-digit' }).format(d);
    const localDay = (d: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: ZONE }).format(d);
    writeFileSync(join(SAMPLES, csv), `\uFEFFDatum;Von;Bis\r\n${y.sessions.map((s) => `${date(localDay(s.start as Date))};${local(s.start as Date)};${local(s.end as Date)}`).join('\r\n')}\r\n`);
    para(`Monatsblätter als PDF, wie die Person sie erhält: ${links.join(', ')}.`, `Alle erfassten Zeiten: [${csv}](beispiele/${csv}).`);
    const months = b.months.filter((m) => m.status !== 'before-start');
    table(['Monat', 'Arbeitstage von Hand', 'Soll erwartet', 'Soll berechnet', '', 'gearbeitet', 'Differenz', 'Buchung', 'Saldo', 'davon Überzeit', 'Ferien'], months.map((m) => {
      const n = Number(m.month.slice(5, 7)) - 1;
      const want = y.s.targetDays[n] * H(8, 24);
      return [MONTHS[n], days2(y.s.targetDays[n]), hm(want), hm(m.target), verdict(G, want, m.target, 0.5), hm(m.actual), hm(m.delta), m.adjustmentMinutes + m.legalOvertimeAdjustments ? hm(m.adjustmentMinutes + m.legalOvertimeAdjustments) : '', hm(m.overtimeBalance), hm(m.legalOvertimeBalance), m.vacationDays ? days2(m.vacationDays) : ''];
    }), [1, 2, 3, 5, 6, 7, 8, 9, 10]);
    const sumOf = (f: (m: (typeof months)[number]) => number) => months.reduce((s, m) => s + f(m), 0);
    const sums = i === 0
      ? [
        { what: 'Saldo am Jahresende', why: '+8:00 − 8:24 + 2:30 + 5:00 − 2:00', expected: H(5, 6), actual: b.overtime.closing },
        { what: 'Überzeit im Jahr', why: '(50 − 45) + (47 − 45); eine Auszahlung baut das Jahreskontingent nicht ab', expected: H(7), actual: b.legalOvertime!.accrued },
        { what: 'Überzeit, die noch offen ist', why: '7:00 − 2:00', expected: H(5), actual: b.legalOvertime!.closing },
      ]
      : [
        { what: 'Saldo am Jahresende', why: '10 × 0:30', expected: H(5), actual: b.overtime.closing },
        { what: 'Überzeit im Jahr', why: 'nie über 50 Stunden in der Woche', expected: 0, actual: b.legalOvertime!.accrued },
      ];
    checks(G, [...sums, { what: 'Gearbeitete Zeit im Jahr', why: 'Summe der erfassten Zeiten (CSV)', expected: y.sessions.reduce((s, x) => s + ((x.end as Date).getTime() - (x.start as Date).getTime()) / 60000, 0), actual: sumOf((m) => m.actual) }]);
    const v: [string, string, number, number][] = i === 0
      ? [['Ferienanspruch', 'ganzes Jahr, Vollzeit', 25, b.vacation.entitlement], ['Bezogen', '10 + 0,5 + 5', 15.5, b.vacation.taken], ['Rest', '25 − 15,5', 9.5, b.vacation.remaining]]
      : [['Ferienanspruch', '25 × 60 % × 214 ÷ 365', 8.79, b.vacation.entitlement], ['Bezogen', '3 Tage zu 8:24', 3, b.vacation.taken], ['Rest', '8,79 − 3', 5.79, b.vacation.remaining]];
    table(['Ferien', 'Rechnung', 'erwartet (Tage)', 'berechnet', ''], v.map(([a, w, e, x]) => [a, w, days2(e), days2(x), verdict(G, e, x)]), [2, 3]);
    const f = findings(y.sessions, y.s.max);
    const want: [ActCheck, string, number][] = i === 0 ? [...Array.from({ length: 5 }, (_, n): [ActCheck, string, number] => ['breaks', plus('2027-03-08', n), 15]), ['weeklyMaximum', '2027-03-08', H(5)], ['span', '2027-09-14', 30], ['dailyRest', '2027-09-15', H(1, 30)], ['weeklyMaximum', '2027-10-04', H(2)]] : [];
    p('Hinweise zum Arbeitsgesetz im ganzen Jahr:', '');
    if (i === 0) para('In der Märzwoche dauert der Nachmittag von 13 bis 19 Uhr, also 6 Stunden: es fehlt jeden Tag eine zusätzliche Pause von 15 Minuten.');
    const seen = new Set([...want.map(([c, d]) => `${c}|${d}`), ...f.map((x) => `${x.check}|${x.date}`)]);
    if (!seen.size) { table(['Hinweise', 'erwartet', 'berechnet', ''], [['alle', 0, f.length, note(G, f.length === 0)]], [1, 2]); }
    else table(['Tag', 'Hinweis', 'erwartet', 'berechnet', ''], [...seen].map((k) => { const [c, d] = k.split('|'); const e = want.find((x) => x[0] === c && x[1] === d)?.[2] ?? 0; const a = f.find((x) => x.check === c && x.date === d)?.minutes ?? 0; return [wday(d), CHECK_NAMES[c as ActCheck], hm(e), hm(a), verdict(G, e, a, 0.5)]; }), [2, 3]);
  }

  p('## 8. Automatische Tests', '');
  para(`Zur Arbeitszeit gehören eigene Tests, die bei jeder Änderung laufen; für diese Fassung liefen ${tests.pass + tests.fail}, davon ${tests.pass} erfolgreich und ${tests.fail} fehlgeschlagen.`, 'Die Namen sind englisch, wie der Code; einige betreffen auch andere Länder.');
  for (const f of tests.files) if (f.tests.length) p(`**${f.name}**`, '', ...f.tests.map((t) => `- ${t.replace(/\\'/g, "'")}`), '');

  p('## 9. Grenzen', '');
  p('**Was die App im Arbeitsgesetz nicht prüft**', '',
    `- Der Ersatzruhetag nach Arbeit an einem Feiertag: seine Woche hat eine kürzere Höchstarbeitszeit (${v1(23)} Abs. 2; im Beispiel des SECO 36 statt 45 Stunden). Die App rechnet dort mit der vollen Höchstarbeitszeit und zeigt zu wenig Überzeit.`,
    '- Höchstens zwei Stunden Überzeit am Tag (ArG Art. 12 Abs. 2).',
    '- Nachtarbeit: höchstens 9 Stunden in 10 Stunden, Zuschläge in Lohn oder Zeit (ArG Art. 17a und 17b).',
    `- Wöchentlicher Ruhetag von 35 Stunden, höchstens sechs Arbeitstage nacheinander, freier Sonntag in zwei Wochen, freier Halbtag und Ersatzruhe (${v1(21)}).`,
    '- Jugendliche: 12 Stunden Ruhezeit und höchstens 9 Stunden am Tag.',
    '- Schwangere und Stillende.',
    '- Pikettdienst und das Verkürzen der Ruhezeit durch Piketteinsätze.',
    '- Sonderbestimmungen einzelner Branchen (ArGV 2), Bewilligungen und Gesamtarbeitsverträge.',
    '- Das betriebliche Verschieben von Tag, Abend und Sonntag um eine Stunde.',
    '- Die Frist von 14 Wochen, in der Überzeit mit Freizeit ausgeglichen wird, und die 60 Stunden ohne Zuschlag im Büro (ArG Art. 13).', '',
    '**Was von Hand zu tun ist**', '',
    `- Ferien bei langer Krankheit, Unfall oder Schwangerschaft kürzt die App nicht; die Beispiele A bis D im [Merkblatt Ferien](${BS_VACATION}) rechnet HR selbst und trägt den Anspruch ein.`,
    '- Die Kürzung bei unbezahltem Urlaub zählt nach Kalenderjahr, das Gesetz nach Dienstjahr.',
    '- Feiertage, die nur in einzelnen Gemeinden gelten, und im Aargau und in Freiburg die Tage, die am Arbeitsort nicht gelten.',
    '- Der Dienstplan prüft geplante Wochen mit der vollen Höchstarbeitszeit, auch wenn ein Feiertag darin liegt.',
    '- Bereits abgeschlossene Monate behalten die Überzeit, mit der sie abgeschlossen wurden.', '',
    '**Wie gerechnet wird**', '',
    '- Die Prüfung sieht nur, was erfasst ist: eine Pause ohne Ausstempeln fehlt ihr.',
    '- Ein Arbeitstag sind alle Einsätze, die an diesem Kalendertag beginnen; eine Nachtschicht gehört zum Tag, an dem sie anfängt, auch nach einem Unterbruch von höchstens drei Stunden nach Mitternacht.',
    '- Bei Gleitzeit misst das Gesetz die Pause an der durchschnittlichen Sollzeit; die App nimmt die Arbeitszeit des Tages.', '');

  // ---- Head
  const { groups, all, ok } = summary();
  const body = out.splice(0);
  p('# Wie Apensum Arbeitszeit in der Schweiz rechnet: Regeln, Beispiele, Belege', '');
  p('> Noch nicht von einer Fachperson geprüft.', '');
  para('Dieses Dokument zeigt, wie Apensum Arbeitszeit, Überzeit, Feiertage und Ferien nach Schweizer Recht rechnet, damit Personalverantwortliche, Treuhänderinnen und Kontrollorgane es nachprüfen können.',
    'Es wird aus der Software erzeugt: jede Zahl in der Spalte «berechnet» kommt aus dem Programm, das auch die echten Zeiten auswertet.');
  para('Das Dokument ersetzt keine Rechtsberatung und keine Kontrolle durch das Arbeitsinspektorat.');
  p('## 1. Ergebnis', '');
  para(ok === all ? `Alle ${ok} Vergleiche stimmen überein.` : `${ok} von ${all} Vergleichen stimmen überein, ${all - ok} weichen ab.`, ...(ok === all ? [] : ['Unter jeder Tabelle mit Abweichungen steht, warum.']), 'Was die Software nicht prüft, steht in Kapitel 9.');
  table(['Gruppe', 'Vergleiche', 'stimmen', 'weichen ab'], groups.map((g) => [g.name, g.all, g.ok, g.all - g.ok || '–']), [1, 2, 3]);
  table(['Stand', ''], [
    ['Kern der Software', `Version \`${version}\`${dirty ? ' mit noch nicht veröffentlichten Änderungen' : ''} vom ${git(CORE, 'log', '-1', '--format=%cd', '--date=format:%d.%m.%Y')}`],
    ['Automatische Tests', `${tests.pass} erfolgreich, ${tests.fail} fehlgeschlagen`],
  ]);
  p('**Inhalt:** 1 Ergebnis · 2 Gesetzliche Werte · 3 Arbeitsgesetz · 4 Feiertage · 5 Sollzeit, Feiertage und Absenzen · 6 Ferien · 7 Ein ganzes Jahr mit zwei Personen · 8 Automatische Tests · 9 Grenzen', '');
  p('## 2. Gesetzliche Werte', '');
  const extra = CH_LABOR_LAW.extraTime!, vacation = CH_LABOR_LAW.vacation!;
  const br = [...BREAK_RULES].reverse();
  const G2 = 'Gesetzliche Werte';
  const law: [string, string, string, string][] = [
    ['Wöchentliche Höchstarbeitszeit', arg(9), '45 oder 50 Stunden', `${extra.weeklyMaximums.map((m) => m.minutes / 60).join(' oder ')} Stunden`],
    ['Überzeit im Kalenderjahr', arg(12), '170 Stunden (bei 45), 140 Stunden (bei 50)', `${extra.yearlyLimit(MAX45) / 60} Stunden (bei 45), ${extra.yearlyLimit(MAX50) / 60} Stunden (bei 50)`],
    ['Pausen', arg(15), '15 Minuten über 5,5 Stunden, 30 Minuten über 7 Stunden, 60 Minuten über 9 Stunden', br.map((r) => `${r.minutes} Minuten über ${String(r.over / 60).replace('.', ',')} Stunden`).join(', ')],
    ['Tägliche Ruhezeit', arg('15a'), '11 Stunden', `${MIN_DAILY_REST_MINUTES / 60} Stunden`],
    ['Tages- und Abendarbeit mit Pausen', arg(10), 'innerhalb von 14 Stunden', `innerhalb von ${MAX_DAY_SPAN_MINUTES / 60} Stunden`],
    ['Ferien', 'OR Art. 329a', '4 Wochen, bis zum 20. Geburtstag 5 Wochen', `${vacation.minimumDays(30, 30) / 5} Wochen, bis zum ${vacation.adultFrom}. Geburtstag ${vacation.minimumDays(19, 19) / 5} Wochen`],
    ['Aufbewahrung der Zeiten', v1(73), 'mindestens 5 Jahre', `mindestens ${CH_LABOR_LAW.recordKeeping!.retentionYears} Jahre`],
  ];
  table(['Regel', 'Quelle', 'Gesetz', 'in der Software', ''], law.map(([a, b, e, x]) => [a, b, e, x, note(G2, e === x)]));
  para(`Eine Übersicht gibt die Broschüre [Arbeits- und Ruhezeiten: Das Wichtigste in Kürze](${LEAFLET}) des SECO.`);
  const { all: total, ok: agree, groups: g2 } = summary();
  // The values' group is counted once the table is written: put the summary's lines right.
  const head = out.map((l) => l.replace(ok === all ? `Alle ${ok} Vergleiche` : `${ok} von ${all} Vergleichen`, agree === total ? `Alle ${agree} Vergleiche` : `${agree} von ${total} Vergleichen`));
  const row = head.findIndex((l) => l.startsWith(`| ${groups[0].name} |`));
  const v = g2.find((x) => x.name === G2)!;
  head.splice(row, 0, `| ${G2} | ${v.all} | ${v.ok} | ${v.all - v.ok || '–'} |`);
  writeFileSync(join(OUT, 'README.md'), text([...head, ...body]));
  console.log(`${agree}/${total} agree; tests ${tests.pass}/${tests.pass + tests.fail}`);
  for (const g of g2) if (g.ok < g.all) console.log('  differs:', g.name, g.all - g.ok);
}
void main().catch((e) => { console.error(e); process.exit(1); });

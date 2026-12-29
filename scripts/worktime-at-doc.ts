// Writes docs/worktime-at/README.md and docs/worktime-at/beispiele/*: how the app counts working time in Austria (the
// checks of the Arbeitszeitgesetz and the Arbeitsruhegesetz, public holidays, targets, vacation, balances), shown on
// official examples and on a sample year. Every "berechnet" comes from the core itself (.core), every "erwartet" is
// written here by hand from the source named beside it. A case that differs is shown as differing, never left out.
//
//   cd .core/apps/api && NODE_PATH=./node_modules npx tsx --conditions=source ../../../scripts/worktime-at-doc.ts
import { AT, AT_HOLIDAY_NAMES, AT_LABOR_LAW, BUNDESLAENDER, austrianHolidays } from '../.core/packages/shared/src/country/at';
import { unpaidLeaveCut } from '../.core/packages/shared/src/vacation';
import { runCoreTests } from './doc-lib';
import { COUNTRY_TESTS, H, MO_FR, TUE_THU, date, plus, worktimeDoc, type Case, type HintCase, type Sample } from './worktime-lib';

const RIS = 'https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=';
const azg = (n: string) => `[AZG § ${n}](${RIS}10008238)`;
const arg = (n: string) => `[ARG § ${n}](${RIS}10008541)`;
const urlg = (n: string) => `[UrlG § ${n}](${RIS}10008376)`;
const AK_URL = 'https://noe.arbeiterkammer.at/service/broschueren/arbeitundrecht/Arbeitszeit_Ruhezeit_2026.pdf';
const AK = `[AK Niederösterreich](${AK_URL})`;
const WKO = '[WKO](https://www.wko.at/arbeitszeit/faqs-arbeitszeit)';
const AI = '[Arbeitsinspektion](https://www.arbeitsinspektion.gv.at/arbeitsschutz/arbeitszeit/arbeitszeit_arbeitsruhe.html)';

const d = worktimeDoc({
  code: 'AT', region: '9', zone: 'Europe/Vienna', full: H(38, 30), organization: 'Muster GmbH', folder: 'worktime-at', locale: 'de-AT',
  checkNames: {
    dailyRest: 'Ruhezeit unter 11 Stunden', breaks: 'Pause zu kurz', dailyMaximum: 'über 12 Stunden am Tag', weeklyLimit: 'über 60 Stunden in der Woche', weeklyAverage: 'Schnitt über 48 Stunden',
    weeklyRest: 'keine 36 Stunden Wochenruhe', sundayWork: 'Sonntagsarbeit', holiday: 'Feiertagsarbeit',
  },
});
const { p, para, table, note, checks, on, over, week, weeks, schedule, model, target, targetSum, absence, credited, minutes, FULLTIME, findings, found, cases, hintCases, dayTable, entitlement } = d;

const D = '2027-03-02'; // a Tuesday
const NEXT = '2027-03-03';
const BREAKS: HintCase[] = [
  { source: `${azg('11')} Abs. 1`, what: '6 Stunden ohne Pause', expected: false, sessions: on(D, '08:00-14:00') },
  { source: `${azg('11')} Abs. 1`, what: '6½ Stunden ohne Pause', expected: true, sessions: on(D, '08:00-14:30') },
  { source: `${azg('11')} Abs. 1`, what: '8 Stunden mit einer halben Stunde Pause', expected: false, sessions: on(D, '08:00-12:00', '12:30-16:30') },
  { source: `${azg('11')} Abs. 1`, what: '8 Stunden mit 20 Minuten Pause', expected: true, sessions: on(D, '08:00-12:00', '12:20-16:20') },
  { source: `${azg('11')} Abs. 1`, what: '8 Stunden mit zweimal einer Viertelstunde', expected: false, sessions: on(D, '08:00-10:30', '10:45-13:30', '13:45-16:30') },
  { source: `${azg('11')} Abs. 1`, what: '8 Stunden mit dreimal 10 Minuten', expected: false, sessions: on(D, '08:00-10:00', '10:10-12:30', '12:40-15:00', '15:10-16:30') },
  { source: `${azg('11')} Abs. 1`, what: '8 Stunden mit viermal 8 Minuten: ein Teil hat mindestens 10 Minuten', expected: true, sessions: on(D, '08:00-10:00', '10:08-12:00', '12:08-14:00', '14:08-15:30', '15:38-16:32') },
  { source: `${azg('11')} Abs. 1`, what: 'Nachtschicht 22:00–06:30 mit Pause von 02:00 bis 02:30', expected: false, sessions: [over(`${D} 22:00`, `${NEXT} 02:00`), over(`${NEXT} 02:30`, `${NEXT} 06:30`)] },
];
const REST: Case[] = [
  { source: `${azg('12')} Abs. 1`, what: 'Ende 21:00, Beginn 08:00', expected: 0, actual: found('dailyRest', [...on(D, '13:00-21:00'), ...on(NEXT, '08:00-12:00')]) },
  { source: `${azg('12')} Abs. 1`, what: 'Ende 22:00, Beginn 06:00 (8 Stunden)', expected: H(3), actual: found('dailyRest', [...on(D, '14:00-22:00'), ...on(NEXT, '06:00-11:00')]) },
  { source: `${azg('12')} Abs. 1`, what: 'Nachtschicht mit Pause nach Mitternacht: die Pause ist keine Ruhezeit', expected: 0, actual: found('dailyRest', [over(`${D} 22:00`, `${NEXT} 02:00`), over(`${NEXT} 02:30`, `${NEXT} 06:30`)]) },
  { source: `${azg('12')} Abs. 1`, what: 'Nachtschicht bis 06:00, nächste Schicht am gleichen Tag um 15:00', expected: H(2), actual: found('dailyRest', [over(`${D} 22:00`, `${NEXT} 06:00`), ...on(NEXT, '15:00-19:00')]) },
  { source: `${azg('12')} Abs. 1`, what: 'Ruhe über die Umstellung auf Sommerzeit: Ende Sa 20:00, Beginn So 07:00', expected: H(1), actual: found('dailyRest', [...on('2027-03-27', '14:00-20:00'), ...on('2027-03-28', '07:00-11:00')]) },
];
const TWELVE = ['07:00-13:00', '13:30-19:30'];
const TEN = ['08:00-12:00', '12:30-18:30'];
const EIGHT = ['08:00-12:00', '12:30-16:30'];
const LIMITS: Case[] = [
  { source: `${azg('9')} Abs. 1, ${AK}`, what: '12 Stunden an einem Tag', expected: 0, actual: found('dailyMaximum', on(D, ...TWELVE)) },
  { source: `${azg('9')} Abs. 1`, what: '12½ Stunden an einem Tag', expected: 30, actual: found('dailyMaximum', on(D, '07:00-13:00', '13:30-20:00')) },
  { source: `${azg('9')} Abs. 1, ${AK}`, what: '60 Stunden in der Woche: 5 × 12', expected: 0, actual: found('weeklyLimit', week('2027-06-07', TWELVE)) },
  { source: `${azg('9')} Abs. 1`, what: '64 Stunden in der Woche: 5 × 12 und am Samstag 4', expected: H(4), actual: found('weeklyLimit', [...week('2027-06-07', TWELVE), ...on('2027-06-12', '08:00-12:00')]) },
];
// Ten hours on five days are 50 a week, eight are 40; the first Monday of 2027 is 4 January.
const WKO_YEAR = [...weeks('2027-01-04', 8, EIGHT), ...weeks('2027-03-01', 18, TEN), ...weeks('2027-07-05', 8, EIGHT)];
const FOURTEEN = weeks('2027-01-04', 14, TEN);
/** Whether the average is told with an approved vacation in the three weeks after the fourteenth (a minute of work in the last lets it be looked at). */
const vacationAverage = (sessions: ReturnType<typeof weeks>) => findings(sessions, FULLTIME, [absence('2027-04-12', '2027-05-02', 'vacation')]).some((f) => f.check === 'weeklyAverage');
const FIFTYTWO = weeks('2027-01-04', 14, ['08:00-12:00', '12:30-18:54']);
const said = (b: boolean) => (b ? 'Hinweis' : 'kein Hinweis');
const AVERAGE: [string, string, boolean, boolean][] = [
  [`${azg('9')} Abs. 4`, '17 Wochen zu 48 Stunden', false, found('weeklyAverage', weeks('2027-01-04', 17, ['08:00-12:00', '12:30-18:06'])) > 0],
  [`${azg('9')} Abs. 4`, '17 Wochen zu 50 Stunden', true, found('weeklyAverage', weeks('2027-01-04', 17, TEN)) > 0],
  [`${WKO}, Beispiel`, 'Jänner und Februar 40, März bis Juni 50, Juli und August 40 Stunden: jeder mögliche Zeitraum zählt, März bis Juni liegt darüber', true, found('weeklyAverage', WKO_YEAR) > 0],
  [`${WKO}, Beispiel (Methode 2)`, '14 Wochen zu 50 Stunden, danach drei Wochen Urlaub: mit 38,5 Stunden pro Urlaubswoche sind es 47,97', false, vacationAverage([...FOURTEEN, ...on('2027-05-01', '08:00-08:01')])],
  [`${WKO}, Methode 2`, '14 Wochen zu 52 Stunden, drei Wochen Urlaub, danach wieder eine Woche zu 52: (13 × 52 + 3 × 38,5 + 52) ÷ 17 = 49,62', true, vacationAverage([...FIFTYTWO, ...weeks('2027-05-03', 1, ['08:00-12:00', '12:30-18:54'])])],
];
const SHIFT = '08:00-16:00';
const WEEKLY_REST: Case[] = [
  { source: `${AK}, Beispiel`, what: 'Wochenruhe von Mi 19:00 bis Fr 07:00: 36 Stunden mit dem ganzen Donnerstag', expected: 0, actual: found('weeklyRest', [...on('2027-03-01', SHIFT), ...on('2027-03-02', SHIFT), ...on('2027-03-03', '11:00-19:00'), ...on('2027-03-05', '07:00-15:00'), ...on('2027-03-06', SHIFT), ...on('2027-03-07', SHIFT), ...on('2027-03-08', SHIFT)]) },
  { source: `${arg('3')}`, what: 'Fünftagewoche, Wochenende frei', expected: 0, actual: found('weeklyRest', week('2027-03-01', EIGHT)) },
  { source: `${arg('3')}`, what: 'Samstag bis 13:00, Montag ab 01:00: genau 36 Stunden mit dem Sonntag', expected: 0, actual: found('weeklyRest', [...week('2027-03-01', EIGHT), ...on('2027-03-06', '08:00-13:00'), ...on('2027-03-08', '01:00-06:00')]) },
];
const NO_DAY = [...on('2027-03-01', SHIFT), ...on('2027-03-02', '22:00-24:00'), over('2027-03-03 00:00', '2027-03-03 06:00'), over('2027-03-04 18:00', '2027-03-05 02:00'), ...on('2027-03-05', '18:00-23:00'), ...on('2027-03-06', '18:00-23:00'), ...on('2027-03-07', '18:00-23:00'), ...on('2027-03-08', '18:00-23:00')];
const HOLIDAYS: Case[] = [
  { source: `${arg('3')} Abs. 1`, what: 'Arbeit am Sonntag, 08:00–12:00', expected: H(4), actual: found('sundayWork', on('2027-08-08', '08:00-12:00')) },
  { source: `${arg('7')} Abs. 2`, what: 'Arbeit am Nationalfeiertag (Dienstag, 26. Oktober), 08:00–12:00', expected: H(4), actual: found('holiday', on('2027-10-26', '08:00-12:00')) },
  { source: `${arg('7')} Abs. 1, ${AI}`, what: 'Nachtschicht vor dem Feiertag bis 06:00, danach frei: die Feiertagsruhe beginnt spätestens um 6 Uhr', expected: 0, actual: found('holiday', [over('2027-10-25 22:00', '2027-10-26 06:00')]) },
  { source: `${arg('7')} Abs. 1`, what: 'Nachtschicht vor dem Feiertag bis 07:00: 7 Stunden am Feiertag', expected: H(7), actual: found('holiday', [over('2027-10-25 23:00', '2027-10-26 07:00')]) },
  { source: `${arg('7')} Abs. 2`, what: 'Arbeit am Karfreitag 2027: kein gesetzlicher Feiertag', expected: 0, actual: found('holiday', on('2027-03-26', '08:00-12:00')) },
  { source: `${arg('7')} Abs. 2`, what: 'Feiertag an einem Sonntag (15. August 2027): einmal gezählt, als Sonntag', expected: H(4), actual: found('sundayWork', on('2027-08-15', '08:00-12:00')) + found('holiday', on('2027-08-15', '08:00-12:00')) },
];
/** § 7 Abs. 2 ARG for 2027 and 2028, worked out by hand from the date of Easter (28 March 2027, 16 April 2028). */
const LISTED: Record<number, string[]> = {
  2027: ['01-01', '01-06', '03-29', '05-01', '05-06', '05-17', '05-27', '08-15', '10-26', '11-01', '12-08', '12-25', '12-26'],
  2028: ['01-01', '01-06', '04-17', '05-01', '05-25', '06-05', '06-15', '08-15', '10-26', '11-01', '12-08', '12-25', '12-26'],
};
const PLAN = ['08:00-12:00', '12:30-16:12'];
const each = (from: string, n: number, spans: string[]) => Object.fromEntries(Array.from({ length: n }, (_, i) => [plus(from, i), spans]));
const EVA: Sample = {
  name: 'Eva Muster', schedule: FULLTIME, start: '2024-01-01', vacationDays: 25, birthDate: '1990-05-05', plan: PLAN,
  intro: ['Vollzeit in Wien, 38,5 Stunden, 25 Urlaubstage.', 'Im März eine Woche mit 50 Stunden, am 9. April ein Tag Zeitausgleich, am 14. September ein Tag mit 13 Stunden, am Sonntag, 17. Oktober, und am Nationalfeiertag je 4 Stunden, im November zwei Tage krank und 5 Überstunden ausbezahlt, 16 Tage Urlaub.'],
  absences: [
    absence('2027-07-12', '2027-07-23', 'vacation'), absence('2027-12-24', '2027-12-24', 'vacation'), absence('2027-12-27', '2027-12-31', 'vacation'),
    absence('2027-04-09', '2027-04-09', 'compensation', { fromOvertime: true }), absence('2027-11-16', '2027-11-17', 'sickness', { noOvertime: true }),
  ],
  adjustments: [{ id: '1', balance: 'overtime', kind: 'payout', effectiveDate: '2027-11-30', amount: -H(5), note: 'Auszahlung' }],
  other: { ...each('2027-03-08', 5, ['08:00-12:00', '13:00-19:00']), '2027-09-14': [...PLAN, '17:00-22:18'], '2027-10-17': ['09:00-13:00'], '2027-10-26': ['08:00-12:00'] },
  targetDays: [19, 20, 22, 22, 18, 22, 12, 22, 22, 20, 19, 16],
  overtime: ['+11:30 − 7:42 + 5:18 + 4:00 + 4:00 − 5:00', H(12, 6)],
  vacation: [['Urlaubsanspruch', 'ganzes Jahr, Vollzeit', 25], ['Verbraucht', '10 + 1 + 5', 16], ['Rest', '25 − 16', 9]],
  hints: [['dailyMaximum', '2027-09-14', H(1)], ['dailyRest', '2027-09-15', H(1, 18)], ['sundayWork', '2027-10-17', H(4)], ['holiday', '2027-10-26', H(4)]],
  pdfs: [3, 9, 10, 11],
};
const JAKOB: Sample = {
  name: 'Jakob Beispiel', schedule: schedule(60, TUE_THU), start: '2027-06-01', vacationDays: 25, birthDate: '1995-02-02', plan: PLAN,
  intro: ['60 % von Dienstag bis Donnerstag in Wien, Eintritt am 1. Juni, 25 Urlaubstage bei Vollzeit.', 'Im September an zehn Tagen eine halbe Stunde länger, im Oktober drei Tage Urlaub.'],
  absences: [absence('2027-10-12', '2027-10-14', 'vacation')], adjustments: [],
  other: Object.fromEntries(['07', '08', '09', '14', '15', '16', '21', '22', '23', '28'].map((x) => [`2027-09-${x}`, ['08:00-12:00', '12:30-16:42']])),
  targetDays: [0, 0, 0, 0, 0, 14, 13, 13, 14, 8, 13, 13],
  overtime: ['10 × 0:30', H(5)],
  vacation: [['Urlaubsanspruch', 'sechs Monate vor Jahresende erreicht: 25 × 60 %', 15], ['Verbraucht', '3 Tage zu 7:42', 3], ['Rest', '15 − 3', 12]],
  hints: [], pdfs: [9, 12],
};

async function main() {
  const tests = runCoreTests([...COUNTRY_TESTS]);

  p('## 3. Arbeitszeit und Arbeitsruhe: Beispiele', '');
  para('Fälle mit «Beispiel» in der Spalte «Quelle» stammen aus einer Broschüre der Arbeiterkammer (AK) oder von der Wirtschaftskammer (WKO); die übrigen wenden den Gesetzestext auf eine einfache Zeit an.',
    'Die App gibt Hinweise, sie urteilt nicht: ob eine Ausnahme oder ein Kollektivvertrag mehr erlaubt, weiss sie nicht.');
  p('### 3.1 Ruhepausen', '');
  hintCases('Ruhepausen', 'breaks', BREAKS);
  para('Das Gesetz erlaubt die Teilung der halben Stunde in zwei oder drei Teile, wenn sie im Interesse der Beschäftigten liegt oder betrieblich nötig ist; ob das zutrifft, prüft die App nicht.');
  p('### 3.2 Tägliche Ruhezeit', '');
  cases('Tägliche Ruhezeit', 'Es fehlen', REST);
  para('Ein Kollektivvertrag kann die Ruhezeit auf mindestens acht Stunden verkürzen (§ 12 Abs. 2 AZG); die App zeigt jede Ruhezeit unter 11 Stunden.');
  p('### 3.3 Höchstgrenzen der Arbeitszeit', '');
  cases('Höchstarbeitszeit', 'Zu viel', LIMITS);
  table(['Quelle', 'Fall', 'nach Gesetz', 'berechnet', ''], AVERAGE.map(([s, w, e, a]) => [s, w, said(e), said(a), note('Durchschnitt über 17 Wochen', a === e)]));
  para('Der Durchschnitt zählt jede Folge von 17 Kalenderwochen, nicht nur fixe Abschnitte des Jahres; die WKO nennt fixe Abschnitte praxisnah, aber rechtlich strittig.',
    'Urlaub, Krankheit und andere bewilligte Absenzen zählen mit der Zeit, die sonst geplant war (Methode 2 der WKO).',
    'Nach Methode 1 der WKO fallen diese Wochen ganz weg: im vierten Fall läge der Schnitt dann bei 50 Stunden, und das wäre zu viel.',
    'Die App zeigt dort keinen Hinweis.');
  p('### 3.4 Wochenruhe', '');
  cases('Wochenruhe', 'Es fehlen', WEEKLY_REST);
  const a = found('weeklyRest', NO_DAY) > 0;
  table(['Quelle', 'Fall', 'nach Gesetz', 'berechnet', ''], [[`${AK}, Beispiel`, 'Ruhe von Mi 06:00 bis Do 18:00, sonst jeden Tag Arbeit: 36 Stunden, aber kein ganzer Kalendertag', said(true), said(a), note('Wochenruhe', a)]]);
  para('Die Wochenendruhe soll am Samstag spätestens um 13 Uhr beginnen (§ 3 Abs. 2 ARG), für manche Arbeiten später.',
    'Die App prüft nur, ob die 36 Stunden mit einem ganzen Kalendertag in der Woche liegen, nicht wann sie beginnen.');
  p('### 3.5 Arbeit an Sonntagen und Feiertagen', '');
  cases('Sonn- und Feiertage', 'Stunden', HOLIDAYS);
  para('Ob die Arbeit erlaubt ist (§§ 10 bis 18 ARG, Ausnahmenverordnung, Kollektivvertrag), entscheidet eine Person.');

  p('## 4. Feiertage', '');
  para('In allen neun Bundesländern gelten die gleichen 13 gesetzlichen Feiertage (§ 7 Abs. 2 ARG).');
  table(['Jahr', 'nach Gesetz', 'gleich in der App', ''], Object.entries(LISTED).map(([y, list]) => {
    const want = list.map((x) => `${y}-${x}`), have = austrianHolidays(Number(y)).map((h) => h.date);
    return [y, want.length, want.filter((x) => have.includes(x)).length, note('Feiertage', want.join() === have.join())];
  }), [1, 2]);
  const same = BUNDESLAENDER.filter((b) => AT.holidays(2027, b).map((h) => h.date).join() === LISTED[2027].map((x) => `2027-${x}`).join()).length;
  table(['Vergleich', 'nach Gesetz', 'in der App', ''], [['Bundesländer mit genau diesen Feiertagen 2027', 9, same, note('Feiertage', same === 9)]], [1, 2]);
  para(`Die Feiertage 2027: ${austrianHolidays(2027).map((h) => `${AT_HOLIDAY_NAMES[h.key].de} (${date(h.date).slice(0, 6)})`).join(', ')}.`);
  para('Die Tage der Landespatrone und der Karfreitag sind keine gesetzlichen Feiertage.',
    'Eine Firma, die sie freigibt, trägt sie selbst ein; der «persönliche Feiertag» ist ein Urlaubstag, den die Person wählt.');

  p('## 5. Sollzeit, Feiertage und Absenzen', '');
  para('Die Sollzeit eines Tages ist die geplante Zeit minus Feiertag minus bewilligte Absenz.', 'Alle Fälle: 38,5-Stunden-Woche (7:42 pro Tag), wenn nichts anderes steht.');
  const FORTY = schedule(100, MO_FR, '2020-01-01', 2400);
  const LONG = { validFrom: '2020-01-01', workloadPercent: 100, dayMinutes: [540, 540, 540, 540, 240, 0, 0] };
  checks('Sollzeit', [
    { what: 'Vollzeit, Dienstag', why: '38,5 ÷ 5', expected: H(7, 42), actual: target(D, model(FULLTIME)).target },
    { what: 'Montag bis Donnerstag 9 Stunden, Freitag 4 (Beispiel der AK): ganze Woche', why: '4 × 9 + 4', expected: H(40), actual: targetSum('2027-06-07', '2027-06-13', model(LONG)) },
    { what: 'Das Gleiche in der Woche mit Christi Himmelfahrt (Donnerstag)', why: '40 − 9', expected: H(31), actual: targetSum('2027-05-03', '2027-05-09', model(LONG)) },
    { what: '80 % an vier Tagen, Montag', why: '38,5 × 80 % ÷ 4', expected: H(7, 42), actual: target('2027-03-01', model(schedule(80, [true, true, true, true, false, false, false]))).target },
    { what: 'Woche mit Pfingstmontag, 60 % von Dienstag bis Donnerstag', why: 'der Feiertag fällt auf einen freien Tag: 3 × 7:42', expected: H(23, 6), actual: targetSum('2027-05-17', '2027-05-23', model(schedule(60, TUE_THU))) },
    { what: 'Halber Urlaubstag', why: '7:42 ÷ 2', expected: H(3, 51), actual: target(D, model(FULLTIME, [absence(D, D, 'vacation', { halfDay: true })])).target },
    { what: 'Zeitausgleich für einen ganzen Tag', why: 'Sollzeit bleibt, der Saldo sinkt', expected: H(7, 42), actual: target('2027-04-09', model(FULLTIME, [absence('2027-04-09', '2027-04-09', 'compensation', { fromOvertime: true })])).target },
    { what: 'Halber Tag krank bei 8 Stunden, 6:30 gearbeitet: angerechnet', why: 'krank 4:00, also höchstens 4:00', expected: H(4), actual: credited('2027-11-10', model(FORTY, [absence('2027-11-10', '2027-11-10', 'sickness', { halfDay: true, noOvertime: true })]), H(6, 30)) },
    { what: 'Nachtschicht 22:00–06:00 bei der Umstellung auf Sommerzeit', why: '8:00 − 1:00', expected: H(7), actual: minutes([over('2027-03-27 22:00', '2027-03-28 06:00')]) },
    { what: 'Nachtschicht 22:00–06:00 bei der Umstellung auf Winterzeit', why: '8:00 + 1:00', expected: H(9), actual: minutes([over('2027-10-30 22:00', '2027-10-31 06:00')]) },
  ]);

  p('## 6. Urlaub', '');
  para('Die App rechnet Urlaub in Arbeitstagen einer Fünftagewoche und nach Kalenderjahr: 30 Werktage nach dem Gesetz sind 25 Arbeitstage.',
    'Das Kalenderjahr als Urlaubsjahr muss vereinbart sein (§ 2 Abs. 4 UrlG); sonst gilt das Arbeitsjahr, und HR passt den Anspruch an.');
  dayTable('Urlaub', [
    ['Ganzes Jahr, Vollzeit', `${urlg('2')} Abs. 1: 30 Werktage`, 25, entitlement('2020-01-01')],
    ['Firma gibt nur 20 Tage: es gilt das Gesetz', `${urlg('2')} Abs. 1`, 25, entitlement('2020-01-01', null, 20)],
    ['Ganzes Jahr, 60 %', '25 × 60 %', 15, entitlement('2020-01-01', null, 25, schedule(60, TUE_THU))],
    ['Eintritt am 1. März', `${urlg('2')} Abs. 4 Z 1: sechs Monate vor Jahresende erreicht, voller Urlaub`, 25, entitlement('2027-03-01')],
    ['Eintritt am 1. Juli', 'gleich: am 1. Jänner sind sechs Monate erreicht', 25, entitlement('2027-07-01')],
    ['Eintritt am 1. September', `${urlg('2')} Abs. 4 Z 1: ein Zwölftel pro begonnenen Monat, 4 ÷ 12 × 25`, 8.33, entitlement('2027-09-01')],
    ['Eintritt am 15. Oktober', '3 begonnene Monate: 3 ÷ 12 × 25', 6.25, entitlement('2027-10-15')],
    ['Austritt am 31. August, seit Jahren angestellt', `${urlg('10')} Abs. 1: 243 ÷ 365 × 25`, 16.64, entitlement('2020-01-01', '2027-09-01')],
    ['Eintritt am 1. März, Austritt am 30. September', `${urlg('10')} Abs. 1: 214 ÷ 365 × 25`, 14.66, entitlement('2027-03-01', '2027-10-01')],
    ['Urlaub vom 3. bis 7. Mai mit Christi Himmelfahrt: verbraucht', 'der Feiertag zählt nicht', 4, d.vacationTaken('2027-05-03', '2027-05-07', model(FULLTIME, [absence('2027-05-03', '2027-05-07', 'vacation')]))],
    ['Drei Monate unbezahlter Urlaub: Kürzung', `${urlg('2')} Abs. 2: keine, wenn kein Gesetz es sagt`, 0, unpaidLeaveCut(25, 66, 'AT')],
  ]);
  para('Die sechste Woche nach 25 Dienstjahren rechnet die App nicht aus, weil Zeiten bei früheren Arbeitgebern und die Schulzeit zum Teil mitzählen (§ 3 UrlG).',
    'HR bucht diese fünf Tage bei der Person.');

  p('## 7. Ein ganzes Jahr mit zwei Personen', '');
  para('Zwei erfundene Personen, Jahr 2027, 38,5-Stunden-Woche.', 'Die Spalte «Arbeitstage von Hand» zählt die Tage im Kalender.');
  p('### 7.1 Eva Muster', '');
  await d.samplePerson(EVA);
  para('Die Woche mit 50 Stunden gibt keinen Hinweis: erlaubt sind 60, im Schnitt 48.');
  p('### 7.2 Jakob Beispiel', '');
  await d.samplePerson(JAKOB);

  p('## 8. Automatische Tests', '');
  d.testsChapter(tests);

  p('## 9. Grenzen', '');
  p('**Was die App nicht prüft**', '',
    '- Normalarbeitszeit, Mehrarbeit und Überstunden mit ihren Zuschlägen (§§ 3 bis 4c, 6, 10, 19d AZG): die App führt einen Saldo in Stunden, ohne Zuschlag.',
    '- Das Recht, Überstunden über 10 Stunden am Tag oder 50 in der Woche abzulehnen (§ 7 Abs. 6 AZG).',
    '- Den Beginn der Wochenendruhe am Samstag um 13 Uhr und die Regeln für Schichtpläne (§§ 3 und 5 ARG).',
    '- Die Ersatzruhe nach Arbeit in der Wochenruhe (§ 6 ARG).',
    '- Kollektivverträge, Betriebsvereinbarungen und Verordnungen, die andere Grenzen erlauben, auch einen längeren Zeitraum für den Schnitt von 48 Stunden.',
    '- Nachtarbeit, Rufbereitschaft, Reisezeiten und Lenkzeiten.',
    '- Betriebe mit eigenem Gesetz: Krankenanstalten (KA-AZG), Bäckereien, Landarbeit, öffentlicher Dienst.', '',
    '**Was von Hand zu tun ist**', '',
    '- Die sechste Urlaubswoche nach 25 Dienstjahren und ein Urlaubsjahr, das nicht das Kalenderjahr ist.',
    '- Feiertage, die nur eine Firma oder ein Land freigibt, zum Beispiel der Tag des Landespatrons.', '',
    '**Wie gerechnet wird**', '',
    '- Die Prüfung sieht nur, was erfasst ist: eine Pause ohne Ausstempeln fehlt ihr.',
    '- Eine Nachtschicht gehört zum Tag, an dem sie anfängt; ein Unterbruch von höchstens drei Stunden nach Mitternacht trennt sie nicht.',
    '- Jugendliche, Schwangere und Stillende haben eigene Regeln in der App; sie sind nicht Teil dieses Dokuments.', '');

  const law = AT_LABOR_LAW, vacation = law.vacation!;
  const limit = (check: string, sessions: ReturnType<typeof on>, worked: number) => (worked - found(check, sessions)) / 60;
  d.write({
    title: 'Wie Apensum Arbeitszeit in Österreich rechnet: Regeln, Beispiele, Belege',
    intro: ['Dieses Dokument zeigt, wie Apensum Arbeitszeit, Ruhezeiten, Feiertage und Urlaub nach österreichischem Recht rechnet, damit Personalverrechnung, Steuerberatung und Betriebsrat es nachprüfen können.',
      'Es wird aus der Software erzeugt: jede Zahl in der Spalte «berechnet» kommt aus dem Programm, das auch die echten Zeiten auswertet.',
      'Es ersetzt keine Rechtsberatung und keine Kontrolle durch die Arbeitsinspektion.'],
    contents: '1 Ergebnis · 2 Gesetzliche Werte · 3 Arbeitszeit und Arbeitsruhe · 4 Feiertage · 5 Sollzeit, Feiertage und Absenzen · 6 Urlaub · 7 Ein ganzes Jahr mit zwei Personen · 8 Automatische Tests · 9 Grenzen',
    limits: 9,
    law: [
      ['Höchstarbeitszeit am Tag', `${azg('9')} Abs. 1`, '12 Stunden', `${limit('dailyMaximum', on(D, '06:00-13:00', '13:30-20:30'), H(14))} Stunden`],
      ['Höchstarbeitszeit in der Woche', `${azg('9')} Abs. 1`, '60 Stunden', `${limit('weeklyLimit', week('2027-06-07', TWELVE, 6), H(72))} Stunden`],
      ['Tägliche Ruhezeit', `${azg('12')} Abs. 1`, '11 Stunden', `${(H(8) + found('dailyRest', [...on(D, '14:00-22:00'), ...on(NEXT, '06:00-11:00')])) / 60} Stunden`],
      ['Gesetzliche Feiertage', `${arg('7')} Abs. 2`, '13', `${austrianHolidays(2027).length}`],
      ['Urlaub bei fünf Arbeitstagen', `${urlg('2')} Abs. 1`, '5 Wochen', `${vacation.minimumDays(30, 30) / 5} Wochen`],
      ['Probezeit', 'AngG § 19 Abs. 2, ABGB § 1158 Abs. 2', 'höchstens 1 Monat', `höchstens ${vacation.probation.maxMonths} Monat`],
      ['Aufbewahrung der Zeiten', 'OGH 9 ObA 103/18i', 'mindestens 1 Jahr', `mindestens ${law.recordKeeping!.retentionYears} Jahr`],
    ],
    lawNote: [`Eine Übersicht gibt die [Broschüre der Arbeiterkammer Niederösterreich](${AK_URL}).`, 'Verjährung und Verfall von Ansprüchen können verlangen, Aufzeichnungen länger aufzubewahren.'],
    tests,
  });
}
void main().catch((e) => { console.error(e); process.exit(1); });

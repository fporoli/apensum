// Writes docs/worktime-li/README.md and docs/worktime-li/beispiele/*: how the app counts working time in Liechtenstein
// (the checks of the Arbeitsgesetz, public holidays, targets, vacation, balances), shown on the law's cases, on the state
// administration's own hours and on a sample year. Every "berechnet" comes from the core itself (.core), every "erwartet"
// is written here by hand from the source named beside it. A case that differs is shown as differing, never left out.
//
//   cd .core/apps/api && NODE_PATH=./node_modules npx tsx --conditions=source ../../../scripts/worktime-li-doc.ts
import { BREAK_RULES } from '../.core/packages/shared/src/country/ch-working-time-act';
import { LI_HOLIDAY_NAMES, LI_LABOR_LAW, liechtensteinHolidays } from '../.core/packages/shared/src/country/li';
import { holidaysBetween } from '../.core/packages/shared/src/worktime';
import { runCoreTests } from './doc-lib';
import { COUNTRY_TESTS, H, MONTHS, MO_FR, TUE_THU, date, plus, worktimeDoc, type Case, type HintCase, type Sample } from './worktime-lib';

const arg = (n: string) => `[ArG Art. ${n}](https://www.gesetze.li/konso/1967006000)`;
const argv = (n: string) => `[ArGV I Art. ${n}](https://www.gesetze.li/konso/pdf/2005067000)`;
const LLV_URL = 'https://www.llv.li/serviceportal2/amtsstellen/amt-fuer-personal-und-organisation/kalender-der-llv/kalender-2027.pdf';

const d = worktimeDoc({
  code: 'LI', region: 'LI', zone: 'Europe/Vaduz', full: H(42), organization: 'Muster Anstalt', folder: 'worktime-li', locale: 'de-LI',
  checkNames: {
    dailyRest: 'Ruhezeit unter 11 Stunden', breaks: 'Pause zu kurz', daySpan: 'Tag länger als 13 Stunden', weeklyLimit: 'Woche über der Höchstarbeitszeit', weeklyAverage: 'Schnitt über 48 Stunden',
    night: 'Nachtarbeit', sunday: 'Sonntagsarbeit', holiday: 'Feiertagsarbeit',
  },
});
const { p, para, table, note, verdict, checks, on, over, week, weeks, schedule, model, target, targetSum, absence, credited, minutes, FULLTIME, found, cases, hintCases, dayTable, entitlement } = d;

const D = '2027-03-02'; // a Tuesday
const NEXT = '2027-03-03';
const BREAKS: HintCase[] = [
  { source: `${arg('15')} Abs. 1`, what: '5½ Stunden ohne Pause', expected: false, sessions: on(D, '08:00-13:30') },
  { source: `${arg('15')} Abs. 1 Bst. a`, what: '5:40 Stunden ohne Pause', expected: true, sessions: on(D, '06:00-11:40') },
  { source: `${arg('15')} Abs. 1 Bst. a`, what: '6½ Stunden mit einer Viertelstunde', expected: false, sessions: on(D, '08:00-12:00', '12:15-14:45') },
  { source: `${arg('15')} Abs. 1 Bst. b`, what: '7½ Stunden mit 15 Minuten Pause', expected: true, sessions: on(D, '08:00-12:00', '12:15-15:45') },
  { source: `${arg('15')} Abs. 1 Bst. b`, what: '9 Stunden mit 30 Minuten Pause', expected: false, sessions: on(D, '08:00-12:30', '13:00-17:30') },
  { source: `${arg('15')} Abs. 1 Bst. c`, what: '9½ Stunden mit 30 Minuten Pause', expected: true, sessions: on(D, '08:00-12:30', '13:00-18:00') },
  { source: `${argv('18')} Abs. 2`, what: '9½ Stunden mit zweimal 30 Minuten: die Stunde darf geteilt werden', expected: false, sessions: on(D, '08:00-11:00', '11:30-15:00', '15:30-18:30') },
];
const REST: Case[] = [
  { source: `${arg('15a')} Abs. 1`, what: 'Ende 21:00, Beginn 08:00', expected: 0, actual: found('dailyRest', [...on(D, '13:00-21:00'), ...on(NEXT, '08:00-12:00')]) },
  { source: `${arg('15a')} Abs. 1`, what: 'Ende 22:00, Beginn 06:00 (8 Stunden)', expected: H(3), actual: found('dailyRest', [...on(D, '14:00-22:00'), ...on(NEXT, '06:00-11:00')]) },
  { source: `${arg('15a')} Abs. 1`, what: 'Nachtschicht mit Pause nach Mitternacht: die Pause ist keine Ruhezeit', expected: 0, actual: found('dailyRest', [over(`${D} 22:00`, `${NEXT} 02:00`), over(`${NEXT} 02:30`, `${NEXT} 06:30`)]) },
  { source: `${arg('15a')} Abs. 1`, what: 'Nachtschicht bis 06:00, nächste Schicht am gleichen Tag um 15:00', expected: H(2), actual: found('dailyRest', [over(`${D} 22:00`, `${NEXT} 06:00`), ...on(NEXT, '15:00-19:00')]) },
];
const SPAN: Case[] = [
  { source: `${arg('10')} Abs. 3`, what: '07:00–20:00 mit Pausen: genau 13 Stunden', expected: 0, actual: found('daySpan', on(D, '07:00-11:00', '12:00-16:00', '17:00-20:00')) },
  { source: `${arg('10')} Abs. 3`, what: '07:00–20:30 mit Pausen', expected: 30, actual: found('daySpan', on(D, '07:00-11:00', '12:00-16:00', '17:00-20:30')) },
];
const NIGHT: Case[] = [
  { source: `${arg('10')} Abs. 1, 16`, what: 'Nachtarbeit: 22:00–24:00, die Tagesarbeit dauert bis 23:00', expected: H(1), actual: found('night', on(D, '22:00-24:00')) },
  { source: `${arg('10')} Abs. 1, 16`, what: 'Nachtarbeit: Beginn 05:00, die Tagesarbeit beginnt um 6 Uhr', expected: H(1), actual: found('night', on(D, '05:00-09:00')) },
  { source: `${arg('18')} Abs. 1`, what: 'Sonntagsarbeit: So 10:00–14:00', expected: H(4), actual: found('sunday', on('2027-08-22', '10:00-14:00')) },
  { source: `${arg('18')} Abs. 1`, what: 'Sonntagsarbeit: Sa 23:00 bis So 07:00', expected: H(8), actual: found('sunday', [over('2027-08-21 23:00', '2027-08-22 07:00')]) },
  { source: `${arg('18')} Abs. 1`, what: 'Sonntagsarbeit: So 22:00–24:00, der Sonntag endet um 23 Uhr', expected: H(1), actual: found('sunday', on('2027-08-22', '22:00-24:00')) },
  { source: `${arg('18')} Abs. 2`, what: 'Feiertagsarbeit: Mariä Geburt (Mittwoch, 8. September), 08:00–12:00', expected: H(4), actual: found('holiday', on('2027-09-08', '08:00-12:00')) },
  { source: `${arg('18')} Abs. 2`, what: 'Feiertagsarbeit: am Abend davor von 22:00 bis 24:00, der Feiertag beginnt um 23 Uhr', expected: H(1), actual: found('holiday', on('2027-09-07', '22:00-24:00')) },
  { source: `${arg('18')} Abs. 2`, what: 'Arbeit am Karfreitag 2027: kein Feiertag nach dem Arbeitsgesetz', expected: 0, actual: found('holiday', on('2027-03-26', '08:00-12:00')) },
];
const NINE_AND_HALF = ['07:00-12:00', '13:00-17:30'];
const TEN = ['07:00-12:00', '13:00-18:00'];
const ASCENSION = ['2027-05-03', '2027-05-04', '2027-05-05', '2027-05-07'];
const WEEKS: Case[] = [
  { source: `${arg('9')} Abs. 1 Bst. b`, what: '47½ Stunden: 5 × 9½', expected: 0, actual: found('weeklyLimit', week('2027-06-07', NINE_AND_HALF)) },
  { source: `${arg('9')} Abs. 1 Bst. b`, what: '50 Stunden: 5 × 10', expected: H(2), actual: found('weeklyLimit', week('2027-06-07', TEN)) },
  { source: `${argv('23')} Abs. 1`, what: 'Woche mit Auffahrt, 4 × 10 Stunden: die Höchstarbeitszeit sinkt um einen Fünftel auf 38,4 Stunden', expected: 40 * 60 - 48 * 60 * 0.8, actual: found('weeklyLimit', ASCENSION.flatMap((x) => on(x, ...TEN))) },
  { source: `${argv('23')} Abs. 1`, what: 'Gleiche Woche, wer von Montag bis Mittwoch arbeitet: keine Verkürzung, 3 × 10 Stunden', expected: 0, actual: found('weeklyLimit', ASCENSION.slice(0, 3).flatMap((x) => on(x, ...TEN)), schedule(60, [true, true, true, false, false, false, false])) },
];
const said = (b: boolean) => (b ? 'Hinweis' : 'kein Hinweis');
const average = (sessions: ReturnType<typeof on>, absences: ReturnType<typeof absence>[] = []) => d.findings(sessions, FULLTIME, absences).some((f) => f.check === 'weeklyAverage');
const AVERAGE: [string, string, boolean, boolean][] = [
  [`${arg('12')} Abs. 2`, '17 Wochen zu 48 Stunden', false, average(weeks('2027-06-07', 17, ['07:00-12:00', '13:00-17:36']))],
  [`${arg('12')} Abs. 2`, '17 Wochen zu 50 Stunden', true, average(weeks('2027-06-07', 17, TEN))],
  [`${arg('12')} Abs. 2`, '16 Wochen zu 50 Stunden, davor keine Arbeit: 47,1 im Schnitt', false, average(weeks('2027-06-07', 16, TEN))],
  [`${arg('12')} Abs. 2`, '14 Wochen zu 50 Stunden, zwei Wochen Ferien (je 42) und eine zu 50: 49,1 im Schnitt', true, average([...weeks('2027-06-07', 14, TEN), ...week('2027-09-27', TEN)], [absence('2027-09-13', '2027-09-26', 'vacation')])],
];
/** Art. 18 Abs. 2 ArG for 2027 and 2028, worked out by hand from the date of Easter (28 March 2027, 16 April 2028). */
const LISTED: Record<number, string[]> = {
  2027: ['01-01', '01-06', '03-29', '05-01', '05-06', '05-17', '05-27', '08-15', '09-08', '11-01', '12-08', '12-25', '12-26'],
  2028: ['01-01', '01-06', '04-17', '05-01', '05-25', '06-05', '06-15', '08-15', '09-08', '11-01', '12-08', '12-25', '12-26'],
};
// The state administration's calendar 2027: its days off beyond the law's holidays, and its hours per month.
const OWN: [string, string][] = [
  ['01-02', 'Berchtoldstag'], ['02-02', 'Maria Lichtmess'], ['02-09', 'Fasnachtsdienstag'], ['03-19', 'Josefstag'], ['03-26', 'Karfreitag'], ['05-07', 'Feiertagsbrücke'], ['05-28', 'Feiertagsbrücke'], ['12-24', 'Heiliger Abend'], ['12-31', 'Silvester'],
];
const LLV_HOURS = [159.6, 151.2, 168, 184.8, 134.4, 184.8, 184.8, 184.8, 176.4, 176.4, 176.4, 168];

const PLAN = ['08:00-12:00', '13:00-17:24'];
const each = (from: string, n: number, spans: string[]) => Object.fromEntries(Array.from({ length: n }, (_, i) => [plus(from, i), spans]));
const MARIE: Sample = {
  name: 'Marie Muster', schedule: FULLTIME, start: '2024-01-01', vacationDays: 25, birthDate: '1990-05-05', plan: PLAN,
  intro: ['Vollzeit in Vaduz, 42 Stunden, 25 Ferientage.', 'Im März eine Woche mit 50 Stunden, am 9. April ein Tag Kompensation, am 14. September ein Abendeinsatz bis 22:30, an Mariä Geburt 4 Stunden, im November zwei Tage krank und 5 Stunden ausbezahlt, 16 Tage Ferien.'],
  absences: [
    absence('2027-07-12', '2027-07-23', 'vacation'), absence('2027-12-24', '2027-12-24', 'vacation'), absence('2027-12-27', '2027-12-31', 'vacation'),
    absence('2027-04-09', '2027-04-09', 'compensation', { fromOvertime: true }), absence('2027-11-16', '2027-11-17', 'sickness', { noOvertime: true }),
  ],
  adjustments: [{ id: '1', balance: 'overtime', kind: 'payout', effectiveDate: '2027-11-30', amount: -H(5), note: 'Auszahlung' }],
  other: { ...each('2027-03-08', 5, TEN), '2027-09-14': [...PLAN, '20:00-22:30'], '2027-09-08': ['08:00-12:00'] },
  targetDays: [19, 20, 22, 22, 18, 22, 12, 22, 21, 21, 19, 16],
  overtime: ['+8:00 − 8:24 + 2:30 + 4:00 − 5:00', H(1, 6)],
  vacation: [['Ferienanspruch', 'ganzes Jahr, Vollzeit', 25], ['Bezogen', '10 + 1 + 5', 16], ['Rest', '25 − 16', 9]],
  hints: [['weeklyLimit', '2027-03-08', H(2)], ['holiday', '2027-09-08', H(4)], ['daySpan', '2027-09-14', H(1, 30)], ['dailyRest', '2027-09-15', H(1, 30)]],
  pdfs: [3, 9, 11],
};
const NOAH: Sample = {
  name: 'Noah Beispiel', schedule: schedule(60, TUE_THU), start: '2027-06-01', vacationDays: 25, birthDate: '1995-02-02', plan: PLAN,
  intro: ['60 % von Dienstag bis Donnerstag, Eintritt am 1. Juni, 25 Ferientage bei Vollzeit.', 'Im September an zehn Tagen eine halbe Stunde länger, im Oktober drei Tage Ferien.'],
  absences: [absence('2027-10-12', '2027-10-14', 'vacation')], adjustments: [],
  other: Object.fromEntries(['01', '02', '07', '09', '14', '15', '16', '21', '22', '23'].map((x) => [`2027-09-${x}`, ['08:00-12:00', '13:00-17:54']])),
  targetDays: [0, 0, 0, 0, 0, 14, 13, 13, 13, 9, 13, 13],
  overtime: ['10 × 0:30', H(5)],
  vacation: [['Ferienanspruch', '25 × 60 % × 214 ÷ 365', 8.79], ['Bezogen', '3 Tage zu 8:24', 3], ['Rest', '8,79 − 3', 5.79]],
  hints: [], pdfs: [9, 12],
};

async function main() {
  const tests = runCoreTests([...COUNTRY_TESTS]);

  p('## 3. Arbeitsgesetz: Beispiele', '');
  para('Die Fälle wenden den Text des Arbeitsgesetzes (ArG) und seiner Verordnung I (ArGV I) auf eine einfache Zeit an; amtlich vorgerechnete Beispiele haben wir für Liechtenstein nicht gefunden.',
    'Die App gibt Hinweise, sie urteilt nicht: ob eine Bewilligung oder eine Ausnahme vorliegt, weiss sie nicht.');
  p('### 3.1 Pausen', '');
  hintCases('Pausen', 'breaks', BREAKS);
  para('Das Gesetz spricht von «zusammenhängender Arbeitsdauer»; die App nimmt die Arbeitszeit des ganzen Tages und ist damit eher streng.',
    'Unterbrüche unter 15 Minuten zählt sie nicht als Pause; das ist eine Festlegung der App.',
    'Eine halbe Stunde Pause, die auf zwei Viertelstunden verteilt ist, meldet sie nicht, obwohl die Verordnung nur längere Pausen ausdrücklich teilen lässt.');
  p('### 3.2 Ruhezeit und Länge des Arbeitstags', '');
  cases('Ruhezeit und Tageslänge', 'Es fehlen', REST);
  para('Beim Schichtwechsel darf die Ruhezeit einmal in der Woche auf 8 Stunden sinken, wenn der Durchschnitt über zwei Wochen 11 Stunden erreicht.', 'Die App zeigt jede kürzere Ruhezeit, und eine Person beurteilt sie.');
  cases('Ruhezeit und Tageslänge', 'Zu lang um', SPAN);
  p('### 3.3 Nacht-, Sonntags- und Feiertagsarbeit', '');
  cases('Nacht-, Sonntags- und Feiertagsarbeit', 'Stunden', NIGHT);
  p('### 3.4 Höchstarbeitszeit', '');
  cases('Höchstarbeitszeit', 'Zu viel', WEEKS);
  table(['Quelle', 'Fall', 'nach Gesetz', 'berechnet', ''], AVERAGE.map(([s, w, e, a]) => [s, w, said(e), said(a), note('Durchschnitt über vier Monate', a === e)]));
  para('Für die vier Monate des Gesetzes nimmt die App 17 Kalenderwochen, und zwar jede mögliche Folge.',
    'Ferien, Krankheit und andere bewilligte Absenzen zählen mit der Zeit, die sonst geplant war.');
  para('Die App rechnet für alle mit 48 Stunden.', 'In industriellen Betrieben, im Büro und im Verkauf grosser Detailhändler sind es 45 Stunden: eine Woche zwischen 45 und 48 Stunden meldet sie dort nicht.');

  p('## 4. Feiertage', '');
  para('Art. 18 Abs. 2 ArG nennt 13 Feiertage, die den Sonntagen gleichgestellt sind.');
  table(['Jahr', 'nach Gesetz', 'gleich in der App', ''], Object.entries(LISTED).map(([y, list]) => {
    const want = list.map((x) => `${y}-${x}`), have = liechtensteinHolidays(Number(y)).map((h) => h.date);
    return [y, want.length, want.filter((x) => have.includes(x)).length, note('Feiertage', want.join() === have.join())];
  }), [1, 2]);
  para(`Die Feiertage 2027: ${liechtensteinHolidays(2027).map((h) => `${LI_HOLIDAY_NAMES[h.key].de} (${date(h.date).slice(0, 6)})`).join(', ')}.`);
  para('Berchtoldstag, Mariä Lichtmess, Josefstag und Karfreitag gehören nicht dazu.', 'Eine Firma, die sie freigibt, trägt sie in den Einstellungen selbst ein.');

  p('## 5. Sollzeit, Feiertage und Absenzen', '');
  p('### 5.1 Vergleich mit den Sollstunden der Landesverwaltung', '');
  para(`Die Liechtensteinische Landesverwaltung veröffentlicht ihre [Sollarbeitsstunden 2027](${LLV_URL}).`,
    `Verglichen wird eine Vollzeitstelle mit 42 Stunden, mit den Feiertagen der App und den ${OWN.length} weiteren dienstfreien Tagen der Verwaltung als eigenen Tagen: ${OWN.map(([x, n]) => `${n} (${x.slice(3)}.${x.slice(0, 2)}.)`).join(', ')}.`);
  const llv = model(FULLTIME, [], { holidays: holidaysBetween('2027-01-01', '2028-01-01', 'LI', OWN.map(([x, name]) => ({ date: `2027-${x}`, name, fraction: 1, observed: true })), 'LI') });
  const monthEnd = (n: number) => plus(n === 11 ? '2028-01-01' : `2027-${String(n + 2).padStart(2, '0')}-01`, -1);
  const rows = LLV_HOURS.map((h, n) => ({ name: MONTHS[n], want: h, have: targetSum(`2027-${String(n + 1).padStart(2, '0')}-01`, monthEnd(n), llv) / 60 }));
  rows.push({ name: 'Jahr', want: 2049.6, have: targetSum('2027-01-01', '2027-12-31', llv) / 60 });
  const h2 = (x: number) => x.toFixed(2).replace('.', ',');
  table(['Monat', 'Landesverwaltung (Stunden)', 'berechnet', ''], rows.map((r) => [r.name, h2(r.want), h2(r.have), verdict('Sollstunden der Landesverwaltung', r.want, r.have)]), [1, 2]);
  p('### 5.2 Einzelne Fälle', '');
  para('Die Sollzeit eines Tages ist die geplante Zeit minus Feiertag minus bewilligte Absenz.', 'Alle Fälle: 42-Stunden-Woche (8:24 pro Tag), wenn nichts anderes steht.');
  const FORTY = schedule(100, MO_FR, '2020-01-01', 2400);
  checks('Sollzeit', [
    { what: 'Vollzeit, Dienstag', why: '42 ÷ 5', expected: H(8, 24), actual: target(D, model(FULLTIME)).target },
    { what: '80 % an vier Tagen, Montag', why: '42 × 80 % ÷ 4', expected: H(8, 24), actual: target('2027-03-01', model(schedule(80, [true, true, true, true, false, false, false]))).target },
    { what: 'Woche mit Auffahrt, Vollzeit', why: '4 × 8:24', expected: H(33, 36), actual: targetSum('2027-05-03', '2027-05-09', model(FULLTIME)) },
    { what: 'Woche mit Pfingstmontag, 60 % von Dienstag bis Donnerstag', why: 'der Feiertag fällt auf einen freien Tag: 3 × 8:24', expected: H(25, 12), actual: targetSum('2027-05-17', '2027-05-23', model(schedule(60, TUE_THU))) },
    { what: 'Halber Ferientag', why: '8:24 ÷ 2', expected: H(4, 12), actual: target(D, model(FULLTIME, [absence(D, D, 'vacation', { halfDay: true })])).target },
    { what: 'Kompensation eines ganzen Tages', why: 'Sollzeit bleibt, der Saldo sinkt', expected: H(8, 24), actual: target('2027-04-09', model(FULLTIME, [absence('2027-04-09', '2027-04-09', 'compensation', { fromOvertime: true })])).target },
    { what: 'Halber Tag krank bei 8 Stunden, 6:30 gearbeitet: angerechnet', why: 'krank 4:00, also höchstens 4:00', expected: H(4), actual: credited('2027-11-10', model(FORTY, [absence('2027-11-10', '2027-11-10', 'sickness', { halfDay: true, noOvertime: true })]), H(6, 30)) },
    { what: 'Nachtschicht 22:00–06:00 bei der Umstellung auf Sommerzeit', why: '8:00 − 1:00', expected: H(7), actual: minutes([over('2027-03-27 22:00', '2027-03-28 06:00')]) },
    { what: 'Nachtschicht 22:00–06:00 bei der Umstellung auf Winterzeit', why: '8:00 + 1:00', expected: H(9), actual: minutes([over('2027-10-30 22:00', '2027-10-31 06:00')]) },
  ]);

  p('## 6. Ferien', '');
  para('Vier Wochen im Jahr, fünf bis zum 20. Geburtstag (§ 1173a Art. 30 ABGB).', 'Die App rechnet Ferien in Vollzeittagen und nach Kalenderjahr: ein Tag kostet so viel, wie an diesem Tag geplant war.');
  dayTable('Ferien', [
    ['Ganzes Jahr, Vollzeit, Firma gibt 20 Tage', '4 Wochen zu 5 Tagen', 20, entitlement('2020-01-01', null, 20)],
    ['Unter 20 Jahren, Firma gibt 20 Tage', '5 Wochen', 25, entitlement('2020-01-01', null, 20, FULLTIME, '2009-02-01')],
    ['20. Geburtstag am 1. Juli 2027', 'anteilsmässig: (181 × 25 + 184 × 20) ÷ 365', 22.48, entitlement('2020-01-01', null, 20, FULLTIME, '2007-07-01')],
    ['Firma gibt nur 15 Tage: es gilt das Gesetz', '4 Wochen', 20, entitlement('2020-01-01', null, 15)],
    ['Ganzes Jahr, 60 %, 25 Tage', '25 × 60 %', 15, entitlement('2020-01-01', null, 25, schedule(60, TUE_THU))],
    ['Eintritt am 1. März, 20 Tage', '306 ÷ 365 × 20', 16.77, entitlement('2027-03-01', null, 20)],
    ['Austritt am 31. August, 20 Tage', '243 ÷ 365 × 20', 13.32, entitlement('2020-01-01', '2027-09-01', 20)],
    ['Ab 1. Juli 60 % statt 100 %, 25 Tage', '(181 + 184 × 60 %) ÷ 365 × 25', 19.96, entitlement('2020-01-01', null, 25, [FULLTIME, schedule(60, TUE_THU, '2027-07-01')])],
    ['Ferien vom 3. bis 7. Mai mit Auffahrt: bezogen', 'der Feiertag zählt nicht', 4, d.vacationTaken('2027-05-03', '2027-05-07', model(FULLTIME, [absence('2027-05-03', '2027-05-07', 'vacation')]))],
  ]);
  para('Bei Ein- und Austritt rechnet die App auf den Tag genau, nicht in ganzen Monaten.', 'Bei unbezahltem Urlaub kürzt sie nicht; wo eine Kürzung zulässig ist, trägt HR den Anspruch ein.');

  p('## 7. Ein ganzes Jahr mit zwei Personen', '');
  para('Zwei erfundene Personen, Jahr 2027, 42-Stunden-Woche, nur die gesetzlichen Feiertage.', 'Die Spalte «Arbeitstage von Hand» zählt die Tage im Kalender.');
  p('### 7.1 Marie Muster', '');
  await d.samplePerson(MARIE);
  p('### 7.2 Noah Beispiel', '');
  await d.samplePerson(NOAH);

  p('## 8. Automatische Tests', '');
  d.testsChapter(tests);

  p('## 9. Grenzen', '');
  p('**Was die App im Arbeitsgesetz nicht prüft**', '',
    '- Die Höchstarbeitszeit von 45 Stunden (Kapitel 3.4) und die Überzeit mit ihrem Zuschlag: die App führt einen Saldo in Stunden, ohne Zuschlag.',
    '- Höchstens zwei Stunden Überzeit am Tag (ArG Art. 12 Abs. 2).',
    '- Den Ersatzruhetag nach Arbeit an einem Feiertag: arbeitet jemand mehr als fünf Stunden am Feiertag, nimmt die App die volle Höchstarbeitszeit, auch in der Woche des Ersatzruhetags (ArGV I Art. 23 Abs. 2).',
    '- Nachtarbeit: höchstens 8 Stunden innerhalb von 9 Stunden (ArG Art. 17a), Zuschläge und Bewilligungen.',
    '- Die wöchentliche Ruhezeit von 35 Stunden, den freien Sonntag in zwei Wochen und den freien Halbtag (ArG Art. 20 und 21, ArGV I Art. 20 und 21).',
    '- Jugendliche, Schwangere und Stillende: ihre besonderen Regeln kennt die App für Liechtenstein noch nicht.',
    '- Pikettdienst, das betriebliche Verschieben der Tagesarbeit und des Sonntags, Sonderbestimmungen einzelner Branchen und Gesamtarbeitsverträge.', '',
    '**Was von Hand zu tun ist**', '',
    '- Dienstfreie Tage, die nicht im Arbeitsgesetz stehen, trägt die Firma ein.',
    '- Kürzungen des Ferienanspruchs trägt HR ein.', '',
    '**Wie gerechnet wird**', '',
    '- Die Prüfung sieht nur, was erfasst ist: eine Pause ohne Ausstempeln fehlt ihr.',
    '- Eine Nachtschicht gehört zum Tag, an dem sie anfängt; ein Unterbruch von höchstens drei Stunden nach Mitternacht trennt sie nicht.',
    '- Bei Gleitzeit misst die Verordnung die Pause an der durchschnittlichen täglichen Arbeitszeit; die App nimmt die Arbeitszeit des Tages.', '');

  const law = LI_LABOR_LAW, vacation = law.vacation!;
  d.write({
    title: 'Wie Apensum Arbeitszeit in Liechtenstein rechnet: Regeln, Beispiele, Belege',
    intro: ['Dieses Dokument zeigt, wie Apensum Arbeitszeit, Feiertage und Ferien nach liechtensteinischem Recht rechnet, damit Personalverantwortliche, Treuhandbüros und Kontrollorgane es nachprüfen können.',
      'Es wird aus der Software erzeugt: jede Zahl in der Spalte «berechnet» kommt aus dem Programm, das auch die echten Zeiten auswertet.',
      'Es ersetzt keine Rechtsberatung und keine Kontrolle durch das Amt für Volkswirtschaft.'],
    contents: '1 Ergebnis · 2 Gesetzliche Werte · 3 Arbeitsgesetz · 4 Feiertage · 5 Sollzeit, Feiertage und Absenzen · 6 Ferien · 7 Ein ganzes Jahr mit zwei Personen · 8 Automatische Tests · 9 Grenzen',
    limits: 9,
    law: [
      ['Wöchentliche Höchstarbeitszeit, soweit nicht 45 Stunden gelten', `${arg('9')} Abs. 1 Bst. b`, '48 Stunden', `${(H(60) - found('weeklyLimit', week('2027-06-07', TEN, 6))) / 60} Stunden`],
      ['Pausen', `${arg('15')} Abs. 1`, '15 Minuten über 5,5 Stunden, 30 Minuten über 7 Stunden, 60 Minuten über 9 Stunden', [...BREAK_RULES].reverse().map((r) => `${r.minutes} Minuten über ${String(r.over / 60).replace('.', ',')} Stunden`).join(', ')],
      ['Tägliche Ruhezeit', `${arg('15a')} Abs. 1`, '11 Stunden', `${(H(8) + found('dailyRest', [...on(D, '14:00-22:00'), ...on(NEXT, '06:00-11:00')])) / 60} Stunden`],
      ['Tagesarbeit mit Pausen', `${arg('10')} Abs. 3`, 'innerhalb von 13 Stunden', `innerhalb von ${(H(14) - found('daySpan', on(D, '06:00-11:00', '12:00-20:00'))) / 60} Stunden`],
      ['Feiertage, den Sonntagen gleichgestellt', `${arg('18')} Abs. 2`, '13', `${liechtensteinHolidays(2027).length}`],
      ['Ferien', '§ 1173a Art. 30 ABGB', '4 Wochen, bis zum 20. Geburtstag 5 Wochen', `${vacation.minimumDays(30, 30) / 5} Wochen, bis zum ${vacation.adultFrom}. Geburtstag ${vacation.minimumDays(19, 19) / 5} Wochen`],
      ['Aufbewahrung der Zeiten', `${argv('59')} Abs. 3`, 'mindestens 5 Jahre', `mindestens ${law.recordKeeping!.retentionYears} Jahre`],
    ],
    lawNote: [],
    tests,
  });
}
void main().catch((e) => { console.error(e); process.exit(1); });

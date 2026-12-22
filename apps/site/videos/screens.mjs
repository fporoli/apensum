// Takes the screenshots of the website's features page (feature-<shot>-<lang>.jpg in apps/site/media,
// not in git), from the dev stack with demo data, in each of the site's four languages.
//
//   npm run dev:seed                          # demo data up to yesterday
//   npm run site:screens [-- time-1 admin-2]  # all shots, or some; needs the dev API and web running
//   npm run site:screens -- hr-cases --redraft  # the case reviews drafted again by the AI
//   npm run site:videos:publish               # upload them with the videos, then deploy the site
//
// Before the shots it creates what the pages should show and the seed lacks: a pending vacation
// request, a request thread between Ueli and Marco and, for each language, an HR case review with its AI
// draft (once; reruns find them; the drafts use the dev API's AI budget). The shot ids are
// the ones src/pages.mjs FEATURE_SHOTS names; each one is the app's content area (no navbar).
import { createHmac } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ROOT = dirname(fileURLToPath(import.meta.url));
const MEDIA = join(ROOT, '..', 'media');
const OUT = join(ROOT, 'out');
const BASE = process.env.RECORD_BASE || 'http://localhost:3001';
const API = process.env.RECORD_API || 'http://localhost:8001/api/v1';
/** The app's address as the shots show it, in place of the dev stack's (RECORD_BASE). */
const SHOWN_APP = 'https://app.apensum.ch';
const LANGS = ['de', 'fr', 'it', 'en'];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------------------------------------------------------------------------------------------
async function api(token, method, path, body) {
  const res = await fetch(API + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return res.json();
}
async function apiLogin(user) {
  const r = await api(null, 'POST', '/auth/login', { email: `${user}@acme.com`, password: user });
  if (!r.ok) throw new Error(`login ${user}: ${r.error}`);
  return { token: r.token, userId: r.userId, orgId: r.memberships[0].organizationId };
}

/** First Monday after the first of next month and that week's Friday (yyyy-mm-dd). */
function nextMonthWeek() {
  const now = new Date();
  const d = new Date(Date.UTC(now.getFullYear(), now.getMonth() + 1, 1));
  while (d.getUTCDay() !== 1) d.setUTCDate(d.getUTCDate() + 1);
  const fri = new Date(d);
  fri.setUTCDate(d.getUTCDate() + 4);
  return [d.toISOString().slice(0, 10), fri.toISOString().slice(0, 10)];
}

// ---------------------------------------------------------------------------------------------
// The operator shots (Support): a local operator account, made with the operator CLI, signs in with two-step login.
const OPERATOR = 'operator@dev.local';
/** Only for the local dev stack: the account exists for these screenshots. */
const OPERATOR_PASSWORD = 'operator-screens';

/** RFC 6238 code (SHA-1, 30 s, 6 digits) of a base32 secret. */
function totp(secret, now = Date.now()) {
  let bits = '';
  for (const c of secret.replace(/=+$/, '').toUpperCase()) bits += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(c).toString(2).padStart(5, '0');
  const key = Buffer.from(bits.match(/.{8}/g).map((b) => parseInt(b, 2)));
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(now / 30000)));
  const h = createHmac('sha1', key).update(counter).digest();
  const o = h[h.length - 1] & 15;
  return String(((h.readUInt32BE(o) & 0x7fffffff) % 1_000_000)).padStart(6, '0');
}

/** The operator CLI on the dev database (scripts/with-env.mjs loads .env.dev). */
function operatorCli(...args) {
  const r = spawnSync('node', ['scripts/with-env.mjs', 'dev', 'node', 'apps/api/dist/cli/operator.js', ...args], {
    cwd: join(ROOT, '..', '..', '..', '.core'), encoding: 'utf8', env: { ...process.env, OPERATOR_PASSWORD },
  });
  if (r.status !== 0) throw new Error(`operator ${args.join(' ')}: ${r.stderr || r.stdout}`);
}

/** A session of the operator: the account ensured, its two-step login set up anew (the secret is not kept). */
async function operatorSession() {
  operatorCli('operators', 'ensure', OPERATOR);
  operatorCli('twofactor', 'reset', OPERATOR);
  const first = await api(null, 'POST', '/auth/login', { email: OPERATOR, password: OPERATOR_PASSWORD });
  if (!first.ok) throw new Error(`operator login: ${first.error}`);
  const { secret } = await api(first.token, 'POST', '/users/me/two-factor/setup');
  const on = await api(first.token, 'POST', '/users/me/two-factor/enable', { code: totp(secret) });
  if (!on.ok) throw new Error(`operator two-step login: ${on.error}`);
  return { ok: true, ...on.session };
}

async function prepare() {
  const ueli = await apiLogin('ueli');
  const marco = await apiLogin('marco');
  const [from, to] = nextMonthWeek();
  const absences = await api(ueli.token, 'GET', `/organizations/${ueli.orgId}/absences`);
  const list = Array.isArray(absences) ? absences : (absences.absences ?? absences.items ?? []);
  if (!list.some((a) => String(a.dateStart ?? a.date_start).startsWith(from))) {
    const r = await api(ueli.token, 'POST', `/organizations/${ueli.orgId}/absences`, { dateStart: from, dateEnd: to, absenceType: 'vacation', note: 'Skiferien in Arosa' });
    console.log('screens: vacation request', r.ok ? 'created' : r.error);
  }
  // A Free Flow to the manager, answered, and a flow of the own type "Materialbestellung" (set steps, seed.sql).
  const subject = 'Änderung Arbeitspensum ab Januar';
  const flows = await api(ueli.token, 'GET', `/organizations/${ueli.orgId}/flows?box=mine`);
  const mine = Array.isArray(flows) ? flows : (flows.flows ?? []);
  if (!mine.some((r) => r.subject === subject)) {
    const r = await api(ueli.token, 'POST', `/organizations/${ueli.orgId}/flows`, {
      target: 'manager',
      type: 'other',
      subject,
      message: 'Hallo Marco, ich möchte ab Januar auf 80 % reduzieren, freitags frei. Wäre das möglich?',
    });
    console.log('screens: free flow', r.ok ? 'created' : r.error);
    if (r.id) await api(marco.token, 'POST', `/organizations/${marco.orgId}/flows/${r.id}/messages`, { body: 'Grundsätzlich ja. Ich bespreche es mit HR und melde mich bis Ende Woche.' });
  }
  const order = 'Bürostuhl für das Homeoffice';
  if (!mine.some((r) => r.subject === order)) {
    const r = await api(ueli.token, 'POST', `/organizations/${ueli.orgId}/flows`, {
      type: 'material',
      subject: order,
      message: 'Mein Stuhl ist kaputt; dieses Modell wäre ergonomisch und günstig.',
      custom: { artikel: 'Bürostuhl ErgoPlus', menge: 1, betrag: 380 },
    });
    console.log('screens: material flow', r.ok ? 'created' : r.error);
  }
  if (!wanted.length || wanted.includes('hr-cases')) await caseReviews();
}

/**
 * The HR case reviews for the shot `hr-cases` (the website's HR page): per language a case "Lange Krankheit mit IV
 * und KTG" for another person, with Ulla's AI draft in that language (the answer's language is her profile's, set
 * for the draft and put back). A case that already has its draft is kept; `--redraft` drafts again (after the prompt changed).
 */
const CASE_PEOPLE = { de: 'Ueli', fr: 'Uma', it: 'Marco', en: 'Alice' };
const CASE_QUESTIONS = {
  de: 'Seit 45 Tagen zu 100 % krank. Wer zahlt jetzt und ab wann, bis wann gilt die Sperrfrist, und müssen wir die IV melden?',
  fr: 'Malade à 100 % depuis 45 jours. Qui paie maintenant et dès quand, jusqu’à quand court le délai de protection, et devons-nous annoncer le cas à l’AI ?',
  it: 'Malato al 100 % da 45 giorni. Chi paga ora e da quando, fino a quando vale il periodo di protezione, e dobbiamo annunciare il caso all’AI?',
  en: 'Sick at 100 % for 45 days. Who pays now and from when, until when does the protection period run, and must we report the case to disability insurance?',
};
async function caseReviews() {
  const ulla = await apiLogin('ulla');
  const base = `/organizations/${ulla.orgId}/hrplus/cases`;
  const me = await api(ulla.token, 'GET', '/users/me');
  const ownLocale = me.locale ?? me.user?.locale ?? 'de';
  const since = new Date(Date.now() - 45 * 86400000).toISOString().slice(0, 10);
  try {
    for (const [lang, first] of Object.entries(CASE_PEOPLE)) {
      const list = await api(ulla.token, 'GET', base);
      const person = list.people?.find((x) => x.name.startsWith(`${first} `));
      if (!person) { console.log(`screens: case review (${lang}): no ${first}`); continue; }
      let id = list.cases?.find((c) => c.userId === person.userId && c.template === 'sicknessLong' && c.status === 'draft')?.id;
      if (!id) {
        const r = await api(ulla.token, 'POST', base, { userId: person.userId, template: 'sicknessLong' });
        if (!r.ok) { console.log(`screens: case review (${lang})`, r.error); continue; }
        id = r.id;
      }
      const c = await api(ulla.token, 'GET', `${base}/${id}`);
      if (c.data?.answer && !process.argv.includes('--redraft')) continue;
      // The app's facts, with a sickness of 45 days and a KTG as on the website's sample; what follows from the
      // sickness (end of continued pay, protection period) is left to the draft.
      const { continuationExhaustedOn, protectedUntil, ...facts } = c.data?.facts ?? {};
      await api(ulla.token, 'PUT', `${base}/${id}`, { facts: {
        ...facts, workload: 100, incapacity: [{ from: since, to: null, percent: 100 }], scale: facts.scale ?? 'bern',
        ktg: true, ktgWaitingDays: 30, ktgPercent: 80, ktgMaxDays: 720, noticeGiven: 'none', ivReported: false, question: CASE_QUESTIONS[lang],
      } });
      await api(ulla.token, 'PATCH', `/users/${ulla.userId}`, { locale: lang });
      const d = await api(ulla.token, 'POST', `${base}/${id}/draft`);
      console.log(`screens: case review (${lang}, ${first})`, d.ok ? 'drafted' : `${d.error}${d.missing ? ` ${d.missing.join(',')}` : ''}`);
    }
  } finally {
    await api(ulla.token, 'PATCH', `/users/${ulla.userId}`, { locale: ownLocale });
  }
}

// ---------------------------------------------------------------------------------------------
/** Each shot: who, which page (hash route), what to do there, and optionally a region to keep. */
const SHOTS = {
  'time-1': { user: 'ueli', hash: '#/home' },
  'time-2': { user: 'ulla', hash: '#/work-time', tab: 1 },
  // The entry dialog of an existing session: the day under it (other sessions, absences, hints).
  'time-3': { user: 'ueli', hash: '#/work-time', dialog: true, async go(p) {
    // an afternoon session after lunch: the morning one shows as the same day's entry
    const row = p.locator('main tbody tr').filter({ hasText: /1[23]:\d\d.*1[67]:\d\d/ }).first();
    await row.getByRole('button', { name: /^(Bearbeiten|Modifier|Modifica|Edit)$/ }).click();
    await p.getByRole('dialog').waitFor();
  } },
  'project-1': { user: 'ueli', hash: '#/time', async go(p) {
    await p.getByRole('button', { name: /^(Monat|Mois|Mese|Month)$/ }).first().click();
    await sleep(1200);
    await p.mouse.wheel(0, 430);
  } },
  'absences-1': { user: 'ulla', hash: '#/absences', tab: 1, async go(p) {
    await p.mouse.wheel(0, 300);
  } },
  'balances-1': { user: 'ulla', hash: '#/balances' },
  'balances-2': { user: 'ueli', hash: '#/timesheet' },
  'balances-3': { user: 'ulla', hash: '#/balances', tab: 1 },
  'timesheets-1': { user: 'marco', hash: '#/flows', async go(p) {
    await p.locator('main .MuiListItemButton-root').filter({ hasText: /Absenz|Absence|Assenza/ }).first().click();
    await sleep(1200);
  } },
  'expenses-1': { user: 'ueli', hash: '#/expenses' },
  'requests-1': { user: 'marco', hash: '#/flows', async go(p) {
    await p.locator('main .MuiListItemButton-root').filter({ hasText: 'Bürostuhl' }).first().click();
    await sleep(1200);
  } },
  'documents-1': { user: 'ueli', hash: '#/documents' },
  'admin-1': { user: 'alice', hash: '#/admin/roles' }, // only the owner edits roles
  'admin-2': { user: 'admin', hash: '#/org-settings' },
  'tenants-1': { user: 'admin', hash: '#/home', full: true, async go(p) {
    await p.getByRole('combobox').first().click();
  } },
  // The installed app on a phone: the whole screen, no clipping.
  'mobile-1': { user: 'ueli', hash: '#/home', phone: true },
  'mobile-2': { user: 'ueli', hash: '#/expenses', phone: true, async go(p) {
    // down to the receipt: its drop zone, with the camera button
    await p.evaluate(() => document.querySelector('main input[type=file]')?.parentElement?.scrollIntoView({ block: 'center' }));
  } },
  // Support: static data (the list, then a list's editor with its properties).
  'support-staticdata-1': { user: 'admin', hash: '#/admin' },
  'support-staticdata-2': { user: 'admin', hash: '#/admin', dialog: true, async go(p) {
    const row = p.locator('main tbody tr').filter({ hasText: 'absence_type' }).first();
    await row.getByRole('button').first().click();
    await p.getByRole('dialog').waitFor();
  } },
  // Support: the Flow-Designer (the material order's card with its first steps, then the dialog of a new flow type).
  'support-flowdesigner-1': { user: 'alice', hash: '#/admin/workflows', element: (p) => p.locator('main .MuiPaper-root')
    .filter({ has: p.getByRole('heading', { name: /Materialbestellung|Material order|Commande de matériel|Ordine di materiale/ }) }).first(), maxHeight: 820 },
  'support-flowdesigner-2': { user: 'alice', hash: '#/admin/workflows', dialog: true, async go(p) {
    await p.locator('main').getByRole('button', { name: /^(Neue Flow-Art|Nouveau type de flow|Nuovo tipo di flow|New flow type)$/ }).click();
    await p.getByRole('dialog').waitFor();
    // A name in the page's language, in that language's field (the dialog lists DE, FR, IT, EN).
    const title = (await p.getByRole('dialog').getByRole('heading').first().textContent()) ?? '';
    const [field, name] = /Nouveau/.test(title) ? [1, 'Collecte pour un cadeau'] : /Nuovo/.test(title) ? [2, 'Raccolta per un regalo'] : /New/.test(title) ? [3, 'Gift collection'] : [0, 'Geschenk-Sammlung'];
    await p.getByRole('dialog').locator('input').nth(field).fill(name);
  } },
  // Support: notes (Ueli's: his task list and Marta's note shared with him, from the seed).
  'support-notes-1': { user: 'ueli', hash: '#/notes' },
  // Support: shift planning (shift types and demand, then a person's planning data).
  'support-roster-1': { user: 'ulla', hash: '#/roster', tab: 1 },
  'support-roster-2': { user: 'ulla', hash: '#/roster', dialog: true, async go(p) {
    await p.locator('main').getByRole('tab').first().click(); // back to the plan (the shot before left the settings tab open)
    await sleep(1200);
    const row = p.getByRole('row').filter({ hasText: 'Marta' }).first();
    await row.getByRole('button', { name: /^(Planungsdaten|Données de planification|Dati di pianificazione|Planning data)$/ }).click();
    await p.getByRole('dialog').waitFor();
  } },
  // Support: the operator's Super Admin pages (home with the red frame, licenses, instance).
  'support-operator-1': { user: 'operator', hash: '#/home', full: true },
  'support-operator-2': { user: 'operator', hash: '#/super-admin/licenses' },
  'support-operator-3': { user: 'operator', hash: '#/super-admin/instance' },
  // HR-Prozesse (the hr plugin): the deadlines HR works through.
  'hr-1': { user: 'ulla', hash: '#/hr' },
  // Its case review (the website's HR page): the language's case, from the question down to the AI's draft and who pays when.
  'hr-cases': { user: 'ulla', hash: '#/hrplus', height: 1180, async go(p) {
    await p.locator('main').getByRole('tab', { name: /^(Fallabklärung|Analyse de cas|Analisi dei casi|Case reviews)$/ }).click();
    await sleep(1500);
    await p.locator('main tbody tr').filter({ hasText: new RegExp(`^${CASE_PEOPLE[p.lang]} `) }).first().click();
    const q = p.locator('main').getByLabel(/^(Ihre Frage|Votre question|La sua domanda|Your question)/).first();
    await q.waitFor();
    await sleep(1200);
    await q.scrollIntoViewIfNeeded();
    const top = (await q.boundingBox()).y;
    await p.evaluate((dy) => window.scrollBy(0, dy), top - 96);
  } },
  // The club Social (seed.sql, docs/dev/DEMO_DATA.md): its dates with the members' answers, then the hours on its projects.
  'club-1': { user: 'admin', domain: 'social.com', hash: '#/events' },
  'club-2': { user: 'ueli', domain: 'social.com', hash: '#/time', async go(p) {
    await p.getByRole('button', { name: /^(Monat|Mois|Mese|Month)$/ }).first().click();
    await sleep(1200);
    // last month: the current one may have no hours yet
    await p.locator('main').getByRole('button', { name: /Zurück|Précédent|Prec|Prev/ }).first().click();
    await sleep(1500);
  } },
  // The club module (plugins/club) of Social: the member register, the cash book, the teams' trainings with attendance.
  'club-members': { user: 'admin', domain: 'social.com', hash: '#/club' },
  'club-cash': { user: 'admin', domain: 'social.com', hash: '#/club-cash' },
  'club-trainings': { user: 'admin', domain: 'social.com', hash: '#/club-trainings' },
  'club-fees': { user: 'admin', domain: 'social.com', hash: '#/club-fees' },
  'club-payments': { user: 'admin', domain: 'social.com', hash: '#/club-payments' },
  'club-helpers': { user: 'admin', domain: 'social.com', hash: '#/club-helpers' },
  // Social's dates: training for everyone, the juniors' match and the Festkomitee's meeting for their groups (seed.sql).
  'club-dates': { user: 'admin', domain: 'social.com', hash: '#/events' },
  // Social's own website (module website) as visitors see it: written once, in German, so one picture for every language.
  'club-site': { publicSite: 'social', langs: ['de'] },
  // The Website page where the board makes it: the pages with their blocks.
  'club-website': { user: 'admin', domain: 'social.com', hash: '#/website' },
  // The outlays members handed in through their personal link, in the cash book's tab Auslagen.
  'club-outlays': { user: 'admin', domain: 'social.com', hash: '#/club-cash?view=outlays' },
  // The assembly of last spring opened: its items, the attendance and the minutes.
  'club-assembly': { user: 'admin', domain: 'social.com', hash: '#/club-assembly', async go(p) {
    await p.locator('main').getByText(/20\d\d$/).filter({ hasText: /^(Generalversammlung|Assemblée générale|Assemblea generale|General assembly)/ }).first().click();
    await sleep(1500);
  } },
  'club-applications': { user: 'admin', domain: 'social.com', hash: '#/club-applications' },
  'club-mailings': { user: 'admin', domain: 'social.com', hash: '#/club-mailings' },
  // Lists (the core's): Acme's staff market, then its standing desk as its author sees it, with who is interested.
  'lists-1': { user: 'ueli', hash: '#/lists', async go(p) { await openList(p, 'Staff market'); } },
  'lists-2': { user: 'admin', hash: '#/lists', dialog: true, async go(p) {
    await openList(p, 'Staff market');
    await p.locator('main tbody tr').filter({ hasText: 'Standing desk' }).first().click();
    await p.getByRole('dialog').waitFor();
  } },
  // Social's material as an inventory list, a stocktaking under way (discarded again at the end), the totals for the assembly.
  'club-inventory': { user: 'admin', domain: 'social.com', hash: '#/lists', async go(p) { await openList(p, 'Material'); } },
  'club-stocktaking': { user: 'admin', domain: 'social.com', hash: '#/lists', dialog: true, async go(p) {
    await openList(p, 'Material');
    await p.locator('main').getByRole('button', { name: /^(Inventur|Inventaire|Inventario|Stocktaking|Inventur fortsetzen|Continuer l’inventaire|Continua inventario|Continue stocktaking)$/ }).first().click();
    const dialog = p.getByRole('dialog');
    await dialog.waitFor();
    const start = dialog.getByRole('button', { name: /^(Inventur beginnen|Commencer l’inventaire|Inizia inventario|Start stocktaking)$/ });
    if (await start.count()) { await start.click(); await sleep(1500); }
    const right = dialog.getByRole('button', { name: /^(Stimmt|Correct|Giusto|Right)$/ });
    for (let i = 0; i < 3; i++) { await right.nth(i).click(); await sleep(500); }
    const count = dialog.locator('input').nth(4); // the fourth entry's count (the place filter comes first)
    await count.fill('5');
    await count.press('Enter');
    await sleep(800);
  } },
  'club-totals': { user: 'admin', domain: 'social.com', hash: '#/lists', dialog: true, async go(p) {
    await openList(p, 'Material');
    await p.locator('main').getByRole('button', { name: /^(Mehr|Plus|Altro|More)$/ }).click();
    await p.getByRole('menuitem', { name: /^(Summen|Totaux|Totali|Totals)$/ }).click();
    await p.getByRole('dialog').waitFor();
  } },
  // The login screen itself (nobody signed in): its first tab, then Register.
  'access-1': { signedOut: 0 },
  'access-2': { signedOut: 1 },
};

/** Opens a list by its name on the Lists page (the page remembers the last one). */
async function openList(p, name) {
  await p.locator('main').getByText(name, { exact: true }).first().click();
  await sleep(1500);
}

/** The stocktaking `club-stocktaking` started on Social's material, discarded (the quantities stay as they were). */
async function discardStocktaking() {
  const r = await api(null, 'POST', '/auth/login', { email: 'admin@social.com', password: 'admin' });
  if (!r.ok) return;
  const orgId = r.memberships.find((m) => m.slug === 'social' || m.name === 'Social')?.organizationId ?? r.memberships[0].organizationId;
  const lists = await api(r.token, 'GET', `/organizations/${orgId}/lists`);
  const material = (lists.lists ?? []).find((l) => l.name === 'Material');
  if (!material) return;
  const one = await api(r.token, 'GET', `/organizations/${orgId}/lists/${material.id}`);
  if (one.openCount) {
    const d = await api(r.token, 'DELETE', `/organizations/${orgId}/lists/${material.id}/counts/${one.openCount.id}`);
    console.log('screens: stocktaking', d.ok ? 'discarded' : d.error);
  }
}

const CONTEXT = { viewport: { width: 1320, height: 820 }, deviceScaleFactor: 2, locale: 'de-CH', timezoneId: 'Europe/Zurich' };
/** An iPhone-sized screen (390 x 844 points) with touch, for the `phone` shots. */
const PHONE = { ...CONTEXT, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };

/** A club's own website as visitors see it (the API serves it at <name>.localhost in development), its top: menu, title picture, background. */
async function shootPublicSite(browser, name, file) {
  const context = await browser.newContext(CONTEXT);
  try {
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    const api = new URL(API);
    await page.goto(`${api.protocol}//${name}.localhost:${api.port}${api.pathname}/public/site/`);
    await sleep(1500);
    await page.screenshot({ path: file, type: 'jpeg', quality: 82 });
  } finally {
    await context.close();
  }
}

/** The login card in `lang` (the app keeps the language in localStorage), on tab `tab`. */
async function shootSignedOut(browser, lang, tab, file) {
  const context = await browser.newContext(CONTEXT);
  try {
    await context.addInitScript((l) => { localStorage.setItem('worktime.locale', l); sessionStorage.setItem('worktime.plainLogin', '1'); }, lang);
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    await page.goto(BASE);
    await page.getByRole('tab').nth(tab).click();
    await sleep(1500); // the SSO check settles
    await page.mouse.move(2, 2);
    const card = await page.getByRole('tablist').locator('xpath=ancestor::div[contains(@class,"MuiPaper-root")][1]').boundingBox();
    const m = 24;
    await page.screenshot({ path: file, type: 'jpeg', quality: 82, clip: { x: card.x - m, y: card.y - m, width: card.width + 2 * m, height: card.height + 2 * m } });
  } finally {
    await context.close();
  }
}

let operator = null;
async function login(browser, user, lang, phone = false, domain = 'acme.com') {
  const context = await browser.newContext(phone ? PHONE : CONTEXT);
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  // The demo users' saved languages differ: show the app in the page's language.
  await page.route(/\/api\/v1\/(auth\/login|users\/me)$/, async (route) => {
    const res = await route.fetch();
    const body = await res.json().catch(() => null);
    if (body && typeof body === 'object') {
      if ('locale' in body) body.locale = lang;
      if (body.user && typeof body.user === 'object') body.user.locale = lang;
    }
    await route.fulfill({ response: res, json: body ?? undefined });
  });
  if (user === 'operator') {
    // Signed in with the session from the two-step login (the app keeps it in localStorage).
    operator ??= await operatorSession();
    await context.addInitScript(([s, l]) => { localStorage.setItem('worktime.session', s); localStorage.setItem('worktime.locale', l); }, [JSON.stringify({ ...operator, user: { ...operator.user, locale: lang } }), lang]);
    await page.goto(BASE);
    await page.locator('header').first().waitFor();
    await sleep(1500);
    return { context, page };
  }
  // dev shows the demo start page to a visitor without a session: the plain login page instead (demoAccounts.ts demoStartPageOff).
  await page.addInitScript(() => sessionStorage.setItem('worktime.plainLogin', '1'));
  await page.goto(BASE);
  await page.getByRole('textbox').first().fill(`${user}@${domain}`);
  await page.locator('input[type=password]').first().fill(user);
  await page.keyboard.press('Enter');
  // Someone in several organizations (Admin: Acme and Globx) chooses: the domain's (acme -> Acme Corp, social -> Social).
  const choice = page.getByText(new RegExp(`^${domain.split('.')[0]}\\b`, 'i'));
  await Promise.race([page.locator('header').first().waitFor(), choice.first().waitFor()]);
  if (await choice.count() && !(await page.locator('header').count())) await choice.first().click();
  await page.locator('header').first().waitFor(); // on a phone the navbar is a hidden drawer
  await sleep(1200);
  return { context, page };
}

/** Where the page's cards end (empty background below is cut off), at most the viewport. */
async function contentBottom(page, max) {
  const bottom = await page.evaluate(() =>
    Math.max(0, ...[...document.querySelectorAll('main .MuiPaper-root, main table')].map((e) => e.getBoundingClientRect().bottom)),
  );
  return Math.min(max, Math.max(420, Math.ceil(bottom) + 24));
}

async function shoot(page, id, shot, file) {
  // `height`: a taller window for this shot only.
  const before = page.viewportSize();
  if (shot.height) await page.setViewportSize({ width: before.width, height: shot.height });
  try {
    await shootIn(page, id, shot, file);
  } finally {
    if (shot.height) await page.setViewportSize(before);
  }
}

async function shootIn(page, id, shot, file) {
  await page.evaluate((h) => { window.location.hash = h; }, shot.hash);
  await sleep(1800);
  if (shot.tab !== undefined) {
    await page.locator('main').getByRole('tab').nth(shot.tab).click();
    await sleep(1500);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  if (shot.go) {
    await shot.go(page);
    await sleep(1500);
  }
  const vp = page.viewportSize();
  await page.mouse.move(2, vp.height - 2); // no hover effects or tooltips
  // Links the page shows (helper page, sign-up form) with the app's real address, not the dev stack's.
  await page.evaluate(([from, to]) => {
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) if (n.nodeValue.includes(from)) n.nodeValue = n.nodeValue.split(from).join(to);
    for (const i of document.querySelectorAll('input, textarea')) if (i.value.includes(from)) i.value = i.value.split(from).join(to);
  }, [new URL(BASE).origin, SHOWN_APP]);
  await sleep(400);
  // The page without the assistant's tab on the right edge; `full` keeps navbar and app bar.
  const b = await page.locator('main').first().boundingBox();
  const bar = (await page.locator('header').first().boundingBox())?.height ?? 64;
  const right = Math.min(b.x + b.width, vp.width);
  if (shot.phone) {
    await page.screenshot({ path: file, type: 'jpeg', quality: 82 });
    return;
  }
  if (shot.dialog) {
    // The dialog alone, with a margin of the dimmed page around it; closed again afterwards.
    const d = await page.locator('.MuiDialog-paper').first().boundingBox();
    const m = 24;
    await page.screenshot({ path: file, type: 'jpeg', quality: 82, clip: { x: d.x - m, y: Math.max(0, d.y - m), width: d.width + 2 * m, height: Math.min(vp.height, d.height + 2 * m) } });
    await page.keyboard.press('Escape');
    return;
  }
  if (shot.element) {
    // One element (a card), from its top, at most `maxHeight` high.
    const el = shot.element(page);
    await el.scrollIntoViewIfNeeded();
    // Its top just below the app bar, so the card is shown from its heading.
    const at = await el.boundingBox();
    await page.evaluate((dy) => window.scrollBy(0, dy), at.y - bar - 16);
    await sleep(600);
    const e = await el.boundingBox();
    const top = Math.max(e.y - 12, bar);
    await page.screenshot({ path: file, type: 'jpeg', quality: 82, clip: { x: e.x - 12, y: top, width: e.width + 24, height: Math.min(shot.maxHeight ?? vp.height, e.height + 24, vp.height - top) } });
    return;
  }
  const clip = shot.full
    ? { x: 0, y: 0, width: right, height: vp.height }
    : { x: b.x, y: bar, width: right - b.x, height: (await contentBottom(page, vp.height)) - bar };
  await page.screenshot({ path: file, type: 'jpeg', quality: 82, clip });
}

const wanted = process.argv.slice(2).filter((a) => !a.startsWith('-'));
const ids = wanted.length ? wanted : Object.keys(SHOTS);
for (const id of ids) if (!SHOTS[id]) throw new Error(`unknown shot ${id} (${Object.keys(SHOTS).join(', ')})`);
mkdirSync(MEDIA, { recursive: true });
mkdirSync(OUT, { recursive: true });
await prepare();
if (ids.includes('club-inventory')) await discardStocktaking(); // one left open by an earlier run
const browser = await chromium.launch();
try {
  for (const lang of LANGS) {
    const sessions = new Map();
    for (const id of ids) {
      const shot = SHOTS[id];
      if (shot.langs && !shot.langs.includes(lang)) continue;
      if (shot.publicSite) {
        const file = join(MEDIA, `feature-${id}-${lang}.jpg`);
        await shootPublicSite(browser, shot.publicSite, file)
          .then(() => console.log(`screens: ${file}`))
          .catch((err) => console.error(`screens: ${id} (${lang}) failed: ${err instanceof Error ? err.message.split('\n')[0] : err}`));
        continue;
      }
      if (shot.signedOut !== undefined) {
        const file = join(MEDIA, `feature-${id}-${lang}.jpg`);
        await shootSignedOut(browser, lang, shot.signedOut, file)
          .then(() => console.log(`screens: ${file}`))
          .catch((err) => console.error(`screens: ${id} (${lang}) failed: ${err instanceof Error ? err.message.split('\n')[0] : err}`));
        continue;
      }
      // One fresh login per user and language; shots that open menus get their own.
      const who = shot.domain ? `${shot.user}@${shot.domain}` : shot.user;
      const key = shot.full ? `${who}:${id}` : shot.phone ? `${who}:phone` : who;
      if (!sessions.has(key)) sessions.set(key, await login(browser, shot.user, lang, !!shot.phone, shot.domain));
      const { page } = sessions.get(key);
      page.lang = lang;
      const file = join(MEDIA, `feature-${id}-${lang}.jpg`);
      try {
        await shoot(page, id, shot, file);
        console.log(`screens: ${file}`);
      } catch (err) {
        await page.screenshot({ path: join(OUT, `screen-${id}-${lang}-error.png`) }).catch(() => {});
        console.error(`screens: ${id} (${lang}) failed: ${err instanceof Error ? err.message.split('\n')[0] : err}`);
      }
      if (shot.full) await page.keyboard.press('Escape').catch(() => {});
    }
    for (const { context } of sessions.values()) await context.close();
    // The stocktaking this language started goes before the next language's inventory shot, which would show it open.
    if (ids.includes('club-stocktaking')) await discardStocktaking();
  }
} finally {
  await browser.close();
}

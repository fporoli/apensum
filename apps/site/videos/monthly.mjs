// Plays the website's Praxisbeispiel "Monatsabrechnung" through the app on the local stack, in each of the site's four
// languages, and records it: one video per language (media/demo-monthly-<lang>.mp4 and its poster .jpg) and the page's
// pictures (media/story-monthly-<shot>-<lang>.jpg); the page: src/pages.mjs SHOWCASE_STORIES.monthly, texts monthly.*
// in the site's dictionaries, which are also the video's captions.
// Three customers, a project each at an hourly rate, led by Marco; three people record their hours on them during the
// month. An employee records his last entry and submits his project timesheet, the projects' lead approves it, and at
// month end Finance bills all three projects at once under "Zu verrechnen": drafts, a look at one, issued, sent by
// e-mail; a customer receives the invoice with the hours report.
//
//   npm run local:up                                   # the local stack (Docker): web :3002, API :8002, Mailpit :8026
//   npm run site:monthly [-- de fr] [--no-reset]
//
// Before each language it resets local's database (local:resetdb: migrate + seed) and, unrecorded through the API, bills
// the demo's older work away (so the month-end list holds only this month's projects), records the customers and
// projects and the month's hours of the others. It uses no AI. The texts it clicks come from the app's dictionaries, so
// the same script runs in every language. Sign-ins are cut from the video; the stills are taken without cursor and caption.
import { mkdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { encode } from './demo.mjs';
import { ORG, LANGS, sleep, esc, appTexts, siteTexts, api, session, storyMonth, resetLocal, stage, exportStills } from './story-lib.mjs';

const ROOT = dirname(fileURLToPath(import.meta.url));
const MEDIA = join(ROOT, '..', 'media');
const OUT = join(ROOT, 'out', 'monthly');

const args = process.argv.slice(2);
const noReset = args.includes('--no-reset') ? (args.splice(args.indexOf('--no-reset'), 1), true) : false;
const langs = args.length ? args : LANGS;

const TEXTS = await appTexts();
const SITE = await siteTexts();

// ---------------------------------------------------------------------------------------------
// What the story says in each language: three customers, a project each (its hourly rate) and the item texts of its hours.
const DATA = {
  de: [
    { client: { name: 'Muster Immobilien AG', street: 'Seestrasse', no: '21', zip: '8002', city: 'Zürich', mail: 'rechnungen@muster-immobilien.example' },
      project: 'Website-Betreuung Muster Immobilien', rate: 160, texts: ['Wartung und Updates', 'Neue Liegenschaften erfasst', 'Kontaktformular überarbeitet', 'Support-Anfragen'] },
    { client: { name: 'Bäckerei Beispiel GmbH', street: 'Marktgasse', no: '8', zip: '3011', city: 'Bern', mail: 'buchhaltung@baeckerei-beispiel.example' },
      project: 'Onlineshop Bäckerei Beispiel', rate: 150, texts: ['Produktkatalog', 'Bestellprozess', 'Zahlungsanbindung', 'Tests mit der Filiale'] },
    { client: { name: 'Stiftung Exempel', street: 'Rheinweg', no: '5', zip: '4058', city: 'Basel', mail: 'finanzen@stiftung-exempel.example' },
      project: 'Jahresbericht 2026 Stiftung Exempel', rate: 140, texts: ['Konzept und Gliederung', 'Texte redigiert', 'Satz und Layout', 'Korrekturrunde'] },
  ],
  fr: [
    { client: { name: 'Exemple Immobilier SA', street: 'Avenue de la Gare', no: '21', zip: '1003', city: 'Lausanne', mail: 'factures@exemple-immobilier.example' },
      project: 'Maintenance du site Exemple Immobilier', rate: 160, texts: ['Maintenance et mises à jour', 'Nouveaux immeubles saisis', 'Formulaire de contact revu', 'Demandes de support'] },
    { client: { name: 'Boulangerie Modèle Sàrl', street: 'Rue du Marché', no: '8', zip: '1204', city: 'Genève', mail: 'compta@boulangerie-modele.example' },
      project: 'Boutique en ligne Boulangerie Modèle', rate: 150, texts: ['Catalogue de produits', 'Processus de commande', 'Paiement en ligne', 'Tests avec la boutique'] },
    { client: { name: 'Fondation Exemplaire', street: 'Rue du Musée', no: '5', zip: '2000', city: 'Neuchâtel', mail: 'finances@fondation-exemplaire.example' },
      project: 'Rapport annuel 2026 Fondation Exemplaire', rate: 140, texts: ['Concept et structure', 'Textes révisés', 'Mise en page', 'Corrections'] },
  ],
  it: [
    { client: { name: 'Esempio Immobili SA', street: 'Via Nassa', no: '21', zip: '6900', city: 'Lugano', mail: 'fatture@esempio-immobili.example' },
      project: 'Manutenzione sito Esempio Immobili', rate: 160, texts: ['Manutenzione e aggiornamenti', 'Nuovi immobili inseriti', 'Modulo di contatto rivisto', 'Richieste di supporto'] },
    { client: { name: 'Panetteria Modello Sagl', street: 'Piazza Grande', no: '8', zip: '6600', city: 'Locarno', mail: 'contabilita@panetteria-modello.example' },
      project: 'Negozio online Panetteria Modello', rate: 150, texts: ['Catalogo prodotti', 'Processo d’ordine', 'Pagamento online', 'Test con il negozio'] },
    { client: { name: 'Fondazione Esempio', street: 'Viale Stazione', no: '5', zip: '6500', city: 'Bellinzona', mail: 'finanze@fondazione-esempio.example' },
      project: 'Rapporto annuale 2026 Fondazione Esempio', rate: 140, texts: ['Concetto e struttura', 'Testi rivisti', 'Impaginazione', 'Correzioni'] },
  ],
  en: [
    { client: { name: 'Sample Properties Ltd', street: 'Lake Road', no: '21', zip: '8002', city: 'Zurich', mail: 'invoices@sample-properties.example' },
      project: 'Website care Sample Properties', rate: 160, texts: ['Maintenance and updates', 'New properties added', 'Contact form reworked', 'Support requests'] },
    { client: { name: 'Example Bakery Ltd', street: 'Market Street', no: '8', zip: '3011', city: 'Bern', mail: 'accounts@example-bakery.example' },
      project: 'Online shop Example Bakery', rate: 150, texts: ['Product catalogue', 'Checkout', 'Payment provider', 'Tests with the shop'] },
    { client: { name: 'Sample Foundation', street: 'Rhine Way', no: '5', zip: '4058', city: 'Basel', mail: 'finance@sample-foundation.example' },
      project: 'Annual report 2026 Sample Foundation', rate: 140, texts: ['Concept and outline', 'Texts edited', 'Typesetting and layout', 'Proof round'] },
  ],
};

/**
 * The month's hours (all but Ueli's last entry, which the video shows): [person, project (index), day, hours, item text
 * (index)]. Ueli 72h, Adam 20h, Marco 16h; the projects 40h, 46h and 22h.
 */
const HOURS = [
  ['ueli', 0, '03', 4, 0], ['ueli', 0, '05', 4, 1], ['ueli', 0, '10', 6, 2], ['ueli', 0, '12', 4, 1], ['ueli', 0, '17', 6, 3],
  ['adam', 0, '04', 4, 2], ['adam', 0, '11', 4, 2], ['adam', 0, '18', 4, 3], ['marco', 0, '02', 2, 0], ['marco', 0, '16', 2, 3],
  ['ueli', 1, '02', 4, 0], ['ueli', 1, '04', 4, 0], ['ueli', 1, '09', 8, 1], ['ueli', 1, '11', 4, 1], ['ueli', 1, '16', 6, 2], ['ueli', 1, '19', 6, 3],
  ['adam', 1, '05', 4, 2], ['adam', 1, '13', 4, 3], ['marco', 1, '06', 3, 1], ['marco', 1, '20', 3, 3],
  ['ueli', 2, '23', 4, 0], ['ueli', 2, '24', 4, 1], ['ueli', 2, '25', 4, 2], ['marco', 2, '23', 2, 0], ['marco', 2, '26', 4, 3],
];
/** Ueli's last entry, in the video: the third project, four hours. */
const LAST = { project: 2, day: '26', hours: 4, text: 2 };

// ---------------------------------------------------------------------------------------------
/**
 * Unrecorded, through the API: the demo's older work billed away (issued, marked as sent by post and paid, so the
 * open invoices are the month's), Ueli's month
 * cleared of the demo's hours, the customers and projects recorded and the others' hours of the month booked,
 * submitted and approved.
 */
async function prepare(lang, month, end) {
  const O = `/organizations/${ORG}`;
  const must = (what, r) => { if (!r?.ok) throw new Error(`${what}: ${r?.error ?? 'failed'}`); return r; };
  const [owner, fido, marco, ueli, adam] = await Promise.all(['super', 'fido', 'marco', 'ueli', 'adam'].map(session));
  const people = { ueli, adam, marco };

  // The demo's older hours and expenses: billed, so the list shows this month's projects alone.
  const old = must('to-bill', await api(fido.token, 'GET', `${O}/billing/to-bill?to=${end}`));
  for (const u of old.units) {
    const r = must(`invoice ${u.name}`, await api(fido.token, 'POST', `${O}/billing/invoices`, {
      customerId: u.customerId, projectId: u.projectId, ...(u.subprojectId ? { subprojectId: u.subprojectId } : {}),
      from: u.firstDate ?? end, to: end, ...(u.kind === 'p' && u.except.length ? { exceptSubprojects: u.except } : {}),
    }));
    const id = r.id ?? r.invoice?.id;
    must('issue', await api(fido.token, 'POST', `${O}/billing/invoices/${id}/issue`));
    must('send', await api(fido.token, 'POST', `${O}/billing/invoices/${id}/send`, { via: 'post' }));
    must('paid', await api(fido.token, 'POST', `${O}/billing/invoices/${id}/paid`, {}));
  }
  // Ueli's month: only the story's hours.
  const next = new Date(Date.UTC(+month.slice(0, 4), +month.slice(5), 1)).toISOString().slice(0, 10);
  const mine = await api(ueli.token, 'GET', `${O}/project-time?from=${month}-01&to=${next}`); // `to` is exclusive
  for (const e of mine.entries ?? []) must('delete entry', await api(ueli.token, 'DELETE', `/project-time/${e.id}`));

  // The customers and their projects, led by Marco, at their hourly rates.
  const projects = [];
  for (const p of DATA[lang]) {
    const c = must('customer', await api(owner.token, 'POST', `${O}/customers`, {
      name: p.client.name, street: p.client.street, houseNumber: p.client.no, zip: p.client.zip, city: p.client.city, country: 'CH',
      email: p.client.mail, language: lang, active: true,
    }));
    const pr = must('project', await api(owner.token, 'POST', `${O}/projects`, { name: p.project, type: 'customer', ownerUserId: marco.userId, customerId: c.customer.id }));
    const projectId = pr.id ?? pr.project?.id;
    must('rate', await api(owner.token, 'PUT', `${O}/billing/projects/${projectId}`, { rate: p.rate }));
    projects.push(projectId);
  }
  // The month's hours (Ueli's last one comes in the video).
  for (const [user, n, day, hours, text] of HOURS) {
    const start = new Date(`${month}-${day}T08:00:00+01:00`);
    const stop = new Date(start.getTime() + hours * 3600_000);
    must(`hours ${user} ${day}`, await api(people[user].token, 'POST', `${O}/project-time`, {
      projectId: projects[n], startTime: start.toISOString(), endTime: stop.toISOString(), description: DATA[lang][n].texts[text],
      acknowledgeOverlap: true, acknowledgeAttendance: true,
    }));
  }
  // Marco's own hours approve themselves (his projects); Adam's go to Marco, who approves them.
  for (const who of [marco, adam]) {
    const r = await api(who.token, 'POST', `${O}/project-timesheets/submit`, { periodStart: `${month}-01` });
    if (!r.ok && r.error !== 'nothing-to-submit') throw new Error(`submit: ${r.error}`);
  }
  const items = await api(marco.token, 'GET', '/workflows/assigned-to-me');
  const adams = (Array.isArray(items) ? items : []).filter((x) => x.source_table === 'project_time_periods' && x.project_time_period?.user_id === adam.userId
    && projects.includes(x.project_time_period?.project_id));
  const expected = new Set(HOURS.filter(([user]) => user === 'adam').map(([, n]) => n)).size;
  if (adams.length !== expected) throw new Error(`Adam's project months for Marco: ${adams.length}, not ${expected}`);
  for (const x of adams) must('approve', await api(marco.token, 'POST', `/workflows/${x.id}/approve`, {}));
  console.log('  prepared: older work billed, 3 customers and projects, the month\'s hours');
}

// ---------------------------------------------------------------------------------------------
async function run(browser, lang) {
  const T = TEXTS[lang];
  /** An app text. */
  const L = (key) => { const v = T[key]; if (v === undefined) throw new Error(`no text ${key} (${lang})`); return v; };
  const exact = (key) => new RegExp(`^${esc(L(key))}[\\s\\u2009\\u00a0]*\\*?$`);
  /** An app text with a {{count}}, any count. */
  const counted = (key) => new RegExp(`^${L(key).split('{{count}}').map(esc).join('\\d+')}$`);
  /** A website text (the captions and title cards). */
  const S = (key) => { const v = SITE[lang][key]; if (v === undefined) throw new Error(`no site text ${key} (${lang})`); return v; };
  const D = DATA[lang];
  const month = storyMonth();
  const end = new Date(Date.UTC(+month.slice(0, 4), +month.slice(5), 0)).toISOString().slice(0, 10);
  const day = (d) => `${d}.${month.slice(5)}.${month.slice(0, 4)}`;
  await prepare(lang, month, end);
  const { rec, as, shot, quietly, card, typeDate, showMail } = stage({ browser, lang, out: OUT, S, key: 'monthly' });
  /** Confirms the dialog on top (its last button). */
  const confirm = async (s, page) => { await sleep(700); await s.click(page.getByRole('dialog').last().getByRole('button').last()); };

  // --- Chapter 1: the month ------------------------------------------------------------------------------------------
  await as('ueli', null, async (s, page) => {
    await card(s, S('monthly.video.title'), S('monthly.video.subtitle'), 3600);
    await card(s, S('monthly.chapter.1'), '', 2200);
    await s.caption(`${S('story.role.ueli')}: ${S('monthly.s1.title')}`, 1500);
    await s.click(page.getByRole('button', { name: L('workTime.addEntry') }).first());
    const d = page.getByRole('dialog').filter({ has: page.getByLabel(exact('time.description')) });
    await d.waitFor();
    await typeDate(s, d.getByLabel(exact('time.date')), day(LAST.day));
    // The field comes with a default duration: replaced, not added to.
    const duration = d.getByLabel(new RegExp(`^${esc(L('workTime.duration'))}`));
    await duration.fill('');
    await s.type(duration, `${LAST.hours}h`);
    await s.choose(d.getByLabel(L('time.project'), { exact: true }), D[LAST.project].project);
    await s.type(d.getByLabel(exact('time.description')), D[LAST.project].texts[LAST.text]);
    await shot(page, 'time');
    await s.click(d.getByRole('button', { name: L('time.save'), exact: true }));
    await sleep(1500);
    const anyway = page.getByRole('button', { name: new RegExp(`^(${esc(L('time.bookAnyway'))}|${esc(L('time.addAnyway'))})$`) });
    if (await anyway.count()) { await anyway.first().click(); await sleep(1200); }
    await sleep(1500);
  }, { hash: '#/time' });

  await as('ueli', 2, async (s, page) => {
    // The month before: one back.
    const back = page.getByRole('button', { name: L('balanceReport.previousMonth') });
    while (!(await page.locator('input[type=month]').inputValue()).startsWith(month)) { await s.click(back); await sleep(1200); }
    await page.getByRole('cell', { name: D[2].project }).waitFor();
    await sleep(1500);
    await shot(page, 'submit');
    await s.click(page.getByRole('button', { name: counted('projectTimesheet.submit') }));
    await sleep(2500);
  }, { hash: '#/project-timesheet' });

  await as('marco', 3, async (s, page) => {
    await sleep(1000);
    for (const [n, p] of D.entries()) {
      const approve = async () => {
        await s.click(page.locator('main').getByText(p.project).first());
        await sleep(1500);
        await s.click(page.getByRole('button', { name: L('approvals.inspect') }));
        const d = page.getByRole('dialog');
        await d.waitFor();
        await sleep(1500);
        if (n === 0) await shot(page, 'approve');
        await s.click(d.getByRole('button', { name: L('approvals.approve'), exact: true }));
        await d.waitFor({ state: 'detached' });
        await sleep(2000);
      };
      // The first one in the video, the others cut.
      if (n === 0) await approve(); else await quietly(approve);
    }
    await sleep(1000);
  }, { hash: '#/flows' });

  // --- Chapter 2: month end ------------------------------------------------------------------------------------------
  await as('fido', null, async (s, page) => {
    await card(s, S('monthly.chapter.2'), '', 2200);
    await s.caption(`${S('story.role.fido')}: ${S('monthly.s4.title')}`, 1500);
    await s.click(page.getByRole('tab', { name: L('billing.tab.toBill') }));
    await sleep(2000);
    // The cut-off: the month's last day (the list's default is last month's).
    const cutoff = page.getByLabel(new RegExp(`^${esc(L('billing.toBill.to'))}`));
    if ((await cutoff.inputValue()) !== day(end.slice(8))) await typeDate(s, cutoff, day(end.slice(8)));
    for (const p of D) await page.getByRole('row').filter({ hasText: p.project }).waitFor();
    await sleep(1000);
    await s.moveTo(page.getByRole('row').filter({ hasText: D[1].project }));
    await sleep(1200);
    await s.click(page.getByRole('checkbox', { name: L('billing.toBill.all') }));
    await sleep(1200);
    await shot(page, 'to-bill');

    await s.caption(`${S('story.role.fido')}: ${S('monthly.s5.title')}`);
    await s.click(page.getByRole('button', { name: counted('billing.toBill.create') }));
    await confirm(s, page);
    await page.getByText(L('billing.toBill.result.create')).nth(2).waitFor({ timeout: 60000 });
    await sleep(2500);
    await shot(page, 'drafts');

    await s.caption(`${S('story.role.fido')}: ${S('monthly.s6.title')}`);
    await s.click(page.getByRole('row').filter({ hasText: D[0].project }).getByRole('button', { name: L('billing.toBill.open'), exact: true }));
    const d = page.getByRole('dialog');
    await d.waitFor();
    await sleep(3000);
    await s.click(d.getByRole('button', { name: L('billing.screen.next') }));
    await sleep(2500);
    await shot(page, 'check');
    await s.click(d.getByRole('button', { name: L('common.close'), exact: true }).last());
    await d.waitFor({ state: 'detached' });
    await sleep(1500);

    await s.caption(`${S('story.role.fido')}: ${S('monthly.s7.title')}`);
    // The ticks stay: the three drafts.
    await s.click(page.getByRole('button', { name: counted('billing.toBill.issue') }));
    await confirm(s, page);
    await page.getByText(L('billing.toBill.result.issue')).nth(2).waitFor({ timeout: 60000 });
    await sleep(2500);
    await shot(page, 'issued');

    await s.caption(`${S('story.role.fido')}: ${S('monthly.s8.title')}`);
    await s.click(page.getByRole('button', { name: counted('billing.toBill.send') }));
    await confirm(s, page);
    // Sent invoices leave the list: the summary says how it went.
    const summary = new RegExp(L('billing.toBill.summary').split(/\{\{\w+\}\}/).map(esc).join('\\d+'));
    await page.getByText(summary).waitFor({ timeout: 90000 });
    await sleep(2500);
    await shot(page, 'sent');
    // The invoices of the month, issued and sent.
    await s.click(page.getByRole('tab', { name: L('billing.tab.invoices') }));
    await sleep(2500);
    await s.moveTo(page.getByRole('row').filter({ hasText: D[0].client.name }).first());
    await sleep(1500);
    await shot(page, 'invoices');
  }, { hash: '#/billing' });

  await showMail(9, 'invoice', D[0].client.mail);

  // The end: the list is empty, everything of the month billed.
  await as('fido', null, async (s, page) => {
    await s.click(page.getByRole('tab', { name: L('billing.tab.toBill') }));
    await sleep(2500);
    await card(s, S('monthly.video.endTitle'), S('monthly.video.endText'), 3600);
  }, { hash: '#/billing' });

  const file = join(MEDIA, `demo-monthly-${lang}`);
  encode(rec.frames, rec.end, file, OUT, 2);
  console.log(`monthly ${lang}: ${file}.mp4 (${(rec.end - (rec.frames[0]?.t ?? 0)).toFixed(1)}s, ${rec.frames.length} frames)`);
}

// ---------------------------------------------------------------------------------------------
mkdirSync(MEDIA, { recursive: true });
const browser = await chromium.launch({ args: ['--host-resolver-rules=MAP localhost [::1]'] });
try {
  for (const lang of langs) {
    if (!DATA[lang]) throw new Error(`unknown language ${lang}`);
    rmSync(OUT, { recursive: true, force: true });
    mkdirSync(OUT, { recursive: true });
    if (!noReset) await resetLocal();
    await run(browser, lang);
    exportStills(OUT, MEDIA, 'story-monthly', lang);
  }
} finally {
  await browser.close();
}

// Plays the website's Praxisbeispiel "Pauschale mit Akonto" through the app on the local stack, in each of the site's
// four languages, and records it: one video per language (media/demo-fixed-<lang>.mp4 and its poster .jpg) and the
// page's pictures (media/story-fixed-<shot>-<lang>.jpg); the page: src/pages.mjs SHOWCASE_STORIES.fixed, texts fixed.* in the
// site's dictionaries, which are also the video's captions.
// A customer project at a fixed price: the owner records the customer and creates the project with its lead, hourly
// rate and Pauschale, Finance sends half of it as an Akonto invoice, an employee records his hours and an expense, his
// manager (the project's lead) approves the expense for re-billing, at month end Finance finds the project under
// "Zu verrechnen" and bills the Pauschale less the Akonto plus the expense, and the owner sees the effective rate.
//
//   npm run local:up                                   # the local stack (Docker): web :3002, API :8002, Mailpit :8026
//   npm run site:fixed [-- de fr] [--no-reset]
//
// Before each language it resets local's database (local:resetdb: migrate + seed); it uses no AI. The texts it
// clicks come from the app's dictionaries, so the same script runs in every language. Sign-ins and repeated entries
// are cut from the video; the stills are taken without cursor and caption.
import { mkdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { encode } from './demo.mjs';
import { ORG, LANGS, sleep, esc, appTexts, siteTexts, api, session, storyMonth, resetLocal, stage, exportStills } from './story-lib.mjs';

const ROOT = dirname(fileURLToPath(import.meta.url));
const MEDIA = join(ROOT, '..', 'media');
const OUT = join(ROOT, 'out', 'fixed');

const args = process.argv.slice(2);
const noReset = args.includes('--no-reset') ? (args.splice(args.indexOf('--no-reset'), 1), true) : false;
const langs = args.length ? args : LANGS;

const TEXTS = await appTexts();
const SITE = await siteTexts();

// ---------------------------------------------------------------------------------------------
// What the story says in each language: the customer, the project, its price, the work and the expense.
/** Ten working days of eight hours: 80 hours. */
const DAYS = ['02', '03', '04', '05', '06', '09', '10', '11', '12', '13'];
const DATA = {
  de: {
    client: { name: 'Muster Immobilien AG', street: 'Seestrasse', no: '21', zip: '8002', city: 'Zürich', mail: 'rechnungen@muster-immobilien.example', phone: '044 000 00 02', contact: 'Frau Anna Beispiel', role: 'Leiterin Marketing' },
    project: 'Website-Relaunch Muster Immobilien', reference: 'Offerte 2026-118',
    priceText: 'Website-Relaunch gemäss Offerte 2026-118',
    work: ['Konzept und Sitemap', 'Konzept und Sitemap', 'Design Startseite', 'Design Unterseiten', 'Design Unterseiten', 'Umsetzung', 'Umsetzung', 'Umsetzung', 'Inhalte und Tests', 'Go-live'],
    expense: { day: '10', amount: '38.80', text: 'Bahnbillett Zürich–Winterthur retour (Fotoshooting Liegenschaften)', receipt: ['Bahnreise', [['Zürich HB – Winterthur', ''], ['retour, 2. Klasse', '38.80']], 'Beispielquittung', 'MWST inkl. · Vielen Dank'] },
  },
  fr: {
    client: { name: 'Exemple Immobilier SA', street: 'Avenue de la Gare', no: '21', zip: '1003', city: 'Lausanne', mail: 'factures@exemple-immobilier.example', phone: '021 000 00 02', contact: 'Madame Anne Exemple', role: 'Responsable marketing' },
    project: 'Refonte du site Exemple Immobilier', reference: 'Offre 2026-118',
    priceText: 'Refonte du site selon offre 2026-118',
    work: ['Concept et arborescence', 'Concept et arborescence', 'Design page d’accueil', 'Design pages', 'Design pages', 'Développement', 'Développement', 'Développement', 'Contenus et tests', 'Mise en ligne'],
    expense: { day: '10', amount: '29.20', text: 'Billet de train Lausanne–Vevey aller-retour (photos des immeubles)', receipt: ['Voyage en train', [['Lausanne – Vevey', ''], ['aller-retour, 2e classe', '29.20']], 'Quittance d’exemple', 'TVA incl. · Merci'] },
  },
  it: {
    client: { name: 'Esempio Immobili SA', street: 'Via Nassa', no: '21', zip: '6900', city: 'Lugano', mail: 'fatture@esempio-immobili.example', phone: '091 000 00 02', contact: 'Signora Anna Esempio', role: 'Responsabile marketing' },
    project: 'Rifacimento sito Esempio Immobili', reference: 'Offerta 2026-118',
    priceText: 'Rifacimento del sito secondo offerta 2026-118',
    work: ['Concetto e struttura', 'Concetto e struttura', 'Design pagina iniziale', 'Design pagine', 'Design pagine', 'Sviluppo', 'Sviluppo', 'Sviluppo', 'Contenuti e test', 'Messa online'],
    expense: { day: '10', amount: '24.40', text: 'Biglietto del treno Lugano–Locarno andata e ritorno (foto degli immobili)', receipt: ['Viaggio in treno', [['Lugano – Locarno', ''], ['andata e ritorno, 2a classe', '24.40']], 'Ricevuta d’esempio', 'IVA incl. · Grazie'] },
  },
  en: {
    client: { name: 'Sample Properties Ltd', street: 'Lake Road', no: '21', zip: '8002', city: 'Zurich', mail: 'invoices@sample-properties.example', phone: '044 000 00 03', contact: 'Ms Anna Example', role: 'Head of Marketing' },
    project: 'Website relaunch Sample Properties', reference: 'Quote 2026-118',
    priceText: 'Website relaunch as quoted (2026-118)',
    work: ['Concept and sitemap', 'Concept and sitemap', 'Home page design', 'Page designs', 'Page designs', 'Build', 'Build', 'Build', 'Content and testing', 'Go-live'],
    expense: { day: '10', amount: '38.80', text: 'Train ticket Zurich–Winterthur return (property photo shoot)', receipt: ['Train journey', [['Zürich HB – Winterthur', ''], ['return, 2nd class', '38.80']], 'Sample receipt', 'VAT incl. · Thank you'] },
  },
};
/** The Pauschale (CHF, net), the Akonto's share of it (%) and the project's hourly rate (for the effort). */
const PRICE = '12000';
const AKONTO = '50';
const RATE = '160';

// ---------------------------------------------------------------------------------------------
/** Receipt pictures to attach to the expense. */
async function makeReceipt(browser, lang) {
  const page = await browser.newPage({ viewport: { width: 420, height: 520 } });
  const e = DATA[lang].expense;
  const [title, lines, kind, footer] = e.receipt;
  const date = `${e.day}.${storyMonth().slice(5)}.${storyMonth().slice(0, 4)}`;
  await page.setContent(`<html><body style="font-family:Courier New,monospace;padding:24px;background:#fff">
<div style="border:1px dashed #999;padding:18px"><div style="font-weight:bold;font-size:18px">${title}</div><div>${kind}</div><hr>
<div>${date}</div>${lines.map(([a, b]) => `<div style="display:flex;justify-content:space-between"><span>${a}</span><span>${b}</span></div>`).join('')}
<hr><div style="display:flex;justify-content:space-between;font-weight:bold"><span>TOTAL CHF</span><span>${e.amount}</span></div>
<div style="margin-top:14px;font-size:12px">${footer}</div></div></body></html>`);
  const file = join(OUT, `receipt-${lang}.png`);
  await page.screenshot({ path: file });
  await page.close();
  return file;
}

// ---------------------------------------------------------------------------------------------
async function run(browser, lang) {
  const T = TEXTS[lang];
  /** An app text. */
  const L = (key) => { const v = T[key]; if (v === undefined) throw new Error(`no text ${key} (${lang})`); return v; };
  const exact = (key) => new RegExp(`^${esc(L(key))}[\\s\\u2009\\u00a0]*\\*?$`);
  /** A website text (the captions and title cards). */
  const S = (key) => { const v = SITE[lang][key]; if (v === undefined) throw new Error(`no site text ${key} (${lang})`); return v; };
  const D = DATA[lang];
  const month = storyMonth();
  const day = (d) => `${d}.${month.slice(5)}.${month.slice(0, 4)}`;
  const receipt = await makeReceipt(browser, lang);
  const { rec, as, shot, quietly, card, typeDate, showMail: mail } = stage({ browser, lang, out: OUT, S, key: 'fixed' });
  const showMail = (step, prefix) => mail(step, prefix, D.client.mail);

  // --- Chapter 1: the order, the Pauschale and the Akonto ------------------------------------------------------------
  await as('super', null, async (s, page) => {
    await card(s, S('fixed.video.title'), S('fixed.video.subtitle'), 3600);
    await card(s, S('fixed.chapter.1'), '', 2200);
    await s.caption(`${S('story.role.owner')}: ${S('fixed.s1.title')}`, 1500);
    await s.click(page.getByRole('button', { name: L('customers.add') }));
    const d = page.getByRole('dialog');
    await s.type(d.getByLabel(exact('customers.name')).first(), D.client.name);
    await quietly(async () => {
      await d.getByLabel(exact('customers.street')).fill(D.client.street);
      await d.getByLabel(exact('customers.houseNumber')).fill(D.client.no);
      await d.getByLabel(exact('customers.zip')).fill(D.client.zip);
      await d.getByLabel(exact('customers.city')).fill(D.client.city);
      await d.getByLabel(exact('customers.email')).fill(D.client.mail);
      await d.getByLabel(exact('customers.phone')).fill(D.client.phone);
      await d.getByLabel(L('customers.language'), { exact: true }).click();
      await page.getByRole('option', { name: L(`customers.language.${lang}`), exact: true }).click();
      await d.getByRole('button', { name: L('customers.addContact') }).click();
      await d.getByLabel(exact('customers.contactName')).last().fill(D.client.contact);
      await d.getByLabel(exact('customers.contactRole')).last().fill(D.client.role);
    });
    await sleep(1500);
    await shot(page, 'client');
    await s.click(d.getByRole('button', { name: L('common.save'), exact: true }));
    await d.waitFor({ state: 'detached' });
    await sleep(1200);
  }, { hash: '#/customers' });

  await as('super', 2, async (s, page) => {
    await s.click(page.getByRole('button', { name: L('management.createProject') }).first());
    const d = page.getByRole('dialog');
    await s.type(d.getByLabel(exact('management.projectName')), D.project);
    await s.choose(d.getByLabel(L('approvals.col.type'), { exact: true }), L('management.projectType.customer'));
    await s.choose(d.getByLabel(L('management.projectOwner'), { exact: true }), /^Marco A(rcangeli)?\b/);
    // (The type select reads "Art Kunde" now: the customer's select by its own name.)
    await s.choose(d.getByRole('combobox', { name: L('customers.customer'), exact: true }), D.client.name);
    await sleep(800);
    await s.type(d.getByLabel(L('customers.reference'), { exact: true }), D.reference);
    // The billing part of the dialog: the hourly rate (for the effort) and the Pauschale.
    await s.type(d.getByLabel(L('billing.projects.rate'), { exact: true }), RATE);
    await s.choose(d.getByLabel(L('billing.pricing.label'), { exact: true }), L('billing.pricing.kind.fixed'));
    await s.type(d.getByRole('textbox', { name: exact('billing.pricing.amountFixed') }), PRICE);
    await s.type(d.getByLabel(L('billing.pricing.text'), { exact: true }), D.priceText);
    await sleep(800);
    await shot(page, 'project');
    await s.click(d.getByRole('button', { name: L('common.save'), exact: true }));
    await d.waitFor({ state: 'detached' });
    await sleep(2000);
  }, { hash: '#/projects' });

  await as('fido', 3, async (s, page) => {
    await s.click(page.getByRole('button', { name: L('billing.invoices.new') }));
    const d = page.getByRole('dialog');
    await s.click(d.getByRole('button', { name: L('billing.deposit.kindDeposit') }));
    await s.choose(d.getByLabel(L('billing.invoices.customer'), { exact: true }), D.client.name);
    await sleep(800);
    await s.choose(d.getByLabel(L('billing.invoices.scope'), { exact: true }), D.project);
    await sleep(1500);
    // Half of the Pauschale.
    await s.click(d.getByRole('button', { name: L('billing.deposit.byPercent') }));
    await s.type(d.getByLabel(exact('billing.deposit.percent')), AKONTO);
    await sleep(1500);
    await shot(page, 'deposit');
    await s.click(d.getByRole('button', { name: L('billing.invoices.createDraft') }));
    await sleep(3000);
    await s.click(d.getByRole('button', { name: L('billing.screen.next') }));
    await sleep(2000);
    await s.click(d.getByRole('button', { name: L('billing.invoice.issue') }));
    await sleep(800);
    await s.click(page.getByRole('dialog').last().getByRole('button').last());
    await sleep(3500);
    await shot(page, 'deposit-send');
    await s.click(d.getByRole('button', { name: L('billing.send.sendMail') }));
    await sleep(4000);
  }, { hash: '#/billing' });

  await showMail(4, 'deposit');

  // --- Chapter 2: the work and the final invoice ---------------------------------------------------------------------
  await as('ueli', null, async (s, page) => {
    await card(s, S('fixed.chapter.2'), '', 2200);
    await s.caption(`${S('story.role.ueli')}: ${S('fixed.s5.title')}`, 1500);
    for (const [n, dd] of DAYS.entries()) {
      const entry = async () => {
        await s.click(page.getByRole('button', { name: L('workTime.addEntry') }).first());
        const d = page.getByRole('dialog').filter({ has: page.getByLabel(exact('time.description')) });
        await d.waitFor();
        await typeDate(s, d.getByLabel(exact('time.date')), day(dd));
        // The field comes with a default duration: replaced, not added to.
        const duration = d.getByLabel(new RegExp(`^${esc(L('workTime.duration'))}`));
        await duration.fill('');
        await s.type(duration, '8h');
        await s.choose(d.getByLabel(L('time.project'), { exact: true }), D.project);
        await s.type(d.getByLabel(exact('time.description')), D.work[n]);
        if (n === 0) await shot(page, 'time');
        await s.click(d.getByRole('button', { name: L('time.save'), exact: true }));
        await sleep(1500);
        const anyway = page.getByRole('button', { name: new RegExp(`^(${esc(L('time.bookAnyway'))}|${esc(L('time.addAnyway'))})$`) });
        if (await anyway.count()) { await anyway.first().click(); await sleep(1200); }
      };
      // The first entry in the video, the others cut.
      if (n === 0) await entry(); else await quietly(entry);
    }
    await sleep(1500);
  }, { hash: '#/time' });

  await as('ueli', 6, async (s, page) => {
    await typeDate(s, page.getByLabel(new RegExp(`^${esc(L('common.date'))}`)).first(), day(D.expense.day));
    await s.choose(page.getByLabel(new RegExp(`^${esc(L('expenses.category'))}`)).first(), /Reise|Voyage|Viagg|Travel/i);
    await s.choose(page.getByLabel(L('time.project'), { exact: true }), D.project);
    await sleep(800);
    await s.type(page.getByLabel(L('expenses.originalValue')), D.expense.amount);
    await s.type(page.getByLabel(exact('expenses.description')), D.expense.text);
    await page.locator('input[type=file]').first().setInputFiles(receipt);
    await sleep(1500);
    await shot(page, 'expense');
    await s.click(page.getByRole('button', { name: L('common.add'), exact: true }));
    await sleep(2000);
    await quietly(() => go(page, '#/expense-reports'));
    // No report open yet: a new one.
    const fresh = page.getByRole('button', { name: L('expenseReports.newReport') });
    if (await fresh.count()) { await s.click(fresh); await sleep(1500); }
    await s.click(page.getByRole('button', { name: L('expenseReports.add') }).first());
    await sleep(1200);
    await s.click(page.getByRole('button', { name: L('expenseReports.submit') }));
    await sleep(1000);
    if (await page.getByRole('dialog').count()) { await s.click(page.getByRole('dialog').getByRole('button').last()); await sleep(1500); }
  }, { hash: '#/expenses' });

  await as('marco', 7, async (s, page) => {
    await sleep(1000);
    await s.click(page.locator('main').getByText(/Ueli/).first());
    await sleep(2000);
    await s.click(page.getByRole('button', { name: L('approvals.inspect') }));
    const d = page.getByRole('dialog');
    await d.waitFor();
    const row = d.getByRole('row').filter({ hasText: new RegExp(esc(D.expense.amount).replace('\\.', '[.,]')) }).filter({ has: page.getByRole('checkbox') });
    await row.first().waitFor({ timeout: 15000 });
    const box = row.first().getByRole('checkbox');
    if (!(await box.isChecked())) await s.click(box);
    await sleep(1500);
    await shot(page, 'approve');
    await s.click(d.getByRole('button', { name: L('approvals.approve') }));
    await sleep(2500);
  }, { hash: '#/flows' });

  await as('fido', 8, async (s, page) => {
    await s.click(page.getByRole('tab', { name: L('billing.tab.toBill') }));
    await sleep(2500);
    await s.moveTo(page.locator('main').getByText(D.project).first());
    await sleep(1500);
    await shot(page, 'to-bill');
    // The final invoice: the Pauschale, the Akonto deducted, the expense on top.
    await s.click(page.getByRole('tab', { name: L('billing.tab.invoices') }));
    await sleep(1500);
    await s.caption(`${S('story.role.fido')}: ${S('fixed.s9.title')}`);
    await s.click(page.getByRole('button', { name: L('billing.invoices.new') }));
    const d = page.getByRole('dialog');
    await s.choose(d.getByLabel(L('billing.invoices.customer'), { exact: true }), D.client.name);
    await sleep(800);
    await s.choose(d.getByLabel(L('billing.invoices.scope'), { exact: true }), D.project);
    await sleep(3500);
    await shot(page, 'final-what');
    await s.click(d.getByRole('button', { name: L('billing.invoices.createDraft') }));
    await sleep(3000);
    await s.click(d.getByRole('button', { name: L('billing.screen.next') }));
    await sleep(2500);
    await shot(page, 'final-check');
    await s.caption(`${S('story.role.fido')}: ${S('fixed.s10.title')}`);
    await s.click(d.getByRole('button', { name: L('billing.invoice.issue') }));
    await sleep(800);
    await s.click(page.getByRole('dialog').last().getByRole('button').last());
    await sleep(3500);
    await shot(page, 'final-send');
    await s.click(d.getByRole('button', { name: L('billing.send.sendMail') }));
    await sleep(4000);
  }, { hash: '#/billing' });

  await showMail(11, 'final');

  await as('super', 12, async (s, page) => {
    await sleep(2500);
    // The invoices, then the Pauschale against the effort and the effective hourly rate.
    await s.moveTo(page.getByText(L('billing.customerCard.title'), { exact: true }).first());
    await sleep(2000);
    await s.moveTo(page.getByText(new RegExp(esc(L('billing.pricing.kind.fixed')) + '.*/h')).first(), 0.7);
    await sleep(2500);
    await shot(page, 'client-overview', { fullPage: true });
    await card(s, S('fixed.video.endTitle'), S('fixed.video.endText'), 3600);
  }, { hash: await (async () => {
    const owner = await session('super');
    const customers = await api(owner.token, 'GET', `/organizations/${ORG}/customers`);
    const c = (customers.customers ?? customers.items ?? customers).find?.((x) => x.name === D.client.name);
    if (!c) throw new Error('customer not found');
    return `#/customers?id=${c.id}`;
  })() });

  const file = join(MEDIA, `demo-fixed-${lang}`);
  encode(rec.frames, rec.end, file, OUT, 2);
  console.log(`fixed ${lang}: ${file}.mp4 (${(rec.end - (rec.frames[0]?.t ?? 0)).toFixed(1)}s, ${rec.frames.length} frames)`);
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
    exportStills(OUT, MEDIA, 'story-fixed', lang);
  }
} finally {
  await browser.close();
}

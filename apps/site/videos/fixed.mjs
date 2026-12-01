// Plays the website's Praxisbeispiel "Pauschale mit Akonto" through the app on the local stack, in each of the site's
// four languages, and records it: one video per language (media/demo-fixed-<lang>.mp4 and its poster .jpg) and the
// page's pictures (media/story-fixed-<shot>-<lang>.jpg); the page: src/pages.mjs FIXED_STEPS, texts fixed.* in the
// site's dictionaries, which are also the video's captions.
// An assessment billed at a fixed price: the owner records the client, the assessor opens the case, Finance agrees the
// Pauschale and sends half of it as an Akonto invoice, the assessor records her hours and an expense, her manager
// approves the expense for re-billing, the case card shows the effort against the Pauschale, completing the case opens
// the flow "Kundenrechnung", the final invoice brings the Pauschale less the Akonto plus the expense, Finance sends it.
//
//   npm run local:up                                   # the local stack (Docker): web :3002, API :8002, Mailpit :8026
//   npm run site:fixed [-- de fr] [--no-reset]
//
// Before each language it resets local's database (local:resetdb: migrate + seed); it uses no AI. The texts it
// clicks come from the app's dictionaries, so the same script runs in every language. Sign-ins and repeated entries
// are cut from the video; the stills are taken without cursor and caption.
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { overlay, Scene, encode, W, H } from './demo.mjs';
import { ORG, LANGS, sleep, esc, appTexts, siteTexts, api, session, storyMonth, resetLocal, open, go, latestMail, mailPart, mailHtml, pdfPages } from './story-lib.mjs';

const ROOT = dirname(fileURLToPath(import.meta.url));
const MEDIA = join(ROOT, '..', 'media');
const OUT = join(ROOT, 'out', 'fixed');

const args = process.argv.slice(2);
const noReset = args.includes('--no-reset') ? (args.splice(args.indexOf('--no-reset'), 1), true) : false;
const langs = args.length ? args : LANGS;

const TEXTS = await appTexts();
const SITE = await siteTexts();

// ---------------------------------------------------------------------------------------------
// What the story says in each language: the client, the case, the price, the work and the expense.
const DATA = {
  de: {
    client: { name: 'KESB Mustertal', street: 'Bahnhofstrasse', no: '5', zip: '8998', city: 'Mustertal', mail: 'rechnungen@kesb-mustertal.example', phone: '044 000 00 01', contact: 'Herr Thomas Beispiel', role: 'Präsident' },
    caseRef: 'KESB-MT-2026-044', caseTitle: 'Abklärung Besuchsrecht', subject: 'Noah Brunner',
    priceText: 'Gutachten Besuchsrecht gemäss Offerte',
    time: [['03', '6h', 'Aktenstudium'], ['10', '4h', 'Gespräche mit den Eltern'], ['17', '4h', 'Hausbesuche'], ['24', '16h', 'Gutachten verfassen']],
    expense: { day: '17', amount: '52.40', text: 'Bahnbillett Zürich–Mustertal retour (Hausbesuche)', receipt: ['Bahnreise', [['Zürich HB – Mustertal', ''], ['retour, 2. Klasse', '52.40']], 'Beispielquittung', 'MWST inkl. · Vielen Dank'] },
  },
  fr: {
    client: { name: 'APEA Val-Modèle', street: 'Rue de la Gare', no: '5', zip: '1999', city: 'Val-Modèle', mail: 'factures@apea-valmodele.example', phone: '021 000 00 01', contact: 'Monsieur Thomas Exemple', role: 'Président' },
    caseRef: 'APEA-VM-2026-044', caseTitle: 'Évaluation du droit de visite', subject: 'Noah Rochat',
    priceText: 'Expertise droit de visite selon offre',
    time: [['03', '6h', 'Étude du dossier'], ['10', '4h', 'Entretiens avec les parents'], ['17', '4h', 'Visites à domicile'], ['24', '16h', 'Rédaction de l’expertise']],
    expense: { day: '17', amount: '44.60', text: 'Billet de train Lausanne–Val-Modèle aller-retour (visites à domicile)', receipt: ['Voyage en train', [['Lausanne – Val-Modèle', ''], ['aller-retour, 2e classe', '44.60']], 'Quittance d’exemple', 'TVA incl. · Merci'] },
  },
  it: {
    client: { name: 'ARP Valle Esempio', street: 'Via Stazione', no: '5', zip: '6999', city: 'Valle Esempio', mail: 'fatture@arp-valleesempio.example', phone: '091 000 00 01', contact: 'Signor Tommaso Esempio', role: 'Presidente' },
    caseRef: 'ARP-VE-2026-044', caseTitle: 'Valutazione del diritto di visita', subject: 'Noah Pedrazzini',
    priceText: 'Perizia diritto di visita secondo offerta',
    time: [['03', '6h', 'Studio degli atti'], ['10', '4h', 'Colloqui con i genitori'], ['17', '4h', 'Visite a domicilio'], ['24', '16h', 'Stesura della perizia']],
    expense: { day: '17', amount: '31.20', text: 'Biglietto del treno Bellinzona–Valle Esempio andata e ritorno (visite a domicilio)', receipt: ['Viaggio in treno', [['Bellinzona – Valle Esempio', ''], ['andata e ritorno, 2a classe', '31.20']], 'Ricevuta d’esempio', 'IVA incl. · Grazie'] },
  },
  en: {
    client: { name: 'KESB Sample Valley', street: 'Station Road', no: '5', zip: '3999', city: 'Sample Valley', mail: 'invoices@kesb-samplevalley.example', phone: '031 000 00 01', contact: 'Mr Thomas Example', role: 'President' },
    caseRef: 'KESB-SV-2026-044', caseTitle: 'Assessment of visiting rights', subject: 'Noah Brunner',
    priceText: 'Assessment of visiting rights as quoted',
    time: [['03', '6h', 'Reading the file'], ['10', '4h', 'Interviews with the parents'], ['17', '4h', 'Home visits'], ['24', '16h', 'Writing the assessment']],
    expense: { day: '17', amount: '52.40', text: 'Train ticket Zurich–Sample Valley return (home visits)', receipt: ['Train journey', [['Zürich HB – Sample Valley', ''], ['return, 2nd class', '52.40']], 'Sample receipt', 'VAT incl. · Thank you'] },
  },
};
/** The Pauschale (CHF, net), the Akonto's share of it (%) and the project's hourly rate (for the effort). */
const PRICE = '4800';
const AKONTO = '50';
const RATE = '180';

// ---------------------------------------------------------------------------------------------
/**
 * One video from several pages (one per person): each page's screencast frames on one timeline, without the time
 * the recording was paused (sign-ins, repeated entries, stills).
 */
class Recorder {
  constructor() {
    this.frames = [];
    this.shift = 0;
    this.pausedAt = Date.now() / 1000; // real time: the recording's own timeline
  }
  async attach(page) {
    const cdp = await page.context().newCDPSession(page);
    cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
      cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
      if (this.pausedAt == null) this.frames.push({ data, t: metadata.timestamp - this.shift });
    });
    await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: W, maxHeight: H, everyNthFrame: 1 });
    return cdp;
  }
  pause() {
    if (this.pausedAt == null) this.pausedAt = Date.now() / 1000; // real time: the recording's own timeline
  }
  resume() {
    if (this.pausedAt != null) this.shift += Date.now() / 1000 - this.pausedAt; // real time: the recording's own timeline
    this.pausedAt = null;
  }
  get end() {
    return this.frames.length ? this.frames[this.frames.length - 1].t + 1.5 : 0;
  }
}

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
  /** An app text; a billing text that names the customer in the variant for "Auftraggeber". */
  const L = (key) => { const v = T[`${key}.client`] ?? T[key]; if (v === undefined) throw new Error(`no text ${key} (${lang})`); return v; };
  const exact = (key) => new RegExp(`^${esc(L(key))}[\\s\\u2009\\u00a0]*\\*?$`);
  /** A website text (the captions and title cards). */
  const S = (key) => { const v = SITE[lang][key]; if (v === undefined) throw new Error(`no site text ${key} (${lang})`); return v; };
  const D = DATA[lang];
  const month = storyMonth();
  const day = (d) => `${d}.${month.slice(5)}.${month.slice(0, 4)}`;
  const rec = new Recorder();
  const receipt = await makeReceipt(browser, lang);

  /** Runs `fn` as `user` on a recorded page: the sign-in is cut, the first caption names the person and the step. */
  const as = async (user, step, fn, { hash, prepare } = {}) => {
    const { context, page, token } = await open(browser, user, lang, { scale: 2, init: overlay });
    try {
      if (hash) await go(page, hash);
      if (prepare) await prepare(page);
      await rec.attach(page);
      const scene = new Scene(page);
      await sleep(300);
      rec.resume();
      if (step) await scene.caption(`${S(`story.role.${user === 'super' ? 'owner' : user}`)}: ${S(`fixed.s${step}.title`)}`, 1800);
      return await fn(scene, page, token);
    } catch (e) {
      await page.screenshot({ path: join(OUT, `error-${user}-${step}-${lang}.png`) }).catch(() => {});
      throw e;
    } finally {
      rec.pause();
      await context.close();
    }
  };
  /** A still of the page as the person sees it (no cursor, no caption), cut from the video. */
  const shot = async (page, name, opts = {}) => {
    rec.pause();
    await page.evaluate(() => { const d = document.getElementById('__demo'); if (d) d.style.visibility = 'hidden'; });
    await page.mouse.move(5, 5);
    await sleep(opts.wait ?? 500);
    await (opts.locator ?? page).screenshot({ path: join(OUT, `${name}-${lang}.png`), ...(opts.fullPage ? { fullPage: true } : {}) });
    await page.evaluate(() => { const d = document.getElementById('__demo'); if (d) d.style.visibility = ''; });
    console.log(`  shot ${name}`);
    rec.resume();
  };
  /** Not in the video: runs `fn` with the recording paused. */
  const quietly = async (fn) => { rec.pause(); try { return await fn(); } finally { rec.resume(); } };
  /** A title card over the current page (the intro, the chapters, the end). */
  const card = async (scene, h, p, hold = 2800) => { await scene.caption(''); await scene.title(h, p, hold); };
  /** Puts a date into a date field. (Typed keys get lost in MUI's date field while Chrome's screencast runs: filled.) */
  const typeDate = async (scene, field, date) => {
    await scene.click(field, 300, 0.1);
    await field.fill(date);
    await sleep(500);
    if ((await field.inputValue()) !== date) throw new Error(`date field shows ${await field.inputValue()}, not ${date}`);
  };
  const unlockCases = async (page) => {
    const unlock = page.getByRole('button', { name: L('cases.keys.unlock'), exact: true });
    if (await unlock.count()) {
      await unlock.first().click();
      const d = page.getByRole('dialog');
      await d.locator('input[type=password]').first().fill('marta-cases-demo');
      await d.getByRole('button').last().click();
      await d.waitFor({ state: 'detached' });
      await sleep(1500);
    }
  };
  /** A mail and a PDF page on a recorded page of their own, as the client sees them. */
  const showMail = async (step, prefix) => {
    const full = await latestMail(D.client.mail);
    const pdfs = (full.Attachments ?? []).filter((x) => /pdf/i.test(x.ContentType));
    if (!pdfs.length) throw new Error('the mail has no PDF');
    const file = join(OUT, `${prefix}-${lang}.pdf`);
    writeFileSync(file, await mailPart(full, pdfs[0]));
    const tmp = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 2 });
    await tmp.setContent(mailHtml(full, lang));
    await tmp.locator('#mail').screenshot({ path: join(OUT, `${prefix}-mail-${lang}.png`) });
    const pages = await pdfPages(tmp, file, `${prefix}-pdf`, lang, OUT);
    await tmp.close();
    // In the video: the mail, then the invoice's first page scrolled from top to bottom (and the second, if any).
    const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
    await context.addInitScript(overlay);
    const page = await context.newPage();
    try {
      const img = (n) => `data:image/png;base64,${readFileSync(join(OUT, `${prefix}-pdf-p${n}-${lang}.png`)).toString('base64')}`;
      const imgs = Array.from({ length: Math.min(pages, 2) }, (_, i) => `<img src="${img(i + 1)}" style="display:block;width:820px;margin:24px auto;box-shadow:0 8px 30px rgba(0,0,0,.25)">`).join('');
      const caption = `${S('story.role.client')}: ${S(`fixed.s${step}.title`)}`;
      // The mail, centred.
      await page.setContent(mailHtml(full, lang).replace('max-width:820px', 'max-width:820px;margin:80px auto 0'));
      await page.evaluate(overlay);
      await rec.attach(page);
      await sleep(300);
      rec.resume();
      await page.evaluate((c) => window.__demo.caption(c), caption);
      await sleep(4000);
      // The invoice, scrolled from top to bottom.
      rec.pause();
      await page.setContent(`<html><body style="margin:0;background:#525659">${imgs}</body></html>`);
      await page.evaluate(overlay);
      await page.evaluate((c) => window.__demo.caption(c), caption);
      await sleep(600);
      rec.resume();
      await sleep(2000);
      const height = await page.evaluate(() => document.body.scrollHeight - innerHeight);
      for (let y = 0; y < height; y += 6) { await page.evaluate((v) => window.scrollTo(0, v), y); await sleep(16); }
      await sleep(2000);
    } finally {
      rec.pause();
      await context.close();
    }
  };

  // An assessor's office calls its customers "Auftraggeber" (Billing -> Settings; the demo data says "Kunden").
  {
    const owner = await session('super');
    const r = await api(owner.token, 'PUT', `/organizations/${ORG}/customers-term`, { term: 'client' });
    if (!r.ok) throw new Error(`customers-term: ${r.error}`);
  }

  // --- Set up, not in the video: the flow "Kundenrechnung" opens when a case is completed ---------------------------
  {
    const { context, page } = await open(browser, 'super', lang);
    await go(page, '#/admin/workflows');
    await page.getByRole('tab', { name: L('flowTriggers.tab') }).click();
    await page.getByRole('button', { name: L('flowTriggers.templates') }).click();
    await page.getByRole('menuitem', { name: { de: 'Kundenrechnung', fr: 'Facture client', it: 'Fattura cliente', en: 'Customer invoice' }[lang] }).click();
    await page.getByRole('dialog').getByRole('button', { name: L('flowTriggers.create') }).click();
    await page.getByRole('dialog').waitFor({ state: 'detached' });
    await context.close();
  }

  // --- Chapter 1: the order and the Akonto ---------------------------------------------------------------------------
  await as('super', null, async (s, page) => {
    await card(s, S('fixed.video.title'), S('fixed.video.subtitle'), 3600);
    await card(s, S('fixed.chapter.1'), '', 2200);
    await s.caption(`${S('story.role.owner')}: ${S('fixed.s1.title')}`, 1500);
    await s.click(page.getByRole('button', { name: L('customers.add.client') }));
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

  await as('marta', 2, async (s, page) => {
    await s.click(page.getByRole('button', { name: L('cases.newCase') }).first());
    const d = page.getByRole('dialog');
    await s.type(d.getByLabel(exact('cases.reference_number')), D.caseRef);
    await s.type(d.getByLabel(exact('cases.caseTitle')), D.caseTitle);
    await s.type(d.getByLabel(exact('cases.subject_name')), D.subject);
    await s.click(d.getByLabel(L('cases.time.onCreate')));
    await sleep(1000);
    await s.choose(d.getByLabel(exact('customers.customer.client')), D.client.name);
    await sleep(800);
    await shot(page, 'case');
    await s.click(d.getByRole('button', { name: L('common.create') }));
    await d.waitFor({ state: 'detached' });
    await sleep(2500);
  }, { hash: '#/cases', prepare: unlockCases });

  // Not in the video: the project's hourly rate, against which the effort is counted.
  {
    const { context, page } = await open(browser, 'fido', lang);
    await go(page, '#/billing');
    await page.getByRole('tab', { name: L('billing.tab.projects') }).click();
    await sleep(1500);
    await page.locator('tr', { hasText: D.client.name }).first().locator('button').first().click();
    const d = page.getByRole('dialog');
    await d.getByLabel(L('billing.projects.rate'), { exact: true }).fill(RATE);
    await d.getByRole('button', { name: L('common.save'), exact: true }).click();
    await d.waitFor({ state: 'detached' });
    await context.close();
  }

  await as('fido', 3, async (s, page) => {
    await s.click(page.getByRole('button', { name: L('billing.invoices.new') }));
    const d = page.getByRole('dialog');
    await s.click(d.getByRole('button', { name: L('billing.deposit.kindDeposit') }));
    await s.choose(d.getByLabel(L('billing.invoices.customer'), { exact: true }), D.client.name);
    await sleep(800);
    await s.choose(d.getByLabel(L('billing.invoices.scope'), { exact: true }), D.caseRef);
    await sleep(1500);
    // The Pauschale, agreed for this case.
    await s.click(d.getByRole('button', { name: L('billing.basis.change') }));
    const p = page.getByRole('dialog').filter({ has: page.getByRole('heading', { name: L('billing.pricing.dialogTitle'), exact: true }) });
    await s.choose(p.getByLabel(L('billing.pricing.label'), { exact: true }), L('billing.pricing.kind.fixed'));
    await s.type(p.getByRole('textbox', { name: exact('billing.pricing.amountFixed') }), PRICE);
    await s.type(p.getByLabel(L('billing.pricing.text'), { exact: true }), D.priceText);
    await sleep(600);
    await shot(page, 'pricing');
    await s.click(p.getByRole('button', { name: L('common.save'), exact: true }));
    await p.waitFor({ state: 'detached' });
    await sleep(1500);
    // Half of it as an Akonto invoice.
    await s.caption(`${S('story.role.fido')}: ${S('fixed.s4.title')}`);
    await s.click(d.getByRole('button', { name: L('billing.deposit.byPercent') }));
    await s.type(d.getByLabel(exact('billing.deposit.percent')), AKONTO);
    await sleep(1200);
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

  await showMail(5, 'deposit');

  // --- Chapter 2: the work and the final invoice ---------------------------------------------------------------------
  const openCase = async (page) => {
    await go(page, '#/cases');
    await unlockCases(page);
    await page.getByText(D.caseRef).first().click();
    await sleep(2500);
  };
  await as('marta', null, async (s, page) => {
    await card(s, S('fixed.chapter.2'), '', 2200);
    await s.caption(`${S('story.role.marta')}: ${S('fixed.s6.title')}`, 1500);
    for (const [n, [dd, dur, text]] of D.time.entries()) {
      const entry = async () => {
        if (n > 0) { await openCase(page); }
        await s.click(page.getByRole('button', { name: L('cases.time.record') }));
        const d = page.getByRole('dialog').filter({ has: page.getByLabel(exact('time.description')) });
        await d.waitFor();
        await typeDate(s, d.getByLabel(exact('time.date')), day(dd));
        // The field comes with a default duration: replaced, not added to.
        const duration = d.getByLabel(new RegExp(`^${esc(L('workTime.duration'))}`));
        await duration.fill('');
        await s.type(duration, dur);
        await s.type(d.getByLabel(exact('time.description')), text);
        if (n === 0) await shot(page, 'time');
        await s.click(d.getByRole('button', { name: L('time.save'), exact: true }));
        await sleep(1500);
        const anyway = page.getByRole('button', { name: new RegExp(`^(${esc(L('time.bookAnyway'))}|${esc(L('time.addAnyway'))})$`) });
        if (await anyway.count()) { await anyway.first().click(); await sleep(1200); }
      };
      // The first entry in the video, the others cut.
      if (n === 0) await entry(); else await quietly(entry);
    }
  }, { prepare: openCase });

  await as('marta', 7, async (s, page) => {
    await typeDate(s, page.getByLabel(new RegExp(`^${esc(L('common.date'))}`)).first(), day(D.expense.day));
    await s.choose(page.getByLabel(new RegExp(`^${esc(L('expenses.category'))}`)).first(), /Reise|Voyage|Viagg|Travel/i);
    await s.choose(page.getByLabel(L('time.project'), { exact: true }), D.client.name);
    await sleep(800);
    await s.choose(page.getByLabel(L('time.subproject'), { exact: true }), D.caseRef);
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

  await as('adam', 8, async (s, page) => {
    await sleep(1000);
    await s.click(page.locator('main').getByText(/Marta/).first());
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

  await as('marta', 9, async (s, page) => {
    // The case's card: the hours and the billing state.
    await s.moveTo(page.getByText(L('billing.state.open'), { exact: true }).first());
    await sleep(2000);
    await shot(page, 'case-done');
    await s.choose(page.getByLabel(L('cases.status'), { exact: true }), L('cases.status.completed'));
    await sleep(4000);
  }, { prepare: openCase });

  await as('marta', 10, async (s, page) => {
    await s.click(page.locator('main').getByText(D.client.name).first());
    await sleep(2500);
    await shot(page, 'flow');
    await s.click(page.getByRole('button', { name: new RegExp(`^(${esc(L('billing.step.draft.create'))}|${esc(L('billing.step.draft.open'))})$`) }));
    const d = page.getByRole('dialog');
    await sleep(4000);
    await shot(page, 'final-what');
    await s.click(d.getByRole('button', { name: new RegExp(`^(${esc(L('billing.drafts.create'))}|${esc(L('billing.invoices.createDraft'))})$`) }));
    await sleep(3500);
    await s.click(d.getByRole('button', { name: L('billing.screen.next') }));
    await sleep(2500);
    await shot(page, 'final-check');
    await s.click(d.getByRole('button', { name: L('billing.invoice.submit') }));
    await sleep(1000);
    await s.click(page.getByRole('dialog').last().getByRole('button').last());
    await sleep(3000);
  }, { hash: '#/flows' });

  await as('fido', 11, async (s, page) => {
    await s.click(page.locator('main').getByText(D.client.name).first());
    await sleep(2500);
    await s.click(page.getByRole('button', { name: L('flow.take') }));
    await sleep(2500);
    await s.click(page.getByRole('button', { name: L('billing.step.invoice.open') }));
    const d = page.getByRole('dialog');
    await sleep(4000);
    await s.click(d.getByRole('button', { name: L('billing.invoice.issue') }));
    await sleep(1000);
    await s.click(page.getByRole('dialog').last().getByRole('button').last());
    await sleep(4000);
    await shot(page, 'final-send');
    await s.click(d.getByRole('button', { name: L('billing.send.sendMail') }));
    await sleep(4000);
  }, { hash: '#/flows' });

  await showMail(12, 'final');

  await as('super', 13, async (s, page, token) => {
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
    if (!c) throw new Error('client not found');
    return `#/customers?id=${c.id}`;
  })() });

  const file = join(MEDIA, `demo-fixed-${lang}`);
  encode(rec.frames, rec.end, file, OUT, 2);
  console.log(`fixed ${lang}: ${file}.mp4 (${(rec.end - (rec.frames[0]?.t ?? 0)).toFixed(1)}s, ${rec.frames.length} frames)`);
}


/** The pictures of a language as the website shows them: media/story-fixed-<shot>-<lang>.jpg, at most 1800 px wide. */
function exportMedia(lang) {
  const files = readdirSync(OUT).filter((f) => f.endsWith(`-${lang}.png`) && !f.startsWith('receipt') && !f.startsWith('debug') && !f.startsWith('error'));
  for (const f of files) {
    const target = join(MEDIA, `story-fixed-${f.replace(/\.png$/, '.jpg')}`);
    const r = spawnSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '75', '-Z', '1800', join(OUT, f), '--out', target], { encoding: 'utf8' });
    if (r.status !== 0) throw new Error(`sips ${f}: ${r.stderr}`);
  }
  console.log(`fixed ${lang}: ${files.length} pictures in ${MEDIA}`);
}

// ---------------------------------------------------------------------------------------------
mkdirSync(MEDIA, { recursive: true });
const browser = await chromium.launch({ args: ['--host-resolver-rules=MAP localhost [::1]'] });
try {
  for (const lang of langs) {
    if (!DATA[lang]) throw new Error(`unknown language ${lang}`);
    rmSync(OUT, { recursive: true, force: true });
    mkdirSync(OUT, { recursive: true });
    if (!noReset) resetLocal();
    await run(browser, lang);
    exportMedia(lang);
  }
} finally {
  await browser.close();
}

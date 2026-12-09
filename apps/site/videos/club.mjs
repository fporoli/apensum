// Plays the website's Praxisbeispiel "Ein Vereinsjahr" through the app on the local stack, in each of the site's four
// languages, and records it: one video per language (media/demo-club-<lang>.mp4 and its poster .jpg) and the page's
// pictures (media/story-club-<shot>-<lang>.jpg); the page: src/pages.mjs SHOWCASE_STORIES.club, texts club.* in the
// site's dictionaries, which are also the video's captions.
// The demo's club Social (plugins/club/seed.sql): a mother signs herself and her son up through the public form, the
// president (admin@social.com) accepts them into the register (a household, a welcome mail), the treasurer
// (uma@social.com) runs the billing run again for those who joined since and mails the new QR bill, imports the bank's
// camt.054 file with its payment (made here from the bill's reference), the bill is paid and booked in the cash book by
// itself, the reminders run for those who did not pay, and the cash book gives the annual accounts as PDF.
//
//   npm run local:up                                   # the local stack (Docker): web :3002, API :8002, Mailpit :8026
//   npm run site:club [-- de fr] [--no-reset]
//
// Before each language it resets local's database (local:resetdb: migrate + seed) and restarts the API (its limit of
// sign-ups per address lives in memory); it uses no AI. The texts it clicks
// come from the app's dictionaries, so the same script runs in every language. Sign-ins are cut from the video; the
// stills are taken without cursor and caption.
import { spawnSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { encode, overlay, Scene } from './demo.mjs';
import { LANGS, WEB, API, REPO, sleep, esc, appTexts, siteTexts, api, session, resetLocal, stage, exportStills, pdfPages } from './story-lib.mjs';

const ROOT = dirname(fileURLToPath(import.meta.url));
const MEDIA = join(ROOT, '..', 'media');
const OUT = join(ROOT, 'out', 'club');

const args = process.argv.slice(2);
const noReset = args.includes('--no-reset') ? (args.splice(args.indexOf('--no-reset'), 1), true) : false;
const langs = args.length ? args : LANGS;

const TEXTS = await appTexts();
const SITE = await siteTexts();

/** Social, the demo's club, its slug, and its board: the president and the treasurer (both HR: they keep the register). */
const CLUB = '5c5c5c5c-5c5c-5c5c-5c5c-5c5c5c5c5c5c';
const SLUG = 'social';
const PRESIDENT = 'admin@social.com';
const TREASURER = 'uma@social.com';
/** The category they join in (the demo's, in German in every language): a family, one fee per household. */
const CATEGORY = 'Familie';

// ---------------------------------------------------------------------------------------------
// Who joins in each language: the mother (her mail is caught by local's Mailpit) and her son; the household's name is the
// app's ("Familie Hofer", in her language).
const DATA = {
  de: { first: 'Lea', last: 'Hofer', birth: '14.05.1988', child: 'Nino', childBirth: '02.09.2016', street: 'Wallisellenstrasse 48', zip: '8050', city: 'Zürich', mail: 'lea.hofer@example.ch', phone: '079 555 21 48',
    message: 'Nino möchte gerne ins Juniorentraining, ich komme ins Training der Aktiven.' },
  fr: { first: 'Léa', last: 'Rochat', birth: '14.05.1988', child: 'Noé', childBirth: '02.09.2016', street: 'Wallisellenstrasse 48', zip: '8050', city: 'Zürich', mail: 'lea.rochat@example.ch', phone: '079 555 21 48',
    message: 'Noé aimerait s’entraîner avec les juniors, et moi avec les actifs.' },
  it: { first: 'Lia', last: 'Bernasconi', birth: '14.05.1988', child: 'Nico', childBirth: '02.09.2016', street: 'Wallisellenstrasse 48', zip: '8050', city: 'Zürich', mail: 'lia.bernasconi@example.ch', phone: '079 555 21 48',
    message: 'Nico vorrebbe allenarsi con gli juniori, io con gli attivi.' },
  en: { first: 'Leah', last: 'Carter', birth: '14.05.1988', child: 'Noah', childBirth: '02.09.2016', street: 'Wallisellenstrasse 48', zip: '8050', city: 'Zürich', mail: 'leah.carter@example.ch', phone: '079 555 21 48',
    message: 'Noah would like to join the juniors’ training, and I the active members’.' },
};

/** A camt.054 notification of the club's bank with one booked QR payment (the format plugins/club reads, core camt.ts). */
function camt054({ iban, day, amount, reference, debtor }) {
  const id = `APENSUM-STORY-${reference.slice(-8)}`;
  return `<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:camt.054.001.04">
  <BkToCstmrDbtCdtNtfctn>
    <GrpHdr><MsgId>${id}</MsgId><CreDtTm>${day}T06:00:00</CreDtTm></GrpHdr>
    <Ntfctn>
      <Id>${id}</Id>
      <Acct><Id><IBAN>${iban}</IBAN></Id></Acct>
      <Ntry>
        <Amt Ccy="CHF">${amount.toFixed(2)}</Amt><CdtDbtInd>CRDT</CdtDbtInd><Sts>BOOK</Sts>
        <BookgDt><Dt>${day}</Dt></BookgDt><ValDt><Dt>${day}</Dt></ValDt><AcctSvcrRef>${id}-B</AcctSvcrRef>
        <NtryDtls><TxDtls>
          <Refs><AcctSvcrRef>${id}-T</AcctSvcrRef></Refs>
          <AmtDtls><TxAmt><Amt Ccy="CHF">${amount.toFixed(2)}</Amt></TxAmt></AmtDtls>
          <RltdPties><Dbtr><Nm>${debtor}</Nm></Dbtr></RltdPties>
          <RmtInf><Strd><CdtrRefInf><Tp><CdOrPrtry><Prtry>QRR</Prtry></CdOrPrtry></Tp><Ref>${reference}</Ref></CdtrRefInf></Strd></RmtInf>
        </TxDtls></NtryDtls>
      </Ntry>
    </Ntfctn>
  </BkToCstmrDbtCdtNtfctn>
</Document>
`;
}

// ---------------------------------------------------------------------------------------------
async function run(browser, lang) {
  const T = TEXTS[lang];
  /** An app text, its {{placeholders}} filled. */
  const L = (key, vars = {}) => {
    const v = T[key];
    if (v === undefined) throw new Error(`no text ${key} (${lang})`);
    return v.replace(/\{\{(\w+)\}\}/g, (_, k) => String(vars[k] ?? ''));
  };
  const exact = (key) => new RegExp(`^${esc(L(key))}[\\s\\u2009\\u00a0]*\\*?$`);
  /** A website text (the captions and title cards). */
  const S = (key) => { const v = SITE[lang][key]; if (v === undefined) throw new Error(`no site text ${key} (${lang})`); return v; };
  const D = DATA[lang];
  const name = `${D.first} ${D.last}`;
  const { rec, as, shot, quietly, card, typeDate, showMail } = stage({
    browser, lang, out: OUT, S, key: 'club', roles: { [PRESIDENT]: 'president', [TREASURER]: 'treasurer' },
  });

  /** The applicant's page: the public sign-up form, without signing in, in her language. */
  const asApplicant = async (step, fn) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, locale: 'de-CH', timezoneId: 'Europe/Zurich' });
    await context.addInitScript((l) => localStorage.setItem('worktime.locale', l), lang);
    await context.addInitScript(overlay);
    const page = await context.newPage();
    page.setDefaultTimeout(20000);
    try {
      await page.goto(`${WEB}/#/join/${SLUG}`);
      await page.getByRole('button', { name: L('club.join.send') }).waitFor();
      await sleep(800);
      await rec.attach(page);
      const scene = new Scene(page);
      await sleep(300);
      rec.resume();
      await scene.caption(`${S('story.role.applicant')}: ${S(`club.s${step}.title`)}`, 1800);
      return await fn(scene, page);
    } catch (e) {
      await page.screenshot({ path: join(OUT, `error-applicant-${step}-${lang}.png`) }).catch(() => {});
      throw e;
    } finally {
      rec.pause();
      await context.close();
    }
  };

  // --- Chapter 1: joining and the bill ---------------------------------------------------------------------------------
  await asApplicant(1, async (s, page) => {
    await card(s, S('club.video.title'), S('club.video.subtitle'), 3600);
    await card(s, S('club.chapter.1'), '', 2200);
    await s.caption(`${S('story.role.applicant')}: ${S('club.s1.title')}`, 1200);
    const main = page.locator('main, #root').first();
    await s.type(main.getByLabel(exact('club.firstName')).first(), D.first);
    await s.type(main.getByLabel(exact('club.lastName')).first(), D.last);
    await typeDate(s, main.getByLabel(new RegExp(`^${esc(L('club.birthDate'))}`)).first(), D.birth);
    await quietly(async () => {
      await main.getByLabel(exact('club.street')).fill(D.street);
      await main.getByLabel(exact('club.zip')).fill(D.zip);
      await main.getByLabel(exact('club.city')).fill(D.city);
      await main.getByLabel(exact('club.email')).fill(D.mail);
      await main.getByLabel(exact('club.phone')).fill(D.phone);
    });
    await s.click(page.getByRole('radio', { name: new RegExp(`^${esc(CATEGORY)}\\b`) }));
    await s.click(page.getByRole('button', { name: L('club.join.addOther') }));
    await s.type(main.getByLabel(exact('club.firstName')).last(), D.child);
    await typeDate(s, main.getByLabel(new RegExp(`^${esc(L('club.birthDate'))}`)).last(), D.childBirth);
    await s.type(main.getByLabel(L('club.join.message')), D.message);
    await s.click(page.getByRole('checkbox').last());
    await sleep(800);
    await shot(page, 'join', { fullPage: true });
    await s.click(page.getByRole('button', { name: L('club.join.send') }));
    // The form answers in place; an error (e.g. the API's limit of sign-ups per address an hour) stops the run.
    await page.locator('.MuiAlert-standardSuccess, .MuiAlert-standardError').first().waitFor();
    if (await page.locator('.MuiAlert-standardError').count()) throw new Error(`sign-up: ${await page.locator('.MuiAlert-standardError').innerText()}`);
    await sleep(1500);
    await shot(page, 'join-sent');
  });

  await as(PRESIDENT, 2, async (s, page) => {
    await sleep(800);
    const app = page.locator('.MuiCard-root').filter({ hasText: name });
    await s.moveTo(app.first());
    await sleep(1200);
    await shot(page, 'application');
    await s.click(app.getByRole('button', { name: L('club.app.accept'), exact: true }));
    await sleep(1200);
    await shot(page, 'accept');
    await s.click(app.getByRole('button', { name: L('club.app.acceptNow', { count: 2 }) }));
    await sleep(2500);
  }, { hash: '#/club-applications' });

  await as(PRESIDENT, 3, async (s, page) => {
    await sleep(800);
    await s.type(page.getByPlaceholder(L('club.search')), D.last);
    await sleep(1500);
    await shot(page, 'register');
    await s.click(page.getByRole('row').filter({ hasText: D.first }).first());
    await page.getByRole('dialog').waitFor();
    await sleep(1500);
    await shot(page, 'person', { locator: page.getByRole('dialog') });
    await sleep(1500);
  }, { hash: '#/club' });

  await showMail(4, 'welcome', D.mail, 'applicant', { withPdf: false });

  await as(TREASURER, 5, async (s, page) => {
    await sleep(800);
    await s.click(page.getByRole('button', { name: L('club.fees.preview') }).first());
    await sleep(1500);
    const make = page.getByRole('button', { name: new RegExp(`^${esc(L('club.fees.makeBills', { count: 'XX' })).replace('XX', '\\d+')}$`) }).first();
    await s.moveTo(make);
    await sleep(800);
    await shot(page, 'run-preview');
    await s.click(make);
    await s.click(page.getByRole('dialog').getByRole('button').last());
    await sleep(2500);
    const row = page.getByRole('row').filter({ hasText: D.last });
    await row.first().scrollIntoViewIfNeeded();
    await s.moveTo(row.first());
    await sleep(800);
    await s.click(row.first().getByRole('button', { name: L('club.bill.send') }));
    await sleep(3000);
    await shot(page, 'bills');
  }, { hash: '#/club-fees' });

  await showMail(6, 'bill', D.mail, 'applicant');

  // --- Chapter 2: the payment and the books ----------------------------------------------------------------------------
  // The bank's file with her payment of the bill (its QR reference and amount), as the e-banking gives it.
  const uma = await session(TREASURER);
  const fees = await api(uma.token, 'GET', `/organizations/${CLUB}/club/fees`);
  const bill = fees.bills.find((b) => b.name.includes(D.last));
  if (!bill) throw new Error('the new bill is not in the list');
  const today = fees.today;
  const camt = join(OUT, `camt054-${today}.xml`);
  writeFileSync(camt, camt054({ iban: bill.iban, day: today, amount: bill.amount, reference: bill.reference, debtor: name }));

  await as(TREASURER, 7, async (s, page) => {
    await card(s, S('club.chapter.2'), '', 2200);
    await s.caption(`${S('story.role.treasurer')}: ${S('club.s7.title')}`, 1200);
    await s.moveTo(page.getByText(L('club.pay.importFile')).first());
    await page.locator('input[type=file]').first().setInputFiles(camt);
    await sleep(2000);
    await shot(page, 'camt-preview');
    await s.click(page.getByRole('button', { name: L('club.pay.apply'), exact: true }));
    await sleep(2000);
    await s.click(page.getByRole('tab', { name: new RegExp(`^${esc(L('club.pay.assigned'))}`) }));
    await sleep(1500);
    await s.moveTo(page.getByRole('row').filter({ hasText: name }).first());
    await sleep(1000);
    await shot(page, 'payments');
  }, { hash: '#/club-payments' });

  await as(TREASURER, 8, async (s, page) => {
    await sleep(800);
    const row = page.getByRole('row').filter({ hasText: D.last }).first();
    await row.scrollIntoViewIfNeeded();
    await s.moveTo(row);
    await sleep(1500);
    await shot(page, 'paid');
  }, { hash: '#/club-fees' });

  await as(TREASURER, 9, async (s, page) => {
    await sleep(800);
    await s.moveTo(page.getByRole('row').filter({ hasText: D.last }).first());
    await sleep(1500);
    await shot(page, 'cash');
  }, { hash: '#/club-cash' });

  await as(TREASURER, 10, async (s, page) => {
    await sleep(800);
    const day = page.getByLabel(L('club.rem.day'));
    await day.scrollIntoViewIfNeeded();
    await s.click(page.getByRole('button', { name: L('club.fees.preview') }).last());
    await sleep(1500);
    const make = page.getByRole('button', { name: new RegExp(`^${esc(L('club.rem.make', { count: 'XX' })).replace('XX', '\\d+')}$`) }).first();
    await make.scrollIntoViewIfNeeded();
    await s.moveTo(make);
    await sleep(800);
    await shot(page, 'reminders');
    await s.click(make);
    await s.click(page.getByRole('dialog').getByRole('button').last());
    await sleep(2500);
    const send = page.getByRole('button', { name: new RegExp(`^${esc(L('club.rem.sendAll', { count: 'XX' })).replace('XX', '\\d+')}$`) }).first();
    if (await send.count()) { await s.click(send); await sleep(3000); }
  }, { hash: '#/club-fees' });

  await as(TREASURER, 11, async (s, page, token) => {
    await sleep(800);
    await s.click(page.getByRole('button', { name: L('club.cash.report') }));
    await sleep(4000);
    await shot(page, 'accounts');
    // The PDF's pages as pictures (the first for the page).
    const res = await fetch(`${API}/organizations/${CLUB}/club/cash/report.pdf?year=${today.slice(0, 4)}`, { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) throw new Error(`report.pdf ${res.status}`);
    const file = join(OUT, `accounts-${lang}.pdf`);
    writeFileSync(file, Buffer.from(await res.arrayBuffer()));
    const tmp = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 2 });
    await quietly(() => pdfPages(tmp, file, 'accounts-pdf', lang, OUT));
    await tmp.close();
    await sleep(1500);
    await card(s, S('club.video.endTitle'), S('club.video.endText'), 3600);
  }, { hash: '#/club-cash' });

  const file = join(MEDIA, `demo-club-${lang}`);
  encode(rec.frames, rec.end, file, OUT, 2);
  console.log(`club ${lang}: ${file}.mp4 (${(rec.end - (rec.frames[0]?.t ?? 0)).toFixed(1)}s, ${rec.frames.length} frames)`);
}

/**
 * The API keeps the sign-up form's limit per address (5 an hour) in memory, which the database's reset does not clear:
 * restarted, so every language's sign-up goes through.
 */
async function restartApi() {
  const r = spawnSync('node', ['scripts/with-env.mjs', 'local', 'docker', 'compose', '-f', 'compose/docker-compose.local.yml', 'restart', 'api'], { cwd: REPO, stdio: 'inherit' });
  if (r.status !== 0) throw new Error('restarting the local API failed');
  for (let i = 0; i < 60; i++) {
    if ((await fetch(`${API}/health`).catch(() => null))?.ok) return;
    await sleep(2000);
  }
  throw new Error('the local API does not answer after its restart');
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
    await restartApi();
    await run(browser, lang);
    exportStills(OUT, MEDIA, 'story-club', lang);
  }
} finally {
  await browser.close();
}

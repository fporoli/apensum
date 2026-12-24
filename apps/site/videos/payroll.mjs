// The payroll page's screenshots (feature-payroll-<shot>-de.jpg in apps/site/media, not in git), from the dev stack's
// demo data (the public demo has no payroll runs: HR creates them there): Acme's December run with its payslips and
// one payslip opened (Uma Anliker, taxed at source), signed in as HR (Ulla Ammann), the year end, and Acme DE's DATEV export for
// November (Anna). Read only: nothing is created or changed. The runs of November and December must be approved on the
// stack (create, compute and approve them as Ulla once after `npm run dev:seed`).
//
//   npm run dev:api & npm run dev:web     # in .core
//   npm --prefix apps/site/videos install && node apps/site/videos/payroll.mjs
//   npm run site:videos:publish           # then deploy the site
//
// RECORD_MEDIA writes them elsewhere (a trial run); RECORD_BASE / RECORD_API point it elsewhere.
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ROOT = dirname(fileURLToPath(import.meta.url));
const MEDIA = process.env.RECORD_MEDIA || join(ROOT, '..', 'media');
const BASE = process.env.RECORD_BASE || 'http://localhost:3001';
const API = process.env.RECORD_API || 'http://localhost:8001/api/v1';
const W = 1600;
const H = 1000;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function signIn(browser, email, password) {
  const res = await fetch(`${API}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
  const session = await res.json();
  if (!session?.ok) throw new Error(`login ${email}: ${session?.error ?? res.status}`);
  const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, locale: 'de-CH' });
  await context.addInitScript((sess) => { if (!localStorage.getItem('worktime.session')) localStorage.setItem('worktime.session', sess); }, JSON.stringify(session));
  return context.newPage();
}

async function main() {
  mkdirSync(MEDIA, { recursive: true });
  const browser = await chromium.launch();

  // Acme, as HR.
  let page = await signIn(browser, 'ulla@acme.com', 'ulla');
  const jpg = (name, clip) => page.screenshot({ path: join(MEDIA, `feature-payroll-${name}-de.jpg`), type: 'jpeg', quality: 82, clip });
  const frame = async () => ({ main: await page.locator('main').first().boundingBox(), bar: (await page.locator('header').first().boundingBox())?.height ?? 64 });
  const open = async (hash, wait) => {
    await page.goto(`${BASE}/#/${hash}`);
    await page.locator('header').first().waitFor({ timeout: 60_000 });
    await wait();
    await sleep(1500);
    await page.mouse.move(2, H - 2);
  };
  const below = (selector) => page.evaluate((s) => Math.max(...[...document.querySelectorAll(s)].map((e) => e.getBoundingClientRect().bottom), 0), selector);

  // 1. The December run: its figures and the payslips.
  await open('payroll', () => page.getByText('Dezember 2026').first().waitFor({ timeout: 60_000 }));
  await page.getByText('Dezember 2026').first().click();
  await page.getByText(/Uma Anliker/).first().waitFor({ timeout: 60_000 });
  await page.mouse.move(2, H - 2);
  await sleep(1500);
  {
    const { main, bar } = await frame();
    await jpg('run', { x: main.x, y: bar, width: W - main.x, height: Math.min(H, (await below('main table')) + 32) - bar });
  }

  // 2. Uma's payslip: the lines, withholding tax included.
  await page.getByText(/Uma Anliker/).first().click();
  const dialog = page.locator('[role="dialog"]').first();
  await dialog.waitFor({ timeout: 30_000 });
  await page.mouse.move(2, 2);
  await sleep(1200);
  {
    const box = await page.locator('.MuiDialog-paper').first().boundingBox();
    await jpg('slip', { x: box.x, y: Math.max(0, box.y), width: box.width, height: Math.min(H - Math.max(0, box.y), box.height) });
  }
  await page.keyboard.press('Escape');
  await sleep(800);

  // 3. The year end: the salary certificates and the declarations.
  await open('payroll', () => page.getByText('Dezember 2026').first().waitFor({ timeout: 60_000 }));
  await page.getByRole('tab', { name: 'Jahresende' }).click();
  await page.getByText(/Lohnausweis/).first().waitFor({ timeout: 60_000 });
  await sleep(2000);
  {
    const { main, bar } = await frame();
    await jpg('year', { x: main.x, y: bar, width: W - main.x, height: H - bar });
  }
  await page.context().close();

  // 4. Acme DE: the DATEV export of November.
  page = await signIn(browser, 'anna@acme-de.com', 'anna');
  await open('payroll', () => page.getByRole('tab', { name: 'Export' }).waitFor({ timeout: 60_000 }));
  await page.getByLabel('Monat').click();
  await page.getByRole('option', { name: 'November 2026' }).click();
  await page.getByText('Jonas Hoffmann').first().waitFor({ timeout: 60_000 });
  await page.evaluate(() => document.activeElement?.blur());
  await page.mouse.click(W - 4, H - 4);
  await sleep(1500);
  await page.mouse.move(2, H - 2);
  {
    const { main, bar } = await frame();
    await jpg('datev', { x: main.x, y: bar, width: W - main.x, height: Math.min(H, (await below('main table')) + 32) - bar });
  }
  await browser.close();
  console.log(`payroll: 4 shots in ${MEDIA}`);
}

main().catch((e) => { console.error(e); process.exit(1); });

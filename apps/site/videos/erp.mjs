// The ERP page's screenshots (feature-erp-<shot>-de.jpg in apps/site/media, not in git), from the public demo's
// furniture company Wohnwerk AG, signed in as its owner Ruth Keller; read only: the week plan with its figures, a day's
// map with a tour, the comparison of the planning variants (which stores nothing), the orders, and the example
// planning game's comparison.
//
//   npm --prefix apps/site/videos install && node apps/site/videos/erp.mjs
//   npm run site:videos:publish    # then deploy the site
//
// RECORD_MEDIA writes them elsewhere (a trial run); RECORD_BASE / RECORD_API point it elsewhere (the dev stack: http://localhost:3001, http://localhost:8001/api/v1).
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ROOT = dirname(fileURLToPath(import.meta.url));
const MEDIA = process.env.RECORD_MEDIA || join(ROOT, '..', 'media');
const BASE = process.env.RECORD_BASE || 'https://appdemo.apensum.ch';
const API = process.env.RECORD_API || 'https://apidemo.apensum.ch/api/v1';
const W = 1600;
const H = 1000;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  mkdirSync(MEDIA, { recursive: true });
  const res = await fetch(`${API}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ruth@wohnwerk.example', password: 'ruth' }) });
  const session = await res.json();
  if (!session?.ok) throw new Error(`login: ${session?.error ?? res.status}`);
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, locale: 'de-CH' });
  await context.addInitScript((sess) => { if (!localStorage.getItem('worktime.session')) localStorage.setItem('worktime.session', sess); }, JSON.stringify(session));
  const page = await context.newPage();
  const jpg = (name, clip) => page.screenshot({ path: join(MEDIA, `feature-erp-${name}-de.jpg`), type: 'jpeg', quality: 82, clip });
  const open = async (hash, wait) => {
    await page.goto(`${BASE}/#/${hash}`);
    await page.locator('header').first().waitFor({ timeout: 60_000 });
    await wait();
    await sleep(1500);
    await page.mouse.move(2, H - 2);
  };
  const frame = async () => ({ main: await page.locator('main').first().boundingBox(), bar: (await page.locator('header').first().boundingBox())?.height ?? 64 });

  // 1. The week plan: the figures and the vehicles by days with their crews.
  await open('erp-dispo', () => page.getByText(/\d+ Stopps/).first().waitFor({ timeout: 60_000 }));
  {
    const { main, bar } = await frame();
    const bottom = await page.evaluate(() => document.querySelector('main table')?.getBoundingClientRect().bottom ?? 900);
    await jpg('week', { x: main.x, y: bar, width: W - main.x, height: Math.min(H, bottom + 40) - bar });
  }

  // 2. A day's map with a tour picked, and its stops.
  await page.getByText(/\d+ Stopps/).nth(4).click();
  await sleep(2000);
  {
    const { main } = await frame();
    const top = await page.evaluate(() => document.querySelector('main table')?.closest('.MuiPaper-root, .MuiTableContainer-root')?.getBoundingClientRect().bottom ?? 0);
    await page.mouse.wheel(0, top - 120);
    await sleep(1200);
    const box = await page.evaluate(() => {
      const t = document.querySelector('main table')?.closest('.MuiPaper-root, .MuiTableContainer-root')?.getBoundingClientRect();
      const next = [...document.querySelectorAll('main *')].find((e) => e.children.length === 0 && /^Nicht geplant/.test(e.textContent ?? ''));
      return { top: (t?.bottom ?? 0) + 4, bottom: next ? next.getBoundingClientRect().top - 20 : 900 };
    });
    await jpg('map', { x: main.x, y: Math.max(0, box.top), width: W - main.x, height: Math.min(H, box.bottom) - Math.max(0, box.top) });
  }

  // 3. "Woche planen": the variants compared (nothing is stored until one is taken).
  await page.mouse.wheel(0, -5000);
  await page.getByRole('button', { name: 'Woche planen' }).click();
  await page.getByRole('button', { name: 'Übernehmen' }).first().waitFor({ timeout: 120_000 });
  await sleep(1500);
  {
    const d = await page.locator('.MuiDialog-paper').first().boundingBox();
    const m = 24;
    await jpg('variants', { x: d.x - m, y: Math.max(0, d.y - m), width: d.width + 2 * m, height: Math.min(H, d.height + 2 * m) });
  }
  await page.getByRole('button', { name: 'Abbrechen' }).click();
  await sleep(800);

  // 4. The orders with their readiness.
  for (const [hash, name] of [['erp-orders', 'orders']]) {
    await open(hash, () => page.locator('main table tbody tr').nth(10).waitFor({ timeout: 60_000 }));
    const { main, bar } = await frame();
    await jpg(name, { x: main.x, y: bar, width: W - main.x, height: 820 - bar });
  }

  // 5. The example planning game: its branches compared under each condition, and the conclusions.
  await open('erp-dispo', () => page.getByRole('tab', { name: 'Simulation' }).waitFor({ timeout: 60_000 }));
  await page.getByRole('tab', { name: 'Simulation' }).click();
  await page.getByRole('button', { name: 'Planspiele' }).click();
  await page.getByText('Vergleich', { exact: true }).waitFor({ timeout: 60_000 });
  await sleep(2000);
  {
    const card = page.locator('.MuiPaper-root', { has: page.getByText('Vergleich', { exact: true }) }).last();
    await card.scrollIntoViewIfNeeded();
    await sleep(800);
    const c = await card.boundingBox();
    await jpg('games', { x: c.x - 8, y: c.y - 8, width: c.width + 16, height: Math.min(H - c.y, c.height + 16) });
  }

  await browser.close();
  console.log('erp shots: feature-erp-{week,map,variants,orders,games}-de.jpg');
}

main().catch((e) => { console.error(e); process.exit(1); });

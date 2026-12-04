// The sales page's screenshots (feature-sales-<shot>-de.jpg in apps/site/media, not in git), from the public demo:
// a demo company of its own (as a visitor gets one), signed in as its owner, the sales module tried for 30 days, a few prospects with their
// next steps and calls, the demo mailbox; then the Leads list, the "Anruf erfassen" dialog and a template made from
// the offer example (table and picture).
//
//   npm --prefix apps/site/videos install && node apps/site/videos/sales.mjs
//   npm run site:videos:publish    # then deploy the site
//
// RECORD_DEMO takes a demo company already handed out (by its name); RECORD_MEDIA writes them elsewhere (a trial run); RECORD_BASE / RECORD_API point it elsewhere (the dev stack: http://localhost:3001, http://localhost:8001/api/v1).
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ROOT = dirname(fileURLToPath(import.meta.url));
const MEDIA = process.env.RECORD_MEDIA || join(ROOT, '..', 'media');
const BASE = process.env.RECORD_BASE || 'https://appdemo.apensum.ch';
const API = process.env.RECORD_API || 'https://apidemo.apensum.ch/api/v1';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(token, method, path, body) {
  const res = await fetch(API + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => null);
  if (!data?.ok) throw new Error(`${method} ${path}: ${data?.error ?? res.status}`);
  return data;
}

/** yyyy-mm-dd `n` days from today. */
const day = (n) => {
  const d = new Date(); // real time: the demo's calendar
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
};

// Made-up companies (no real firm's name): place, segment/size/software by their position in the lists, status, next step.
const LEADS = [
  { name: 'Treuhand Seeblick AG', zip: '6003', city: 'Luzern', web: 'seeblick-treuhand.example', pick: [0, 1, 0], status: 1, step: ['Offerte nachfassen', 0, '10:30'] },
  { name: 'Malerei Gerber GmbH', zip: '3011', city: 'Bern', web: 'malerei-gerber.example', pick: [1, 0, 1], status: 0, step: ['Erstgespräch vereinbaren', 0, null] },
  { name: 'Architekturbüro Linde', zip: '8004', city: 'Zürich', web: 'linde-architektur.example', pick: [2, 1, 2], status: 2, step: ['Vorführung', 2, '14:00'] },
  { name: 'Physio am Rhein', zip: '4058', city: 'Basel', web: 'physio-rhein.example', pick: [1, 0, 0], status: 1, step: ['Zurückrufen', -1, '09:15'] },
  { name: 'Elektro Brunner AG', zip: '9000', city: 'St. Gallen', web: 'brunner-elektro.example', pick: [0, 2, 1], status: 0, step: ['Infomail senden', 5, null] },
  { name: 'Ingenieure Moser & Partner', zip: '5000', city: 'Aarau', web: 'moser-ing.example', pick: [2, 2, 2], status: 2, step: ['Angebot schicken', 1, null] },
];

async function setUp() {
  const demo = process.env.RECORD_DEMO
    ? await api(null, 'POST', '/demo/resume', { name: process.env.RECORD_DEMO })
    : await api(null, 'POST', '/demo/start');
  const orgId = demo.memberships[0].organizationId;
  console.log(`demo company ${demo.demoName}`);
  // Its owner (Ueli may not try a module): signed in with the demo password the people list shows.
  const { people } = await api(demo.token, 'GET', `/organizations/${orgId}/demo-people`);
  const owner = people.find((p) => p.roles.includes('owner'));
  const s = await api(null, 'POST', '/auth/login', { email: owner.user, password: owner.password });
  const token = s.token;
  await api(token, 'POST', `/organizations/${orgId}/modules/sales/trial`).catch((e) => console.log(`trial: ${e.message}`));
  const { lists } = await api(token, 'GET', `/organizations/${orgId}/sales/leads`);
  const keys = (list) => Object.keys(lists[list].values);
  const statuses = Object.entries(lists.status.values).filter(([, v]) => !v?.closed).sort(([, a], [, b]) => (a?.sort ?? 0) - (b?.sort ?? 0)).map(([k]) => k);
  for (const l of LEADS) {
    const { customer } = await api(token, 'POST', `/organizations/${orgId}/customers`, {
      name: l.name, zip: l.zip, city: l.city, country: 'CH', language: 'de', category: 'prospect', website: `https://www.${l.web}`,
      email: `info@${l.web}`, contacts: [{ name: 'Andrea Keller', role: 'Geschäftsführung', email: `a.keller@${l.web}` }],
    });
    await api(token, 'PUT', `/organizations/${orgId}/sales/leads/${customer.id}`, {
      segment: keys('segment')[l.pick[0]] ?? null, size: keys('size')[l.pick[1]] ?? null, software: keys('software')[l.pick[2]] ?? null,
      status: statuses[l.status] ?? statuses[0], nextStep: l.step[0], nextStepOn: day(l.step[1]), nextStepAt: l.step[2], nextStepBy: s.userId, source: 'manual',
    });
    l.id = customer.id;
  }
  await api(token, 'POST', `/organizations/${orgId}/sales/leads/${LEADS[0].id}/call`, {
    subject: 'Anruf', body: 'Offerte erhalten, entscheidet mit dem Partner. Rückruf erwünscht.', callBackOn: day(0), callBackAt: '10:30', callBackText: 'Offerte nachfassen',
  });
  await api(token, 'POST', `/organizations/${orgId}/sales/mailbox/demo`).catch((e) => console.log(`mailbox: ${e.message}`));
  return { name: demo.demoName, session: s };
}

async function main() {
  mkdirSync(MEDIA, { recursive: true });
  const { name, session } = await setUp();
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, locale: 'de-CH' });
  await context.addInitScript(([sess, demoName]) => {
    if (!localStorage.getItem('worktime.session')) {
      localStorage.setItem('worktime.session', sess);
      localStorage.setItem('worktime.demoName', demoName);
    }
  }, [JSON.stringify(session), name]);
  const page = await context.newPage();
  await page.goto(`${BASE}/#/sales`);
  await page.locator('header').first().waitFor({ timeout: 60_000 });
  await sleep(2500);
  await page.getByText('Treuhand Seeblick AG').first().waitFor({ timeout: 30_000 });
  await sleep(1500);
  await page.mouse.move(2, 898);

  // 1. The leads.
  const main = await page.locator('main').first().boundingBox();
  const bar = (await page.locator('header').first().boundingBox())?.height ?? 64;
  const bottom = await page.evaluate(() => Math.max(...[...document.querySelectorAll('main table')].map((e) => e.getBoundingClientRect().bottom)));
  await page.screenshot({ path: join(MEDIA, 'feature-sales-leads-de.jpg'), type: 'jpeg', quality: 82, clip: { x: main.x, y: bar, width: Math.min(main.width, 1440 - main.x), height: Math.min(900, bottom + 24) - bar } });

  const dialog = async (file) => {
    await sleep(1200);
    await page.mouse.move(2, 898);
    const d = await page.locator('.MuiDialog-paper').first().boundingBox();
    const m = 24;
    await page.screenshot({ path: join(MEDIA, file), type: 'jpeg', quality: 82, clip: { x: d.x - m, y: Math.max(0, d.y - m), width: d.width + 2 * m, height: Math.min(900, d.height + 2 * m) } });
  };

  // 2. Recording a call with a call-back.
  await page.locator('tr', { hasText: 'Physio am Rhein' }).getByRole('button', { name: 'Anruf erfassen' }).click();
  await page.getByLabel('Was besprochen wurde').fill('Interesse an der Zeiterfassung für 8 Personen. Möchte zuerst mit dem Team sprechen.');
  await page.getByLabel(/Zurückrufen/).check();
  await page.getByLabel('Uhrzeit').fill('16:00');
  await dialog('feature-sales-call-de.jpg');
  await page.keyboard.press('Escape');
  await sleep(800);

  // 3. A template from the offer example.
  await page.locator('main').getByRole('tab', { name: 'Vorlagen' }).click();
  await sleep(1500);
  await page.getByRole('button', { name: 'Neue Vorlage' }).click();
  await page.getByRole('button', { name: 'Beispiel: Angebot mit Tabelle' }).click();
  await page.locator('.ProseMirror table').waitFor({ timeout: 30_000 });
  await page.locator('.ProseMirror img').first().waitFor({ timeout: 30_000 });
  await dialog('feature-sales-template-de.jpg');

  await browser.close();
  console.log('sales shots: feature-sales-{leads,call,template}-de.jpg');
}

main().catch((e) => { console.error(e); process.exit(1); });

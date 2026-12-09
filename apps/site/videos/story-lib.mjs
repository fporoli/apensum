// What the Praxisbeispiele's scripts share (story.mjs, fixed.mjs, monthly.mjs): the local stack's addresses, the app's
// texts from its own dictionaries (so the same script clicks the same labels in every language), the API, a browser
// page signed in as a demo user in a given language, the client's mail from Mailpit, a PDF's pages as pictures, and
// the recorded videos' stage (one video across several people's pages, stills, title cards, the customer's mail).
import { spawnSync } from 'node:child_process';
import { createHmac } from 'node:crypto';
import { createServer } from 'node:http';
import { copyFileSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { overlay, Scene, W, H } from './demo.mjs';

/** The core Apensum is built from (`.core`, npm run core:setup), with the modules in its plugins/. */
export const REPO = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '.core');
/** The website (apps/site). */
const SITE = join(dirname(fileURLToPath(import.meta.url)), '..');
export const WEB = process.env.STORY_WEB || 'http://localhost:3002';
export const API = process.env.STORY_API || 'http://localhost:8002/api/v1';
export const MAILPIT = process.env.STORY_MAILPIT || 'http://localhost:8026';
/** Acme, the demo's organization. */
export const ORG = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
export const LANGS = ['de', 'fr', 'it', 'en'];
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The app's texts per language: the core's dictionaries and those of the plugins the stories use. */
export async function appTexts() {
  const texts = {};
  for (const [file, name] of [['apps/web/src/dictionaries.ts', 'DICTIONARIES'], ['plugins/cases/web/texts.ts', 'CASES_TEXTS'],
    ['plugins/billing/web/texts.ts', 'BILLING_TEXTS'], ['plugins/expenses/web/texts.ts', 'EXPENSE_TEXTS'], ['plugins/club/web/texts.ts', 'CLUB_TEXTS']]) {
    const mod = await import(pathToFileURL(join(REPO, file)).href);
    for (const lang of LANGS) Object.assign((texts[lang] ??= {}), mod[name][lang]);
  }
  return texts;
}

/** The website's texts per language (apps/site/src/i18n). */
export async function siteTexts() {
  const texts = {};
  for (const lang of LANGS) texts[lang] = (await import(pathToFileURL(join(SITE, 'src', 'i18n', `${lang}.mjs`)).href)).default;
  return texts;
}

const PASSWORDS = { super: 'super', marta: 'marta', fido: 'fido', adam: 'adam', marco: 'marco', ueli: 'ueli' };

export async function api(token, method, path, body) {
  const res = await fetch(API + path, {
    method,
    headers: { 'Content-Type': 'application/json', Origin: WEB, ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return res.json().catch(() => ({ ok: false, error: `http-${res.status}` }));
}

/** RFC 6238 code (SHA-1, 30 s, 6 digits) of a base32 secret. */
function totp(secret, step) {
  let bits = '';
  for (const c of secret.replace(/=+$/, '').toUpperCase()) bits += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(c).toString(2).padStart(5, '0');
  const key = Buffer.from(bits.match(/.{8}/g).map((b) => parseInt(b, 2)));
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(step));
  const h = createHmac('sha1', key).update(counter).digest();
  const o = h[h.length - 1] & 15;
  return String(((h.readUInt32BE(o) & 0x7fffffff) % 1_000_000)).padStart(6, '0');
}

/**
 * The second step of the demo people who need one (HR, owners: docs/dev/ACCESS.md) on local, where it is on: set up
 * on their first sign-in after a reset, the secret kept here for the run; each app code is used once, so a sign-in
 * waits for the next one when the last was used.
 */
const SECOND_STEP = new Map();
const nextCode = async (email) => {
  const s = SECOND_STEP.get(email);
  // real time: the codes of the two-step login
  let step = Math.floor(Date.now() / 30000);
  while (step <= s.used) { await sleep(1000); step = Math.floor(Date.now() / 30000); } // real time: as above
  s.used = step;
  return totp(s.secret, step);
};

/**
 * A demo user's session: `ueli` (acme.com, the stories' organization) or a whole address (the password its local part).
 * The session of one with a second step is kept for the run (12 hours), so no sign-in waits for the next code.
 */
export async function session(user, password) {
  const email = user.includes('@') ? user : `${user}@acme.com`;
  if (SECOND_STEP.get(email)?.session) return SECOND_STEP.get(email).session;
  let r = await api(null, 'POST', '/auth/login', { email, password: password ?? PASSWORDS[user] ?? user.split('@')[0] });
  if (!r.ok && r.error === 'two-factor-code' && SECOND_STEP.has(email)) r = await api(null, 'POST', '/auth/login/two-factor', { challenge: r.challenge, code: await nextCode(email) });
  if (!r.ok) throw new Error(`login ${user}: ${r.error}`);
  if (r.twoFactorSetupRequired) {
    const { secret } = await api(r.token, 'POST', '/users/me/two-factor/setup');
    if (!secret) throw new Error(`two-step setup ${user}`);
    SECOND_STEP.set(email, { secret, used: 0 });
    const on = await api(r.token, 'POST', '/users/me/two-factor/enable', { code: await nextCode(email) });
    if (!on.ok) throw new Error(`two-step login ${user}: ${on.error}`);
    r = { ok: true, ...on.session };
  }
  const { ok, ...rest } = r;
  if (SECOND_STEP.has(email)) SECOND_STEP.get(email).session = rest;
  return rest;
}

/** The month a story's work falls in: this one from the 21st on, else the one before (yyyy-mm). */
export function storyMonth() {
  const now = new Date(); // real time: the recording's own date, for the dates it types
  const d = new Date(Date.UTC(now.getFullYear(), now.getMonth() - (now.getDate() >= 21 ? 0 : 1), 1));
  return d.toISOString().slice(0, 7);
}

/**
 * Drops and recreates local's database (migrate + seed): every run starts on the demo data as it is. A background job
 * of the running API can fail on a table dropped under it and stop the container: it is started again, and the run
 * waits for the API.
 */
export async function resetLocal() {
  console.log('story: local:resetdb');
  const r = spawnSync('npm', ['run', '-s', 'local:resetdb'], { cwd: REPO, stdio: 'inherit' });
  if (r.status !== 0) throw new Error('local:resetdb failed');
  SECOND_STEP.clear();
  const healthy = async () => (await fetch(`${API}/health`).catch(() => null))?.ok === true;
  for (let i = 0; i < 60; i++) {
    if (await healthy()) return;
    if (i === 5) spawnSync('node', ['scripts/with-env.mjs', 'local', 'docker', 'compose', '-f', 'compose/docker-compose.local.yml', 'start', 'api'], { cwd: REPO, stdio: 'inherit' });
    await sleep(2000);
  }
  throw new Error('the local API does not answer after the reset');
}

/**
 * A browser page signed in as `user`, the app in `lang`, without the instance badge (it says LOCAL). `scale` is the
 * device scale (2 for sharp stills); `init` is an extra init script (e.g. the video's overlay).
 */
export async function open(browser, user, lang, { scale = 2, init = null } = {}) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: scale, locale: 'de-CH', timezoneId: 'Europe/Zurich', acceptDownloads: true });
  const s = await session(user);
  const set = await api(s.token, 'PATCH', `/users/${s.userId}`, { locale: lang });
  if (!set.ok) throw new Error(`locale ${user}: ${set.error}`);
  const fresh = await session(user);
  await context.addInitScript(([sess, l]) => {
    if (!sessionStorage.getItem('story.set')) {
      localStorage.setItem('worktime.session', sess);
      localStorage.setItem('worktime.locale', l);
      sessionStorage.setItem('story.set', '1');
    }
  }, [JSON.stringify(fresh), lang]);
  if (init) await context.addInitScript(init);
  await context.route('**/api/v1/health', async (route) => {
    const res = await route.fetch();
    const body = await res.json().catch(() => null);
    // A name the badge does not know: no badge, while the app still offers its test files (instance.ts).
    if (body && typeof body === 'object' && body.instance) body.instance = { ...body.instance, name: 'story' };
    await route.fulfill({ response: res, json: body });
  });
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  page.on('pageerror', (e) => console.log(`  pageerror (${user}): ${String(e).split('\n')[0]}`));
  // The app asks the browser to confirm some steps (e.g. sending material to the AI): the person agrees.
  page.on('dialog', (d) => { void d.accept(); });
  return { context, page, token: fresh.token };
}

export async function go(page, hash) {
  await page.goto(`${WEB}/${hash}`);
  await page.locator('header').first().waitFor();
  await page.waitForLoadState('networkidle').catch(() => {});
  await sleep(800);
}

/** The newest mail to `to` in local's Mailpit, with its text and attachments. */
export async function latestMail(to) {
  const list = await (await fetch(`${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:${to}`)}`)).json();
  const msg = list.messages?.[0];
  if (!msg) throw new Error(`no mail to ${to}`);
  return (await fetch(`${MAILPIT}/api/v1/message/${msg.ID}`)).json();
}

/** A mail attachment's bytes. */
export async function mailPart(mail, part) {
  return Buffer.from(await (await fetch(`${MAILPIT}/api/v1/message/${mail.ID}/part/${part.PartID}`)).arrayBuffer());
}

/** The mail labels of the mail card. */
const MAIL_LABELS = { de: { to: 'An' }, fr: { to: 'À' }, it: { to: 'A' }, en: { to: 'To' } };

/**
 * A mail as the client reads it (Mailpit's own view is English and shows the test sender): to, subject, text and
 * attachments, labelled in the story's language; the card is `#mail`.
 */
export function mailHtml(mail, lang) {
  const h = (x) => String(x ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  return `<html><body style="margin:0;background:#f5f7fc;font-family:-apple-system,Helvetica,Arial,sans-serif;color:#111a33">
<div id="mail" style="margin:24px;background:#fff;border:1px solid #e3e7f0;border-radius:12px;padding:24px 28px;max-width:820px">
<div style="font-size:20px;font-weight:700;margin-bottom:14px">${h(mail.Subject)}</div>
<div style="font-size:14px;color:#5b6474;margin-bottom:18px">${MAIL_LABELS[lang].to}: ${h((mail.To ?? []).map((x) => x.Address).join(', '))}</div>
<div style="white-space:pre-wrap;font-size:15px;line-height:1.55;border-top:1px solid #e3e7f0;padding-top:16px">${h(mail.Text)}</div>
<div style="margin-top:18px;display:flex;gap:10px">${(mail.Attachments ?? []).map((x) => `<span style="display:inline-flex;align-items:center;gap:8px;border:1px solid #e3e7f0;border-radius:8px;padding:8px 12px;font-size:14px">📄 ${h(x.FileName)}</span>`).join('')}</div>
</div></body></html>`;
}

/**
 * A PDF's pages as pictures (pdf.js from the web app's node_modules, in the page): `<out>/<prefix>-p<n>-<lang>.png`.
 * Returns the number of pages.
 */
export async function pdfPages(page, file, prefix, lang, out) {
  const pdfjs = join(REPO, 'node_modules', 'pdfjs-dist', 'legacy', 'build');
  copyFileSync(join(pdfjs, 'pdf.mjs'), join(out, 'pdf.mjs'));
  copyFileSync(join(pdfjs, 'pdf.worker.mjs'), join(out, 'pdf.worker.mjs'));
  writeFileSync(join(out, 'pdf.html'), `<!doctype html><html><body style="margin:0;background:#888"><div id="pages"></div><script type="module">
import * as pdfjs from './pdf.mjs';
pdfjs.GlobalWorkerOptions.workerSrc = './pdf.worker.mjs';
const data = Uint8Array.from(atob(window.PDF), (c) => c.charCodeAt(0));
const doc = await pdfjs.getDocument({ data }).promise;
for (let n = 1; n <= doc.numPages; n++) {
  const p = await doc.getPage(n); const vp = p.getViewport({ scale: 2 });
  const c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height; c.id = 'p' + n; c.style.display = 'block'; c.style.margin = '0 0 10px';
  document.getElementById('pages').appendChild(c);
  await p.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
}
window.done = doc.numPages;
</script></body></html>`);
  await page.addInitScript((b64) => { window.PDF = b64; }, readFileSync(file).toString('base64'));
  // Module scripts do not load from file://: a small server for the folder.
  const server = createServer((req, res) => {
    const name = decodeURIComponent((req.url ?? '/').split('?')[0].slice(1));
    try { res.writeHead(200, { 'Content-Type': name.endsWith('.mjs') ? 'text/javascript' : 'text/html' }); res.end(readFileSync(join(out, name))); }
    catch { res.writeHead(404); res.end(); }
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  await page.goto(`http://127.0.0.1:${server.address().port}/pdf.html`);
  await page.waitForFunction(() => window.done, null, { timeout: 30000 });
  const n = await page.evaluate(() => window.done);
  for (let i = 1; i <= n; i++) await page.locator('#p' + i).screenshot({ path: join(out, `${prefix}-p${i}-${lang}.png`) });
  server.close();
  console.log(`  pdf ${prefix}: ${n} pages`);
  return n;
}

// ---------------------------------------------------------------------------------------------
/**
 * One video from several pages (one per person): each page's screencast frames on one timeline, without the time
 * the recording was paused (sign-ins, repeated entries, stills).
 */
export class Recorder {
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

/**
 * A recorded showcase's stage in one language: `key` is its texts' prefix on the website (`fixed`, `monthly`), whose
 * step titles are the captions; `S` reads a website text, `out` is the folder of the stills.
 * - `as(user, step, fn, { hash, prepare })`: runs `fn(scene, page, token)` as `user` on a recorded page, the sign-in cut,
 *   the first caption naming the person and the step (`step` null: no caption).
 * - `shot(page, name, { locator, fullPage, wait })`: a still as the person sees it (no cursor, no caption), cut from the video.
 * - `quietly(fn)`: runs `fn` with the recording paused.
 * - `card(scene, title, text, hold)`: a title card over the current page.
 * - `typeDate(scene, field, date)`: a date into a date field (filled: typed keys get lost in MUI's date field while
 *   Chrome's screencast runs).
 * - `showMail(step, prefix, to, who, { withPdf })`: the newest mail to `to` and its PDF on a recorded page of their own,
 *   as the customer (or the role `who`) sees them; stills `<prefix>-mail` and `<prefix>-pdf-p<n>` (`withPdf` false: a
 *   mail without one, the mail alone).
 * `roles` names the role (`story.role.<role>`) of a user whose name is not one (e.g. `admin@social.com`: `president`).
 */
export function stage({ browser, lang, out, S, key, roles = {} }) {
  const rec = new Recorder();
  const role = (user) => S(`story.role.${roles[user] ?? (user === 'super' ? 'owner' : user)}`);
  const as = async (user, step, fn, { hash, prepare } = {}) => {
    const { context, page, token } = await open(browser, user, lang, { scale: 2, init: overlay });
    try {
      if (hash) await go(page, hash);
      if (prepare) await prepare(page);
      await rec.attach(page);
      const scene = new Scene(page);
      await sleep(300);
      rec.resume();
      if (step) await scene.caption(`${role(user)}: ${S(`${key}.s${step}.title`)}`, 1800);
      return await fn(scene, page, token);
    } catch (e) {
      await page.screenshot({ path: join(out, `error-${user}-${step}-${lang}.png`) }).catch(() => {});
      throw e;
    } finally {
      rec.pause();
      await context.close();
    }
  };
  const shot = async (page, name, opts = {}) => {
    rec.pause();
    await page.evaluate(() => { const d = document.getElementById('__demo'); if (d) d.style.visibility = 'hidden'; });
    await page.mouse.move(5, 5);
    await sleep(opts.wait ?? 500);
    await (opts.locator ?? page).screenshot({ path: join(out, `${name}-${lang}.png`), ...(opts.fullPage ? { fullPage: true } : {}) });
    await page.evaluate(() => { const d = document.getElementById('__demo'); if (d) d.style.visibility = ''; });
    console.log(`  shot ${name}`);
    rec.resume();
  };
  const quietly = async (fn) => { rec.pause(); try { return await fn(); } finally { rec.resume(); } };
  const card = async (scene, h, p, hold = 2800) => { await scene.caption(''); await scene.title(h, p, hold); };
  const typeDate = async (scene, field, date) => {
    await scene.click(field, 300, 0.1);
    await field.fill(date);
    await sleep(500);
    if ((await field.inputValue()) !== date) throw new Error(`date field shows ${await field.inputValue()}, not ${date}`);
  };
  const showMail = async (step, prefix, to, who = 'customer', { withPdf = true } = {}) => {
    const full = await latestMail(to);
    const pdfs = (full.Attachments ?? []).filter((x) => /pdf/i.test(x.ContentType));
    if (!pdfs.length && withPdf) throw new Error('the mail has no PDF');
    const tmp = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 2 });
    await tmp.setContent(mailHtml(full, lang));
    await tmp.locator('#mail').screenshot({ path: join(out, `${prefix}-mail-${lang}.png`) });
    let pages = 0;
    if (withPdf) {
      const file = join(out, `${prefix}-${lang}.pdf`);
      writeFileSync(file, await mailPart(full, pdfs[0]));
      pages = await pdfPages(tmp, file, `${prefix}-pdf`, lang, out);
    }
    await tmp.close();
    // In the video: the mail, then the invoice's first page scrolled from top to bottom (and the second, if any).
    const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
    await context.addInitScript(overlay);
    const page = await context.newPage();
    try {
      const img = (n) => `data:image/png;base64,${readFileSync(join(out, `${prefix}-pdf-p${n}-${lang}.png`)).toString('base64')}`;
      const imgs = Array.from({ length: Math.min(pages, 2) }, (_, i) => `<img src="${img(i + 1)}" style="display:block;width:820px;margin:24px auto;box-shadow:0 8px 30px rgba(0,0,0,.25)">`).join('');
      const caption = `${S(`story.role.${who}`)}: ${S(`${key}.s${step}.title`)}`;
      // The mail, centred.
      await page.setContent(mailHtml(full, lang).replace('max-width:820px', 'max-width:820px;margin:80px auto 0'));
      await page.evaluate(overlay);
      await rec.attach(page);
      await sleep(300);
      rec.resume();
      await page.evaluate((c) => window.__demo.caption(c), caption);
      await sleep(4000);
      if (!pages) return;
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
  return { rec, as, shot, quietly, card, typeDate, showMail };
}

/** A showcase's pictures of a language as the website shows them: media/<prefix>-<shot>-<lang>.jpg, at most 1800 px wide. */
export function exportStills(out, media, prefix, lang) {
  const files = readdirSync(out).filter((f) => f.endsWith(`-${lang}.png`) && !/^(receipt|debug|error)/.test(f));
  for (const f of files) {
    const target = join(media, `${prefix}-${f.replace(/\.png$/, '.jpg')}`);
    const r = spawnSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '75', '-Z', '1800', join(out, f), '--out', target], { encoding: 'utf8' });
    if (r.status !== 0) throw new Error(`sips ${f}: ${r.stderr}`);
  }
  console.log(`${prefix} ${lang}: ${files.length} pictures in ${media}`);
}

// The clubs of a municipality as an Excel file for the CRM's import (Vertrieb -> Import), only those with a website:
// the municipality's own club list, then each club's website (home page and its contact, legal notice, board, about
// and membership pages): its addresses, purpose, kind, the software its site is made with, its board and how many
// members it says it has.
// Polite: one request at a time with a pause, robots.txt respected, an honest user agent, every page fetched once
// (kept in out/cache, so the analysis can be refined without asking the sites again).
// Run: node tools/vereine/crawl.mjs <region> [max clubs]  ->  tools/vereine/out/vereine-<region>.xlsx (regions: sources.mjs)
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildXlsx } from '../../.core/packages/shared/src/xlsx.ts';
import { analyse, decode, isClub, text } from './analyse.mjs';
import { assocDetail, assocList, iwebDetail, iwebList, linksList, REGIONS } from './sources.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const CACHE = join(HERE, 'out', 'cache');
const AGENT = 'ApensumVereinsliste/0.2 (+https://apensum.ch; contact via website)';
const PAUSE_MS = 1500;
const TIMEOUT_MS = 15000;
const MAX_SUBPAGES = 6;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let last = 0;
/** A page (HTML, final address, headers), from the cache or fetched once; null when it cannot be had. */
async function get(url) {
  const file = join(CACHE, `${createHash('sha1').update(url).digest('hex')}.json`);
  try { return JSON.parse(await readFile(file, 'utf8')); } catch { /* not yet */ }
  const wait = last + PAUSE_MS - Date.now();
  if (wait > 0) await sleep(wait);
  last = Date.now();
  let page = null;
  try {
    const res = await fetch(url, { headers: { 'User-Agent': AGENT, Accept: 'text/html' }, redirect: 'follow', signal: AbortSignal.timeout(TIMEOUT_MS) });
    const type = res.headers.get('content-type') ?? '';
    if (res.ok && type.includes('html')) page = { html: await res.text(), url: res.url, headers: Object.fromEntries(res.headers) };
  } catch { /* unreachable */ }
  await mkdir(CACHE, { recursive: true });
  await writeFile(file, JSON.stringify(page));
  return page;
}

const robotsCache = new Map();
/** Whether robots.txt lets every agent (and ours) fetch the path: the `*` group's Disallow lines, simply. */
async function allowed(url) {
  const u = new URL(url);
  if (!robotsCache.has(u.origin)) {
    const rules = [];
    try {
      const res = await fetch(`${u.origin}/robots.txt`, { headers: { 'User-Agent': AGENT }, signal: AbortSignal.timeout(TIMEOUT_MS) });
      if (res.ok) {
        let mine = false;
        for (const raw of (await res.text()).split('\n')) {
          const [k, ...v] = raw.replace(/#.*/, '').trim().split(':');
          const key = k?.toLowerCase();
          const value = v.join(':').trim();
          if (key === 'user-agent') mine = value === '*' || AGENT.toLowerCase().startsWith(value.toLowerCase());
          else if (mine && key === 'disallow' && value) rules.push(value);
        }
      }
    } catch { /* none */ }
    robotsCache.set(u.origin, rules);
  }
  return !robotsCache.get(u.origin).some((r) => u.pathname.startsWith(r));
}

const WORTH = /kontakt|contact|impressum|vorstand|ueber-uns|über uns|about|portrait|porträt|verein|organisation|team|mitglied|membership|wir/;

/** The site's own pages worth a look: contact, legal notice, board, about, membership; the board's first. */
function worthLinks(html, base) {
  const found = [];
  for (const m of html.matchAll(/<a\b[^>]*href="([^"#]+)"[^>]*>([\s\S]*?)<\/a>/gi)) {
    const label = text(m[2]).toLowerCase().slice(0, 60);
    const href = decode(m[1]);
    if (!WORTH.test(`${label} ${href.toLowerCase()}`)) continue;
    try {
      const u = new URL(href, base);
      if (u.origin !== new URL(base).origin || /\.(pdf|jpe?g|png|docx?)$/i.test(u.pathname)) continue;
      u.hash = '';
      if (!found.some((f) => f.href === u.href)) found.push({ href: u.href, rank: /vorstand|board|organisation|team/.test(`${label} ${href}`) ? 0 : /kontakt|contact|impressum/.test(`${label} ${href}`) ? 1 : 2 });
    } catch { /* not a link */ }
  }
  return found.sort((a, b) => a.rank - b.rank).slice(0, MAX_SUBPAGES).map((f) => f.href);
}

async function sitePages(website) {
  if (!website || !(await allowed(website))) return { pages: [], blocked: !!website };
  const home = await get(website);
  if (!home) return { pages: [], blocked: false };
  const pages = [home];
  for (const link of worthLinks(home.html, home.url)) {
    if (link === home.url || !(await allowed(link))) continue;
    const p = await get(link);
    if (p && !pages.some((x) => x.url === p.url)) pages.push(p);
  }
  return { pages, blocked: false };
}

const READERS = { iweb: [iwebList, iwebDetail], assoc: [assocList, assocDetail], links: [linksList, null] };
/** A website's key, to see the same club in two municipalities' lists. */
const siteKey = (u) => { try { const x = new URL(u); return `${x.hostname.replace(/^www\./, '')}${x.pathname.replace(/\/+$/, '')}`.toLowerCase(); } catch { return u; } };

const key = process.argv[2] ?? 'duebendorf';
const region = REGIONS[key];
if (!region) throw new Error(`unknown region ${key}; known: ${Object.keys(REGIONS).join(', ')}`);
const limit = Number(process.argv[3] ?? 0) || Infinity;
const clubs = [];
for (const list of region.lists) {
  const page = await get(list.url);
  const found = page ? READERS[list.kind][0](page.html, page.url, list.gemeinde) : [];
  console.log(`${list.gemeinde}: ${found.length} clubs in its list${page ? '' : ' (list not reachable)'}`);
  clubs.push(...found.map((c) => ({ ...c, kind: list.kind })));
}
const todo = clubs.slice(0, limit);
const rows = [];
const seen = new Map();
let skipped = 0;
let notClubs = 0;
for (const [i, c] of todo.entries()) {
  if (!isClub(c.name)) {
    notClubs++;
    console.log(`${i + 1}/${todo.length} [${c.gemeinde}] ${c.name}: not a club, left out`);
    continue;
  }
  const readDetail = READERS[c.kind][1];
  const d = c.detail && readDetail ? await get(c.detail) : null;
  const club = { ...c, ...(d ? Object.fromEntries(Object.entries(readDetail(d.html)).filter(([k, v]) => v || !c[k])) : {}) };
  if (!club.website) {
    skipped++;
    console.log(`${i + 1}/${todo.length} [${c.gemeinde}] ${c.name}: no website, left out`);
    continue;
  }
  const k = siteKey(club.website);
  if (seen.has(k)) {
    const row = seen.get(k);
    if (!row[0].split(', ').includes(c.gemeinde)) row[0] += `, ${c.gemeinde}`;
    console.log(`${i + 1}/${todo.length} [${c.gemeinde}] ${c.name}: same website as ${row[1]}, joined`);
    continue;
  }
  const site = await sitePages(club.website);
  if (!site.pages.length && !site.blocked) {
    skipped++;
    console.log(`${i + 1}/${todo.length} [${c.gemeinde}] ${c.name}: website not reachable, left out`);
    continue;
  }
  const a = analyse(club, site.pages);
  const row = [c.gemeinde, club.name, club.website, a.email, club.phone, club.zip, club.ort || c.gemeinde, a.kind, a.purpose, a.members, a.membersHint, a.software, a.clubSoftware,
    a.board, club.person, club.email, a.otherEmails, site.blocked ? 'robots.txt' : site.pages.map((p) => p.url).join(' '), club.detail || '(Link in der Gemeindeliste)'];
  seen.set(k, row);
  rows.push(row);
  console.log(`${i + 1}/${todo.length} [${c.gemeinde}] ${club.name}: ${a.kind} | ${a.software || '?'} | ${a.members || '?'} | ${a.email || '—'}`);
}
const columns = [
  { header: 'Gemeinde', kind: 'text', width: 18 },
  { header: 'Firma', kind: 'text', width: 36 }, { header: 'Webseite', kind: 'text', width: 30 }, { header: 'E-Mail', kind: 'text', width: 30 },
  { header: 'Telefon', kind: 'text', width: 15 }, { header: 'PLZ', kind: 'text', width: 6 }, { header: 'Ort', kind: 'text', width: 12 },
  { header: 'Art', kind: 'text', width: 16 }, { header: 'Zweck', kind: 'text', width: 60 },
  { header: 'Mitglieder (ca.)', kind: 'text', width: 12 }, { header: 'Mitglieder: woher', kind: 'text', width: 40 },
  { header: 'Webseite gemacht mit', kind: 'text', width: 18 }, { header: 'Vereinssoftware', kind: 'text', width: 18 },
  { header: 'Vorstand', kind: 'text', width: 60 }, { header: 'Kontaktperson (Gemeindeliste)', kind: 'text', width: 22 },
  { header: 'E-Mail Gemeindeliste', kind: 'text', width: 28 }, { header: 'Weitere E-Mails', kind: 'text', width: 40 },
  { header: 'Gelesen auf', kind: 'text', width: 50 }, { header: 'Quelle', kind: 'text', width: 36 },
];
const out = join(HERE, 'out', `vereine-${key}.xlsx`);
await mkdir(dirname(out), { recursive: true });
await writeFile(out, buildXlsx('Vereine', columns, rows));
console.log(`${rows.length} clubs with a website, ${skipped} left out (no website or not reachable), ${notClubs} not clubs; written: ${out}`);
if (region.missing?.length) console.log(`no club list read: ${region.missing.join(', ')}`);

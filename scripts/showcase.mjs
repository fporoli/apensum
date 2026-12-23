#!/usr/bin/env node
// Apensum's showcase organizations for any instance, prod included (the core's docs/dev/PRODUCT.md "Showcase seeds"):
// the demo seed's Acme, Globx, Social, Assess, Vendo, Acme DE and Social DE, made from the core's seed and the modules' seeds (.core, as
// core:setup left it) into product/seeds/showcase.sql, loaded by the VPS action `showcase` (confirmation SHOWCASE <environment>).
//
//   node scripts/showcase.mjs [--audit]   # writes the file, and adds new passwords to product/seeds/showcase-passwords.txt
//                                         # (ignored: keep it elsewhere, then delete it); --audit lists the statements that
//                                         # change existing rows
//
// What changes on the way:
// - Own ids: every id the seeds make gets other first eight hex digits (one fixed mapping, so ids put together from a
//   prefix still match), so the demo's own clean-up (`drop-seed-demo`, by the seed's fixed ids) never takes them; ids
//   the migrations make (reference data) stay.
// - Every address goes to a reserved domain (`acme.com` -> `acme.example`; their mail only to MAIL_REDIRECT).
// - New random passwords (only their bcrypt hashes go into the file; an instance keeps the first it got); a user the
//   file had before keeps its hash, so a new file after a seed's change gives out no new passwords.
// - Out: the login screen's demo accounts, the demo invitation (its token is published), and the ERP's Wohnwerk.
// - The seed's steps over every organization are narrowed to these.
import { createRequire } from 'node:module';
import { createHash, randomBytes } from 'node:crypto';
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const core = join(root, '.core');
const bcrypt = createRequire(join(core, 'package.json'))('bcryptjs');
const audit = process.argv.includes('--audit');

// The seeds in the order db:seed runs them (infra/postgres/run-seed.mjs: plugins after those they require); the ERP's
// is only Wohnwerk, the notes example is not one of Apensum's modules.
const LEAVE_OUT = new Set(['erp', 'notes', 'sitechat']);
const { inPluginOrder } = await import(join(core, 'packages/shared/src/pluginApi.ts'));
const plugins = inPluginOrder(readdirSync(join(core, 'plugins'))
  .filter((id) => !LEAVE_OUT.has(id) && existsSync(join(core, 'plugins', id, 'package.json')))
  .map((id) => ({ id, manifest: JSON.parse(readFileSync(join(core, 'plugins', id, 'package.json'), 'utf8')).apensum }))
  .filter((p) => p.manifest)).map((p) => p.id).filter((id) => existsSync(join(core, 'plugins', id, 'seed.sql')));
const files = [['core', 'infra/postgres/seeds/seed.sql'], ...plugins.map((id) => [id, `plugins/${id}/seed.sql`])];

// ---------------------------------------------------------------- statements
/** The statements of a file, each with the comments before it: split at `;` outside quotes, dollar quotes and comments. */
function statements(text) {
  const out = [];
  let start = 0, i = 0, dollar = null;
  while (i < text.length) {
    if (dollar) { if (text.startsWith(dollar, i)) { i += dollar.length; dollar = null; } else i++; continue; }
    const c = text[i];
    if (c === '-' && text[i + 1] === '-') { const e = text.indexOf('\n', i); i = e < 0 ? text.length : e; continue; }
    if (c === "'") { i++; while (i < text.length) { if (text[i] === "'" && text[i + 1] === "'") i += 2; else if (text[i] === "'") break; else i++; } i++; continue; }
    if (c === '"') { const e = text.indexOf('"', i + 1); i = e + 1; continue; }
    if (c === '$') { const m = /^\$[A-Za-z_]*\$/.exec(text.slice(i, i + 40)); if (m) { dollar = m[0]; i += m[0].length; continue; } }
    if (c === ';') { out.push(text.slice(start, i + 1)); start = i + 1; }
    i++;
  }
  const rest = text.slice(start);
  if (rest.trim()) out.push(rest);
  return out;
}
/** A statement without its comments, for the checks. */
const code = (s) => s.split('\n').filter((l) => !/^\s*--/.test(l)).join('\n').trim();

// ---------------------------------------------------------------- ids
const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g;
const changelogs = [join(core, 'infra/liquibase/changelog'), ...readdirSync(join(core, 'plugins')).map((id) => join(core, 'plugins', id, 'changelog'))]
  .filter(existsSync).flatMap((d) => readdirSync(d).map((f) => readFileSync(join(d, f), 'utf8')));
const fixed = new Set(changelogs.flatMap((t) => t.toLowerCase().match(UUID) ?? []));
const heads = new Map();
const head = (h) => {
  if (!heads.has(h)) {
    let n = 0, next;
    do next = createHash('sha256').update(`apensum-showcase:${h}:${n++}`).digest('hex').slice(0, 8);
    while ([...heads.values()].includes(next) || next === h);
    heads.set(h, next);
  }
  return heads.get(h);
};
/** Every id the seed makes with other first eight hex digits: whole ids (not the migrations') and prefixes put together with `||`. */
function ownIds(text) {
  return text
    .replace(UUID, (u) => (fixed.has(u) ? u : head(u.slice(0, 8)) + u.slice(8)))
    .replace(/'([0-9a-f]{8})(-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{0,11})'(\s*\|\|)/g, (_m, h, rest, op) => `'${head(h)}${rest}'${op}`);
}

// ---------------------------------------------------------------- the seeds, statement by statement
const ORGS = ['aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', '5c5c5c5c-5c5c-5c5c-5c5c-5c5c5c5c5c5c',
  'a55e55a5-0000-4000-8000-000000000000', '5a1e5000-0000-4000-8000-000000000000',
  'acde0000-0000-4000-8000-000000000000', '5cde0000-0000-4000-8000-000000000000'];
const orgList = ORGS.map((o) => `'${o}'`).join(', ');
/** The seed's steps over every organization, narrowed to these; each must still be found (else the seed changed). */
const NARROW = [
  { match: /^UPDATE users u SET organization_id = m\.organization_id\s+FROM organization_memberships m\s+WHERE m\.user_id = u\.id AND u\.organization_id IS NULL;$/,
    narrow: (t) => t.replace(/AND u\.organization_id IS NULL;/, `AND u.organization_id IS NULL AND m.organization_id IN (${orgList});`), count: 2 },
  { match: /^UPDATE customers c SET number = n\.next[\s\S]*FROM customers x WHERE x\.number IS NULL\n/,
    narrow: (t) => t.replace(/FROM customers x WHERE x\.number IS NULL\n/, `FROM customers x WHERE x.number IS NULL AND x.organization_id IN (${orgList})\n`) },
  { match: /^UPDATE roles SET translations = '\{"de":"\w+"\}'::jsonb \|\| translations WHERE name = '\w+';$/,
    narrow: (t) => t.replace(/WHERE name = '(\w+)';/, `WHERE name = '$1' AND organization_id IN (${orgList});`), count: 3 },
].map((n) => ({ count: 1, ...n, used: 0 }));
const dropped = [];
const audited = [];
const parts = [];
for (const [name, path] of files) {
  const kept = [];
  for (const s of statements(readFileSync(join(core, path), 'utf8'))) {
    const c = code(s);
    if (/login\.demo_accounts/.test(c) || /dev-invite-/.test(c)) { dropped.push(`${name}: ${c.split('\n')[0].slice(0, 100)}`); continue; }
    let t = s;
    for (const n of NARROW) if (n.match.test(c)) { t = n.narrow(t); n.used++; }
    const after = code(t);
    if (/^(UPDATE|DELETE)\b/i.test(after)) {
      audited.push(`-- ${name}\n${after}`);
      // A statement that changes rows must name what the seed made (an id, a seed_id key, a seed address, these
      // organizations) or work on the seed's own temporary tables: else it could change a customer's rows.
      if (!/[0-9a-f]{8}-[0-9a-f]{4}-|seed_id\(|@[\w-]+\.(com|example)|^(UPDATE|DELETE FROM) seed_\w+/i.test(after)) {
        throw new Error(`${name}: a statement that may change other organizations' rows (narrow it in NARROW):\n${after}`);
      }
    }
    kept.push(t);
  }
  parts.push(`-- ---------------------------------------------------------------- ${path}\n${kept.join('').trim()}`);
}

for (const n of NARROW) if (n.used !== n.count) throw new Error(`NARROW ${n.match}: found ${n.used} times, expected ${n.count}`);

const tail = `-- More than HOSTED_SEAT_LIMIT people (prod: 2) without the license \`core\` would make everything read only.
INSERT INTO organization_licenses (organization_id, module_id)
SELECT o.id, 'core' FROM organizations o WHERE o.id IN (${orgList})
ON CONFLICT DO NOTHING;`;

let sql = [
  "-- Generated by scripts/showcase.mjs from the core's and the modules' seeds: do not edit, run it again.",
  "-- Apensum's showcase organizations Acme, Globx, Social, Assess, Vendo, Acme DE and Social DE (the core's docs/dev/PRODUCT.md \"Showcase seeds\");",
  '-- additive and re-runnable, with ids of their own.',
  '',
  ...parts, '', tail, '',
].join('\n');

// Addresses: every domain that is not reserved becomes <name>.example.
sql = sql.replace(/@([a-z0-9-]+)\.(com|ch|net|org)\b/gi, (_m, n) => `@${n.toLowerCase()}.example`);
const leftover = sql.match(/[\w.+-]+@(?![\w-]+\.example\b)[\w-]+\.[a-z][\w.-]*/gi)?.filter((a) => !/\.(png|svg|jpg)$/i.test(a));
if (leftover?.length) throw new Error(`addresses outside .example: ${[...new Set(leftover)].join(', ')}`);

// Passwords: every bcrypt hash becomes one of a new random password, noted with the id on its line; a user the file
// had before keeps the hash it had there (by its own id), so its password stays.
const out = join(root, 'product/seeds/showcase.sql');
const kept = new Map();
if (existsSync(out)) {
  for (const line of readFileSync(out, 'utf8').split('\n')) {
    const id = line.match(UUID)?.[0], hash = line.match(/'(\$2[ab]\$10\$[./A-Za-z0-9]{53})'/)?.[1];
    if (id && hash && !kept.has(id)) kept.set(id, hash);
  }
}
const passwords = [];
let reused = 0;
sql = sql.split('\n').map((line) => line.replace(/'\$2a\$10\$[./A-Za-z0-9]{53}'/g, () => {
  const before = kept.get(ownIds(line.match(UUID)?.[0] ?? ''));
  if (before) { reused += 1; return `'${before}'`; }
  const pw = randomBytes(12).toString('base64url');
  passwords.push({ id: line.match(UUID)?.[0] ?? '?', pw });
  return `'${bcrypt.hashSync(pw, 10)}'`;
})).join('\n');

// Ids last, so the checks above read the seed's own; the ids the seed makes from keys (seed_id) get another prefix too.
const salt = "md5('worktime3-demo-history:' || key)::uuid";
if (sql.split(salt).length !== 2) throw new Error('pg_temp.seed_id: its definition changed');
sql = sql.replace(salt, "md5('apensum-showcase:' || key)::uuid");
sql = ownIds(sql);
for (const p of passwords) if (p.id !== '?') p.id = ownIds(p.id);
for (const o of ORGS) if (sql.includes(o)) throw new Error(`the seed's id ${o} is still in the file`);
if (/login\.demo_accounts|dev-invite-/.test(sql)) throw new Error('the demo accounts or the demo invitation slipped in');

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, sql);
if (passwords.length) appendFileSync(join(root, 'product/seeds/showcase-passwords.txt'), passwords.map((p) => `${p.id}\t${p.pw}`).join('\n') + '\n');
console.log(`${out}: ${sql.split('\n').length} lines from ${files.map(([n]) => n).join(', ')}.`);
console.log(`Left out: ${dropped.length} statements (demo accounts, the demo invitation).`);
console.log(`Organizations: ${ORGS.map((o) => `${o} -> ${ownIds(o)}`).join(', ')}`);
console.log(`${reused} passwords kept from the file before; ${passwords.length} new ones added to product/seeds/showcase-passwords.txt (by user id; keep them elsewhere).`);
if (audit) console.log(`\n${audited.length} statements that change rows:\n\n${audited.join('\n\n')}`);

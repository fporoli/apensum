// What the generated documents share (scripts/payroll-doc.ts, scripts/accounting-doc.ts, scripts/accounting-de-doc.ts,
// scripts/accounting-at-doc.ts, scripts/worktime-doc.ts, scripts/worktime-at-doc.ts, scripts/worktime-li-doc.ts,
// scripts/club-doc.ts, scripts/billing-doc.ts): writing Markdown, comparing a value written by hand with the
// module's, and running a module's (or some of the core's) own tests.
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export const ROOT = join(__dirname, '..');

export const chf = (x: number) => {
  const [i, d] = Math.abs(x).toFixed(2).split('.');
  return `${x < 0 ? '−' : ''}${i.replace(/\B(?=(\d{3})+(?!\d))/g, '’')}.${d}`;
};
/** An amount as Germany writes it: 1.234,50. */
export const eur = (x: number) => {
  const [i, d] = Math.abs(x).toFixed(2).split('.');
  return `${x < 0 ? '−' : ''}${i.replace(/\B(?=(\d{3})+(?!\d))/g, '.')},${d}`;
};
export const pct = (x: number) => `${x} %`;
export const git = (dir: string, ...a: string[]) => execFileSync('git', ['-C', dir, ...a]).toString().trim();

export interface Check { what: string; why: string; expected: number; actual: number; tolerance?: number }

/** One document: its lines so far and its comparisons; `money` writes the amounts. */
export function createDoc(money: (x: number) => string = chf) {
  const out: string[] = [];
  const results: { ok: boolean; group: string }[] = [];
  const p = (...s: string[]) => { out.push(...s); };
  /** A paragraph: one sentence per line, joined with a backslash. */
  const para = (...sentences: string[]) => p(sentences.join('\\\n'), '');
  const table = (head: string[], rows: (string | number)[][], right: number[] = []) => {
    p(`| ${head.join(' | ')} |`, `| ${head.map((_, i) => (right.includes(i) ? '---:' : '---')).join(' | ')} |`);
    for (const r of rows) p(`| ${r.join(' | ')} |`);
    p('');
  };
  const note = (group: string, ok: boolean) => { results.push({ ok, group }); return ok ? '✓' : '**weicht ab**'; };
  const verdict = (group: string, expected: number, actual: number, tolerance = 0.005) => note(group, Math.abs(expected - actual) <= tolerance);
  const checks = (group: string, rows: Check[]) =>
    table(['Fall', 'Rechnung von Hand', 'erwartet', 'berechnet', ''], rows.map((r) => [r.what, r.why, money(r.expected), money(r.actual), verdict(group, r.expected, r.actual, r.tolerance)]), [2, 3]);
  /** The comparisons per group, for the summary. */
  const summary = () => {
    const groups = [...new Set(results.map((r) => r.group))].map((g) => { const r = results.filter((x) => x.group === g); return { name: g, all: r.length, ok: r.filter((x) => x.ok).length }; });
    return { groups, all: results.length, ok: results.filter((r) => r.ok).length };
  };
  const text = (lines: string[]) => `${lines.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd()}\n`;
  return { out, p, para, table, note, verdict, checks, summary, text };
}

/** Some of the core's own tests (paths from `.core`), as `npm test` runs them: `test/api` through tsx, the packages' through node. */
export function runCoreTests(paths: string[]): { files: { name: string; tests: string[] }[]; pass: number; fail: number } {
  const core = join(ROOT, '.core');
  const files = paths.map((p) => ({ name: p.split('/').pop()!, tests: [...readFileSync(join(core, p), 'utf8').matchAll(/^test\((['"`])(.*?)\1,/gm)].map((m) => m[2]) }));
  const run = (cmd: string, args: string[], group: string[]) => {
    if (!group.length) return '';
    try {
      return execFileSync(cmd, [...args, '--test', ...group.map((p) => join(core, p))], { cwd: join(core, 'apps/api'), env: { PATH: process.env.PATH, HOME: process.env.HOME, NODE_PATH: './node_modules' }, maxBuffer: 1 << 28 }).toString();
    } catch (e) {
      return String((e as { stdout?: Buffer }).stdout ?? '');
    }
  };
  const log = run('npx', ['tsx', '--conditions=source'], paths.filter((p) => p.endsWith('.ts'))) + run(process.execPath, [], paths.filter((p) => p.endsWith('.mjs')));
  const count = (word: string) => [...log.matchAll(new RegExp(`^(?:#|ℹ) ${word} (\\d+)`, 'gm'))].reduce((s, m) => s + Number(m[1]), 0);
  const r = { files, pass: count('pass'), fail: count('fail') };
  if (!r.pass) throw new Error("the core's tests gave no result");
  return r;
}

/** A module's own test suite: run now, counted from node:test's summary; the tests' names per file. */
export function runTests(module: string): { files: { name: string; tests: string[] }[]; pass: number; fail: number } {
  const dir = join(ROOT, '.core/plugins', module, 'test');
  const files = readdirSync(dir).filter((f) => /\.test\.(ts|mjs)$/.test(f)).sort().map((name) => ({
    name, tests: [...readFileSync(join(dir, name), 'utf8').matchAll(/^test\((['"`])(.*?)\1,/gm)].map((m) => m[2]),
  }));
  let log = '';
  try {
    log = execFileSync(process.execPath, ['scripts/plugins.mjs', 'test', module], { cwd: join(ROOT, '.core'), env: { PATH: process.env.PATH, HOME: process.env.HOME }, maxBuffer: 1 << 28 }).toString();
  } catch (e) {
    log = String((e as { stdout?: Buffer }).stdout ?? '');
  }
  const section = new RegExp(`plugin ${module}: \\d+ test files([\\s\\S]*?)(?=\\nplugin [a-z]+: \\d+ test files|$)`).exec(log)?.[1] ?? '';
  const count = (word: string) => [...section.matchAll(new RegExp(`^(?:#|ℹ) ${word} (\\d+)`, 'gm'))].reduce((s, m) => s + Number(m[1]), 0);
  const r = { files, pass: count('pass'), fail: count('fail') };
  if (!r.pass) throw new Error(`the tests of ${module} gave no result`);
  return r;
}

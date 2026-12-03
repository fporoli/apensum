#!/usr/bin/env node
// Apensum is built from the core afundum at the commit core.json names, with its product folder (product/) and its
// modules (core.json "modules"); docs/APENSUM.md "The core". This script keeps those in step.
//
//   node scripts/core.mjs bump [<commit>]   # build on another core commit (default: the core's main): core.json + workflows
//   node scripts/core.mjs check             # do the workflows and the product folder fit core.json's commit? (CI)
//   node scripts/core.mjs modules [--set]   # the modules as PRIVATE_PLUGINS says them; --set writes the repository variable
//
// CORE_SOURCE (a path or URL) fetches the core from there instead of GitHub, e.g. a local afundum with commits not yet pushed.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CORE_JSON = join(ROOT, 'core.json');
const WORKFLOWS = join(ROOT, '.github/workflows');
/** Workflows that are Apensum's own, not callers of the core's. */
const OWN_WORKFLOWS = new Set(['site.yml', 'product.yml']);

export const readCore = () => JSON.parse(readFileSync(CORE_JSON, 'utf8'));
const run = (cmd, args, opts = {}) => execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'], ...opts })?.trim() ?? '';
const source = (core) => process.env.CORE_SOURCE?.trim() || `https://github.com/${core.repository}.git`;

/** The core at `commit` in a scratch folder (only what the given paths need); removed by the caller. */
export function fetchCore(core, commit, paths = ['scripts', '.github', 'packages/shared/src/product.ts']) {
  const dir = mkdtempSync(join(tmpdir(), 'apensum-core-'));
  run('git', ['init', '-q', dir]);
  run('git', ['-C', dir, 'sparse-checkout', 'set', '--no-cone', ...paths]);
  run('git', ['-C', dir, 'fetch', '-q', '--depth', '1', source(core), commit]);
  run('git', ['-C', dir, 'checkout', '-q', 'FETCH_HEAD']);
  return dir;
}

/** The callers the core at `dir` makes for `commit` (file -> text). */
function callersFrom(dir, core, commit) {
  const out = mkdtempSync(join(tmpdir(), 'apensum-callers-'));
  try {
    run('node', [join(dir, 'scripts/product.mjs'), 'workflows', out, commit, core.repository]);
    return Object.fromEntries(readdirSync(out).map((f) => [f, readFileSync(join(out, f), 'utf8')]));
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
}

function bump(commit) {
  const core = readCore();
  const target = commit || run('git', ['ls-remote', source(core), 'refs/heads/main']).split(/\s/)[0];
  const full = /^[0-9a-f]{40}$/.test(target) ? target : null;
  const dir = fetchCore(core, target);
  try {
    const sha = full ?? run('git', ['-C', dir, 'rev-parse', 'HEAD']);
    run('node', [join(dir, 'scripts/product.mjs'), 'check', join(ROOT, 'product')], { stdio: 'inherit' });
    const callers = callersFrom(dir, core, sha);
    if (!Object.keys(callers).length) throw new Error(`the core at ${sha.slice(0, 7)} made no workflows (is it older than products?)`);
    for (const f of readdirSync(WORKFLOWS)) if (!OWN_WORKFLOWS.has(f) && !callers[f]) rmSync(join(WORKFLOWS, f));
    for (const [f, text] of Object.entries(callers)) writeFileSync(join(WORKFLOWS, f), text);
    writeFileSync(CORE_JSON, `${JSON.stringify({ ...core, commit: sha }, null, 2)}\n`);
    console.log(`core.json and ${Object.keys(callers).length} workflows: ${core.repository}@${sha.slice(0, 7)} (was ${core.commit.slice(0, 7)}).`);
    console.log('Then: npm run core:setup (your .core), test, commit.');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** What doesn't fit core.json's commit (empty: all fits). */
export function check() {
  const core = readCore();
  const problems = [];
  if (!/^[0-9a-f]{40}$/.test(core.commit)) problems.push(`core.json: commit "${core.commit}" is not a full commit id`);
  const dir = fetchCore(core, core.commit);
  try {
    try {
      run('node', [join(dir, 'scripts/product.mjs'), 'check', join(ROOT, 'product')]);
    } catch {
      problems.push(`product/ does not fit the core at ${core.commit.slice(0, 7)} (node .core/scripts/product.mjs check product)`);
    }
    const callers = callersFrom(dir, core, core.commit);
    if (!Object.keys(callers).length) problems.push(`the core at ${core.commit.slice(0, 7)} made no workflows`);
    for (const [f, text] of Object.entries(callers)) {
      const file = join(WORKFLOWS, f);
      if (!existsSync(file)) problems.push(`.github/workflows/${f} is missing`);
      else if (readFileSync(file, 'utf8') !== text) problems.push(`.github/workflows/${f} is not what the core at ${core.commit.slice(0, 7)} makes`);
    }
    for (const f of readdirSync(WORKFLOWS)) {
      if (!OWN_WORKFLOWS.has(f) && !callers[f]) problems.push(`.github/workflows/${f} calls nothing of the core`);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  return problems;
}

/** The modules as the workflows' PRIVATE_PLUGINS variable says them: `<id>=<owner>/<repo>[@<ref>]`. */
export const modulesLine = (core = readCore()) => Object.entries(core.modules).map(([id, repo]) => `${id}=${repo}`).join(' ');

const COMMANDS = {
  bump: ([commit]) => bump(commit),
  check: () => {
    const problems = check();
    if (problems.length) {
      console.error(`${problems.join('\n')}\nnpm run core:bump -- <commit> makes them again.`);
      process.exit(1);
    }
    console.log(`The workflows and product/ fit the core at ${readCore().commit.slice(0, 7)}.`);
  },
  modules: ([flag]) => {
    const line = modulesLine();
    if (flag === '--set') {
      run('gh', ['variable', 'set', 'PRIVATE_PLUGINS', '--body', line], { cwd: ROOT, stdio: 'inherit' });
      console.log(`PRIVATE_PLUGINS = ${line}`);
    } else console.log(line);
  },
};

if (resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url)) {
  const [cmd, ...args] = process.argv.slice(2);
  if (!COMMANDS[cmd]) {
    console.error(`usage: node scripts/core.mjs <${Object.keys(COMMANDS).join('|')}> ...`);
    process.exit(2);
  }
  try {
    await COMMANDS[cmd](args);
  } catch (e) {
    console.error(e instanceof Error ? e.message : e);
    process.exit(1);
  }
}

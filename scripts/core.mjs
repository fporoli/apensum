#!/usr/bin/env node
// Apensum is built from the core afundum at the commit core.json names, with its product folder (product/) and its
// modules (core.json "modules"); docs/APENSUM.md "The core". This script keeps those in step.
//
//   node scripts/core.mjs bump [<commit>]   # build on another core commit (default: the core's main): core.json + workflows
//   node scripts/core.mjs check             # do the workflows and the product folder fit core.json's commit? (CI)
//   node scripts/core.mjs modules [--set]   # the modules as PRIVATE_PLUGINS says them; --set writes the repository variable
//   node scripts/core.mjs setup [--no-install]  # .core: the core at core.json's commit, product/ applied, the modules in
//                                              # its plugins/ (cloned, or pulled when clean), .env.dev/.env.local linked,
//                                              # npm install; .vscode from the core's; apensum.code-workspace
//   node scripts/core.mjs run <script> [args]  # the core's npm script in .core, as Apensum's (PRODUCT_ROOT; npm run dev:up, ...)
//
// CORE_SOURCE (a path or URL) fetches the core from there instead of GitHub, e.g. a local afundum with commits not yet pushed.
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import { EOL, tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CORE_JSON = join(ROOT, 'core.json');
const WORKFLOWS = join(ROOT, '.github/workflows');
/** Workflows that are Apensum's own, not callers of the core's. */
const OWN_WORKFLOWS = new Set(['site.yml', 'product.yml']);
/** The core's checkout (ignored here). */
export const CORE = join(ROOT, '.core');
const ENVIRONMENTS = ['dev', 'local'];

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

const tryRun = (cmd, args, opts = {}) => { try { return run(cmd, args, opts); } catch { return null; } };
const coreGit = (...args) => run('git', ['-C', CORE, ...args]);

/** .core at core.json's commit (cloned when missing); a core with uncommitted changes is left where it is. */
function checkoutCore(core) {
  const github = `https://github.com/${core.repository}.git`;
  if (!existsSync(join(CORE, '.git'))) {
    console.log(`Cloning ${core.repository} into .core ...`);
    run('git', ['clone', '-q', github, CORE], { stdio: 'inherit' });
  }
  const head = coreGit('rev-parse', 'HEAD');
  if (head === core.commit) return;
  if (coreGit('status', '--porcelain', '--untracked-files=no')) {
    console.warn(`.core has uncommitted changes at ${head.slice(0, 7)}: left there (core.json says ${core.commit.slice(0, 7)}).`);
    return;
  }
  if (tryRun('git', ['-C', CORE, 'cat-file', '-e', `${core.commit}^{commit}`]) === null) {
    tryRun('git', ['-C', CORE, 'fetch', '-q', 'origin']);
    if (process.env.CORE_SOURCE) tryRun('git', ['-C', CORE, 'fetch', '-q', process.env.CORE_SOURCE, core.commit]);
  }
  // The product's files are skip-worktree there: put the core's back so the checkout can change them.
  if (existsSync(join(CORE, 'scripts/product.mjs'))) tryRun('node', [join(CORE, 'scripts/product.mjs'), 'restore']);
  coreGit('checkout', '-q', '--detach', core.commit);
  console.log(`.core: ${core.repository}@${core.commit.slice(0, 7)} (was ${head.slice(0, 7)}).`);
}

function warnIfSymlinksDisabled() {
  if (process.platform !== 'win32') return;
  const setting = tryRun('git', ['-C', CORE, 'config', '--bool', '--get', 'core.symlinks']);
  if (setting === 'true') return;
  console.warn(`Note: Git core.symlinks is ${setting ?? 'unset'} in .core. On Windows, tracked symlinks may be checked out as plain files; enable it for this checkout with "git -C .core config core.symlinks true", and for future clones with "git config --global core.symlinks true".`);
}

/** .env.dev / .env.local here (from the examples when missing), linked into .core where the core's scripts read them. */
function linkEnvironments() {
  for (const env of ENVIRONMENTS) {
    const own = join(ROOT, `.env.${env}`);
    if (!existsSync(own)) {
      copyFileSync(join(ROOT, `env.example.${env}.cfg`), own);
      console.log(`.env.${env} made from env.example.${env}.cfg.`);
    }
    const link = join(CORE, `.env.${env}`);
    let stat = null;
    try { stat = lstatSync(link); } catch { /* none yet */ }
    if (stat && !stat.isSymbolicLink()) { console.warn(`.core/.env.${env} is a file of its own: left as it is (Apensum's is .env.${env}).`); continue; }
    if (stat) rmSync(link);
    symlinkSync(`../.env.${env}`, link);
  }
}

/**
 * An existing module brought up to its branch's upstream: fetched, then fast-forwarded when it is on a branch with an
 * upstream, has no uncommitted changes and no commits of its own; otherwise left where it is, with a note.
 */
function pullModule(id, dir) {
  const git = (...a) => tryRun('git', ['-C', dir, ...a]);
  const leave = (why) => console.warn(`module ${id}: left as it is (${why}).`);
  const branch = git('branch', '--show-current');
  if (!branch) return leave('not on a branch');
  if (git('rev-parse', '--abbrev-ref', '@{u}') === null) return leave(`${branch} has no upstream`);
  if (git('fetch', '-q') === null) return leave('fetch failed');
  if (git('status', '--porcelain')) return leave('uncommitted changes');
  const behind = Number(git('rev-list', '--count', 'HEAD..@{u}') ?? 0);
  const ahead = Number(git('rev-list', '--count', '@{u}..HEAD') ?? 0);
  if (ahead) return leave(`${ahead} commit${ahead === 1 ? '' : 's'} not pushed${behind ? `, ${behind} behind` : ''}`);
  if (!behind) return;
  if (git('merge', '-q', '--ff-only', '@{u}') === null) return leave('fast-forward failed');
  console.log(`module ${id}: ${behind} commit${behind === 1 ? '' : 's'} pulled (${git('log', '-1', '--format=%h')}).`);
}

/** The modules in .core/plugins/<id>: cloned when missing (sitechat, a branch of this repository: a worktree), else pulled. */
function cloneModules(core) {
  const own = tryRun('git', ['-C', ROOT, 'remote', 'get-url', 'origin']) ?? '';
  for (const [id, spec] of Object.entries(core.modules)) {
    const dir = join(CORE, 'plugins', id);
    if (existsSync(dir)) {
      pullModule(id, dir);
      continue;
    }
    const [repo, ref] = spec.split('@');
    if (ref && own.replace(/\.git$/, '').endsWith(repo)) {
      if (tryRun('git', ['-C', ROOT, 'rev-parse', '--verify', '-q', `refs/heads/${ref}`]) === null) run('git', ['-C', ROOT, 'fetch', '-q', 'origin', `${ref}:${ref}`]);
      run('git', ['-C', ROOT, 'worktree', 'add', '-q', dir, ref], { stdio: 'inherit' });
    } else {
      run('gh', ['repo', 'clone', repo, dir, '--', '-q', ...(ref ? ['--branch', ref] : [])], { stdio: 'inherit' });
    }
    console.log(`module ${id}: ${spec}`);
  }
}

/** Apensum's .vscode from the core's: the same launches and tasks, in .core, on Apensum's ports. */
function vscode() {
  const ports = (file) => (existsSync(file) ? parseEnv(readFileSync(file, 'utf8')) : {});
  let launch = readFileSync(join(CORE, '.vscode/launch.json'), 'utf8').replaceAll('${workspaceFolder}', '${workspaceFolder}/.core');
  for (const env of ENVIRONMENTS) {
    const core = ports(join(CORE, `env.example.${env}.cfg`)).WEB_PORT;
    const own = ports(join(ROOT, `.env.${env}`)).WEB_PORT ?? ports(join(ROOT, `env.example.${env}.cfg`)).WEB_PORT;
    if (core && own) launch = launch.replaceAll(`localhost:${core}`, `localhost:${own}`);
  }
  launch = launch.replace(/ \((?:afundum|the core)'s (dev|local), N=\d\)/g, '');
  const tasks = readFileSync(join(CORE, '.vscode/tasks.json'), 'utf8')
    .replace('"version": "2.0.0",', '"version": "2.0.0",\n  // The core\'s tasks, run in .core (npm run core:setup makes this file from .core/.vscode/tasks.json).\n  "options": { "cwd": "${workspaceFolder}/.core", "env": { "PRODUCT_ROOT": "${workspaceFolder}" } },');
  mkdirSync(join(ROOT, '.vscode'), { recursive: true });
  writeFileSync(join(ROOT, '.vscode/launch.json'), `// Made by npm run core:setup from .core/.vscode/launch.json (Apensum's ports from .env.dev / .env.local).\n${launch}`.replace(/\r?\n/g, EOL));
  writeFileSync(join(ROOT, '.vscode/tasks.json'), tasks.replace(/\r?\n/g, EOL));
}

function setup(args) {
  const core = readCore();
  checkoutCore(core);
  warnIfSymlinksDisabled();
  run('node', [join(CORE, 'scripts/product.mjs'), 'apply', join(ROOT, 'product')], { stdio: 'inherit' });
  linkEnvironments();
  cloneModules(core);
  if (!args.includes('--no-install')) {
    const opts = { cwd: CORE, stdio: 'inherit' };
    if (process.platform === 'win32') run('npm install --no-audit --no-fund', [], { ...opts, shell: true });
    else run('npm', ['install', '--no-audit', '--no-fund'], opts);
  }
  vscode();
  workspace(core);
  console.log(`\n.core is ready: ${core.repository}@${coreGit('rev-parse', '--short', 'HEAD')} with Apensum's product and ${Object.keys(core.modules).length} modules.`);
}

/**
 * apensum.code-workspace (ignored: each person's own): this repository, .core and every module in .core/plugins as
 * folders of one VS Code window, so Source Control shows each repository (.core is ignored here, and VS Code does not
 * open repositories in ignored folders by itself). Made when missing; else only its folders are brought up to date.
 */
function workspace(core) {
  const file = join(ROOT, 'apensum.code-workspace');
  const modules = Object.keys(core.modules).filter((id) => existsSync(join(CORE, 'plugins', id))).sort();
  const folders = [{ name: 'apensum', path: '.' }, { name: 'core', path: '.core' }, ...modules.map((id) => ({ name: id, path: `.core/plugins/${id}` }))];
  let ws = { folders, settings: {} };
  if (existsSync(file)) {
    try { ws = { ...JSON.parse(readFileSync(file, 'utf8')), folders }; } catch { console.warn('Note: apensum.code-workspace is not plain JSON: left as it is.'); return; }
  }
  writeFileSync(file, `${JSON.stringify(ws, null, 2)}\n`.replace(/\r?\n/g, EOL));
}

/** The core's npm script in .core, as Apensum's: PRODUCT_ROOT makes `stack` push, build and deploy this repository. */
function runScript([script, ...args]) {
  if (!script) throw new Error('usage: node scripts/core.mjs run <script> [args...]');
  if (!existsSync(join(CORE, 'package.json'))) throw new Error('No .core yet: npm run core:setup');
  const core = readCore();
  const head = coreGit('rev-parse', 'HEAD');
  if (head !== core.commit) console.warn(`Note: .core is at ${head.slice(0, 7)}, core.json says ${core.commit.slice(0, 7)} (npm run core:setup).`);
  if (!existsSync(join(CORE, '.product-applied'))) console.warn("Note: Apensum's product is not applied in .core (npm run core:setup).");
  const r = spawnSync('npm', ['run', script, ...(args.length ? ['--', ...args] : [])], {
    cwd: CORE, stdio: 'inherit', env: { ...process.env, PRODUCT_ROOT: ROOT }, shell: process.platform === 'win32',
  });
  process.exit(r.status ?? 1);
}

const COMMANDS = {
  setup,
  run: runScript,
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

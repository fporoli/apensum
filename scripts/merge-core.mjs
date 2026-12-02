#!/usr/bin/env node
// Merges the core (afundum) into Apensum and keeps what is Apensum's own (docs/apensum/README.md "The paths Apensum owns").
//
//   node scripts/merge-core.mjs [<ref>] [--base <commit>]
//
// <ref> is the core's commit to merge (default afundum/main, after `git fetch afundum`; remote
// https://github.com/fporoli/afundum). --base names the merge base where git finds none (the first merge: the
// Apensum commit afundum was copied from). The merge is left uncommitted: check the rest, build, test, then
// `git commit` (it records the core's commit as the second parent).
//
// The rules:
// - OWNED: Apensum's version, whatever the core did to it (files the core added there are removed).
// - OURS_ON_CONFLICT: the core's changes come in, a conflicting part keeps Apensum's (the ports of environments 1 and 2).
// - The core's docs and CLAUDE.md are the core's; CLAUDE.md gets the import of docs/apensum/CLAUDE.md at its end.
// - package-lock.json is made again from package.json.
// Everything else merges as git merges it; what is left in conflict is listed at the end.
import { execFileSync, spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OWNED = [
  'README.md', 'docs/apensum', 'docs/dev/WEBSITE.md',
  'packages/shared/src/product.ts', 'apps/web/src/ProductMark.tsx',
  'apps/web/public/favicon.svg', 'apps/web/public/icons', 'apps/web/public/manifest.webmanifest',
  'env.example.dev.cfg', 'env.example.local.cfg', '.vscode/launch.json', 'infra/dex/private.example.yaml.tpl',
  'apps/site', '.github/workflows/site.yml', 'infra/site', 'scripts/site-deploy.mjs',
  'plugins/sitechat', 'scripts/merge-core.mjs',
  // The Whale test simulation with the modules' parts, until it asks the plugins as the demo company does.
  'test/simulation/life.cjs',
];
const OURS_ON_CONFLICT = [
  'compose/docker-compose.dev.yml', 'compose/docker-compose.local.yml', 'infra/caddy/Caddyfile.local',
  'apps/web/vite.config.ts', 'package.json',
];
const CLAUDE_IMPORT = '\n## Apensum\n\nThis checkout is Apensum, the core with its modules: what Apensum adds or says otherwise is in its own file, imported here.\n\n@docs/apensum/CLAUDE.md\n';

const args = process.argv.slice(2);
const baseAt = args.indexOf('--base');
const base = baseAt >= 0 ? args.splice(baseAt, 2)[1] : null;
const ref = args[0] ?? 'afundum/main';

const git = (...a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1 << 28 });
const gitOk = (...a) => { try { return git(...a); } catch { return null; } };
const root = git('rev-parse', '--show-toplevel').trim();
process.chdir(root);

if (git('status', '--porcelain', '--untracked-files=no').trim()) {
  console.error('The working tree has changes: commit or set them aside first.');
  process.exit(1);
}
const theirs = git('rev-parse', '--verify', `${ref}^{commit}`).trim();

if (base) {
  // git merge has no --merge-base: merge-tree writes the merged tree (conflicts as markers), MERGE_HEAD makes the commit a merge.
  // Exit 1 = conflicts (in the tree as markers), more = failure.
  const r = spawnSync('git', ['merge-tree', '--write-tree', `--merge-base=${base}`, 'HEAD', theirs], { encoding: 'utf8', maxBuffer: 1 << 28 });
  if (r.status !== 0 && r.status !== 1) { console.error(r.stderr); process.exit(1); }
  const tree = r.stdout.split('\n')[0].trim();
  git('read-tree', '-u', '--reset', tree);
  writeFileSync(join(git('rev-parse', '--git-dir').trim(), 'MERGE_HEAD'), `${theirs}\n`);
  writeFileSync(join(git('rev-parse', '--git-dir').trim(), 'MERGE_MSG'), `Merge the core (afundum ${theirs.slice(0, 7)})\n`);
} else {
  gitOk('merge', '--no-commit', '--no-ff', '-m', `Merge the core (afundum ${theirs.slice(0, 7)})`, theirs);
}

const lines = (s) => (s ?? '').split('\n').filter(Boolean);

// OWNED: back to HEAD's.
for (const path of OWNED) {
  const head = new Set(lines(git('ls-tree', '-r', '--name-only', 'HEAD', '--', path)));
  for (const f of lines(git('ls-files', '--', path))) if (!head.has(f)) { git('rm', '-q', '-f', '--', f); console.log(`own: removed ${f}`); }
  if (head.size) git('checkout', 'HEAD', '--', path);
}

// OURS_ON_CONFLICT: each conflicting part keeps HEAD's.
const HUNK = /^<<<<<<< [^\n]*\n([\s\S]*?)^(?:\|\|\|\|\|\|\| [^\n]*\n[\s\S]*?)?^=======\n[\s\S]*?^>>>>>>> [^\n]*\n/gm;
for (const f of OURS_ON_CONFLICT) {
  if (!existsSync(f)) continue;
  const s = readFileSync(f, 'utf8');
  if (!s.includes('<<<<<<< ')) continue;
  writeFileSync(f, s.replace(HUNK, (_, ours) => ours));
  git('add', '--', f);
  console.log(`ports: kept Apensum's parts of ${f}`);
}

// The core's docs and CLAUDE.md.
for (const f of lines(git('ls-tree', '-r', '--name-only', theirs, '--', 'docs', 'CLAUDE.md'))) {
  if (!f.endsWith('.md') || OWNED.some((p) => f === p || f.startsWith(`${p}/`))) continue;
  writeFileSync(f, git('show', `${theirs}:${f}`));
  git('add', '--', f);
}
appendFileSync('CLAUDE.md', CLAUDE_IMPORT);
git('add', '--', 'CLAUDE.md');

// The lock file from package.json.
writeFileSync('package-lock.json', git('show', 'HEAD:package-lock.json'));
execFileSync('npm', ['install', '--package-lock-only', '--no-audit', '--no-fund'], { stdio: 'inherit' });
git('add', '--', 'package-lock.json');

const left = lines(gitOk('grep', '-l', '-E', '^(<<<<<<< |>>>>>>> )', '--', '.', ':!*.md'));
const unmerged = lines(git('diff', '--name-only', '--diff-filter=U'));
const open = [...new Set([...left, ...unmerged])];
console.log(open.length ? `\nStill to resolve:\n${open.map((f) => `  ${f}`).join('\n')}` : '\nNothing left in conflict.');
console.log('Then build, test (npm test, node scripts/plugins.mjs test) and `git commit`.');

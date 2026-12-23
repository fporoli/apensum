# CLAUDE.md (Apensum)

Apensum is the open-source core afundum (`fporoli/afundum`), built at the commit `core.json` names, with this repository's product folder (`product/`), its modules (`core.json` "modules") and its website and instances.\
The core is checked out in `.core/` (`npm run core:setup`; ignored here) with Apensum's product applied and the modules cloned into `.core/plugins/<id>`; the core's `CLAUDE.md`, imported below, holds the rules for everything there.\
This file says only what is Apensum's.

## What is where

- This repository: `product/` (`product.ts`, the installed app's name, the Whale simulation with the modules; the core's `docs/dev/PRODUCT.md`), `core.json`, `apps/site` + `infra/site` (apensum.ch), `env.example.*.cfg` (N=1, 2), `.vscode`, `scripts/core.mjs`, and the workflows: `site.yml` and `product.yml` are Apensum's own, the others call the core's at `core.json`'s commit and are generated (`npm run core:bump`), never edited.
- `.core/`: afundum at that commit.\
  A core change is made in afundum (in `.core` itself, which is a git checkout of afundum, or in a separate one), pushed there, and then taken in with `npm run core:bump -- <commit>`; never copy core files into this repository.
- `.core/plugins/<id>`: the modules, each its own repository (`fporoli/apensum-accounting`, `-billing`, `-expenses`, `-hr`, `-hrplus`, `-roster`, `-sales`, `-club`, `-erp`, `-payroll`, `-whistle`, `-assessment` for `cases`); `notes` is the core's open example; `sitechat` (the website's chatbot) is this repository's branch `sitechat`, checked out there as a worktree.\
  Each module has its own `CLAUDE.md` and `docs/DEV.md`; read them before changing a module, and commit in its repository.
- The product's name, site and texts come from `product/product.ts`; never write "Apensum" into a core file.

## Ports

Apensum's stacks are N=1 (dev: pg 5431, web 3001, API 8001, Dex 8091, Mailpit 1025/8025, stack `apensum-dev`) and N=2 (local: 5432/3002/8002/8092, Mailpit 1026/8026, stack `apensum-local`); afundum's (N=3, 4) run beside them.\
The ports come only from the env files (`.env.dev`, `.env.local` here, linked into `.core`); never hard-code one.

## Deploys

"Deploy" means the modules' repositories and this one, committed and pushed, on a core commit that is pushed to afundum; the images are this repository's (`ghcr.io/fporoli/apensum/*`, tagged with this repository's commit).\
`core.json` "modules" is what `PRIVATE_PLUGINS` must say (`npm run core:modules -- --set`).

## Where Apensum's own things are described

| File | What it covers |
| --- | --- |
| `docs/APENSUM.md` | The product, its instances, licensing, the core and the modules, local development |
| `docs/WEBSITE.md` | apensum.ch: pages, showcases (`story`, `fixed`), clubs, chatbot, contact form, newsletter |
| `.core/plugins/sitechat/README.md` | The website's chatbot and the hand-over to a person |
| `.core/plugins/<id>/docs/DEV.md` | Each module (in its repository); `.core/plugins/cases/docs/ENCRYPTION.md` the dossiers' encryption |

## The core's rules

@.core/CLAUDE.md

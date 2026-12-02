# CLAUDE.md (Apensum's own layer)

Apensum is the core (afundum, github `fporoli/afundum`) plus its modules plus this layer; the core's `CLAUDE.md` holds the rules, this file only what Apensum adds or says otherwise.\
Once the core is merged in (step 6 of the split), the root `CLAUDE.md` is the core's and imports this file (`@docs/apensum/CLAUDE.md`); until then the root `CLAUDE.md` is still Apensum's own and says all of this already.

## The product

Modular Swiss Business Framework & Enterprise Suite: the core's work time, absences and flows, with the modules Assessments (`cases`), Expenses, HR, HR plus, Customer invoicing (`billing`), Reporting office (`whistle`), Shift plan (`roster`) and Notes.\
The product's name, site and texts come from `packages/shared/src/product.ts` and its siblings (the core's `docs/dev/PRODUCT.md`); never write "Apensum" into a file the core owns.\
Core changes are made in afundum and merged in; only the paths of this layer are Apensum's own (`docs/apensum/README.md` lists them).

## Ports

Apensum's stacks are N=1 (dev: pg 5431, web 3001, API 8001, Dex 8091, Mailpit 1025/8025, stack `apensum-dev`) and N=2 (local: 5432/3002/8002/8092, Mailpit 1026/8026, stack `apensum-local`); afundum's (N=3, 4) run beside them.\
The ports still come only from the env files; never hard-code one.

## Modules

The modules are private repositories cloned into `plugins/<id>` (`fporoli/apensum-billing`, `-expenses`, `-hr`, `-hrplus`, `-roster`, `-whistle`, `-assessment` for `cases`); `notes` is the core's open example.\
Each has its own `CLAUDE.md` and `docs/DEV.md` (how the module works); read them before changing a module, and commit in its repository.\
`plugins/sitechat` (the website's chatbot) is Apensum's own and lives in this repository (`.gitignore` keeps it).\
A deploy builds the modules into the images (`PRIVATE_PLUGINS`, `PLUGINS_TOKEN`); "deploy" means the core and every module repository, committed and pushed.

## Where Apensum's own things are described

| File | What it covers |
| --- | --- |
| `docs/apensum/README.md` | The product, its instances, licensing, the paths Apensum owns |
| `docs/dev/WEBSITE.md` | apensum.ch: pages, showcases (`story`, `fixed`), clubs, chatbot, contact form, newsletter |
| `plugins/sitechat/README.md` | The website's chatbot and the hand-over to a person |
| `plugins/<id>/docs/DEV.md` | Each module (in its repository); `plugins/cases/docs/ENCRYPTION.md` the dossiers' encryption |

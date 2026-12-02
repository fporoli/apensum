# Apensum's own layer

Apensum is the open-source core afundum (github `fporoli/afundum`) with its paid modules and this layer: the product's name and look, its website and chatbot, its instances.\
The core's docs (`README.md`, `docs/`, `docs/dev/`) describe how everything works; this folder only what is Apensum's.\
How a product is built on the core, and which files a product owns, is in the core's `docs/dev/PRODUCT.md`.

## The product

**Apensum** is a modular business suite for Swiss organizations: the core's work time (Swiss labor law, ArG), absences, people and flows, with these modules:

| Module | Plugin | Repository |
| --- | --- | --- |
| Assessments (Gutachten, dossiers end-to-end encrypted) | `cases` | `fporoli/apensum-assessment` |
| Expenses & receipts (Spesen) | `expenses` | `fporoli/apensum-expenses` |
| HR processes | `hr` | `fporoli/apensum-hr` |
| HR plus (reviews, goals) | `hrplus` | `fporoli/apensum-hrplus` |
| Customer invoicing | `billing` | `fporoli/apensum-billing` |
| Reporting office (whistleblowing) | `whistle` | `fporoli/apensum-whistle` |
| Shift plan | `roster` | `fporoli/apensum-roster` |
| Notes | `notes` | the core's open example |

The modules are private and licensed separately; they are cloned into `plugins/<id>`, and each describes itself in its `docs/DEV.md`.\
An installed module still needs to be switched on for an organization, and a licensed one an operator's license (the core's `docs/dev/MODULES.md`).\
A standard build includes the modules (`PRIVATE_PLUGINS`, cloned with `PLUGINS_TOKEN` in `build-push`); a customer who builds from source needs their source trees or access to their repositories, the core alone is not the whole product.

## Licensing

The core is GNU AGPL-3.0-only; the modules are proprietary.\
Contributions to the core go to afundum under its Contributor License Agreement; a contribution on behalf of an employer needs the employer's agreement too, through the [contact form](https://apensum.ch/de/kontakt/).\
The app's About box names © Fabio Poroli, the licenses and the source (`github.com/fporoli/apensum`, at the API's commit when it is known).

## Instances

| Instance | Web | API | Database (`PG_PORT`, `127.0.0.1` only) |
| --- | --- | --- | --- |
| production | `app.apensum.ch` | `api.apensum.ch` | 5433 |
| preprod | `apppp.apensum.ch` | `apipp.apensum.ch` | 5434 |
| test | | | 5435 |
| demo | `appdemo.apensum.ch` | `apidemo.apensum.ch` | |

The live demo (`appdemo.apensum.ch`, installable as an app) offers one-click logins on its login page (Admin, Manager Marta, HR User Ulla, User Ueli, Team Lead Marco, Finance Fido, Super, Verein Social) and is reset on a schedule (the core's `docs/dev/ENVIRONMENTS.md`).\
Locally Apensum's stacks are N=1 (dev) and N=2 (local), so afundum's (3, 4) run beside them; Mailpit is on 1025/8025 (dev) and 1026/8026 (local).

UptimeRobot (set up 2026-11-26, on the operator address, alerts by mail and push) checks every 5 minutes by HTTP status: production's `api.apensum.ch/api/v1/health/db` and `app.apensum.ch`, the website `apensum.ch`, the demo's `appdemo.apensum.ch` (its web app only: the demo's API is away for a minute at each scheduled reset) and `apidemo.apensum.ch/api/v1/health/db`, which stands in for preprod's server; test and the website's preview are left to `monitor.yml`.

## The website and its chatbot

apensum.ch (`apps/site`, 4 languages, showcases, clubs, support articles) is described in `docs/dev/WEBSITE.md`, its deploy (`npm run site:deploy`, preview `wwwpp.apensum.ch`) in the core's `docs/OPERATIONS.md` "Website".\
Its chatbot is the plugin `plugins/sitechat` (in this repository): questions answered from the website's texts and the docs, and "Talk to a person", which hands the conversation to the operators as a support conversation (`plugins/sitechat/README.md`).

## Merging the core

`node scripts/merge-core.mjs [<ref>]` merges afundum (remote `afundum`, `https://github.com/fporoli/afundum`; default `afundum/main` after `git fetch afundum`) and leaves the merge uncommitted.\
It keeps Apensum's version of the paths Apensum owns (`OWNED` in the script: the product files the core's `docs/dev/PRODUCT.md` lists, the website, `plugins/sitechat`, `docs/apensum`, the Whale test simulation `test/simulation/life.cjs` until it asks the plugins), keeps Apensum's ports where the core's local environment files conflict, takes the core's docs and `CLAUDE.md` (adding `@docs/apensum/CLAUDE.md` at its end) and makes `package-lock.json` again.\
What is left in conflict it lists; then build, test (`npm test`, `node scripts/plugins.mjs test`) and commit.\
Core changes are made in afundum and merged in, never here: a change to a core file here comes back as a conflict.

The first merge (2026-12-02) had no common history: afundum was copied from Apensum's `4d55946`, given as `--base`.

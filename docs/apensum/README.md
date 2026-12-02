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

## The paths Apensum owns

A merge of afundum keeps Apensum's version of these (the core's `docs/dev/PRODUCT.md` lists the product files every product has):

- the product files: `packages/shared/src/product.ts`, `apps/web/src/ProductMark.tsx`, the icons and manifest, `README.md`, the env examples and `.vscode/launch.json`;
- the website: `apps/site/`, `.github/workflows/site.yml`, `infra/site/`, `scripts/site-deploy.mjs`, `docs/dev/WEBSITE.md`;
- `plugins/sitechat/` and `docs/apensum/`;
- `CLAUDE.md`: the core's, with `@docs/apensum/CLAUDE.md` added at its end.

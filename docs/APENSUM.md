# Apensum

Apensum is the open-source core afundum (github `fporoli/afundum`) with its paid modules and what this repository holds: the product's name, its website and chatbot, its instances.\
The core's docs (`.core/README.md`, `.core/docs/`) describe how everything works; this file only what is Apensum's.\
How a product is built on the core is in the core's `docs/dev/PRODUCT.md`.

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
| Sales (Vertrieb): leads, pipeline, next steps, CSV import | `sales` | `fporoli/apensum-sales` |
| Shift plan | `roster` | `fporoli/apensum-roster` |
| Accounting: the double-entry books (SME chart, OR closing, VAT at flat rates), the licensed module with its page, into which billing and expenses book; the club requires it and shows its books in the cash book | `accounting` | `fporoli/apensum-accounting` |
| Club (Verein): member register, fees and QR bills, payments, reminders, sign-up form, cash book, mailings, helper hours | `club` | `fporoli/apensum-club` |
| ERP (Warenwirtschaft): products with bills of materials, stock, orders, purchases, delivery planning | `erp` | `fporoli/apensum-erp` |
| Payroll (Lohn, Switzerland): each person's pay data, wage types, social insurances and pension plans; runs, payslips and salary certificates step by step | `payroll` | `fporoli/apensum-payroll` |
| Notes | `notes` | the core's open example |

The modules are private and licensed separately; they are cloned into the core's `plugins/<id>` (`core.json` "modules"), and each describes itself in its `docs/DEV.md`.\
An installed module still needs to be switched on for an organization, and a licensed one an operator's license (the core's `docs/dev/MODULES.md`).\
A standard build includes the modules (`PRIVATE_PLUGINS`, the same list as `core.json`, cloned with `PLUGINS_TOKEN` in `build-push`); a customer who builds from source needs their source trees or access to their repositories, the core alone is not the whole product.

## Licensing

The core is GNU AGPL-3.0-only; the modules are proprietary.\
Contributions to the core go to afundum under its Contributor License Agreement; a contribution on behalf of an employer needs the employer's agreement too, through afundum's corporate version of the agreement (the core's `CONTRIBUTING.md`: info@afundum.com).\
The app's About box names © Fabio Poroli, the licenses and the source (`github.com/fporoli/apensum`, at the API's commit when it is known).

## Backup and restore

The core's model (`.core/docs/dev/BACKUP.md`, decided 2026-12-15) applied to Apensum's offer:

- Every organization is backed up on its own every hour from 5 in the morning to midnight and once at night (with each of the instance's backups, `backup.yml`; since 2026-12-15), only its rows through Row-Level Security, kept like the instance's backups (48 hours, 7 days, 4 weeks, 12 months); a deleted organization's are gone after the 12 months, as terms 8.3 say.
- Clubs, companies and assessors alike: everything of theirs is in it, what is encrypted end to end (cases, confidential HR documents) as ciphertext with its wrapped keys, which Apensum cannot read.
- Taking things back is the customer's: Apensum loads the backup of the time they name beside their data (`backup.yml` `orgload`), and whoever may edit a kind for everyone takes back single things (a project, a flow, a case, HR data, the club's records) under Organization settings, with their old ids, only what is missing today, never overwriting (the core's steps 2 to 4, built).\
  Not yet taken back this way: a person's times of a period, the documents' files, the roster, expenses and whistle (the core's `docs/dev/BACKUP.md` "Steps"); for these terms 5.3 hold: Apensum restores the whole installation and gives single data from a backup on request, by effort: on request `prodcopy` holds the customer's organization alone from a backup of the time they name, for 7 days, and its owners open it from apensum.ch's app (Organization settings, Kopie zum Nachschauen) with a ticket, SSO accounts too (`npm run instance:copy -- org prodcopy --org <id> [--backup <stamp>]`, the core's docs/OPERATIONS.md "A copy of one organization").
- Apensum answers for the backups, that a time can be loaded within the time the terms will name, and for the loss of the server (the whole instance from the instance backup, the core's docs/OPERATIONS.md "Moving an instance to another server").
- Open: the time to load and its price, the terms' and the data processing agreement's new wording (the core's step 5).

## Instances

| Instance | Server | Web | API | Database (`PG_PORT`, `127.0.0.1` only) |
| --- | --- | --- | --- | --- |
| production | 82.38.64.196 | `app.apensum.ch` | `api.apensum.ch` | 5433 |
| preprod | 82.38.139.17 | `apppp.apensum.ch` | `apipp.apensum.ch` | 5434 |
| test | 82.38.139.17 | `apptest.apensum.ch` | `apitest.apensum.ch` | 5435 |
| demo | 82.38.139.17 | `appdemo.apensum.ch` | `apidemo.apensum.ch` | 5437 |
| prodcopy | 82.38.139.17 | `appcopy.apensum.ch` | `apicopy.apensum.ch` | 5433 |

Production has its server to itself (with the website `apensum.ch` and the organizations' websites at their own domains, `SITES_OWN_DOMAINS=on`); since 2026-12-16 every other instance, the website's preview `wwwpp.apensum.ch` and the scheduler run on 82.38.139.17, whose names have DNS records of their own beside the wildcard `*.apensum.ch` (production's), `*.demo` included.\

The live demo (`appdemo.apensum.ch`, installable as an app) offers one-click logins on its login page and its start page, by group (instance setting `login.demo_accounts`, from the seeds: the company Acme and Admin of Globx, the club Social, the assessors Assess, the sales team Vendo, the joinery Wohnwerk with the ERP) and is reset on a schedule (the core's `docs/dev/ENVIRONMENTS.md`).\
A copy of production on another server (its own GitHub Environment and hostnames, refreshed from prod's newest backup, its mail in its own Mailpit) is made with `npm run instance:copy -- setup <copy> ...` and `refresh <copy>` (the core's `docs/OPERATIONS.md` "A copy of an instance").\
Locally Apensum's stacks are N=1 (dev) and N=2 (local), so afundum's (3, 4) run beside them; Mailpit is on 1025/8025 (dev) and 1026/8026 (local).\
Every instance's mail to the seeds' made-up addresses (Acme, Globx, Social: `acme.com`, `social.com`, `*.example`) goes to `info+<instance>+<local part>+<company>@apensum.ch` (`MAIL_REDIRECT=info+<instance>+{local}+{company}@apensum.ch`, a GitHub Environment variable per instance, in `.env.dev` and `.env.local` for the local stacks; the core's `docs/OPERATIONS.md`), so `admin@acme.com` on test lands as `info+test+admin+acme@apensum.ch`; the logins stay `admin@acme.com` / `admin`.

UptimeRobot (set up 2026-11-26, on the operator address, alerts by mail and push) checks every 5 minutes by HTTP status: production's `api.apensum.ch/api/v1/health/db` and `app.apensum.ch`, the website `apensum.ch`, the demo's `appdemo.apensum.ch` (its web app only: the demo's API is away for a minute at each scheduled reset) and `apidemo.apensum.ch/api/v1/health/db`, which stands in for preprod's server; test and the website's preview are left to `monitor.yml`.

The documents' keys are in Azure Key Vaults `apensum-{prod,demo,pp,test}-keys` (resource group `apensum-keys`, the core's `docs/OPERATIONS.md` "Azure Key Vault"), whose firewalls admit only the servers' addresses: prod's 82.38.64.196 and 82.38.139.17 (the copy `prodcopy` and the scheduler), demo's, pp's and test's only 82.38.139.17.\
A move to another server must add its address to every vault, or uploads and PDFs fail with a key-store error.

## The website and its chatbot

apensum.ch (`apps/site`, 4 languages, showcases, clubs, support articles) is described in `docs/WEBSITE.md`, its deploy (`npm run site:deploy`, preview `wwwpp.apensum.ch`) in the core's `docs/OPERATIONS.md` "Website".\
Its chatbot is the plugin `sitechat`, Apensum's own: it is this repository's branch `sitechat` (the plugin at its root), cloned like a module (`sitechat=fporoli/apensum@sitechat`) and checked out locally as a worktree in `.core/plugins/sitechat`: questions answered from the website's texts and the docs, and "Talk to a person", which hands the conversation to the operators as a support conversation (its `README.md`).

## The core

Apensum is built from afundum at the commit `core.json` names (`"commit"`), with `product/` applied over it (the core's `scripts/product.mjs`) and the modules of `core.json` "modules" in its `plugins/`.\
The workflows other than `site.yml` and `product.yml` call afundum's at that commit (the core's `docs/dev/PRODUCT.md` "A product's repository"); they run here, with this repository's variables, secrets and environments, and build the images `ghcr.io/fporoli/apensum/*` tagged with this repository's commit.\
`product.yml` checks on every push that the workflows and `product/` fit the core's commit and runs the website's tests.

```sh
npm run core:bump                 # build on afundum's main (or: npm run core:bump -- <commit>): core.json and the workflows
npm run core:check                # do the workflows and product/ fit core.json's commit?
npm run core:modules -- --set     # PRIVATE_PLUGINS from core.json "modules"
```

A core change is made in afundum and pushed there; Apensum takes it in with `core:bump`, which only accepts a pushed commit (or one of a local afundum named by `CORE_SOURCE`, to try it before pushing).\
Until 2026-12 this repository was a copy of afundum that merged its changes (`scripts/merge-core.mjs`, removed); its history up to then still holds the core.

## The product folder

`product/` holds the files with which Apensum replaces the core's (the core's `docs/dev/PRODUCT.md` "The product folder"):

- `product.ts`: name Apensum, slug `apensum`, apensum.ch (never change `domain`, `feedUidHost` or `slug` of a running product).
- `public/manifest.webmanifest`: the installed app's name.
- `simulation/life.cjs`: the Whale simulation, with the modules' parts, and **Egalix** (`SIM_COMPANY=egalix`, "Egalix" below).
- `README.md`: a link to the front page (`../README.md`), so the images carry Apensum's, which the chatbot (sitechat) searches with the docs.
- `site/i18n`: a link to the website's texts (`apps/site/src/i18n`), which the chatbot answers from in the image.
- `seeds/showcase.sql`: the showcase organizations **Acme**, **Globx**, **Social**, **Assess** and **Vendo** for any instance, prod too (the core's `docs/dev/PRODUCT.md` "Showcase seeds"), generated by `node scripts/showcase.mjs` from the core's seed and the modules' seeds (the ERP's Wohnwerk left out).\
  On the way the ids get other first eight hex digits (one fixed mapping, so ids put together from a prefix still match; the migrations' ids stay), so the demo's clean-up `drop-seed-demo`, which goes by the seed's fixed ids, never takes them; addresses go to reserved domains (`acme.example`, `social.example`, …: their mail to `MAIL_REDIRECT`, else nowhere); every password is a new random one (only its hash in the file; the script writes them to `product/seeds/showcase-passwords.txt`, ignored by git: keep them elsewhere); the login screen's demo accounts and the demo invitation (its token is published) stay out; the seed's steps over every organization are narrowed to these, and the script stops at any statement that changes rows without naming what the seed made.\
  The vault's passphrases of the Gutachten module (`<name>-cases-demo`) stay as in the demo: the dossiers are made up, and opening them needs the account's password first.\
  Loaded with the `vps.yml` action `showcase` (`gh workflow run vps.yml -f action=showcase -f environment=prod -f confirmation='SHOWCASE prod'`); additive and re-runnable; run the script again after the seeds change (new passwords: an instance keeps the ones it got first).

The mark and icons are the core's.\
The core's `scripts/product.mjs check product` says whether this folder fits a core; `apply` puts it over one (`npm run core:setup` does it for `.core`, the workflows for each build).

## Egalix

Egalix (egalix.com, Fabio's domain; spec 2026-12-04) is a company played by `product/simulation/life.cjs` with `SIM_COMPANY=egalix`: founded 2020, the people of the demo's Acme (same names, roles and short passwords, `alice@egalix.com` / `alice` the founder), who joined one after the other until 2025.\
Nobody leaves; Marco and Marta become leads (Marta of Data & Analytics, a department of 2024), Uma moves to Consulting and back.\
Every department has its leader (the founder until someone takes it: Super then Ulla HR, Fido Finance, Admin IT), and whoever leads one gets the manager role; HR records everyone's weekly schedule from their first day, full time but Uma at 70% (Whale and Dolphin: their first member); the run checks all three.\
Zurich's public holidays (`holidayRegion` ZH) and home office allowed (about a day in five, more on Fridays; Whale and Dolphin the same).\
Ten projects over the years (the internal one and nine planned), crunch weeks now and then (overtime and Überzeit), which HR pays out each quarter or people take as days off, expenses, absences, vacation and Free Flows as at Whale.\
Every month is closed by the 25th of the month after (HR's follow-up on the 22nd at the latest), every year within 50 days; the run checks both.

Unlike Whale it is added to an instance as it is (nothing reset; it refuses when Egalix exists), also on prod, and its mails go to a sink in the simulation's own process (an invitation whose mail fails is refused):

```sh
cd .core && SIM_COMPANY=egalix APENSUM_ROOT=$PWD node scripts/with-env.mjs dev node ../product/simulation/life.cjs dev
```

On a VPS it runs inside the API container as the Whale workflow does it (`docker cp` the file, then `docker exec -e APENSUM_ROOT=/app -e SIM_COMPANY=egalix … node life.cjs vps-<env>`); prod needs `-e SIM_CONFIRM='SIMULATE Egalix on prod'`.

## The documents that show how it computes

`docs/payroll/README.md` (Swiss wages), `docs/accounting/README.md` (Swiss books and VAT), `docs/accounting-de/README.md` (German books: Umsatzsteuer-Voranmeldung, Zusammenfassende Meldung, EÜR, DATEV), `docs/accounting-at/README.md` (Austrian books: Umsatzsteuervoranmeldung, Zusammenfassende Meldung, the files for FinanzOnline) `docs/worktime/README.md` (Swiss working time: the Working Hours Act's checks, Überzeit, public holidays, vacation, balances), `docs/worktime-at/README.md` and `docs/worktime-li/README.md` (the same for Austria and Liechtenstein) `docs/billing/README.md` (customer invoices in Switzerland, Germany and Austria: what the law wants on them, amounts, deposits, e-invoices in KoSIT's official validator, reminders, bookings) and `docs/club/README.md` (a club's fees, payments, reminders, cash book, donations and J+S, in Switzerland and in Germany) are written for fiduciaries, auditors, club treasurers and customers: official examples, cases worked by hand, a sample year with its documents, the tests and the limits.\
They are generated, never edited: `scripts/payroll-doc.ts`, `scripts/accounting-doc.ts`, `scripts/accounting-de-doc.ts`, `scripts/accounting-at-doc.ts`, `scripts/worktime-doc.ts`, `scripts/worktime-at-doc.ts`, `scripts/worktime-li-doc.ts`, `scripts/club-doc.ts` and `scripts/billing-doc.ts` (this one needs Java for the validator) (shared: `scripts/doc-lib.ts`, for working time `scripts/worktime-lib.ts`) take every computed value from the module in `.core/plugins/` (working time: from the core) and every expected one from the script, and show a difference as one.\
Generate them again after a change to the module (from `.core/apps/api`: `NODE_PATH=./node_modules npx tsx --conditions=source ../../../scripts/accounting-doc.ts`).\
The VAT returns' XML is validated against the schemas in the accounting module (`.core/plugins/accounting/test/xsd`): Switzerland's eCH-0217 V2.0.0 and what it imports (www.ech.ch), Austria's U30 and U13 (www.bmf.gv.at).

## Local development

```sh
git clone https://github.com/fporoli/apensum.git && cd apensum
npm run core:setup        # .core: afundum at core.json's commit, product/ applied, the modules, .env files, npm install, .vscode
npm run dev:up && npm run dev:seed && npm run build
npm run dev:api           # http://localhost:8001; npm run dev:web: http://localhost:3001
```

`.core` is a git checkout of afundum (detached at `core.json`'s commit): a core change can be made there, committed on a branch and pushed to afundum (Apensum's replaced files are skip-worktree there and stay out of it), then taken in with `npm run core:bump -- <commit>`.\
A module is changed in `.core/plugins/<id>` and committed in its repository; `sitechat` there is a worktree of this repository's branch `sitechat`.\
`core:setup` leaves a `.core` with uncommitted changes where it is; a module folder that exists it fetches and fast-forwards to its branch's upstream, and leaves as it is (with a note) when it is not on a branch with an upstream, has uncommitted changes or commits not pushed.\
The VS Code launches and tasks (`.vscode`, made by `core:setup` from the core's) run the core's in `.core` with Apensum's ports.\
`core:setup` also makes `apensum.code-workspace` (ignored, each person's own; later runs only bring its folders up to date): this repository, `.core` and each module as folders of one VS Code window, so Source Control shows every repository; open it with File > Open Workspace from File.\
`.vscode/settings.json` (Apensum's own) asks VS Code to look for repositories in `.core` and `.core/plugins` too, for a window with only this folder open.

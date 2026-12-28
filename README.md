# Site chat (Apensum plugin `sitechat`): the chatbot of apensum.ch

The website's chatbot (`apps/site/static/assets/chat.js`) talks to these public endpoints of the API (docs/dev/WEBSITE.md).\
It belongs to Apensum's website, not to the app: no module, no tables, no page, no permission.\
It lives in this repository (`.gitignore` keeps `plugins/sitechat`), not in a repository of its own, and is built and tested with the other plugins (`node scripts/plugins.mjs build|test`).

## The files

| File | What it does |
|---|---|
| `api/index.ts` | `defineApiPlugin`: the controller. |
| `api/site-chat.controller.ts` | `public/chat` (a question), `public/chat/handover` (to a person, kept as a support conversation), `public/chat/support` and `public/chat/support/message` (the visitor's side of that conversation). Only from the website's origins (`CONTACT_SITE_ORIGINS`), rate-limited per IP and per day, every model call through `AiBudgetService` (kind `site_chat`, on the operators' organization). |
| `api/site-chat.ts` | The system prompt, the website's texts as knowledge, the cleaning of the conversation, the hand-over mail (pure, tested). |
| `api/site-chat-docs.ts` | The documentation search (`search_docs`): BM25 over README and the public docs of the core (`CHAT_DOCS`, the backups' docs/dev/BACKUP.md too; never a private module's docs). |
| `test/site-chat.test.ts` | The tests. |

## Where it reads from

The website's texts and the docs are read from the checkout the API runs in: the folder above the plugin that holds `apps/api` (the image's `/app`), or `SITE_CHAT_ROOT`.\
The texts are Apensum's `apps/site/src/i18n/<lang>.mjs`, which Apensum's product folder brings into the core's checkout as `product/site/i18n` (the core's `scripts/product.mjs`); in dev `.env.dev` points `SITE_CHAT_TEXTS` at Apensum's own (`../apps/site/src/i18n`), so a changed text counts at once.\
The knowledge is the texts of the pages about Apensum and its modules (`KNOWLEDGE_KEYS` in `site-chat.ts`: the home page, ERP, CRM, clubs, the showcases, security with the backups, pricing; not menus, forms or legal pages), and the modules' prices from `prices.mjs` in the same folder, written as lines in the website's words (`priceKnowledge`: `nav.<id>`, `modprice.*`), so the chatbot quotes the website's numbers; the system prompt has it quote prices word for word, with unit and year, never calculated, rounded, compared or summarized.\
  Prices are written as `CHF/EUR 1.50`: customers in Switzerland and Liechtenstein pay in francs, all others the same numbers in euros, and the system prompt says so.\
`SITE_CHAT_TEXTS` names another folder for the texts, relative to that root.\
Without the texts the chatbot is off (logged as a warning); without the docs it answers from the website only.

## Talking to a person

"Talk to a person" (`public/chat/handover`) keeps the visitor's name, address and phone and the chatbot conversation as a support conversation of the core (`support.service.ts`, changeset 138 `support_conversations` / `support_messages`, `channel` `website`), the same the assistant's speech bubble opens (the core's `docs/dev/AI.md`).\
The operators get the bell (in the Admin organization), a mail to `CONTACT_EMAIL` with the link and the ntfy push (`operator-push.ts`: that someone wrote and the link, never what).\
The website's chat asks `public/chat/support` with its token every 20 s while the tab is visible (a static site has no socket) and shows the operators' answers; the visitor writes on in the same conversation (`public/chat/support/message`, 20 messages an hour), which opens a closed one again.

# Apensum's product folder

The files with which Apensum replaces the core's (the core's `docs/dev/PRODUCT.md` "The product folder"):

- `product.ts`: name Apensum, slug `apensum`, apensum.ch (never change `domain`, `feedUidHost` or `slug` of a running product).
- `public/manifest.webmanifest`: the installed app's name.
- `simulation/life.cjs`: the Whale simulation, with the modules' parts.
- `site/i18n`: a link to the website's texts (`apps/site/src/i18n`), which the chatbot (sitechat) answers from in the image.

The mark and icons are the core's.
The core's `scripts/product.mjs check product` says whether this folder fits a core; `apply` puts it over one (`npm run core:setup` does it for `.core`, the workflows for each build).

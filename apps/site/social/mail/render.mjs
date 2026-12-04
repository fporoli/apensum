// The mail banner for Apensum (cover.html: logo, slogan, a rising chart), 800×200 and at 2× 1600×400, as JPG.
// From the repo root, after `npm --prefix apps/site/videos install`:
//   node apps/site/social/mail/render.mjs   (writes the JPGs beside this script)
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = dirname(fileURLToPath(import.meta.url));
const require = createRequire(join(DIR, '../../videos/package.json'));
const { chromium } = require('playwright');

const browser = await chromium.launch();
for (const [scale, name] of [[1, 'apensum-mail-cover-800x200'], [2, 'apensum-mail-cover-1600x400']]) {
  const page = await browser.newPage({ viewport: { width: 800, height: 200 }, deviceScaleFactor: scale });
  await page.goto('file://' + join(DIR, 'cover.html'));
  await page.screenshot({ path: join(DIR, `${name}.jpg`), type: 'jpeg', quality: 85, clip: { x: 0, y: 0, width: 800, height: 200 } });
}
await browser.close();

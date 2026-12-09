// The mail banners for Apensum, 800×200 and at 2× 1600×400, as JPG: cover.html (logo, slogan, a rising chart) and
// cover-club.html for clubs ("Ihr Verein in einer App.", members and a paid QR bill).
// From the repo root, after `npm --prefix apps/site/videos install`:
//   node apps/site/social/mail/render.mjs   (writes the JPGs beside this script)
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = dirname(fileURLToPath(import.meta.url));
const require = createRequire(join(DIR, '../../videos/package.json'));
const { chromium } = require('playwright');

const browser = await chromium.launch();
for (const [file, prefix] of [['cover.html', 'apensum-mail-cover'], ['cover-club.html', 'apensum-mail-club']]) {
  for (const [scale, size] of [[1, '800x200'], [2, '1600x400']]) {
    const page = await browser.newPage({ viewport: { width: 800, height: 200 }, deviceScaleFactor: scale });
    await page.goto('file://' + join(DIR, file));
    await page.screenshot({ path: join(DIR, `${prefix}-${size}.jpg`), type: 'jpeg', quality: 85, clip: { x: 0, y: 0, width: 800, height: 200 } });
  }
}
await browser.close();

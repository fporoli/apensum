// The product this checkout builds: its name and addresses, in one place. The core says the product's name only through
// this file (texts through {{product}} / {{productSite}}, which t() fills; code through PRODUCT), so the same core serves
// every product built on it: apensum here (afundum with its modules), afundum with its own copy of this file. A product
// owns this file, ProductMark.tsx, the web app's public/ icons and manifest (docs/dev/PRODUCT.md); a merge of the core
// keeps the product's own ones (scripts/merge-core.mjs, docs/apensum/README.md).
// Never change domain, feedUidHost or slug of a running product: domain and feedUidHost are part of the calendar
// entries' UIDs people's calendars already hold (a change would show every entry twice), and slug names its servers'
// containers, folders and backups.

export const PRODUCT = {
  /** The name, as it stands in texts and mails ("Open in Apensum"). */
  name: 'Apensum',
  /** The deploys' prefix: an instance's containers, folders and backups are `<slug>-<env>` (scripts/product.sh). */
  slug: 'apensum',
  /** The website, where "More about Apensum" leads (VITE_INFO_URL overrides it per instance). */
  website: 'https://www.apensum.ch',
  /** The website's host as shown in texts ("Website apensum.ch"). */
  siteHost: 'apensum.ch',
  /** The mail domain: the UIDs of Termine and module entries (`<uuid>@apensum.ch`, `<module>-<uid>@apensum.ch`). */
  domain: 'apensum.ch',
  /** The host part of the absence feeds' UIDs (`absence-<id>@apensum`). */
  feedUidHost: 'apensum',
  /** The default contact address (EVENTS_MAILBOX, CONTACT_EMAIL override it per instance). */
  mail: 'info@apensum.ch',
  /** Where the source code is (About dialog, AGPL). */
  sourceUrl: 'https://github.com/fporoli/apensum',
} as const;

/** The mail domain as a regular expression's text (the UIDs' patterns in ical.ts and calendar-items.ts). */
export const PRODUCT_DOMAIN_PATTERN = PRODUCT.domain.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The texts' product placeholders with their values: `{{product}}` (the name) and `{{productSite}}` (the site's host). */
export const PRODUCT_VARS: Readonly<Record<string, string>> = { product: PRODUCT.name, productSite: PRODUCT.siteHost };

/** A text with `{{product}}` and `{{productSite}}` filled in; every other placeholder stays as it is. */
export function withProduct(text: string): string {
  return text.includes('{{product') ? text.replace(/\{\{(product|productSite)\}\}/g, (_, k: string) => PRODUCT_VARS[k]) : text;
}

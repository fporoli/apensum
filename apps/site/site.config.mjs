// Settings of the website. The build reads them; the `site` workflow can override the
// SITE_* environment variables. The legal notice (Impressum) needs the operator's name and
// address: a `--strict` build (the deploy) fails while any of the required fields is empty.
export default {
  /** Public hostname, without www (www redirects here). */
  domain: process.env.SITE_DOMAIN || 'apensum.ch',
  /** The live demo (sample data, demo accounts on its login page): every "Demo" button. */
  demoUrl: process.env.SITE_DEMO_URL || 'https://appdemo.apensum.ch',
  /** The app's web address for the "Log in" button; empty hides the button. */
  appUrl: process.env.SITE_APP_URL || '',
  /**
   * The contact form's target: the Apensum API's `public/contact` (it mails the message to
   * CONTACT_EMAIL). Empty = no form, only the e-mail link.
   */
  contactUrl: process.env.SITE_CONTACT_URL || '',
  /** The public source code of the core, afundum (AGPL-3.0): footer, home page and security page. Empty = not mentioned. */
  sourceUrl: process.env.SITE_SOURCE_URL ?? 'https://github.com/fporoli/afundum',
  /** Apensum's own repository (the product on top of afundum, without the private modules): shown beside `sourceUrl`. Empty = not mentioned. */
  productSourceUrl: process.env.SITE_PRODUCT_SOURCE_URL ?? 'https://github.com/fporoli/apensum',
  /** The open-source core Apensum is built on, named on the home, platform and open-source pages and in the footer. Empty = not mentioned. */
  coreUrl: process.env.SITE_CORE_URL ?? 'https://afundum.com',
  /** SECO's page on working-time recording, the source the Working Hours Act page cites. */
  lawSourceUrl: 'https://www.seco.admin.ch/de/arbeitszeiterfassung',
  /** The hosted app's MCP server, for one's own AI client (page `ownai`, support article `ownAi`). */
  mcpUrl: process.env.SITE_MCP_URL || 'https://api.apensum.ch/api/v1/mcp',
  /** Where contact mail goes (mailto links). */
  email: process.env.SITE_EMAIL || 'info@apensum.ch',
  /** Who runs the website and the hosted app (legal notice, terms). */
  operator: {
    /** The person (About us, the legal notice's person responsible when there is a company). */
    name: 'Fabio Poroli',
    /** The company as the commercial register writes it (sole proprietorship, registration applied for 2026-12-11). */
    company: 'Apensum IT by Fabio Poroli Inselmo',
    /** The court's place in the terms: the company's seat. */
    venue: 'Schaffhausen',
    street: 'Im Riet 18',
    /** Postcode and place. */
    city: '8260 Stein am Rhein',
    country: 'Schweiz / Suisse / Svizzera / Switzerland',
    /**
     * Shown only after a click ("Show phone number", static/assets/reveal.js): the page holds it
     * encoded, so crawlers and scrapers reading the HTML don't find it. Empty = no phone anywhere.
     */
    phone: '+41 79 746 30 88',
    /** Optional: someone else responsible for the content. */
    responsible: '',
    /** The UID (CHE-...); empty while the registration is pending (the legal notice and the terms say so). */
    uid: '',
  },
  about: {
    /** Portrait (file in static/assets/). Empty = initials. */
    photo: '/assets/portrait.jpg',
    /** Full profile address, e.g. https://www.linkedin.com/in/... Empty = no link. */
    linkedin: 'https://www.linkedin.com/in/fabioporoli/',
  },
};

export const REQUIRED_OPERATOR_FIELDS = ['name', 'street', 'city'];

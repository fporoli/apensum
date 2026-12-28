import { githubMark, icon, logoMark } from './icons.mjs';

export const LANGS = ['de', 'fr', 'it', 'en'];
export const DEFAULT_LANG = 'de';
export const LOCALES = { de: 'de-CH', fr: 'fr-CH', it: 'it-CH', en: 'en-GB' };
export const LANG_NAMES = { de: 'Deutsch', fr: 'Français', it: 'Italiano', en: 'English' };
/** Pages per language; every page but home has a translated slug (`slug.<page>`). */
export const PAGES = ['home', 'showcases', 'features', 'platform', 'opensource', 'cases', 'kesb', 'story', 'fixed', 'monthly', 'club', 'expenses', 'roster', 'clubs', 'hr', 'hrplus', 'billing', 'accounting', 'payroll', 'sales', 'erp', 'whistle', 'plugins', 'brochures', 'pricing', 'security', 'law', 'ownai', 'support', 'why', 'about', 'references', 'contact', 'news', 'impressum', 'privacy', 'terms'];

const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export function esc(value) {
  return String(value).replace(/[&<>"']/g, (c) => ENTITIES[c]);
}

/**
 * French punctuation as French typesetting has it, so a line never starts with it: a narrow space that does not
 * break before ; ! ? and inside « » (added where the text has none), a space that does not break before :.
 * Only a space before the sign counts, so addresses (https://, ?topic=) and times (19:00) stay as they are.
 */
export function frenchSpaces(s) {
  return s
    .replace(/ ([;!?»])/g, '\u202f$1')
    .replace(/ :/g, '\u00a0:')
    .replace(/« /g, '«\u202f')
    .replace(/«(?=\S)/g, '«\u202f')
    .replace(/(?<=\S)»/g, '\u202f»');
}

/**
 * `t(key, vars)` returns the escaped text, `t.list(key)` an array of escaped lines. A missing key
 * or placeholder throws, so a gap in a dictionary fails the build instead of shipping.
 */
export function translator(dict, lang) {
  const raw = (key) => {
    if (!(key in dict)) throw new Error(`site: missing ${lang} text "${key}"`);
    return dict[key];
  };
  /** French spaces that never break (frenchSpaces), on the text as written, before placeholders are filled. */
  const typo = lang === 'fr' ? frenchSpaces : (s) => s;
  const fill = (s, vars, key) =>
    s.replace(/\{\{(\w+)\}\}/g, (_, k) => {
      if (!vars || !(k in vars)) throw new Error(`site: ${lang} "${key}" needs {{${k}}}`);
      return vars[k];
    });
  const t = (key, vars) => {
    const v = raw(key);
    if (typeof v !== 'string') throw new Error(`site: ${lang} "${key}" is a list`);
    return esc(fill(typo(v), vars, key));
  };
  /** The text as written (not escaped), for JSON that is escaped as a whole (the chatbot's texts). */
  t.raw = (key) => {
    const v = raw(key);
    if (typeof v !== 'string') throw new Error(`site: ${lang} "${key}" is a list`);
    return v;
  };
  t.list = (key, vars) => {
    const v = raw(key);
    if (!Array.isArray(v)) throw new Error(`site: ${lang} "${key}" is not a list`);
    return v.map((s) => esc(vars ? fill(typo(s), vars, key) : typo(s)));
  };
  return t;
}

export function pagePath(dicts, lang, page) {
  return page === 'home' ? `/${lang}/` : `/${lang}/${dicts[lang][`slug.${page}`]}/`;
}

/** Everything a page template needs. */
export function context(dicts, lang, page, config, assets) {
  const t = translator(dicts[lang], lang);
  const locale = LOCALES[lang];
  return {
    lang,
    page,
    t,
    config,
    assets,
    locale,
    link: (p) => pagePath(dicts, lang, p),
    /** This page in another language (the language menu, hreflang, canonical). */
    pathIn: (l) => pagePath(dicts, l, page),
    demo: esc(config.demoUrl),
    number: (n, opts) => new Intl.NumberFormat(locale, opts).format(n),
    /** The contact page's form with a topic preselected (CONTACT_TOPICS); no mailto: links anywhere. */
    contactLink: (topic = 'general') => `${pagePath(dicts, lang, 'contact')}?topic=${topic}#contact-form`,
    /**
     * The news forms' targets on the same API as the contact form (public/newsletter/...); null
     * without a contact URL, and then no news forms are shown.
     */
    newsletterUrl: (action) => (config.contactUrl ? `${config.contactUrl.replace(/\/contact\/?$/, '')}/newsletter/${action}` : null),
    /** The public news posts on the same API (public/news, loaded by assets/news.js); null without a contact URL. */
    newsApiUrl: config.contactUrl ? `${config.contactUrl.replace(/\/contact\/?$/, '')}/news` : null,
    /** The address as plain text: one click selects it for copying. */
    email: `<span class="email">${esc(config.email)}</span>`,
    dicts,
  };
}

/** The modules submenu: the optional modules, then how to build one's own. */
/**
 * Pages that moved: their former slug per language (the module pages went under module/ in December 2026). The build
 * writes a permanent redirect from each to the page's path now (redirects.caddy, imported by infra/site/Caddyfile),
 * so links and search results that still name the old address keep working; the module folders themselves go home.
 */
export const MOVED = {
  cases: { de: 'faelle-gutachten', en: 'cases-assessments', fr: 'dossiers-evaluations', it: 'casi-perizie' },
  expenses: { de: 'spesen', en: 'expenses', fr: 'frais', it: 'spese' },
  roster: { de: 'dienstplan', en: 'shift-planning', fr: 'planning-des-services', it: 'piano-turni' },
  clubs: { de: 'vereine', en: 'clubs', fr: 'associations', it: 'associazioni' },
  hr: { de: 'hr-prozesse', en: 'hr-processes', fr: 'processus-rh', it: 'processi-hr' },
  hrplus: { de: 'personaladministration', en: 'personnel-administration', fr: 'administration-du-personnel', it: 'amministrazione-del-personale' },
  billing: { de: 'kundenrechnungen', en: 'customer-invoicing', fr: 'facturation-clients', it: 'fatturazione-clienti' },
  whistle: { de: 'meldestelle', en: 'reporting-office', fr: 'service-de-signalement', it: 'servizio-di-segnalazione' },
  plugins: { de: 'eigenes-modul', en: 'build-a-module', fr: 'votre-module', it: 'il-tuo-modulo' },
};

/** Caddy directives for MOVED (one matcher per old path, with and without its trailing slash). */
export function redirectsCaddy(dicts) {
  const lines = ['# Written by apps/site/build.mjs from MOVED in src/layout.mjs; imported by infra/site/Caddyfile.'];
  let n = 0;
  const redirect = (from, to) => {
    n += 1;
    lines.push(`@moved${n} path ${from} ${from}/`, `redir @moved${n} ${to} 301`);
  };
  for (const [page, slugs] of Object.entries(MOVED)) {
    for (const lang of LANGS) {
      const from = `/${lang}/${slugs[lang]}`;
      const to = pagePath(dicts, lang, page);
      if (`${from}/` !== to) redirect(from, to);
    }
  }
  // The folders the module pages live in (module/, modules/, moduli/) have no page of their own.
  for (const lang of LANGS) {
    const folders = new Set(Object.keys(MOVED).map((p) => pagePath(dicts, lang, p).split('/').slice(2, -2).join('/')).filter(Boolean));
    for (const folder of folders) redirect(`/${lang}/${folder}`, pagePath(dicts, lang, 'home'));
  }
  return `${lines.join('\n')}\n`;
}

export const MODULE_PAGES = ['cases', 'expenses', 'roster', 'clubs', 'hr', 'hrplus', 'billing', 'accounting', 'payroll', 'sales', 'erp', 'whistle', 'plugins'];

function header(ctx) {
  const { t, link, lang, page, config } = ctx;
  const item = (p) => `<a href="${link(p)}"${p === page || (p === 'security' && (page === 'law' || page === 'ownai')) || (p === 'cases' && page === 'kesb') || (p === 'about' && page === 'why') ? ' aria-current="page"' : ''}>${t(`nav.${p}`)}</a>`;
  // "Modules" opens on hover or focus (CSS only, no JavaScript); in the small-screen menu its pages are listed below it.
  const modules = `<div class="nav-sub">
          <button type="button" class="nav-sub-label" aria-haspopup="true"${MODULE_PAGES.includes(page) || page === 'kesb' ? ' aria-current="page"' : ''}>${t('nav.modules')}${icon('chevron')}</button>
          <div class="nav-sub-menu">${MODULE_PAGES.map(item).join('')}</div>
        </div>`;
  // The Working Hours Act page lives under Security (its slug and its place in the menu).
  // Praxisbeispiele first, in the accent colour (the story pages are part of it).
  const showcases = `<a class="nav-accent" href="${link('showcases')}"${page === 'showcases' || page === 'story' || page === 'fixed' || page === 'monthly' || page === 'club' ? ' aria-current="page"' : ''}>${t('nav.showcases')}</a>`;
  const nav = ['showcases', 'features', 'modules', 'pricing', 'references', 'security', 'support', 'about', 'contact'].map((p) => (p === 'modules' ? modules : p === 'showcases' ? showcases : item(p))).join('');
  const langs = LANGS.map(
    (l) =>
      `<a href="${ctx.pathIn(l)}" hreflang="${l}" lang="${l}"${l === lang ? ' aria-current="true"' : ''}>${l.toUpperCase()}<span>${LANG_NAMES[l]}</span></a>`,
  ).join('');
  const login = config.appUrl ? `<a class="btn btn-ghost btn-sm" href="${esc(config.appUrl)}">${t('nav.login')}</a>` : '';
  // The same panel twice: a bar on wide screens, a <details> menu on small ones (no JavaScript).
  const panel = `<nav class="nav" aria-label="${t('nav.main')}">${nav}</nav>
        <div class="langs" role="group" aria-label="${t('nav.language')}">${langs}</div>
        <div class="header-actions">${login}<a class="btn btn-primary btn-sm" href="${ctx.demo}">${t('cta.demo')}</a></div>`;
  return `<header class="site-header">
  <div class="wrap header-row">
    <a class="brand" href="${link('home')}" aria-label="Apensum – ${t('nav.home')}">${logoMark(30)}<span class="wordmark">a<b>pensum</b></span></a>
    <div class="menu-panel bar">
        ${panel}
    </div>
    <details class="menu">
      <summary aria-label="${t('nav.menu')}">${icon('menu')}</summary>
      <div class="menu-panel">
        ${panel}
      </div>
    </details>
  </div>
</header>`;
}

/** Where the news forms' server sends the visitor back to: /de/news/pruefen/ and the like (not in the sitemap). */
export const NEWS_RESULTS = { sent: 'slug.newsSent', unsubscribeSent: 'slug.newsUnsubscribeSent', failed: 'slug.newsFailed' };
export function newsResultPath(dicts, lang, kind) {
  return `${pagePath(dicts, lang, 'news')}${dicts[lang][NEWS_RESULTS[kind]]}/`;
}

/**
 * The news forms: a plain HTML post to the API (public/newsletter/subscribe or unsubscribe-request),
 * which mails a link and redirects back to a result page. `website` is a honeypot (hidden from people).
 * Nothing without a contact URL (no API to post to). `compact`: the footer's one-line form.
 */
export function newsletterForm(ctx, kind, compact = false) {
  const { t, lang, dicts } = ctx;
  const action = ctx.newsletterUrl(kind === 'subscribe' ? 'subscribe' : 'unsubscribe-request');
  if (!action) return '';
  const ok = newsResultPath(dicts, lang, kind === 'subscribe' ? 'sent' : 'unsubscribeSent');
  const id = `news-${kind}${compact ? '-footer' : ''}`;
  return `<form class="news-form${compact ? ' compact' : ''}" method="post" action="${esc(action)}">
        <label for="${id}">${t(`news.${kind}.label`)}</label>
        <div class="news-row">
          <input id="${id}" type="email" name="email" required maxlength="200" autocomplete="email" placeholder="${t('news.placeholder')}">
          <button class="btn ${kind === 'subscribe' ? 'btn-primary' : 'btn-ghost'} btn-sm" type="submit">${t(`news.${kind}.button`)}</button>
        </div>
        <input type="hidden" name="lang" value="${lang}">
        <input type="hidden" name="ok" value="${ok}">
        <input type="hidden" name="fail" value="${newsResultPath(dicts, lang, 'failed')}">
        <label class="hp" aria-hidden="true">${t('contact.form.honeypot')}<input name="website" tabindex="-1" autocomplete="off"></label>
        ${compact ? `<small><a href="${ctx.link('news')}">${t('news.more')}</a></small>` : ''}
      </form>`;
}

function footer(ctx) {
  const { t, link, config } = ctx;
  const year = new Date().getFullYear();
  return `<footer class="site-footer">
  <div class="wrap footer-grid">
    <div>
      <a class="brand" href="${link('home')}">${logoMark(26)}<span class="wordmark">a<b>pensum</b></span></a>
      <p class="muted">${t('footer.tagline')}</p>
      ${newsletterForm(ctx, 'subscribe', true)}
    </div>
    <nav aria-label="${t('footer.product')}">
      <h2>${t('footer.product')}</h2>
      <a href="${link('features')}">${t('nav.features')}</a>
      <a href="${link('platform')}">${t('nav.platform')}</a>
      <a href="${link('pricing')}">${t('nav.pricing')}</a>
      <a href="${link('security')}">${t('nav.security')}</a>
      <a href="${link('law')}">${t('nav.law')}</a>
      <a href="${link('ownai')}">${t('nav.ownai')}</a>
      <a href="${link('opensource')}">${t('nav.opensource')}</a>
      <a href="${link('support')}">${t('nav.support')}</a>
      <a href="${ctx.demo}">${t('cta.demo')}</a>
      ${config.appUrl ? `<a href="${esc(config.appUrl)}">${t('nav.login')}</a>` : ''}
      ${config.sourceUrl ? `<a class="footer-github" href="${esc(config.sourceUrl)}" rel="noopener">${t('nav.source')}${githubMark()}</a>` : ''}
      ${config.productSourceUrl ? `<a class="footer-github" href="${esc(config.productSourceUrl)}" rel="noopener">${t('nav.sourceProduct')}${githubMark()}</a>` : ''}
    </nav>
    <nav aria-label="${t('nav.modules')}">
      <h2>${t('nav.modules')}</h2>
      ${MODULE_PAGES.map((p) => `<a href="${link(p)}">${t(`nav.${p}`)}</a>`).join('\n      ')}
      <a href="${link('brochures')}">${t('nav.brochures')}</a>
    </nav>
    <nav aria-label="${t('footer.company')}">
      <h2>${t('footer.company')}</h2>
      <a href="${link('why')}">${t('nav.why')}</a>
      <a href="${link('about')}">${t('nav.about')}</a>
      <a href="${link('references')}">${t('nav.references')}</a>
      <a href="${link('contact')}">${t('nav.contact')}</a>
      <a href="${link('news')}">${t('nav.news')}</a>
      <a href="${link('impressum')}">${t('nav.impressum')}</a>
      <a href="${link('privacy')}">${t('nav.privacy')}</a>
      <a href="${link('terms')}">${t('nav.terms')}</a>
    </nav>
  </div>
  <div class="wrap footer-base muted">© ${year} Apensum · ${t('footer.madeIn')}${config.coreUrl ? ` · ${t('footer.builtOn')} <a href="${esc(config.coreUrl)}" rel="noopener">afundum</a>` : ''}${config.sourceUrl ? ` · ${t('footer.openSource')}` : ''}</div>
</footer>`;
}

/**
 * Structured data for search engines (schema.org as JSON-LD): who runs the site on every page, and on the home page the
 * website and the application. Only what the site says elsewhere too: no ratings, no street (the legal notice has it),
 * no phone (shown only on a click). `</` is escaped so the JSON can't end its script element.
 */
export function structuredData(ctx, description, faq = null) {
  const { lang, page, config, t } = ctx;
  const origin = `https://${config.domain}`;
  const organization = {
    '@type': 'Organization',
    '@id': `${origin}/#organization`,
    name: 'Apensum',
    url: `${origin}/`,
    logo: `${origin}/brand/apensum-logo-512.png`,
    email: config.email,
    address: { '@type': 'PostalAddress', addressLocality: 'Stein am Rhein', addressRegion: 'SH', addressCountry: 'CH' },
    ...(config.sourceUrl ? { sameAs: [config.sourceUrl] } : {}),
  };
  const graph = [organization];
  if (page === 'home') {
    graph.push({
      '@type': 'WebSite',
      '@id': `${origin}/#website`,
      name: 'Apensum',
      url: `${origin}/`,
      inLanguage: LANGS.map((l) => LOCALES[l]),
      publisher: { '@id': `${origin}/#organization` },
    });
    graph.push({
      '@type': 'SoftwareApplication',
      name: 'Apensum',
      url: `${origin}${ctx.pathIn(lang)}`,
      description,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      inLanguage: LANGS.map((l) => LOCALES[l]),
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'CHF', description: t('pricing.lead') },
      ...(config.sourceUrl ? { license: 'https://www.gnu.org/licenses/agpl-3.0.html', codeRepository: config.sourceUrl } : {}),
      publisher: { '@id': `${origin}/#organization` },
    });
  }
  // A page's questions and answers as the page shows them (`opensource`).
  if (faq?.length) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    });
  }
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
  return `<script type="application/ld+json">${json}</script>`;
}

/**
 * The chatbot (static/assets/chat.js), on every page when the site has the API's address (SITE_CONTACT_URL): its
 * endpoint next to the contact form's, the language and its texts.
 */
function chatScript(ctx) {
  const { config, assets, t, lang } = ctx;
  if (!config.contactUrl || !assets.chat) return '';
  const api = config.contactUrl.replace(/\/public\/contact\/?$/, '/public/chat');
  if (api === config.contactUrl) return '';
  const keys = ['open', 'title', 'subtitle', 'greeting', 'placeholder', 'send', 'close', 'thinking', 'person', 'personIntro', 'name', 'email', 'phone', 'message', 'submit', 'back', 'handed', 'about', 'error_rate-limited', 'error_chat-unavailable', 'error_chat-failed', 'error_invalid', 'error_mail-failed', 'error_failed', 'personPlaceholder', 'toBot', 'toPerson', 'operator', 'newAnswer', 'error_not-found'];
  const raw = Object.fromEntries(keys.map((k) => [k, t.raw(`chat.${k}`)]));
  return `<script src="${assets.chat}" data-api="${esc(api)}" data-lang="${lang}" data-about="${ctx.link('support')}#chatbot" data-texts="${esc(JSON.stringify(raw))}" defer></script>`;
}

/** A full HTML document. `alternates` maps language -> path of this page. */
export function layout(ctx, { title, description, body, noindex = false, reveal = false, form = false, news = false, faq = null }) {
  const { lang, page, config, assets, t } = ctx;
  const origin = `https://${config.domain}`;
  const alternates = page
    ? LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${origin}${ctx.pathIn(l)}">`).join('\n  ') +
      `\n  <link rel="alternate" hreflang="x-default" href="${origin}/">`
    : '';
  const canonical = page ? `<link rel="canonical" href="${origin}${ctx.pathIn(lang)}">` : '';
  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${description}">
  ${noindex ? '<meta name="robots" content="noindex">' : ''}
  ${canonical}
  ${alternates}
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Apensum">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:locale" content="${LOCALES[lang].replace('-', '_')}">
  <meta name="theme-color" content="#1a56db">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="${assets.css}">
  ${reveal && config.operator.phone ? `<script src="${assets.reveal}" defer></script>` : ''}
  ${form ? `<script src="${assets.contact}" defer></script>` : ''}
  ${news ? `<script src="${assets.news}" defer></script>` : ''}
  ${body.includes('class="cur"') ? `<script src="${assets.currency}" defer></script>` : ''}
  ${body.includes('data-showcase') ? `<script src="${assets.hero}" defer></script>` : ''}
  ${news || body.includes('class="shot') ? `<script src="${assets.zoom}" data-close="${t('shot.close')}" defer></script>` : ''}
  ${noindex ? '' : structuredData(ctx, description, faq)}
  ${chatScript(ctx)}
</head>
<body>
  <a class="skip" href="#main">${t('nav.skip')}</a>
  ${header(ctx)}
  <main id="main">
${body}
  </main>
  ${footer(ctx)}
</body>
</html>
`;
}

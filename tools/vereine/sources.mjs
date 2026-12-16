// The municipalities' club lists and how to read them. Three kinds:
// - `iweb`: an i-web "Vereinsliste" (its rows as JSON in the page's data-entities; each club a page /_rte/verein/<id>);
// - `assoc`: a GOViS-style list (each club a page …/association/<id> with its address, e-mail, website, contact);
// - `links`: any other page: the external links on it are the clubs' websites, named by the link or the heading before it.
import { decode, text } from './analyse.mjs';

export const REGIONS = {
  duebendorf: { title: 'Dübendorf', lists: [{ gemeinde: 'Dübendorf', url: 'https://www.duebendorf.ch/vereined', kind: 'iweb' }] },
  // Swiss municipalities within 15 km of Stein am Rhein (swisstopo's centres), Zürich left out; those without a club
  // list one can read are named in `missing`.
  'stein-15km': {
    title: 'Stein am Rhein, 15 km',
    lists: [
      ['Stein am Rhein', 'https://www.steinamrhein.ch/themen-az/vereine.html/340/l/de', 'assoc'],
      ['Wagenhausen', 'https://www.wagenhausen.ch/freizeit/vereine-und-institutionen.html/273', 'assoc'],
      ['Eschenz', 'https://www.eschenz.ch/leben/freizeit/vereine.html/29', 'assoc'],
      ['Stammheim', 'https://www.stammheim.ch/vereinsliste', 'iweb'],
      ['Uesslingen-Buch', 'https://www.uesslingen-buch.ch/leben/vereine.html/160', 'assoc'],
      ['Basadingen-Schlattingen', 'https://www.basadingen-schlattingen.ch/freizeit/vereine.html/195', 'assoc'],
      ['Warth-Weiningen', 'https://www.warth-weiningen.ch/leben/tourismus-freizeit/vereine.html/96', 'assoc'],
      ['Pfyn', 'https://pfyn.ch/kultur-und-freizeit/vereine', 'links'],
      ['Neunforn', 'https://www.neunforn.ch/vereine/', 'links'],
      ['Homburg', 'https://www.homburg.ch/Vereine', 'links'],
      ['Diessenhofen', 'https://www.diessenhofen.ch/staedtlileben/vereine.html/107', 'assoc'],
      ['Truttikon', 'https://www.truttikon.ch/vereinsliste', 'iweb'],
      ['Steckborn', 'https://www.steckborn.ch/vereinsliste', 'iweb'],
      ['Altikon', 'https://www.altikon.ch/freizeit/vereine.html/98', 'assoc'],
      ['Ellikon an der Thur', 'https://www.ellikonanderthur.ch/freizeit/vereine.html/119', 'assoc'],
      ['Ossingen', 'https://www.ossingen.ch/leben/vereine', 'links'],
      ['Schlatt', 'https://www.schlatt.ch/gesellschaft/freizeit-/vereine.html/167/l/de', 'assoc'],
      ['Thalheim an der Thur', 'https://www.thalheim.ch/index.php/freizeit/vereine', 'links'],
      ['Gachnang', 'https://www.gachnang.ch/freizeit/vereine.html/285', 'assoc'],
      ['Müllheim', 'https://www.muellheim.ch/kultur-und-freizeit/vereine/', 'links'],
      ['Hüttlingen', 'https://www.huettlingen.ch/leben/freizeit/vereine.html/15/l/de', 'assoc'],
      ['Kleinandelfingen', 'https://www.kleinandelfingen.ch/bildung-kultur-freizeit/vereine.html/80/l/de', 'assoc'],
      ['Thundorf', 'https://www.thundorf.ch/vereine', 'iweb'],
      ['Salenstein', 'https://www.salenstein.ch/vereinsliste', 'iweb'],
    ].map(([gemeinde, url, kind]) => ({ gemeinde, url, kind })),
    missing: ['Hemishofen', 'Mammern', 'Hüttwilen', 'Ramsen', 'Herdern', 'Buch (SH)', 'Felben-Wellhausen', 'Dörflingen', 'Frauenfeld', 'Berlingen', 'Trüllikon', 'Raperswilen'],
  },
};

const SKIP = /facebook|instagram|youtube|twitter|x\.com|linkedin|google|apple\.com|admin\.ch|\.tg\.ch|\.zh\.ch|\.sh\.ch|\bch\.ch|gemorg|i-web|innovaticms|readspeaker|citymobile|whatsapp|tiktok|maps\.|govis|format-ag|egov|swisstopo|meteo|sbb\.ch|post\.ch|spitex|schule|kirche|ref-|kath-/i;

/** A club as every reader gives it (what a reader does not know stays empty; `detail` is the municipality's page of it). */
const club = (c) => ({ name: '', detail: '', website: '', email: '', phone: '', category: '', zip: '', ort: '', person: '', about: '', ...c });

/** i-web: the list's rows; each club's page gives its website, postcode, contact and own words. */
export function iwebList(html, url, gemeinde) {
  const m = /data-entities="([^"]*)"/.exec(html);
  if (!m) return [];
  return JSON.parse(decode(m[1])).data.map((r) => club({
    gemeinde, name: text(r.name), detail: new URL(/href="([^"]+)"/.exec(r.name)?.[1] ?? '', url).href, ort: text(r.ort ?? ''),
    email: (/mailto:([^"]+)/.exec(r.email ?? '')?.[1] ?? '').toLowerCase(), phone: text(r.telefon ?? ''), category: text(r.kategorieId ?? ''),
  }));
}

export function iwebDetail(html) {
  const block = (title) => new RegExp(`<h2>${title}</h2>\\s*<address[^>]*>([\\s\\S]*?)</address>`).exec(html)?.[1] ?? '';
  const c = block('Verein');
  const contact = block('Kontakt');
  const person = text(contact.split('<br')[0] ?? '');
  return {
    website: /<a href="(https?:\/\/[^"]+)"[^>]*icms-link-ext/.exec(c)?.[1] ?? '',
    zip: /\b(\d{4})\s+[A-ZÄÖÜ]/.exec(text(c))?.[1] ?? /\b(\d{4})\s+[A-ZÄÖÜ]/.exec(text(contact))?.[1] ?? '',
    person: /@|\d/.test(person) ? '' : person,
    about: [...html.matchAll(/<div class="icms-wysiwyg">([\s\S]*?)<\/div>/g)].map((x) => text(x[1])).filter((t) => t.length > 20).join(' '),
    email: (/mailto:([^"]+)/.exec(contact)?.[1] ?? '').toLowerCase(),
  };
}

/** GOViS-style: the list's rows by category (each a link to …/association/<id>). */
export function assocList(html, url, gemeinde) {
  const out = [];
  for (const table of html.split(/<caption class="mod-category-title">/).slice(1)) {
    const category = text(table.slice(0, table.indexOf('</caption>')));
    for (const m of table.matchAll(/<td class="association-name"><a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)) {
      out.push(club({ gemeinde, name: text(m[2]), detail: new URL(decode(m[1]), url).href, category }));
    }
  }
  if (!out.length) {
    for (const m of html.matchAll(/<a\b[^>]*href="([^"]*association\/\d+[^"]*)"[^>]*>([\s\S]*?)<\/a>/g)) {
      const href = new URL(decode(m[1]), url).href;
      if (!out.some((c) => c.detail === href)) out.push(club({ gemeinde, name: text(m[2]), detail: href }));
    }
  }
  return out;
}

export function assocDetail(html) {
  const part = (cls) => new RegExp(`class="${cls}[^"]*"[^>]*>([\\s\\S]*?)</(?:div|p)>`).exec(html)?.[1] ?? '';
  const contact = /<div class="association__contact">\s*<h2>[^<]*<\/h2>\s*<p>([\s\S]*?)<\/p>/.exec(html)?.[1] ?? '';
  const person = text(contact.split('<br')[0] ?? '');
  const physical = text(part('association__address-physical'));
  return {
    website: /<div class="association__address-url">\s*<a href="([^"]+)"/.exec(html)?.[1] ?? '',
    email: (/<div class="association__address-email">\s*<a href="mailto:([^"]+)"/.exec(html)?.[1] ?? '').toLowerCase(),
    phone: text(/data-govis-phone="phone">([^<]+)</.exec(html)?.[1] ?? ''),
    zip: /\b(\d{4})\s/.exec(physical)?.[1] ?? '',
    person: /@|\d/.test(person) ? '' : person,
    about: text(/<div class="mod-entry-desc">([\s\S]*?)<\/div>/.exec(html)?.[1] ?? ''),
  };
}

/** Any other list: the external links on the page (its main part when it has one), each a club's website. */
export function linksList(html, url, gemeinde) {
  const fromMain = linksIn(html, url, gemeinde, true);
  return fromMain.length ? fromMain : linksIn(html, url, gemeinde, false);
}

function linksIn(html, url, gemeinde, mainOnly) {
  const main = !mainOnly ? html : /<main[\s\S]*?<\/main>/i.exec(html)?.[0] ?? /<div[^>]+(?:id|class)="[^"]*content[^"]*"[\s\S]*$/i.exec(html)?.[0] ?? html;
  const host = new URL(url).hostname.replace(/^www\./, '');
  const out = [];
  for (const m of main.matchAll(/<a\b[^>]*href="(https?:\/\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)) {
    const href = decode(m[1]);
    let u;
    try { u = new URL(href); } catch { continue; }
    if (u.hostname.replace(/^www\./, '').endsWith(host) || SKIP.test(href) || /\.(pdf|jpe?g|png|docx?)$/i.test(u.pathname)) continue;
    let name = text(m[2]);
    if (!name || /^(website|webseite|homepage|link|mehr|www\.|https?:)/i.test(name) || name.length > 80) {
      const before = main.slice(Math.max(0, m.index - 600), m.index);
      const heads = [...before.matchAll(/<(h\d|strong|b|td)[^>]*>([\s\S]*?)<\/\1>/gi)].map((x) => text(x[2])).filter((t) => t.length > 2 && t.length < 80);
      name = heads.at(-1) ?? u.hostname.replace(/^www\./, '');
    }
    if (!out.some((c) => c.website === u.href)) out.push(club({ gemeinde, name, website: u.href }));
  }
  return out;
}

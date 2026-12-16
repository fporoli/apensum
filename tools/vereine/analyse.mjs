// What a club's pages say about it: which address to write to, its kind and purpose, how many members it says it has,
// the software its site is made with (and the club software it links to), its board. Rules of thumb, no AI: what is
// not found stays empty, a guess says so.

export const decode = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'")
  .replace(/&uuml;/g, 'ü').replace(/&ouml;/g, 'ö').replace(/&auml;/g, 'ä').replace(/&Uuml;/g, 'Ü').replace(/&Ouml;/g, 'Ö').replace(/&Auml;/g, 'Ä')
  .replace(/&eacute;/g, 'é').replace(/&egrave;/g, 'è').replace(/&agrave;/g, 'à').replace(/&szlig;/g, 'ß').replace(/&nbsp;/g, ' ')
  .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n))).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16))).replace(/&amp;/g, '&');
/** A page's visible words, one space between. */
export const text = (html) => decode(html.replace(/<(script|style|noscript|svg)[\s\S]*?<\/\1>/gi, ' ').replace(/<br\s*\/?>|<\/(p|div|li|h\d|tr|td)>/gi, ' | ').replace(/<[^>]+>/g, ' '))
  .replace(/\s+/g, ' ').replace(/(\s*\|\s*)+/g, ' | ').trim();

const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const NOT_MAIL = /\.(png|jpe?g|gif|svg|webp|css|js)$|example\.|sentry|wixpress|@2x|domain\.(ch|com)$|^(name|vorname|ihre?)@/i;

/** The addresses on a page: mailto links and written ones, also "name (at) verein.ch" and "[at]". */
export function emailsOf(html) {
  const plain = decode(html).replace(/\s*[[(]\s*at\s*[\])]\s*/gi, '@').replace(/\s*[[(]\s*(?:dot|punkt)\s*[\])]\s*/gi, '.');
  const found = new Set();
  for (const m of plain.matchAll(/mailto:([^"'?>\s]+)/gi)) { try { found.add(decodeURIComponent(m[1]).toLowerCase()); } catch { /* broken */ } }
  for (const m of text(plain).matchAll(EMAIL)) found.add(m[0].toLowerCase());
  return [...found].filter((e) => !NOT_MAIL.test(e));
}

/** Which address to write to: one at the club's own domain, a role one first (info@, kontakt@, präsident…), else the list's. */
export function chooseEmail(listed, found, website) {
  let domain = '';
  try { domain = website ? new URL(website).hostname.replace(/^www\./, '') : ''; } catch { /* no address */ }
  const own = found.filter((e) => domain && e.endsWith(`@${domain}`));
  const role = (e) => /^(info|kontakt|contact|sekretariat|praesident|president|praesi|verein|vorstand|office|mail|post|aktuar)/.test(e);
  return own.find(role) ?? own[0] ?? listed ?? found.find(role) ?? found[0] ?? '';
}

/** What a site is made with: its builder or system (from the page's code and headers). */
const BUILDERS = [
  ['ClubDesk', /clubdesk/i], ['Wix', /wixstatic|wix\.com|_wixCIDX|x-wix/i], ['Jimdo', /jimdo/i], ['Webnode', /webnode/i],
  ['Squarespace', /squarespace/i], ['Weebly', /weebly/i], ['Google Sites', /sites\.google\.com|gstatic\.com\/atari/i],
  ['IONOS MyWebsite', /mywebsite-editor|ionos/i], ['one.com', /one\.com\/|onecom/i], ['Hostpoint Website Creator', /hostpoint|website-creator|sitebuilder/i],
  ['Webflow', /webflow/i], ['Strikingly', /strikingly/i], ['Fairgate', /fairgate/i], ['Clubee', /clubee/i], ['Vereinsplaner', /vereinsplaner/i],
  ['WordPress', /wp-content|wp-includes|generator" content="WordPress/i], ['Joomla', /joomla/i], ['TYPO3', /typo3/i], ['Drupal', /drupal/i],
  ['Contao', /contao/i], ['Hugo/Jekyll', /generator" content="(Hugo|Jekyll)/i],
];
/** Club software a site links to (member area, fees, sign-ups). */
const CLUB_TOOLS = [
  ['ClubDesk', /clubdesk\.(com|ch)/i], ['Webling', /webling\.(ch|eu)/i], ['Fairgate', /fairgate/i], ['Clubee', /clubee/i], ['easyVerein', /easyverein/i],
  ['SportsNow', /sportsnow/i], ['Spond', /spond\.com/i], ['TeamUp', /teamup\.com/i], ['Vereinsplaner', /vereinsplaner/i], ['Hitobito', /hitobito|db\.scout\.ch|db\.jubla/i],
  ['Doodle', /doodle\.com/i], ['Eversports', /eversports/i], ['GotCourts', /gotcourts/i], ['Swiss Tennis/MyTennis', /mytennis\.ch/i],
  ['clubcorner (SFV)', /clubcorner/i], ['Swiss Unihockey', /swissunihockey/i],
];

export function softwareOf(pages) {
  const all = pages.map((p) => `${p.url}\n${JSON.stringify(p.headers ?? {})}\n${p.html.slice(0, 200000)}`).join('\n');
  const builder = BUILDERS.find(([, re]) => re.test(all))?.[0] ?? '';
  const tools = CLUB_TOOLS.filter(([, re]) => re.test(all)).map(([n]) => n).filter((n) => n !== builder || n === 'ClubDesk');
  return { software: builder, clubSoftware: [...new Set(tools)].join(', ') };
}

/** The kind of club, from its name, its words and the list's category. */
const KINDS = [
  ['Jugend', /pfadi|cevi|jubla|jungwacht|blauring|jugend(?!lich)|kinder/i],
  ['Musik', /musik|harmonika|akkordeon|handorgel|chor\b|chor |männerchor|frauenchor|jodel|band\b|orchester|brass|harmonie|tambour|fanfare|guggen|singen/i],
  ['Fussball', /fussball|football|fc\b|f\.c\./i], ['Turnen', /turnverein|turnen|\btv\b|stv|getu|damenriege|männerriege|frauenriege|gymnastik/i],
  ['Schiessen', /schütz|schuetz|schiess|armbrust|bogensch/i], ['Tennis', /tennis/i], ['Unihockey', /unihockey|floorball/i],
  ['Handball', /handball/i], ['Volleyball', /volleyball|beach/i], ['Schwimmen', /schwimm|wasserball|tauch|rettungsschwimm|slrg/i],
  ['Wintersport', /ski|snowboard|curling|eishockey|eislauf/i], ['Kampfsport', /judo|karate|kung|taekwondo|boxen|ringen|aikido|ju-jitsu|kampfsport/i],
  ['Radsport', /velo|rad\b|bike|cycling|radfahr/i], ['Laufen', /lauftreff|laufgruppe|laufsport|running|leichtathletik|\blv\b/i], ['Tanz', /tanz|dance|ballett/i],
  ['Badminton', /badminton/i], ['Sport (andere)', /sport|tischtennis|golf|reit|segel|ruder|kanu|basketball|rugby|hockey|fecht|minigolf|kegel|bowling|petanque|boccia|schach/i],
  ['Theater/Kultur', /theater|kultur|kunst|film|literatur|museum|fasnacht|zunft/i], ['Soziales', /samariter|hilfe|spitex|frauenverein|gemeinnützig|benevol|betreuung|senioren|pro senectute|integration|eltern/i],
  ['Natur/Tiere', /natur|vogel|tierschutz|kleintier|kaninchen|hunde|kynolog|garten|imker|bienen|pilz|fischer/i],
  ['Quartier/Gesellschaft', /quartier|dorfverein|ortsverein|gesellschaft|gemeinschaft|zunft|verkehrsverein|landfrauen/i],
  ['Hobby', /modell|briefmarken|sammler|foto|computer|amateur|funk|eisenbahn|oldtimer|jass/i], ['Religion', /kirch|pfarrei|reformiert|katholisch|moschee|evangel|religi/i],
  ['Politik/Gewerbe', /partei|svp|\bsp\b|fdp|mitte|grüne|glp|evp|gewerbe|wirtschaft|unternehmer/i],
];
export function kindOf(name, words, category) {
  for (const [kind, re] of KINDS) if (re.test(name)) return kind;
  // From the words: the kind named most often (at least three times), whole words only.
  const sample = words.slice(0, 20000);
  let best = null;
  for (const [kind, re] of KINDS) {
    const hits = (sample.match(new RegExp(`\\b(?:${re.source})`, 'gi')) ?? []).length;
    if (hits >= 3 && (!best || hits > best.hits)) best = { kind, hits };
  }
  if (best) return best.kind;
  return category ? (category[0].toUpperCase() + category.slice(1)).replace(/_/g, ' / ') : '';
}

/** The club's purpose: its own words in the municipality's list, else the site's description, else its first real paragraph. */
export function purposeOf(about, pages) {
  const cut = (s) => (s.length > 300 ? `${s.slice(0, 297).replace(/\s+\S*$/, '')} …` : s);
  if (about && about.length > 40) return cut(about);
  for (const p of pages) {
    const meta = /<meta[^>]+(?:name|property)="(?:og:)?description"[^>]+content="([^"]{40,})"/i.exec(p.html)?.[1];
    if (meta && !/wix|jimdo|clubdesk|wordpress/i.test(meta)) return cut(decode(meta).trim());
  }
  for (const p of pages) {
    for (const m of p.html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)) {
      const t = text(m[1]).replace(/\|/g, ' ').replace(/\s+/g, ' ').trim();
      if (t.length > 80 && !/cookie|datenschutz|javascript|©/i.test(t)) return cut(t);
    }
  }
  return about ? cut(about) : '';
}

/**
 * How many members the club says it has ("über 250 Mitglieder", "rund 80 Aktive"): the largest believable number, with
 * the words it came from; else a guess from its teams or riegen ("geschätzt"), else nothing.
 */
export function membersOf(pages, about) {
  const words = [about, ...pages.map((p) => text(p.html))].join(' | ');
  let best = null;
  for (const m of words.matchAll(/(?:(über|ueber|rund|ca\.?|circa|etwa|mehr als|knapp|zirka)\s+)?(\d{1,3}(?:['’.]\d{3})?|\d{2,4})\s+(aktive[n]?\s+|aktiv-?\s*|passive[n]?\s+)?(mitglieder[n]?|vereinsmitglieder[n]?|members|aktive[n]?\b|turnerinnen|turner|sängerinnen|sänger|spielerinnen|spieler|schützen)/gi)) {
    const n = Number(m[2].replace(/['’.]/g, ''));
    if (n < 5 || n > 20000 || (n >= 1900 && n <= 2100 && !m[1])) continue;
    if (!best || n > best.n) best = { n, hint: words.slice(Math.max(0, m.index - 40), m.index + m[0].length + 10).replace(/\s*\|\s*/g, ' ').trim() };
  }
  if (best) return { members: String(best.n), membersHint: `«…${best.hint}…»` };
  const teams = new Set();
  for (const m of words.matchAll(/\b(\d\.\s*Mannschaft|Herren\s*[1-5I]{1,3}|Damen\s*[1-5I]{1,3}|Junioren\s*[A-G]\b|Juniorinnen\s*[A-G]\b|U\s?\d{1,2}\b|Senioren\s*\d{2}\+?|[A-ZÄÖÜ][a-zäöü]+riege)/g)) teams.add(m[1].replace(/\s+/g, ' '));
  if (teams.size >= 2) return { members: `~${teams.size * 15}`, membersHint: `geschätzt: ${teams.size} Teams/Riegen × 15 (${[...teams].slice(0, 6).join(', ')}${teams.size > 6 ? ', …' : ''})` };
  return { members: '', membersHint: '' };
}

const ROLES = 'Co-?Präsident(?:in)?|Vizepräsident(?:in)?|Präsident(?:in)?|Präsidium|Kassier(?:in)?|Kassierer(?:in)?|Finanzen|Aktuar(?:in)?|Sekretär(?:in)?|Sekretariat|Technische[rn]? Leite(?:r|rin|ung)|TK-Chef(?:in)?|Leiter(?:in)? Technik|Materialwart(?:in)?|Beisitzer(?:in)?|Medien|Kommunikation|Mitgliederverwaltung|Juniorenobmann|Juniorenobfrau|J\\+S-Coach|Webmaster(?:in)?|Event(?:s)?|Anlässe|Spiko';
const NAME = "([A-ZÄÖÜ][a-zäöüéèàç'-]+(?:\\s+(?:von|van|de|di|da|del|der)\\s+)?(?:\\s+[A-ZÄÖÜ][a-zäöüéèàç'-]+){1,2})";
const NOT_NAME = /^(Chef|Chefin|Leiter|Leiterin|Pflichtenheft|Ressort|Funktion|Name|Verein|Vorstand|Kontakt|Telefon|Mobile|Natel|Mail|E-Mail|Adresse|Strasse|Mitglied|Mannschaft|Herren|Damen|Junioren|Team|Training|Präsident|Kassier|Aktuar|Technik|Material|Finanzen|Seit|Und|Der|Die|Das|Mehr|Hier|Für)\b/;

/** The board as the site lists it: "Präsident: Max Muster; Kassierin: …", at most ten, each role once. */
export function boardOf(pages) {
  const roleRe = new RegExp(`\\b(${ROLES})\\b`, 'g');
  const out = new Map();
  for (const p of pages) {
    const t = text(p.html);
    if (!/vorstand|präsident|kassier|aktuar/i.test(t)) continue;
    for (const m of t.matchAll(roleRe)) {
      const role = m[1];
      if (out.has(role)) continue;
      // The name right after the role ("Präsident | Max Muster", "Präsidentin: Anna Beispiel"), else right before it.
      const after = t.slice(m.index + m[0].length, m.index + m[0].length + 60).replace(/^[\s:|–)-]+/, '');
      const before = t.slice(Math.max(0, m.index - 50), m.index).replace(/[\s:|–(-]+$/, '');
      const a = new RegExp(`^${NAME}`).exec(after)?.[1];
      const b = new RegExp(`${NAME}$`).exec(before)?.[1];
      const name = [a, b].find((n) => n && !NOT_NAME.test(n) && !new RegExp(ROLES).test(n));
      if (name) out.set(role, name.replace(/\s+(Tel|Telefon|Natel|Mobile|Mobil|Mail|E-Mail|Email|Adresse)\b.*$/, '').trim());
      if (out.size >= 10) break;
    }
  }
  return [...out].map(([r, n]) => `${r}: ${n}`).join('; ');
}

/**
 * Whether a list's entry is a club: schools, churches, the fire brigade, foundations, firms and the like are in the
 * municipalities' lists too; a name that says club (Verein, Club, Chor, Riege, Gesellschaft, Jungschar) stays.
 */
export function isClub(name) {
  if (/verein|club|klub|chor|riege|gesellschaft|jungschar|zunft/i.test(name)) return true;
  return !/feuerwehr|schule|kirchgemeinde|kirche\b|pfarrei|spitex|krippe|\bkita\b|forstrevier|kommission|stiftung|\bag\b|gmbh|praxis|behörde|zivilschutz/i.test(name);
}

/** Everything the Excel says of a club (`club`: its row in the list with its page's details; `pages`: its site's pages). */
export function analyse(club, pages) {
  const emails = [...new Set(pages.flatMap((p) => emailsOf(p.html)))];
  const email = chooseEmail(club.email || null, emails, club.website);
  const words = pages.map((p) => text(p.html)).join(' ');
  return {
    email,
    otherEmails: emails.filter((e) => e !== email).slice(0, 8).join(', '),
    kind: kindOf(club.name, `${club.about ?? ''} ${words}`, club.category),
    purpose: purposeOf(club.about ?? '', pages),
    ...membersOf(pages, club.about ?? ''),
    ...softwareOf(pages),
    board: boardOf(pages),
  };
}

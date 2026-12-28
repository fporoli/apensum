// What the licensed modules cost per month, in CHF and with the same numbers in EUR (assets/currency.js; pages.mjs shows them on the pricing page and each module page; the
// website's chatbot, sitechat, reads them beside the texts). `intro` is the introductory price in 2027, `list` the list
// price from 2028; the first 5 customers of each module use it free in 2027. `unit` names what is counted
// (`modprice.unit.*` in the texts), `note` a remark (`modprice.note.*`); ERP has tiers by its active vehicles
// ([tier, intro, list], list null: on request). The modules in `personModules` cost together at most `personCap`
// per person and month ([intro, list]). `clubs`: the clubs' prices a year by register size
// ([plan, intro, list, website at the club's own domain], `clubs.pricing.<plan>.*` in the texts).
export default {
  modules: {
    cases: { unit: 'writer', intro: 49, list: 99, note: 'withBilling' },
    expenses: { unit: 'person', intro: 1.5, list: 3 },
    roster: { unit: 'planned', intro: 2, list: 4 },
    hr: { unit: 'person', intro: 2, list: 4 },
    hrplus: { unit: 'person', intro: 2, list: 4, note: 'plusHr' },
    billing: { unit: 'org', intro: 29, list: 59, note: 'fairBilling' },
    accounting: { unit: 'org', intro: 9, list: 19, note: 'inClubs' },
    payroll: { unit: 'person', intro: 3, list: 6, note: 'payrollCap' },
    sales: { unit: 'seat', intro: 15, list: 29 },
    erp: { unit: 'fleet', tiers: [['small', 90, 180], ['medium', 190, 380], ['large', 390, null]], note: 'fairErp' },
    whistle: { unit: 'org249', intro: 39, list: 79 },
  },
  personModules: ['expenses', 'roster', 'hr', 'hrplus'],
  personCap: [6, 12],
  clubs: [['free', 0, 0, false], ['small', 55, 110, false], ['medium', 110, 220, true], ['large', 210, 420, true]],
};

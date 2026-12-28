// The prices in francs or euros, the same numbers in both (src/pages.mjs `prices`). Francs for a visitor whose device is
// set to the time zone of Switzerland or Liechtenstein, euros for everybody else, until they choose: nothing is looked
// up or sent, only the choice is kept in the browser. Without this script the page shows francs and no switch.
const KEY = 'currency';
const CURRENCIES = ['CHF', 'EUR'];

function chosen() {
  try {
    const kept = localStorage.getItem(KEY);
    if (CURRENCIES.includes(kept)) return kept;
  } catch { /* storage is off: guess again */ }
  return ['Europe/Zurich', 'Europe/Vaduz'].includes(Intl.DateTimeFormat().resolvedOptions().timeZone) ? 'CHF' : 'EUR';
}

function show(currency) {
  for (const el of document.querySelectorAll('data.cur')) {
    el.textContent = currency;
    el.value = currency;
  }
  for (const button of document.querySelectorAll('button[data-currency]')) button.setAttribute('aria-pressed', String(button.dataset.currency === currency));
}

show(chosen());
for (const group of document.querySelectorAll('.currency')) group.hidden = false;
document.addEventListener('click', (event) => {
  const button = event.target instanceof Element ? event.target.closest('button[data-currency]') : null;
  if (!button) return;
  try {
    localStorage.setItem(KEY, button.dataset.currency);
  } catch { /* kept for this page only */ }
  show(button.dataset.currency);
});

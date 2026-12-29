// Sözlükte arama: yazdıkça süzer, büyük-küçük harfi sayfanın diline göre eşler (I/ı, İ/i)
import { $, $$ } from './site.js';
const input = $('#search'), low = s => s.toLocaleLowerCase(document.documentElement.lang);
function filter() {
  const q = low(input.value.trim());
  let any = false;
  for (const section of $$('.terms section')) {
    let shown = false;
    for (const term of $$('dl > div', section)) { term.hidden = !low(term.textContent).includes(q); shown ||= !term.hidden; }
    section.hidden = !shown; any ||= shown;
  }
  $('.no-term').hidden = any;
}
input.addEventListener('input', filter);
filter();

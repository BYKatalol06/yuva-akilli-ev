document.documentElement.classList.add('js');
export const $ = (sel, root = document) => root.querySelector(sel), $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

// Koyu tema: seçim uygulama ekranlarıyla ortak durur (yuva-tema). Sayfa açılırken rengi head içindeki kısa betik seçer.
const root = document.documentElement, themeButton = $('.theme'), themeMeta = $('meta[name=theme-color]');
function showTheme() {
  const dark = root.dataset.theme === 'dark';
  themeButton.setAttribute('aria-pressed', dark);
  themeMeta.content = dark ? themeMeta.dataset.dark : themeMeta.dataset.light;
}
function readTheme() { try { root.dataset.theme = localStorage.getItem('yuva-tema') || 'light'; } catch { } showTheme(); }
themeButton.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('yuva-tema', root.dataset.theme); } catch { }
  showTheme();
});
showTheme();
// Geri tuşuyla dönülen ya da başka sekmede açık duran sayfa da son seçimi alır
addEventListener('pageshow', e => { if (e.persisted) readTheme(); });
addEventListener('storage', e => { if (e.key === 'yuva-tema') readTheme(); });

// Sepet: [{ id, color, count }]
export const readCart = () => { try { return JSON.parse(localStorage.getItem('yuva-cart')) || []; } catch { return []; } };
export function writeCart(cart) { try { localStorage.setItem('yuva-cart', JSON.stringify(cart)); } catch { } showCount(); }
function showCount() {
  const count = readCart().reduce((sum, line) => sum + line.count, 0);
  $$('.cart-count').forEach(el => { el.textContent = count; el.hidden = !count; });
  $('.menu-cart').hidden = !count;
}
showCount();
addEventListener('pageshow', showCount);

// Dil düğmesi sayfanın aynı bölümünde kalır: #kurulum ↔ #setup sırayla eşleşir
const lang = $('.lang');
lang?.addEventListener('click', () => {
  const marks = $$('main [id]'), here = marks.findLast(el => el.getBoundingClientRect().top < innerHeight * .4);
  try { sessionStorage.setItem('yuva-lang-spot', here ? marks.indexOf(here) : -1); } catch { }
});
let spot = null; try { spot = sessionStorage.getItem('yuva-lang-spot'); sessionStorage.removeItem('yuva-lang-spot'); } catch { }
if (spot !== null) $$('main [id]')[spot]?.scrollIntoView({ behavior: 'instant' });

// Cihaz anahtarları
$$('.switch').forEach(button => button.addEventListener('click', () => {
  const on = button.getAttribute('aria-checked') !== 'true', state = $('.device-state', button.parentElement);
  button.setAttribute('aria-checked', on);
  state.textContent = on ? state.dataset.on : state.dataset.off;
}));

// Kapak: iki slayt, noktalarla ya da parmakla değişir
const slides = $$('.slide');
function showSlide(next, focus) {
  slides.forEach((slide, i) => { slide.inert = i !== next; });
  if (focus) $(`[data-slide="${next}"]`, slides[next]).focus();
}
$$('[data-slide]').forEach(dot => dot.addEventListener('click', () => showSlide(+dot.dataset.slide, true)));
let startX = null;
$('.slides')?.addEventListener('pointerdown', e => { startX = e.pointerType === 'touch' && innerWidth >= 768 ? e.clientX : null; });
$('.slides')?.addEventListener('pointerup', e => {
  if (startX !== null && Math.abs(e.clientX - startX) > 50) showSlide(e.clientX < startX ? 1 : 0);
  startX = null;
});

// Açılır menüler (Çözümler, Arayüzler): fare üstüne gelince ya da tıklayınca. Aynı anda yalnızca biri açıktır.
const hover = matchMedia('(hover:hover)'), megas = $$('.main-nav [aria-controls]').map(button => ({ button, panel: document.getElementById(button.getAttribute('aria-controls')) }));
let closing;
const setMega = (which, open = true) => {
  clearTimeout(closing);
  for (const m of megas) { const on = open && m === which; m.button.setAttribute('aria-expanded', on); m.panel.hidden = !on; }
};
for (const m of megas) {
  const { button, panel } = m, item = button.parentElement;
  if (hover.matches) for (const el of [button, panel]) {
    el.addEventListener('pointerenter', () => setMega(m));
    el.addEventListener('pointerleave', () => { clearTimeout(closing); closing = setTimeout(setMega, 200, null); });
  }
  button.addEventListener('click', e => setMega(m, e.detail && hover.matches ? true : panel.hidden));
  item.addEventListener('focusout', e => { if (e.relatedTarget && !item.contains(e.relatedTarget)) setMega(null); });
}
document.addEventListener('click', e => { if (!megas.some(m => m.button.parentElement.contains(e.target))) setMega(null); });

// Mobil menü: açıkken arkadaki sayfa kilitlenir
const menuButton = $('.menu-button'), menu = $('#mobile-menu');
function setMenu(open) {
  menuButton.setAttribute('aria-expanded', open);
  menu.hidden = !open;
  document.body.style.overflow = open ? 'hidden' : '';
  for (const el of $$('main,.site-footer')) el.inert = open;
}
menuButton.addEventListener('click', () => setMenu(menu.hidden));
matchMedia('(min-width:1024px)').addEventListener('change', () => setMenu(false));

document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  const open = megas.find(m => !m.panel.hidden);
  if (open) { const inside = open.panel.contains(document.activeElement); setMega(null); if (inside) open.button.focus(); }
  if (!menu.hidden) { setMenu(false); menuButton.focus(); }
});

// Görününce yerine oturan parçalar
const seen = new IntersectionObserver(list => list.forEach(x => { if (x.isIntersecting) { x.target.classList.add('seen'); seen.unobserve(x.target); } }), { threshold: .3 });
$$('.stage').forEach(el => seen.observe(el));

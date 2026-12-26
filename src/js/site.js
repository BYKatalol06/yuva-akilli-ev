document.documentElement.classList.add('js');
export const $ = (sel, root = document) => root.querySelector(sel), $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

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
  sessionStorage.setItem('yuva-lang-spot', here ? marks.indexOf(here) : -1);
});
const spot = sessionStorage.getItem('yuva-lang-spot');
if (spot !== null) { sessionStorage.removeItem('yuva-lang-spot'); $$('main [id]')[spot]?.scrollIntoView({ behavior: 'instant' }); }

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

// Çözümler açılır menüsü: fare üstüne gelince ya da tıklayınca
const megaButton = $('[aria-controls=mega]'), mega = $('#mega');
const setMega = open => { megaButton.setAttribute('aria-expanded', open); mega.hidden = !open; };
let closing;
if (matchMedia('(hover:hover)').matches) for (const el of [megaButton, mega]) {
  el.addEventListener('pointerenter', () => { clearTimeout(closing); setMega(true); });
  el.addEventListener('pointerleave', () => { closing = setTimeout(setMega, 200, false); });
}
megaButton.addEventListener('click', e => { clearTimeout(closing); setMega(e.detail && matchMedia('(hover:hover)').matches ? true : mega.hidden); });
document.addEventListener('click', e => { if (!mega.contains(e.target) && !megaButton.contains(e.target)) setMega(false); });
mega.addEventListener('focusout', e => { if (e.relatedTarget && !mega.contains(e.relatedTarget)) setMega(false); });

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
  if (!mega.hidden) { const inside = mega.contains(document.activeElement); setMega(false); if (inside) megaButton.focus(); }
  if (!menu.hidden) { setMenu(false); menuButton.focus(); }
});

// Görününce yerine oturan parçalar
const seen = new IntersectionObserver(list => list.forEach(x => { if (x.isIntersecting) { x.target.classList.add('seen'); seen.unobserve(x.target); } }), { threshold: .3 });
$$('.stage').forEach(el => seen.observe(el));

// Ürün süzme, ürün sayfası ve sepet. Sepet yalnızca bu tarayıcıda (localStorage) durur.
import { $, $$, readCart, writeCart } from './site.js';

// --- Ürün listesi: çözüme göre süz ---
const chips = $$('.chip'), cards = $$('.product');
function filter(id) {
  let count = 0;
  for (const card of cards) { const show = !id || card.dataset.cat.split(' ').includes(id); card.hidden = !show; count += show; }
  chips.forEach(chip => chip.setAttribute('aria-pressed', chip.dataset.filter === id));
  const text = $('.products-count').dataset;
  $('.products-count').textContent = `${count} ${count === 1 ? text.one : text.text}`;
  history.replaceState(null, '', id ? '#' + id : location.pathname);
}
chips.forEach(chip => chip.addEventListener('click', () => {
  if (document.startViewTransition && matchMedia('(prefers-reduced-motion:no-preference)').matches) document.startViewTransition(() => filter(chip.dataset.filter));
  else filter(chip.dataset.filter);
}));
if (chips.some(chip => chip.dataset.filter && '#' + chip.dataset.filter === location.hash)) filter(location.hash.slice(1));

// --- Ürün sayfası ---
const page = $('[data-product]'), catalog = $('#catalog') && JSON.parse($('#catalog').textContent);
const money = n => n.toLocaleString(catalog.lang === 'tr' ? 'tr-TR' : 'en-US') + ' TL';
const MAX = 9;
if (page) {
  let amount = 1, hiding;
  const out = $('.stepper output', page), [less, more] = $$('.stepper button', page);
  const step = by => { amount = Math.min(MAX, Math.max(1, amount + by)); out.textContent = amount; less.disabled = amount === 1; more.disabled = amount === MAX; };
  step(0);
  for (const button of [less, more]) button.addEventListener('click', () => step(+button.dataset.step));

  const label = $('[data-color-name]', page);
  $$('[name=color]', page).forEach((radio, i) => radio.addEventListener('change', () => { label.textContent = radio.dataset.name + (i ? label.dataset.note : ''); }));

  $('[data-add]', page).addEventListener('click', () => {
    const color = $('[name=color]:checked', page)?.value || '', cart = readCart(), line = cart.find(x => x.id === page.dataset.product && x.color === color);
    if (line) line.count = Math.min(MAX, line.count + amount); else cart.push({ id: page.dataset.product, color, count: amount });
    writeCart(cart);
    const toast = $('.toast'); toast.hidden = false;
    clearTimeout(hiding); hiding = setTimeout(() => { toast.hidden = true; }, 5000);
  });

  // Küçük fotoğrafa basınca büyük olanla yer değiştirir
  const main = $('.gallery-main img', page), ATTRS = ['src', 'srcset', 'alt'];
  $$('.thumb', page).forEach(thumb => thumb.addEventListener('click', () => {
    if (innerWidth < 768) return;
    const small = $('img', thumb), prefix = thumb.getAttribute('aria-label').replace(small.alt, '');
    for (const a of ATTRS) { const old = main.getAttribute(a); main.setAttribute(a, small.getAttribute(a)); small.setAttribute(a, old); }
    thumb.setAttribute('aria-label', prefix + small.alt);
  }));
  const row = $('.gallery-row', page);
  row?.addEventListener('scroll', () => { const at = Math.round(row.scrollLeft / row.clientWidth); $$('.gallery-dots i').forEach((dot, i) => dot.classList.toggle('on', i === at)); }, { passive: true });
}

// --- Sepet sayfası ---
const list = $('.cart-list');
if (list) {
  const words = list.dataset;
  const draw = () => {
    const cart = readCart().filter(line => catalog.items[line.id]);
    $('.cart-empty').hidden = cart.length > 0; $('.cart-full').hidden = !cart.length;
    list.innerHTML = cart.map((line, i) => {
      const p = catalog.items[line.id], color = p.colors?.[line.color];
      const photo = p.art || `<img src="${catalog.lang === 'tr' ? '' : '../'}img/lamp-card-320.webp" alt="" width="320" height="365">`;
      return `<li class="card" data-i="${i}"><div class="art-box tone-${p.tone}">${photo}</div><div class="cart-name"><a href="${p.url}">${p.name}</a>${color ? `<span class="small">${color}</span>` : ''}</div><div class="stepper" role="group" aria-label="${p.name}"><button type="button" data-step="-1" aria-label="${words.less}"${line.count === 1 ? ' disabled' : ''}>−</button><output>${line.count}</output><button type="button" data-step="1" aria-label="${words.more}"${line.count === MAX ? ' disabled' : ''}>+</button></div><b class="price">${money(p.price * line.count)}</b><button class="text-link" type="button" data-remove>${words.remove}<span class="sr-only"> ${p.name}</span></button></li>`;
    }).join('');
    const total = cart.reduce((sum, line) => sum + catalog.items[line.id].price * line.count, 0);
    $$('[data-total]').forEach(el => { el.textContent = money(total); });
  };
  list.addEventListener('click', e => {
    const button = e.target.closest('button'); if (!button) return;
    const cart = readCart().filter(line => catalog.items[line.id]), i = +button.closest('li').dataset.i, by = button.dataset.step;
    if (by) cart[i].count += +by; else cart.splice(i, 1);
    writeCart(cart); draw();
    // Liste yeniden çizildiği için odağı aynı yere geri koy
    const next = by ? $(`[data-i="${i}"] [data-step="${by}"]:not(:disabled)`) || $(`[data-i="${i}"] [data-step]:not(:disabled)`) : $('.cart-list a') || $('.cart-empty .btn');
    next.focus();
  });
  $('[data-order]').addEventListener('click', () => { const note = $('.cart-sum [data-note]'); note.textContent = note.dataset.note; });
  draw();
}

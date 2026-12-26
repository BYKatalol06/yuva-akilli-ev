const { icon, button, device, devices, picture, sources, crumbs, cta } = require('../components.js');
const { products, art, price } = require('../products.js'), { solutions } = require('../site.js');

const look = c => `<span class="look">${c.t('İncele', 'View')}${icon('arrow')}</span>`;
const card = (c, p) => {
  const { t } = c, open = `<a class="card product${p.featured ? ' product-wide' : ''}" href="${c.to('product-' + p.key)}" data-cat="${p.cat}">`;
  if (p.featured) return `${open}<picture><source media="(max-width:767px)" srcset="${sources(c, 'lamp-card-m')}" sizes="calc(100vw - 48px)">${picture(c, 'lamp-card', '', '320px', true)}</picture><div class="product-text"><span class="badge from-tablet">${t('Öne çıkan', 'Featured')}</span><h2>${t(...p.name)}</h2><p><span class="from-tablet">${t(...p.short)}</span><span class="only-mobile">${t(...p.tiny)}</span></p><div class="product-foot"><b class="price">${price(c, p.price)}</b>${look(c)}</div></div></a>`;
  return `${open}<div class="art-box tone-${p.tone}">${art(p.key)}</div><div class="product-text"><h2>${t(...p.name)}</h2><p>${t(...p.short)}</p><div class="product-foot"><b class="price">${price(c, p.price)}</b>${look(c)}</div></div></a>`;
};

const list = {
  id: 'products', scripts: ['shop.js'],
  title: ['Ürünler: lamba, hub, kilit ve sensörler | Yuva', 'Products: lamps, hub, locks and more | Yuva'],
  description: ['Akıllı lamba, ampul, kilit, termostat, kamera ve priz. Hepsi aynı uygulamadan yönetilir, tek ürünle başlayıp istedikçe eklersiniz.', 'Smart lamp, bulb, lock, thermostat, camera and plug. All managed from one app: start with one and add more when you like.'],
  body: c => {
    const { t } = c;
    return `${crumbs(c, [t('Ürünler', 'Products')])}
<section class="products wrap"><div class="products-head"><h1><span class="only-mobile">${t('Ürünler', 'Products')}</span><span class="from-tablet">${t('Evinize uyan ürünü seçin', 'Pick what fits your home')}</span></h1><p class="lead from-tablet">${t('Hepsi aynı uygulamadan yönetilir. Tek ürünle başlayın, istedikçe ekleyin.', 'Everything runs from the same app. Start with one product and add more when you like.')}</p>
<div class="filters" role="group" aria-label="${t('Ürünleri süz', 'Filter products')}">${[{ id: ['', ''], name: ['Tümü', 'All'] }, ...solutions].map(s => `<button class="chip" type="button" data-filter="${s.id[0]}" aria-pressed="${!s.id[0]}">${t(...s.name)}</button>`).join('')}</div>
<p class="products-count" role="status" data-text="${t('ürün, fiyatlar örnektir', 'products, sample prices')}" data-one="${t('ürün, fiyatlar örnektir', 'product, sample prices')}">${products.length} ${t('ürün, fiyatlar örnektir', 'products, sample prices')}</p></div>
<div class="product-list">${products.map(p => card(c, p)).join('')}</div></section>
<div class="white cta-pad">${cta(c, t('Nereden başlayacağınızı bilmiyor musunuz?', 'Not sure where to start?'), t('Hub ve bir lambayla başlayın, ilk odanız on dakikada hazır olsun.', 'Start with a hub and one lamp. Your first room is ready in ten minutes.'), c.to('support', t('kurulum', 'setup')))}</div>`;
  }
};

const PHOTOS = [['lamp', 'Komodinin üstünde yanan krem renkli Yuva Lamba, yanında kitaplar ve bir vazo', 'The cream Yuva Lamp glowing on a cabinet, next to books and a vase'], ['lamp-table', 'Lamba masanın üstünde, yandan', 'The lamp on a table, from the side'], ['lamp-shade', 'Lambanın yarım küre başlığı, yakından', 'Close-up of the dome-shaped shade'], ['lamp-body', 'Lambanın mat gövdesi, yakından', 'Close-up of the matte body']];
const gallery = (c, p) => {
  const { t } = c;
  if (p.key !== 'lamp') return `<div class="gallery"><div class="gallery-main art-box tone-${p.tone}">${art(p.key)}</div><div class="card in-box"><p class="in-box-title">${t('Kutudan çıkanlar', 'In the box')}</p><ul>${p.box[c.lang === 'tr' ? 0 : 1].map(x => `<li>${icon('check')}${x}</li>`).join('')}</ul></div></div>`;
  const [main, ...rest] = PHOTOS;
  return `<div class="gallery photos"><div class="gallery-row"><picture class="gallery-main"><source media="(max-width:767px)" srcset="${sources(c, 'lamp-m')}" sizes="100vw">${picture(c, main[0], t(main[1], main[2]), '(min-width:1024px) 690px, calc(100vw - 48px)', true)}</picture>${rest.map(([n, tr, en]) => `<button class="thumb" type="button" aria-label="${t('Büyüt: ', 'Enlarge: ')}${t(tr, en)}">${picture(c, n, t(tr, en), '(min-width:768px) 220px, 100vw')}</button>`).join('')}</div>
<a class="back only-mobile" href="${c.to('products')}" aria-label="${t('Ürünlere dön', 'Back to products')}">${icon('left')}</a><div class="gallery-dots only-mobile" aria-hidden="true"><i class="on"></i><i></i><i></i></div></div>`;
};
const catalog = c => `<script type="application/json" id="catalog">${JSON.stringify({ lang: c.lang, cart: c.to('cart'), items: Object.fromEntries(products.map(p => [p.key, { name: c.t(...p.name), price: p.price, tone: p.tone, url: c.to('product-' + p.key), art: p.key === 'lamp' ? '' : art(p.key), colors: p.colors && Object.fromEntries(p.colors.map(([k, n]) => [k, c.t(...n)])) }])) })}</script>`;

const detail = p => ({
  id: 'product-' + p.key, section: 'products', scripts: ['shop.js'],
  title: [`${p.name[0]} | Yuva`, `${p.name[1]} | Yuva`], description: p.text, product: p,
  body: c => {
    const { t } = c;
    return `${crumbs(c, [t('Ürünler', 'Products'), c.to('products')], [t(...p.name)])}
<section class="detail wrap grid" data-product="${p.key}">${gallery(c, p)}
<div class="detail-info"><h1>${t(...p.name)}</h1>
<p class="lead">${p.brief ? `<span class="from-tablet">${t(...p.text)}</span><span class="only-mobile">${t(...p.brief)}</span>` : t(...p.text)}</p>
<p class="detail-price"><b class="price">${price(c, p.price)}</b><span class="small">${t('Örnek fiyat', 'Sample price')}</span></p>
${p.colors ? `<fieldset class="colors"><legend>${t('Renk', 'Colour')}: <span data-color-name data-note="${t(' (fotoğraftaki krem)', ' (photo shows cream)')}">${t(...p.colors[0][1])}</span></legend><div>${p.colors.map(([k, n], i) => `<label class="swatch swatch-${k}"><input type="radio" name="color" value="${k}" data-name="${t(...n)}"${i ? '' : ' checked'}><span class="sr-only">${t(...n)}</span></label>`).join('')}</div></fieldset>` : ''}
<div class="amount"><div class="stepper" role="group" aria-label="${t('Adet', 'Quantity')}"><button type="button" data-step="-1" aria-label="${t('Azalt', 'Fewer')}">${icon('minus')}</button><output>1</output><button type="button" data-step="1" aria-label="${t('Artır', 'More')}">${icon('plus')}</button></div><span class="small">${t('Stokta, 2 gün içinde kargoda', 'In stock, ships within 2 days')}</span></div>
<div class="buy-bar"><button class="btn" type="button" data-add>${t('Sepete Ekle', 'Add to Cart')}</button></div>
<dl class="specs">${p.specs.map(([a, b]) => `<div><dt>${t(...a)}</dt><dd>${t(...b)}</dd></div>`).join('')}</dl></div></section>
<section class="section white"><div class="wrap grid together"><div><h2>${t(...p.scene.title)}</h2><p class="lead">${t(...p.scene.text)}</p><div class="device-stack">${p.scene.devices.map(d => device(c, devices[d])).join('')}</div></div>${picture(c, p.scene.image[0], t(p.scene.image[1], p.scene.image[2]), '(min-width:1024px) 588px, calc(100vw - 48px)')}</div></section>
<div class="toast" role="status" hidden><span>${icon('check')}${t('Sepete eklendi', 'Added to cart')}</span><a href="${c.to('cart')}">${t('Sepete git', 'Go to cart')}</a></div>${catalog(c)}`;
  }
});

const cart = {
  id: 'cart', hidden: true, scripts: ['shop.js'],
  title: ['Sepetiniz | Yuva', 'Your cart | Yuva'], description: ['Sepetinize eklediğiniz Yuva ürünleri ve örnek toplam tutar.', 'The Yuva products in your cart and a sample total.'],
  body: c => {
    const { t } = c;
    return `${crumbs(c, [t('Sepet', 'Cart')])}
<section class="cart-page wrap"><h1>${t('Sepetiniz', 'Your cart')}</h1>
<div class="cart-empty"><p class="lead">${t('Sepetiniz boş. Bir lambayla başlamak iyi bir fikir.', 'Your cart is empty. A lamp is a good place to start.')}</p>${button(t('Ürünlere Bak', 'Browse Products'), c.to('products'))}</div>
<div class="cart-full grid" hidden><ul class="cart-list" data-remove="${t('Kaldır', 'Remove')}" data-less="${t('Azalt', 'Fewer')}" data-more="${t('Artır', 'More')}"></ul>
<aside class="card cart-sum"><h2>${t('Özet', 'Summary')}</h2><dl><div><dt>${t('Ara toplam', 'Subtotal')}</dt><dd data-total></dd></div><div><dt>${t('Kargo', 'Shipping')}</dt><dd>${t('Ücretsiz', 'Free')}</dd></div><div class="grand"><dt>${t('Toplam', 'Total')}</dt><dd data-total></dd></div></dl><button class="btn" type="button" data-order>${t('Siparişi Tamamla', 'Place Order')}</button><p class="small" role="status" data-note="${t('Yuva bir öğrenci projesi. Gerçek satış yok, sizden ödeme bilgisi istenmez.', 'Yuva is a student project. Nothing is really for sale and no payment details are asked.')}">${t('Fiyatlar örnektir.', 'Prices are samples.')}</p></aside></div></section>${catalog(c)}`;
  }
};
module.exports = [list, ...products.map(detail), cart];

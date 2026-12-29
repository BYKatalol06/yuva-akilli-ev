// Tekrar eden parçalar burada bir kez yazılır, bütün sayfalar buradan kullanır.
// c: sayfanın dili ve adresleri. c.t('Türkçe', 'English') doğru metni, c.to('home') doğru adresi verir.
const icons = require('./icons.js'), { solutions } = require('./site.js'), screens = require('./screens.js'), robot = require('./logo.js');

const icon = (name, cls = '') => `<svg class="icon${cls && ' ' + cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[name]}"/></svg>`;
const button = (label, href, kind = '') => `<a class="btn${kind && ' ' + kind}" href="${href}">${label}</a>`;
const tile = (name, tone) => `<span class="tile tone-${tone}">${icon(name)}</span>`;
const logo = c => `<a class="logo" href="${c.to('home')}"><span class="logo-mark">${robot}</span>Yuva</a>`;

// Cihaz kartı: anahtar çalışır, durum yazısı da onunla değişir
const device = (c, { icon: i, tone, name, on, off, cls = '', dims }) => `<div class="card device ${cls}">${tile(i, tone)}<div class="device-text"><div class="device-name">${c.t(...name)}</div><div class="device-state" data-on="${c.t(...on)}" data-off="${c.t(...off)}">${c.t(...on)}</div></div><button class="switch" type="button" role="switch" aria-checked="true" aria-label="${c.t(...name)}"${dims ? ' data-dims' : ''}></button></div>`;
const devices = {
  climate: { icon: 'snow', tone: 'blue', name: ['Klima', 'Air conditioner'], on: ['Salon · 23°C', 'Living room · 23°C'], off: ['Salon · Kapalı', 'Living room · Off'] },
  door: { icon: 'lock', tone: 'green', name: ['Ön Kapı', 'Front door'], on: ['Kilitli', 'Locked'], off: ['Kilit açık', 'Unlocked'] },
  lamp: { icon: 'bulb', tone: 'amber', name: ['Tavan Lambası', 'Ceiling light'], on: ['Salon · Açık %80', 'Living room · On 80%'], off: ['Salon · Kapalı', 'Living room · Off'], dims: true }
};

const image = (c, { src, sizes, w, h, alt, eager }) => {
  const set = src.widths.map(x => `${c.asset}img/${src.name}-${x}.webp ${x}w`).join(', ');
  return `<img src="${c.asset}img/${src.name}-${src.widths[0]}.webp" srcset="${set}" sizes="${sizes}" width="${w}" height="${h}" alt="${alt}"${eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}>`;
};

// Kayıtlı görseller: ad → [genişlikler, en, boy]
const PICTURES = { lamp: [[690, 1380], 690, 560], 'lamp-m': [[780, 1170], 390, 292], 'lamp-table': [[440, 1232], 440, 298], 'lamp-shade': [[438, 569], 438, 296], 'lamp-body': [[468], 468, 316], 'lamp-card': [[320, 640], 320, 365], 'lamp-card-m': [[680, 1020], 340, 200], bedroom: [[588, 1176], 588, 440], 'modern-house': [[588, 1176], 588, 440], 'contact-house': [[486, 972], 486, 268], family: [[588, 1176], 588, 520], 'hero-movie': [[690, 1380], 690, 568], 'hero-evening': [[690, 1380], 690, 568] };
const picture = (c, name, alt, sizes, eager) => { const [widths, w, h] = PICTURES[name] || [[640, 1216], 640, 427]; return image(c, { src: { name, widths }, sizes, w, h, alt, eager }); };
const sources = (c, name) => PICTURES[name][0].map(x => `${c.asset}img/${name}-${x}.webp ${x}w`).join(', ');

// Rehber yazı kartı. lead: listenin başındaki geniş kart, eager: açılışta görünen görsel
const guideCard = (c, g, lead, eager, phone = 'calc(100vw - 48px)') => { const x = c.t(...g.text); return `<a class="card guide-card${lead ? ' guide-lead' : ''}" href="${c.to('guide-' + g.key)}">${picture(c, g.photo, '', lead ? '(min-width:1024px) 400px, calc(100vw - 48px)' : '(min-width:1024px) 384px, (min-width:768px) 45vw, ' + phone, eager)}<div><h3>${x.title}</h3><p>${x.dek}</p><span class="small">${x.minutes} ${c.t('dakikalık okuma', 'min read')}</span></div></a>`; };
const factList = (c, list) => `<ul>${list.map(([k, a, b, x, y]) => `<li><a href="${c.to('guide-' + k)}"><h3>${c.t(a, x)}</h3><p>${c.t(b, y)}</p></a></li>`).join('')}</ul>`;

// Sayfa yolu: Ana Sayfa > Ürünler > Yuva Lamba
const crumbs = (c, ...steps) => `<nav class="crumbs wrap" aria-label="${c.t('Sayfa yolu', 'Breadcrumb')}"><ol>${[[c.t('Ana Sayfa', 'Home'), c.to('home')], ...steps].map(([label, href]) => `<li>${href ? `<a href="${href}">${label}</a>${icon('right')}` : `<span aria-current="page">${label}</span>`}</li>`).join('')}</ol></nav>`;

// Sık sorulanlar: tarayıcının kendi açılır kutusu, klavyeyle de çalışır
const faq = list => `<div class="faq">${list.map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${q}${icon('plus')}${icon('minus')}</summary><p>${a}</p></details>`).join('')}</div>`;

const cta = (c, title, text, href = c.to('products')) => `<section class="cta-section wrap"><div class="cta"><div><h2>${title}</h2><p class="lead">${text}</p></div>${button(c.t('Hemen Başla', 'Get Started'), href)}</div></section>`;

const NAV = [['home', 'home', 'Ana Sayfa', 'Home'], ['solutions', 'bulb', 'Çözümler', 'Solutions'], ['products', 'cart', 'Ürünler', 'Products'], ['app', 'screen', 'Arayüzler', 'App'], ['support', 'clock', 'Destek', 'Support'], ['contact', 'mail', 'İletişim', 'Contact']];
const current = (c, id) => c.section === id ? ' aria-current="page"' : '';

// Uygulamaya ve Oda tasarla'ya her sayfadan doğrudan giriş, bilgisayar ve telefon görünümüyle
const entries = c => [
  ['screen', 'blue', c.t('Bilgisayar paneli', 'Desktop panel'), c.t('Bütün ev tek ekranda', 'The whole home on one screen'), c.to('app', 'bilgisayar/panel')],
  ['mobile', 'green', c.t('Telefon uygulaması', 'Phone app'), c.t('Hızlı kontrol, 19 ekran', 'Quick control, 19 screens'), c.to('app', 'telefon/panel')],
  ['plan', 'amber', c.t('Oda tasarla', 'Room planner'), c.t('Evinizi 2D çizin, 3D gezin', 'Draw in 2D, walk around in 3D'), c.to('planner')]
];
const entryLinks = c => entries(c).map(([i, tone, name, text, href]) => `<a href="${href}">${tile(i, tone)}<span><b>${name}</b><span class="small">${text}</span></span></a>`).join('');
const screenLists = c => [['bilgisayar', c.t('Bilgisayar ekranları', 'Desktop screens'), screens.desktop], ['telefon', c.t('Telefon ekranları', 'Phone screens'), screens.phone]]
  .map(([view, title, list]) => `<div class="screens ${view}"><p>${title}</p><ul><li><a href="${c.to('planner', view)}">${c.t('Oda tasarla', 'Room planner')}</a></li>${list.map(([slug, tr, en]) => `<li><a href="${c.to('app', `${view}/${slug}`)}">${c.t(tr, en)}</a></li>`).join('')}</ul></div>`).join('');

// Menüde altına kutu açılan başlıklar: [kutunun id'si, içeriği]
const DROPDOWNS = {
  solutions: ['mega', c => `<div class="card mega" id="mega" hidden>${solutions.map(s => `<a href="${c.to('solutions', c.t(...s.id))}">${tile(s.icon, s.tone)}<span><b>${c.t(...s.name)}</b><span class="small">${c.t(...s.short)}</span></span></a>`).join('')}</div>`],
  app: ['mega-apps', c => `<div class="card mega mega-apps" id="mega-apps" hidden><div class="entries">${entryLinks(c)}</div>${screenLists(c)}</div>`]
};

const header = c => `<header class="site-header"><div class="wrap">${logo(c)}
<nav class="main-nav" aria-label="${c.t('Ana menü', 'Main menu')}"><ul>${NAV.map(([id, , tr, en]) => DROPDOWNS[id]
  ? `<li><button type="button" aria-expanded="false" aria-controls="${DROPDOWNS[id][0]}"${current(c, id)}>${c.t(tr, en)}${icon('down')}</button>${DROPDOWNS[id][1](c)}</li>`
  : `<li><a href="${c.to(id)}"${current(c, id)}>${c.t(tr, en)}</a></li>`).join('')}</ul></nav>
<div class="header-end"><div class="header-tools"><button class="theme" type="button" aria-pressed="false" aria-label="${c.t('Koyu tema', 'Dark theme')}" title="${c.t('Koyu tema', 'Dark theme')}">${icon('moon')}${icon('sun')}</button><a class="lang" href="${c.other}" hreflang="${c.t('en', 'tr')}" lang="${c.t('en', 'tr')}" aria-label="${c.t('EN, English version', 'TR, Türkçe sürüm')}">${c.t('EN', 'TR')}</a></div><a class="cart" href="${c.to('cart')}">${icon('cart')}${c.t('Sepet', 'Cart')}<span class="cart-count" hidden></span></a>${button(c.t('Hemen Başla', 'Get Started'), c.to('products'))}<button class="menu-button" type="button" aria-expanded="false" aria-controls="mobile-menu" aria-label="${c.t('Menü', 'Menu')}">${icon('menu', 'open')}${icon('close', 'close')}</button></div>
</div></header>
<nav class="mobile-menu" id="mobile-menu" aria-label="${c.t('Mobil menü', 'Mobile menu')}" hidden><ul>${NAV.filter(([id]) => id !== 'app').map(([id, i, tr, en]) => `<li><a href="${c.to(id)}"${current(c, id)}>${icon(i)}${c.t(tr, en)}${icon('right')}</a></li>`).join('')}<li class="menu-cart" hidden><a href="${c.to('cart')}">${icon('cart')}${c.t('Sepet', 'Cart')}<span class="cart-count" hidden></span>${icon('right')}</a></li></ul>
<div class="menu-foot"><div class="app-box"><strong>${c.t('Evinizi yönetin', 'Manage your home')}</strong><p>${c.t('Yuva uygulamasına geçip ışıkları ve kapıları kontrol edin.', 'Open the Yuva app to control your lights and doors.')}</p><div class="entries">${entryLinks(c)}</div><details><summary>${c.t('Bütün ekranlar', 'All screens')}${icon('down')}</summary>${screenLists(c)}</details></div>${button(c.t('Hemen Başla', 'Get Started'), c.to('products'))}</div></nav>`;

const footer = c => {
  const cols = [
    [c.t('Çözümler', 'Solutions'), solutions.map(s => [c.t(...s.name), c.to('solutions', c.t(...s.id))])],
    [c.t('Destek', 'Support'), [[c.t('Kurulum rehberi', 'Setup guide'), c.to('support', c.t('kurulum', 'setup'))], [c.t('Sık sorulanlar', 'FAQ'), c.to('support', c.t('sorular', 'faq'))], [c.t('Garanti', 'Warranty'), c.to('support', c.t('garanti', 'warranty'))], [c.t('İletişim', 'Contact'), c.to('contact')]]],
    [c.t('Arayüzler', 'App'), entries(c).map(([, , name, , href]) => [name, href])],
    ['Yuva', [[c.t('Rehber yazılar', 'Guides'), c.to('guides')], [c.t('Hakkımızda', 'About us'), c.to('about')], [c.t('Gizlilik', 'Privacy'), c.to('privacy')], [c.t('Çerezler', 'Cookies'), c.to('cookies')]]]
  ];
  return `<footer class="site-footer dark"><div class="wrap"><div class="grid"><div class="footer-about">${logo(c)}<p>${c.t('Evinizdeki cihazları tek yerden, sade bir dille yönetin.', 'Manage the devices in your home from one place, in plain language.')}</p></div>${cols.map(([title, links]) => `<div class="footer-col"><h2>${title}</h2><ul>${links.map(([label, href]) => `<li><a href="${href}">${label}</a></li>`).join('')}</ul></div>`).join('')}</div><p class="footer-note">${c.t('Yuva, bir öğrenci tasarım projesidir. Gerçek bir marka veya ürün değildir.', 'Yuva is a student design project. It is not a real brand or product.')}</p></div></footer>`;
};

module.exports = { icon, button, tile, logo, device, devices, image, picture, sources, crumbs, faq, cta, guideCard, factList, header, footer };

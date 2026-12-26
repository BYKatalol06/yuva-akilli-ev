// Tekrar eden parçalar burada bir kez yazılır, bütün sayfalar buradan kullanır.
// c: sayfanın dili ve adresleri. c.t('Türkçe', 'English') doğru metni, c.to('home') doğru adresi verir.
const icons = require('./icons.js'), { solutions } = require('./site.js');

const icon = (name, cls = '') => `<svg class="icon${cls && ' ' + cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[name]}"/></svg>`;
const button = (label, href, kind = '') => `<a class="btn${kind && ' ' + kind}" href="${href}">${label}</a>`;
const tile = (name, tone) => `<span class="tile tone-${tone}">${icon(name)}</span>`;
const logo = c => `<a class="logo" href="${c.to('home')}"><span class="logo-mark">${icon('home')}</span>Yuva</a>`;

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

const cta = (c, title, text) => `<section class="cta-section wrap"><div class="cta"><div><h2>${title}</h2><p class="lead">${text}</p></div>${button(c.t('Hemen Başla', 'Get Started'), c.to('products'))}</div></section>`;

const NAV = [['home', 'home', 'Ana Sayfa', 'Home'], ['solutions', 'bulb', 'Çözümler', 'Solutions'], ['products', 'cart', 'Ürünler', 'Products'], ['support', 'clock', 'Destek', 'Support'], ['contact', 'mail', 'İletişim', 'Contact']];
const current = (c, id) => c.section === id ? ' aria-current="page"' : '';

const header = c => `<header class="site-header"><div class="wrap">${logo(c)}
<nav class="main-nav" aria-label="${c.t('Ana menü', 'Main menu')}"><ul>${NAV.map(([id, , tr, en]) => id === 'solutions'
  ? `<li><button type="button" aria-expanded="false" aria-controls="mega"${current(c, id)}>${c.t(tr, en)}${icon('down')}</button></li>`
  : `<li><a href="${c.to(id)}"${current(c, id)}>${c.t(tr, en)}</a></li>`).join('')}</ul></nav>
<div class="header-end"><a class="lang" href="${c.other}" hreflang="${c.t('en', 'tr')}" lang="${c.t('en', 'tr')}" aria-label="${c.t('EN, English version', 'TR, Türkçe sürüm')}">${c.t('EN', 'TR')}</a><a class="cart" href="${c.to('cart')}">${icon('cart')}${c.t('Sepet', 'Cart')}</a>${button(c.t('Hemen Başla', 'Get Started'), c.to('products'))}<button class="menu-button" type="button" aria-expanded="false" aria-controls="mobile-menu" aria-label="${c.t('Menü', 'Menu')}">${icon('menu', 'open')}${icon('close', 'close')}</button></div>
<div class="card mega" id="mega" hidden>${solutions.map(s => `<a href="${c.to('solutions', c.t(...s.id))}">${tile(s.icon, s.tone)}<span><b>${c.t(...s.name)}</b><span class="small">${c.t(...s.short)}</span></span></a>`).join('')}</div>
</div></header>
<nav class="mobile-menu" id="mobile-menu" aria-label="${c.t('Mobil menü', 'Mobile menu')}" hidden><ul>${NAV.map(([id, i, tr, en]) => `<li><a href="${c.to(id)}"${current(c, id)}>${icon(i)}${c.t(tr, en)}${icon('right')}</a></li>`).join('')}</ul>
<div class="menu-foot"><div class="app-box"><strong>${c.t('Evinizi yönetin', 'Manage your home')}</strong><p>${c.t('Yuva uygulamasına geçip ışıkları ve kapıları kontrol edin.', 'Open the Yuva app to control your lights and doors.')}</p><a class="text-link" href="${c.to('app')}">${c.t('Uygulamayı aç', 'Open the app')}${icon('arrow')}</a></div>${button(c.t('Hemen Başla', 'Get Started'), c.to('products'))}</div></nav>`;

const footer = c => {
  const cols = [
    [c.t('Çözümler', 'Solutions'), solutions.map(s => [c.t(...s.name), c.to('solutions', c.t(...s.id))])],
    [c.t('Destek', 'Support'), [[c.t('Kurulum rehberi', 'Setup guide'), c.to('support', c.t('kurulum', 'setup'))], [c.t('Sık sorulanlar', 'FAQ'), c.to('support', c.t('sorular', 'faq'))], [c.t('Garanti', 'Warranty'), c.to('support', c.t('garanti', 'warranty'))], [c.t('İletişim', 'Contact'), c.to('contact')]]],
    ['Yuva', [[c.t('Hakkımızda', 'About us'), c.to('about')], [c.t('Gizlilik', 'Privacy'), c.to('privacy')], [c.t('Çerezler', 'Cookies'), c.to('cookies')]]]
  ];
  return `<footer class="site-footer dark"><div class="wrap"><div class="grid"><div class="footer-about">${logo(c)}<p>${c.t('Evinizdeki cihazları tek yerden, sade bir dille yönetin.', 'Manage the devices in your home from one place, in plain language.')}</p></div>${cols.map(([title, links]) => `<div class="footer-col"><h2>${title}</h2><ul>${links.map(([label, href]) => `<li><a href="${href}">${label}</a></li>`).join('')}</ul></div>`).join('')}</div><p class="footer-note">${c.t('Yuva, bir öğrenci tasarım projesidir. Gerçek bir marka veya ürün değildir.', 'Yuva is a student design project. It is not a real brand or product.')}</p></div></footer>`;
};

module.exports = { icon, button, tile, logo, device, devices, image, cta, header, footer };

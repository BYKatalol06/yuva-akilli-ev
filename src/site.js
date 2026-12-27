const { products } = require('./products.js'), { guides } = require('./guides.js');

// Sitenin sayfaları ve adresleri. Her sayfanın iki adresi vardır; dil düğmesi buradan eşini bulur.
const routes = {
  home: ['index.html', 'en/index.html'],
  solutions: ['cozumler.html', 'en/solutions.html'],
  products: ['urunler.html', 'en/products.html'],
  support: ['destek.html', 'en/support.html'],
  contact: ['iletisim.html', 'en/contact.html'],
  cart: ['sepet.html', 'en/cart.html'],
  app: ['uygulama.html', 'en/app.html'],
  about: ['hakkimizda.html', 'en/about.html'],
  privacy: ['gizlilik.html', 'en/privacy.html'],
  cookies: ['cerezler.html', 'en/cookies.html'],
  guides: ['yazilar.html', 'en/guides.html'],
  glossary: ['sozluk.html', 'en/glossary.html'],
  planner: ['oda-tasarla.html', 'en/room-planner.html'],
  notFound: ['404.html', 'en/404.html']
};
for (const p of products) routes['product-' + p.key] = [`${p.slug[0]}.html`, `en/${p.slug[1]}.html`];
for (const g of guides) routes['guide-' + g.key] = [`yazi-${g.key}.html`, `en/guide-${g.slugEn}.html`];

const solutions = [
  { id: ['aydinlatma', 'lighting'], icon: 'bulb', tone: 'amber', name: ['Aydınlatma', 'Lighting'], short: ['Ampul, lamba, şerit', 'Bulbs, lamps, strips'],
    text: ['Her odanın ışığını istediğiniz seviyeye getirin, saatini siz belirleyin.', 'Set every room to the level you like, on the schedule you choose.'] },
  { id: ['iklim', 'climate'], icon: 'snow', tone: 'blue', name: ['İklim', 'Climate'], short: ['Klima ve termostat', 'AC and thermostat'],
    text: ['Siz yokken tasarruf eder, dönüşünüzden önce evi ısıtır.', 'Saves energy while you are out and warms the house before you return.'] },
  { id: ['guvenlik', 'security'], icon: 'shield', tone: 'green', name: ['Güvenlik', 'Security'], short: ['Kilit, kamera, sensör', 'Locks, cameras, sensors'],
    text: ['Kapı, pencere ve kameralar tek ekranda. Bir şey olursa hemen bilirsiniz.', 'Doors, windows and cameras on one screen. If something happens, you know right away.'] },
  { id: ['enerji', 'energy'], icon: 'energy', tone: 'gray', name: ['Enerji', 'Energy'], short: ['Priz ve güneş paneli', 'Plugs and solar'],
    text: ['Hangi cihaz ne kadar harcıyor görün, gereksiz olanı kapatın.', 'See what each device uses and switch off what you do not need.'] }
];

module.exports = {
  // Yayında gerçek adres: SITE_URL ya da Vercel'in verdiği kalıcı adres
  url: process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL : 'http://localhost:4820'),
  routes, solutions
};

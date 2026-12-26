const { button } = require('../components.js');

module.exports = {
  id: 'notFound', noindex: true,
  title: ['Sayfa bulunamadı | Yuva', 'Page not found | Yuva'],
  description: ['Aradığınız sayfa bulunamadı. Ana sayfaya dönün ya da ürünlere bakın.', 'We could not find that page. Go back home or browse the products.'],
  body: ({ t, to }) => `<section class="not-found wrap"><div class="house" aria-hidden="true"><span class="digit">4</span><span class="door"><i></i></span><span class="digit">4</span></div><h1>${t('Bu kapının arkasında oda yok', 'There is no room behind this door')}</h1><p class="lead">${t('Adres değişmiş ya da sayfa hiç kurulmamış olabilir.', 'The address may have changed, or the page was never built.')}</p><div class="hero-actions">${button(t('Ana Sayfaya Dön', 'Back to Home'), to('home'))}${button(t('Ürünlere Bak', 'Browse Products'), to('products'), 'secondary')}</div></section>`
};

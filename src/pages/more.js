// Çözümler, Destek ve sayfa altındaki kısa sayfalar
const { icon, button, tile, picture, crumbs, faq, cta, guideCard } = require('../components.js');
const { products, art, price } = require('../products.js'), { solutions } = require('../site.js'), { byKey } = require('../guides.js'), { questions } = require('../questions.js');

const DETAILS = {
  aydinlatma: {
    image: ['guide-kablolar', 'Tavandan sarkan, sıcak ışıklı filamanlı ampuller', 'Filament bulbs with a warm glow hanging from the ceiling'], items: ['lamp', 'bulb'], guide: 'kiraci',
    points: [['Gün batınca yanar, siz uyuyunca söner', 'On at sunset, off when you are asleep'], ['Odadaki bütün ışıkları tek kaydırmayla kısarsınız', 'Dim every light in the room with one slide'], ['Gece kalkınca koridor %10 ışıkla aydınlanır', 'The hallway lights up at 10% when you get up at night']]
  },
  iklim: {
    image: ['guide-termostat', 'Elindeki telefona bakarken duvardaki termostatı ayarlayan bir kadın', 'A woman adjusting a wall thermostat while looking at her phone'], items: ['thermostat', 'hub'], guide: 'enerji',
    points: [['Son kişi çıkınca sıcaklık düşer', 'The temperature drops when the last person leaves'], ['Eve yaklaşınca yeniden ısınır', 'It warms up again as you get close'], ['Pencere açık kalırsa klima durur, haber verir', 'If a window stays open the AC stops and tells you']]
  },
  guvenlik: {
    image: ['modern-house', 'Akşam ışıkları yanan modern bir ev', 'A modern house lit up in the evening'], items: ['lock', 'camera'], guide: 'guvenlik',
    points: [['Kapı kilitli mi, tek bakışta görürsünüz', 'See at a glance whether the door is locked'], ['Kilit açmak ikinci bir onay ister', 'Unlocking always asks for a second confirmation'], ['Kayıtlar evdeki hub’da kalır', 'Recordings stay on the hub at home']]
  },
  enerji: {
    image: ['guide-mutfak', 'Mavi tezgâhlı, geniş pencereli aydınlık bir mutfak', 'A bright kitchen with blue counters and wide windows'], items: ['plug', 'thermostat'], guide: 'enerji',
    points: [['Hangi cihaz ne kadar harcıyor, gün gün görürsünüz', 'See what each appliance uses, day by day'], ['Beklemede harcayan cihazı bulup kapatırsınız', 'Find and switch off devices that draw power on standby'], ['Çamaşırı ucuz saate alırsınız', 'Move the laundry to cheaper hours']]
  }
};
const find = key => products.find(p => p.key === key);
const mini = (c, p) => `<a class="card mini" href="${c.to('product-' + p.key)}"><span class="art-box tone-${p.tone}">${p.key === 'lamp' ? picture(c, 'lamp-card', '', '64px') : art(p.key)}</span><span><b>${c.t(...p.name)}</b><span class="small">${price(c, p.price)}</span></span>${icon('right')}</a>`;

const solutionsPage = {
  id: 'solutions',
  title: ['Çözümler: aydınlatma, iklim, güvenlik, enerji | Yuva', 'Solutions: lighting, climate, security, energy | Yuva'],
  description: ['Yuva evin dört işini tek uygulamada toplar: aydınlatma, iklim, güvenlik ve enerji. Her biri için neler yaptığını ve hangi üründen başlanacağını görün.', 'Yuva brings four jobs into one app: lighting, climate, security and energy. See what each one does and which product to start with.'],
  body: c => {
    const { t } = c;
    return `${crumbs(c, [t('Çözümler', 'Solutions')])}
<section class="page-head wrap"><h1>${t('Bir ev, dört iş, tek uygulama', 'One home, four jobs, one app')}</h1><p class="lead">${t('Hangisi size dert oluyorsa oradan başlayın. Diğerleri sonradan aynı uygulamaya eklenir.', 'Start with whichever bothers you most. The others join the same app later.')}</p><nav class="jump" aria-label="${t('Çözümlere git', 'Jump to a solution')}">${solutions.map(s => `<a class="chip" href="#${t(...s.id)}">${t(...s.name)}</a>`).join('')}</nav></section>
${solutions.map((s, i) => { const d = DETAILS[s.id[0]], g = byKey[d.guide]; return `<section class="section solution-row${i % 2 ? '' : ' white'}" id="${t(...s.id)}"><div class="wrap grid"><div class="solution-copy">${tile(s.icon, s.tone)}<h2>${t(...s.name)}</h2><p class="lead">${t(...s.text)}</p><ul class="checks">${d.points.map(p => `<li>${icon('check')}${t(...p)}</li>`).join('')}</ul><div class="minis">${d.items.map(k => mini(c, find(k))).join('')}</div><a class="text-link" href="${c.to('guide-' + g.key)}">${t('Yazıyı okuyun: ', 'Read the guide: ')}${t(...g.text).title}${icon('arrow')}</a></div>${picture(c, d.image[0], t(d.image[1], d.image[2]), '(min-width:1024px) 588px, calc(100vw - 48px)', !i)}</div></section>`; }).join('\n')}
<div class="cta-pad${solutions.length % 2 ? '' : ' white'}">${cta(c, t('Bu akşam eve gelirken ışıklar yansın', 'Come home to a lit house tonight'), t('Başlangıç setiyle ilk odanızı bugün kurun.', 'Set up your first room today with the starter kit.'))}</div>`;
  }
};

const supportPage = {
  id: 'support',
  title: ['Destek: kurulum rehberi, yazılar ve garanti | Yuva', 'Support: setup guide, articles and warranty | Yuva'],
  description: ['Yuva’yı kurmanın beş adımı, akıllı ev üzerine 12 rehber yazı, sözlük, sık sorulanlar ve garanti koşulları.', 'Five steps to set up Yuva, 12 guides to smart homes, a glossary, common questions and warranty terms.'],
  body: c => {
    const { t } = c;
    const ways = [['clock', 'blue', t('Kurulum rehberi', 'Setup guide'), t('Beş adım, yaklaşık on dakika', 'Five steps, about ten minutes'), '#' + t('kurulum', 'setup')], ['book', 'amber', t('Rehber yazılar', 'Guides'), t('12 yazı, kaynaklarıyla', '12 articles with sources'), c.to('guides')], ['search', 'green', t('Sözlük', 'Glossary'), t('Hub ne demek, Matter nedir?', 'What is a hub? What is Matter?'), c.to('glossary')], ['mail', 'gray', t('Bize yazın', 'Write to us'), t('Bir iş günü içinde yanıt', 'A reply within one working day'), c.to('contact')]];
    const steps = [
      [t('Hub’ı prize takın', 'Plug in the hub'), t('Modeminizin yanına koyun, ağ kablosunu bağlayın. Işığı maviye dönünce hazırdır.', 'Put it next to your router and connect the network cable. It is ready when the light turns blue.')],
      [t('Uygulamayı açın', 'Open the app'), t('Evinize bir ad verin, odalarınızı seçin.', 'Name your home and choose your rooms.')],
      [t('Cihazın QR kodunu okutun', 'Scan the QR code on the device'), t('Kod cihazın üstünde ve kutudaki kartta yazar. Kartı saklayın.', 'You will find it on the device and on the card in the box. Keep the card.')],
      [t('Odasını seçin, ad verin', 'Pick a room and a name'), t('“Ampul 3” yerine “Başucu Lambası” yazın. Sonra aradığınızı daha kolay bulursunuz.', 'Write “Bedside lamp” instead of “Bulb 3”. It is easier to find later.')],
      [t('İlk sahnenizi çalıştırın', 'Run your first scene'), t('İyi Geceler hazır gelir: ışıklar söner, kapı kilitlenir.', 'Good Night is ready to use: the lights go out and the door locks.')]
    ];
    const picks = ['baslangic', 'protokoller', 'guvenlik'];
    return `${crumbs(c, [t('Destek', 'Support')])}
<section class="page-head wrap"><h1>${t('Nereden yardım istersiniz?', 'Where can we help?')}</h1><p class="lead">${t('Kurulumdan garantiye, en çok sorulanlar burada.', 'From setup to warranty, the most asked things are here.')}</p><div class="help-list">${ways.map(([i, tone, a, b, href]) => `<a class="card help" href="${href}">${tile(i, tone)}<div><h2>${a}</h2><p>${b}</p></div></a>`).join('')}</div></section>
<section class="section white setup-section" id="${t('kurulum', 'setup')}"><div class="wrap grid"><div class="setup-head"><h2>${t('Kurulum rehberi', 'Setup guide')}</h2><p class="lead">${t('Tornavida gerekmez. Duvardaki anahtar ya da kombi bağlantısı için yetkili birini çağırın.', 'No screwdriver needed. For wall switches or boiler wiring, call a professional.')}</p><a class="text-link" href="${c.to('app')}#telefon/kurulum">${t('Kurulum ekranını deneyin', 'Try the setup screen')}${icon('arrow')}</a></div><ol class="step-list">${steps.map(([a, b], i) => `<li><span class="step-no" aria-hidden="true">${i + 1}</span><div><h3>${a}</h3><p>${b}</p></div></li>`).join('')}</ol></div></section>
<section class="section"><div class="wrap"><div class="row-head"><h2>${t('Almadan önce okuyun', 'Read before you buy')}</h2><a class="text-link" href="${c.to('guides')}">${t('Bütün yazılar', 'All guides')}${icon('arrow')}</a></div><div class="guide-list">${picks.map(k => guideCard(c, byKey[k])).join('')}</div></div></section>
<section class="section white faq-section" id="${t('sorular', 'faq')}"><div class="wrap grid"><h2>${t('Sık sorulanlar', 'Common questions')}</h2>${faq(questions.map(q => [t(...q.ask), t(...q.answer)]))}</div></section>
<section class="section" id="${t('garanti', 'warranty')}"><div class="wrap grid warranty"><h2>${t('Garanti', 'Warranty')}</h2><div><p class="lead">${t('Bütün Yuva ürünleri 2 yıl garantilidir. Üretimden gelen bir sorun varsa onarır ya da yenisiyle değiştiririz.', 'Every Yuva product has a 2-year warranty. If something fails because of how it was made, we repair or replace it.')}</p><div class="two-lists"><div><h3>${t('Garanti kapsar', 'Covered')}</h3><ul class="checks">${[t('Üretim hataları', 'Manufacturing faults'), t('Bağlantı kuramayan cihaz', 'A device that cannot connect'), t('Erken biten dahili pil', 'A built-in battery that dies early')].map(x => `<li>${icon('check')}${x}</li>`).join('')}</ul></div><div><h3>${t('Garanti kapsamaz', 'Not covered')}</h3><ul class="checks crosses">${[t('Düşme ve su hasarı', 'Drops and water damage'), t('Yetkisiz kişinin onarımı', 'Repairs by unauthorised people'), t('Değiştirilebilir piller', 'Replaceable batteries')].map(x => `<li>${icon('close')}${x}</li>`).join('')}</ul></div></div><p class="small">${t('Yuva bir öğrenci projesidir, bu koşullar örnektir.', 'Yuva is a student project. These terms are an example.')}</p></div></div></section>`;
  }
};

// Yalnızca yazıdan oluşan sayfalar
const plain = (id, title, description, name, lead, sections) => ({
  id, title, description,
  body: c => `${crumbs(c, [c.t(...name)])}<section class="plain wrap"><h1>${c.t(...name)}</h1><p class="lead">${c.t(...lead)}</p>${sections.map(([h, p]) => `<h2>${c.t(...h)}</h2><p>${typeof p === 'function' ? p(c) : c.t(...p)}</p>`).join('')}</section>`
});
// Site fotoğrafları (Unsplash lisansı)
const unsplash = [
  ['Akşam ışıklı ev', 'House at dusk', 'Brian Babb', 'XbwHrt87mQ0'], ['Modern ev', 'Modern house', 'Arthur Baudry', '4vioYQ9Nn9Y'], ['Köpekli salon', 'Living room with dogs', 'Max Bvp', 'jzV-7FveWkc'],
  ['Anne ve çocuk', 'Mother and child', 'Vitaly Gariev', 'hXKqWugt0-A'], ['Beyaz lamba', 'White lamp', 'Andy Bob', '-Gem15xQAE4'], ['Yatak odası', 'Bedroom', 'Polina Kuzovkova', 'mq8FusIZ-ac']
];
const credits = c => {
  const all = Object.values(require('../../design/photo-credits.json'));
  return c.t('Ana sayfa, ürün ve iletişim fotoğrafları Unsplash’ten: ', 'Photos on the home, product and contact pages come from Unsplash: ') + unsplash.map(([tr, en, by, id]) => `<a href="https://unsplash.com/photos/${id}">${c.t(tr, en)}</a>, ${by}`).join('; ') + '. ' + c.t('Yazılardaki fotoğraflar Wikimedia Commons’tan alındı, kırpıldı: ', 'Photos in the guides come from Wikimedia Commons and were cropped: ') + all.map(p => `<a href="${p.page}">${p.title.replace(/ \(Unsplash\)/, '')}</a>, ${p.by} (${p.licUrl ? `<a href="${p.licUrl}">${p.lic}</a>` : p.lic})`).join('; ') + '. ' + c.t('Oda tasarla’daki yüzey ve eşya modelleri Poly Haven’dan (CC0).', 'Surfaces and furniture models in the room planner come from Poly Haven (CC0).');
};
const about = plain('about', ['Hakkımızda | Yuva', 'About us | Yuva'], ['Yuva, akıllı evi sade anlatmak için hazırlanmış bir öğrenci tasarım projesidir. Neyi neden yaptığımızı ve kaynakları okuyun.', 'Yuva is a student design project about explaining smart homes simply. Read what we did, why, and the sources.'], ['Hakkımızda', 'About us'],
  ['Yuva, akıllı ev kurmanın karışık görünmesinden doğan bir öğrenci tasarım projesi. Amaç tek: evdeki en aceleci kişi bile ışığı kapatabilsin.', 'Yuva is a student design project born from how confusing smart homes look. It has one aim: even the person in the biggest hurry can turn off the light.'], [
    [['Neye önem verdik?', 'What we cared about'], ['En sık yapılan iş en yakında durur. Cihaz geç cevap veriyorsa ekran bunu söyler. Kapı açmak gibi riskli işler onay ister. Renk tek başına bilgi taşımaz.', 'The most common action is always the closest. If a device is slow, the screen says so. Risky actions such as unlocking ask first. Colour never carries meaning alone.']],
    [['Site nasıl yapıldı?', 'How this site was made'], ['Tasarım Photoshop’ta, 12 kolonlu bir ızgara üzerinde hazırlandı. Site hazır tema ve framework kullanmadan HTML, CSS ve JavaScript ile yazıldı.', 'The design was made in Photoshop on a 12-column grid. The site was written in HTML, CSS and JavaScript, with no template or framework.']],
    [['Fotoğraflar ve modeller', 'Photos and models'], credits],
    [['Yazı tipleri', 'Typefaces'], ['Space Grotesk ve Inter, SIL Open Font License ile kullanılıyor.', 'Space Grotesk and Inter, used under the SIL Open Font License.']]
  ]);
const privacy = plain('privacy', ['Gizlilik | Yuva', 'Privacy | Yuva'], ['Yuva sitesi hangi bilgiyi tutar? Kısa cevap: hiçbirini. Sepetiniz ve tasarladığınız ev yalnızca kendi tarayıcınızda durur.', 'What does the Yuva site store? In short: nothing. Your cart and the home you design stay in your own browser.'], ['Gizlilik', 'Privacy'],
  ['Kısa cevap: bu site sizden bilgi toplamaz.', 'In short: this site does not collect information about you.'], [
    [['İletişim formu', 'Contact form'], ['Form yalnızca doldurma biçimini denetler. Yazdıklarınız bir sunucuya gitmez, kaydedilmez.', 'The form only checks how it is filled in. What you write is not sent to a server or stored.']],
    [['Tarayıcınızda kalanlar', 'What stays in your browser'], ['Sepetiniz, tema seçiminiz, fatura hesabına yazdıklarınız, paneldeki ev ve tasarladığınız odalar kendi tarayıcınızda durur. Tarayıcı verilerini silince onlar da silinir. Oda tasarla’ya eklediğiniz plan fotoğrafı da cihazınızdan çıkmaz.', 'Your cart, your theme choice, what you type into the bill calculator, the demo home and the rooms you design are kept in your own browser. Clear your browser data and they are gone. A floor plan photo you add to the room planner never leaves your device.']],
    [['Barındırma', 'Hosting'], ['Siteyi yayınlayan hizmet, her web sitesinde olduğu gibi IP adresi ve ziyaret saati gibi teknik kayıtları kısa süre tutabilir.', 'As with any website, the hosting service may keep technical logs such as IP address and visit time for a short while.']]
  ]);
const cookies = plain('cookies', ['Çerezler | Yuva', 'Cookies | Yuva'], ['Yuva sitesi çerez kullanmaz, reklam ve ziyaretçi takibi yoktur. Tarayıcınızda hangi kayıtların durduğunu buradan görün.', 'The Yuva site uses no cookies, adverts or visitor tracking. See what is kept in your browser instead.'], ['Çerezler', 'Cookies'],
  ['Bu sitede çerez, reklam ve ziyaretçi takibi yok. Bu yüzden onay penceresi de görmüyorsunuz.', 'This site has no cookies, adverts or visitor tracking. That is why you do not see a consent pop-up.'], [
    [['Çerez nedir?', 'What is a cookie?'], ['Bir sitenin tarayıcınıza bıraktığı küçük kayıttır. Siteyi her açışınızda sunucuya geri gönderilir.', 'A small record a site leaves in your browser. It is sent back to the server each time you open the site.']],
    [['Yerine ne kullanıyoruz?', 'What do we use instead?'], ['Sepet, tema seçimi ve tasarladığınız ev gibi kayıtlar için tarayıcının yerel deposunu kullanıyoruz. Bu kayıtlar sunucuya gitmez.', 'For things like your cart, theme choice and the home you design we use your browser’s local storage. Those records are never sent to a server.']]
  ]);
module.exports = [solutionsPage, supportPage, about, privacy, cookies];

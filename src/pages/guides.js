// Rehber yazılar, yazı sayfaları ve sözlük
const fs = require('fs'), path = require('path');
const { icon, button, picture, crumbs } = require('../components.js'), { guides, byKey } = require('../guides.js');
const glossary = ['tr', 'en'].map(lang => JSON.parse(fs.readFileSync(path.join(__dirname, `../guides/glossary-${lang}.json`), 'utf8')).sort((a, b) => a[0].localeCompare(b[0], lang)));
const LIVE = ['app/dil.js', 'app/calistirici.js', 'app/ev.js', 'app/yazi.js'];

const card = (c, g, lead) => { const x = c.t(...g.text), Tag = 'h3'; return `<a class="card guide-card${lead ? ' guide-lead' : ''}" href="${c.to('guide-' + g.key)}">${picture(c, g.photo, '', lead ? '(min-width:1024px) 588px, calc(100vw - 48px)' : '(min-width:1024px) 384px, (min-width:768px) 45vw, calc(100vw - 48px)', lead)}<div><${Tag}>${x.title}</${Tag}><p>${x.dek}</p><span class="small">${x.minutes} ${c.t('dakikalık okuma', 'min read')}</span></div></a>`; };
const facts = [
  ['nasil-calisir', 'İnternetsiz ne çalışır, önce onu sorun.', 'Kuralları evin içinde çalışan sistemler kesintide ayakta kalır.', 'Ask what works without the internet first.', 'Systems that run their rules inside the home keep going in an outage.'],
  ['protokoller', 'Matter logosu, marka değiştirme özgürlüğüdür.', 'Aynı ampul Apple, Google, Amazon ve Samsung sistemlerine eklenebilir.', 'The Matter logo means freedom to switch brands.', 'The same bulb can join Apple, Google, Amazon and Samsung systems.'],
  ['baslangic', 'Akıllı anahtar için duvarda nötr kablo gerekebilir.', 'Eski evlerde bulunmayabilir. Almadan önce elektrikçiye baktırın.', 'A smart switch may need a neutral wire.', 'Older homes may not have one. Ask an electrician before you buy.'],
  ['guvenlik', 'Akıllı cihazların yeri misafir ağıdır.', 'Bilgisayarınız ve telefonunuz ana ağda kalsın.', 'Smart devices belong on the guest network.', 'Keep your computer and phone on the main one.'],
  ['guvenlik', 'Kapı önü kamerasının kuralı var.', 'Komşunun içerisini göremez, ses kaydetmemeli, kayıt yapıldığı bildirilmeli.', 'Door cameras come with rules.', 'They must not see into a neighbour’s home or record sound, and people must be told they are being filmed.'],
  ['acil-durum', 'Gaz kokusunda hiçbir düğmeye dokunmayın.', 'Pencereyi açın, vanayı kapatın, dışarı çıkıp 187’yi arayın.', 'If you smell gas, do not touch any switch.', 'Open a window, close the valve, go outside and call the gas emergency line (187 in Türkiye).'],
  ['aile', 'Sensör pilleri küçük çocuk için tehlikelidir.', 'Yutulan düğme pil 2 saatte ağır yanık yapabilir. Beklemeden acile gidin.', 'Sensor batteries are dangerous for small children.', 'A swallowed button battery can cause severe burns within 2 hours. Go to the emergency room at once.'],
  ['kiraci', 'Kiracıysanız izni yazılı alın.', 'Ampul, priz ve pilli sensör için duvara dokunmanız gerekmez.', 'If you rent, get permission in writing.', 'Bulbs, plugs and battery sensors need no work on the walls.']
];
const research = [
  ['otomasyon', 78, 78, '78', 'İstenen otomasyonların tek tetikleyici ve tek eylemle kurulabilen kısmı', '318 kişilik anket, Brown ve Carnegie Mellon, 2014', 'Wanted automations that need just one trigger and one action', 'Survey of 318 people, Brown and Carnegie Mellon, 2014'],
  ['enerji', 15, 15, '15', 'Öğrenen termostatla soğutmada ölçülen tasarruf', 'ABD evleri, üreticinin derlediği çalışmalar', 'Cooling savings measured with a learning thermostat', 'US homes, studies compiled by the manufacturer'],
  ['enerji', 10, 12, '10–12', 'Aynı termostatla ısıtmada ölçülen tasarruf', 'ABD evleri, üreticinin derlediği çalışmalar', 'Heating savings measured with the same thermostat', 'US homes, studies compiled by the manufacturer'],
  ['enerji', 3, 12, '3–12', 'Bekleyen cihazların ev elektriğindeki payı', '17 ülkeden tahminler, Berkeley Laboratuvarı, 2001', 'Share of home electricity used by devices on standby', 'Estimates from 17 countries, Berkeley Lab, 2001']
];
const percent = (c, n) => c.lang === 'tr' ? '%' + n : n + '%';

const index = {
  id: 'guides', section: 'support',
  title: ['Rehber yazılar: akıllı ev için bilmeniz gerekenler | Yuva', 'Guides: what to know about smart homes | Yuva'],
  description: ['Akıllı ev üzerine 12 rehber yazı: nasıl çalışır, protokoller, güvenlik, enerji, kiracılar ve aileler için öneriler. Hepsi kaynaklı.', '12 guides to smart homes: how they work, protocols, security, energy, and advice for renters and families. All with sources.'],
  body: c => {
    const { t } = c, [first, ...rest] = guides;
    return `${crumbs(c, [t('Destek', 'Support'), c.to('support')], [t('Rehber yazılar', 'Guides')])}
<section class="page-head wrap"><h1>${t('Evinizi akıllandırmadan önce okuyun', 'Read this before you make your home smart')}</h1><p class="lead">${t('Reklamsız, kaynaklı 12 kısa yazı. Kafanıza takılan bir kelime olursa', '12 short guides with sources and no adverts. If a word puzzles you, look it up in the')} <a class="inline-link" href="${c.to('glossary')}">${t('sözlüğe bakın', 'glossary')}</a>.</p></section>
<section class="wrap guides-section" id="${t('yazilar', 'all')}"><h2 class="sr-only">${t('Bütün yazılar', 'All guides')}</h2><div class="guide-list">${card(c, first, true)}${rest.map(g => card(c, g)).join('')}</div></section>
<section class="section white" id="${t('bilinmesi-gerekenler', 'facts')}"><div class="wrap grid facts"><h2>${t('Para harcamadan önce bilinmesi gerekenler', 'What to know before spending money')}</h2><ul>${facts.map(([k, a, b, x, y]) => `<li><a href="${c.to('guide-' + k)}"><h3>${t(a, x)}</h3><p>${t(b, y)}</p></a></li>`).join('')}</ul></div></section>
<section class="section" id="${t('arastirmalar', 'research')}"><div class="wrap"><h2>${t('Araştırmalar ne ölçtü?', 'What did the research measure?')}</h2><div class="research">${research.map(([k, lo, hi, n, a, b, x, y]) => `<a href="${c.to('guide-' + k)}"><b>${percent(c, n)}</b><i style="--a:${lo};--b:${hi}"></i><span>${t(a, x)}<span class="small">${t(b, y)}</span></span></a>`).join('')}</div></div></section>`;
  }
};

const guide = (g, i) => ({
  id: 'guide-' + g.key, section: 'support', scripts: LIVE, guide: g,
  title: g.text.map(x => `${x.title} | Yuva`), description: g.text.map(x => x.dek),
  body: c => {
    const { t } = c, x = t(...g.text), next = guides[(i + 1) % guides.length], prev = guides[(i + guides.length - 1) % guides.length];
    // Dar ekranda tablo satırları karta dönüşür: her hücre kendi başlığını taşır
    const body = x.body.replace(/<table class="stack">([\s\S]*?)<\/table>/g, (m, inner) => {
      const labels = [...inner.matchAll(/<th>([\s\S]*?)<\/th>/g)].map(h => h[1]);
      return '<table class="stack">' + inner.replace(/<tr>(<td>[\s\S]*?)<\/tr>/g, (r, cells) => { let n = 0; return '<tr>' + cells.replace(/<td>/g, () => `<td data-l="${labels[n++]}">`) + '</tr>'; }) + '</table>';
    }).replace(/href="yazi-([a-z-]+)\.html"/g, (m, k) => `href="${c.to('guide-' + k)}"`).replace(/href="panel\.html/g, `href="${c.to('app')}`);
    return `${crumbs(c, [t('Destek', 'Support'), c.to('support')], [t('Rehber yazılar', 'Guides'), c.to('guides')], [x.title])}
<header class="guide-head wrap grid"><div><h1>${x.title}</h1><p class="lead">${x.dek}</p><p class="small">${t('22 Aralık 2026', '22 December 2026')}, ${x.minutes} ${t('dakikalık okuma', 'min read')}</p></div>${picture(c, g.photo, x.alt, '(min-width:1024px) 588px, calc(100vw - 48px)', true)}</header>
<div class="white"><div class="wrap grid guide-body"><article class="prose"><section class="short" aria-label="${t('Kısaca', 'In short')}"><h2>${t('Kısaca', 'In short')}</h2><ul>${x.short.map(s => `<li>${icon('check')}<span>${s}</span></li>`).join('')}</ul></section>
${body}
<section class="sources"><h2>${t('Kaynaklar', 'Sources')}</h2><ul>${x.sources.map(s => `<li><a href="${s[1]}">${s[0]}</a></li>`).join('')}</ul></section></article>
<aside class="live" aria-label="${t('Yazının ekranı', 'The screen from this guide')}"><div class="phone" data-screen="${g.screen}" role="group" aria-label="${t('Çalışan telefon ekranı', 'Working phone screen')}"><div class="glass"></div></div><p class="small">${x.screenNote}</p>${button(t('Uygulamada Aç', 'Open in the App'), `${c.to('app')}#${g.route}`, 'secondary')}</aside></div></div>
<nav class="wrap more-guides" aria-label="${t('Diğer yazılar', 'More guides')}">${[[prev, 'left', t('Önceki yazı', 'Previous guide')], [next, 'right', t('Sonraki yazı', 'Next guide')]].map(([n, i, label]) => `<a class="card" href="${c.to('guide-' + n.key)}">${icon(i)}<span><span class="small">${label}</span><b>${t(...n.text).title}</b></span></a>`).join('')}</nav>`;
  }
});

const glossaryPage = {
  id: 'glossary', section: 'support', scripts: ['glossary.js'],
  title: ['Akıllı ev sözlüğü: hub, Matter, Zigbee ne demek? | Yuva', 'Smart home glossary: hub, Matter, Zigbee explained | Yuva'],
  description: ['Akıllı ev kutularında ve yazılarda geçen 39 terimin birer cümlelik Türkçe açıklaması: hub, Matter, Zigbee, nötr kablo ve diğerleri.', '39 smart home terms explained in one or two plain sentences: hub, Matter, Zigbee, neutral wire and more.'],
  body: c => {
    const { t } = c, list = glossary[c.lang === 'tr' ? 0 : 1], letter = g => g[0][0].toLocaleUpperCase(c.lang), letters = [...new Set(list.map(letter))];
    return `${crumbs(c, [t('Destek', 'Support'), c.to('support')], [t('Sözlük', 'Glossary')])}
<section class="page-head wrap"><h1>${t('Akıllı ev sözlüğü', 'Smart home glossary')}</h1><p class="lead">${t(`Yazılarda ve ürün kutularında geçen ${list.length} terim, kısaca.`, `${list.length} terms from our guides and from product boxes, in short.`)}</p><div class="field search"><label for="search">${t('Terim ara', 'Search a term')}</label><input id="search" type="search" autocomplete="off" placeholder="${t('Örneğin: nötr', 'For example: neutral')}"></div></section>
<section class="white"><div class="wrap terms">${letters.map(l => `<section><h2>${l}</h2><dl>${list.filter(g => letter(g) === l).map(g => `<div><dt>${g[0]}</dt><dd>${g[1]} <a class="inline-link" href="${c.to('guide-' + g[2])}">${t(...byKey[g[2]].text).title}</a></dd></div>`).join('')}</dl></section>`).join('')}<p class="no-term lead" role="status" hidden>${t('Bu terim sözlükte yok. Daha kısa bir parça yazmayı deneyin.', 'That term is not in the glossary. Try typing a shorter part of it.')}</p></div></section>`;
  }
};
module.exports = [index, ...guides.map(guide), glossaryPage];

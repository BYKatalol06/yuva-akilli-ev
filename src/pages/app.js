// Yuva uygulaması (kontrol paneli) ve Oda tasarla. İkisi de kendi üst çubuğunu kullanır.
const robot = require('../logo.js'), { byKey } = require('../guides.js');

const RELATED = { panel: 'arayuz', odalar: 'nasil-calisir', oda: 'nasil-calisir', otomasyon: 'otomasyon', 'otomasyon-duzenle': 'otomasyon', enerji: 'enerji', klima: 'enerji', guvenlik: 'guvenlik', kamera: 'guvenlik', ayarlar: 'guvenlik', etkinlik: 'otomasyon', 'acil-durum': 'acil-durum', baglanti: 'acil-durum', isik: 'kiraci', 'cihaz-ekle': 'protokoller', bildirimler: 'aile', giris: 'guvenlik', kurulum: 'baslangic', 'bos-ev': 'home-assistant' };
const ic = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
// Telefonda yazıların yerini simgeler alır, ekran seçme kutusuna yer kalır
const views = t => `<div class="switch" role="group" aria-label="${t('Görünüm', 'View')}"><button type="button" data-view="web" title="${t('Bilgisayar', 'Desktop')}">${ic('M3 5h18v11H3zM9 20h6M12 16v4')}<span>${t('Bilgisayar', 'Desktop')}</span></button><button type="button" data-view="mobil" title="${t('Telefon', 'Phone')}">${ic('M7 3h10v18H7zM11 18h2')}<span>${t('Telefon', 'Phone')}</span></button></div>`;
// Oda tasarla'nın gece düğmesi kendi araç çubuğunda; telefonda tema, Profil ve ayarlar ekranından değişir
const theme = t => `<button type="button" class="theme" id="tema" aria-pressed="false" aria-label="${t('Koyu tema', 'Dark theme')}" title="${t('Koyu tema', 'Dark theme')}">${ic('M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10z')}</button>`;
const bar = (c, middle, view) => `<header class="bar"><a class="brand" href="${c.to('home')}" aria-label="${c.t('Yuva ana sayfa', 'Yuva home page')}"><span>${robot}</span>Yuva</a>${middle}<a class="lang" href="${c.other}" hreflang="${c.t('en', 'tr')}" lang="${c.t('en', 'tr')}" aria-label="${c.t('EN, English version', 'TR, Türkçe sürüm')}">${c.t('EN', 'TR')}</a>${view}</header>`;
const needsScript = c => `<noscript><p>${c.t('Bu sayfa için tarayıcınızda JavaScript açık olmalı.', 'This page needs JavaScript to be turned on in your browser.')}</p></noscript>`;

const app = {
  id: 'app', tool: true, scripts: ['app/dil.js', 'app/calistirici.js', 'app/ev.js', 'app/panel.js'],
  title: ['Yuva uygulaması: canlı kontrol paneli', 'The Yuva app: live control panel'],
  description: ['Işıklar, klima, kilitler, enerji ve sahneler. Yuva uygulamasının 19 ekranını örnek bir evde, bilgisayar ya da telefon görünümünde deneyin.', 'Lights, climate, locks, energy and scenes. Try the 19 screens of the Yuva app on a sample home, in desktop or phone view.'],
  body: c => {
    const { t } = c, related = Object.fromEntries(Object.entries(RELATED).map(([k, g]) => [k, [c.to('guide-' + g), t(...byKey[g].text).title]]));
    return `${bar(c, `<a class="about" id="ilgili" href="${c.to('guide-arayuz')}"></a><a class="design-link" href="${c.to('planner')}">${t('Oda tasarla', 'Room planner')}</a><label class="pick">${t('Ekran', 'Screen')}<select id="ekran-sec"></select></label>${theme(t)}`, views(t))}
${needsScript(c)}
<main id="sahne"><h1 class="sr">${t('Yuva uygulaması', 'The Yuva app')}</h1><nav id="liste" aria-label="${t('Telefon ekranları', 'Phone screens')}"></nav><div id="kutu"></div></main>
<script>window.APP = ${JSON.stringify({ planner: c.to('planner'), name: t('Yuva uygulaması', 'Yuva app'), relatedLabel: t('İlgili yazı: ', 'Related guide: '), related })};</script>`;
  }
};

const tool = (act, name, d, cls = '', more = '') => `<button type="button" class="od-b icon late${cls}" data-act="${act}" aria-label="${name}" title="${name}"${more}>${ic(d)}</button>`;
const planner = {
  id: 'planner', tool: true, translate: true, css: 'app/oda/oda.css', attrs: 'class="design" data-view="web"',
  wide: ['app/oda/gercek.js', 'app/oda/gorunum3b.js'], // 3D motoru: geniş ekranda hemen, telefonda sayfadan sonra iner (ekran.js, load3D)
  scripts: ['app/dil.js', 'app/calistirici.js', 'app/ev.js', ...['esyalar', 'model', 'ev-plani', 'hazir-evler', 'cihaz', 'plan', 'cevre', 'ekran'].map(f => `app/oda/${f}.js`)],
  title: ['Oda tasarla: evinizi 2D ve 3D çizin | Yuva', 'Room planner: draw your home in 2D and 3D | Yuva'],
  description: ['Hazır bir plan seçin ya da odanızı duvar boylarıyla çizin. Kapı, pencere, eşya ve akıllı cihaz yerleştirin, sonucu 3D görün.', 'Pick a ready plan or draw your room by its wall lengths. Place doors, windows, furniture and smart devices, then see it in 3D.'],
  body: c => `${bar(c, `<a class="about" href="${c.to('app')}">${c.t('Yuva uygulaması', 'The Yuva app')}</a><a class="design-link back" href="${c.to('app')}">${c.t('Uygulama', 'App')}</a>`, views(c.t))}
${needsScript(c)}
<main id="sahne"><h1 class="sr">Oda tasarla</h1>
<div class="od" id="od">
<aside class="od-side od-lib" aria-label="Odaya ekle"><div class="od-head"><h2>Odaya ekle</h2><button type="button" class="od-b od-x" data-act="close">Kapat</button></div><div id="ekle"></div></aside>
<div class="od-center">
<div class="od-tools">
<select id="oda-sec" aria-label="Oda"></select>
<button type="button" class="od-b new" data-act="new" aria-label="Yeni oda">${ic('M12 5v14M5 12h14')}<span class="word">Yeni oda</span></button>
<button type="button" class="od-b plan" id="ev-dugme" data-act="house" aria-label="Bütün ev" aria-pressed="true">${ic('M3 3h18v18H3zM3 12h7M14 12h7M12 3v6M12 15v6')}<span class="word">Bütün ev</span></button>
<div class="od-seg" role="group" aria-label="Çizim"><button type="button" data-act="show-2d">2D</button><button type="button" data-act="show-3d">3D</button><button type="button" data-act="show-both">Yan yana</button></div>
<div class="od-late">${tool('undo', 'Geri al', 'M9 7 4 12l5 5M4 12h10a5 5 0 0 1 0 10h-2', ' edit')}
${tool('redo', 'Yinele', 'm15 7 5 5-5 5M20 12H10a5 5 0 0 0 0 10h2', ' edit')}
${tool('night', 'Gece', 'M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10z', '', ' id="gece"')}
${tool('shade', 'Gölgeler', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 3v18M12 7.5h7.8M12 12h9M12 16.5h7.8', '', ' id="golge" aria-pressed="true"')}
${tool('fit', 'Sığdır', 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5')}</div>
</div>
<div class="od-planes" id="duzlem">
<div class="od-plane p2"><svg id="plan" tabindex="0" role="application" aria-label="Odanın 2D planı. Seçili parçayı ok tuşlarıyla taşıyın, R ile çevirin, Delete ile kaldırın."></svg></div>
<div class="od-plane p3" id="uc-kap"><canvas id="uc" tabindex="0" role="application"></canvas><svg id="rozet" aria-hidden="true"></svg><button type="button" class="od-b main od-out" id="disari" data-act="outside" hidden>Dışarıdan bak</button><p class="od-help"><span id="uc-ipucu"></span></p><p id="uc-yok" class="od-help" hidden><span>Bu tarayıcıda 3D görünüm açılamadı. 2D planla devam edebilirsiniz.</span></p>
</div>
<div class="od-draw"><p id="ciz-yazi" role="status"></p><button type="button" class="od-b" data-act="draw-back">Noktayı geri al</button><button type="button" class="od-b" data-act="draw-stop">Vazgeç</button><button type="button" class="od-b main" data-act="draw-end">Bitir</button></div>
</div>
<div class="od-tabs"><button type="button" data-act="tab-add">${ic('M12 5v14M5 12h14')}Ekle<span class="od-n" id="bekleyen-sayi" hidden></span></button><button type="button" data-act="tab-walls">${ic('M4 4h16v9h-7v7H4zM8 4v3M12 4v3M16 4v3')}Duvarlar</button><button type="button" data-act="tab-room">${ic('M4 7h10M18 7h2M4 17h2M10 17h10M14 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0M6 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0')}Oda</button></div>
<p class="od-say" id="soyle" role="status"></p>
</div>
<aside class="od-side od-props" id="ayar" aria-label="Ayarlar" tabindex="-1"></aside>
</div>
</main>
<dialog class="od-new" id="yeni-oda" aria-labelledby="yeni-baslik"><form method="dialog"><h2 id="yeni-baslik">Yeni oda</h2>
<label class="od-field">Odanın adı<input class="od-in" name="ad" list="oda-adlari" maxlength="30" autocomplete="off" placeholder="Örneğin: Çalışma odası"></label><datalist id="oda-adlari"></datalist>
<fieldset class="od-shapes" id="sekiller"></fieldset>
<div class="od-two od-size"><label class="od-field">Eni (cm)<input class="od-in" type="number" name="en" inputmode="numeric" min="150" max="2000" value="400" required></label><label class="od-field">Boyu (cm)<input class="od-in" type="number" name="boy" inputmode="numeric" min="150" max="2000" value="350" required></label></div>
<p class="od-note">Her duvarın boyunu sonra tek tek değiştirebilirsiniz.</p>
<div class="end"><button type="button" class="od-b" value="cancel">Vazgeç</button><button type="button" class="od-b main" value="ok">Odayı oluştur</button></div></form></dialog>
<dialog class="od-new od-plans" id="hazir-ev" aria-labelledby="hazir-baslik"><h2 id="hazir-baslik">Hazır ev planı seç</h2><p class="od-note" id="hazir-not"></p><div id="hazir-liste"></div><div class="end"><button type="button" class="od-b" data-photo="1">Kendi planımın fotoğrafı var</button><button type="button" class="od-b">Vazgeç</button></div></dialog>
<dialog class="ft" id="foto" aria-labelledby="ft-baslik">
<header class="ft-top"><h2 id="ft-baslik">Kat planından ev kur</h2><ol id="ft-adim"><li>Fotoğraf</li><li>Ölçü</li><li>Odalar</li></ol><button type="button" class="od-b" data-ft="close">Kapat</button></header>
<div class="ft-stage" id="ft-alan"><canvas id="ft-foto"></canvas><svg id="ft-cizim" tabindex="0" role="application" aria-label="Kat planı fotoğrafı ve çizdiğiniz odalar. Seçili odayı ok tuşlarıyla kaydırın, Delete ile silin."></svg><canvas id="ft-mercek" width="240" height="240" hidden></canvas>
<div class="ft-drop" id="ft-bos">${ic('M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5M15 9h.01')}<button type="button" class="od-b main" data-ft="pick">Plan fotoğrafı seç</button><p>Bilgisayarda dosyayı buraya sürükleyebilir ya da yapıştırabilirsiniz.</p></div>
<div class="ft-tools"><button type="button" class="od-b icon" id="ft-al" data-ft="undo" aria-label="Geri al" title="Geri al">${ic('M9 7 4 12l5 5M4 12h10a5 5 0 0 1 0 10h-2')}</button><button type="button" class="od-b icon" id="ft-yinele" data-ft="redo" aria-label="Yinele" title="Yinele">${ic('m15 7 5 5-5 5M20 12H10a5 5 0 0 0 0 10h2')}</button><button type="button" class="od-b icon" id="ft-boy" data-ft="fit" aria-label="Sığdır" title="Sığdır">${ic('M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5')}</button></div></div>
<div class="ft-side"><div id="ft-yan"></div><div class="ft-end"><button type="button" class="od-b" id="ft-geri" data-ft="back">Geri</button><button type="button" class="od-b main" id="ft-ileri" data-ft="next">Devam</button></div></div>
<input type="file" id="ft-dosya" accept="image/*" hidden></dialog>`
};
module.exports = [app, planner];

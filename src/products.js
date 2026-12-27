// Ürünler. Bütün fiyatlar örnektir. Metinler [Türkçe, İngilizce] sırasıyla yazılır.
const W = ['Garanti', 'Warranty'], TWO = ['2 yıl', '2 years'], LINK = ['Bağlantı', 'Connection'];
const products = [
  {
    key: 'lamp', slug: ['urun-yuva-lamba', 'product-yuva-lamp'], cat: 'aydinlatma', price: 1290, tone: 'amber', featured: true,
    name: ['Yuva Lamba', 'Yuva Lamp'], short: ['Gün batımında kendiliğinden yanar, siz uyurken kısılır.', 'Turns on at sunset and dims while you fall asleep.'], tiny: ['Gün batımında kendi yanar', 'Turns on at sunset'],
    text: ['Masanıza yakışan, gün batımında kendiliğinden yanan bir lamba. Sıcak beyazdan gün ışığına kadar istediğiniz tona ayarlanır.', 'A table lamp that looks right on your desk and turns on by itself at sunset. Set any tone from warm white to daylight.'],
    brief: ['Gün batımında kendiliğinden yanar. Sıcak beyazdan gün ışığına kadar ayarlanır.', 'Turns on by itself at sunset. Adjusts from warm white to daylight.'],
    colors: [['cream', ['Krem', 'Cream']], ['black', ['Siyah', 'Black']], ['sage', ['Adaçayı yeşili', 'Sage green']]],
    specs: [[LINK, ['Matter, Wi-Fi', 'Matter, Wi-Fi']], [['Parlaklık', 'Brightness'], ['%1 ile %100 arası', '1% to 100%']], [['Işık rengi', 'Light colour'], ['2200K ile 6500K arası', '2200K to 6500K']], [W, TWO]],
    scene: { title: ['Sahnelerle birlikte daha güzel', 'Even better with scenes'], text: ['Lambayı bir sahneye ekleyin. İyi Geceler dediğinizde yavaşça kısılıp söner, sabah Günaydın ile yeniden yanar.', 'Add the lamp to a scene. Say Good Night and it fades out slowly, then comes back on with Good Morning.'], devices: ['lamp', 'climate'], image: ['bedroom', 'Çatı katında, başucu lambası yanan bir yatak odası', 'An attic bedroom with a bedside lamp glowing'] }
  },
  {
    key: 'hub', slug: ['urun-yuva-hub', 'product-yuva-hub'], cat: 'enerji iklim guvenlik aydinlatma', price: 2490, tone: 'blue',
    name: ['Yuva Hub', 'Yuva Hub'], title: ['Yuva Hub: akıllı evin merkezi', 'Yuva Hub: the heart of your smart home'], short: ['Evin merkezi, internetsiz de çalışır.', 'The heart of the home. Works offline too.'],
    text: ['Bütün cihazlarınızı tek yerde toplayan küçük kutu. Kurallar evin içinde çalışır, bu yüzden internet kesilse de ışıklar yanar.', 'A small box that brings every device together. Rules run inside your home, so the lights still work when the internet is down.'],
    specs: [[LINK, ['Matter, Thread, Zigbee, Wi-Fi', 'Matter, Thread, Zigbee, Wi-Fi']], [['Cihaz sayısı', 'Devices'], ['En çok 200', 'Up to 200']], [['Güç', 'Power'], ['USB-C, 5 W', 'USB-C, 5 W']], [W, TWO]],
    box: [['Yuva Hub', 'USB-C kablo ve adaptör', 'Ağ kablosu, 1 m', 'Kurulum kartı'], ['Yuva Hub', 'USB-C cable and adapter', 'Network cable, 1 m', 'Setup card']],
    scene: { title: ['Evdeki herkes aynı evi görür', 'Everyone sees the same home'], text: ['Biri ışığı kapatınca diğerinin telefonunda da kapanır. Çocuklara ve misafirlere yalnızca gereken yetkiyi verirsiniz.', 'When one person turns off a light, it turns off on every phone. Give children and guests only the access they need.'], devices: ['door', 'climate'], image: ['family', 'Kanepede oturan anne ve oğlu, elinde kumanda', 'A mother and son on the sofa, remote in hand'] }
  },
  {
    key: 'bulb', slug: ['urun-akilli-ampul', 'product-smart-bulb'], cat: 'aydinlatma', price: 349, tone: 'amber',
    name: ['Akıllı Ampul', 'Smart Bulb'], short: ['Sıcak beyazdan gün ışığına ayarlanır.', 'Adjusts from warm white to daylight.'],
    text: ['Eski ampulü çıkarın, bunu takın. Duvardaki anahtara ve kablolara dokunmadan ışığı telefondan kısar, rengini değiştirirsiniz.', 'Take out the old bulb, screw this one in. Dim it and change its tone from your phone, with no wiring work.'],
    specs: [[LINK, ['Matter, Thread', 'Matter, Thread']], [['Duy', 'Fitting'], ['E27', 'E27']], [['Işık akısı', 'Brightness'], ['806 lümen', '806 lumens']], [W, TWO]],
    box: [['Akıllı Ampul', 'Kurulum kartı'], ['Smart Bulb', 'Setup card']],
    scene: { title: ['Film gecesi tek dokunuşta', 'Movie night in one tap'], text: ['Film Modu tavan ışığını kapatır, köşedeki ampulü kısar. Film bitince ışıklar yavaşça geri gelir.', 'Movie Mode turns off the ceiling light and dims the corner bulb. When the film ends, the lights come back slowly.'], devices: ['lamp', 'climate'], image: ['hero-movie', 'Salonda iki köpeğiyle kanepede oturan biri', 'A person on the sofa with two dogs'] }
  },
  {
    key: 'lock', slug: ['urun-akilli-kilit', 'product-smart-lock'], cat: 'guvenlik', price: 4990, tone: 'green',
    name: ['Akıllı Kilit', 'Smart Lock'], short: ['Telefonla açılır, kendiliğinden kilitlenir.', 'Opens with your phone and locks itself.'],
    text: ['Var olan kilidin iç tarafına takılır, dışarıdan görünmez. Siz çıkınca kendisi kilitler, misafire süreli şifre verirsiniz.', 'Fits on the inside of your existing lock and stays invisible from outside. It locks when you leave, and guests get a timed code.'],
    specs: [[LINK, ['Matter, Thread, Bluetooth', 'Matter, Thread, Bluetooth']], [['Pil', 'Battery'], ['4 adet AA, yaklaşık 1 yıl', '4 AA, about 1 year']], [['Yedek açma', 'Backup'], ['Fiziksel anahtar', 'Physical key']], [W, TWO]],
    box: [['Akıllı Kilit', '4 adet AA pil', 'Montaj parçaları', 'Kurulum kartı'], ['Smart Lock', '4 AA batteries', 'Mounting parts', 'Setup card']],
    scene: { title: ['Kapıyı kilitledim mi, diye düşünmeyin', 'Stop wondering if you locked the door'], text: ['Evden Çıkış sahnesi kapıyı kilitler, ışıkları kapatır. Unutulan bir şey varsa telefonunuza haber gelir.', 'The Leaving Home scene locks the door and turns off the lights. If something was left on, your phone tells you.'], devices: ['door', 'lamp'], image: ['hero-evening', 'Akşam vakti ışıkları yanan iki katlı ev', 'A two-storey house at dusk with its lights on'] }
  },
  {
    key: 'thermostat', slug: ['urun-termostat', 'product-thermostat'], cat: 'iklim enerji', price: 2190, tone: 'blue',
    name: ['Termostat', 'Thermostat'], short: ['Siz dönmeden evi ısıtır.', 'Warms the house before you return.'],
    text: ['Evde kimse yokken sıcaklığı düşürür, dönüş yoluna çıktığınızda yeniden ısıtır. Kombinizle uyumunu almadan önce kontrol edin.', 'Lowers the temperature when nobody is home and warms up again when you head back. Check it fits your boiler before buying.'],
    specs: [[LINK, ['Matter, Wi-Fi', 'Matter, Wi-Fi']], [['Ayar aralığı', 'Range'], ['5°C ile 30°C arası', '5°C to 30°C']], [['Montaj', 'Installation'], ['Yetkili servis', 'Certified installer']], [W, TWO]],
    box: [['Termostat', 'Duvar tabanı', 'Masa ayağı', 'Kurulum kartı'], ['Thermostat', 'Wall base', 'Table stand', 'Setup card']],
    scene: { title: ['En kârlı kural: evde kimse yokken kıs', 'The rule that saves most: turn down when out'], text: ['Son kişi çıkınca sıcaklık düşer. Siz yaklaşınca ev ısınmaya başlar, kapıyı açtığınızda hazır olur.', 'The temperature drops when the last person leaves. It starts warming as you get closer, ready when you open the door.'], devices: ['climate', 'door'], image: ['guide-termostat', 'Elindeki telefona bakarken duvardaki termostatı ayarlayan bir kadın', 'A woman adjusting a wall thermostat while looking at her phone'] }
  },
  {
    key: 'camera', slug: ['urun-ic-kamera', 'product-indoor-camera'], cat: 'guvenlik', price: 1890, tone: 'green',
    name: ['İç Kamera', 'Indoor Camera'], short: ['Hareketi görür, size haber verir.', 'Spots movement and lets you know.'],
    text: ['Evde yokken içeride hareket olursa haber verir. Gizlilik modunda merceği kapanır, siz eve gelince kendiliğinden durur.', 'Lets you know about movement while you are out. In privacy mode the lens closes, and it stops by itself when you get home.'],
    specs: [[LINK, ['Wi-Fi', 'Wi-Fi']], [['Görüntü', 'Video'], ['1080p, 120° açı', '1080p, 120° view']], [['Kayıt', 'Storage'], ['Evdeki hub’da, 7 gün', 'On the hub at home, 7 days']], [W, TWO]],
    box: [['İç Kamera', 'USB-C kablo ve adaptör', 'Duvar aparatı', 'Kurulum kartı'], ['Indoor Camera', 'USB-C cable and adapter', 'Wall mount', 'Setup card']],
    scene: { title: ['Siz evdeyken gözünü kapatır', 'It closes its eye when you are home'], text: ['Eve geldiğinizde kamera gizlilik moduna geçer. Kaydın ne zaman yapıldığını etkinlik geçmişinden görürsünüz.', 'When you arrive, the camera switches to privacy mode. The activity history shows exactly when it recorded.'], devices: ['door', 'lamp'], image: ['modern-house', 'Akşam ışıkları yanan modern bir ev', 'A modern house lit up in the evening'] }
  },
  {
    key: 'plug', slug: ['urun-akilli-priz', 'product-smart-plug'], cat: 'enerji', price: 449, tone: 'gray',
    name: ['Akıllı Priz', 'Smart Plug'], short: ['Ne kadar harcadığını gösterir.', 'Shows how much power you use.'],
    text: ['Sıradan bir cihazı açılıp kapanabilir yapar ve ne kadar harcadığını ölçer. Taşınırken yanınıza alırsınız.', 'Makes an ordinary appliance switchable and measures what it uses. Take it with you when you move.'],
    specs: [[LINK, ['Matter, Wi-Fi', 'Matter, Wi-Fi']], [['En çok yük', 'Maximum load'], ['16 A, 3680 W', '16 A, 3680 W']], [['Ölçüm', 'Metering'], ['Anlık ve günlük', 'Live and daily']], [W, TWO]],
    box: [['Akıllı Priz', 'Kurulum kartı'], ['Smart Plug', 'Setup card']],
    scene: { title: ['Önce ölçün, sonra karar verin', 'Measure first, then decide'], text: ['Bir hafta takılı bırakın. Çok harcayan ama az kullanılan cihazı bulduğunuzda ona bir kapanma saati verin.', 'Leave it plugged in for a week. When you find the appliance that uses a lot but is rarely needed, give it an off time.'], devices: ['lamp', 'climate'], image: ['guide-mutfak', 'Mavi tezgâhlı, geniş pencereli aydınlık bir mutfak', 'A bright kitchen with blue counters and wide windows'] }
  }
];

// Tasarımdaki ürün çizimleri: 200×160 alana göre
const box = (x, y, w, h, r, fill, line, cls) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"${line ? ` stroke="${line}"` : ''}${cls ? ' class="art-body"' : ''}/>`;
const ART = {
  hub: box(40, 20, 120, 120, 32, '#fff', '#dadde6', 1) + box(68, 48, 64, 64, 32, '#e8eeff') + box(91, 71, 18, 18, 9, '#2350d8'),
  bulb: box(36, 0, 128, 128, 64, '#fbe0b8') + box(56, 14, 88, 88, 44, '#fff', '', 1) + box(80, 92, 40, 22, 8, '#fff') + box(82, 114, 36, 10, 4, '#8a8f88') + box(84, 126, 32, 10, 4, '#8a8f88') + box(90, 138, 20, 9, 4, '#5a606b'),
  lock: box(62, 4, 76, 152, 26, '#15171c', '', 1) + box(76, 20, 48, 64, 16, '#3d424c') + box(94, 46, 12, 12, 6, '#7fd6a0') + box(78, 104, 92, 20, 10, '#c4c8c0', '#8a8f88') + box(80, 98, 32, 32, 16, '#fff', '#c4c8c0'),
  thermostat: box(32, 12, 136, 136, 68, '#fff', '', 1) + box(42, 22, 116, 116, 58, '#2350d8') + box(50, 30, 100, 100, 50, '#15171c') + '<text x="100" y="92" text-anchor="middle">23°</text>',
  camera: box(90, 104, 20, 34, 4, '#c4c8c0') + box(58, 134, 84, 14, 7, '#fff', '#c4c8c0') + box(44, 4, 112, 112, 56, '#fff', '', 1) + box(60, 20, 80, 80, 40, '#15171c') + box(80, 40, 40, 40, 20, '#3d424c') + box(94, 48, 12, 12, 6, '#8fb0ff') + box(97, 104, 6, 6, 3, '#2f9e5b'),
  plug: box(36, 16, 128, 128, 30, '#fff', '#dadde6', 1) + box(58, 38, 84, 84, 42, '#e3e5e0') + box(78, 74, 13, 13, 6.5, '#15171c') + box(109, 74, 13, 13, 6.5, '#15171c') + box(146, 24, 8, 8, 4, '#2350d8')
};
const art = key => `<svg class="art" viewBox="0 0 200 160" aria-hidden="true">${ART[key]}</svg>`;
const price = (c, n) => c.lang === 'tr' ? n.toLocaleString('tr-TR') + ' TL' : n.toLocaleString('en-US') + ' TL';

module.exports = { products, art, price };

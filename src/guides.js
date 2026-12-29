// Rehber yazılar: src/guides/tr ve src/guides/en içindeki aynı adlı dosyalar bir yazının iki dilidir.
// Dosyanın başı bilgiler (JSON), "---" satırından sonrası yazının kendisidir.
const fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, 'guides');
const read = (lang, file) => {
  const [head, ...rest] = fs.readFileSync(path.join(DIR, lang, file), 'utf8').replace(/\r/g, '').split('\n---\n'), body = rest.join('\n---\n').trim();
  return { ...JSON.parse(head), body, minutes: Math.max(2, Math.round(body.replace(/<[^>]+>/g, ' ').split(/\s+/).length / 180)) };
};
const SLUG = { 'nasil-calisir': 'how-it-works', protokoller: 'protocols', baslangic: 'getting-started', guvenlik: 'security', enerji: 'energy', otomasyon: 'automations', 'acil-durum': 'emergencies', arayuz: 'interface', 'home-assistant': 'home-assistant', 'kendin-yap': 'build-a-sensor', kiraci: 'renters', aile: 'family' };
// Telefon ekranı → paneldeki adresi
const ROUTE = { 'Mobile-Room': 'oda', 'Mobile-AddDevice': 'cihaz-ekle', 'Mobile-Onboarding': 'kurulum', 'Mobile-Camera': 'kamera', 'Mobile-Energy': 'enerji', 'Mobile-Automation': 'otomasyon-duzenle', 'Mobile-Alert': 'acil-durum', 'Mobile-Home': 'panel', 'Mobile-Empty': 'bos-ev', 'Mobile-Climate': 'klima', 'Mobile-Light': 'isik', 'Mobile-Notifications': 'bildirimler' };
const guides = fs.readdirSync(path.join(DIR, 'tr')).sort((a, b) => parseInt(a) - parseInt(b)).map(file => {
  const tr = read('tr', file), en = read('en', file);
  en.sources = en.sources.map((name, i) => [name, tr.sources[i][1]]); // adresler iki dilde aynı
  return { key: tr.slug, slugEn: SLUG[tr.slug], photo: 'guide-' + tr.photo, screen: tr.screen, route: ROUTE[tr.screen], text: [tr, en] };
});
// Yazılardan çıkan kısa bilgiler: [yazı, Türkçe başlık, açıklama, İngilizce başlık, açıklama]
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

// Sözlük: [terim, açıklama, ilgili yazı]
const glossary = ['tr', 'en'].map(lang => JSON.parse(fs.readFileSync(path.join(__dirname, `guides/glossary-${lang}.json`), 'utf8')).sort((a, b) => a[0].localeCompare(b[0], lang)));

module.exports = { guides, glossary, facts, byKey: Object.fromEntries(guides.map(g => [g.key, g])) };

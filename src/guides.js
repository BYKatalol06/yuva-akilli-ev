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
module.exports = { guides, byKey: Object.fromEntries(guides.map(g => [g.key, g])) };

// Arama ve paylaşım bilgileri denetimi: başlık, açıklama, dil eşleri, JSON-LD, site haritası. Sunucu gerekmez: npm run check:seo
const fs = require('fs'), path = require('path');
require('../build.js');
const site = require('../src/site.js'), OUT = path.join(__dirname, '../public'), bad = [], seen = new Map();
const read = f => fs.readFileSync(path.join(OUT, f), 'utf8'), has = url => { const p = url.slice(site.url.length + 1).split('#')[0]; return url.startsWith(site.url + '/') && fs.existsSync(path.join(OUT, p === '' || p.endsWith('/') ? p + 'index.html' : p)); };
const map = read('sitemap.xml');
let count = 0;
for (const files of Object.values(site.routes)) for (const f of files) {
  const s = read(f), get = r => (s.match(r) || [])[1], say = m => bad.push(`${f}: ${m}`), title = get(/<title>(.*?)<\/title>/), text = get(/name="description" content="(.*?)"/);
  for (const [k, v] of [['başlık', title], ['açıklama', text]]) { if (!v) say(k + ' yok'); else if (seen.has(v)) say(`${k} ${seen.get(v)} ile aynı`); seen.set(v, f); }
  const url = get(/rel="canonical" href="(.*?)"/);
  if (s.includes('content="noindex"')) { if (url) say('gizli sayfada canonical var'); continue; }
  count++;
  if (title.length > 65) say(`başlık uzun (${title.length})`); if (text.length < 50 || text.length > 165) say(`açıklama ${text.length} karakter`);
  if (!url || !map.includes(`<loc>${url}</loc>`)) say('site haritasında yok');
  for (const l of ['tr', 'en', 'x-default']) if (!has(get(new RegExp(`hreflang="${l}" href="(.*?)"`)) || '')) say(l + ' adresi kırık');
  if (!has(get(/og:image" content="(.*?)"/) || '')) say('paylaşım görseli yok');
  try { for (const x of JSON.parse(get(/ld\+json">([\s\S]*?)<\/script>/))['@graph']) for (const i of [x.image, x.logo].filter(Boolean)) if (!has(i)) say('JSON-LD görseli kırık: ' + i); } catch { say('JSON-LD okunamadı'); }
}
for (const [, u] of map.matchAll(/<loc>(.*?)<\/loc>/g)) if (!has(u)) bad.push('site haritası: kırık ' + u);
for (const [, u] of read('llms.txt').matchAll(/\]\((.*?)\)/g)) if (!has(u)) bad.push('llms.txt: kırık ' + u);
if (!read('robots.txt').includes(site.url + '/sitemap.xml')) bad.push('robots.txt: site haritası adresi yok');
console.log(`${count} sayfa denetlendi, ${bad.length} sorun`); bad.forEach(b => console.log(' - ' + b)); process.exitCode = bad.length ? 1 : 0;

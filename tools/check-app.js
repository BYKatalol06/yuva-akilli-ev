// Uygulama ve Oda tasarla denemesi: bütün ekranları iki dilde ve iki görünümde açar.
// İngilizce sayfada çevrilmemiş Türkçe metin, hata ve yatay taşma arar. Çalıştırma: npm run check:app
const { openChrome } = require('./chrome.js'), fs = require('fs');
const BASE = process.env.BASE || 'http://localhost:4820/';
const [,, only, part, PARTS] = process.argv.map((x, i) => i > 2 ? +x : x); // app | planner
if (!only) {
  // Hepsi: paneli dört parçaya bölüp Oda tasarla ile aynı anda dener
  const { spawn } = require('child_process');
  const jobs = [['planner'], ...[0, 1, 2, 3].map(i => ['app', i, 4])].map(a => new Promise(r => spawn(process.execPath, [__filename, ...a], { stdio: 'inherit' }).on('exit', r)));
  return void Promise.all(jobs).then(codes => { process.exitCode = codes.some(Boolean) ? 1 : 0; });
}
const lines = fs.readFileSync(__dirname + '/../src/app/en.js', 'utf8').split('\n').filter(l => l.includes(' = '));
// İngilizce ekranda, sözlüğün İngilizce tarafında ya da aşağıdaki özel adlarda bulunmayan her kelime sorundur
const words = s => s.toLowerCase().match(/[a-zçğıöşüâ]{2,}/g) || [];
const NAMES = 'yuva ayşe ay yılmaz ey my tg elif mehmet zigbee thread webhook api wh kw kg desktop screens'.split(' ');
const english = new Set(lines.flatMap(l => words(l.split(' = ')[1])).concat(NAMES));
const suspect = s => !s.startsWith('Related guide: ') && words(s).some(w => !english.has(w));

const COLLECT = `(() => {
  const out = [];
  const walk = n => {
    if (n.nodeType === 3) { if (n.nodeValue.trim()) out.push(n.nodeValue.trim()); return; }
    if (n.nodeType === 1) {
      if (/^(script|style|noscript)$/.test(n.localName) || n.lang === 'tr') return;
      for (const a of ['aria-label', 'title', 'placeholder', 'alt']) if (n.getAttribute(a)) out.push(n.getAttribute(a));
      if (n.localName === 'input' && /text|search|email/.test(n.type) && n.value) out.push(n.value);
      if (n.shadowRoot) walk(n.shadowRoot);
    }
    n.childNodes.forEach(walk);
  };
  walk(document.body); out.push(document.title);
  return [...new Set(out)];
})()`;
// Ekrandan taşan piksel: sağa taşma ya da çerçevenin soldan kesilmesi
const WIDE = `Math.max(document.documentElement.scrollWidth - innerWidth, -Math.floor((document.querySelector('.od') || document.querySelector('#kutu') || document.body).getBoundingClientRect().left))`;

(async () => {
  const c = await openChrome(), found = new Map(), problems = [];
  let checks = 0;
  const look = async where => { for (const s of await c.run(COLLECT)) { checks++; if (suspect(s) && !found.has(s)) found.set(s, where); } };
  const state = async where => { checks++; const wide = await c.run(WIDE); if (wide > 0) problems.push(`${where}: ${wide} px yatay taşma`); if (c.errors.length) problems.push(`${where}: ${c.errors.splice(0).join(' / ').slice(0, 300)}`); };
  const root = `document.getElementById('kutu')?.shadowRoot`;
  try {
    if (only !== 'planner') {
      const slugs = ['panel', 'odalar', 'oda', 'isik', 'klima', 'enerji', 'otomasyon', 'otomasyon-duzenle', 'etkinlik', 'guvenlik', 'kamera', 'acil-durum', 'baglanti', 'bildirimler', 'ayarlar', 'giris', 'kurulum', 'bos-ev', 'cihaz-ekle'].filter((x, i) => i % PARTS === part);
      for (const [page, lang] of [['en/app.html', 'en'], ['uygulama.html', 'tr']]) for (const [view, w, h, m] of [['bilgisayar', 1440, 900, false], ['telefon', 390, 844, true]]) {
        await c.size(w, h, 1, m);
        for (const slug of slugs) {
          await c.go('about:blank'); await c.go(BASE + page + '#' + view + '/' + slug); await c.wait(250);
          await state(`${page} ${view} ${slug}`);
          if (lang !== 'en') continue;
          // Ekrandaki düğmelere sayfanın içinde sırayla basılır, açılan metinler toplanır
          const texts = await c.run(`(async()=>{const all=new Set(${COLLECT}),box=()=>${root},end=Date.now()+6000;
            for(let i=0;i<45&&Date.now()<end;i++){const b=box()?.querySelectorAll('button,select')[i];if(!b)break;
              if(b.localName==='select'){b.selectedIndex=(b.selectedIndex+1)%b.options.length;b.dispatchEvent(new Event('change',{bubbles:true}))}else b.click();
              await new Promise(r=>setTimeout(r,15));${COLLECT}.forEach(x=>all.add(x));
              if(location.hash!=='#${slug}'){location.hash='${slug}';await new Promise(r=>setTimeout(r,60))}}
            localStorage.clear();return [...all]})()`);
          for (const t of texts) { checks++; if (suspect(t) && !found.has(t)) found.set(t, view + ' ' + slug); }
        }
      }
    }
    if (only !== 'app') for (const [page, lang] of [['en/room-planner.html', 'en'], ['oda-tasarla.html', 'tr']]) for (const [w, h, m] of [[1440, 900, false], [390, 844, true]]) {
      await c.size(w, h, 1, m); await c.go(BASE + page); await c.run('localStorage.clear();sessionStorage.clear();1'); await c.go(BASE + page); await c.wait(1200);
      await state(`${page} ${w}`);
      if (w > 1000) { const press = v => c.run(`document.querySelector('button[data-view=${v}]').click()`); await press('mobil'); await c.wait(300); await state(`${page} telefon çerçevesi`); await press('web'); await c.wait(300); }
      if (lang !== 'en') continue;
      await look(`planner ${w}`);
      const click = async sel => { await c.run(`(()=>{const b=document.querySelector(${JSON.stringify(sel)});b&&b.click();return new Promise(r=>setTimeout(()=>r(!!b),120))})()`); await look(`planner ${w} ${sel}`); };
      for (const sel of ['[data-act=tab-room]', '[data-act=plans]', '#hazir-ev button:last-of-type', '[data-act=house]', '[data-act=tab-add]', '[data-act="add:door:normal"]', '[data-act="add:window:normal"]', '[data-act="add:sofa"]', '[data-act=tab-walls]', '[data-act=night]', '[data-act=undo]', '[data-act=new]', '#yeni-oda [value=ok]']) await click(sel);
      await c.run(`document.querySelectorAll('dialog[open]').forEach(d=>d.close());1`);
      for (const n of await c.run(`[...document.querySelectorAll('#ekle [data-act^="add:"]')].map(b=>b.dataset.act)`)) if (w > 1000) await click(`[data-act="${n}"]`);
      await state(`${page} ${w} sonrası`);
    }
  } finally { await c.close(); }
  for (const [s, where] of found) problems.push(`çevrilmemiş (${where}): ${s.slice(0, 160)}`);
  console.log(problems.join('\n')); console.log(`${checks} metin ve durum denetlendi, ${problems.length} sorun`);
  process.exitCode = problems.length ? 1 : 0;
})();

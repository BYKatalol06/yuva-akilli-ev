// Ana sayfadaki panel ve telefon görsellerini uygulamanın kendisinden çeker (npm run dev açıkken).
// Saat ve tarih sabittir, böylece görüntü her çalıştırmada aynı çıkar.
const path = require('path'), { openChrome } = require('./chrome.js');
const OUT = path.join(__dirname, '../design/photos'), BASE = process.env.BASE || 'http://localhost:4820/', BAR = 56;
const CLOCK = `(D=>{const now=+new D(2026,11,26,19,30);window.Date=class extends D{constructor(...a){a.length?super(...a):super(now)}static now(){return now}}})(Date)`;
(async () => {
  const c = await openChrome();
  try {
    await c.send('Page.addScriptToEvaluateOnNewDocument', { source: CLOCK });
    for (const [lang, page] of [['tr', 'uygulama.html'], ['en', 'en/app.html']]) for (const [name, view, w, h, scale, theme] of [['panel-web', 'bilgisayar', 1440, 1000, 1, 'light'], ['panel-phone', 'telefon', 390, 844, 2, 'dark']]) {
      await c.size(w, h + BAR, scale, w < 768); await c.go('about:blank'); await c.go(BASE + page);
      await c.run(`localStorage.clear();sessionStorage.clear();localStorage.setItem('yuva-tema','${theme}')`);
      await c.go('about:blank'); await c.go(`${BASE}${page}#${view}/panel`); await c.wait(600);
      const bar = await c.run("Math.round(document.querySelector('.bar').getBoundingClientRect().height)");
      if (bar !== BAR) throw Error('Üst çubuk ' + bar + ' px, beklenen ' + BAR);
      const { data } = await c.send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: BAR, width: w, height: h, scale: 1 } });
      require('fs').writeFileSync(path.join(OUT, `${name}-${lang}.png`), Buffer.from(data, 'base64')); console.log(`${name}-${lang}.png`);
    }
  } finally { await c.close(); }
})();

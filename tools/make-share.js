// Paylaşım görsellerini (1200x630) ve PNG logoları üretir. Çalıştırma: node tools/make-share.js
const fs = require('fs'), path = require('path'), { openChrome } = require('./chrome.js');
const OUT = path.join(__dirname, '../src/static'), b64 = f => fs.readFileSync(path.join(__dirname, '../src', f)).toString('base64');
const logo = fs.readFileSync(path.join(OUT, 'favicon.svg'), 'utf8');
const font = (name, file, weight) => `@font-face{font-family:${name};font-weight:${weight};src:url(data:font/woff2;base64,${b64('fonts/' + file)})}`;
const page = (title, text) => `<style>${font('D', 'spacegrotesk-600.woff2', 600)}${font('T', 'inter-400.woff2', 400)}
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;display:grid;grid-template-columns:600px 600px;background:#f3f4f1;color:#15171c;font:400 30px/1.45 T}
div{padding:72px 40px 72px 72px;display:flex;flex-direction:column}b{display:flex;align-items:center;gap:18px;font:600 40px/1 D}b svg{width:68px;height:68px}
h1{margin-top:auto;font:600 72px/1.06 D;letter-spacing:-.02em}p{margin-top:24px;color:#3d424c}img{width:600px;height:630px;object-fit:cover;object-position:42% 60%}</style>
<div><b>${logo}Yuva</b><h1>${title}</h1><p>${text}</p></div><img src="data:image/webp;base64,${b64('img/hero-evening-1380.webp')}">`;
(async () => {
  const c = await openChrome();
  const draw = async (html, w, h) => { await c.size(w, h); await c.go('about:blank'); await c.run(`document.documentElement.innerHTML=${JSON.stringify(html)};Promise.all([document.fonts.load('600 72px D'),document.fonts.load('400 30px T'),...[...document.images].map(i=>i.decode())]).then(()=>1)`); await c.wait(200); };
  const save = async (file, options) => { const { data } = await c.send('Page.captureScreenshot', options); fs.writeFileSync(path.join(OUT, file), Buffer.from(data, 'base64')); console.log(file, Math.round(data.length * .75 / 1024) + ' KB'); };
  try {
    await draw(page('Eviniz siz gelmeden hazır', 'Işıklar, sıcaklık, kapılar ve kameralar tek uygulamada.'), 1200, 630); await save('share-tr.jpg', { format: 'jpeg', quality: 82 });
    await draw(page('Home is ready before you are', 'Lights, temperature, doors and cameras in one app.'), 1200, 630); await save('share-en.jpg', { format: 'jpeg', quality: 82 });
    for (const [file, s] of [['apple-touch-icon.png', 180], ['icon-512.png', 512]]) { await draw(`<style>*{margin:0}body{background:#2350d8}svg{display:block;width:${s}px;height:${s}px}</style>${logo}`, s, s); await save(file, { format: 'png' }); }
  } finally { await c.close(); }
})();

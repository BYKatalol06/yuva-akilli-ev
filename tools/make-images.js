// Fotoğrafları tasarımdaki çerçevelere göre kırpar ve WebP olarak kaydeder.
// Çalıştırma: npm run assets   (yalnızca bazıları için: node tools/make-images.js lamp guide)
const fs = require('fs'), path = require('path'), { openChrome } = require('./chrome.js');
const IN = path.join(__dirname, '../design/photos'), OUT = path.join(__dirname, '../src/img');
// ad, kaynak, genişlik, yükseklik, odak x%, odak y%, kaydedilecek katlar
const CROPS = [
  ['hero-evening', 'ev-aksam.jpg', 690, 568, 50, 55, [1, 2]],
  ['hero-evening-m', 'ev-aksam.jpg', 342, 272, 42, 60, [2, 3]],
  ['hero-movie', 'salon-kopek.jpg', 690, 568, 50, 45, [1, 2]],
  ['family', 'aile.jpg', 588, 520, 62, 50, [1, 2]],
  // Uygulamanın kendi ekranları; önce: node tools/make-panel.js
  ['panel-web', 'panel-web-tr.png', 792, 520, 50, 0, [1, 1.8]],
  ['panel-phone', 'panel-phone-tr.png', 192, 406, 0, 0, [1, 2]],
  ['panel-web-en', 'panel-web-en.png', 792, 520, 50, 0, [1, 1.8]],
  ['panel-phone-en', 'panel-phone-en.png', 192, 406, 0, 0, [1, 2]],
  ['lamp', 'lamba.jpg', 690, 560, 58, 60, [1, 2]],
  ['lamp-m', 'lamba.jpg', 390, 292, 60, 60, [2, 3]],
  ['lamp-table', 'lamba-masa.jpg', 440, 298, 50, 50, [1, 2.8]],
  ['lamp-shade', 'lamba-baslik.jpg', 438, 296, 50, 50, [1, 1.3]],
  ['lamp-body', 'lamba-govde.jpg', 468, 316, 50, 50, [1]],
  ['lamp-card', 'lamba-masa.jpg', 320, 365, 78, 50, [1, 2]],
  ['lamp-card-m', 'lamba-masa.jpg', 340, 200, 50, 38, [2, 3]],
  ['bedroom', 'yatak-odasi.jpg', 588, 440, 60, 50, [1, 2]],
  ['modern-house', 'ev-modern.jpg', 588, 440, 50, 62, [1, 2]],
  ['contact-house', 'ev-modern.jpg', 486, 268, 50, 62, [1, 2]],
  ...fs.readdirSync(path.join(IN, 'guides')).filter(f => f !== 'salon.jpg').map(f => ['guide-' + f.slice(0, -4), 'guides/' + f, 640, 427, 50, 50, [1, 1.9]])
];
const only = process.argv.slice(2);
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const chrome = await openChrome();
  try {
    for (const [name, src, w, h, px, py, scales] of CROPS) {
      if (only.length && !only.some(x => name.startsWith(x))) continue;
      const type = src.endsWith('.png') ? 'png' : 'jpeg', data = fs.readFileSync(path.join(IN, src)).toString('base64');
      for (const s of scales) {
        const W = Math.round(w * s), H = Math.round(h * s);
        const b64 = await chrome.run(`(async()=>{const i=new Image();i.src='data:image/${type};base64,${data}';await i.decode();
          const k=Math.max(${W}/i.width,${H}/i.height),c=document.createElement('canvas');c.width=${W};c.height=${H};const g=c.getContext('2d');g.imageSmoothingQuality='high';
          g.drawImage(i,(${W}-i.width*k)*${px / 100},(${H}-i.height*k)*${py / 100},i.width*k,i.height*k);return c.toDataURL('image/webp',${type === 'png' ? .9 : .8}).split(',')[1]})()`);
        const buf = Buffer.from(b64, 'base64'); fs.writeFileSync(path.join(OUT, `${name}-${W}.webp`), buf);
        console.log(`${name}-${W}.webp`, Math.round(buf.length / 1024) + ' KB');
      }
    }
  } finally { await chrome.close(); }
})();

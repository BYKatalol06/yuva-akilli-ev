// Erişilebilirlik denetimi: yazı kontrastı, adsız düğme ve bağlantı, boşa giden etiket. Önce: npm run dev   Sonra: npm run check:a11y
// Site sayfaları ve uygulama ekranları açık ve koyu temada, bilgisayar ve telefonda denenir.
const [, , part] = process.argv, PARTS = 6;
if (part === undefined) {
  const { spawn } = require('child_process');
  Promise.all([...Array(PARTS).keys()].map(i => new Promise(r => spawn(process.execPath, [__filename, i], { stdio: 'inherit' }).on('exit', r)))).then(codes => process.exit(codes.some(Boolean) ? 1 : 0));
  return;
}
const fs = require('fs'), path = require('path'), { openChrome } = require('./chrome.js'), site = require('../src/site.js');
const BASE = process.env.BASE || 'http://localhost:4820/';
const slugs = fs.readFileSync(path.join(__dirname, '../src/app/panel.js'), 'utf8').match(/\['[a-z-]+', 'Mobile-/g).map(x => x.split("'")[1]);
const jobs = [];
for (const [id, files] of Object.entries(site.routes)) for (const f of files) for (const w of [1440, 390]) for (const theme of ['light', 'dark']) if (!['app', 'planner'].includes(id) || theme === 'light' && id !== 'app') jobs.push({ url: f, w, theme });
for (const slug of slugs) for (const theme of ['light', 'dark']) for (const [view, w] of [['bilgisayar', 1440], ['telefon', 390]]) jobs.push({ url: `uygulama.html#${view}/${slug}`, w, theme });
jobs.push({ url: 'oda-tasarla.html', w: 1440, theme: 'dark' }, { url: 'oda-tasarla.html', w: 390, theme: 'dark' });

const audit = () => {
  const bad = new Set(), canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const rgba = s => { canvas.clearRect(0, 0, 1, 1); canvas.fillStyle = s; canvas.fillRect(0, 0, 1, 1); const d = canvas.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const lum = c => { const [r, g, b] = c.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
  const up = el => el.assignedSlot || el.parentElement || el.getRootNode().host;
  // Yazının arkasındaki rengi bulur; arkada resim ya da renk geçişi varsa ölçülemez, atlanır
  const back = el => {
    const layers = [];
    for (let e = el; e; e = up(e)) {
      const s = getComputedStyle(e); if (s.backgroundImage !== 'none') return null;
      const c = rgba(s.backgroundColor); if (c[3] > 0) layers.push(c); if (c[3] > .99) break;
      if (/absolute|fixed/.test(s.position) && c[3] === 0 && e.parentElement?.querySelector(':scope > img, :scope > canvas')) return null;
    }
    return layers.reverse().reduce((under, [r, g, b, a]) => [r, g, b].map((v, i) => v * a + under[i] * (1 - a)), [255, 255, 255]);
  };
  const shown = el => el.checkVisibility({ visibilityProperty: true, opacityProperty: true });
  const label = el => (el.getAttribute('aria-label') || el.getAttribute('title') || el.alt || [...el.querySelectorAll('img[alt]')].map(i => i.alt).join('') || el.textContent || '').trim();
  const walk = root => {
    for (const el of root.querySelectorAll('*')) {
      if (el.shadowRoot) walk(el.shadowRoot);
      if (!shown(el) || el.closest('[inert],[aria-hidden=true],svg')) continue;
      if (el.matches('a[href],button,[role=button],[role=switch]') && !label(el) && !el.getAttribute('aria-labelledby')) bad.add('adsız düğme: ' + el.outerHTML.slice(0, 90));
      if (el.matches('input:not([type=hidden]),select,textarea') && !el.labels?.length && !el.getAttribute('aria-label') && !el.getAttribute('aria-labelledby')) bad.add('etiketsiz alan: ' + el.outerHTML.slice(0, 90));
      for (const a of ['aria-controls', 'aria-describedby', 'aria-labelledby', 'for']) for (const id of (el.getAttribute(a) || '').split(/\s+/).filter(Boolean)) if (!root.getElementById?.(id) && !document.getElementById(id)) bad.add(`${a} boşa gidiyor: ${id}`);
      const text = [...el.childNodes].filter(n => n.nodeType === 3 && n.nodeValue.trim()).map(n => n.nodeValue.trim()).join(' ');
      if (!text || el.matches(':disabled,[aria-disabled=true],:disabled *,option,noscript,script,style')) continue;
      const s = getComputedStyle(el), r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || s.clipPath !== 'none') continue;
      const bg = back(el); if (!bg) continue;
      let opacity = 1; for (let e = el; e; e = up(e)) opacity *= +getComputedStyle(e).opacity;
      const c = rgba(s.color), fg = [0, 1, 2].map(i => c[i] * c[3] * opacity + bg[i] * (1 - c[3] * opacity)), [hi, lo] = [lum(fg), lum(bg)].sort((a, b) => b - a), ratio = (hi + .05) / (lo + .05);
      const size = parseFloat(s.fontSize), large = size >= 24 || size >= 18.66 && +s.fontWeight >= 700;
      if (ratio < (large ? 3 : 4.5) - .02) bad.add(`kontrast ${ratio.toFixed(2)}: "${text.slice(0, 40)}" ${s.color} / rgb(${bg.map(Math.round)})`);
    }
  };
  walk(document); return [...bad];
};

(async () => {
  const c = await openChrome(), found = new Map(), mine = jobs.filter((x, i) => i % PARTS === +part);
  try {
    // Geçiş ve animasyon ortasında ölçüm yapılmasın
    await c.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await c.go(BASE);
    for (const j of mine) {
      await c.size(j.w, 900, 1, j.w < 1024); await c.run(`localStorage.setItem('yuva-tema','${j.theme || 'light'}')`);
      await c.go(BASE + '404.html?' + jobs.indexOf(j)); await c.go(BASE + j.url); await c.wait(120);
      for (const b of await c.run(`(${audit})()`)) found.set(b, [...(found.get(b) || []), `${j.url} ${j.w}${j.theme ? ' ' + j.theme : ''}`]);
    }
  } finally { await c.close(); }
  console.log(`${part}. parça: ${mine.length} ekran, ${found.size} sorun`);
  for (const [b, where] of found) console.log(` - ${b}  (${where.length} yerde: ${where[0]})`);
  process.exitCode = found.size ? 1 : 0;
})();

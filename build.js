// Siteyi kurar: src/pages içindeki her sayfayı Türkçe ve İngilizce olarak public/ klasörüne yazar.
// Çalıştırma: npm run build
const fs = require('fs'), path = require('path'), vm = require('vm');
const site = require('./src/site.js'), { header, footer } = require('./src/components.js');
const SRC = path.join(__dirname, 'src'), OUT = path.join(__dirname, 'public');
const LANGS = ['tr', 'en'];

const address = file => site.url + '/' + file.replace(/(^|\/)index\.html$/, '$1');

// Uygulamanın koyu görünümü sayfa çizilmeden önce seçilir ki ekran parlamasın
const THEME = "(r=>{let t;try{t=localStorage.getItem('yuva-tema')}catch(e){}r.dataset.theme=t||'light'})(document.documentElement)";

function context(page, i) {
  // 404 her adreste açılabildiği için bağlantıları kökten başlar
  const asset = page.noindex ? '/' : i ? '../' : '', t = (...texts) => texts[i];
  return {
    lang: LANGS[i], t, asset, section: page.section || page.id,
    to: (id, hash) => asset + site.routes[id][i] + (hash ? '#' + hash : ''),
    other: asset + site.routes[page.id][1 - i]
  };
}

// Uygulama sayfalarının hazır işaretlemesi Türkçe; İngilizce sayfada aynı sözlükle kurulurken çevrilir
const english = (() => {
  const box = { window: {}, document: { querySelector: () => null } };
  vm.runInNewContext(['en', 'dil'].map(f => fs.readFileSync(path.join(SRC, 'app', f + '.js'), 'utf8')).join('\n') + '\nwindow.T = T;', box);
  const { T } = box.window;
  return html => html.replace(/(<(?:script|style)[\s\S]*?<\/(?:script|style)>)|(<[^>]+>)|([^<]+)/g, (m, code, tag, text) => code || (tag ? tag.replace(/(aria-label|title|placeholder)="([^"]+)"/g, (x, n, v) => `${n}="${T(v)}"`) : T(text)));
})();

function render(page, i) {
  const c = context(page, i), title = page.title[i], description = page.description[i], [tr, en] = site.routes[page.id];
  const preload = ['inter-400', 'spacegrotesk-600'].map(f => `<link rel="preload" href="${c.asset}fonts/${f}.woff2" as="font" type="font/woff2" crossorigin>`).join('');
  const scripts = (page.scripts || []).flatMap(s => s === 'app/dil.js' && i ? ['app/en.js', s] : [s]);
  const seo = page.noindex || page.hidden ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${address(site.routes[page.id][i])}"><link rel="alternate" hreflang="tr" href="${address(tr)}"><link rel="alternate" hreflang="en" href="${address(en)}"><link rel="alternate" hreflang="x-default" href="${address(tr)}">`;
  return `<!doctype html>
<html lang="${c.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
${seo}
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="${c.asset}favicon.svg" type="image/svg+xml">
${preload}
${page.tool ? `<link rel="stylesheet" href="${c.asset}app.css">${page.css ? `<link rel="stylesheet" href="${c.asset}${page.css}">` : ''}
<script>${THEME}</script>` : `<link rel="stylesheet" href="${c.asset}site.css">
<script src="${c.asset}site.js" type="module"></script>`}${scripts.map(s => `
<script src="${c.asset}${s}" ${s.startsWith('app/') ? 'defer' : 'type="module"'}></script>`).join('')}
</head>
${page.tool ? `<body ${page.attrs || ''}>\n${page.translate && i ? english(page.body(c)) : page.body(c)}` : `<body>
<a class="btn skip" href="#${c.t('icerik', 'content')}">${c.t('İçeriğe geç', 'Skip to content')}</a>
${header(c)}
<main id="${c.t('icerik', 'content')}">
${page.body(c)}
</main>
${footer(c)}`}
</body>
</html>
`;
}

// Yazma: değişmeyen dosyaya dokunulmaz, artık üretilmeyen dosya en sonda silinir
const made = new Set();
const write = (file, data) => {
  const to = path.join(OUT, file); made.add(to);
  if (fs.existsSync(to) && fs.readFileSync(to).equals(Buffer.from(data))) return;
  fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, data);
};
const list = dir => fs.readdirSync(dir, { recursive: true, withFileTypes: true }).filter(f => f.isFile()).map(f => path.join(f.parentPath, f.name)).sort();
const text = file => fs.readFileSync(path.join(SRC, file), 'utf8');
const copy = (from, to = from) => { for (const f of list(path.join(SRC, from))) write(path.join(to, path.relative(path.join(SRC, from), f)), fs.readFileSync(f)); };

write('site.css', list(path.join(SRC, 'css')).map(f => fs.readFileSync(f, 'utf8')).join('\n'));
write('app.css', text('css/1-tokens.css') + '\n' + text('app/app.css'));
copy('js', ''); copy('static', ''); copy('app'); copy('fonts'); copy('img');

const pages = list(path.join(SRC, 'pages')).flatMap(f => require(f));
for (const page of pages) LANGS.forEach((_, i) => write(site.routes[page.id][i], render(page, i)));
for (const f of list(OUT)) if (!made.has(f)) fs.rmSync(f, { force: true });
console.log(`${pages.length} sayfa, ${pages.length * 2} dosya kuruldu`);

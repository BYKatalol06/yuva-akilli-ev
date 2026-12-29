// Siteyi kurar: src/pages içindeki her sayfayı Türkçe ve İngilizce olarak public/ klasörüne yazar.
// Çalıştırma: npm run build
const fs = require('fs'), path = require('path'), vm = require('vm');
const site = require('./src/site.js'), { header, footer } = require('./src/components.js'), seo = require('./src/seo.js');
const SRC = path.join(__dirname, 'src'), OUT = path.join(__dirname, 'public');
const LANGS = ['tr', 'en'];

// Koyu görünüm sayfa çizilmeden önce seçilir ki ekran parlamasın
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

// Uygulama ve Oda tasarla'nın stilleri sayfanın içine yazılır: ilk görüntü ayrı bir dosyayı beklemez
const toolCss = (c, page) => [text('css/1-tokens.css').replace(/url\(fonts\//g, `url(${c.asset}fonts/`), text('app/app.css'), ...(page.css ? [text(page.css)] : [])].join('\n');

function render(page, i) {
  const c = context(page, i), title = page.title[i], description = page.description[i];
  const preload = ['inter-400', 'spacegrotesk-600'].map(f => `<link rel="preload" href="${c.asset}fonts/${f}.woff2" as="font" type="font/woff2" crossorigin>`).join('') + (page.wide || []).map(f => `<link rel="preload" href="${c.asset}${f}" as="script" media="(min-width: 860px)">`).join('');
  const scripts = (page.scripts || []).flatMap(s => s === 'app/dil.js' && i ? ['app/en.js', s] : [s]);
  return `<!doctype html>
<html lang="${c.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
${seo.head(page, i)}
<meta name="theme-color" content="#ffffff" data-light="#ffffff" data-dark="#1a1d24">
<script>${THEME}</script>
<link rel="icon" href="${c.asset}favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="${c.asset}apple-touch-icon.png">
${preload}
${page.tool ? `<style>\n${toolCss(c, page)}</style>` : `<link rel="stylesheet" href="${c.asset}site.css">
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
copy('js', ''); copy('static', ''); copy('app'); copy('fonts'); copy('img');

const pages = list(path.join(SRC, 'pages')).flatMap(f => require(f));
for (const page of pages) LANGS.forEach((_, i) => write(site.routes[page.id][i], render(page, i)));
write('sitemap.xml', seo.sitemap(pages)); write('robots.txt', seo.robots()); write('llms.txt', seo.llms(pages));
for (const f of list(OUT)) if (!made.has(f)) fs.rmSync(f, { force: true });
console.log(`${pages.length} sayfa, ${pages.length * 2} dosya kuruldu`);

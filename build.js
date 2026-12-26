// Siteyi kurar: src/pages içindeki her sayfayı Türkçe ve İngilizce olarak public/ klasörüne yazar.
// Çalıştırma: npm run build
const fs = require('fs'), path = require('path');
const site = require('./src/site.js'), { header, footer } = require('./src/components.js');
const SRC = path.join(__dirname, 'src'), OUT = path.join(__dirname, 'public');
const LANGS = ['tr', 'en'];

const address = file => site.url + '/' + file.replace(/(^|\/)index\.html$/, '$1');

function context(page, i) {
  // 404 her adreste açılabildiği için bağlantıları kökten başlar
  const asset = page.noindex ? '/' : i ? '../' : '', t = (...texts) => texts[i];
  return {
    lang: LANGS[i], t, asset, section: page.section || page.id,
    to: (id, hash) => asset + site.routes[id][i] + (hash ? '#' + hash : ''),
    other: asset + site.routes[page.id][1 - i]
  };
}

function render(page, i) {
  const c = context(page, i), title = page.title[i], description = page.description[i], [tr, en] = site.routes[page.id];
  const preload = ['inter-400', 'spacegrotesk-600'].map(f => `<link rel="preload" href="${c.asset}fonts/${f}.woff2" as="font" type="font/woff2" crossorigin>`).join('');
  const seo = page.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${address(site.routes[page.id][i])}"><link rel="alternate" hreflang="tr" href="${address(tr)}"><link rel="alternate" hreflang="en" href="${address(en)}"><link rel="alternate" hreflang="x-default" href="${address(tr)}">`;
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
<link rel="stylesheet" href="${c.asset}site.css">
<script src="${c.asset}site.js" type="module"></script>
</head>
<body>
<a class="btn skip" href="#${c.t('icerik', 'content')}">${c.t('İçeriğe geç', 'Skip to content')}</a>
${header(c)}
<main id="${c.t('icerik', 'content')}">
${page.body(c)}
</main>
${footer(c)}
</body>
</html>
`;
}

const read = dir => fs.readdirSync(path.join(SRC, dir)).sort().map(f => path.join(SRC, dir, f));
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'en'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'site.css'), read('css').map(f => fs.readFileSync(f, 'utf8')).join('\n'));
fs.writeFileSync(path.join(OUT, 'site.js'), fs.readFileSync(path.join(SRC, 'js/site.js')));
for (const dir of ['fonts', 'img']) fs.cpSync(path.join(SRC, dir), path.join(OUT, dir), { recursive: true });
fs.cpSync(path.join(SRC, 'static'), OUT, { recursive: true });

const pages = read('pages').map(f => require(f));
for (const page of pages) LANGS.forEach((_, i) => fs.writeFileSync(path.join(OUT, site.routes[page.id][i]), render(page, i)));
console.log(`${pages.length} sayfa, ${pages.length * 2} dosya kuruldu`);

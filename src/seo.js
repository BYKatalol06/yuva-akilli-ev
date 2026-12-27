// Arama motorları, yapay zekâ araçları ve paylaşım önizlemeleri için bilgiler.
// Sayfadaki metinlerden üretilir; burada ayrıca metin tutulmaz.
const site = require('./site.js'), { products } = require('./products.js'), { guides, byKey, glossary } = require('./guides.js'), { questions } = require('./questions.js');
const LANGS = ['tr', 'en'], PHOTO = '-1216.webp';
const address = file => site.url + '/' + file.replace(/(^|\/)index\.html$/, '$1');
const url = (id, i) => address(site.routes[id][i]);
const listed = page => !page.noindex && !page.hidden;
const plain = html => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const attr = text => plain(text).replace(/&(?!\w+;)/g, '&amp;').replace(/"/g, '&quot;');

const PARENTS = { products: ['Ürünler', 'Products'], support: ['Destek', 'Support'] };
const ABOUT = ['Akıllı ev ürünlerini, uygulamasını ve rehber yazılarını bir araya getiren öğrenci tasarım projesi. Gerçek bir marka veya ürün değildir.', 'A student design project that brings together smart home products, an app and guides. It is not a real brand or product.'];
const org = i => ({ '@type': 'Organization', '@id': site.url + '/#yuva', name: 'Yuva', url: url('home', i), logo: site.url + '/icon-512.png', description: ABOUT[i] });

// Sayfanın türüne göre JSON-LD (makinelerin okuduğu sayfa özeti)
function schema(page, i) {
  const id = page.id, here = url(id, i), base = { url: here, name: plain(page.title[i]).replace(/ \| Yuva$/, ''), description: plain(page.description[i]), inLanguage: LANGS[i] }, publisher = { '@id': site.url + '/#yuva' };
  const faq = list => ({ '@type': 'FAQPage', ...base, mainEntity: list.map(q => ({ '@type': 'Question', name: q.ask[i], acceptedAnswer: { '@type': 'Answer', text: plain(q.answer[i]) } })) });
  const items = list => list.map(([name, to], n) => ({ '@type': 'ListItem', position: n + 1, name, url: to }));
  const graph = [org(i)];
  if (id === 'home') graph.push({ '@type': 'WebSite', ...base, publisher });
  else if (page.product) {
    // Ürünler ve fiyatlar örnek olduğu için satış teklifi (offers) bilerek yazılmaz
    const p = page.product, art = { lamp: 'lamp-table-1232.webp' }[p.key];
    graph.push({ '@type': 'Product', ...base, name: p.name[i], brand: { '@type': 'Brand', name: 'Yuva' }, image: art ? `${site.url}/img/${art}` : share(i), additionalProperty: p.specs.map(([a, b]) => ({ '@type': 'PropertyValue', name: a[i], value: b[i] })) });
  } else if (page.guide) {
    const g = page.guide, x = g.text[i];
    graph.push({ '@type': 'Article', ...base, headline: x.title, image: `${site.url}/img/${g.photo}${PHOTO}`, datePublished: '2026-12-22', author: publisher, publisher, mainEntityOfPage: here, citation: x.sources.map(s => s[1]) });
  } else if (id === 'products') graph.push({ '@type': 'CollectionPage', ...base, mainEntity: { '@type': 'ItemList', itemListElement: items(products.map(p => [p.name[i], url('product-' + p.key, i)])) } });
  else if (id === 'guides') graph.push({ '@type': 'CollectionPage', ...base, mainEntity: { '@type': 'ItemList', itemListElement: items(guides.map(g => [g.text[i].title, url('guide-' + g.key, i)])) } });
  else if (id === 'glossary') graph.push({ '@type': 'DefinedTermSet', ...base, hasDefinedTerm: glossary[i].map(g => ({ '@type': 'DefinedTerm', name: g[0], description: plain(g[1]) })) });
  else if (id === 'support') graph.push(faq(questions));
  else if (id === 'contact') graph.push({ '@type': 'ContactPage', ...base, publisher }, faq(questions.slice(0, 3)));
  else if (page.tool) graph.push({ '@type': 'WebApplication', ...base, applicationCategory: 'LifestyleApplication', operatingSystem: 'Web', isAccessibleForFree: true, publisher });
  else graph.push({ '@type': id === 'about' ? 'AboutPage' : 'WebPage', ...base, publisher });
  if (id !== 'home') {
    const parent = page.product ? 'products' : page.guide || ['guides', 'glossary'].includes(id) ? 'support' : '';
    const path = [[['Ana Sayfa', 'Home'][i], url('home', i)], ...(parent ? [[PARENTS[parent][i], url(parent, i)]] : []), ...(page.guide ? [[['Rehber yazılar', 'Guides'][i], url('guides', i)]] : []), [page.product ? page.product.name[i] : base.name, here]];
    graph.push({ '@type': 'BreadcrumbList', itemListElement: path.map(([name, item], n) => ({ '@type': 'ListItem', position: n + 1, name, item })) });
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
}

const share = i => `${site.url}/share-${LANGS[i]}.jpg`;
const SHARE_ALT = ['Yuva: Eviniz siz gelmeden hazır', 'Yuva: Home is ready before you are'];

function head(page, i) {
  if (!listed(page)) return '<meta name="robots" content="noindex">';
  const [tr, en] = [0, 1].map(n => url(page.id, n)), title = attr(page.title[i]), description = attr(page.description[i]);
  const og = { type: page.guide ? 'article' : 'website', site_name: 'Yuva', locale: ['tr_TR', 'en_GB'][i], 'locale:alternate': ['en_GB', 'tr_TR'][i], title, description, url: [tr, en][i], image: share(i), 'image:width': 1200, 'image:height': 630, 'image:alt': SHARE_ALT[i] };
  return `<link rel="canonical" href="${[tr, en][i]}"><link rel="alternate" hreflang="tr" href="${tr}"><link rel="alternate" hreflang="en" href="${en}"><link rel="alternate" hreflang="x-default" href="${tr}">
${Object.entries(og).map(([k, v]) => `<meta property="og:${k}" content="${v}">`).join('')}
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${schema(page, i)}</script>`;
}

const sitemap = pages => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${pages.filter(listed).flatMap(p => [0, 1].map(i => `<url><loc>${url(p.id, i)}</loc>${[['tr', 0], ['en', 1], ['x-default', 0]].map(([l, n]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${url(p.id, n)}"/>`).join('')}</url>`)).join('\n')}
</urlset>
`;
const robots = () => `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`;

// llms.txt: yapay zekâ araçları için sitenin düz yazı özeti
function llms(pages) {
  const shown = pages.filter(listed), row = i => p => `- [${plain(p.title[i]).replace(/ \| Yuva$/, '')}](${url(p.id, i)}): ${plain(p.description[i])}`;
  const block = (i, names) => [[names[0], p => !p.guide && !p.product], [names[1], p => p.product], [names[2], p => p.guide]].map(([name, test]) => `## ${name}\n\n${shown.filter(test).map(row(i)).join('\n')}`).join('\n\n');
  const short = guides.map(g => `### ${g.text[0].title}\n\n${g.text[0].short.map(s => '- ' + plain(s)).join('\n')}`).join('\n\n');
  return `# Yuva\n\n> ${ABOUT[0]}\n\nFiyatlar, ürünler ve iletişim bilgileri örnektir. Rehber yazıların kaynakları kendi sayfalarındadır.\n\n${block(0, ['Sayfalar', 'Ürünler', 'Rehber yazılar'])}\n\n## Yazıların özeti\n\n${short}\n\n# Yuva (English)\n\n> ${ABOUT[1]}\n\n${block(1, ['Pages', 'Products', 'Guides'])}\n`;
}
module.exports = { head, sitemap, robots, llms };

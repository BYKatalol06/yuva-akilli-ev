// Bütün sayfaları ödev ölçütlerine göre dener. Önce: npm run dev   Sonra: npm run check
const fs = require('fs'), path = require('path'), { openChrome } = require('./chrome.js');
const BASE = process.env.BASE || 'http://localhost:4820/', ROOT = path.join(__dirname, '../public');
const WIDTHS = [320, 360, 390, 430, 768, 820, 1024, 1180, 1280, 1440, 1920];
// Parametresiz çalışınca işi parçalara bölüp aynı anda dener: 5 parça sayfalar, 1 parça etkileşim
const [, , part] = process.argv, PARTS = 5;
if (part === undefined) {
  const { spawn } = require('child_process');
  Promise.all([0, 1, 2, 3, 4, 'etkilesim'].map(i => new Promise(r => spawn(process.execPath, [__filename, i], { stdio: 'inherit' }).on('exit', r)))).then(codes => process.exit(codes.some(Boolean) ? 1 : 0));
  return;
}
const pages = fs.readdirSync(ROOT, { recursive: true }).map(f => f.replace(/\\/g, '/')).filter(f => f.endsWith('.html')).sort((a, b) => a.replace('en/', '').localeCompare(b.replace('en/', '')));
const site = require('../src/site.js'), pairs = Object.values(site.routes), tools = [...site.routes.app, ...site.routes.planner];
// Bir sayfanın iki dili aynı parçada denenir ki yapıları karşılaştırılabilsin; uygulama sayfalarının denemesi check-app.js'te
const mine = part === 'etkilesim' ? [] : pairs.filter((x, i) => i % PARTS === +part).flat().filter(f => !tools.includes(f));
const problems = []; let passed = 0;
const ok = (good, text) => { good ? passed++ : problems.push(text); };

// Sayfanın içinde çalışır, bulduğu sorunları liste olarak döndürür
const inspect = () => {
  const bad = [], shown = el => el.checkVisibility({ visibilityProperty: true, opacityProperty: true }), name = el => (el.getAttribute('aria-label') || el.textContent || el.className).trim().slice(0, 40);
  if (document.documentElement.scrollWidth > innerWidth) bad.push('yatay kaydırma ' + document.documentElement.scrollWidth);
  for (const el of document.querySelectorAll('main *,header *,footer *')) {
    if (!shown(el) || el.closest('.stage,svg,.filters,.gallery-row,.phone,pre')) continue;
    const r = el.getBoundingClientRect(); if (r.width && (r.right > innerWidth + 1 || r.left < -1)) { bad.push('ekrandan taşıyor: ' + el.className); break; }
  }
  if (innerWidth < 1024) for (const el of document.querySelectorAll('a,button,input:not([type=checkbox],[type=radio]),select,textarea')) {
    if (!shown(el) || el.closest('[inert]') || el.classList.contains('skip') || (getComputedStyle(el).display === 'inline' && el.closest('p,li,dd,td'))) continue; // cümle içindeki bağlantı ölçütün dışında
    const r = el.getBoundingClientRect(), before = getComputedStyle(el, '::before'), grow = before.position === 'absolute' ? [parseFloat(before.width) || 0, parseFloat(before.height) || 0] : [0, 0];
    if (Math.max(r.height, grow[1]) < 43.5 || Math.max(r.width, grow[0]) < 43.5) bad.push(`küçük dokunma alanı ${Math.round(r.width)}x${Math.round(r.height)}: ${name(el)}`);
  }
  const heads = [...document.querySelectorAll('h1,h2,h3,h4')]; if (document.querySelectorAll('h1').length !== 1) bad.push('h1 sayısı 1 değil');
  heads.reduce((last, h) => { const n = +h.tagName[1]; if (n > last + 1) bad.push('başlık sırası atlıyor: ' + name(h)); return n; }, 0);
  for (const i of document.images) { if (!i.hasAttribute('alt')) bad.push('alt metni yok: ' + i.src); if (i.complete && !i.naturalWidth) bad.push('resim açılmadı: ' + i.src); }
  for (const f of document.querySelectorAll('input,select,textarea')) if (!f.labels?.length && !f.getAttribute('aria-label')) bad.push('etiketsiz alan: ' + f.name);
  const ids = [...document.querySelectorAll('[id]')].map(e => e.id); if (new Set(ids).size !== ids.length) bad.push('yinelenen id');
  return bad;
};
const outline = () => [...document.body.querySelectorAll('*')].map(e => e.tagName).join();

(async () => {
  const chrome = await openChrome(), { run, wait } = chrome;
  const key = async (k, code, shift) => { for (const type of ['keyDown', 'keyUp']) await chrome.send('Input.dispatchKeyEvent', { type, key: k, code: k, windowsVirtualKeyCode: code, modifiers: shift ? 8 : 0, ...(k === 'Enter' && type === 'keyDown' ? { text: '\r' } : {}) }); await wait(80); };
  const missing = new Set(), shape = {};
  const report = () => {
    console.log(`${part}. parça: ${mine.length} dosya, ${passed} denetim geçti, ${problems.length} sorun`);
    problems.slice(0, 40).forEach(p => console.log(' - ' + p));
    if (missing.size) console.log('Olmayan sayfalara bağlantı: ' + [...missing].join(' '));
    process.exitCode = problems.length || missing.size ? 1 : 0;
  };
  try {
    for (const page of mine) {
      let loaded = null;
      for (const width of WIDTHS) {
        // Telefon ve masaüstü için sayfa bir kez açılır, sonra yalnızca genişlik değişir
        await chrome.size(width, 900, 1, width < 1024);
        if (loaded !== width < 1024) { await chrome.go(BASE + page); loaded = width < 1024; } else await run('new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(1))))');
        const bad = await run(`(${inspect})()`); ok(!bad.length, `${page} ${width}px: ${bad.join(' | ')}`);
        ok(!chrome.errors.length, `${page} konsol: ${chrome.errors.join(' | ')}`);
      }
      shape[page] = await run(`(${outline})()`);
      const links = await run("[...document.querySelectorAll('a[href]')].map(a=>a.href).filter(h=>h.startsWith(location.origin))");
      for (const link of new Set(links)) {
        const { pathname, hash } = new URL(link), file = path.join(ROOT, pathname.endsWith('/') ? pathname + 'index.html' : pathname);
        if (!fs.existsSync(file)) missing.add(pathname); else if (hash && !tools.some(f => pathname.endsWith(f))) ok(fs.readFileSync(file, 'utf8').includes(`id="${decodeURIComponent(hash.slice(1))}"`), `${page}: ${pathname}${hash} yok`);
      }
      const other = await run("document.querySelector('.lang').href"); ok(fs.existsSync(path.join(ROOT, new URL(other).pathname)), `${page}: dil eşi yok`);
      if (page.startsWith('en/')) { const tr = new URL(other).pathname.slice(1); ok(shape[tr] === shape[page] || !shape[tr] || page === 'en/glossary.html' /* harf grupları dile göre değişir */, `${page}: Türkçesiyle yapısı farklı`); }
    }

    if (part !== 'etkilesim') return report();
    // Masaüstü: açılır menü fareyle ve klavyeyle
    await chrome.size(1440, 900); await chrome.go(BASE);
    const box = sel => run(`(()=>{const r=document.querySelector('${sel}').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`);
    const mouse = async (type, [x, y]) => chrome.send('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: 1 });
    const megaOpen = "!document.querySelector('#mega').hidden";
    await mouse('mouseMoved', await box('[aria-controls=mega]')); await wait(200); ok(await run(megaOpen), 'menü fareyle açılmıyor');
    await mouse('mouseMoved', await box('#mega a')); await wait(350); ok(await run(megaOpen), 'menü fare içindeyken kapanıyor');
    await mouse('mouseMoved', [30, 700]); await wait(400); ok(!await run(megaOpen), 'menü fare çıkınca kapanmıyor');
    await run("document.querySelector('[aria-controls=mega]').focus()"); await key('Enter', 13); ok(await run(megaOpen), 'menü Enter ile açılmıyor');
    await key('Tab', 9); await run('1'); await key('Escape', 27); ok(!await run(megaOpen), 'menü Esc ile kapanmıyor');
    // Arayüzler menüsü: Çözümler'den geçince öteki kapanır, bütün bağlantılar var olan ekrana gider
    const appsOpen = "!document.querySelector('#mega-apps').hidden";
    await mouse('mouseMoved', await box('[aria-controls=mega]')); await wait(200); await mouse('mouseMoved', await box('[aria-controls=mega-apps]')); await wait(300);
    ok(await run(appsOpen) && !await run(megaOpen), 'Arayüzler menüsü açılmıyor');
    await mouse('mouseMoved', await box('#mega-apps .screens a')); await wait(350); ok(await run(appsOpen), 'Arayüzler menüsü fare içindeyken kapanıyor');
    const slugs = fs.readFileSync(path.join(__dirname, '../src/app/panel.js'), 'utf8').match(/\['[a-z-]+', 'Mobile-/g).map(x => x.split("'")[1]), listed = await run("[...document.querySelectorAll('#mega-apps .screens a[href*=uygulama]')].map(a=>a.hash.slice(1))");
    ok(listed.length === 28 && listed.every(h => slugs.includes(h.split('/')[1])), 'Arayüzler menüsünde olmayan ekran var');
    await mouse('mouseMoved', [30, 700]); await wait(400); ok(!await run(appsOpen), 'Arayüzler menüsü fare çıkınca kapanmıyor');
    await run('scrollTo(0,0);document.activeElement.blur()'); await key('Tab', 9);
    ok(await run("getComputedStyle(document.activeElement).outlineStyle!=='none'"), 'odak halkası görünmüyor');
    // Slider ve cihaz anahtarı
    await mouse('mousePressed', await box('.slide:first-child [data-slide="1"]')); await mouse('mouseReleased', await box('.slide:first-child [data-slide="1"]')); await wait(500);
    ok(await run("document.querySelectorAll('.slide')[0].inert&&!document.querySelectorAll('.slide')[1].inert"), 'slider geçmiyor');
    await run("document.querySelector('[data-dims]').click()"); await wait(700); ok(await run("getComputedStyle(document.querySelectorAll('.slide img')[1]).filter.includes('0.42')"), 'lamba kapanınca salon kararmıyor');
    // Dil düğmesi aynı bölümde kalır
    await run("document.querySelector('#kurulum').scrollIntoView({behavior:'instant'})"); await wait(200); await run("document.querySelector('.lang').click()"); await wait(1200);
    ok(await run("document.documentElement.lang==='en'&&Math.abs(document.querySelector('#setup').getBoundingClientRect().top)<200"), 'dil değişince yer kayboluyor');
    // Koyu tema: düğme çevirir, seçim sonraki sayfada ve uygulamada da geçerlidir
    const theme = "document.documentElement.dataset.theme+' '+document.querySelector('meta[name=theme-color]').content", pressed = "document.querySelector('.theme').getAttribute('aria-pressed')";
    await chrome.go(BASE); ok(await run(theme) === 'light #ffffff' && await run(pressed) === 'false', 'site açık temayla açılmıyor');
    await mouse('mousePressed', await box('.theme')); await mouse('mouseReleased', await box('.theme')); await wait(150);
    ok(await run(theme) === 'dark #1a1d24' && await run(pressed) === 'true', 'tema düğmesi koyuya çevirmiyor');
    ok(await run("getComputedStyle(document.body).backgroundColor==='rgb(16, 18, 23)'"), 'koyu temada zemin değişmiyor');
    for (const page of ['urunler.html', 'en/contact.html', 'uygulama.html', 'yazi-protokoller.html']) { await chrome.go(BASE + page); ok(await run(theme) === 'dark #1a1d24', `${page}: koyu tema geçmiyor`); }
    await run("document.querySelector('.theme').click()"); await chrome.go(BASE); ok(await run(theme) === 'light #ffffff', 'açık temaya dönülmüyor');
    // Uygulamanın üst çubuğundaki tema düğmesi, ayarlardaki seçimle aynı durumu gösterir
    await chrome.go(BASE + 'uygulama.html'); await run("document.querySelector('#tema').click()"); await wait(200);
    ok(await run(theme) === 'dark #1a1d24' && await run("document.querySelector('#tema').getAttribute('aria-pressed')") === 'true', 'uygulamadaki tema düğmesi koyuya çevirmiyor');
    await run("Yuva.setTheme(false,true)"); await wait(100); ok(await run("document.querySelector('#tema').getAttribute('aria-pressed')") === 'false', 'uygulamadaki tema düğmesi seçimi izlemiyor');
    // Depolama engelliyken de menüler çalışır, koyu temada kâğıda koyu yazı basılır
    const { identifier } = await chrome.send('Page.addScriptToEvaluateOnNewDocument', { source: "for(const k of ['localStorage','sessionStorage'])Object.defineProperty(window,k,{get(){throw new DOMException('x','SecurityError')}})" });
    await chrome.go(BASE); await run("document.querySelector('[aria-controls=mega]').click()"); ok(await run("!document.querySelector('#mega').hidden"), 'depolama engelliyken menü açılmıyor');
    await chrome.send('Page.removeScriptToEvaluateOnNewDocument', { identifier });
    await chrome.go(BASE); await run("document.querySelector('.theme').click()"); await chrome.send('Emulation.setEmulatedMedia', { media: 'print' });
    ok(await run("getComputedStyle(document.body).color") === 'rgb(21, 23, 28)', 'koyu temada yazdırınca yazı açık renk kalıyor');
    await chrome.send('Emulation.setEmulatedMedia', { media: '' }); await run("document.querySelector('.theme').click()");
    // Telefon: hamburger
    await chrome.size(390, 844, 2, true); await chrome.go(BASE); await run("document.querySelector('.menu-button').click()"); await wait(300);
    ok(await run("!document.querySelector('#mobile-menu').hidden&&document.querySelector('main').inert"), 'hamburger açılmıyor');
    const bad = await run(`(${inspect})()`); ok(!bad.length, 'açık menü: ' + bad.join(' | '));
    await key('Escape', 27); ok(await run("document.querySelector('#mobile-menu').hidden&&document.activeElement.matches('.menu-button')"), 'hamburger Esc ile kapanmıyor');
    // Hareketi azalt
    await chrome.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }); await chrome.go(BASE);
    ok(await run("parseFloat(getComputedStyle(document.querySelector('.btn')).transitionDuration)<.001"), 'hareketi azalt uygulanmıyor');

    report();
  } finally { await chrome.close(); }
})();

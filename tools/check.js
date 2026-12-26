// Bütün sayfaları ödev ölçütlerine göre dener. Önce: npm run dev   Sonra: npm run check
const fs = require('fs'), path = require('path'), { openChrome } = require('./chrome.js');
const BASE = process.env.BASE || 'http://localhost:4820/', ROOT = path.join(__dirname, '../public');
const WIDTHS = [320, 360, 390, 430, 768, 820, 1024, 1180, 1280, 1440, 1920];
const pages = fs.readdirSync(ROOT, { recursive: true }).map(f => f.replace(/\\/g, '/')).filter(f => f.endsWith('.html')).sort();
const problems = []; let passed = 0;
const ok = (good, text) => { good ? passed++ : problems.push(text); };

// Sayfanın içinde çalışır, bulduğu sorunları liste olarak döndürür
const inspect = () => {
  const bad = [], shown = el => el.checkVisibility({ visibilityProperty: true, opacityProperty: true }), name = el => (el.getAttribute('aria-label') || el.textContent || el.className).trim().slice(0, 40);
  if (document.documentElement.scrollWidth > innerWidth) bad.push('yatay kaydırma ' + document.documentElement.scrollWidth);
  for (const el of document.querySelectorAll('main *,header *,footer *')) {
    if (!shown(el) || el.closest('.stage,svg')) continue;
    const r = el.getBoundingClientRect(); if (r.width && (r.right > innerWidth + 1 || r.left < -1)) { bad.push('ekrandan taşıyor: ' + el.className); break; }
  }
  if (innerWidth < 1024) for (const el of document.querySelectorAll('a,button,input:not([type=checkbox],[type=radio]),select,textarea')) {
    if (!shown(el) || el.closest('[inert]') || el.classList.contains('skip')) continue;
    const r = el.getBoundingClientRect(), before = getComputedStyle(el, '::before'), grow = before.position === 'absolute' ? [parseFloat(before.width) || 0, parseFloat(before.height) || 0] : [0, 0];
    if (Math.max(r.height, grow[1]) < 43.5 || Math.max(r.width, grow[0]) < 43.5) bad.push(`küçük dokunma alanı ${Math.round(r.width)}x${Math.round(r.height)}: ${name(el)}`);
  }
  const heads = [...document.querySelectorAll('h1,h2,h3,h4')]; if (document.querySelectorAll('h1').length !== 1) bad.push('h1 sayısı 1 değil');
  heads.reduce((last, h) => { const n = +h.tagName[1]; if (n > last + 1) bad.push('başlık sırası atlıyor: ' + name(h)); return n; }, 0);
  for (const i of document.images) { if (!i.alt.trim()) bad.push('alt metni yok: ' + i.src); if (i.complete && !i.naturalWidth) bad.push('resim açılmadı: ' + i.src); }
  for (const f of document.querySelectorAll('input,select,textarea')) if (!f.labels?.length && !f.getAttribute('aria-label')) bad.push('etiketsiz alan: ' + f.name);
  const ids = [...document.querySelectorAll('[id]')].map(e => e.id); if (new Set(ids).size !== ids.length) bad.push('yinelenen id');
  return bad;
};
const outline = () => [...document.body.querySelectorAll('*')].map(e => e.tagName).join();

(async () => {
  const chrome = await openChrome(), { run, wait } = chrome;
  const key = async (k, code, shift) => { for (const type of ['keyDown', 'keyUp']) await chrome.send('Input.dispatchKeyEvent', { type, key: k, code: k, windowsVirtualKeyCode: code, modifiers: shift ? 8 : 0, ...(k === 'Enter' && type === 'keyDown' ? { text: '\r' } : {}) }); await wait(80); };
  try {
    const shape = {}, missing = new Set();
    for (const page of pages) {
      for (const width of WIDTHS) {
        await chrome.size(width, 900, 1, width < 1024); await chrome.go(BASE + page);
        const bad = await run(`(${inspect})()`); ok(!bad.length, `${page} ${width}px: ${bad.join(' | ')}`);
        ok(!chrome.errors.length, `${page} konsol: ${chrome.errors.join(' | ')}`);
      }
      shape[page] = await run(`(${outline})()`);
      const links = await run("[...document.querySelectorAll('a[href]')].map(a=>a.href).filter(h=>h.startsWith(location.origin))");
      for (const link of new Set(links)) {
        const { pathname, hash } = new URL(link), file = path.join(ROOT, pathname.endsWith('/') ? pathname + 'index.html' : pathname);
        if (!fs.existsSync(file)) missing.add(pathname); else if (hash) ok(fs.readFileSync(file, 'utf8').includes(`id="${decodeURIComponent(hash.slice(1))}"`), `${page}: ${pathname}${hash} yok`);
      }
      const other = await run("document.querySelector('.lang').href"); ok(fs.existsSync(path.join(ROOT, new URL(other).pathname)), `${page}: dil eşi yok`);
      if (page.startsWith('en/')) { const tr = new URL(other).pathname.slice(1); ok(shape[tr] === shape[page] || !shape[tr], `${page}: Türkçesiyle yapısı farklı`); }
    }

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
    await run('scrollTo(0,0);document.activeElement.blur()'); await key('Tab', 9);
    ok(await run("getComputedStyle(document.activeElement).outlineStyle!=='none'"), 'odak halkası görünmüyor');
    // Slider ve cihaz anahtarı
    await mouse('mousePressed', await box('.slide:first-child [data-slide="1"]')); await mouse('mouseReleased', await box('.slide:first-child [data-slide="1"]')); await wait(500);
    ok(await run("document.querySelectorAll('.slide')[0].inert&&!document.querySelectorAll('.slide')[1].inert"), 'slider geçmiyor');
    await run("document.querySelector('[data-dims]').click()"); await wait(700); ok(await run("getComputedStyle(document.querySelectorAll('.slide img')[1]).filter.includes('0.42')"), 'lamba kapanınca salon kararmıyor');
    // Dil düğmesi aynı bölümde kalır
    await run("document.querySelector('#kurulum').scrollIntoView({behavior:'instant'})"); await wait(200); await run("document.querySelector('.lang').click()"); await wait(1200);
    ok(await run("document.documentElement.lang==='en'&&Math.abs(document.querySelector('#setup').getBoundingClientRect().top)<200"), 'dil değişince yer kayboluyor');
    // Telefon: hamburger
    await chrome.size(390, 844, 2, true); await chrome.go(BASE); await run("document.querySelector('.menu-button').click()"); await wait(300);
    ok(await run("!document.querySelector('#mobile-menu').hidden&&document.querySelector('main').inert"), 'hamburger açılmıyor');
    const bad = await run(`(${inspect})()`); ok(!bad.length, 'açık menü: ' + bad.join(' | '));
    await key('Escape', 27); ok(await run("document.querySelector('#mobile-menu').hidden&&document.activeElement.matches('.menu-button')"), 'hamburger Esc ile kapanmıyor');
    // Hareketi azalt
    await chrome.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }); await chrome.go(BASE);
    ok(await run("parseFloat(getComputedStyle(document.querySelector('.btn')).transitionDuration)<.001"), 'hareketi azalt uygulanmıyor');

    console.log(`${pages.length} dosya, ${passed} denetim geçti, ${problems.length} sorun`);
    problems.slice(0, 40).forEach(p => console.log(' - ' + p));
    if (missing.size) console.log('Henüz kurulmamış sayfalar: ' + [...missing].join(' '));
    process.exitCode = problems.length ? 1 : 0;
  } finally { await chrome.close(); }
})();

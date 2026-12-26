// Uygulamanın dili. Ekranlar Türkçe yazılmıştır; İngilizce sayfada app/en.js sözlüğü yüklenir
// ve ekrana basılan her metin gösterilmeden hemen önce buradan geçer. Kayıtlı ev verisi değişmez.
const Dil = (() => {
  const source = window.YUVA_EN;
  if (!source) return { on: false, T: s => s, locale: 'tr-TR', low: s => s.toLocaleLowerCase('tr') };
  const low = s => s.toLocaleLowerCase('tr'), words = new Map(), patterns = [], cache = new Map();
  const add = (from, to) => {
    // Sonu noktalı cümle, başka bir cümlenin önünde noktasız da aranır
    if (/[^.]\.$/.test(from) && to.endsWith('.')) add(from.slice(0, -1), to.slice(0, -1));
    if (from.includes('{}')) {
      const plain = from.split('{}').map(p => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      patterns.push([new RegExp('^' + plain.join('(.+?)') + '$', 'i'), to, from.length, from]);
    } else { words.set(from, to); if (!words.has(low(from))) words.set(low(from), to); }
  };
  for (const line of source.split('\n')) {
    const cut = line.indexOf(' = ');
    if (cut >= 0) add(line.slice(0, cut), line.slice(cut + 3));
  }
  patterns.sort((a, b) => b[2] - a[2]); // en uzun kalıp önce denenir
  const isUpper = s => s[0] !== s[0].toLocaleLowerCase('tr');
  const sameCase = (from, to) => isUpper(from) ? to[0].toUpperCase() + to.slice(1) : to;
  const numbers = s => s.replace(/(\d),(\d{1,2})(?!\d)/g, '$1\u0001$2').replace(/(\d)\.(\d{3})(?!\d)/g, '$1,$2').replace(/\u0001/g, '.')
    .replace(/%(\d+(?:[.–]\d+)?)/g, '$1%').replace(/(\d) sa\b/g, '$1 h').replace(/(\d) dk\b/g, '$1 min').replace(/(\d) sn\b/g, '$1 s');
  function find(s) {
    if (words.has(s)) return words.get(s);
    if (/^[A-ZÇĞİÖŞÜ]{2}$/.test(s)) return s; // AY gibi baş harfler "Ay" kelimesi değildir
    if (words.has(low(s))) return sameCase(s, words.get(low(s)));
    // Ayraçlı metinde yalnızca o ayracı içeren kalıp denenir, yoksa parçalara bölünür
    const mark = [' · ', '. '].find(m => s.includes(m));
    for (const [re, to, , from] of patterns) {
      if (mark && !from.includes(mark)) continue;
      const m = s.match(re);
      // {} sıradaki parçayı, {2} ikinci parçayı koyar
      if (m) { let n = 0; return to.replace(/\{(\d?)\}/g, (x, i) => translate(m[i ? +i : ++n])); }
    }
    // Birleşik metin: ayraçlardan böl, parçaları ayrı ayrı çevir
    if (/^· |·$/.test(s)) return s.replace(/^· /, '').replace(/ ?·$/, '') === s ? s : (s.startsWith('· ') ? '· ' : '') + translate(s.replace(/^· /, '').replace(/ ?·$/, '')) + (s.endsWith('·') ? ' ·' : '');
    for (const mark of [' · ', '. ', ': ', ', ', ' – ']) if (s.includes(mark)) return s.split(mark).map(translate).join(mark);
    const end = s.match(/^(.+?)([.:,…?!]+)$/);
    if (end) return translate(end[1]) + end[2];
    return numbers(phrases(s));
  }
  // Son çare: "Tavan Lambası Kapat" gibi yan yana gelen adları en uzun eşleşmeden başlayarak çevir
  function phrases(s) {
    const list = s.split(' '), out = [];
    for (let i = 0; i < list.length;) {
      let n = Math.min(4, list.length - i), hit;
      for (; n > 0; n--) { const p = list.slice(i, i + n).join(' '); hit = words.get(p) ?? (words.has(low(p)) ? sameCase(p, words.get(low(p))) : null); if (hit) break; }
      out.push(hit || list[i]); i += hit ? n : 1;
    }
    return out.join(' ');
  }
  function translate(s) {
    const core = s.trim().replace(/\s+/g, ' ');
    if (!core || !/[A-Za-zÇĞİÖŞÜçğıöşü]|%\d|\d[.,]\d/.test(core)) return s;
    if (!cache.has(core)) { if (cache.size > 4000) cache.clear(); cache.set(core, find(core).replace(/(\d{1,2} [A-Z][a-z]+) ([A-Z][a-z]+day)\b/, '$2 $1')); } // önce gün adı
    return s.match(/^\s*/)[0] + cache.get(core) + s.match(/\s*$/)[0];
  }
  return { on: true, T: translate, locale: 'en-GB', low: s => s.toLowerCase() };
})();
const T = Dil.T;

// Oda tasarla sayfası HTML'i kendisi yazar; orada değişen her parça ekrana gelmeden çevrilir.
Dil.watch = root => {
  if (!Dil.on) return;
  const NAMES = ['aria-label', 'title', 'placeholder'], done = new WeakMap();
  const text = n => { if (done.get(n) === n.nodeValue) return; const t = T(n.nodeValue); done.set(n, t); if (t !== n.nodeValue) n.nodeValue = t; };
  const attrs = el => {
    const seen = done.get(el) || {};
    for (const a of NAMES) { const v = el.getAttribute(a); if (v && seen[a] !== v) { seen[a] = T(v); if (seen[a] !== v) el.setAttribute(a, seen[a]); } }
    done.set(el, seen);
    if (el.localName === 'option' && !el.hasAttribute('value')) el.value = el.textContent;
    if (el.matches('input:not([type]),input[type=text]') && el.value && el.value === el.defaultValue) el.value = T(el.value);
  };
  const walk = n => {
    if (n.nodeType === 3) return text(n);
    if (n.nodeType !== 1 || /^(script|style)$/.test(n.localName)) return;
    attrs(n);
    n.childNodes.forEach(walk);
  };
  walk(root);
  new MutationObserver(list => list.forEach(m => m.type === 'childList' ? m.addedNodes.forEach(walk) : m.type === 'attributes' ? attrs(m.target) : text(m.target)))
    .observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: NAMES });
};

// Üst çubuktaki dil düğmesi açık ekranı korur
document.querySelector('.bar .lang')?.addEventListener('click', e => { e.currentTarget.hash = location.hash; });

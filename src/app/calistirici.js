// Ekran çalıştırıcısı: tasarımdaki şablonları ({{...}}, sc-for, sc-if) canlı sayfaya dönüştürür.
// Her ekran kendi gölge ağacında (Shadow DOM) çizilir; böylece stilleri siteninkilerle karışmaz.
class DCLogic {
  constructor(props) { this.props = props || {}; this.state = {}; }
  setState(patch) { Object.assign(this.state, patch); if (this._update) this._update(); }
}

const Yuva = (() => {
  const screens = {}, live = new Set();
  const HOLE = /\{\{\s*([\w.]+)\s*\}\}/g, ONE = /^\{\{\s*([\w.]+)\s*\}\}$/;
  const PROPS = new Set(['value', 'checked']), SPOKEN = new Set(['aria-label', 'title', 'placeholder', 'alt', 'label']);

  // --- Şablonu bir kez ayrıştır ---
  const path = s => s.split('.');
  function text(s) {
    const parts = []; let i = 0, m; HOLE.lastIndex = 0;
    while ((m = HOLE.exec(s))) { if (m.index > i) parts.push(s.slice(i, m.index)); parts.push(path(m[1])); i = m.index + m[0].length; }
    if (i < s.length) parts.push(s.slice(i));
    return parts;
  }
  function parse(node) {
    if (node.nodeType === 3) return { t: text(node.nodeValue) };
    if (node.nodeType !== 1) return null;
    const tag = node.localName.replace(/^x-/, ''), kids = [...node.childNodes].map(parse).filter(Boolean);
    const hole = n => path(node.getAttribute(n).match(ONE)[1]);
    if (tag === 'sc-for') return { each: hole('list'), as: node.getAttribute('as'), kids };
    if (tag === 'sc-if') return { when: hole('value'), kids };
    const attrs = [], on = [];
    for (const a of node.attributes) {
      const ev = a.name.match(/^on([a-z]+)$/);
      if (ev && ONE.test(a.value)) on.push([ev[1], path(a.value.match(ONE)[1])]);
      else if (!a.name.startsWith('hint-')) attrs.push([a.name, text(a.value)]);
    }
    return { tag, ns: node.namespaceURI, attrs, on, kids };
  }

  // --- Verilerle doldur: düz bir düğüm listesi üret ---
  const get = (scope, p) => { let v = scope; for (const k of p) { if (v == null) return undefined; v = v[k]; } return v; };
  const show = v => v == null || typeof v === 'function' ? '' : String(v);
  const fill = (parts, scope) => parts.map(p => typeof p === 'string' ? p : show(get(scope, p))).join('');
  function expand(kids, scope, out) {
    for (const k of kids) {
      if (k.t) out.push({ text: fill(k.t, scope) });
      else if (k.each) (get(scope, k.each) || []).forEach(item => { const s = Object.create(scope); s[k.as] = item; expand(k.kids, s, out); });
      else if (k.when) { if (get(scope, k.when)) expand(k.kids, scope, out); }
      else {
        const attrs = {}, on = {};
        for (const [n, parts] of k.attrs) {
          if (parts.length === 1 && typeof parts[0] !== 'string') {
            const v = get(scope, parts[0]);
            if (typeof v === 'boolean' && !n.startsWith('aria-')) { if (v) attrs[n] = ''; continue; }
          }
          attrs[n] = fill(parts, scope);
        }
        for (const [n, p] of k.on) on[n] = get(scope, p);
        out.push({ src: k, attrs, on, kids: expand(k.kids, scope, []) });
      }
    }
    return out;
  }

  // --- Var olan sayfayı yeni duruma göre yerinde güncelle ---
  function patch(parent, next, comp) {
    let node = parent.firstChild;
    for (const v of next) {
      const same = node && (v.src ? node._src === v.src : node.nodeType === 3);
      let el = node;
      if (!same) {
        el = v.src ? document.createElementNS(v.src.ns, v.src.tag) : document.createTextNode('');
        el._src = v.src;
        // Listeden düğüm eksildiyse sonraki eşleşen kardeşe kadar olanları kaldır
        let n = node; while (n && !(v.src ? n._src === v.src : false)) n = n.nextSibling;
        if (n && v.src && n._src === v.src && !next.some(x => x.src === node._src)) { while (node !== n) { const d = node; node = node.nextSibling; d.remove(); } el = node; }
        else parent.insertBefore(el, node);
      }
      if (!v.src) { const t = T(v.text); if (el.nodeValue !== t) el.nodeValue = t; }
      else update(el, v, comp);
      node = el.nextSibling;
    }
    while (node) { const d = node; node = node.nextSibling; d.remove(); }
  }
  function update(el, v, comp) {
    const old = el._attrs || {};
    for (const n in old) if (!(n in v.attrs)) el.removeAttribute(n);
    for (const n in v.attrs) {
      if (old[n] === v.attrs[n] && !PROPS.has(n)) continue;
      if (n === 'href') { el.setAttribute('href', comp.link(v.attrs[n])); el._to = v.attrs[n]; }
      else if (!(PROPS.has(n) && el.localName === 'select')) el.setAttribute(n, SPOKEN.has(n) ? T(v.attrs[n]) : v.attrs[n]);
    }
    // Değeri yazılmamış seçenek metnini değer sayar; çeviri o değeri bozmasın
    if (Dil.on && el.localName === 'option' && !('value' in v.attrs)) el.value = v.kids.map(k => k.text || '').join('');
    el._attrs = v.attrs; el._on = v.on;
    if (!el._wired) {
      el._wired = true;
      for (const type in v.on) el.addEventListener(event(el, type), e => { const f = el._on[type]; if (typeof f === 'function') { ME = comp.actor || ME; f(e); } });
      if (el.localName === 'a') el.addEventListener('click', e => { if (!e.defaultPrevented && !e.ctrlKey && !e.metaKey && el._to && el._to !== '#') comp.go(el._to, e); else if (el._to === '#') e.preventDefault(); });
    }
    patch(el, v.kids, comp);
    if ('value' in v.attrs && 'value' in el && (Dil.on || el.value !== v.attrs.value)) {
      const shown = el.localName === 'input' && el.type === 'text' ? T(v.attrs.value) : v.attrs.value;
      // Yazılmakta olan kutuya dokunma
      if (el.value !== shown && !(el.value === v.attrs.value && el.getRootNode().activeElement === el)) el.value = shown;
    }
  }
  // Metin kutularında her tuşta, seçim listesinde seçimde haber ver
  const event = (el, type) => type === 'change' && el.localName === 'input' && !/checkbox|radio/.test(el.type) ? 'input' : type;

  // --- Ekranı bir kutuya yerleştir ---
  function mount(host, name, opts) {
    const def = screens[name];
    if (!def) throw new Error('Ekran yok: ' + name);
    if (host._screen) host._screen.stop();
    const root = host.shadowRoot || host.attachShadow({ mode: 'open' });
    root.innerHTML = '';
    const style = document.createElement('style');
    // Tam sayfada ölçü pencerenin kendisidir. Kutu kuralı (@container) orada kullanılmaz,
    // çünkü eski Safari sürümlerinde sabit pencereleri ekrana değil sayfanın tamamına göre yerleştirir.
    // Dokunmatikte 16px altı yazı kutusu iPhone'da sayfayı yakınlaştırır, bu yüzden büyütülür.
    style.textContent = (opts.page ? ':host{display:block}' + def.css.replace(/@container/g, '@media') : ':host{display:block;container-type:inline-size}' + def.css)
      + 'button,a,input,select,label,[role=button],[role=switch]{touch-action:manipulation}@media (pointer:coarse){input:not([type=range]),select,textarea{font-size:16px!important}}';
    const body = document.createElement('div');
    body.style.cssText = opts.fill ? 'height:100%' : '';
    root.append(style, body);
    if (!def.tree) { const t = document.createElement('template'); t.innerHTML = def.html; def.tree = [...t.content.childNodes].map(parse).filter(Boolean); }
    if (!def.Component) def.Component = def.create();
    const comp = new def.Component({ dark: opts.dark });
    comp.actor = def.actor; comp.link = opts.link || (() => '#'); comp.go = opts.go || (() => {});
    let queued = false, on = true;
    const draw = () => { queued = false; if (on) patch(body, expand(def.tree, comp.renderVals(), []), comp); };
    comp._update = () => { if (!queued) { queued = true; queueMicrotask(draw); } };
    draw();
    if (comp.componentDidMount) comp.componentDidMount();
    live.add(comp);
    return (host._screen = {
      comp,
      dark(v) { comp.props.dark = v; comp._update(); },
      stop() { on = false; live.delete(comp); if (comp.componentWillUnmount) comp.componentWillUnmount(); }
    });
  }

  // --- Ekran dosyasını ilk gerektiğinde yükle ---
  const base = document.currentScript.src.replace(/[^/]*$/, ''), loading = {};
  function load(name) {
    if (screens[name]) return Promise.resolve();
    return loading[name] || (loading[name] = new Promise((ok, fail) => {
      const s = document.createElement('script');
      s.src = base + 'ekranlar/' + name.toLowerCase() + '.js';
      s.onload = ok; s.onerror = () => { delete loading[name]; s.remove(); fail(new Error(name + ' yüklenemedi')); };
      document.head.append(s);
    }));
  }

  // --- Tema: site ve bütün ekranlar aynı temayı kullanır ---
  const rootEl = document.documentElement;
  const isDark = () => rootEl.dataset.theme === 'dark';
  function setTheme(dark, save) {
    rootEl.dataset.theme = dark ? 'dark' : 'light';
    if (save) try { localStorage.setItem('yuva-tema', dark ? 'dark' : 'light'); } catch (e) {}
  }
  // Telefon tarayıcısının üst çubuğu da temaya uysun
  const tint = () => { const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = isDark() ? m.dataset.dark : m.dataset.light; };
  tint();
  new MutationObserver(() => tint() || live.forEach(c => { if (c.props.dark !== isDark()) { c.props.dark = isDark(); c._update(); } }))
    .observe(rootEl, { attributes: true, attributeFilter: ['data-theme'] });

  // --- Ekranı aç ve içindeki bağlantıları çalıştır ---
  // onGo verilirse geçişe sayfa karar verir (panel.html); yoksa ekran aynı kutuda değişir (yazılardaki telefonlar).
  async function open(host, name, opts = {}) {
    const turn = host._turn = (host._turn || 0) + 1;
    await load(name);
    if (host._turn !== turn) return;
    mount(host, name, {
      dark: isDark(), fill: name.startsWith('Mobile'), page: opts.page, link: opts.link,
      go(to, e) {
        e.preventDefault();
        if (to === '#koyu' || to === '#acik') return setTheme(to === '#koyu', true);
        const [file, id] = to.split('#'), next = file.replace(/(-Dark)?\.dc\.html$/, '');
        const jump = () => { const t = id && host.shadowRoot.getElementById(id); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
        if (!next) return jump();
        if (opts.onGo) opts.onGo(next, jump); else open(host, next, opts).then(jump);
      }
    });
    if (opts.onShow) opts.onShow(name);
  }

  return {
    screens, mount, open, load, setTheme, isDark,
    define(name, def) { screens[name] = def; },
    changed(from) {
      live.forEach(c => { if (c !== from) c.setState({ home: getHome() }); });
      window.dispatchEvent(new CustomEvent('ev-degisti', { detail: getHome() }));
    }
  };
})();

// Oda tasarlama ekranı: model.js, plan.js ve gorunum3b.js'i birbirine bağlar.
// Kural: 2D her yerde düzenlenir. 3D bilgisayarda düzenlenir, telefonda yalnızca bakılır.
{
  const KEY = 'yuva-tasarim', LAST = 'yuva-tasarim-onceki', $ = id => document.getElementById(id);
  const od = $('od'), plan = $('plan'), uc = $('uc'), props = $('ayar'), say = $('soyle'), dialog = $('yeni-oda'), plans = $('hazir-ev');
  const narrow = matchMedia('(max-width: 859px), (max-height: 500px)'), coarse = matchMedia('(pointer: coarse)');
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const low = s => s.trim().toLocaleLowerCase('tr');
  const K = Room.KINDS;
  Dil.watch(document.body);

  // --- Kayıt ---
  function load() {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    if (s && Array.isArray(s.rooms)) s.rooms = s.rooms.filter(r => r && r.pts && Room.valid(r.pts) && r.items && r.openings);
    return s && s.rooms && s.rooms.length ? { rooms: s.rooms, cur: Math.min(Math.max(0, s.cur | 0), s.rooms.length - 1), ...(Plans.LIST[s.plan] ? { plan: s.plan } : {}), ...(Around.clean(s.site) ? { site: Around.clean(s.site) } : {}) } : { ...ready('2+1'), site: Around.start('flat') };
  }
  // Hazır ev: plan alanı, ev hiç değiştirilmediği sürece durur
  function ready(key) { getHome(); const rooms = Plans.build(key); settle(rooms, rooms); return { rooms, cur: 0, plan: key }; }
  // Yeni odaları paneldeki aynı adlı odalara, içlerindeki eşyaları da orada bekleyen cihazlara bağla
  function settle(add, all) {
    add.forEach(r => { const k = Object.keys(ROOMN).find(q => q !== 'ev' && low(ROOMN[q]) === low(r.name) && !all.some(o => o !== r && (o.home || o.id) === q)); if (k) { r.home = k; r.name = ROOMN[k]; } });
    add.forEach(r => { if (r.home) Devices.things(r).filter(o => Devices.isDevice(o) && !Devices.linked(o)).forEach(o => Devices.adopt(o, all, r.home, false)); });
    add.forEach(r => r.items.filter(o => K[o.k].dev && !o.dev).forEach(o => { const id = Devices.waiting(all, 'ev').find(i => Devices.kindFor(i) === o.k); if (id) o.dev = id; }));
  }
  let S = load(), full = false;
  House.arrange(S.rooms);
  const undo = [], redo = [];
  const room = () => S.rooms[S.cur];
  function store() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { if (!full) tell('Tarayıcı kayda izin vermiyor. Sayfayı kapatınca bu odalar silinir.'); full = true; } }
  // Panelle eşitle: tasarlanan oda panelde de oda olur
  function syncPanel() {
    Devices.sync(S.rooms); const h = getHome(); let x = h.xroom;
    S.rooms.forEach(r => {
      if (r.home) return;
      if (dropped.has(r.id)) { dropped.delete(r.id); r.synced = false; } // silme geri alındı
      if (r.panel && !x[r.id] && r.synced) { r.panel = r.synced = false; return; } // panelden kaldırılmış
      if (r.panel && x[r.id] !== r.name) { x = ext(x, r.id, r.name); r.synced = true; }
    });
    Object.keys(x).forEach(id => { if (/^ot/.test(id) && !roomIds(id).length && !S.rooms.some(r => r.id === id && r.panel)) { x = { ...x }; delete x[id]; dropped.add(id); } });
    if (x !== h.xroom) put(quiet, { xroom: x });
  }
  const quiet = { setState() {} }, dropped = new Set();
  const homeOf = r => r.home || (r.panel && getHome().xroom[r.id] ? r.id : null);
  // Değişiklik tek kapıdan geçer: geri alma kaydı, saklama ve çizim burada
  function commit(before, plan) {
    if (plan) S.plan = plan; else if (S.plan && JSON.stringify(S.rooms) !== JSON.stringify(JSON.parse(before).rooms)) delete S.plan;
    undo.push(before); if (undo.length > 80) undo.shift();
    redo.length = 0; House.arrange(S.rooms); syncPanel(); store(); refresh(true);
  }
  function edit(fn) {
    const before = JSON.stringify(S), out = fn(room());
    if (out === null || out === false) return false;
    if (out && out.pts) S.rooms[S.cur] = out;
    commit(before); return true;
  }
  function travel(from, to) {
    if (!from.length) return;
    to.push(JSON.stringify(S));
    const cur = room().id; S = JSON.parse(from.pop());
    if (sel && !find(sel)) sel = null;
    if (room().id !== cur) { sel = null; fit(); }
    syncPanel(); store(); refresh(true);
  }

  // --- Cihazlar: kurallar cihaz.js'te, burada yalnızca kayıt ve çizim ---
  const { linked, stateOf } = Devices;
  function command(o, change) { if (o && Devices.set(o, change)) store(); refresh(true); }
  const roomOf = o => S.rooms.concat(yard() || []).find(r => Devices.things(r).some(q => q.id === o.id));
  // Müstakil evde panelin bahçe cihazları bahçede durur. Gerçek bir oda değildir, kaydedilmez
  function yard() {
    if (!S.site || S.site.type !== 'house' || S.rooms.some(r => homeOf(r) === 'bahce')) return null;
    const ids = roomIds('bahce').filter(i => K[Devices.kindFor(i)]); if (!ids.length) return null;
    const L = Around.layout(S.site, House.world(S.rooms)), n = {}, items = ids.map(id => { const k = Devices.kindFor(id), type = K[k].dev, i = n[type] = (n[type] || 0) + 1, p = type === 'light' ? L.posts[(i - 1) % L.posts.length] : type === 'safe' ? L.at(L.du - 1.1 * i, L.hv + .2) : [L.back[0] + (i - 1) * 1.4, L.back[1]]; return { ...Room.makeItem(k, p[0] * 100, p[1] * 100), id: 'bahce-' + id, dev: id }; });
    return { id: 'bahce', home: 'bahce', name: ROOMN.bahce || 'Bahçe', pts: [], height: 130, items, openings: [] };
  }

  // --- Görünüm ---
  let house = true, outside = false; // bütün ev mi, tek oda mı açık; 3D'de dışarıdan mı bakılıyor
  let view = null, show = 'both', sheet = null, tab = 'room', sel = null, draw = null, sun = true;
  try { view = sessionStorage.getItem('yuva-gorunum'); } catch (e) {}
  const m = location.hash.match(/^#(telefon|bilgisayar)$/);
  if (m) { view = m[1] === 'telefon' ? 'mobil' : 'web'; try { sessionStorage.setItem('yuva-gorunum', view); history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }
  if (!view) view = narrow.matches ? 'mobil' : 'web';
  const phone = () => view === 'mobil';
  const canEdit3D = () => !phone();
  const v = { z: 1, x: 0, y: 0, auto: true };
  const box = () => ({ w: plan.clientWidth, h: plan.clientHeight });
  // 3D motoru (gercek.js, gorunum3b.js) sayfadan sonra iner: telefon 2D planla açılır, ilk görüntü onu beklemez. İnene kadar yerini bu boş görünüm tutar
  const ROOT = document.currentScript.src.replace(/[^/]*$/, ''), none = () => null, hollow = { yaw: .65, pitch: .82, day: 1, fx: 2, site: null, busy: false, held: false, rooms: [], env: null, ok: typeof WebGLRenderingContext !== 'undefined', build: () => load3D(), draw: none, fit: none, orbit: none, zoom: none, pick: none, ground: none, project: none };
  let three = hollow, coming = false;
  const bring = f => new Promise((yes, no) => { const s = document.createElement('script'); s.src = ROOT + f + '.js'; s.async = false; s.onload = yes; s.onerror = no; document.head.append(s); });
  function load3D() {
    if (coming || !hollow.ok) return; coming = true;
    Promise.all([typeof Assets === 'undefined' && bring('gercek'), typeof View3D === 'undefined' && bring('gorunum3b')]).then(() => {
      const { yaw, pitch, day, fx, onpaint, onfail } = hollow; three = uc.three = Object.assign(new View3D(uc), { yaw, pitch, day, fx, onpaint, onfail });
      $('uc-yok').hidden = true; $('uc-ipucu').parentElement.hidden = false; if (show !== '2d') { build3D(); three.fit(); }
    }, () => { coming = false; if (show !== '2d') hollow.onfail(); });
  }
  addEventListener('load', () => setTimeout(() => { load3D(); loadTracer().catch(none); }, 1200)); // önce plan çizilsin; 3D düğmesine daha erken basılırsa hemen iner
  const shades = on => { if (on != null) { try { localStorage.setItem('yuva-golge', on ? '1' : '0'); } catch (x) {} three.fx = on ? 2 : 0; three.draw(); } $('golge').setAttribute('aria-pressed', three.fx > 0); };
  try { if (localStorage.getItem('yuva-golge') === '0') three.fx = 0; } catch (x) {}
  uc.three = three; // sınamalar 3D görünüme buradan ulaşır
  three.onfail = () => { $('uc-yok').hidden = false; $('uc-ipucu').parentElement.hidden = true; };
  if (!three.ok) three.onfail();

  const covered = () => { // alttan açılan bölmenin plana bindiği pay
    const s = phone() && sheet && od.querySelector(sheet === 'add' ? '.od-lib' : '.od-props'); if (!s) return { x: 0, y: 0 };
    const a = s.getBoundingClientRect(), b = plan.getBoundingClientRect();
    return a.left > b.left + 20 ? { x: Math.max(0, b.right - a.left), y: 0 } : { x: 0, y: Math.max(0, b.bottom - a.top) };
  };
  function fit() {
    v.auto = true;
    const s = box(), c = covered(); if (!s.w) return;
    const b = Room.bounds(house ? House.world(S.rooms).flatMap(r => r.pts) : room().pts), pad = phone() ? (c.x || c.y ? 36 : 46) : 62, w = s.w - c.x, h = s.h - c.y;
    v.z = Math.max(.05, Math.min(3, (w - pad * 2) / b.w, (h - pad * 2) / b.h));
    v.x = w / 2 - b.cx * v.z; v.y = h / 2 - b.cy * v.z;
  }
  // Seçilen parça bölmenin altında kalmasın
  function reveal() {
    if (v.auto) return fit();
    const p = sel && anchor(sel); if (!p) return;
    const s = box(), c = covered(), x = p.x * v.z + v.x, y = p.y * v.z + v.y;
    v.x += Math.max(50 - x, 0) + Math.min(s.w - c.x - 50 - x, 0); v.y += Math.max(50 - y, 0) + Math.min(s.h - c.y - 50 - y, 0);
  }
  const wallIndex = id => room().pts.findIndex(p => p.id === id);
  function find(s) { const r = room(); if (s.t === 'device') { const q = S.rooms.find(q => q.id === s.room) || s.room === 'bahce' && yard(); return q && Devices.things(q).find(o => o.id === s.id); } return s.t === 'room' ? S.rooms.find(q => q.id === s.id) : s.t === 'item' ? r.items.find(i => i.id === s.id) : s.t === 'opening' ? r.openings.find(o => o.id === s.id) : r.pts.find(p => p.id === s.id); }
  function anchor(s) {
    const o = find(s); if (!o) return null;
    if (s.t === 'room') { const b = Room.bounds(o.pts); return { x: b.cx + o.pos.x, y: b.cy + o.pos.y }; }
    if (s.t === 'device') { const b = Devices.isDevice(o) && spots(House.world(S.rooms)).find(q => q.id === s.id); return b || null; }
    if (s.t === 'item' || s.t === 'corner') return o;
    const w = Room.wall(room().pts, wallIndex(s.t === 'wall' ? s.id : o.wall)), at = s.t === 'wall' ? w.len / 2 : o.at;
    return { x: w.a.x + w.ux * at, y: w.a.y + w.uy * at };
  }

  // --- Çizim: istekler tek karede toplanır ---
  let queued = false, wantProps = false;
  function refresh(withProps) {
    wantProps = wantProps || withProps;
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; paint(); if (wantProps) { wantProps = false; renderProps(); } });
  }
  function paint() {
    const s = box();
    if (s.w) plan.innerHTML = draw ? Plan.sketch(draw.pts, draw.cur, v, s) : house ? Plan.house(House.world(S.rooms), v, s, sel, stateOf, clashing(), S.site && Around.svg(Around.layout(S.site, House.world(S.rooms)), x => (x * v.z + v.x).toFixed(1), y => (y * v.z + v.y).toFixed(1))) : Plan.draw(room(), v, s, sel, stateOf, coarse.matches || phone());
    if (s.w && !draw) { const w = house ? House.world(S.rooms) : [room()], far = house && v.z < .6, names = house && !far ? w.map(r => { const c = Plan.spot(r.pts); return { x: c.x * v.z + v.x, y: c.y * v.z + v.y + 4 }; }) : []; plan.insertAdjacentHTML('beforeend', Plan.badges((!far ? spots(w) : v.z < .2 ? [] : groups(w)).filter(b => house || !sel || b.id !== sel.id).map(b => ({ ...b, x: b.x * v.z + v.x, y: b.y * v.z + v.y + (far ? b.high * v.z < 74 || b.wide * v.z < 96 ? 19 : 39 : 0) })), names, sel)); }
    if (show !== '2d' && !draw) build3D();
  }
  // Cihaz rozetlerinin yeri (cm) ve görünüşü. Evde rozet cihazı, odada eşyanın kendisini seçer
  function spots(rooms) {
    return rooms.concat(house && yard() || []).flatMap(r => Devices.things(r).filter(Devices.isDevice).map(o => {
      const at = { t: house ? 'device' : o.wall ? 'opening' : 'item', id: o.id, room: r.id, ...Devices.badge(o) };
      if (!o.wall) return { ...at, x: o.x, y: o.y, h: Room.lift(r, o) + Room.height(o) / 2 };
      const w = Room.wall(r.pts, r.pts.findIndex(p => p.id === o.wall)), [y0, y1] = Room.hole(o, r.height);
      return { ...at, x: w.a.x + w.ux * o.at + w.nx * 16, y: w.a.y + w.uy * o.at + w.ny * 16, h: (y0 + y1) / 2 };
    }));
  }
  // Uzaktan bakınca oda başına tek özet: açık / toplam. Dokununca odanın cihazları açılır
  function groups(rooms) {
    return rooms.map(r => { const all = Devices.things(r).filter(Devices.isDevice), on = all.filter(o => Devices.badge(o).on).length, c = Plan.spot(r.pts), b = Room.bounds(r.pts); return all.length ? { t: 'room', id: r.id, room: r.id, x: c.x, y: c.y, h: 60, high: b.h, wide: b.w, d: P.plug, on: on > 0, type: 'group', text: on + '/' + all.length } : null; }).filter(Boolean);
  }
  let shown3D = [];
  three.onpaint = () => {
    const box3 = $('rozet'); shades(); if (draw || house && outside) { shown3D = []; if (box3.firstChild) box3.textContent = ''; return; }
    const b0 = Room.bounds(three.rooms.flatMap(r => r.pts)), p0 = three.project(b0.cx - 50, b0.cy, 0), p1 = three.project(b0.cx + 50, b0.cy, 0), far = house && p0 && p1 && Math.hypot(p0.x - p1.x, p0.y - p1.y) < 46;
    const list = (far ? groups(three.rooms) : spots(three.rooms)).map(b => { const p = three.project(b.x, b.y, house ? Math.min(b.h, 118) : b.h); return p && { ...b, x: p.x, y: p.y, lift: b.h }; }).filter(Boolean);
    box3.innerHTML = Plan.badges(shown3D = Plan.spread(list, []), null, sel);
  };
  const badgeAt = p => shown3D.find(b => Math.hypot(b.x - p.x, b.y - p.y) < 17);
  // 3D çevresi: evin yerindeki odalar; tek odaya bakarken oda başa kaydırılır
  function around3D() {
    if (!S.site) return null; const rooms = House.world(S.rooms), p = house ? null : room().pos, h = getHome();
    if (p) rooms.forEach(r => { for (const q of r.pts) { q.x -= p.x; q.y -= p.y; } });
    const ids = S.site.type === 'house' ? roomIds('bahce') : [], lights = ids.filter(i => DEV[i][2] === 'light');
    return { ...S.site, rooms, closed: house && outside, alone: house ? null : room().id, lamps: lights.some(i => h.on[i]), mower: ids.some(i => DEV[i][2] === 'plug') };
  }
  const build3D = () => { three.site = around3D(); three.busy = !!(g2 && g2.live || g3 && g3.live); drawRooms(); };
  const drawRooms = () => house ? three.build(House.world(S.rooms), stateOf, canEdit3D() ? sel && sel.t === 'device' ? { t: 'item', id: sel.id } : sel : null, 'house') : three.build([room()], stateOf, canEdit3D() ? sel : null, 'room');
  const clashing = () => { const r = sel && sel.t === 'room' && find(sel); return r ? S.rooms.filter(q => q !== r && House.overlap(r, q)).map(q => q.id) : []; };
  function layout() {
    document.body.dataset.view = view;
    if (phone() && show === 'both') show = '2d';
    od.dataset.show = draw ? '2d' : show;
    od.toggleAttribute('data-draw', !!draw); od.toggleAttribute('data-house', house);
    $('ev-dugme').setAttribute('aria-pressed', house); od.querySelector('[data-act=tab-room]').lastChild.data = house ? 'Ev' : 'Oda';
    sheet && phone() ? od.dataset.sheet = sheet : delete od.dataset.sheet;
    document.querySelectorAll('.switch [data-view]').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === view));
    od.querySelectorAll('[data-act^="show-"]').forEach(b => b.setAttribute('aria-pressed', b.dataset.act === 'show-' + show));
    const open = sheet === 'add' ? 'tab-add' : sheet && !sel ? 'tab-' + tab : '';
    od.querySelectorAll('.od-tabs button').forEach(b => b.setAttribute('aria-expanded', b.dataset.act === open));
    $('gece').setAttribute('aria-pressed', !sun); $('gece').setAttribute('aria-label', sun ? '3D görünümde geceyi göster' : '3D görünümde gündüzü göster');
    $('gece').hidden = $('golge').hidden = show === '2d'; syncOutside(); $('uc-kap').toggleAttribute('data-night', !sun);
    $('uc-ipucu').textContent = house && outside && canEdit3D() ? 'Sürükleyince görüntü döner. Odaları düzenlemek için “İçini göster”e basın.' : house && canEdit3D() ? 'Odaya tıklayınca seçilir, bir daha tıklayınca içine girilir. Sürükleyince yeri değişir.' : canEdit3D() ? 'Boşluğu sürükleyince oda döner. Eşyayı sürükleyip taşıyın, duvarı seçip çekin.' : 'Parmağınızla çevirin, iki parmakla yaklaşın. Düzenlemek için 2D’ye geçin.';
    uc.setAttribute('aria-label', (house ? 'Evin' : room().name + ' odasının') + ' 3D görünümü. ' + (canEdit3D() ? 'Ok tuşları seçili parçayı taşır, seçim yoksa görüntüyü çevirir.' : 'Ok tuşları görüntüyü çevirir.'));
    fit(); three.fit && show !== '2d' && refresh();
  }
  function syncOutside() { if (!S.site) outside = false; const b = $('disari'); b.hidden = !(house && S.site && three.ok); b.textContent = outside ? 'İçini göster' : 'Dışarıdan bak'; }
  function setOutside(on) { outside = on && !!S.site; layout(); requestAnimationFrame(() => { if (!three.ok) return; build3D(); if (outside && !three.env) return setTimeout(() => outside && setOutside(true), 60); three.pitch = outside ? S.site.type === 'flat' ? .3 : .42 : .82; three.yaw = outside ? three.env.view.yaw + (S.site.type === 'flat' ? 1.1 : .55) : .65; three.fit(); }); }
  function setSite(change) { edit(() => { const s = change && Around.clean({ ...S.site, ...change }); if (s) S.site = s; else delete S.site; }); syncOutside(); if (outside) setOutside(true); else if (change === null || change.type) fit3D(); }
  function setShow(s) { show = s; sheet = null; layout(); refresh(true); requestAnimationFrame(() => three.ok && show !== '2d' && (build3D(), three.fit())); }
  function select(s, open) {
    sel = s; if (s && s.t === 'room') { S.cur = Math.max(0, S.rooms.findIndex(r => r.id === s.id)); store(); }
    if (phone()) { const was = sheet; sheet = open === true ? 'props' : open === false ? null : sheet; if (was !== sheet) { layoutSheet(); } }
    props.scrollTop = 0; refresh(true);
  }
  function layoutSheet() { sheet ? od.dataset.sheet = sheet : delete od.dataset.sheet; const open = sheet === 'add' ? 'tab-add' : sheet && !sel ? 'tab-' + tab : ''; od.querySelectorAll('.od-tabs button').forEach(b => b.setAttribute('aria-expanded', b.dataset.act === open)); wantReveal = true; }
  let wantReveal = false, timer;
  function tell(t) { clearTimeout(timer); say.textContent = t; timer = setTimeout(() => { say.textContent = ''; }, 4200); }

  // --- Sağdaki ayarlar ---
  const num = (key, label, value, step = 5) => `<div class="od-num" role="group" aria-label="${label}"><button type="button" class="od-b" data-step="${-step}" data-key="${key}-" aria-label="${label}: ${step} azalt">−</button><input type="number" inputmode="numeric" data-num="${key}" data-key="${key}" value="${Math.round(value)}" aria-label="${label}, santimetre"><button type="button" class="od-b" data-step="${step}" data-key="${key}+" aria-label="${label}: ${step} artır">+</button></div>`;
  const field = (key, label, value, step) => `<div class="od-field"><span>${label}</span>${num(key, label, value, step)}</div>`;
  const btn = (act, text, cls = '', more = '') => `<button type="button" class="od-b ${cls}" data-act="${act}" data-key="${act}" ${more}>${text}</button>`;
  const title = t => `<div class="od-head"><h2>${t}</h2>${btn('close', 'Kapat', 'od-x')}</div>`;
  const wallName = i => Plan.letter(i) + ' duvarı';
  const itemName = Devices.name;
const ITEM = { '#f4f2ec': 'Kırık beyaz', '#d8c7a9': 'Bej', '#b98a5c': 'Meşe', '#6b4a33': 'Ceviz', '#23272f': 'Siyah', '#8a9099': 'Gri', '#2350d8': 'Mavi', '#2f4a5c': 'Lacivert', '#3fa39b': 'Turkuaz', '#4f7d5a': 'Yeşil', '#a3b195': 'Adaçayı', '#d9a441': 'Hardal', '#c4532d': 'Kiremit', '#8c2f3f': 'Bordo', '#e3a5a8': 'Gül kurusu', '#6a4c93': 'Mor' };
  const PAINT = { '#eeebe4': 'Kırık beyaz', '#ffffff': 'Beyaz', '#dfe6ee': 'Buz mavisi', '#8ea0b8': 'Duman mavisi', '#2f4a5c': 'Lacivert', '#d5dfd0': 'Açık yeşil', '#a3b195': 'Adaçayı', '#4f7d5a': 'Orman yeşili', '#ecd9c6': 'Şeftali', '#e3a5a8': 'Gül kurusu', '#c4532d': 'Kiremit', '#e9cf8f': 'Limon', '#d9cfe0': 'Lila', '#a97c55': 'Ahşap', '#8a8d92': 'Gri', '#3b3f47': 'Antrasit' };
  const GLOW = { '#ffd9a0': 'Sıcak beyaz', '#fff1dc': 'Gün ışığı', '#dbe8ff': 'Soğuk beyaz', '#7aa2ff': 'Mavi', '#b07aff': 'Mor', '#ff7a9c': 'Pembe', '#ff6a4c': 'Kırmızı', '#ffc04c': 'Amber', '#6fe3a0': 'Yeşil' };
  // Renk satırı: hazır renkler ve her rengi seçebilen kutu. first: ürünün kendi rengi
  const colors = (key, label, value, list, first) => { const all = first && !list[first] ? { [first]: 'İlk rengi', ...list } : list, own = !all[value]; return `<div class="od-field"><span>${label}</span><div class="od-colors" role="group" aria-label="${label}">${Object.keys(all).map(c => `<button type="button" style="background:${c}" data-act="tint:${key}:${c}" data-key="tint:${key}:${c}" aria-label="${label}: ${all[c]}" title="${all[c]}" aria-pressed="${c === value}"></button>`).join('')}<label class="od-own${own ? ' on' : ''}" title="Başka renk"><input type="color" value="${value}" data-tint="${key}" data-key="own:${key}" aria-label="${label}: başka renk seç"></label></div></div>`; };
  const pickOne = (attr, key, label, list, value) => `<label class="od-field">${label}<select ${attr} data-key="${key}">${list.map(([v, n]) => `<option value="${v}"${v === value ? ' selected' : ''}>${n}</option>`).join('')}</select></label>`;
  const named = o => Object.keys(o).map(k => [k, o[k][0]]);
  // Rengi kime yazacağını seçim belirler
  const tintTarget = (key = '') => key.startsWith('site') ? S.site : sel ? find(sel) : room();
  const swtch = (act, label, on) => `<button type="button" class="od-sw" role="switch" aria-checked="${on}" data-act="${act}" data-key="${act}">${label}<i></i></button>`;
  const range = (label, value) => `<label class="od-field">${label}<input type="range" min="0" max="100" step="5" value="${value}" data-key="lv" data-range></label>`;

  function linkField(o, kinds, none) {
    const used = new Set(S.rooms.flatMap(r => r.items.concat(r.openings)).filter(x => x !== o && x.id !== o.id).map(x => x.dev).filter(Boolean));
    const list = Object.keys(DEV).filter(i => !HIDE[i] && kinds.includes(DEV[i][2]) && (!used.has(i) || i === o.dev)), here = homeOf(room());
    list.sort((a, b) => (DEV[b][1] === here) - (DEV[a][1] === here));
    return `<label class="od-field">Paneldeki karşılığı<select data-link data-key="link"><option value="">${none}</option>${list.map(i => `<option value="${esc(i)}"${i === o.dev ? ' selected' : ''}>${esc(ROOMN[DEV[i][1]] + ': ' + DEV[i][0])}</option>`).join('')}${here && !linked(o) ? '<option value="+">Panele yeni cihaz olarak ekle</option>' : ''}</select></label><p class="od-note">${linked(o) ? 'Buradaki değişiklik panelde de görünür.' : 'Bağlarsanız panelden açıp kapattığınızda oda da değişir.'}</p>`;
  }
  // --- Kumanda: 2D, 3D ve ev planında aynı ---
  const choice = (act, label, list, value) => `<div class="od-field"><span>${label}</span><div class="od-pick" role="group" aria-label="${label}">${list.map(([k, n]) => btn(act + ':' + k, n, '', `aria-pressed="${k === value}"`)).join('')}</div></div>`;
  function remote(o) {
    const s = stateOf(o), type = Devices.typeOf(o), id = linked(o), r = roomOf(o), here = r && homeOf(r);
    if (Devices.lost(o)) return `<p class="od-note">${esc(DEV[id][4] || 'Bağlantı yok')}. Panelde bağlantısı kurulunca buradan açılır.</p>`;
    let html = `<p class="od-live${s.on ? ' on' : ''}" role="status">${esc(Devices.text(o))}</p>`;
    if (type === 'clim') html += `<div class="od-temp${s.on ? '' : ' off'}" role="group" aria-label="Sıcaklık">${btn('heat:-1', '−', '', 'aria-label="1 derece azalt"')}<output>${s.clim.t}°</output>${btn('heat:1', '+', '', 'aria-label="1 derece artır"')}</div>`;
    html += swtch('toggle', type === 'safe' ? 'Çalışıyor' : 'Açık', s.on);
    if (type === 'clim' && o.k !== 'radiator') html += choice('mode', 'Mod', Devices.MODES, s.clim.mode) + choice('fan', 'Fan', Devices.FANS, s.clim.fan);
    if (type === 'light') html += range('Parlaklık', s.on ? s.lv : 0) + (id ? `<div class="od-field"><span>Işık rengi</span><div class="od-colors" role="group" aria-label="Işık rengi">${Object.keys(Devices.TONES).map(k => `<button type="button" style="background:${Devices.TONES[k][0]}" data-act="tone:${k}" data-key="tone:${k}" aria-label="${Devices.TONES[k][1]}" title="${Devices.TONES[k][1]}" aria-pressed="${k === s.tone}"></button>`).join('')}</div></div>` : '');
    if (type === 'blind') html += range('Perde açıklığı', s.on ? s.lv : 0) + `<div class="od-pick three">${btn('level:0', 'Kapat')}${btn('level:50', 'Yarım')}${btn('level:100', 'Aç')}</div>`;
    return `<section class="od-remote" aria-label="Kumanda">${html}${id ? `<p class="od-note">Panelde: ${esc(ROOMN[DEV[id][1]] || '')}</p>` : here ? `<p class="od-note">Şimdilik yalnızca planda.</p>${btn('register', 'Panele de ekle', 'main')}` : '<p class="od-note">Yalnızca planda. Oda panelde gösterilmiyor.</p>'}</section>`;
  }
  // Ev planındaki cihaz listesi
  const deviceRows = r => { const list = Devices.things(r).filter(Devices.isDevice), wait = r.id === 'bahce' ? 0 : Devices.waiting(S.rooms, homeOf(r) || '-').filter(i => DEV[i][1] !== 'ev').length; return list.length || wait ? `<h4>${esc(r.name)}</h4><ul class="od-devs">${list.map(o => `<li>${btn('pick-device:' + r.id + ':' + o.id, `${esc(itemName(o))}<small>${esc(Devices.text(o))}</small>`)}${Devices.lost(o) ? '' : `<button type="button" class="od-sw mini" role="switch" aria-checked="${stateOf(o).on}" aria-label="${esc(itemName(o))}" data-act="flip:${r.id}:${o.id}" data-key="flip:${o.id}"><i></i></button>`}</li>`).join('')}${wait ? `<li>${btn('open-room:' + r.id, `${wait} cihaz yer bekliyor<small>Odayı açıp yerleştirin</small>`)}</li>` : ''}</ul>` : ''; };
  function deviceList() {
    const out = yard(), rows = S.rooms.concat(out || []).map(deviceRows).join('');
    const homes = new Set(S.rooms.map(homeOf).concat(out ? 'bahce' : [])), missing = [...new Set(Devices.waiting(S.rooms).map(i => DEV[i][1]).filter(h => h !== 'ev' && !homes.has(h)))].map(h => ROOMN[h]);
    return `<section><h3>Cihazlar</h3>${rows || '<p class="od-note">Planda henüz cihaz yok.</p>'}${missing.length ? `<p class="od-note">Panelde cihazı olan ama planda çizilmemiş: ${esc(missing.join(', '))}.</p>` : ''}</section>`;
  }
  const wallsList = r => `<ul class="od-walls">${Room.walls(r.pts).map((w, i) => `<li>${btn('pick-wall:' + r.pts[i].id, Plan.letter(i), '', `aria-label="${wallName(i)}nı seç"`)}${num('wall:' + i, wallName(i), w.len, 10)}</li>`).join('')}</ul>`;
  function roomPanel(r) {
    const per = Room.walls(r.pts).reduce((s, w) => s + w.len, 0) / 100, home = homeOf(r), all = !phone();
    const dims = `<p class="od-area">${(Room.area(r.pts) / 1e4).toLocaleString('tr-TR', { maximumFractionDigits: 1 })} m²</p><p class="od-note">Çevresi ${per.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} metre</p>`;
    const walls = `<section><h3>Duvar boyları (cm)</h3>${wallsList(r)}<p class="od-note" style="margin-top:10px">Ölçüyü yazın, oda şeklini korusun. Yeni köşe için bir duvar seçin.</p><div class="od-two">${btn('add:door', 'Kapı ekle')}${btn('add:window', 'Pencere ekle')}</div></section>`;
    const rest = `<section><h3>Oda</h3><label class="od-field">Adı<input class="od-in" data-name data-key="name" maxlength="30" value="${esc(r.name)}"${r.home ? ' readonly' : ''}></label>${field('height', 'Tavan yüksekliği (cm)', r.height, 10)}
${pickOne('data-set="skin"', 'skin', 'Duvar kaplaması', named(Room.SKINS), r.skin || 'paint')}${colors('paint', 'Duvar rengi', r.paint, PAINT)}<p class="od-note">Tek bir duvarı farklı boyamak için o duvarı seçin.</p>
${pickOne('data-floor', 'floor', 'Zemin', named(Room.FLOORS), r.floor)}${colors('floorc', 'Zemin rengi', r.floorc || Room.FLOORS[r.floor][1], ITEM, Room.FLOORS[r.floor][1])}
${r.home ? `<p class="od-note">Bu oda paneldeki ${esc(ROOMN[r.home] || r.name)} odasıdır.</p>` : swtch('panel', 'Panelde göster', !!home)}</section>`;
    const names = {}; const parts = r.items.map(it => { const n = itemName(it); names[n] = (names[n] || 0) + 1; return btn('pick-item:' + it.id, esc(n) + (names[n] > 1 ? ' ' + names[n] : '')); }).concat(r.openings.map(o => btn('pick-opening:' + o.id, (o.k === 'door' ? 'Kapı' : 'Pencere') + ', ' + Plan.letter(wallIndex(o.wall)))));
    const list = `<section><h3>Odadakiler</h3>${parts.length ? `<div class="od-list">${parts.join('')}</div>` : '<p class="od-note">Oda boş. Eşya ve cihazları ekleme listesinden seçin.</p>'}</section><div class="od-stack">${btn('remove-room', 'Odayı sil', 'bad')}</div>`;
    if (all) return `<h2>${esc(r.name)}</h2>${dims}${walls}${rest}${list}`;
    return tab === 'walls' ? title(esc(r.name)) + dims + walls : title(esc(r.name)) + rest + list;
  }
  const m2 = r => (Room.area(r.pts) / 1e4).toLocaleString('tr-TR', { maximumFractionDigits: 1 }) + ' m²';
  // Evin türü: çevresi, katı ve dış renkleri
  const FACADE = { '#e3d9c6': 'Krem', '#f1ece0': 'Kırık beyaz', '#d9b48f': 'Şeftali', '#c98f6b': 'Terakota', '#e0c878': 'Sarı', '#aebfa6': 'Adaçayı', '#a9bccb': 'Açık mavi', '#b9bdc2': 'Gri' }, ROOFS = { '#a9523a': 'Kiremit', '#7a3f35': 'Bordo', '#6b4a33': 'Kahverengi', '#50565f': 'Antrasit', '#4f6a55': 'Yeşil', '#35506e': 'Lacivert' };
  const stepper = (label, act, text, min, max) => `<div class="od-field"><span>${label}</span><div class="od-step" role="group" aria-label="${label}">${btn(act + ':-1', '−', '', `aria-label="${label}: azalt"${min ? ' disabled' : ''}`)}<output>${text}</output>${btn(act + ':1', '+', '', `aria-label="${label}: artır"${max ? ' disabled' : ''}`)}</div></div>`;
  function sitePanel() {
    const s = S.site, type = s ? s.type : 'none';
    return `<section><h3>Evin türü</h3><div class="od-pick three" role="group" aria-label="Evin türü">${Around.TYPES.map(([k, n]) => btn('site:' + k, n, '', `aria-pressed="${k === type}"`)).join('')}</div>${!s ? '<p class="od-note">Apartman ya da müstakil seçince 3D görünümde evin çevresi de çizilir.</p>' : (type === 'flat' ? stepper('Daireniz', 'floor', Around.floorName(s.floor), s.floor <= 0, s.floor >= s.floors - 1) + stepper('Bina', 'floors', s.floors + ' katlı', s.floors <= 2, s.floors >= Around.MAX) : '') + colors('siteWall', 'Dış cephe', s.siteWall, FACADE) + (type === 'house' ? colors('siteRoof', 'Çatı', s.siteRoof, ROOFS) : '')}</section>`;
  }
  function housePanel() {
    if (sel && sel.t === 'device') { const o = find(sel); if (o && Devices.isDevice(o)) return title(esc(itemName(o))) + `<p class="od-note">${esc(roomOf(o).name)}</p>` + remote(o) + `<div class="od-stack">${sel.room === 'bahce' ? '' : btn('edit-device', 'Odasında düzenle')}${phone() ? '' : btn('none', 'Bütün eve dön')}</div>`; sel = null; }
    const r = sel && find(sel), total = S.rooms.reduce((s, q) => s + Room.area(q.pts), 0) / 1e4;
    const list = `<section><h3>Odalar</h3><div class="od-list">${S.rooms.map(q => btn('pick-room:' + q.id, esc(q.name))).join('')}</div></section>`;
    if (!r) { sel = null; return title('Bütün ev') + `<p class="od-area">${total.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} m²</p><p class="od-note">${S.plan ? `Hazır ${S.plan} ev, ${S.rooms.length} oda. Kendi evinize en yakın planı seçin, sonra odaları ve eşyaları değiştirin.` : `${S.rooms.length} oda. Bir odayı sürükleyip başka bir odanın duvarına yaklaştırın, kendiliğinden yapışır.`}</p><div class="od-stack">${btn('photo', 'Kat planı fotoğrafından kur', 'main')}${btn('plans', 'Hazır ev planı seç')}${btn('new', 'Yeni oda ekle')}${S.rooms.length === 1 ? btn('sample-home', 'Eksik odaları ekle') : btn('tidy', 'Odaları kendiliğinden diz')}</div>${sitePanel()}${list}${deviceList()}`; }
    const near = House.neighbours(S.rooms, r.id);
    return title(esc(r.name)) + `<p class="od-area">${m2(r)}</p>${deviceRows(r).replace(/<h4>.*?<\/h4>/, '<h3>Cihazlar</h3>')}<div class="od-stack">${btn('open-room:' + r.id, 'Odaya gir', 'main')}${btn('turn-room', '90° çevir')}</div><section><h3>Komşu odalar</h3>${near.length ? `<ul class="od-near">${near.map(n => `<li><b>${esc(n.room.name)}</b>${n.linked ? '<span>Kapıyla bağlı</span>' : btn('connect:' + n.room.id, 'Kapı aç', '', `aria-label="${esc(n.room.name)} ile arasına kapı aç"`)}</li>`).join('')}</ul>` : '<p class="od-note">Bu oda başka bir odaya değmiyor. Sürükleyip bir duvara yaklaştırın.</p>'}</section><div class="od-stack">${btn('remove-room', 'Odayı sil', 'bad')}${phone() ? '' : btn('none', 'Bütün eve dön')}</div>`;
  }
  function panelHTML() {
    if (house) return housePanel();
    const r = room(), o = sel && find(sel);
    if (!o) { sel = null; return roomPanel(r); }
    if (sel.t === 'wall') { const i = wallIndex(sel.id); return title(wallName(i)) + field('wall:' + i, 'Boyu (cm)', Room.wall(r.pts, i).len, 10) + `<div class="od-field"><span>Duvarı kaydır</span><div class="od-two">${btn('push:10', 'Dışarı 10')}${btn('push:-10', 'İçeri 10')}</div></div>${pickOne('data-set="skin"', 'skin', 'Bu duvarın kaplaması', [['', 'Odanınki gibi'], ...named(Room.SKINS)], o.skin || '')}${colors('paint', 'Bu duvarın rengi', Room.skinOf(r, o).paint, PAINT)}<div class="od-stack">${btn('split', 'Ortasına köşe ekle')}<div class="od-two">${btn('bump:40', 'Çıkıntı yap')}${btn('bump:-40', 'Girinti yap')}</div><div class="od-two">${btn('add:door', 'Kapı ekle')}${btn('add:window', 'Pencere ekle')}</div>${phone() ? '' : btn('none', 'Odanın ayarlarına dön')}</div>`; }
    if (sel.t === 'corner') {
      const i = wallIndex(sel.id), n = r.pts.length, a = Room.wall(r.pts, i - 1), b = Room.wall(r.pts, i), turn = Math.atan2(a.ux * b.uy - a.uy * b.ux, a.ux * b.ux + a.uy * b.uy) * 180 / Math.PI;
      return title(`${Plan.letter(Room.mod(i - 1, n))} ile ${Plan.letter(i)} arasındaki köşe`) + `<p class="od-area">${Math.round(180 - turn)}°</p><p class="od-note">Köşeyi sürükleyin ya da duvar boylarını yazın.</p><div class="od-stack">${btn('delete', 'Köşeyi kaldır', 'bad')}${phone() ? '' : btn('none', 'Odanın ayarlarına dön')}</div>`;
    }
    const tail = `<div class="od-stack">${sel.t === 'item' ? btn('copy', 'Bir tane daha ekle') : ''}${btn('delete', 'Kaldır', 'bad')}${phone() ? '' : btn('none', 'Odanın ayarlarına dön')}</div>`;
    if (sel.t === 'opening') {
      const cur = o.dev || o.curtain;
      const leafed = o.k === 'door' && !['arch', 'slide'].includes(o.st);
      return title(o.k === 'door' ? 'Kapı' : 'Pencere') + (Devices.isDevice(o) ? remote(o) + '<h3>Görünüm ve ölçü</h3>' : '') + pickOne('data-set="st"', 'st', 'Biçimi', named(Room.STYLES[o.k]), o.st || 'normal') + field('len', 'Genişliği (cm)', o.len) + field('at', `${Plan.letter(wallIndex(o.wall))} duvarının başından uzaklığı (cm)`, o.at - o.len / 2, 10) + (o.k === 'window' ? swtch('curtain', 'Perdesi var', !!cur) + (cur ? colors('cc', 'Perde rengi', o.cc || '#ebe6d9', ITEM, '#ebe6d9') + linkField(o, ['blind'], 'Yalnızca bu tasarımda') : '') : '') + (leafed && o.st !== 'double' ? `<div class="od-field">${btn('hinge', 'Menteşeyi öbür yana al')}</div>` : '') + (leafed ? colors('c2', 'Kanat rengi', o.c2 || '#bd946b', ITEM, '#bd946b') : '') + colors('c1', 'Çerçeve rengi', o.c1 || '#f7f7f5', ITEM, '#f7f7f5') + tail;
    }
    const k = K[o.k];
    let html = title(esc(itemName(o)));
    if (k.dev) html += remote(o) + '<h3>Görünüm ve ölçü</h3>';
    for (const i of k.one || (k.dev === 'light' && linked(o)) ? [0] : [0, 1]) html += colors('c' + (i + 1), k.cn[i], Room.color(o, i), i && k.dev === 'light' ? GLOW : ITEM, k.c[i]);
    if (k.dev) html += linkField(o, k.dev === 'plug' ? ['plug', 'off'] : [k.dev], 'Yalnızca bu tasarımda');
    if (k.y == null) html += `<div class="od-field"><span>Yönü</span><div class="od-two">${btn('turn:-45', '45° sola')}${btn('turn:45', '45° sağa')}</div></div>`;
    return html + field('w', 'Eni (cm)', o.w) + field('d', 'Derinliği (cm)', o.d) + (k.flat ? '' : field('h', 'Yüksekliği (cm)', Room.height(o))) + (k.y == null ? '' : field('up', 'Yerden yüksekliği (cm)', Room.lift(r, o))) + tail;
  }
  let pressed = false, late = false;
  // Ekleme listesinin başında: panelde olup bu odada yeri seçilmemiş cihazlar
  function renderWaiting() {
    const home = homeOf(room()), ids = home ? Devices.waiting(S.rooms, home) : [], html = ids.length ? `<h3>Yerini bekleyen cihazlar</h3><p class="od-note">Panelde var, planda yok.</p><div class="od-wait">${ids.map(i => btn('place:' + i, `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${devIcon(i)}"/></svg><span>${esc(DEV[i][0])}${DEV[i][1] === 'ev' ? '<small>Ev geneli</small>' : ''}</span>`)).join('')}</div>` : '';
    const at = $('bekleyen'), n = $('bekleyen-sayi'); if (at.innerHTML !== html && at.dataset.h !== html) { at.innerHTML = html; at.dataset.h = html; }
    n.hidden = !ids.length; n.textContent = ids.length; n.setAttribute('aria-label', ids.length + ' cihaz yerini bekliyor');
  }
  function renderProps() {
    if (pressed) { late = true; return; }
    const act = document.activeElement, key = props.contains(act) ? act.dataset.key : null, r = room();
    props.innerHTML = panelHTML();
    if (key) { const next = [...props.querySelectorAll('[data-key]')].find(e => e.dataset.key === key) || props; next.focus({ preventScroll: true }); }
    $('oda-sec').innerHTML = `<option value="ev"${house ? ' selected' : ''}>Bütün ev</option>` + S.rooms.map((q, i) => `<option value="${i}"${i === S.cur && !house ? ' selected' : ''}>${esc(q.name)}</option>`).join('');
    syncOutside(); od.querySelector('[data-act=undo]').disabled = !undo.length; od.querySelector('[data-act=redo]').disabled = !redo.length;
    document.title = T(house ? 'Bütün ev' : r.name) + ' | ' + T('Oda tasarla');
    renderWaiting();
    if (wantReveal) { wantReveal = false; reveal(); refresh(); }
  }
  addEventListener('pointerdown', () => { pressed = true; }, true);
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => setTimeout(() => { pressed = false; if (late) { late = false; renderProps(); } }), true);

  // --- Düzenleme işlemleri ---
  const BAD = 'Bu ölçüde duvarlar birbirine giriyor. Başka bir ölçü deneyin.';
  function setNum(key, n) {
    if (!isFinite(n)) return refresh(true);
    const [k, i] = key.split(':');
    if (k === 'wall') { if (n < Room.MIN_WALL || n > 3000) tell('Duvar boyu 20 ile 3000 cm arasında olmalı.'); else if (!edit(r => Room.setWallLength(r, +i, n))) tell(BAD); else if (v.auto) fit(); return refresh(true); }
    edit(r => {
      if (k === 'height') { r.height = Math.max(200, Math.min(500, n)); return; }
      const o = find(sel);
      if (sel.t === 'opening') {
        const len = Room.wall(r.pts, wallIndex(o.wall)).len, start = o.at - o.len / 2, size = k === 'len' ? Math.max(40, Math.min(len - 10, n)) : o.len, at = Math.max(size / 2 + 5, Math.min(len - size / 2 - 5, (k === 'at' ? n : start) + size / 2));
        if (r.openings.some(q => q !== o && q.wall === o.wall && Math.abs(q.at - at) < (q.len + size) / 2)) { tell('Orada başka bir kapı ya da pencere var.'); return false; }
        o.len = size; o.at = at; return;
      }
      if (k === 'h' || k === 'up') { o[k] = Math.max(k === 'h' ? 1 : 0, Math.min(r.height, n)); return; }
      const kind = K[o.k], was = { ...o }, near = Room.nearestWall(r.pts, o.x, o.y), hung = kind.wall && near.dist < o.d / 2 + 6;
      o[k] = Math.max(10, Math.min(800, n)); if (hung) Room.hang(r, o, near);
      if (!Room.fits(r, o)) { Object.assign(o, was); tell('Bu ölçü odaya sığmıyor.'); return false; }
    });
    refresh(true);
  }
  function addThing(name) {
    const [k, st] = name.split(':');
    if (k === 'door' || k === 'window') {
      const i = sel && sel.t === 'wall' ? wallIndex(sel.id) : null; let id;
      if (!edit(r => { const a = Room.addOpening(r, k, i, st); if (!a) return false; id = a.id; return a.room; })) return tell('Yeterli boş duvar yok. Duvarı uzatın ya da başka bir duvar seçin.');
      select({ t: 'opening', id }, false); return tell((k === 'door' ? 'Kapı' : 'Pencere') + ' eklendi. Duvar boyunca sürükleyin.');
    }
    let it, dev; edit(r => { it = Room.place(r, k); r.items.push(it); const home = K[k].dev && homeOf(r); if (home) dev = Devices.adopt(it, S.rooms, home); });
    select({ t: 'item', id: it.id }, false); tell(itemName(it) + (dev ? ' eklendi, panelde de görünüyor.' : ' eklendi.') + ' Sürükleyip yerine koyun.');
  }
  // Panelden gelen cihazı bu odaya koy: aynı türden bağlanmamış eşya varsa ona bağlanır
  function placeDevice(id) {
    if (!DEV[id]) return; const k = Devices.kindFor(id), label = DEV[id][0]; let at, t = 'item', old = false;
    if (!edit(r => {
      if (k === 'blind') { const w = r.openings.filter(o => o.k === 'window' && !linked(o)); at = w.find(o => o.curtain) || w[0]; t = 'opening'; if (!at) return false; at.dev = id; return; }
      at = r.items.find(o => o.k === k && !linked(o)); old = !!at; if (!at) { at = Room.place(r, k); r.items.push(at); } at.dev = id;
    })) return tell('Boşta pencere yok. Önce pencere ekleyin, perde ona takılır.');
    select({ t, id: at.id }, false); tell(t === 'opening' ? label + ' pencereye takıldı.' : old ? label + ' odadaki ' + low(K[k].n) + ' ile eşleşti.' : label + ' yerleşti. Sürükleyip gerçek yerine koyun.');
  }
  function turnRoom() { const id = sel.id; edit(() => { const i = S.rooms.findIndex(r => r.id === id); S.rooms[i] = House.turn(S.rooms[i]); }); if (v.auto) fit(); }
  function setHouse(on, keep = null) { house = on; sel = keep; sheet = null; tab = 'room'; layout(); refresh(true); fit3D(); }
  function connect(id) { const own = sel.id; let made; if (!edit(() => !!(made = House.connect(S.rooms, own, id)))) return tell('Ortak duvarda kapıya yetecek boş yer yok.'); tell(made.clear ? 'Kapı açıldı. Yerini odanın içinden değiştirebilirsiniz.' : 'Kapı açıldı ama önünde eşya var. Geçebilmek için eşyayı ya da kapıyı kaydırın.'); }
  function sampleHome() {
    const names = S.rooms.map(r => low(r.name)), add = House.sample().filter(r => !names.includes(low(r.name)));
    edit(() => { S.rooms.push(...add); House.furnish(S.rooms); settle(add, S.rooms); }); fit(); fit3D(); refresh(true); tell('Odalar eklendi. Geri al düğmesiyle eski hâline döner.');
  }
  // --- Hazır evler ---
  const kept = () => { try { const s = JSON.parse(localStorage.getItem(LAST)); return s && Array.isArray(s.rooms) && s.rooms.length && s.rooms.every(r => r && r.pts && Room.valid(r.pts) && r.items && r.openings) ? s : null; } catch (e) { return null; } };
  function openPlans() {
    const card = (key, svg, name, info, note, on) => `<button type="button" data-plan="${key}" aria-pressed="${on}">${svg}<b>${name}</b><span>${info}</span><span>${on ? 'Şu an bu ev açık' : note}</span></button>`, info = rooms => `${rooms.length} oda, ${Plans.total(rooms)} m²`, old = kept();
    $('hazir-liste').innerHTML = Object.keys(Plans.LIST).map(k => { const rooms = Plans.build(k); return card(k, Plans.preview(rooms), k, info(rooms), Plans.LIST[k].note, S.plan === k); }).join('') + (old && JSON.stringify(old.rooms) !== JSON.stringify(S.rooms) ? card('last', Plans.preview(old.rooms), 'Önceki eviniz', info(old.rooms), 'Plan değiştirmeden önceki hâli', false) : '');
    $('hazir-not').textContent = S.plan ? 'Seçtiğiniz evin odalarını ve eşyalarını sonra değiştirebilirsiniz.' : 'Seçtiğiniz plan şimdiki evinizin yerine geçer. Şimdiki eviniz saklanır, buradan geri dönebilirsiniz.';
    plans.showModal();
  }
  // Şimdiki evi sakla. Yer yoksa önce fotoğraf taslağından vazgeç
  function keepOld(before) { if (S.plan) return true; for (const last of [false, true]) { try { localStorage.setItem(LAST, before); return true; } catch (e) { if (!last) tracer.free(); } } return false; }
  const FULL = 'Tarayıcıda yer kalmadı. Şimdiki eviniz saklanamadığı için ev değiştirilmedi.';
  // Fotoğraftan çizilen odalar şimdiki evin yerine geçer
  function useTraced(rooms, doors) {
    const before = JSON.stringify(S), site = S.site; if (!keepOld(before)) return FULL;
    S = { rooms: [], cur: 0 }; Devices.sync(S.rooms); settle(rooms, rooms); S = { rooms, cur: 0, ...(site ? { site } : {}) };
    sel = null; commit(before); setHouse(true); tell('Eviniz hazır, ' + rooms.length + ' oda.' + (doors ? ' Aralarına ' + doors + ' kapı eklendi, yerlerini odanın içinden değiştirebilirsiniz.' : ' Odaya tıklayıp eşya ve cihaz ekleyin.')); return '';
  }
  function usePlan(key) {
    const before = JSON.stringify(S), old = key === 'last' && kept(); if (key === 'last' && !old) return;
    if (!keepOld(before)) return tell(FULL);
    const site = old ? Around.clean(old.site) : S.site;
    if (old) { S = { rooms: old.rooms, cur: 0 }; S.rooms.forEach(r => { if (r.panel) r.synced = false; }); }
    else { S = { rooms: [], cur: 0 }; Devices.sync(S.rooms); S = ready(key); }
    if (site) S.site = site;
    sel = null; commit(before, old ? null : key); setHouse(true); tell(old ? 'Önceki eviniz açıldı.' : key + ' ev hazır. Odaya tıklayıp içine girin.');
  }
  plans.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; plans.close(); if (b.dataset.photo) return tracer.show(); if (b.dataset.plan && b.dataset.plan !== S.plan) usePlan(b.dataset.plan); });
  function turn(d) { if (house) return sel && sel.t === 'room' && turnRoom(); const it = sel && sel.t === 'item' && find(sel); if (!it || K[it.k].y != null) return; edit(r => { const was = it.r, old = Room.clone(r); it.r = Room.mod(it.r + d, 360); if (!Room.fits(r, it)) { it.r = was; tell('Bu yönde odaya sığmıyor. Önce duvardan uzaklaştırın.'); return false; } Room.carry(old, r, it.id); }); }
  function remove() {
    if (!sel || sel.t === 'device') return;
    if (sel.t === 'room') return removeRoom();
    if (sel.t === 'wall') return tell('Duvar tek başına silinmez. Bir köşeyi seçip kaldırın.');
    if (sel.t === 'corner') { const id = sel.id; if (!edit(r => Room.removeCorner(r, id))) return tell('Bu köşe kaldırılırsa oda kapanmıyor.'); }
    else { const id = sel.id, key = sel.t === 'item' ? 'items' : 'openings'; edit(r => { r[key] = r[key].filter(o => o.id !== id); }); }
    select(null, false);
  }
  function bump(d) {
    const id = sel.id;
    const ok = edit(r => { const i = wallIndex(id), len = Room.wall(r.pts, i).len, third = Math.round(len / 3), a = Room.splitWall(r, i, third), b = a && Room.splitWall(a, i + 1, third); return b && Room.moveWall(b, i + 1, d); });
    ok ? v.auto && fit() : tell('Duvar bunun için kısa ya da yer yok.');
  }
  function link(value) {
    const o = find(sel), id = value;
    if (value === '+') return acts.register();
    edit(() => { if (id) o.dev = id; else { const s = stateOf(o); delete o.dev; o.on = s.on; o.lv = s.lv; if (s.clim) o.clim = s.clim; if (sel.t === 'opening') o.curtain = true; } });
  }
  function removeRoom() {
    const name = room().name;
    edit(() => { S.rooms.splice(S.cur, 1); if (!S.rooms.length) S.rooms.push(Room.fromShape('rect', 400, 350, 'Odam')); S.cur = Math.max(0, S.cur - 1); });
    select(null, false); fit(); fit3D(); tell(name + ' silindi. Geri al düğmesiyle döner.');
  }
  const fit3D = () => requestAnimationFrame(() => { if (three.ok && show !== '2d') { build3D(); three.fit(); } });

  // --- Yeni oda ---
  $('sekiller').innerHTML = '<legend>Şekli</legend>' + Object.keys(Room.SHAPES).map((k, i) => `<label><input type="radio" name="shape" value="${k}"${i ? '' : ' checked'}><svg viewBox="-3 -3 66 50" aria-hidden="true"><path d="M${Room.SHAPES[k][1](60, 44).map(p => p.join(' ')).join('L')}Z"/></svg>${Room.SHAPES[k][0]}</label>`).join('') + '<label><input type="radio" name="shape" value="own"><svg viewBox="0 0 64 50" aria-hidden="true"><path d="M8 40 20 10l30 6-6 26" style="fill:none"/><circle cx="8" cy="40" r="4"/><circle cx="20" cy="10" r="4"/><circle cx="50" cy="16" r="4"/></svg>Kendim çizeyim</label>';
  const form = dialog.querySelector('form'), own = () => form.toggleAttribute('data-own', form.shape.value === 'own');
  form.addEventListener('change', own);
  function openNew() {
    form.reset(); own();
    $('oda-adlari').innerHTML = Object.keys(ROOMN).filter(k => k !== 'ev' && !S.rooms.some(r => (r.home || r.id) === k)).map(k => `<option value="${esc(ROOMN[k])}">`).join('');
    dialog.showModal();
  }
  // Form gönderilmez, düğmeler dinlenir: korumalı çerçevelerde form gönderimi kapalı olabiliyor
  form.addEventListener('submit', e => e.preventDefault());
  form.addEventListener('click', e => { const b = e.target.closest('button'); if (b) b.value === 'ok' ? makeRoom() : dialog.close(); });
  form.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); makeRoom(); } });
  function makeRoom() {
    const name = form.elements.ad.value.trim(), w = +form.elements.en.value, h = +form.elements.boy.value;
    const bad = !name ? ['ad', 'Odaya bir ad verin.'] : S.rooms.some(r => low(r.name) === low(name)) ? ['ad', 'Bu adda bir oda var. Başka bir ad yazın.'] : null;
    form.elements.ad.setCustomValidity(bad ? bad[1] : ''); if (bad) { form.elements.ad.reportValidity(); return; }
    if (form.shape.value === 'own') { dialog.close(); house = false; draw = { pts: [], cur: null, name }; sel = null; sheet = null; layout(); Object.assign(v, { auto: false, z: Math.min(box().w, box().h) / 750 }); v.x = 20; v.y = 80; drawBar(); refresh(true); plan.focus({ preventScroll: true }); return; }
    if (!form.reportValidity()) return;
    const made = Room.fromShape(form.shape.value, w, h, name);
    if (!made) { form.elements.en.setCustomValidity('Bu şekil bu ölçüye sığmıyor. Daha büyük bir ölçü yazın.'); form.reportValidity(); return; }
    dialog.close(); born(made);
  }
  form.addEventListener('input', () => { form.elements.ad.setCustomValidity(''); form.elements.en.setCustomValidity(''); });
  function born(made) {
    const known = Object.keys(ROOMN).find(k => k !== 'ev' && low(ROOMN[k]) === low(made.name) && !S.rooms.some(r => (r.home || r.id) === k));
    if (known) { made.home = known; made.name = ROOMN[known]; }
    edit(() => { S.rooms.push(made); S.cur = S.rooms.length - 1; });
    draw = null; house = false; if (phone()) show = '2d'; tab = 'walls'; sel = null; sheet = phone() ? 'props' : null; layout(); layoutSheet(); refresh(true); fit3D();
    tell('Oda hazır. Duvar boylarını yazarak kendi odanıza uydurun.');
  }

  // --- Serbest çizim ---
  function drawBar() {
    const n = draw.pts.length;
    $('ciz-yazi').textContent = n === 0 ? 'İlk köşeye dokunun.' : n < 3 ? 'Sıradaki köşeye dokunun. Duvar boyu çizginin üstünde yazar.' : 'Bitirmek için ilk köşeye dokunun ya da Bitir’e basın.';
    od.querySelector('[data-act=draw-back]').disabled = !n; od.querySelector('[data-act=draw-end]').disabled = n < 3;
  }
  function drawPoint(q) {
    const s = 10, p = { x: Math.round(q.x / s) * s, y: Math.round(q.y / s) * s }, near = 14 / v.z, last = draw.pts[draw.pts.length - 1], first = draw.pts[0];
    for (const g of [first, last]) if (g) { if (Math.abs(q.x - g.x) < near) p.x = g.x; if (Math.abs(q.y - g.y) < near) p.y = g.y; }
    return p;
  }
  function drawAdd(q) {
    const p = drawPoint(q), first = draw.pts[0], last = draw.pts[draw.pts.length - 1];
    if (first && draw.pts.length > 2 && Math.hypot(q.x - first.x, q.y - first.y) * v.z < 24) return drawEnd();
    if (last && Math.hypot(p.x - last.x, p.y - last.y) < Room.MIN_WALL) return;
    draw.pts.push(p); draw.cur = null; drawBar(); refresh();
  }
  function drawEnd() {
    const made = Room.fromPoints(draw.pts.map(p => [p.x, p.y]), draw.name);
    if (!made) return tell('Duvarlar birbirini kesiyor. Son noktayı geri alıp yeniden çizin.');
    born(made);
  }
  function drawStop() { draw = null; layout(); refresh(true); fit3D(); }

  // --- Sürükleme: 2D ve 3D aynı işlevi kullanır. q: odadaki nokta (cm) ---
  function grab(hit, q) { return { ...hit, from: q, base: Room.clone(hit.t === 'room' ? find(hit) : room()), before: JSON.stringify(S), moved: false }; }
  const snap = n => Math.round(n / 5) * 5;
  function dragTo(g, q) {
    const dx = q.x - g.from.x, dy = q.y - g.from.y, base = g.base, r = room(); let next = null;
    if (g.t === 'room') { const p = { x: base.pos.x + dx, y: base.pos.y + dy }; find(g).pos = House.snap(S.rooms, g.id, p, g.reach || Math.min(60, Math.max(20, 16 / v.z))); g.moved = true; return refresh(); }
    if (g.t === 'corner') {
      const p = base.pts.find(c => c.id === g.id); let x = snap(p.x + dx), y = snap(p.y + dy); const near = 9 / v.z;
      base.pts.forEach(c => { if (c.id !== g.id) { if (Math.abs(c.x - p.x - dx) < near) x = c.x; if (Math.abs(c.y - p.y - dy) < near) y = c.y; } });
      next = Room.moveCorner(base, g.id, x, y);
    } else if (g.t === 'wall') {
      const i = base.pts.findIndex(c => c.id === g.id), w = Room.wall(base.pts, i), d = snap(-(dx * w.nx + dy * w.ny));
      next = d ? Room.moveWall(base, i, d) : Room.clone(base);
    } else if (g.t === 'opening') {
      const o0 = base.openings.find(o => o.id === g.id), w0 = Room.wall(base.pts, base.pts.findIndex(p => p.id === o0.wall));
      const near = Room.nearestWall(base.pts, w0.a.x + w0.ux * o0.at + dx, w0.a.y + w0.uy * o0.at + dy), id = base.pts[near.i].id;
      if (near.w.len < o0.len + 10) return;
      const at = Math.max(o0.len / 2 + 5, Math.min(near.w.len - o0.len / 2 - 5, snap(near.at - o0.len / 2) + o0.len / 2));
      if (base.openings.some(o => o.id !== g.id && o.wall === id && Math.abs(o.at - at) < (o.len + o0.len) / 2)) return;
      next = Room.clone(base); Object.assign(next.openings.find(o => o.id === g.id), { wall: id, at });
    } else if (g.t === 'item') {
      const it0 = base.items.find(o => o.id === g.id), kind = K[it0.k], x = it0.x + dx, y = it0.y + dy, near = Room.nearestWall(base.pts, x, y);
      next = Room.clone(base); const it = next.items.find(o => o.id === g.id), now = r.items.find(o => o.id === g.id);
      if (kind.y != null || (kind.wall && Room.inside(base.pts, x, y) && near.dist < it.d / 2 + 22)) Room.hang(next, it, near);
      else { const tries = [[snap(x), snap(y)], [snap(x), now.y], [now.x, snap(y)]].find(([a, b]) => Room.fits(next, Object.assign(it, { x: a, y: b, r: now.r }))); if (!tries) return; }
      if (!Room.fits(next, it)) return;
      Room.carry(base, next, g.id);
    } else if (g.t === 'turn') {
      const it0 = base.items.find(o => o.id === g.id); next = Room.clone(base); const it = next.items.find(o => o.id === g.id);
      let a = Math.atan2(q.y - it0.y, q.x - it0.x) * 180 / Math.PI - 90; a = Math.round(a / 15) * 15; it.r = Room.mod(a, 360);
      if (!Room.fits(next, it)) return;
      Room.carry(base, next, g.id);
    }
    if (!next) return;
    // Cihazın açık/kapalı durumu sürüklerken değişmiş olabilir; yalnızca biçim taşınır
    S.rooms[S.cur] = next; g.moved = true; refresh();
  }
  function drop(g) {
    if (g.t === 'room' && g.moved && clashing().length) { S = JSON.parse(g.before); refresh(true); return tell('Odalar üst üste binemez. Oda eski yerine döndü.'); }
    if (g.moved && JSON.stringify(S) !== g.before) commit(g.before); else refresh(true);
  }

  // --- 2D olayları ---
  const local = (e, el) => { const b = el.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
  const toPlan = p => ({ x: (p.x - v.x) / v.z, y: (p.y - v.y) / v.z });
  function gestures(el, h) { // tek parmak h.down/move/up, iki parmak h.pinch
    const on = new Map(); let pair = null, solo = null;
    // Hızlı bırakılan çizgiyi tarayıcı "savurma" sayar ve hemen ardından gelen düğme dokunuşunu yutar.
    // Bu yüzden dokunuş burada biter; onunla birlikte giden odaklanma aşağıda elle yapılır ki yarım kalan yazı kutusu kaydedilsin.
    el.addEventListener('touchstart', e => { if (e.cancelable) e.preventDefault(); }, { passive: false });
    el.addEventListener('pointerdown', e => {
      if (e.button > 0) return;
      if (e.pointerType === 'touch' && document.activeElement !== el) el.focus({ preventScroll: true });
      el.setPointerCapture(e.pointerId); on.set(e.pointerId, local(e, el));
      if (on.size === 1) { solo = { start: local(e, el), far: false }; h.down(solo.start, e); }
      else if (on.size === 2) { if (solo) h.cancel(); solo = null; pair = measure(); }
    });
    const measure = () => { const [a, b] = [...on.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) || 1 }; };
    el.addEventListener('pointermove', e => {
      const p = local(e, el);
      if (!on.has(e.pointerId)) { if (h.hover) h.hover(p); return; }
      const old = on.get(e.pointerId); on.set(e.pointerId, p);
      if (pair && on.size === 2) { const n = measure(); h.pinch(n, n.d / pair.d, n.x - pair.x, n.y - pair.y); pair = n; }
      else if (solo) { if (Math.hypot(p.x - solo.start.x, p.y - solo.start.y) > (e.pointerType === 'mouse' ? 3 : 8)) solo.far = true; if (solo.far) h.move(p, p.x - old.x, p.y - old.y, e); }
    });
    const end = e => { if (!on.delete(e.pointerId)) return; if (solo) { e.type === 'pointerup' ? h.up(local(e, el), solo.far, e) : h.cancel(); solo = null; } if (on.size < 2) pair = null; };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    el.addEventListener('wheel', e => { e.preventDefault(); const p = local(e, el); h.pinch(p, Math.exp(-Math.max(-80, Math.min(80, e.deltaY)) * .0035), 0, 0); }, { passive: false });
  }
  const zoomAt = (p, k) => { const z = Math.max(.06, Math.min(5, v.z * k)), f = z / v.z; v.x = p.x - (p.x - v.x) * f; v.y = p.y - (p.y - v.y) * f; v.z = z; v.auto = false; };
  // Kat planı fotoğrafı penceresi de sonradan iner; düğmesine erken basılırsa inince açılır
  let tracing = null, tracer = { open: false, show: () => loadTracer().then(() => tracer.open || tracer.show(), () => tell('Pencere açılamadı. Bağlantınızı kontrol edip yeniden deneyin.')), free() { try { localStorage.removeItem('yuva-foto'); } catch (e) {} } };
  function loadTracer() {
    return tracing = tracing || Promise.all([typeof Trace === 'undefined' && bring('foto-olcu'), typeof Tracer === 'undefined' && bring('foto')]).then(() => {
      tracer = $('foto').tracer = Tracer.mount({ gestures, finish: useTraced }); // sınamalar buradan ulaşır
    }).catch(e => { tracing = null; throw e; });
  }
  let g2 = null, hit2 = null;
  gestures(plan, {
    down(p, e) {
      g2 = null; hit2 = null;
      if (draw) { draw.cur = e.pointerType === 'mouse' ? draw.cur : drawPoint(toPlan(p)); return refresh(); }
      const t = e.target.closest && e.target.closest('[data-t]'); if (!t) return;
      hit2 = { t: t.dataset.t, id: t.dataset.id, room: t.dataset.room }; if (hit2.t === 'device') return;
      const chosen = sel && sel.id === hit2.id && sel.t === hit2.t, shape = hit2.t === 'wall' || hit2.t === 'corner' || hit2.t === 'opening' || hit2.t === 'room';
      // Dokunmatikte duvar ve köşe önce seçilir, sonra çekilir: planı kaydırırken oda bozulmasın
      if (hit2.t !== 'size' && (e.pointerType === 'mouse' || !shape || chosen)) g2 = grab(hit2, toPlan(p));
    },
    move(p, dx, dy, e) {
      if (draw) { if (e.pointerType === 'mouse') { v.x += dx; v.y += dy; } else draw.cur = drawPoint(toPlan(p)); return refresh(); }
      if (g2) { if (!g2.live) { g2.live = true; if (g2.t !== 'turn' && !(sel && sel.id === g2.id && sel.t === g2.t)) select({ t: g2.t, id: g2.id }, false); else if (phone() && sheet) { sheet = null; delete od.dataset.sheet; } } dragTo(g2, toPlan(p)); return; }
      v.x += dx; v.y += dy; v.auto = false; refresh();
    },
    up(p, far, e) {
      if (draw) { if (!far || e.pointerType !== 'mouse') drawAdd(toPlan(p)); return; }
      if (g2 && far) { drop(g2); if (v.auto && (g2.t === 'wall' || g2.t === 'corner')) { fit(); refresh(); } }
      else if (!far) {
        if (!hit2) { select(null, false); }
        else if (hit2.t === 'size') { select({ t: 'wall', id: hit2.id }, true); if (!coarse.matches) focusLater('[data-num]'); }
        else if (hit2.t === 'room' && sel && sel.t === 'room' && sel.id === hit2.id) acts['open-room'](hit2.id);
        else if (hit2.t !== 'turn') select(hit2, true);
      }
      g2 = null;
    },
    cancel() { if (g2 && g2.moved) { S = JSON.parse(g2.before); refresh(true); } g2 = null; if (draw) { draw.cur = null; refresh(); } },
    pinch(p, k, dx, dy) { v.x += dx; v.y += dy; zoomAt(p, k); refresh(); },
    hover(p) { if (draw) { draw.cur = drawPoint(toPlan(p)); refresh(); } }
  });
  const focusLater = q => requestAnimationFrame(() => setTimeout(() => { const f = props.querySelector(q); if (f) { f.focus(); f.select(); } }, 30));


  // --- 3D olayları ---
  let g3 = null, hit3 = null;
  gestures(uc, {
    down(p) {
      g3 = null; hit3 = canEdit3D() && !(house && outside) ? three.pick(p.x, p.y) : null;
      if (house && hit3) hit3 = { t: 'room', id: hit3.room };
      const chip = canEdit3D() && badgeAt(p); if (chip) hit3 = { t: chip.t, id: chip.id, room: chip.room, h: chip.lift };
      if (!hit3 || hit3.t === 'floor' || hit3.t === 'device') return;
      const chosen = sel && sel.id === hit3.id && sel.t === hit3.t, level = Math.max(0, Math.min(hit3.h || 0, room().height));
      if (hit3.t === 'wall' && !chosen) return;
      const q = three.ground(p.x, p.y, level); if (q) g3 = Object.assign(grab({ t: hit3.t, id: hit3.id }, q), { level });
    },
    move(p, dx, dy) {
      if (!g3) return three.orbit(dx, dy);
      if (!g3.live) { g3.live = true; if (!(sel && sel.id === g3.id && sel.t === g3.t)) select({ t: g3.t, id: g3.id }); }
      const q = three.ground(p.x, p.y, g3.level); if (q && Math.hypot(q.x - g3.from.x, q.y - g3.from.y) < 4000) dragTo(g3, q);
    },
    up(p, far) { if (g3 && far) { drop(g3); if (v.auto) fit(); } else if (!far && canEdit3D() && !(house && outside)) hit3 && hit3.t === 'room' && sel && sel.t === 'room' && sel.id === hit3.id ? acts['open-room'](hit3.id) : select(hit3 && hit3.t !== 'floor' ? { t: hit3.t, id: hit3.id, room: hit3.room } : null); g3 = null; },
    cancel() { if (g3 && g3.moved) { S = JSON.parse(g3.before); refresh(true); } g3 = null; },
    pinch(p, k, dx, dy) { three.zoom(1 / k); if (dx || dy) three.orbit(dx, dy); }
  });

  // --- Düğmeler ---
  const acts = {
    house: () => setHouse(!house), 'open-room': id => { S.cur = Math.max(0, S.rooms.findIndex(r => r.id === id)); store(); setHouse(false); }, 'pick-room': id => select({ t: 'room', id }, true), 'turn-room': turnRoom, connect, 'sample-home': sampleHome, plans: openPlans, photo: () => tracer.show(), outside: () => setOutside(!outside), site: t => setSite(t === 'none' ? null : { type: t, siteWall: null }), floor: d => setSite({ floor: S.site.floor + +d }), floors: d => setSite({ floors: S.site.floors + +d, floor: Math.min(S.site.floor, S.site.floors + +d - 1) }),
    tidy: () => { edit(() => { House.arrange(S.rooms, true); }); fit(); fit3D(); refresh(true); }, shade: () => shades(!three.fx),
    'show-2d': () => setShow('2d'), 'show-3d': () => setShow('3d'), 'show-both': () => setShow('both'),
    undo: () => travel(undo, redo), redo: () => travel(redo, undo), night: () => { sun = !sun; three.day = sun ? 1 : .06; layout(); three.draw(); },
    fit: () => { fit(); three.ok && three.fit(); refresh(); }, new: openNew, close: () => select(null, false), none: () => select(null),
    'tab-add': () => toggleSheet('add'), 'tab-walls': () => toggleSheet('props', 'walls'), 'tab-room': () => toggleSheet('props', 'room'),
    add: k => addThing(k), delete: remove, 'remove-room': removeRoom, turn: d => turn(+d), bump: d => bump(+d),
    copy: () => { const o = find(sel); let c; edit(r => { c = Room.place(r, o.k); Object.assign(c, { w: o.w, d: o.d }); for (const q of ['c1', 'c2', 'h', 'up']) if (o[q] != null) c[q] = o[q]; if (!Room.fits(r, c)) Object.assign(c, { w: K[o.k].w, d: K[o.k].d }); r.items.push(c); if (K[o.k].dev && homeOf(r)) Devices.adopt(c, S.rooms, homeOf(r)); }); select({ t: 'item', id: c.id }, false); },
    push: d => { const id = sel.id; if (!edit(r => Room.moveWall(r, wallIndex(id), +d))) tell('Duvar bu yöne kaymıyor. Düz duvarın yarısını en az 20 cm çekin.'); else if (v.auto) fit(); },
    split: () => { const i = wallIndex(sel.id); let id; if (!edit(r => { const n = Room.splitWall(r, i); if (n) id = n.pts[(i + 1) % n.pts.length].id; return n; })) return tell('Bu duvar bölünemeyecek kadar kısa.'); select({ t: 'corner', id }, false); tell('Köşe eklendi. Sürükleyerek odanın şeklini değiştirin.'); },
    tint: a => { const [key, c] = a.split(':'); edit(() => { tintTarget(key)[key] = c; }); }, toggle: () => { const o = find(sel); command(o, { on: !stateOf(o).on }); },
    heat: d => { const o = find(sel); command(o, { clim: { t: stateOf(o).clim.t + +d } }); }, mode: m => command(find(sel), { clim: { mode: m } }), fan: f => command(find(sel), { clim: { fan: f } }), level: n => command(find(sel), { lv: +n }), tone: k => command(find(sel), { tone: k }),
    flip: a => { const [room, id] = a.split(':'), o = find({ t: 'device', room, id }); command(o, { on: !stateOf(o).on }); }, 'pick-device': a => { const [room, id] = a.split(':'); select({ t: 'device', room, id }, true); },
    register: () => { const o = find(sel), r = roomOf(o); edit(() => { Devices.adopt(o, S.rooms, homeOf(r)); }); tell(itemName(o) + ' artık panelde de var.'); }, place: placeDevice,
    'edit-device': () => { const o = find(sel), r = roomOf(o); S.cur = S.rooms.indexOf(r); store(); setHouse(false, { t: o.wall ? 'opening' : 'item', id: o.id }); if (phone()) { sheet = 'props'; layoutSheet(); refresh(true); } },
    hinge: () => edit(() => { const o = find(sel); o.flip = !o.flip; }),
    curtain: () => edit(r => { const o = find(sel); if (o.dev || o.curtain) { delete o.dev; delete o.curtain; } else { o.curtain = true; o.on = true; o.lv = 100; if (homeOf(r)) Devices.adopt(o, S.rooms, homeOf(r)); } }),
    panel: () => edit(r => { r.panel = !homeOf(r); r.synced = false; }),
    'pick-wall': id => select({ t: 'wall', id }, true), 'pick-item': id => select({ t: 'item', id }, true), 'pick-opening': id => select({ t: 'opening', id }, true),
    'draw-back': () => { draw.pts.pop(); drawBar(); refresh(); }, 'draw-end': drawEnd, 'draw-stop': drawStop
  };
  function toggleSheet(name, t) { const same = sheet === name && !sel && (!t || t === tab); if (t) tab = t; sel = null; sheet = same ? null : name; layoutSheet(); props.scrollTop = 0; refresh(true); }
  od.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.step) { const i = b.parentNode.querySelector('input'); return setNum(i.dataset.num, +i.value + +b.dataset.step); }
    if (!b.dataset.act) return;
    const [a, ...arg] = b.dataset.act.split(':'); acts[a](arg.join(':'));
  });
  props.addEventListener('change', e => {
    const t = e.target, d = t.dataset;
    if (d.num) setNum(d.num, t.value === '' ? NaN : +t.value);
    else if ('floor' in d) edit(r => { r.floor = t.value; delete r.floorc; });
    else if (d.set) edit(() => { const o = tintTarget(); if (t.value) o[d.set] = t.value; else delete o[d.set]; });
    else if (d.tint) { const old = tinting || JSON.stringify(S); tinting = null; tintTarget(d.tint)[d.tint] = t.value; commit(old); }
    else if ('link' in d) link(t.value);
    else if ('name' in d) { const n = t.value.trim(); if (!n || S.rooms.some(r => r !== room() && low(r.name) === low(n))) { tell(n ? 'Bu adda bir oda var.' : 'Odanın bir adı olmalı.'); refresh(true); } else edit(r => { r.name = n; }); }
  });
  let tinting = null; // renk kutusu açıkken önizleme; kayıt kapanınca yapılır
  props.addEventListener('input', e => { if (e.target.dataset.tint) { tinting = tinting || JSON.stringify(S); tintTarget(e.target.dataset.tint)[e.target.dataset.tint] = e.target.value; return refresh(); } if ('range' in e.target.dataset) command(find(sel), { lv: +e.target.value }); });
  props.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('[data-num],[data-name]')) { e.preventDefault(); e.target.dispatchEvent(new Event('change', { bubbles: true })); if (coarse.matches) e.target.blur(); else e.target.select(); } });
  $('oda-sec').addEventListener('change', e => { if (e.target.value === 'ev') return setHouse(true); S.cur = +e.target.value; house = false; sel = null; sheet = null; store(); layout(); refresh(true); fit3D(); });
  document.querySelector('.switch').addEventListener('click', e => {
    if (!e.target.dataset.view) return;
    view = e.target.dataset.view; try { sessionStorage.setItem('yuva-gorunum', view); } catch (x) {}
    show = phone() ? '2d' : 'both'; sheet = null; layout(); refresh(true); fit3D();
  });

  // --- Klavye ---
  document.addEventListener('keydown', e => {
    if (dialog.open || plans.open || tracer.open || e.target.matches('input,select,textarea') || e.altKey) return;
    const cmd = e.ctrlKey || e.metaKey, key = e.key.toLowerCase(), locked = show === '3d' && !canEdit3D();
    if (draw) { if (e.key === 'Escape') drawStop(); else if (e.key === 'Backspace' || (cmd && key === 'z')) { e.preventDefault(); acts['draw-back'](); } return; }
    const arrow = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[key], canvas = e.target === plan || e.target === uc;
    if (arrow && canvas && (locked || (!sel && e.target === uc))) { e.preventDefault(); return three.orbit(arrow[0] * 18, arrow[1] * 18); }
    if ((key === '+' || key === '-') && canvas) { e.preventDefault(); const k = key === '+' ? 1.15 : 1 / 1.15; if (e.target === uc) return three.zoom(1 / k); zoomAt({ x: box().w / 2, y: box().h / 2 }, k); return refresh(); }
    if (locked) return;
    if (cmd && (key === 'z' || key === 'y')) { e.preventDefault(); return key === 'y' || e.shiftKey ? acts.redo() : acts.undo(); }
    if (cmd) return;
    if (e.key === 'Escape') return sel ? select(null, false) : !house && setHouse(true);
    if (e.key === 'Enter' && canvas && sel && sel.t === 'room') { e.preventDefault(); return acts['open-room'](sel.id); }
    if (!sel || !(canvas || e.target === document.body)) return;
    if (sel.t === 'device') return;
    if (arrow) { e.preventDefault(); const g = Object.assign(grab(sel, { x: 0, y: 0 }), { reach: 4 }), step = (e.shiftKey ? 25 : 5) * (house ? 2 : 1); dragTo(g, { x: arrow[0] * step, y: arrow[1] * step }); return drop(g); }
    if (key === 'r') return turn(e.shiftKey ? -45 : 45);
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); remove(); }
  });

  // --- Dışarıdan gelen değişiklikler ---
  addEventListener('ev-degisti', () => refresh(true));
  addEventListener('storage', e => { if (e.key === KEY) { S = load(); if (sel && !find(sel)) sel = null; undo.length = redo.length = 0; } if (!e.key || e.key === KEY || /^yuva-home/.test(e.key)) { getHome(); refresh(true); } });
  new ResizeObserver(() => { if (v.auto && !draw) fit(); if (three.ok && !three.held && show !== '2d') three.fit(); refresh(); }).observe($('duzlem'));
  narrow.addEventListener('change', () => { let forced = null; try { forced = sessionStorage.getItem('yuva-gorunum'); } catch (e) {} if (!forced) { view = narrow.matches ? 'mobil' : 'web'; show = phone() ? '2d' : 'both'; sheet = null; layout(); refresh(true); fit3D(); } });

  // --- Başlat ---
  const wallBit = '<path class="walls" d="M-60 0h20v10h-20zM40 0h20v10H40z"/>', card = (act, svg, name, words) => `<button type="button" data-act="add:${act}" data-find="${low(name + ' ' + words)} ${Dil.low(T(name))}">${svg}${name}</button>`;
  const bit = (d, y = -8) => `<svg viewBox="-62 ${y} 124 124" aria-hidden="true">${wallBit}${d}</svg>`;
  const doorArt = { normal: '<path class="arc" d="M-40 10v80A80 80 0 0 0 40 10"/>', double: '<path class="arc" d="M-40 10v40A40 40 0 0 0 0 10A40 40 0 0 0 40 50V10"/>', slide: '<path class="pane" stroke-width="4" d="M-40 3H4M-4 8H40"/>', arch: '<path class="arc" d="M-40 0H40M-40 10H40"/>' };
  const paneArt = { normal: '<path class="pane" stroke-width="3" d="M-40 0h80M-40 5h80M-40 10h80"/>', tall: '<path class="pane" stroke-width="3" d="M-40 0h80M-40 5h80M-40 10h80M0 0v10"/>', band: '<path class="pane" stroke-width="3" d="M-40 5h80"/>' };
  const libs = [['door', 'Kapı', Object.keys(doorArt).map(k => card('door:' + k, bit(doorArt[k]), Room.STYLES.door[k][0], 'kapı'))], ['window', 'Pencere', Object.keys(paneArt).map(k => card('window:' + k, bit(paneArt[k], -56), Room.STYLES.window[k][0], 'pencere cam'))], ...Catalog.GROUPS.map(([g, n]) => [g, n, Object.keys(K).filter(k => K[k].g === g).map(k => card(k, Plan.icon(k), K[k].n, n + ' ' + (Catalog.ALSO[k] || '')))])];
  $('ekle').innerHTML = `<div id="bekleyen"></div><div class="od-find"><input type="search" class="od-in" id="esya-ara" placeholder="Eşya ara" aria-label="Eşya ara" autocomplete="off"><select id="esya-grup" aria-label="Kategori"><option value="">Bütün kategoriler</option>${libs.map(([g, n]) => `<option value="${g}">${n}</option>`).join('')}</select></div>` + libs.map(([g, n, cards]) => `<section data-group="${g}"><h3>${n}</h3><div class="od-kinds">${cards.join('')}</div></section>`).join('') + '<p class="od-note" id="esya-yok" role="status" hidden>Bu adla eşya yok. Daha kısa bir kelime deneyin.</p>';
  function filterKinds() {
    const words = (Dil.on ? Dil.low : low)($('esya-ara').value).trim().split(/\s+/), group = $('esya-grup').value; let any = false;
    $('ekle').querySelectorAll('section').forEach(s => { let shown = false; s.querySelectorAll('button').forEach(b => { b.hidden = !words.every(w => b.dataset.find.includes(w)); shown = shown || !b.hidden; }); s.hidden = !shown || !!(group && s.dataset.group !== group); any = any || !s.hidden; });
    $('esya-yok').hidden = any;
  }
  $('esya-ara').addEventListener('input', filterKinds); $('esya-grup').addEventListener('change', filterKinds);
  getHome(); show = phone() ? '2d' : 'both'; layout(); syncPanel(); store(); refresh(true); fit3D();
  if (/[?&]yeni\b/.test(location.search)) openNew();
}

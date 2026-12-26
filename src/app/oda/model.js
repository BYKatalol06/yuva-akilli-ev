// Oda modeli: köşeler, duvarlar, kapı-pencere ve eşyalar. Ekrandan bağımsızdır; 2D plan da 3D görünüm de bunu kullanır.
// Ölçüler santimetre. Plan yukarıdan görünür: x sağa, y aşağı. Köşeler saat yönünde sıralanır.
const Room = (() => {
  const MIN_WALL = 20;
  let seq = 0;
  const uid = p => p + Date.now().toString(36) + (seq++).toString(36);
  const clone = o => JSON.parse(JSON.stringify(o));
  const mod = (i, n) => ((i % n) + n) % n;

  // --- Geometri ---
  const signed = pts => pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p.x * q.y - q.x * p.y; }, 0) / 2;
  const area = pts => Math.abs(signed(pts));
  // i. duvar: başlangıç, bitiş, boy, yön (ux,uy) ve odanın içine bakan yön (nx,ny)
  function wall(pts, i) {
    const a = pts[mod(i, pts.length)], b = pts[mod(i + 1, pts.length)], len = Math.hypot(b.x - a.x, b.y - a.y) || 1e-6;
    const ux = (b.x - a.x) / len, uy = (b.y - a.y) / len;
    return { a, b, len, ux, uy, nx: -uy, ny: ux };
  }
  const walls = pts => pts.map((p, i) => wall(pts, i));
  const cross = (ax, ay, bx, by) => ax * by - ay * bx;
  function meet(p, u, q, v) { // p+t*u ile q+s*v doğrularının kesişimi
    const d = cross(u.ux, u.uy, v.ux, v.uy);
    if (Math.abs(d) < 0.02) return null;
    const t = cross(q.x - p.x, q.y - p.y, v.ux, v.uy) / d;
    return { x: p.x + t * u.ux, y: p.y + t * u.uy };
  }
  function crosses(a, b, c, d) {
    const s = (p, q, r) => Math.sign(Math.round(cross(q.x - p.x, q.y - p.y, r.x - p.x, r.y - p.y)));
    const on = (p, q, r) => s(p, q, r) === 0 && Math.min(p.x, q.x) - .5 <= r.x && r.x <= Math.max(p.x, q.x) + .5 && Math.min(p.y, q.y) - .5 <= r.y && r.y <= Math.max(p.y, q.y) + .5;
    return (s(a, b, c) * s(a, b, d) < 0 && s(c, d, a) * s(c, d, b) < 0) || on(a, b, c) || on(a, b, d) || on(c, d, a) || on(c, d, b);
  }
  function valid(pts) {
    const n = pts.length;
    if (n < 3 || signed(pts) < 5000) return false;
    for (let i = 0; i < n; i++) {
      const w = wall(pts, i), v = wall(pts, i + 1);
      if (!(w.len >= MIN_WALL - .01)) return false;
      if (w.ux * v.ux + w.uy * v.uy < -.999) return false; // duvar kendi üstüne katlanmış
      for (let j = i + 2; j < n; j++) if (!(i === 0 && j === n - 1) && crosses(w.a, w.b, pts[j], pts[(j + 1) % n])) return false;
    }
    return true;
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a.y > y) !== (b.y > y) && x < (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x) c = !c;
    }
    return c;
  }
  function bounds(pts) {
    const xs = pts.map(p => p.x), ys = pts.map(p => p.y), x0 = Math.min(...xs), y0 = Math.min(...ys), x1 = Math.max(...xs), y1 = Math.max(...ys);
    return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
  }
  // Köşelerin dışa doğru kaydırılmış hâli: duvar kalınlığı
  function outline(pts, t) {
    return pts.map((p, i) => {
      const w = wall(pts, i - 1), v = wall(pts, i);
      const a = { x: p.x - w.nx * t, y: p.y - w.ny * t }, b = { x: p.x - v.nx * t, y: p.y - v.ny * t };
      const m = meet(a, w, b, v);
      return m && Math.hypot(m.x - p.x, m.y - p.y) < t * 4 ? m : { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    });
  }
  function nearestWall(pts, x, y) {
    let best = null;
    walls(pts).forEach((w, i) => {
      const at = Math.max(0, Math.min(w.len, (x - w.a.x) * w.ux + (y - w.a.y) * w.uy));
      const dist = Math.hypot(w.a.x + w.ux * at - x, w.a.y + w.uy * at - y);
      if (!best || dist < best.dist) best = { i, at, dist, w };
    });
    return best;
  }

  // --- Duvar ve köşe düzenleme. Oda bozulacaksa null döner, eskisi kalır. ---
  function settle(room) {
    room.pts.forEach(p => { p.x = Math.round(p.x * 10) / 10; p.y = Math.round(p.y * 10) / 10; });
    if (!valid(room.pts)) return null;
    // Kapı ve pencereler duvara sığsın
    room.openings = room.openings.filter(o => {
      const i = room.pts.findIndex(p => p.id === o.wall);
      if (i < 0) return false;
      const len = wall(room.pts, i).len;
      if (len < 50) return false;
      o.len = Math.min(o.len, len - 10);
      o.at = Math.max(o.len / 2 + 5, Math.min(len - o.len / 2 - 5, o.at));
      return true;
    });
    room.items.forEach(it => pullIn(room, it));
    return room;
  }
  // Eşya dışarıda kaldıysa odaya geri çek
  function pullIn(room, it) {
    if (fits(room, it)) return;
    const near = nearestWall(room.pts, it.x, it.y);
    if (KINDS[it.k].wall) { hang(room, it, near); if (fits(room, it)) return; }
    const b = bounds(room.pts);
    let best = null;
    for (let gx = b.x0 + 10; gx < b.x1; gx += 15) for (let gy = b.y0 + 10; gy < b.y1; gy += 15) {
      const d = (gx - it.x) ** 2 + (gy - it.y) ** 2;
      if ((!best || d < best.d) && inside(room.pts, gx, gy)) { const c = { ...it, x: gx, y: gy }; const ok = fits(room, c); if (ok) best = { d, x: gx, y: gy }; }
    }
    if (best) { it.x = best.x; it.y = best.y; } else if (!inside(room.pts, it.x, it.y)) { const w = near.w; it.x = w.a.x + w.ux * near.at + w.nx * 20; it.y = w.a.y + w.uy * near.at + w.ny * 20; }
  }
  const corners = it => {
    const r = it.r * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
    return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const x = i * it.w / 2, z = j * it.d / 2; return { x: it.x + x * c - z * s, y: it.y + x * s + z * c }; });
  };
  const fits = (room, it) => inside(room.pts, it.x, it.y) && corners(it).every(p => inside(room.pts, p.x + (it.x - p.x) * .04, p.y + (it.y - p.y) * .04));
  // Eşyanın sırtını duvara yasla
  function hang(room, it, near) {
    const w = near.w, at = it.w >= w.len ? w.len / 2 : Math.max(it.w / 2, Math.min(w.len - it.w / 2, near.at));
    it.r = mod(Math.round(Math.atan2(-w.nx, w.ny) * 180 / Math.PI), 360);
    it.x = w.a.x + w.ux * at + w.nx * it.d / 2; it.y = w.a.y + w.uy * at + w.ny * it.d / 2;
  }

  // Duvar boyu: bitiş köşesi uzar; sonraki duvar yönünü korur, ucu bir sonrakinin doğrultusunda kayar
  function setWallLength(room, i, len) {
    const r = clone(room), n = r.pts.length, w = wall(r.pts, i), next = wall(r.pts, i + 1), far = wall(r.pts, i + 2);
    if (!(len >= MIN_WALL && len <= 3000)) return null;
    const j = mod(i + 1, n), k = mod(i + 2, n);
    const end = { x: w.a.x + w.ux * len, y: w.a.y + w.uy * len };
    const slide = meet(end, next, far.a, far);
    r.pts[j].x = end.x; r.pts[j].y = end.y;
    if (slide && k !== mod(i, n)) { r.pts[k].x = slide.x; r.pts[k].y = slide.y; }
    const ok = [i + 1, i + 2].every((q, m) => { const o = m ? far : next, v = wall(r.pts, q); return v.ux * o.ux + v.uy * o.uy > 0; });
    return ok ? settle(r) : null;
  }
  // Duvarı kendine dik yönde taşı (artı: dışarı). Bölünmüş düz duvarın yarısı çekilirse araya girinti duvarı eklenir.
  function moveWall(room, i, dist) {
    const r = clone(room), n = r.pts.length;
    i = mod(i, n);
    const w = wall(r.pts, i), before = wall(r.pts, i - 1), after = wall(r.pts, i + 1);
    const id = w.a.id, end = w.b.id;
    const shift = p => ({ x: p.x - w.nx * dist, y: p.y - w.ny * dist });
    const a = shift(w.a), b = shift(w.b), flat = v => Math.abs(cross(w.ux, w.uy, v.ux, v.uy)) < .02;
    const A = flat(before) ? a : meet(a, w, before.a, before), B = flat(after) ? b : meet(b, w, after.a, after);
    if (Math.abs(dist) >= MIN_WALL && (flat(before) || flat(after))) {
      const at = r.pts.findIndex(p => p.id === id);
      if (flat(before)) { r.pts.splice(at, 0, { ...w.a, id: uid('p') }); }
      if (flat(after)) { const e = r.pts.findIndex(p => p.id === end), fresh = uid('p'); r.pts.splice(e, 0, { ...w.a, id: fresh, x: b.x, y: b.y }); r.pts.find(p => p.id === id).x = A.x; r.pts.find(p => p.id === id).y = A.y; return settle(r); }
      Object.assign(r.pts.find(p => p.id === id), A); Object.assign(r.pts.find(p => p.id === end), B);
      return settle(r);
    }
    if (flat(before) || flat(after)) return null;
    Object.assign(r.pts.find(p => p.id === id), A); Object.assign(r.pts.find(p => p.id === end), B);
    const v = wall(r.pts, i);
    return v.ux * w.ux + v.uy * w.uy > 0 ? settle(r) : null;
  }
  function moveCorner(room, id, x, y) { const r = clone(room); Object.assign(r.pts.find(p => p.id === id), { x, y }); return settle(r); }
  function splitWall(room, i, at) {
    const r = clone(room), w = wall(r.pts, i);
    if (at == null) at = Math.round(w.len / 2);
    if (at < MIN_WALL || w.len - at < MIN_WALL) return null;
    const id = uid('p');
    r.pts.splice(mod(i, r.pts.length) + 1, 0, { ...w.a, id, x: w.a.x + w.ux * at, y: w.a.y + w.uy * at });
    r.openings.forEach(o => { if (o.wall === w.a.id && o.at > at) { o.wall = id; o.at -= at; } });
    return settle(r);
  }
  function removeCorner(room, id) {
    if (room.pts.length < 4) return null;
    const r = clone(room), i = r.pts.findIndex(p => p.id === id), prev = wall(r.pts, i - 1);
    r.openings.forEach(o => { if (o.wall === id) { o.wall = prev.a.id; o.at += prev.len; } });
    r.pts.splice(i, 1);
    return settle(r);
  }

  // --- Hazır şekiller: en ve boy verilir ---
  const SHAPES = {
    rect: ['Dikdörtgen', (w, h) => [[0, 0], [w, 0], [w, h], [0, h]]],
    l: ['L biçimi', (w, h) => [[0, 0], [w, 0], [w, h * .6], [w * .6, h * .6], [w * .6, h], [0, h]]],
    t: ['T biçimi', (w, h) => [[0, 0], [w, 0], [w, h * .45], [w * .7, h * .45], [w * .7, h], [w * .3, h], [w * .3, h * .45], [0, h * .45]]],
    u: ['U biçimi', (w, h) => [[0, 0], [w * .32, 0], [w * .32, h * .5], [w * .68, h * .5], [w * .68, 0], [w, 0], [w, h], [0, h]]],
    cut: ['Kesik köşe', (w, h) => [[0, 0], [w * .7, 0], [w, h * .3], [w, h], [0, h]]],
    bay: ['Cumbalı', (w, h) => [[0, h * .2], [w * .25, h * .2], [w * .35, 0], [w * .65, 0], [w * .75, h * .2], [w, h * .2], [w, h], [0, h]]]
  };
  function fromPoints(list, name) {
    let pts = list.map(([x, y]) => ({ id: uid('p'), x: Math.round(x), y: Math.round(y) }));
    if (signed(pts) < 0) pts.reverse();
    return settle({ id: uid('ot'), name, pts, height: 260, floor: 'wood', paint: '#eeebe4', panel: true, openings: [], items: [] });
  }
  const fromShape = (shape, w, h, name) => fromPoints(SHAPES[shape][1](w, h), name);

  // --- Eşyalar: türleri esyalar.js içinde ---
  const KINDS = (typeof Catalog !== 'undefined' ? Catalog : require('./esyalar.js')).KINDS;
  const height = it => it.h || KINDS[it.k].h;
  const over = (it, x, y) => { const r = it.r * Math.PI / 180, dx = x - it.x, dy = y - it.y; return Math.abs(dx * Math.cos(r) + dy * Math.sin(r)) <= it.w / 2 && Math.abs(-dx * Math.sin(r) + dy * Math.cos(r)) <= it.d / 2; };
  // Eşyanın yerden yüksekliği. Masa lambası gibi eşyalar altındaki masanın üstüne çıkar.
  function lift(room, it) {
    const k = KINDS[it.k], H = room.height, h = Math.min(height(it), H);
    if (k.top) return H - h;
    if (k.y != null) return Math.max(0, Math.min(it.up == null ? k.y : it.up, H - h));
    if (k.sit) return room.items.reduce((m, o) => o !== it && KINDS[o.k].surf && over(o, it.x, it.y) ? Math.max(m, height(o)) : m, 0);
    return k.flat ? .2 : 0;
  }
  // Masa taşınınca ya da dönünce üstündekiler de gider. from: eski hâli, to: yeni hâli
  function carry(before, after, id) {
    const a = before.items.find(i => i.id === id), b = after.items.find(i => i.id === id);
    if (!KINDS[a.k].surf) return;
    const t = (b.r - a.r) * Math.PI / 180, c = Math.cos(t), s = Math.sin(t);
    before.items.forEach(o => {
      if (o.id === id || !KINDS[o.k].sit || !over(a, o.x, o.y)) return;
      const n = after.items.find(i => i.id === o.id), dx = o.x - a.x, dy = o.y - a.y;
      if (n) Object.assign(n, { x: b.x + dx * c - dy * s, y: b.y + dx * s + dy * c, r: mod(o.r + b.r - a.r, 360) });
    });
  }
  const color = (it, i) => it['c' + (i + 1)] || KINDS[it.k].c[i];

  // --- Kapı ve pencere biçimleri: [ad, eklenince genişliği] ---
  const STYLES = {
    door: { normal: ['Tek kanatlı', 90], double: ['Çift kanatlı', 150], slide: ['Sürgülü cam', 180], arch: ['Kapısız geçiş', 110] },
    window: { normal: ['Normal', 140], tall: ['Boydan', 180], band: ['Yüksek bant', 120] }
  };
  // Duvardaki boşluğun alt ve üst kenarı
  function hole(o, H) {
    const top = Math.min(H - 15, o.st === 'arch' ? 222 : 212);
    return o.k === 'door' ? [0, top] : o.st === 'tall' ? [6, top] : o.st === 'band' ? [Math.min(152, H - 75), top] : [Math.min(90, H * .4), top];
  }

  // --- Zemin ve duvar malzemeleri: [ad, renk, 3D malzeme numarası] ---
  const FLOORS = {
    wood: ['Açık ahşap', '#b88a5e', 1], dark: ['Koyu ahşap', '#76523a', 1], grey: ['Gri ahşap', '#9a9287', 1], herring: ['Balıksırtı parke', '#b58252', 9], tile: ['Fayans', '#d7d8d6', 2], check: ['Damalı karo', '#e6e4de', 10],
    marble: ['Mermer', '#e9e7e2', 11], terra: ['Kiremit karo', '#b9694a', 2], carpet: ['Halı kaplama', '#a9adb8', 3], concrete: ['Beton', '#a6a7a6', 7], deck: ['Balkon ahşabı', '#8f6a48', 12], grass: ['Çim', '#6f9a58', 13]
  };
  const SKINS = { paint: ['Düz boya', 21], brick: ['Tuğla', 14], panel: ['Ahşap lambri', 15], tiles: ['Fayans', 16], stripe: ['Çizgili kâğıt', 17], stone: ['Taş', 18], dots: ['Puantiyeli kâğıt', 19] };
  // Duvarın kendi rengi yoksa odanınki geçerlidir
  const skinOf = (room, p) => ({ paint: p.paint || room.paint, skin: p.skin || room.skin || 'paint' });

  const makeItem = (k, x, y) => ({ id: uid('i'), k, x, y, r: 0, w: KINDS[k].w, d: KINDS[k].d, ...(KINDS[k].dev ? { on: !['plug'].includes(KINDS[k].dev) || k === 'modem', lv: 80 } : {}) });

  // Yeni eşyaya boş yer bul: önce ortaya yakın, başka eşyayla çakışmayan nokta
  function place(room, k) {
    const it = makeItem(k, 0, 0), b = bounds(room.pts), kind = KINDS[k], soft = o => KINDS[o.k].flat || KINDS[o.k].top || KINDS[o.k].y != null || KINDS[o.k].sit;
    const clash = c => !soft(c) && room.items.some(o => !soft(o) && Math.hypot(o.x - c.x, o.y - c.y) < (Math.min(o.w, o.d) + Math.min(c.w, c.d)) / 2 + Math.abs(Math.max(o.w, o.d) - Math.min(o.w, o.d)) / 3);
    let best = null;
    const consider = (c, cost) => { if (fits(room, c)) { cost += clash(c) ? 1e6 : 0; if (!best || cost < best.cost) best = { c, cost }; } };
    // Masa üstü eşyası önce boş bir masa, tezgah ya da komodin arar
    if (kind.sit) room.items.filter(o => KINDS[o.k].surf).forEach((o, i) => { for (const t of [0, .3, -.3]) { const a = o.r * Math.PI / 180, c = { ...it, x: o.x + Math.cos(a) * o.w * t, y: o.y + Math.sin(a) * o.w * t, r: o.r }; if (!room.items.some(q => KINDS[q.k].sit && Math.hypot(q.x - c.x, q.y - c.y) < (q.w + c.w) / 2)) consider(c, i - 1e5 + Math.abs(t)); } });
    if (kind.wall) walls(room.pts).forEach((w, i) => { for (let at = it.w / 2 + 5; at <= w.len - it.w / 2; at += 20) { const c = { ...it }; hang(room, c, { i, at, w }); consider(c, Math.abs(at - w.len / 2)); } });
    else for (let x = b.x0 + 15; x < b.x1; x += 15) for (let y = b.y0 + 15; y < b.y1; y += 15) consider({ ...it, x, y }, Math.hypot(x - b.cx, y - b.cy));
    if (best) return best.c;
    pullIn(room, Object.assign(it, { x: b.cx, y: b.cy }));
    return it;
  }
  function addOpening(room, k, i, st = 'normal') {
    const r = clone(room), len = STYLES[k][st][1], free = [];
    walls(r.pts).forEach((w, j) => {
      if (i != null && j !== i) return;
      const used = r.openings.filter(o => o.wall === w.a.id);
      for (let at = len / 2 + 5; at <= w.len - len / 2 - 5; at += 5) if (used.every(o => Math.abs(o.at - at) >= (o.len + len) / 2 + 5)) free.push({ j, at, cost: Math.abs(at - w.len / 2) - w.len / 4 });
    });
    if (!free.length) return null;
    const f = free.sort((a, b) => a.cost - b.cost)[0], o = { id: uid('a'), k, st, wall: r.pts[f.j].id, at: f.at, len };
    r.openings.push(o);
    return { room: r, id: o.id };
  }

  // İlk açılışta gelen örnek: panelin Salon odası, cihazları paneldekilerle aynı
  function sample() {
    const r = fromPoints([[0, 0], [560, 0], [560, 310], [370, 310], [370, 470], [0, 470]], 'Salon');
    r.id = 'salon';
    const w = i => r.pts[i].id;
    r.openings = [
      { id: 'a1', k: 'window', wall: w(0), at: 170, len: 200, dev: 's5' },
      { id: 'a2', k: 'window', wall: w(1), at: 155, len: 140 },
      { id: 'a3', k: 'door', wall: w(4), at: 140, len: 90 }
    ];
    const add = (k, x, y, rot, more) => r.items.push({ ...makeItem(k, x, y), r: rot, ...more });
    add('rug', 185, 235, 0, {}); add('sofa', 45, 235, 270, {}); add('coffee', 165, 235, 90, {});
    add('tvunit', 349, 390, 90, { w: 130 }); add('tv', 366, 390, 90, { dev: 's4', w: 110 });
    add('floorlamp', 40, 330 + 40, 0, { dev: 's2' }); add('ceiling', 185, 235, 0, { dev: 's1' });
    add('ac', 470, 11, 0, { dev: 's3' }); add('table', 455, 165, 0, { w: 130, d: 80 });
    add('chair', 425, 102, 0, {}); add('chair', 485, 102, 0, {}); add('chair', 425, 228, 180, {}); add('chair', 485, 228, 180, {});
    add('plant', 40, 420, 0, {}); add('painting', 2, 235, 270, { w: 110, h: 70 }); add('side', 40, 90, 0, { w: 50, d: 50 }); add('tablelamp', 40, 90, 0, {}); add('vase', 455, 165, 0, {}); r.pts[5].paint = '#a3b195'; r.pts[3].skin = 'panel'; r.pts[3].paint = '#a97c55'; add('speaker', 340, 295, 90, { dev: 's6' });
    return r;
  }

  return { MIN_WALL, SHAPES, KINDS, STYLES, FLOORS, SKINS, uid, clone, mod, area, wall, walls, valid, inside, bounds, outline, nearestWall, corners, fits, hang, settle, setWallLength, moveWall, moveCorner, splitWall, removeCorner, fromPoints, fromShape, makeItem, place, addOpening, height, lift, over, carry, color, hole, skinOf, meet, sample };
})();
if (typeof module !== 'undefined') module.exports = Room;

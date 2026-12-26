// Kat planı fotoğrafından ev kurma penceresi: 1 fotoğraf, 2 ölçü, 3 odalar. Hesap foto-olcu.js'te.
// Fotoğraf tarayıcıdan çıkmaz: tuvalde küçültülür, yarım kalan çizimle birlikte yalnızca bu cihazda saklanır.
const Tracer = { mount({ gestures, finish }) {
  const KEY = 'yuva-foto', MAX = 1600, $ = id => document.getElementById(id), box = $('foto'), stage = $('ft-alan'), photo = $('ft-foto'), ink = $('ft-cizim'), lens = $('ft-mercek'), side = $('ft-yan'), file = $('ft-dosya');
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), low = s => s.trim().toLocaleLowerCase('tr'), clone = o => JSON.parse(JSON.stringify(o));
  const NAMES = ['Salon', 'Mutfak', 'Koridor', 'Yatak Odası', 'Çocuk Odası', 'Banyo', 'Tuvalet', 'Balkon', 'Çalışma Odası', 'Kiler'];
  const blank = () => ({ img: null, step: 1, lines: [], rooms: [], marks: [] });
  let D = blank(), pic = null, mode = 'rect', sel = null, fix = null, poly = null, start = null, act = null, hover = null, busy = '', note = '', kept = true, past = [], next = [];
  const V = { z: 1, x: 0, y: 0, auto: true };
  const scale = () => Trace.scale(D.lines), room = () => sel && sel.t === 'room' && D.rooms.find(r => r.id === sel.id), mark = () => sel && sel.t === 'mark' && D.marks.find(m => m.id === sel.id);
  let ids = 0; const uid = () => 'f' + Date.now().toString(36) + (ids++).toString(36);

  // --- Saklama: sayfa yanlışlıkla kapanırsa çizim durur ---
  function save() { try { D.img ? localStorage.setItem(KEY, JSON.stringify(D)) : localStorage.removeItem(KEY); kept = true; } catch (e) { try { localStorage.removeItem(KEY); } catch (x) {} kept = false; } }
  async function restore() {
    let s = null; try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) {} const pt = p => p && isFinite(p.x) && isFinite(p.y);
    if (!s || !/^data:image\/jpeg;base64,/.test(s.img) || ![s.lines, s.rooms, s.marks].every(Array.isArray)) return;
    try { const i = await loadImage(s.img); adopt(i, i.naturalWidth, i.naturalHeight); } catch (e) { return; }
    D = { img: s.img, step: [1, 2, 3].includes(s.step) ? s.step : 1, lines: s.lines.filter(l => l && pt(l.a) && pt(l.b)).slice(0, 2), rooms: s.rooms.filter(r => r && r.id && r.name && Array.isArray(r.pts) && r.pts.length > 2 && r.pts.every(pt)), marks: s.marks.filter(m => m && m.id && pt(m) && ['door', 'window'].includes(m.k)) };
    if (D.step === 3 && !scale()) D.step = 2;
  }
  // Değişiklikler geri alınabilir: odalar, kapı ve pencereler
  const snapshot = () => JSON.stringify([D.rooms, D.marks]), load = s => { [D.rooms, D.marks] = JSON.parse(s); if (sel && !room() && !mark()) sel = null; };
  function change(fn) { const was = snapshot(); fn(); if (snapshot() !== was) { past.push(was); if (past.length > 80) past.shift(); next = []; } save(); render(); }
  function travel(a, b) { if (poly) { poly.pop(); if (!poly.length) poly = null; return render(); } if (!a.length) return; b.push(snapshot()); load(a.pop()); save(); render(); }

  // --- Fotoğraf ---
  const loadImage = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  function adopt(source, w, h) { const k = Math.min(1, MAX / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high'; g.drawImage(source, 0, 0, c.width, c.height); pic = c; V.auto = true; }
  const encode = () => { D.img = pic.toDataURL('image/jpeg', .8); };
  function fresh(source, w, h) { D = blank(); adopt(source, w, h); encode(); past = []; next = []; sel = poly = start = fix = null; note = ''; save(); render(); }
  async function take(f) {
    if (!f) return; busy = 'Fotoğraf açılıyor'; note = ''; render();
    try {
      let i; try { i = await createImageBitmap(f, { imageOrientation: 'from-image' }); } catch (e) { i = await loadImage(await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(f); })); }
      const w = i.naturalWidth || i.width, h = i.naturalHeight || i.height; busy = ''; if (Math.max(w, h) < 200) { note = 'Bu görsel çok küçük, duvarlar seçilmez. Daha büyük bir fotoğraf seçin.'; return render(); } fresh(i, w, h);
    } catch (e) { busy = ''; note = 'Bu dosya açılamadı. JPG ya da PNG seçin. Planınız PDF ise ekran görüntüsünü alıp onu seçin.'; render(); }
  }
  // Fotoğraf dönünce ya da düzelince üstündeki çizim de aynı yere taşınır
  function follow(fn) { const f = p => { const q = fn(p.x, p.y); p.x = q.x; p.y = q.y; }; D.lines.forEach(l => { f(l.a); f(l.b); }); D.rooms.forEach(r => r.pts.forEach(f)); D.marks.forEach(f); past = []; next = []; sel = null; }
  function rotate() { const c = document.createElement('canvas'), h = pic.height; c.width = h; c.height = pic.width; const g = c.getContext('2d'); g.translate(h, 0); g.rotate(Math.PI / 2); g.drawImage(pic, 0, 0); pic = c; V.auto = true; follow((x, y) => ({ x: h - y, y: x })); encode(); save(); render(); }
  function straighten() {
    const w = Trace.warp(fix); if (!w) { note = 'Noktalar birbirine girmiş. Her noktayı evin kendi köşesine koyun.'; return render(); }
    const M = .14, k = Math.min(1.4, MAX / Math.max(w.w, w.h) / (1 + 2 * M)), W = Math.round(w.w * k * (1 + 2 * M)), H = Math.round(w.h * k * (1 + 2 * M)), src = pic.getContext('2d').getImageData(0, 0, pic.width, pic.height), sw = src.width, sh = src.height, s = src.data, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), out = g.createImageData(W, H), o = out.data;
    for (let y = 0, n = 0; y < H; y++) for (let x = 0; x < W; x++, n += 4) {
      const p = w.from((x + .5) / W * (1 + 2 * M) - M, (y + .5) / H * (1 + 2 * M) - M), u = p.x - .5, v = p.y - .5, x0 = Math.floor(u), y0 = Math.floor(v); o[n + 3] = 255;
      if (!(p.w > 0) || x0 < 0 || y0 < 0 || x0 >= sw - 1 || y0 >= sh - 1) { o[n] = o[n + 1] = o[n + 2] = 255; continue; }
      const a = u - x0, b = v - y0, i = (y0 * sw + x0) * 4, j = i + sw * 4; for (let q = 0; q < 3; q++) o[n + q] = (s[i + q] * (1 - a) + s[i + 4 + q] * a) * (1 - b) + (s[j + q] * (1 - a) + s[j + 4 + q] * a) * b;
    }
    g.putImageData(out, 0, 0); pic = c; fix = null; V.auto = true; note = ''; follow((x, y) => { const p = w.to(x, y); return { x: (p.x + M) / (1 + 2 * M) * W, y: (p.y + M) / (1 + 2 * M) * H }; }); encode(); save(); render();
  }
  // Örnek: hazır 1+1 evin kâğıda çizilmiş hâli
  function sample() {
    const rooms = House.arrange(Plans.build('1+1')), w = House.world(rooms), b = Room.bounds(w.flatMap(r => r.pts)), k = 1.25, m = 110, c = document.createElement('canvas'); c.width = Math.round(b.w * k + m * 2); c.height = Math.round(b.h * k + m * 2);
    const g = c.getContext('2d'), X = x => (x - b.x0) * k + m, Y = y => (y - b.y0) * k + m, path = p => { g.beginPath(); p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](X(q.x), Y(q.y))); g.closePath(); };
    g.fillStyle = '#fbfaf5'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#23262c'; w.forEach(r => { path(Room.outline(r.pts, 12)); g.fill(); }); g.fillStyle = '#fbfaf5'; w.forEach(r => { path(r.pts); g.fill(); });
    w.forEach(r => r.openings.forEach(o => { const q = Room.wall(r.pts, r.pts.findIndex(p => p.id === o.wall)), at = (s, d) => ({ x: q.a.x + q.ux * s + q.nx * d, y: q.a.y + q.uy * s + q.ny * d }), a = o.at - o.len / 2, e = o.at + o.len / 2; g.fillStyle = '#fbfaf5'; path([at(a, 1), at(e, 1), at(e, -25), at(a, -25)]); const inner = w.some(n => n !== r && n.pts.length && Room.inside(n.pts, at(o.at, -40).x, at(o.at, -40).y)); if (!inner) path([at(a, 1), at(e, 1), at(e, -13), at(a, -13)]); g.fill(); g.strokeStyle = '#23262c'; g.lineWidth = 2; g.beginPath(); if (o.k === 'window') for (const d of [0, -6, -12]) { g.moveTo(X(at(a, d).x), Y(at(a, d).y)); g.lineTo(X(at(e, d).x), Y(at(e, d).y)); } else { const f = Math.atan2(q.uy, q.ux), n = Math.atan2(q.ny, q.nx); g.moveTo(X(at(a, o.len).x), Y(at(a, o.len).y)); g.lineTo(X(at(a, 0).x), Y(at(a, 0).y)); g.moveTo(X(at(e, 0).x), Y(at(e, 0).y)); g.arc(X(at(a, 0).x), Y(at(a, 0).y), o.len * k, f, n); } g.stroke(); }));
    g.fillStyle = '#23262c'; g.textAlign = 'center'; w.forEach(r => { const q = Room.bounds(r.pts); g.font = '600 21px sans-serif'; g.fillText(T(r.name), X(q.cx), Y(q.cy)); g.font = '18px sans-serif'; g.fillText(Math.round(q.w) + ' x ' + Math.round(q.h), X(q.cx), Y(q.cy) + 24); });
    fresh(c, c.width, c.height);
  }

  // --- Ekran ile fotoğraf arası ---
  const toPic = p => ({ x: (p.x - V.x) / V.z, y: (p.y - V.y) / V.z }), sx = x => x * V.z + V.x, sy = y => y * V.z + V.y;
  function fit() { V.auto = true; const w = stage.clientWidth, h = stage.clientHeight; if (!pic || !w) return; const lay = top => { V.z = Math.min((w - 24) / pic.width, (h - 24 - top) / pic.height); V.x = (w - pic.width * V.z) / 2; V.y = top + (h - top - pic.height * V.z) / 2; }; lay(0); if (V.x < 160) lay(52); } // dar ekranda üstteki düğmeler planın köşesini kapatmasın
  function zoom(p, k) { const z = Math.max(.08, Math.min(8, V.z * k)), f = z / V.z; V.x = p.x - (p.x - V.x) * f; V.y = p.y - (p.y - V.y) * f; V.z = z; V.auto = false; }
  // Öbür odaların köşe hizalarına yapış. skip: sürüklenen oda. En çok 10 cm: duvarın öbür yüzüne yapışmasın
  function align(q, skip, extra = []) { const p = { ...q }, s = scale(), near = Math.min(9 / V.z, s ? 10 / s.x : 1e9), all = D.rooms.filter(r => r.id !== skip).flatMap(r => r.pts).concat(extra); for (const a of ['x', 'y']) { let best = near; all.forEach(o => { const d = Math.abs(o[a] - q[a]); if (d < best) { best = d; p[a] = o[a]; } }); } return p; }
  const level = (a, b) => { const p = { ...b }, dx = Math.abs(b.x - a.x), dy = Math.abs(b.y - a.y); if (dx < dy * .1) p.x = a.x; else if (dy < dx * .1) p.y = a.y; return p; };
  const polyPoint = q => align(level(poly[poly.length - 1] || q, q), null, poly.length > 1 ? [poly[0]] : []);
  const rectOf = (a, b) => { const x0 = Math.min(a.x, b.x), x1 = Math.max(a.x, b.x), y0 = Math.min(a.y, b.y), y1 = Math.max(a.y, b.y); return [{ x: x0, y: y0 }, { x: x1, y: y0 }, { x: x1, y: y1 }, { x: x0, y: y1 }]; };
  const roomAt = q => D.rooms.slice().reverse().find(r => Room.inside(r.pts, q.x, q.y));
  const onWall = q => { const n = D.rooms.length ? Trace.nearest(D.rooms.map(r => r.pts), q.x, q.y) : null; return n && n.dist * V.z < 34 ? { x: n.w.a.x + n.w.ux * n.at, y: n.w.a.y + n.w.uy * n.at, ux: n.w.ux, uy: n.w.uy } : null; };
  const markAt = q => D.marks.find(m => Math.hypot(m.x - q.x, m.y - q.y) * V.z < 20);
  // Tutulacak noktalar: move(yeni yer) çizimi değiştirir
  function handles() {
    if (fix) return fix.map(p => ({ p, move: q => Object.assign(p, q) }));
    if (D.step === 2) return D.lines.flatMap(l => [['a', 'b'], ['b', 'a']].map(([m, o]) => ({ p: l[m], line: [m, o], move: q => Object.assign(l[m], level(l[o], q)) })));
    const r = D.step === 3 && !poly && sel && sel.edit && (mode === 'rect' || mode === 'poly') && room(); if (!r) return []; // yalnızca dokunulan odada: yan yana oda çizerken eski köşe tutulmasın
    const n = r.pts.length, square = n === 4 && r.pts.every((p, i) => { const q = r.pts[(i + 1) % n]; return Math.abs(p.x - q.x) < .01 || Math.abs(p.y - q.y) < .01; });
    return r.pts.map((p, i) => ({ p, move: q => { const t = align(q, r.id); if (square) [r.pts[(i + 1) % n], r.pts[(i + 3) % n]].forEach(o => { if (Math.abs(o.x - p.x) < .01) o.x = t.x; else o.y = t.y; }); Object.assign(p, t); } })).concat(r.pts.map((a, i) => { const b = r.pts[(i + 1) % n], w = Room.wall(r.pts, i); return { p: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, edge: true, move: q => { const t = align(q, r.id), d = (t.x - a.x) * w.nx + (t.y - a.y) * w.ny; for (const o of [a, b]) { o.x += w.nx * d; o.y += w.ny * d; } } }; }));
  }

  // --- Çizim ---
  let queued = false; const refresh = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; paint(); }); };
  const fmt = n => n.toLocaleString('tr-TR', { maximumFractionDigits: 1 }), size = pts => Math.abs(pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p.x * q.y - q.x * p.y; }, 0)) / 2;
  const span = (a, b, s = scale()) => s ? Math.round(Math.hypot((b.x - a.x) * s.x, (b.y - a.y) * s.y)) : 0;
  function paint() {
    if (!box.open) return; const w = stage.clientWidth, h = stage.clientHeight, dpr = Math.min(2, devicePixelRatio || 1), g = photo.getContext('2d'); if (V.auto) fit();
    if (photo.width !== Math.round(w * dpr) || photo.height !== Math.round(h * dpr)) { photo.width = Math.round(w * dpr); photo.height = Math.round(h * dpr); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h); if (!pic) { ink.innerHTML = ''; return; }
    g.imageSmoothingQuality = 'high'; g.drawImage(pic, V.x, V.y, pic.width * V.z, pic.height * V.z);
    const at = p => sx(p.x).toFixed(1) + ' ' + sy(p.y).toFixed(1), shape = (pts, cls, shut = true) => `<path class="${cls}" d="M${pts.map(at).join('L')}${shut ? 'Z' : ''}"/>`, text = (x, y, t, cls = '') => `<text class="${cls}" x="${x.toFixed(1)}" y="${y.toFixed(1)}">${esc(t)}</text>`, s = scale(); let out = '';
    const turn = pts => pts.reduce((k, p, i) => { const q = pts[(i + 1) % pts.length]; return k + p.x * q.y - q.x * p.y; }, 0) < 0 ? -15 : 15; // boy yazısı duvarın iç yanında durur, tutamağın altında kalmaz
    const sizes = (pts, shut = true) => pts.map((a, i) => { const b = pts[(i + 1) % pts.length]; if (!shut && i === pts.length - 1) return ''; const len = span(a, b, s), px = Math.hypot(b.x - a.x, b.y - a.y) * V.z; return len && px > 34 ? text((sx(a.x) + sx(b.x)) / 2 - (shut ? (b.y - a.y) * V.z / px * turn(pts) * 1.35 : 0), (sy(a.y) + sy(b.y)) / 2 + 5 + (shut ? (b.x - a.x) * V.z / px * turn(pts) : 0), len, 'cm') : ''; }).join('');
    if (D.step === 3) {
      const c = check(); D.rooms.forEach((r, i) => { out += shape(r.pts, 'fr' + (sel && sel.id === r.id ? ' on' : '') + (c && c.clash.concat(c.bad).includes(i) ? ' bad' : '')); });
      D.marks.forEach(m => { const n = onWall(m) || { ux: 1, uy: 0 }, l = (m.k === 'door' ? 45 : 70) / (s ? Math.abs(n.ux) * s.x + Math.abs(n.uy) * s.y : 1); out += `<g class="fm ${m.k}${sel && sel.id === m.id ? ' on' : ''}" data-id="${m.id}"><path d="M${at({ x: m.x - n.ux * l, y: m.y - n.uy * l })}L${at({ x: m.x + n.ux * l, y: m.y + n.uy * l })}"/></g>`; });
      D.rooms.forEach(r => { const b = Room.bounds(r.pts), tall = b.h * V.z > 96, y = tall ? b.y0 + 36 / V.z : b.cy - 4 / V.z, p = [.5, .3, .7, .15, .85].map(t => ({ x: b.x0 + b.w * t, y })).find(q => Room.inside(r.pts, q.x, q.y)) || r.pts[0]; if (b.w * V.z > 40) out += text(sx(p.x), sy(p.y), r.name, 'nm') + (s ? text(sx(p.x), sy(p.y) + 17, fmt(size(r.pts) * s.x * s.y / 1e4) + ' m²', 'ar') : ''); });
      if (room()) out += sizes(room().pts); if (act && act.t === 'rect' && act.b) { const p = rectOf(act.a, act.b); out += shape(p, 'fr on') + sizes(p); }
      if (poly) { const p = poly.concat(hover || []); out += shape(p, 'fl', false) + sizes(p, false) + poly.map((q, i) => `<circle class="fh${i ? '' : ' first'}" cx="${sx(q.x)}" cy="${sy(q.y)}" r="${i ? 5 : 9}"/>`).join(''); }
      else if (hover && (mode === 'door' || mode === 'window')) { const n = onWall(hover); if (n) out += `<circle class="fh ghost" cx="${sx(n.x)}" cy="${sy(n.y)}" r="9"/>`; }
    }
    if (D.step === 2) { D.lines.concat(act && act.t === 'line' && act.b ? { a: act.a, b: act.b } : []).forEach(l => { out += shape([l.a, l.b], 'fl', false) + (l.cm ? text((sx(l.a.x) + sx(l.b.x)) / 2, (sy(l.a.y) + sy(l.b.y)) / 2 - 9, l.cm + ' cm', 'nm') : ''); }); if (start) out += `<circle class="fh" cx="${sx(start.x)}" cy="${sy(start.y)}" r="8"/>`; }
    if (fix) out += shape(fix, 'fr on');
    out += handles().map(k => `<circle class="fh${k.edge ? ' edge' : ''}" cx="${sx(k.p.x).toFixed(1)}" cy="${sy(k.p.y).toFixed(1)}" r="${k.edge ? 6 : 9}"/>`).join('');
    ink.innerHTML = out; loupe();
  }
  // Büyüteç: parmak köşeyi kapatır, altındaki yer köşede büyük görünür
  function loupe() {
    const p = act && act.touch && act.live && act.now; lens.hidden = !p; if (!p) return; const g = lens.getContext('2d'), n = lens.width, z = Math.max(1.2, V.z * 2.4) * (n / 120), q = act.at || toPic(p); lens.classList.toggle('right', p.x < 170 && p.y < 190);
    g.fillStyle = '#fff'; g.fillRect(0, 0, n, n); g.drawImage(pic, n / 2 - q.x * z, n / 2 - q.y * z, pic.width * z, pic.height * z); g.strokeStyle = '#2350d8'; g.lineWidth = n / 60; g.beginPath(); g.moveTo(n / 2, n * .2); g.lineTo(n / 2, n * .8); g.moveTo(n * .2, n / 2); g.lineTo(n * .8, n / 2); g.stroke();
  }

  // --- Denetim: çizim eve dönüşebiliyor mu. Aynı çizim için bir kez hesaplanır ---
  let last = null; function check() { const s = scale(); if (!s || !D.rooms.length || act) return last && last.out; const key = snapshot() + s.x + s.y; if (!last || last.key !== key) last = { key, out: Trace.build(D, s, false) }; return last.out; }

  // --- Yan bölme ---
  const btn = (a, text, cls = '', more = '') => `<button type="button" class="od-b ${cls}" data-ft="${a}" ${more}>${text}</button>`, list = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' ve ' + a[a.length - 1] : a[0];
  function panel() {
    const warn = note ? `<p class="ft-warn" role="alert">${esc(note)}</p>` : '', lost = kept ? '' : '<p class="od-note">Tarayıcıda yer kalmadı. Sayfayı kapatırsanız bu çizim silinir.</p>';
    if (busy) return `<p class="od-note" role="status">${busy}…</p>`;
    if (!pic) return warn + `<ul class="ft-tips"><li>Kâğıdı düz bir yere koyup tam üstünden çekin.</li><li>Bütün dış duvarlar fotoğrafa girsin.</li><li>Planınız PDF ise ekran görüntüsünü alıp onu seçin.</li><li>Planınız yoksa odaları kâğıda kabaca çizip onu çekebilirsiniz.</li></ul>${btn('sample', 'Örnek planla dene')}<p class="od-note">Fotoğraf bu cihazda kalır, hiçbir yere gönderilmez.</p>`;
    if (fix) return `<h3>Eğriliği düzelt</h3>${warn}<p>Dört noktayı evin dış köşelerine sürükleyin. Ev dikdörtgen değilse planın kâğıdını ya da çerçevesini kullanın.</p><div class="od-two">${btn('fix-stop', 'Vazgeç')}${btn('fix-end', 'Düzelt', 'main')}</div>`;
    if (D.step === 1) return warn + `<h3>Plan düz duruyor mu?</h3><p>Yan ya da eğik çıktıysa önce düzeltin, ölçüler daha doğru olur.</p><div class="od-stack">${btn('rotate', '90° çevir')}${btn('fix', 'Eğriliği düzelt')}${btn('pick', 'Başka fotoğraf seç')}${btn('forget', 'Fotoğrafı sil', 'bad')}</div>${D.rooms.length ? '<p class="od-note">Başka fotoğraf seçerseniz çizdiğiniz odalar silinir.</p>' : ''}<p class="od-note">Fotoğraf bu cihazda kalır, hiçbir yere gönderilmez.</p>${lost}`;
    if (D.step === 2) {
      const s = scale(), field = (l, i) => `<label class="od-field">${i ? 'İkinci duvarın boyu (cm)' : 'Bu duvarın gerçek boyu (cm)'}<span class="ft-row"><input class="od-in" type="number" inputmode="numeric" min="30" max="3000" data-cm="${i}" value="${l.cm || ''}" placeholder="Örneğin: 420">${btn('line-del:' + i, 'Sil', '', `aria-label="${i + 1}. ölçüyü sil"`)}</span></label>`;
      return `<h3>Bir duvarın boyunu yazın</h3>${warn}<p>${start ? 'Şimdi duvarın öbür ucuna dokunun.' : !D.lines.length ? 'Boyunu bildiğiniz bir duvarın iki ucuna dokunun. Uzun duvar daha doğru sonuç verir.' : D.lines.length < 2 ? 'İsterseniz ona dik bir duvarı da işaretleyin. Fotoğraf basık çıktıysa bu düzeltir.' : 'Uçları sürükleyerek yerini düzeltebilirsiniz.'}</p>${D.lines.map(field).join('')}${s ? `<p class="od-note">Fotoğrafın tamamı bu ölçüyle ${fmt(pic.width * s.x / 100)} × ${fmt(pic.height * s.y / 100)} metre ediyor.</p>` : ''}${s && s.odd ? '<p class="ft-warn">İki ölçü birbirini tutmuyor. Uçları ve yazdığınız boyları kontrol edin.</p>' : ''}${lost}`;
    }
    const c = check(), names = a => list(a.map(i => esc(D.rooms[i].name))), r = room(), m = mark(), tip = poly ? 'Sıradaki köşeye dokunun. Bitirmek için ilk köşeye dokunun.' : { rect: 'Odanın bir iç köşesinden karşı köşesine sürükleyin.', poly: 'L biçimli gibi odalar için köşelere sırayla dokunun.', door: 'Kapının olduğu duvara dokunun. Giriş kapısını da işaretleyin.', window: 'Pencerenin olduğu duvara dokunun.' }[mode];
    let html = `<div class="od-pick" role="group" aria-label="Ne çiziyorsunuz">${[['rect', 'Oda'], ['poly', 'Köşeli oda'], ['door', 'Kapı'], ['window', 'Pencere']].map(([k, n]) => btn('mode:' + k, n, '', `aria-pressed="${mode === k}"${(k === 'door' || k === 'window') && !D.rooms.length ? ' disabled' : ''}`)).join('')}</div><p class="ft-tip" role="status">${tip}</p>${warn}`;
    if (r) html += `<section class="ft-sel"><label class="od-field">Odanın adı<input class="od-in" data-name maxlength="30" autocomplete="off" value="${esc(r.name)}"></label>${sel.edit ? '' : '<p class="od-note">Boyunu düzeltmek için odaya dokunun.</p>'}<div class="od-list">${NAMES.map(n => btn('name:' + n, n, '', `aria-pressed="${low(r.name) === low(n)}"`)).join('')}</div>${btn('delete', 'Bu odayı sil', 'bad')}</section>`;
    else if (m) html += `<section class="ft-sel"><h3>${m.k === 'door' ? 'Kapı' : 'Pencere'}</h3><p class="od-note">Duvar boyunca sürükleyebilirsiniz.</p>${btn('delete', 'Sil', 'bad')}</section>`;
    else if (D.rooms.length) html += `<h3>${D.rooms.length} oda çizildi</h3><div class="od-list">${D.rooms.map(q => btn('room:' + q.id, esc(q.name))).join('')}</div>`;
    if (c && c.bad.length) html += `<p class="ft-warn">${names(c.bad)} çok küçük ya da duvarları kesişiyor. Köşelerini düzeltin.</p>`; else if (c && c.clash.length) html += `<p class="ft-warn">${names(c.clash)} üst üste biniyor. Köşelerini sürükleyip ayırın.</p>`;
    else if (c && c.alone.length) html += `<p class="od-note">${names(c.alone)} başka odaya değmiyor. Arada çizilmemiş oda olabilir.</p>`; else if (c && D.rooms.length > 1 && !c.entry) html += '<p class="od-note">Giriş kapısı henüz işaretlenmedi. Kapısı olmayan oda aralarına kapı kendiliğinden eklenir.</p>';
    return html + lost;
  }
  function render() {
    const was = document.activeElement, key = side.contains(was) ? was.dataset.ft || (was.matches('[data-name]') ? 'name' : 'cm' in was.dataset ? 'cm' + was.dataset.cm : '') : '', c = D.step === 3 && check();
    side.innerHTML = panel(); if (key) { const f = [...side.querySelectorAll('button,input')].find(e => (e.dataset.ft || (e.matches('[data-name]') ? 'name' : 'cm' in e.dataset ? 'cm' + e.dataset.cm : '')) === key && !e.disabled); if (f) f.focus({ preventScroll: true }); }
    box.dataset.step = D.step; $('ft-bos').hidden = !!pic || !!busy; stage.dataset.mode = fix ? 'fix' : D.step === 1 ? 'look' : D.step === 2 ? 'line' : mode;
    [...$('ft-adim').children].forEach((li, i) => { i + 1 === D.step ? li.setAttribute('aria-current', 'step') : li.removeAttribute('aria-current'); li.toggleAttribute('data-done', i + 1 < D.step); });
    const back = $('ft-geri'), go = $('ft-ileri'); back.hidden = D.step === 1; go.textContent = D.step === 3 ? 'Evi kur' : 'Devam'; go.disabled = !pic || !!fix || !!busy || D.step === 2 && (!scale() || !!start || D.lines.some(l => !l.cm)) || D.step === 3 && (!c || !!poly || c.bad.length + c.clash.length > 0);
    $('ft-al').hidden = $('ft-yinele').hidden = D.step !== 3; $('ft-al').disabled = !past.length && !poly; $('ft-yinele').disabled = !next.length || !!poly; $('ft-boy').hidden = !pic;
    refresh();
  }

  // --- Fotoğrafın üstünde parmak ve fare ---
  function addRoom(pts) {
    const s = scale(), b = Room.bounds(pts); if (b.w * s.x < 60 || b.h * s.y < 60) { note = 'Bu oda 60 santimetreden dar. Köşeden köşeye sürükleyin ya da ölçüyü kontrol edin.'; return render(); }
    let n = 1; while (D.rooms.some(r => low(r.name) === 'oda ' + n)) n++; note = ''; poly = null; change(() => { const r = { id: uid(), name: 'Oda ' + n, pts }; D.rooms.push(r); sel = { t: 'room', id: r.id }; });
  }
  const setStart = q => { if (!start) { if (D.lines.length > 1) return; start = q; return render(); } const b = level(start, q); if (Math.hypot(b.x - start.x, b.y - start.y) * V.z < 20) return; addLine(start, b); };
  function addLine(a, b) { start = null; note = ''; if (D.lines.length > 1) return; D.lines.push({ a, b, cm: null }); save(); render(); const f = side.querySelector(`[data-cm="${D.lines.length - 1}"]`); if (f) f.focus({ preventScroll: true }); }
  function closePoly() { const pts = poly; if (pts.length < 3) return; const s = scale(), t = Trace.build({ rooms: [{ name: 'x', pts }], marks: [] }, s, false); if (t.bad.length) { note = 'Duvarlar birbirini kesiyor. Son köşeyi geri alıp yeniden çizin.'; return render(); } hover = null; addRoom(pts); }
  gestures(ink, {
    down(p, e) {
      if (!pic) return; const q = toPic(p), touch = e.pointerType !== 'mouse', hit = handles().map(h => ({ h, d: Math.hypot(sx(h.p.x) - p.x, sy(h.p.y) - p.y) - (h.edge ? 0 : 4) })).filter(k => k.d < (touch ? 26 : 14)).sort((a, b) => a.d - b.d)[0]; act = { t: 'pan', touch, from: q };
      if (hit && !(hit.h.edge && markAt(q))) act = { t: 'handle', touch, h: hit.h, off: { x: hit.h.p.x - q.x, y: hit.h.p.y - q.y }, was: snapshot(), lines: clone(D.lines), fix: fix && clone(fix) };
      else if (fix || D.step === 1) return; else if (D.step === 2) { if (D.lines.length < 2 && !start) act = { t: 'line', touch, a: q }; }
      else if (!poly) { const m = markAt(q); if (m) act = { t: 'mark', touch, m, was: snapshot() }; else if (mode === 'rect' && !roomAt(q)) act = { t: 'rect', touch, a: align(q) }; }
    },
    move(p, dx, dy) {
      if (!act) return; act.live = act.t !== 'pan'; act.now = p; const q = toPic(p); act.at = null;
      // İkinci duvar çoğu zaman aynı köşeden başlar: uçtan dik yöne çekilince ilk çizgi durur, yenisi başlar
      if (act.t === 'handle' && act.h.line && D.lines.length === 1 && act.lines[0].cm) { const [m, o] = act.h.line, a = act.lines[0][m], c = act.lines[0][o], ux = a.x - c.x, uy = a.y - c.y, vx = q.x - a.x, vy = q.y - a.y; if (Math.hypot(vx, vy) * V.z > 24 && Math.abs(ux * vy - uy * vx) > Math.abs(ux * vx + uy * vy)) { D.lines = act.lines; act = { t: 'line', touch: act.touch, live: true, now: p, a: { x: a.x - act.off.x, y: a.y - act.off.y } }; } }
      if (act.t === 'handle') { act.h.move({ x: q.x + act.off.x, y: q.y + act.off.y }); act.at = act.h.edge ? null : act.h.p; }
      else if (act.t === 'line') act.b = level(act.a, q); else if (act.t === 'rect') act.b = align(q); else if (act.t === 'mark') { const n = onWall(q); if (n) { act.m.x = n.x; act.m.y = n.y; } } else { V.x += dx; V.y += dy; V.auto = false; }
      refresh();
    },
    up(p, far) {
      const a = act, q = toPic(p); act = null; if (!a) return;
      if (a.t === 'handle' && a.h.line && !far && (start || D.lines.length < 2)) return setStart({ ...a.h.p });
      if (a.t === 'handle' || a.t === 'mark' && far) { if (D.step === 3 && !fix) { const now = snapshot(); if (now !== a.was) { past.push(a.was); next = []; } } if (a.t === 'mark') sel = { t: 'mark', id: a.m.id }; note = ''; save(); return render(); }
      if (far) { if (a.t === 'line' && a.b) return Math.hypot(a.b.x - a.a.x, a.b.y - a.a.y) * V.z > 20 ? addLine(a.a, a.b) : refresh(); if (a.t === 'rect' && a.b) return addRoom(rectOf(a.a, a.b)); return refresh(); }
      if (fix || D.step === 1) return refresh(); if (D.step === 2) return setStart(q);
      if (poly || mode === 'poly' && !markAt(q) && !roomAt(q)) { poly = poly || []; note = ''; const f = poly[0]; if (f && poly.length > 2 && Math.hypot(sx(f.x) - p.x, sy(f.y) - p.y) < 24) return closePoly(); const n = polyPoint(q), l = poly[poly.length - 1]; if (!l || Math.hypot(n.x - l.x, n.y - l.y) * V.z > 8) poly.push(n); sel = null; return render(); }
      if (a.t === 'mark') { sel = { t: 'mark', id: a.m.id }; return render(); }
      if (mode === 'door' || mode === 'window') { const n = onWall(q); if (n) return change(() => { const m = { id: uid(), k: mode, x: n.x, y: n.y }; D.marks.push(m); sel = { t: 'mark', id: m.id }; note = ''; }); }
      const r = roomAt(q); sel = r ? { t: 'room', id: r.id, edit: true } : null; note = ''; render(); if (sel && innerWidth < 860) side.scrollTop = 0;
    },
    cancel() { const a = act; act = null; if (a && a.t === 'handle') { load(a.was); D.lines = a.lines; if (a.fix) fix = a.fix; } else if (a && a.t === 'mark') load(a.was); render(); },
    pinch(p, k, dx, dy) { if (!pic) return; V.x += dx; V.y += dy; zoom(p, k); refresh(); },
    hover(p) { if (!pic || D.step !== 3 || fix) return; hover = poly ? polyPoint(toPic(p)) : toPic(p); if (poly || mode === 'door' || mode === 'window') refresh(); }
  });

  // --- Düğmeler ---
  const rename = n => { const r = room(); if (!r) return; const base = n.trim() || r.name; let name = base; for (let i = 2; D.rooms.some(q => q !== r && low(q.name) === low(name)); i++) name = base.slice(0, 27) + ' ' + i; change(() => { r.name = name; }); };
  const acts = {
    pick: () => file.click(), sample, rotate, fix: () => { const w = pic.width, h = pic.height; fix = [[.14, .14], [.86, .14], [.86, .86], [.14, .86]].map(([x, y]) => ({ x: x * w, y: y * h })); note = ''; fit(); render(); }, 'fix-stop': () => { fix = null; note = ''; render(); }, 'fix-end': straighten,
    forget: () => { D = blank(); pic = null; past = []; next = []; sel = poly = start = fix = null; note = ''; save(); render(); }, 'line-del': i => { D.lines.splice(+i, 1); start = null; save(); render(); },
    mode: m => { mode = m; poly = hover = null; sel = null; note = ''; render(); }, name: rename, room: id => { sel = { t: 'room', id, edit: true }; if (mode !== 'poly') mode = 'rect'; render(); }, undo: () => travel(past, next), redo: () => travel(next, past), fit: () => { fit(); refresh(); }, close: () => box.close(),
    delete: () => { if (!sel) return; const id = sel.id, r = room(); change(() => { if (r) { const on = m => Trace.nearest(D.rooms.map(q => q.pts), m.x, m.y).r === D.rooms.indexOf(r); D.marks = D.marks.filter(m => !on(m)); } D.rooms = D.rooms.filter(q => q.id !== id); D.marks = D.marks.filter(m => m.id !== id); sel = null; if (!D.rooms.length && mode !== 'poly') mode = 'rect'; }); },
    back: () => { fix = poly = start = sel = null; note = ''; D.step--; save(); render(); },
    next: () => { note = ''; if (D.step < 3) { D.step++; sel = null; save(); return render(); } const out = Trace.build(D, scale()); if (out.bad.length || out.clash.length || !out.rooms.length) return render(); const problem = finish(out.rooms, out.doors); if (problem) { note = problem; return render(); } box.close(); }
  };
  box.addEventListener('click', e => { const b = e.target.closest('[data-ft]'); if (!b || b.disabled) return; const [a, ...arg] = b.dataset.ft.split(':'); acts[a](arg.join(':')); });
  side.addEventListener('change', e => { const t = e.target; if (t.matches('[data-name]')) rename(t.value); else if ('cm' in t.dataset) { const n = Math.round(+t.value), good = n >= 30 && n <= 3000; D.lines[+t.dataset.cm].cm = good ? n : null; note = good || !t.value ? '' : 'Duvar boyu 30 ile 3000 cm arasında olmalı.'; save(); render(); } });
  // Yazarken Devam düğmesi beklemesin
  side.addEventListener('input', e => { if (!('cm' in e.target.dataset)) return; const n = Math.round(+e.target.value); D.lines[+e.target.dataset.cm].cm = n >= 30 && n <= 3000 ? n : null; $('ft-ileri').disabled = !!start || D.lines.some(l => !l.cm); refresh(); });
  side.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); e.target.dispatchEvent(new Event('change', { bubbles: true })); if (e.target.isConnected) e.target.blur(); } });
  file.addEventListener('change', () => { take(file.files[0]); file.value = ''; });
  const image = list => [...list].find(f => /^image\//.test(f.type));
  box.addEventListener('dragover', e => e.preventDefault()); box.addEventListener('drop', e => { e.preventDefault(); const f = image(e.dataTransfer.files); if (f && (!pic || D.step === 1)) take(f); });
  addEventListener('paste', e => { const f = box.open && (!pic || D.step === 1) && e.clipboardData && image(e.clipboardData.files); if (f) { e.preventDefault(); take(f); } });
  box.addEventListener('keydown', e => {
    if (e.target.matches('input')) return; const cmd = e.ctrlKey || e.metaKey, key = e.key.toLowerCase();
    if (e.key === 'Escape' && (poly || fix || start)) { e.preventDefault(); poly = fix = start = hover = null; return render(); }
    if (cmd && (key === 'z' || key === 'y') && D.step === 3) { e.preventDefault(); return key === 'y' || e.shiftKey ? acts.redo() : acts.undo(); }
    if ((key === 'delete' || key === 'backspace') && D.step === 3) { e.preventDefault(); return poly ? acts.undo() : acts.delete(); }
    if (e.target !== ink || cmd) return; if (key === '+' || key === '-') { e.preventDefault(); zoom({ x: stage.clientWidth / 2, y: stage.clientHeight / 2 }, key === '+' ? 1.2 : 1 / 1.2); return refresh(); }
    const d = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[key]; if (!d) return; e.preventDefault(); const r = D.step === 3 && room(), s = scale(), k = e.shiftKey ? 25 : 5;
    if (r) change(() => r.pts.forEach(p => { p.x += d[0] * k / s.x; p.y += d[1] * k / s.y; })); else { V.x -= d[0] * 40; V.y -= d[1] * 40; V.auto = false; refresh(); }
  });
  // Esc önce yarım işi bırakır, sonra pencereyi kapatır
  box.addEventListener('cancel', e => { if (poly || fix || start) { e.preventDefault(); poly = fix = start = hover = null; render(); } });
  new ResizeObserver(() => { if (V.auto) fit(); refresh(); }).observe(stage);
  let ready = null;
  return { get open() { return box.open; }, async show() { box.showModal(); render(); if (!ready) { ready = restore(); await ready; render(); } }, take, state: () => clone(D), at: (x, y) => [sx(x), sy(y)], free() { kept = false; try { localStorage.removeItem(KEY); } catch (e) {} } };
} };

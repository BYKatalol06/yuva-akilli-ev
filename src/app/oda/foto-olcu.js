// Kat planı fotoğrafından ev: ölçek, eğik fotoğrafı düzeltme ve çizilen odaları duvar duvara oturtma. Ekrandan bağımsızdır.
// Çizim fotoğraf pikselindedir; evin ölçüsü santimetredir.
const Trace = (() => {
  const R = typeof Room !== 'undefined' ? Room : require('./model.js'), H = typeof House !== 'undefined' ? House : require('./ev-plani.js');
  const HALF = H.GAP / 2; // duvarın ortasından odanın iç yüzüne

  // --- Ölçek: boyu bilinen bir ya da iki duvar. Sonuç, yatayda ve dikeyde bir pikselin kaç santimetre olduğu ---
  function scale(lines) {
    const l = lines.filter(q => q.cm > 0).map(q => ({ dx: q.b.x - q.a.x, dy: q.b.y - q.a.y, cm: q.cm })).map(q => ({ ...q, len: Math.hypot(q.dx, q.dy) })).filter(q => q.len > 4);
    if (!l.length) return null;
    const one = l.reduce((s, q) => s + q.cm, 0) / l.reduce((s, q) => s + q.len, 0), same = { x: one, y: one, odd: false }; if (l.length < 2) return same;
    // Biri yatay biri dikeyse iki yönün ölçeği ayrı bulunur: fotoğraf bir yöne basık çıkmış olabilir
    const [p, q] = l, det = p.dx * p.dx * q.dy * q.dy - q.dx * q.dx * p.dy * p.dy;
    if (Math.abs(det) > .5 * (p.len * q.len) ** 2) {
      const a = (p.cm ** 2 * q.dy ** 2 - q.cm ** 2 * p.dy ** 2) / det, b = (p.dx ** 2 * q.cm ** 2 - q.dx ** 2 * p.cm ** 2) / det, k = Math.sqrt(a / b);
      return a > 0 && b > 0 && k > .6 && k < 1.67 ? { x: Math.sqrt(a), y: Math.sqrt(b), odd: k < .87 || k > 1.15 } : { ...same, odd: true };
    }
    const k = p.cm / p.len / (q.cm / q.len); return { ...same, odd: k < .9 || k > 1.11 };
  }

  // --- Eğik fotoğraf: birim kareyi dört köşeye (sol üst, sağ üst, sağ alt, sol alt) taşıyan dönüşüm (homografi) ---
  function warp(c) {
    const turn = c.map((p, i) => { const q = c[(i + 1) % 4], s = c[(i + 2) % 4]; return (q.x - p.x) * (s.y - q.y) - (q.y - p.y) * (s.x - q.x); }); if (!turn.every(t => t > 1)) return null;
    const [p, q, r, s] = c, ax = q.x - r.x, bx = s.x - r.x, cx = p.x - q.x + r.x - s.x, ay = q.y - r.y, by = s.y - r.y, cy = p.y - q.y + r.y - s.y, d = ax * by - bx * ay, g = (cx * by - bx * cy) / d, h = (ax * cy - cx * ay) / d;
    const m = [q.x - p.x + g * q.x, s.x - p.x + h * s.x, p.x, q.y - p.y + g * q.y, s.y - p.y + h * s.y, p.y, g, h, 1], len = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const [A, B, C, D, E, F, G, K, I] = m, inv = [E * I - F * K, C * K - B * I, B * F - C * E, F * G - D * I, A * I - C * G, C * D - A * F, D * K - E * G, B * G - A * K, A * E - B * D];
    const run = n => (x, y) => { const w = n[6] * x + n[7] * y + n[8]; return { x: (n[0] * x + n[1] * y + n[2]) / w, y: (n[3] * x + n[4] * y + n[5]) / w, w }; };
    return { from: run(m), to: run(inv), w: (len(p, q) + len(s, r)) / 2, h: (len(p, s) + len(q, r)) / 2 };
  }

  // --- Çizimden odalara ---
  const signed = pts => pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p.x * q.y - q.x * p.y; }, 0) / 2;
  // Santimetreye çevir, saat yönüne sırala, düz sayılacak kadar az eğik duvarı düzelt, düz duvardaki fazla köşeyi at
  function tidy(pts, s) {
    let p = pts.map(q => ({ x: q.x * s.x, y: q.y * s.y })); if (signed(p) < 0) p.reverse();
    p = p.filter((q, i) => { const o = p[(i + 1) % p.length]; return Math.hypot(o.x - q.x, o.y - q.y) > 3; });
    for (let pass = 0; pass < 3; pass++) p.forEach((a, i) => { const b = p[(i + 1) % p.length], dx = Math.abs(b.x - a.x), dy = Math.abs(b.y - a.y); if (dx < dy * .09) a.x = b.x = (a.x + b.x) / 2; else if (dy < dx * .09) a.y = b.y = (a.y + b.y) / 2; });
    return p.filter((q, i) => { const a = p[(i + p.length - 1) % p.length], b = p[(i + 1) % p.length], c = (q.x - a.x) * (b.y - q.y) - (q.y - a.y) * (b.x - q.x); return Math.abs(c) > 1e-3 * Math.hypot(q.x - a.x, q.y - a.y) * Math.hypot(b.x - q.x, b.y - q.y); });
  }
  // Yatay ve dikey duvarlar. out: dışarının yönü, c: duvarın ortası
  function edges(polys) {
    return polys.flatMap((p, r) => p.map((a, i) => {
      const b = p[(i + 1) % p.length], v = Math.abs(a.x - b.x) < .01, h = Math.abs(a.y - b.y) < .01; if (v === h) return null;
      const axis = v ? 'x' : 'y', along = v ? 'y' : 'x', out = v ? Math.sign(b.y - a.y) : -Math.sign(b.x - a.x);
      return { r, i, axis, out, pos: a[axis], c: a[axis] + out * HALF, lo: Math.min(a[along], b[along]), hi: Math.max(a[along], b[along]) };
    })).filter(Boolean);
  }
  // Fotoğrafta aynı duvarın iki yüzü olan kenarları tek duvarda, aynı hizadaki kenarları tek çizgide topla
  function align(polys) {
    const E = edges(polys), pairs = [];
    E.forEach((a, i) => E.slice(i + 1).forEach((b, k) => {
      if (a.axis !== b.axis) return; const lap = Math.min(a.hi, b.hi) - Math.max(a.lo, b.lo);
      if (a.r === b.r) { if (a.out === b.out && Math.abs(a.pos - b.pos) < 1) pairs.push([0, i, i + 1 + k]); return; }
      if (a.out === b.out) { if (Math.abs(a.c - b.c) <= 12 && lap > -80) pairs.push([Math.abs(a.c - b.c) + 6, i, i + 1 + k]); return; }
      const gap = (b.pos - a.pos) * a.out; if (gap >= -20 && gap <= 50 && lap > 20) pairs.push([Math.abs(gap - 14) / 2, i, i + 1 + k]);
    }));
    const group = E.map((e, i) => [i]), of = E.map((e, i) => i);
    pairs.sort((a, b) => a[0] - b[0]).forEach(([, i, j]) => {
      const a = group[of[i]], b = group[of[j]]; if (a === b) return; const all = a.concat(b), cs = all.map(k => E[k].c); if (Math.max(...cs) - Math.min(...cs) > 46) return;
      if (a.some(m => b.some(n => E[m].r === E[n].r && (E[m].out !== E[n].out || Math.abs(E[m].pos - E[n].pos) > 1)))) return; // odanın iki ayrı duvarı birleşmez
      b.forEach(k => { a.push(k); of[k] = of[i]; });
    });
    new Set(of).forEach(g => { const all = group[g], sum = all.reduce((s, k) => s + E[k].hi - E[k].lo, 0), c = Math.round(all.reduce((s, k) => s + E[k].c * (E[k].hi - E[k].lo), 0) / sum); all.forEach(k => { E[k].at = c - E[k].out * HALF; }); });
    const out = polys.map(p => p.map(q => ({ ...q }))); E.forEach(e => { const p = out[e.r]; p[e.i][e.axis] = p[(e.i + 1) % p.length][e.axis] = e.at; });
    return out;
  }
  // Noktaya en yakın duvar (oda, duvar sırası, uzaklık)
  function nearest(polys, x, y) { let best = null; polys.forEach((p, r) => { const n = R.nearestWall(p, x, y); if (!best || n.dist < best.dist) best = { r, i: n.i, dist: n.dist, at: n.at, w: n.w }; }); return best; }

  const LOOKS = [[/banyo|tuvalet|wc|duş/, { floor: 'tile', skin: 'tiles', paint: '#cfe0e6' }], [/mutfak|kiler/, { floor: 'tile' }], [/balkon|teras/, { floor: 'deck' }], [/yatak|çocuk/, { floor: 'herring' }]];
  // draft: { rooms: [{ name, pts }], marks: [{ k, x, y }] }. open: birbirine kapısı olmayan odalara kapı aç
  function build(draft, s, open = true) {
    const raw = draft.rooms.map(r => tidy(r.pts, s)), good = raw.map(p => p.length > 2), polys = align(raw), bad = [];
    const made = polys.map((p, i) => { const b = good[i] && R.bounds(p), r = b && R.fromPoints(p.map(q => [q.x - b.x0, q.y - b.y0]), draft.rooms[i].name); if (!r) { bad.push(i); return null; } r.pos = { x: Math.round(b.x0), y: Math.round(b.y0) }; const look = LOOKS.find(l => l[0].test(r.name.toLocaleLowerCase('tr'))); return Object.assign(r, look && look[1]); });
    const rooms = made.filter(Boolean), clash = new Set(); made.forEach((a, i) => made.forEach((b, j) => { if (a && b && j > i && H.overlap(a, b)) clash.add(i).add(j); }));
    if (bad.length || clash.size || !rooms.length) return { rooms, bad, clash: [...clash], alone: [], doors: 0, entry: false };
    // İşaretlenen kapı ve pencereler en yakın duvara takılır
    draft.marks.forEach(m => {
      const x = m.x * s.x, y = m.y * s.y, n = nearest(raw, x, y); if (!n) return; const r = made[n.r], w = R.wall(r.pts, n.i), at = (x - r.pos.x - w.a.x) * w.ux + (y - r.pos.y - w.a.y) * w.uy, len = Math.min(m.k === 'door' ? 90 : 140, w.len - 12); if (len < 50) return;
      const o = { id: R.uid('a'), k: m.k, st: 'normal', wall: w.a.id, at: Math.max(len / 2 + 6, Math.min(w.len - len / 2 - 6, at)), len }, world = H.world(rooms).find(q => q.id === r.id);
      if (!world.openings.concat(world.ghosts).some(q => q.wall === o.wall && Math.abs(q.at - o.at) < (q.len + len) / 2)) r.openings.push(o);
    });
    H.arrange(rooms);
    const alone = rooms.length > 1 ? made.map((r, i) => r.pos.to.length ? -1 : i).filter(i => i >= 0) : [];
    // Kapıyla ulaşılamayan odaları bağla: önce koridor ve hol, sonra en uzun ortak duvar
    let doors = 0; const set = new Map(rooms.map(r => [r.id, r.id])), join = (a, b) => { const x = set.get(a), y = set.get(b); set.forEach((v, k) => { if (v === y) set.set(k, x); }); }, pairs = [];
    rooms.forEach((a, i) => rooms.slice(i + 1).forEach(b => { const w = H.shared(a, b).reduce((m, q) => Math.max(m, q.to - q.from), 0); if (!w) return; if (H.linked(a, b)) join(a.id, b.id); else pairs.push([w + ([a, b].some(r => /koridor|hol|antre|giriş/.test(r.name.toLocaleLowerCase('tr'))) ? 1e4 : 0), a, b]); }));
    if (open) pairs.sort((a, b) => b[0] - a[0]).forEach(([, a, b]) => { if (set.get(a.id) !== set.get(b.id) && H.connect(rooms, a.id, b.id)) { doors++; join(a.id, b.id); } });
    const entry = rooms.some(r => r.openings.some(o => o.k === 'door' && !rooms.some(q => q !== r && H.world([{ ...r, openings: [o] }, q])[1].ghosts.length)));
    return { rooms, bad, clash: [], alone, doors, entry };
  }
  return { scale, warp, tidy, align, nearest, build };
})();
if (typeof module !== 'undefined') module.exports = Trace;

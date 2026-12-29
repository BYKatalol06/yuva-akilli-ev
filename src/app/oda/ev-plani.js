// Ev planı: odaları duvar duvara dizer. Her odanın pos:{x,y,to} alanı evdeki yerini tutar, to komşularının kimliğidir.
// Odanın kendi noktaları değişmez; oda çevrilmez, yalnızca kaydırılır. Ölçüler santimetre.
const House = (() => {
  const R = typeof Room !== 'undefined' ? Room : require('./model.js');
  const GAP = 24; // iki odanın iç yüzleri arası: iki duvar kalınlığı
  const walls = (r, p = r.pos) => R.walls(r.pts).map(w => ({ ...w, a: { ...w.a, x: w.a.x + p.x, y: w.a.y + p.y }, b: { ...w.b, x: w.b.x + p.x, y: w.b.y + p.y } }));
  const facing = (a, b) => a.nx * b.nx + a.ny * b.ny < -.9995;
  const along = (w, q) => (q.x - w.a.x) * w.ux + (q.y - w.a.y) * w.uy, beyond = (w, q) => -((q.x - w.a.x) * w.nx + (q.y - w.a.y) * w.ny);
  // a duvarının b duvarına bakan parçası, a boyunca [baş, son]
  function stretch(a, b) { const s = along(a, b.b), e = along(a, b.a); return [Math.max(0, s), Math.min(a.len, e)]; }
  const moved = (r, p = r.pos) => { const c = R.clone(r); for (const q of c.pts.concat(c.items)) { q.x += p.x; q.y += p.y; } return c; };

  function overlap(a, b) {
    const A = R.outline(moved(a).pts, 11), B = R.outline(moved(b).pts, 11), side = (p, q, s) => (q.x - p.x) * (s.y - p.y) - (q.y - p.y) * (s.x - p.x);
    const hit = (P, Q) => P.some((p, i) => { const q = P[(i + 1) % P.length]; return Q.some((s, j) => { const t = Q[(j + 1) % Q.length]; return side(p, q, s) * side(p, q, t) < -1e-6 && side(s, t, p) * side(s, t, q) < -1e-6; }); });
    const core = P => R.walls(P).map(w => ({ x: (w.a.x + w.b.x) / 2 + w.nx * 3, y: (w.a.y + w.b.y) / 2 + w.ny * 3 }));
    return hit(A, B) || core(A).some(p => R.inside(B, p.x, p.y)) || core(B).some(p => R.inside(A, p.x, p.y));
  }
  // İki odanın ortak duvar parçaları, a odasının duvarları boyunca
  function shared(a, b) {
    const out = [], B = walls(b);
    walls(a).forEach((wa, i) => B.forEach((wb, j) => { if (!facing(wa, wb)) return; const g = beyond(wa, wb.a), [s, e] = stretch(wa, wb); if (g > 15 && g < GAP + 8 && e - s > 20) out.push({ i, j, from: s, to: e }); }));
    return out;
  }
  // Bir odadaki kapı ve pencerelerin komşu duvardaki karşılığı
  function through(a, b) {
    const out = [], A = walls(a), B = walls(b);
    a.openings.forEach(o => {
      const w = A.find(q => q.a.id === o.wall); if (!w) return;
      const c = { x: w.a.x + w.ux * o.at, y: w.a.y + w.uy * o.at };
      for (const q of B) {
        if (!facing(w, q)) continue; const g = beyond(q, c), at = along(q, c); if (g < 15 || g > GAP + 8) continue;
        const s = Math.max(4, at - o.len / 2), e = Math.min(q.len - 4, at + o.len / 2); if (e - s < Math.min(50, o.len * .8)) continue;
        const twin = b.openings.some(p => p.wall === q.a.id && Math.abs(p.at - (s + e) / 2) < (p.len + e - s) / 2);
        out.push({ o, twin, ghost: { ...o, wall: q.a.id, at: (s + e) / 2, len: e - s, ghost: true } });
      }
    });
    return out;
  }
  const linked = (a, b) => through(a, b).some(l => l.o.k === 'door') || through(b, a).some(l => l.o.k === 'door');
  const touching = (a, b) => shared(a, b).length > 0;

  // Kapının önünde eşya var mı? p: kapının ortası, w: duvar yönü, (nx, ny): bakılan taraf
  const blocked = (r, p, w, nx, ny, len) => r.items.some(i => { const k = R.KINDS[i.k]; if (k.top || k.flat || k.y != null) return false; for (const t of [-.35, 0, .35]) for (const deep of [15, 45, 75]) if (R.over(i, p.x - r.pos.x + w.ux * len * t + nx * deep, p.y - r.pos.y + w.uy * len * t + ny * deep)) return true; return false; });
  // Yer adayları: r odasının her duvarını, dizilmiş odaların uygun duvarlarına yasla
  function spots(r, placed) {
    const out = [], own = walls(r, { x: 0, y: 0 });
    for (const q of placed) for (const b of walls(q)) for (const a of own) if (facing(a, b)) {
      const s1 = { x: b.a.x - b.nx * GAP - a.b.x, y: b.a.y - b.ny * GAP - a.b.y }, s2 = { x: b.b.x - b.nx * GAP - a.a.x, y: b.b.y - b.ny * GAP - a.a.y };
      out.push(s1, s2, { x: (s1.x + s2.x) / 2, y: (s1.y + s2.y) / 2 });
    }
    return out.map(p => ({ x: Math.round(p.x * 10) / 10, y: Math.round(p.y * 10) / 10 }));
  }
  const free = (r, placed) => !placed.some(q => overlap(r, q));
  function locate(r, placed, near) {
    let best = null;
    const take = (list, extra) => list.forEach(p => {
      const t = { ...r, pos: p }; if (!free(t, placed)) return;
      let score;
      if (near) score = Math.hypot(p.x - near.x, p.y - near.y) + extra;
      else { // derli toplu dursun, pencereler kapanmasın, kapılar komşuya açılsın
        const b = R.bounds(placed.concat(t).flatMap(q => moved(q).pts)), l = placed.flatMap(q => through(t, q).map(x => [x, q]).concat(through(q, t).map(x => [x, t])));
        score = b.w * b.h / 1e4 + Math.max(b.w, b.h) / 100 + l.reduce((s, [x, q]) => { if (x.o.k === 'window') return s + 40; const w = walls(q).find(e => e.a.id === x.ghost.wall), p = { x: w.a.x + w.ux * x.ghost.at, y: w.a.y + w.uy * x.ghost.at }; return s + (blocked(q, p, w, w.nx, w.ny, x.ghost.len) ? 30 : -14); }, 0);
      }
      if (!best || score < best.score) best = { p, score };
    });
    if (near && near.to) { const old = placed.filter(q => near.to.includes(q.id)); if (old.length) take(spots(r, old), 0); }
    if (!best) take(spots(r, placed), 0);
    if (!best) { const b = R.bounds(placed.flatMap(q => moved(q).pts)), c = R.bounds(r.pts); return { x: b.cx + b.w / 2 + GAP - (c.cx - c.w / 2), y: b.cy - c.cy }; }
    return best.p;
  }
  // Yeri olmayan, komşusunun üstüne binen ya da komşusundan kopan odaya yer bul
  function arrange(rooms, fresh) {
    const placed = [];
    for (const r of rooms) {
      const was = !fresh && r.pos;
      if (!placed.length) r.pos = was || { x: 0, y: 0 };
      else if (!was || !free(r, placed) || (was.to || []).some(id => { const q = placed.find(o => o.id === id); return q && !touching(r, q); }) && !(was.to || []).some(id => { const q = placed.find(o => o.id === id); return q && touching(r, q); })) r.pos = { ...locate(r, placed, was) };
      placed.push(r);
    }
    for (const r of rooms) r.pos = { x: r.pos.x, y: r.pos.y, to: rooms.filter(q => q !== r && touching(r, q)).map(q => q.id) };
    return rooms;
  }
  // Sürüklenen odayı yakındaki duvarlara yapıştır
  function snap(rooms, id, p, reach) {
    const r = rooms.find(q => q.id === id), rest = rooms.filter(q => q.id !== id).flatMap(q => walls(q)); let pos = { x: p.x, y: p.y }, first = null;
    for (let pass = 0; pass < 2; pass++) {
      let best = null;
      const offer = (d, ux, uy) => { if (Math.abs(d) <= reach && (!first || Math.abs(ux * first[0] + uy * first[1]) < .3) && (!best || Math.abs(d) < Math.abs(best[0]))) best = [d, ux, uy]; };
      for (const a of walls(r, pos)) for (const b of rest) if (facing(a, b)) {
        const g = beyond(b, a.a), [s, e] = stretch(b, a);
        if (e - s > 20) offer(g - GAP, b.nx, b.ny);
        if (g > 10 && g < GAP + reach) { offer(-along(b, a.b), b.ux, b.uy); offer(b.len - along(b, a.a), b.ux, b.uy); }
      }
      if (!best) break;
      pos = { x: pos.x + best[0] * best[1], y: pos.y + best[0] * best[2] }; first = [best[1], best[2]];
    }
    return { x: Math.round(pos.x * 10) / 10, y: Math.round(pos.y * 10) / 10, to: r.pos.to };
  }
  // 3D ve ev çizimi için: evdeki yerine taşınmış kopyalar, komşudan gelen boşluklarla
  function world(rooms) {
    return rooms.map(r => { const c = moved(r); c.ghosts = rooms.flatMap(q => q === r ? [] : through(q, r).filter(l => !l.twin).map(l => l.ghost)); c.ghosts = c.ghosts.filter((g, i) => !c.ghosts.some((h, j) => j < i && h.wall === g.wall && Math.abs(h.at - g.at) < (h.len + g.len) / 2)); return c; });
  }
  function neighbours(rooms, id) { const r = rooms.find(q => q.id === id); return rooms.filter(q => q !== r && touching(r, q)).map(q => ({ room: q, linked: linked(r, q) })); }
  // İki komşunun arasına kapı aç. clear: iki yanı da eşyasız mı
  function connect(rooms, id, other, st = 'normal') {
    const a = rooms.find(q => q.id === id), b = rooms.find(q => q.id === other), len = R.STYLES.door[st][1], back = through(b, a).map(l => l.ghost); let spare = null;
    for (const s of shared(a, b).sort((x, y) => (y.to - y.from) - (x.to - x.from))) {
      const wall = a.pts[s.i].id, taken = a.openings.concat(back).filter(o => o.wall === wall), lo = Math.max(s.from, 5) + len / 2 + 5, hi = Math.min(s.to, R.wall(a.pts, s.i).len - 5) - len / 2 - 5, mid = (lo + hi) / 2;
      for (let d = 0; lo <= hi && d <= (hi - lo) / 2 + 9; d += 10) for (const at of [mid + d, mid - d]) {
        const q = Math.max(lo, Math.min(hi, at)), w = R.wall(a.pts, s.i), x = w.a.x + w.ux * q, y = w.a.y + w.uy * q;
        if (taken.some(o => Math.abs(o.at - q) < (o.len + len) / 2 + 4)) continue;
        // Kapının önü iki odada da boş olsun; boş yer yoksa ilk uygun yere razı ol
        const p = { x: x + a.pos.x, y: y + a.pos.y };
        const o = { id: R.uid('a'), k: 'door', st, wall, at: q, len };
        if (!blocked(a, p, w, w.nx, w.ny, len) && !blocked(b, p, w, -w.nx, -w.ny, len)) { a.openings.push(o); return { door: o, clear: true }; }
        spare = spare || o;
      }
    }
    if (!spare) return null; a.openings.push(spare); return { door: spare, clear: false };
  }
  // Odayı saat yönünde 90 derece çevir
  function turn(room) {
    const r = R.clone(room), b = R.bounds(r.pts), f = q => { const x = q.x - b.cx, y = q.y - b.cy; q.x = Math.round((b.cx - y) * 10) / 10; q.y = Math.round((b.cy + x) * 10) / 10; };
    r.pts.forEach(f); r.items.forEach(i => { f(i); i.r = R.mod(i.r + 90, 360); });
    return r;
  }

  // Örnek ev: salonun yanına koridor, mutfak, yatak odası ve banyo. Eşya: [tür, duvar, duvardaki yeri, ek] ya da [tür, x, y, ek]
  function sample() {
    const make = (name, w, h, pos, look, list, openings) => {
      const r = Object.assign(R.fromShape('rect', w, h, name), look, { pos }); r.openings = openings.map(([k, st, i, at, len, more]) => ({ id: R.uid('a'), k, st, wall: r.pts[i].id, at, len, on: true, lv: 100, ...more }));
      list.forEach(([k, a, b, more]) => {
        const it = { ...R.makeItem(k, 0, 0), ...more };
        if (R.KINDS[k].wall) { const q = R.wall(r.pts, a); Object.assign(it, { x: q.a.x + q.ux * b + q.nx * (it.d / 2 + 1), y: q.a.y + q.uy * b + q.ny * (it.d / 2 + 1), r: R.mod(Math.round(Math.atan2(q.uy, q.ux) * 180 / Math.PI), 360) }); }
        else Object.assign(it, { x: a, y: b });
        r.items.push(it);
      });
      return r;
    };
    const curtain = { curtain: true };
    return [
      make('Koridor', 370, 140, { x: 0, y: 494 }, { floor: 'wood', paint: '#ecd9c6' }, [['shoes', 2, 180, {}], ['mirror', 0, 100, {}], ['ceiling', 185, 70, {}], ['motion', 0, 330, {}], ['smoke', 100, 70, {}]], [['door', 'normal', 2, 315, 90, { c2: '#2f4a5c', flip: true }]]),
      make('Mutfak', 360, 290, { x: 394, y: 334 }, { floor: 'check', paint: '#f4f2ec' }, [['counter', 1, 121, { c1: '#4f7d5a' }], ['upper', 1, 121, { c1: '#4f7d5a' }], ['fridge', 2, 110, {}], ['kettle', 325, 118, { r: 90 }], ['table2', 135, 190, { w: 90, d: 90 }], ['chair', 65, 190, { r: 270 }], ['chair', 205, 190, { r: 90 }], ['pendant', 135, 190, { c1: '#c4532d' }], ['bin', 22, 265, {}]], [['door', 'arch', 0, 84, 110], ['window', 'normal', 2, 240, 110]]),
      make('Yatak odası', 420, 360, { x: -444, y: 494 }, { floor: 'herring', paint: '#d9cfe0' }, [['rug', 225, 180, { w: 240, d: 190, c1: '#7f93b8', c2: '#dfe6ee' }], ['bed2', 3, 180, {}], ['night', 3, 72, {}], ['night', 3, 288, {}], ['tablelamp', 22, 72, {}], ['tablelamp', 22, 288, {}], ['closet', 1, 255, {}], ['vanity', 2, 120, {}], ['pouf', 300, 285, {}], ['ceiling', 225, 180, {}], ['painting', 3, 180, { up: 150 }]], [['door', 'normal', 1, 70, 90], ['window', 'tall', 0, 210, 160, { ...curtain, cc: '#7f93b8' }]]),
      make('Banyo', 270, 230, { x: 130, y: 658 }, { floor: 'marble', skin: 'tiles', paint: '#cfe0e6' }, [['tub', 2, 100, {}], ['toilet', 3, 160, {}], ['sink', 1, 75, {}], ['washer', 3, 90, {}], ['towel', 1, 190, {}], ['ceiling', 135, 115, {}], ['rug2', 140, 110, { w: 70, d: 70 }]], [['door', 'normal', 0, 170, 80], ['window', 'band', 2, 100, 90]])
    ];
  }
  // Örnek evi kur: salon ilk hâlindeyse hazır plan, değilse odaları kendin diz. Bağlı olmayan komşuların arasına kapı aç
  function furnish(rooms) {
    const shape = r => JSON.stringify(r.pts.map(p => [p.x, p.y])), base = rooms[0], ready = shape(base) === shape(R.sample()); base.pos = base.pos || { x: 0, y: 0 };
    rooms.slice(1).forEach(r => { if (ready && r.pos) r.pos = { x: r.pos.x + base.pos.x, y: r.pos.y + base.pos.y }; else delete r.pos; });
    arrange(rooms);
    const seen = new Set([base.id]);
    for (let go = true; go;) { go = false; for (const r of rooms) if (!seen.has(r.id)) { const near = neighbours(rooms, r.id).filter(q => seen.has(q.room.id)), n = near.find(q => q.linked) || near[0]; if (n && (n.linked || connect(rooms, r.id, n.room.id))) { seen.add(r.id); go = true; } } }
    return rooms;
  }
  return { GAP, arrange, snap, world, overlap, shared, neighbours, linked, connect, turn, moved, sample, furnish, free, blocked };
})();
if (typeof module !== 'undefined') module.exports = House;

// Evin çevresi: apartman katı (bina, sokaklar, şehir) ve müstakil ev (çatı, bahçe, çit, yol).
// layout() yerleşimi hesaplar (metre), draw() 3D parçaları üretir, svg() 2D planın altına çizer.
// Yerel eksen: v evin giriş kapısının baktığı yön, u ona dik. Kapı yoksa ön taraf planın altıdır.
const Around = (() => {
  const R = typeof Room !== 'undefined' ? Room : require('./model.js');
  const THICK = 12, CELL = 2.6, STORY = 3, GRASS = '#7ba05f', CLAY = '#d8d4cb', EAVE = .5, SLOPE = .46;
  const TYPES = [['none', 'Yalnız ev'], ['flat', 'Apartman'], ['house', 'Müstakil']];
  const WALL = { flat: '#e3d9c6', house: '#f1ece0' }, ROOF = '#a9523a', MAX = 12;
  const int = (n, a, b, d) => Number.isFinite(+n) ? Math.max(a, Math.min(b, Math.round(+n))) : d, color = (c, d) => /^#[0-9a-f]{6}$/i.test(c) ? c : d;
  // Kayıttan gelen değeri denetle; tanınmıyorsa çevre yok
  function clean(s) {
    if (!s || !WALL[s.type]) return null; const wall = color(s.siteWall, WALL[s.type]);
    if (s.type === 'house') return { type: 'house', siteWall: wall, siteRoof: color(s.siteRoof, ROOF) };
    const floors = int(s.floors, 2, MAX, 6); return { type: 'flat', siteWall: wall, floors, floor: int(s.floor, 0, floors - 1, Math.min(3, floors - 1)) };
  }
  const start = type => clean({ type }), floorName = n => n ? n + '. kat' : 'Zemin kat';

  // rooms: House.world çıktısı (evdeki yerlerinde, santimetre)
  const inside = (rooms, x, y) => rooms.some(r => R.inside(r.pts, x, y));
  // Dışarı bakan kapı ve pencereler: duvarın öbür yanında oda yok
  function outer(rooms, k) {
    return rooms.flatMap(r => r.openings.filter(o => o.k === k).map(o => {
      const w = R.wall(r.pts, r.pts.findIndex(p => p.id === o.wall)), x = w.a.x + w.ux * o.at, y = w.a.y + w.uy * o.at, [y0, y1] = R.hole(o, r.height);
      return [35, 120, 300].some(d => inside(rooms, x - w.nx * d, y - w.ny * d)) ? null : { x: (x - w.nx * THICK) / 100, z: (y - w.ny * THICK) / 100, nx: -w.nx, nz: -w.ny, len: o.len / 100, y0: y0 / 100, y1: y1 / 100 };
    })).filter(Boolean);
  }
  function layout(site, rooms) {
    const outs = rooms.map(r => R.outline(r.pts, THICK).map(p => ({ x: p.x / 100, z: p.y / 100 }))), xs = outs.flat().map(p => p.x), zs = outs.flat().map(p => p.z);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, door = outer(rooms, 'door')[0] || null;
    const V = !door ? [0, 1] : Math.abs(door.nx) > Math.abs(door.nz) ? [Math.sign(door.nx), 0] : [0, Math.sign(door.nz)], U = [V[1], -V[0]];
    const hu = (U[0] ? x1 - x0 : z1 - z0) / 2, hv = (V[0] ? x1 - x0 : z1 - z0) / 2, at = (u, v) => [cx + U[0] * u + V[0] * v, cz + U[1] * u + V[1] * v];
    const rect = (u0, u1, v0, v1) => { const [a, b] = at(u0, v0), [c, d] = at(u1, v1); return [Math.min(a, c), Math.max(a, c), Math.min(b, d), Math.max(b, d)]; };
    const du = door ? (door.x - cx) * U[0] + (door.z - cz) * U[1] : 0, dv = door ? (door.x - cx) * V[0] + (door.z - cz) * V[1] : hv, H = Math.max(...rooms.map(r => r.height)) / 100;
    const L = { site, rooms, outs, box: [x0, x1, z0, z1], cx, cz, U, V, hu, hv, at, rect, door, du, dv, H };
    if (site.type === 'house') {
      const side = 4.6, front = hv + 6.5, back = -hv - 7, s = du > 0 ? -1 : 1, near = s * (hu + .7), far = s * (hu + 3.8);
      Object.assign(L, { gy: -.14, lot: rect(-hu - side, hu + side, back, front), edge: { u: hu + side, front, back }, walk: door ? rect(du - .65, du + .65, dv, front) : null, drive: rect(Math.min(near, far), Math.max(near, far), hv - 4.5, front), park: { s, u: (near + far) / 2 }, patio: rect(-Math.min(2.3, hu), Math.min(2.3, hu), -hv - 3.3, -hv - .15), road: [front + 1.8, front + 8.3] });
      // Panelin bahçe cihazları için yerler: lamba yolda, kamera kapı yanında, ötekiler arka bahçede
      L.posts = (door ? [[du - 1, hv + 1.6], [du + 1, hv + 3.4], [du - 1, hv + 5.2]] : [[-2, hv + 2], [2, hv + 2]]).map(p => at(...p));
      L.camera = at(Math.max(-hu + .2, Math.min(hu - .2, du - 1.1)), hv + .1); L.back = at(-hu * .55, -hv - 5);
    } else {
      const story = Math.max(STORY, H + .3), gy = -site.floor * story - .14, turn = v => 2 * hv + 3 - v, wide = 2 * (door ? hv * 2 + 1.5 : hv);
      const wins = outer(rooms, 'window').filter(w => Math.min(Math.abs(w.x - x0), Math.abs(w.x - x1)) < .4 && Math.abs(w.nx) > .9 || Math.min(Math.abs(w.z - z0), Math.abs(w.z - z1)) < .4 && Math.abs(w.nz) > .9);
      const mirror = (x, z) => { const u = (x - cx) * U[0] + (z - cz) * U[1], v = (x - cx) * V[0] + (z - cz) * V[1]; return at(u, turn(v)); };
      const twins = door ? wins.map(w => { const [x, z] = mirror(w.x, w.z), n = w.nx * V[0] + w.nz * V[1]; return { ...w, x, z, nx: w.nx - 2 * n * V[0], nz: w.nz - 2 * n * V[1] }; }) : [];
      // Sokaklar pencere gözüne (CELL) oturur ki komşu binaların pencereleri kenarda kesilmesin
      const mid = at(0, door ? hv + 1.5 : 0).map(q => Math.round(q / CELL) * CELL), size = Math.max(16, Math.ceil((Math.max(wide, hu * 2) + 9) / CELL / 2) * 2);
      Object.assign(L, { story, gy, top: (site.floors - site.floor) * story - .14, wins, twins, mirror, core: door ? rect(Math.max(-hu, du - 1.7), Math.min(hu, du + 1.7), hv, hv + 3) : null, twin: door ? rect(-hu, hu, hv + 3, hv * 3 + 3) : null, mid, block: size, pitch: (size + 5) * CELL });
    }
    return L;
  }

  // --- 3D ---
  // tools: { Mesh yüzeyi mesh, glass, Pen, hex, crown(), part(ad, çiz, engel) }. engel: kamerayla ev arasına girerse çizilmeyecek kütle
  function draw(L, t) {
    let seed = 7;
    const { mesh, hex, part } = t, { gy, at, rect } = L, closed = t.closed, site = L.site;
    const box = (r, y0, y1, col, m = 0, cap = col) => mesh.prism([[r[0], r[2]], [r[1], r[2]], [r[1], r[3]], [r[0], r[3]]], y0, y1, hex(col), m, hex(cap));
    const flat = (r, y, col, m) => { mesh.used.add(m); mesh.quad([r[0], y, r[2]], [r[1], y, r[2]], [r[1], y, r[3]], [r[0], y, r[3]], hex(col), m, [0, y - 9, 0]); };
    // Duvara yapışık dikdörtgen: pencere, kapı. out: duvardan taşma
    const plate = (w, half, y0, y1, out, col, m = 0) => { const x = Math.abs(w.nz) * half, z = Math.abs(w.nx) * half; box([w.x - x + Math.min(0, w.nx * out), w.x + x + Math.max(0, w.nx * out), w.z - z + Math.min(0, w.nz * out), w.z + z + Math.max(0, w.nz * out)], y0, y1, col, m); };
    const glass = () => rnd() > .5 ? '#3a4654' : '#33404f'; // açık tonlu camın ışığı gece yanar
    const solid = r => ({ x: (r[0] + r[1]) / 2, z: (r[2] + r[3]) / 2, r: Math.hypot(r[1] - r[0], r[3] - r[2]) / 2 });
    const rnd = () => (seed = (seed * 16807 + 11) % 2147483647) / 2147483647, pick = a => a[Math.floor(rnd() * a.length)];
    const tree = (x, z, y, s, i, lots, groups) => part('tree', () => { const p = new t.Pen(mesh, { x: x * 100, y: z * 100, r: i * 40 }, y * 100, false); p.cone(0, 0, 0, 12 * s, 6 * s, 165 * s, '#5d4a3a', 0, 7); t.crown(x, y + 2.05 * s, z, 1.35 * s, i, hex(pick(['#557f45', '#66904c', '#4a7343', '#6f9a4a'])), lots, groups); }, { x, z, r: 1.6 * s, top: y + 3.9 * s });
    const car = (x, z, r, y, col) => { const p = new t.Pen(mesh, { x: x * 100, y: z * 100, r }, y * 100, false), q = new t.Pen(mesh, { x: x * 100, y: z * 100, r: r + 90 }, y * 100, false); p.soft(0, 26, 0, 176, 52, 420, 15, col + '@31'); p.soft(0, 70, 12, 152, 52, 225, 20, '#1b222c@31'); p.soft(0, 116, 14, 132, 8, 150, 4, col + '@31'); for (const a of [-128, 128]) for (const b of [-90, 68]) q.disc(a, 32, b, 32, 22, '#1c1e22', 0, 14); for (const e of [-1, 1]) { p.box(e * 62, 50, -209, 30, 11, 3, '#eef3ff'); p.box(e * 62, 52, 209, 30, 9, 3, '#b3261e'); } };
    const PAINTS = ['#b9bec6', '#2f3a4a', '#8c2f3f', '#e9e7e1', '#3d6a8a', '#23262c'];

    part('sky', () => { const e = 300, c = [[-e, -e], [e, -e], [e, e], [-e, e]].map(([x, z]) => [x + L.cx, z + L.cz]), w = [1, 1, 1]; mesh.used.add(32); c.forEach(([x, z], i) => { const [u, v] = c[(i + 1) % 4]; mesh.quad([x, gy - 3, z], [u, gy - 3, v], [u, 200, v], [x, 200, z], w, 32); }); mesh.quad(...c.map(([x, z]) => [x, 200, z]), w, 32); });
    // Tek odaya bakarken evin geri kalanı sade zemin olarak görünür
    if (t.alone) part('rest', () => L.rooms.forEach((r, i) => { if (r.id !== t.alone) t.fill(L.outs[i], -.02, CLAY); }));

    if (site.type === 'house') {
      const { edge: E, hu, hv, du, H } = L, wide = 160;
      part('ground', () => {
        flat([L.cx - 300, L.cx + 300, L.cz - 300, L.cz + 300], gy, GRASS, 20);
        flat(rect(-wide, wide, L.road[0] - 1.8, L.road[0]), gy + .05, '#c3c0b8', 7); flat(rect(-wide, wide, L.road[0], L.road[1]), gy + .025, '#5e6268', 7); flat(rect(-wide, wide, L.road[1], L.road[1] + 1.8), gy + .05, '#c3c0b8', 7);
        for (let u = -90; u < 90; u += 6) flat(rect(u, u + 3, (L.road[0] + L.road[1]) / 2 - .07, (L.road[0] + L.road[1]) / 2 + .07), gy + .045, '#eceae4', 0);
        if (L.walk) flat(L.walk, gy + .05, '#cfc8ba', 2); flat(L.drive, gy + .04, '#a9a59c', 7); box(L.patio, gy, gy + .1, '#a97c55', 12);
      });
      // Çit: iki yatay lata, dikmeler. Yol ve araç girişinde açık
      part('fence', () => {
        const gaps = [[du - .75, du + .75, L.walk], [L.park.u - 1.6, L.park.u + 1.6, true]].filter(g => g[2]);
        const line = (u0, u1, v, up) => { const put = (a, b, y0, y1, d) => box(up ? rect(v - d, v + d, a, b) : rect(a, b, v - d, v + d), gy + y0, gy + y1, '#f4f1ea'); if (u1 - u0 < .3) return; put(u0, u1, .28, .35, .015); put(u0, u1, .72, .79, .015); const n = Math.round((u1 - u0) / .19); for (let i = 0; i <= n; i++) { const c = u0 + (u1 - u0) * i / n, post = i % 10 === 0 || i === n; put(c - (post ? .05 : .035), c + (post ? .05 : .035), 0, post ? 1.05 : .92, post ? .05 : .03); } };
        let a = -E.u; for (const [g0, g1] of gaps.sort((p, q) => p[0] - q[0])) { line(a, g0, E.front); a = g1; } line(a, E.u, E.front); line(-E.u, E.u, E.back); line(E.back, E.front, -E.u, true); line(E.back, E.front, E.u, true);
      });
      part('yard', () => {
        const put = (k, u, v, r) => { const d = R.KINDS[k], [x, z] = at(u, v); d.draw(new t.Pen(mesh, { x: x * 100, y: z * 100, r }, (gy + .1) * 100, false, t.glass), d.w, d.d, d.h, { on: false, lv: 0 }, d.c); }, ang = Math.atan2(L.V[0], L.V[1]) * -180 / Math.PI;
        const m = Math.min(0, hu - 2.3); put('gtable', 0, -hv - 1.8, ang); for (const e of [-1, 1]) put('gchair', e * .95, -hv - 1.8, ang - e * 90);
        if (hu > 3.2) { put('bbq', 1.75 + m, -hv - .7, ang + 180); }
        car(...at(L.park.u, hv - .6), ang, gy + .04, '#3d6a8a');
        L.posts.forEach(([x, z]) => { const p = new t.Pen(mesh, { x: x * 100, y: z * 100, r: 0 }, gy * 100, false); p.cone(0, 0, 0, 3, 3, 62, '#2c3038', 29, 10); p.cone(0, 62, 0, 7, 7, 13, t.lamps ? '#ffdf9e' : '#d9dbe0', t.lamps ? 4 : 0, 12); p.cone(0, 75, 0, 9, 2, 5, '#2c3038', 29, 12); });
        if (t.mower) { const [x, z] = L.back, p = new t.Pen(mesh, { x: x * 100, y: z * 100, r: 25 }, gy * 100, false); p.soft(0, 6, 0, 46, 20, 64, 9, '#4f7d5a@31'); p.soft(0, 24, 6, 26, 7, 30, 3, '#23272f@31'); }
      });
      const S = L.park.s; [[-S * (E.u - 1.9), E.front - 2, 1], [-S * (E.u - 1.8), E.back + 2, 1.25], [S * (E.u - 1.8), E.back + 2.1, 1.1], [-S * (E.u - 1.5), -hv * .1, .8], [hu * .35, E.back + 1.6, .9]].forEach(([u, v, s], i) => tree(...at(u, v), gy, s, i + 1));
      part('bush', () => { for (let i = 0, u = -hu + .6; u < hu - .3; u += 1.15, i++) { if (Math.abs(u - du) < 1.5) continue; const [x, z] = at(u, hv + .55); t.crown(x, gy + .3, z, .34, i + 20, hex(pick(['#5c8748', '#4a7343', '#7a9a55'])), 60, 5); } });
      // Komşu evler: yanlarda, arkada ve yolun karşısında
      const cottage = (u, v, w, d, i) => { const r = rect(u - w / 2, u + w / 2, v - d / 2, v + d / 2), h = 2.9, long = r[1] - r[0] > r[3] - r[2], wall = pick(['#efe7d8', '#d9cbb2', '#e6e8e6', '#e3cdbb']), roof = pick(['#a9523a', '#7a4a3a', '#5d6169', '#8f4b3a']);
        part('near', () => {
          box(r, gy, gy + h, wall); const e = .45, [a, b, c, f] = [r[0] - e, r[1] + e, r[2] - e, r[3] + e], y = gy + h - .05, top = y + (long ? f - c : b - a) * .27, q = hex(roof), m = long ? (c + f) / 2 : (a + b) / 2, low = [(a + b) / 2, gy, (c + f) / 2]; mesh.used.add(34);
          if (long) { mesh.quad([a, y, c], [b, y, c], [b, top, m], [a, top, m], q, 34, low); mesh.quad([a, y, f], [b, y, f], [b, top, m], [a, top, m], q, 34, low); for (const x of [r[0], r[1]]) mesh.tri([x, y, r[2]], [x, y, r[3]], [x, top - .12, m], [x === r[0] ? -1 : 1, 0, 0], hex(wall), 0); }
          else { mesh.quad([a, y, c], [a, y, f], [m, top, f], [m, top, c], q, 34, low); mesh.quad([b, y, c], [b, y, f], [m, top, f], [m, top, c], q, 34, low); for (const z of [r[2], r[3]]) mesh.tri([r[0], y, z], [r[1], y, z], [m, top - .12, z], [0, 0, z === r[2] ? -1 : 1], hex(wall), 0); }
          for (const [nx, nz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const len = nx ? r[3] - r[2] : r[1] - r[0]; for (const k of [-.27, .27]) { const o = { nx, nz, x: nx ? (nx > 0 ? r[1] : r[0]) : (r[0] + r[1]) / 2 + len * k, z: nz ? (nz > 0 ? r[3] : r[2]) : (r[2] + r[3]) / 2 + len * k }; plate(o, .68, gy + .95, gy + 2.2, .03, '#f7f7f5'); plate(o, .6, gy + 1.03, gy + 2.12, .045, glass(), 36); } }
        }, { ...solid(r), top: gy + 6 });
      };
      const step = Math.max(17, E.u * 2 + 3); for (const e of [-1, 1]) for (const k of [1, 2, 3]) cottage(e * (E.u + 8 + (k - 1) * step), rnd() * 2 - 1, 9 + rnd() * 2, 8 + rnd() * 1.5);
      for (let k = -3; k <= 3; k++) { cottage(k * step + 5, L.road[1] + 1.8 + 9, 9 + rnd() * 2.5, 8 + rnd()); cottage(k * step - 4, E.back - 11, 9 + rnd() * 2.5, 8 + rnd()); }
      for (let i = 0; i < 9; i++) tree(...at((i - 4) * 9.5 + 3, L.road[1] + 2.9), gy, .85 + rnd() * .3, i + 40, 70, 6);
      for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, d = 48 + rnd() * 34; tree(L.cx + Math.cos(a) * d, L.cz + Math.sin(a) * d, gy, 1.3 + rnd() * .8, i + 60, 40, 5); }
      part('cars', () => { car(...at(-S * 9, L.road[0] + 1.2), 90 + Math.atan2(L.V[0], L.V[1]) * -180 / Math.PI, gy + .03, '#8c2f3f'); car(...at(S * 16, L.road[1] - 1.2), 270 + Math.atan2(L.V[0], L.V[1]) * -180 / Math.PI, gy + .03, '#b9bec6'); });
      if (closed) part('roof', () => roof(L, t));
      return;
    }

    // --- Apartman ---
    const { story, top, core, twin, block, pitch, mid, H } = L, wall = site.siteWall, half = block * CELL / 2, own = L.box, base = '#8d877c', street = 5 * CELL;
    // levels: hangi katlara pencere konur
    const windows = (list, levels) => levels.forEach(n => { const y = (n - site.floor) * story; list.forEach(w => { plate(w, w.len / 2 + .05, y + w.y0 - .05, y + w.y1 + .05, .03, '#f4f3ef'); plate(w, w.len / 2 - .02, y + w.y0 + .03, y + w.y1 - .03, .045, glass(), 36); }); });
    const span = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i), bands = (r, levels) => levels.forEach(n => { const y = (n - site.floor) * story - .14; box([r[0] - .05, r[1] + .05, r[2] - .05, r[3] + .05], y - .1, y + .08, '#f4f0e6'); });
    part('building', () => {
      const F = site.floor, all = closed ? site.floors : F, cap = closed ? wall : '#bdb8ac';
      if (F) { box(own, gy, -.13, wall, 0, '#bdb8ac'); windows(L.wins, span(0, F)); bands(own, span(1, F)); box([own[0] - .06, own[1] + .06, own[2] - .06, own[3] + .06], gy, gy + .7, base); }
      if (closed) { box(own, H, top, wall); windows(L.wins, span(F + 1, site.floors)); bands(own, span(F + 1, site.floors)); const s = [own[0] - .09, own[1] + .09, own[2] - .09, own[3] + .09]; box(s, -.26, -.06, '#2350d8'); box(s, H - .02, H + .18, '#2350d8'); }
      if (twin) {
        const y = closed ? top : -.13; if (y > gy + .02) { box(twin, gy, y, wall, 0, cap); box(core, gy, y, '#cfc7b6', 0, cap); windows(L.twins, span(0, all)); bands(twin, span(1, all)); box([twin[0] - .06, twin[1] + .06, twin[2] - .06, twin[3] + .06], gy, gy + .7, base); }
        // Bina girişi: merdiven boşluğunun yan yüzünde
        if (closed || F) { const [x, z] = at(Math.min(L.hu, L.du + 1.7), L.hv + 1.5), w = { x, z, nx: L.U[0], nz: L.U[1] }; plate(w, .95, gy, gy + 2.35, .05, '#f4f3ef'); plate(w, .85, gy, gy + 2.25, .07, glass(), 36); plate(w, 1.3, gy + 2.5, gy + 2.62, 1.2, '#5e6268'); }
      }
      if (closed) for (const r of [own, twin].filter(Boolean)) {
        const p = .16; for (const q of [[r[0], r[1], r[2], r[2] + p], [r[0], r[1], r[3] - p, r[3]], [r[0], r[0] + p, r[2], r[3]], [r[1] - p, r[1], r[2], r[3]]]) box(q, top, top + .7, wall, 0, '#f4f0e6'); flat([r[0], r[1], r[2], r[3]], top + .02, '#9a958b', 7);
        for (const k of [-1, 1]) { const x = (r[0] + r[1]) / 2 + k * 2, z = (r[2] + r[3]) / 2, pen = new t.Pen(mesh, { x: x * 100, y: z * 100, r: 0 }, top * 100, false); pen.box(0, 40, 0, 190, 6, 100, '#1d2f55@31'); pen.box(0, 0, 30, 180, 40, 4, '#8a9099'); pen.soft(0, 62, -62, 200, 46, 46, 20, '#e9ecef@31'); pen.box(0, 0, -62, 150, 62, 6, '#8a9099'); }
      }
      if (closed && core) box(core, top, top + 2.3, '#d8cfbd', 0, '#8d877c');
    });
    // Kesit görünümünde komşu daire ve merdiven: sade, renksiz
    if (twin && t.house && !closed) part('twin', () => {
      const c = hex(CLAY), cap = hex('#a7a298'), top = Math.min(1.12, H), P = p => L.mirror(p.x / 100, p.y / 100); box(core, -.13, -.01, '#c4c0b6'); L.outs.forEach(o => t.fill(o.map(p => { const [x, z] = L.mirror(p.x, p.z); return { x, z }; }), -.01, CLAY));
      L.rooms.forEach((r, k) => { const out = R.outline(r.pts, THICK), n = r.pts.length; R.walls(r.pts).forEach((w, i) => { const j = (i + 1) % n, f = (s, d) => ({ x: w.a.x + w.ux * s - w.nx * d, y: w.a.y + w.uy * s - w.ny * d }), far = s => s <= 0 ? out[i] : s >= w.len ? out[j] : f(s, THICK); let s = 0; const put = (a, b) => b - a > 1 && mesh.prism([f(a, 0), f(b, 0), far(b), far(a)].map(P), -.01, top, c, 0, cap); for (const o of r.openings.concat(r.ghosts || []).filter(o => o.wall === w.a.id && o.k === 'door').sort((a, b) => a.at - b.at)) { put(s, o.at - o.len / 2); s = o.at + o.len / 2; } put(s, w.len); }); });
      // Merdiven basamakları ve asansör
      const [u0, u1] = [Math.max(-L.hu, L.du - 1.7), Math.min(L.hu, L.du + 1.7)], s = L.du + .55 < u1 - .9 ? 1 : -1, e = s > 0 ? u1 : u0; for (let i = 0; i < 7; i++) box(rect(Math.min(e, e - s * .95), Math.max(e, e - s * .95), L.hv + .35 + i * .3, L.hv + .65 + i * .3), -.01, .12 + i * .15, '#b7b2a7');
    });
    part('street', () => {
      flat([L.cx - 300, L.cx + 300, L.cz - 300, L.cz + 300], gy, '#565a61', 7);
      for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const x = mid[0] + i * pitch, z = mid[1] + j * pitch; box([x - half, x + half, z - half, z + half], gy, gy + .06, '#b5b1a8', 7); }
      flat([mid[0] - half + 2.2, mid[0] + half - 2.2, mid[1] - half + 2.2, mid[1] + half - 2.2], gy + .09, GRASS, 20);
      if (twin) { const r = rect(L.du + 1.7, L.hu + 60, L.hv + .5, L.hv + 2.5), q = [Math.max(r[0], mid[0] - half), Math.min(r[1], mid[0] + half), Math.max(r[2], mid[1] - half), Math.min(r[3], mid[1] + half)]; if (q[1] > q[0] && q[3] > q[2]) flat(q, gy + .11, '#cfc8ba', 2); }
      for (let i = -2; i <= 1; i++) for (let k = -26; k < 26; k++) { const a = mid[0] + (i + .5) * pitch, b = mid[1] + k * 5; if (Math.abs(((b - mid[1]) / pitch + 100.5) % 1 - .5) * pitch < half) flat([a - .07, a + .07, b, b + 2.4], gy + .02, '#e4e2dc', 0); const c = mid[1] + (i + .5) * pitch, d = mid[0] + k * 5; if (Math.abs(((d - mid[0]) / pitch + 100.5) % 1 - .5) * pitch < half) flat([d, d + 2.4, c - .07, c + .07], gy + .02, '#e4e2dc', 0); }
    });
    // Şehir: her adada dört bina. Yakındakiler ayrı parçadır, kamerayla evin arasına girince çizilmez
    const PALE = ['#d9cdb8', '#cbb8a0', '#c9cdd0', '#b7bcc2', '#dcd4c6', '#c7a68c', '#a9b0b6', '#e2dccf'], n = Math.floor((block - 2) / 2), tall = r => { const b = r < 1.5 ? 2 + Math.floor(rnd() * Math.max(3, Math.min(6, site.floor + 1))) : 3 + Math.floor(rnd() * 8); return r > 2.2 && rnd() > .84 ? b + 8 + Math.floor(rnd() * 9) : b; };
    const tower = (x, z, w, d, k) => { const col = pick(PALE), y = gy + k * 3 + .4; box([x, x + w * CELL, z, z + d * CELL], gy, y, col, 35, '#8f8b82'); if (rnd() > .35) box([x + CELL, x + CELL * 2.2, z + CELL, z + CELL * 2.1], y, y + 1.9, '#a7a298'); };
    const far = [];
    for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { if (!i && !j) continue; const ring = Math.hypot(i, j); for (const a of [0, 1]) for (const b of [0, 1]) { const w = n - Math.floor(rnd() * 3), d = n - Math.floor(rnd() * 3), x = mid[0] + i * pitch + (a ? half - (w + .5) * CELL : -half + .5 * CELL), z = mid[1] + j * pitch + (b ? half - (d + .5) * CELL : -half + .5 * CELL), k = tall(ring), sx = Math.round(x / CELL) * CELL, sz = Math.round(z / CELL) * CELL; if (ring < 1.5) part('near', () => tower(sx, sz, w, d, k), { ...solid([sx, sx + w * CELL, sz, sz + d * CELL]), top: gy + k * 3 + 2.4 }); else far.push([sx, sz, w, d, k]); } }
    part('city', () => far.forEach(b => tower(...b)));
    for (let i = 0; i < 16; i++) { const e = i % 4, k = (Math.floor(i / 4) + .5) / 4 * 2 - 1, o = half - 1.2, x = mid[0] + (e === 0 ? -o : e === 1 ? o : k * o), z = mid[1] + (e === 2 ? -o : e === 3 ? o : k * o); tree(x, z, gy + .06, 1 + rnd() * .35, i + 3, 80, 6); }
    part('cars', () => { for (let i = 0; i < 18; i++) { const along = i % 2, lane = (rnd() > .5 ? .5 : -.5) * pitch, off = (rnd() > .5 ? 1 : -1), k = (rnd() - .5) * pitch * 1.6, a = mid[along ? 1 : 0] + lane + off * (street / 2 - 1.3), b = mid[along ? 0 : 1] + k; car(along ? b : a, along ? a : b, (along ? 90 : 0) + (off > 0 ? 180 : 0), gy, pick(PAINTS)); } });
  }

  // Çatı: her noktanın yüksekliği saçağa uzaklığıyla artar. Dikdörtgen evde tam kırma çatı çıkar, girintili evde vadileri kendiliğinden oluşur
  function roof(L, t) {
    const [x0, x1, z0, z1] = L.box, step = Math.max(.25, Math.hypot(x1 - x0, z1 - z0) / 110), nx = Math.ceil((x1 - x0 + EAVE * 2) / step), nz = Math.ceil((z1 - z0 + EAVE * 2) / step), ox = (x0 + x1 - nx * step) / 2, oz = (z0 + z1 - nz * step) / 2, polys = L.outs.map(o => o.map(p => ({ x: p.x, y: p.z })));
    const pad = Math.round(EAVE / step), core = Array.from({ length: nx * nz }, (_, i) => { const x = ox + (i % nx + .5) * step, y = oz + (Math.floor(i / nx) + .5) * step; return polys.some(p => R.inside(p, x, y)); });
    const has = (i, j) => { for (let a = Math.max(0, i - pad); a <= Math.min(nx - 1, i + pad); a++) for (let b = Math.max(0, j - pad); b <= Math.min(nz - 1, j + pad); b++) if (core[b * nx + a]) return true; return false; }, cells = Array.from({ length: nx * nz }, (_, i) => has(i % nx, Math.floor(i / nx))), on = (i, j) => i >= 0 && j >= 0 && i < nx && j < nz && cells[j * nx + i];
    const W = nx + 1, dist = new Array(W * (nz + 1)).fill(-1); let list = [];
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) if (!(on(i, j) && on(i - 1, j) && on(i, j - 1) && on(i - 1, j - 1))) { dist[j * W + i] = 0; list.push([i, j]); }
    while (list.length) { const next = []; for (const [i, j] of list) for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const p = i + a, q = j + b; if (p >= 0 && q >= 0 && p <= nx && q <= nz && dist[q * W + p] < 0) { dist[q * W + p] = dist[j * W + i] + 1; next.push([p, q]); } } list = next; }
    const { mesh, hex } = t, base = L.H + .02, col = hex(L.site.siteRoof), white = hex('#f4f1ea'), h = (i, j) => dist[j * W + i] * step * SLOPE, at = (i, j) => [ox + i * step, base + h(i, j), oz + j * step], low = (i, j, y) => [ox + i * step, base + y, oz + j * step]; let peak = [0, 0, -1];
    const face = (a, b, c) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) * (n[1] < 0 ? -1 : 1) || 1; mesh.tri(a, b, c, n.map(q => q / l), col, 34); };
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      if (!on(i, j)) continue; const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1); if (h(i, j) > peak[2]) peak = [i, j, h(i, j)];
      if (Math.abs(a[1] - c[1]) >= Math.abs(b[1] - d[1])) { face(a, b, c); face(a, c, d); } else { face(a, b, d); face(b, c, d); }
      const under = [low(i, j, -.12), low(i + 1, j, -.12), low(i + 1, j + 1, -.12), low(i, j + 1, -.12)]; if (!core[j * nx + i]) mesh.quad(...under, white, 0, [a[0], base + 9, a[2]]);
      for (const [di, dj, p, q] of [[0, -1, 0, 1], [1, 0, 1, 2], [0, 1, 2, 3], [-1, 0, 3, 0]]) if (!on(i + di, j + dj)) { const up = [low(i, j, 0), low(i + 1, j, 0), low(i + 1, j + 1, 0), low(i, j + 1, 0)]; mesh.quad(under[p], under[q], up[q], up[p], white, 0, [ox + (i + .5) * step, base, oz + (j + .5) * step]); }
    }
    const [x, , z] = at(peak[0], peak[1]), y = base + peak[2]; const p = new t.Pen(mesh, { x: (x + 1.1) * 100, y: (z + .9) * 100, r: 0 }, 0, false); p.box(0, base * 100, 0, 62, (y - base + .75) * 100, 62, '#a5583f', 14); p.box(0, (y + .75) * 100, 0, 76, 9, 76, '#d8d4cb');
  }

  // --- 2D: planın altına serilen çevre. X, Y: santimetreden piksele ---
  function svg(L, X, Y) {
    const r = (q, cls) => `<path class="ar ${cls}" d="M${X(q[0] * 100)} ${Y(q[2] * 100)}H${X(q[1] * 100)}V${Y(q[3] * 100)}H${X(q[0] * 100)}Z"/>`, dot = ([x, z], s, cls) => `<circle class="ar ${cls}" cx="${X(x * 100)}" cy="${Y(z * 100)}" r="${Math.abs(X((x + s) * 100) - X(x * 100)).toFixed(1)}"/>`;
    if (L.site.type === 'flat') return L.twin ? r(L.twin, 'clay') + r(L.core, 'hall') : '';
    const { edge: E, at, rect, hv, hu, park: { s } } = L, w = 60;
    return r(rect(-w, w, L.road[0] - 1.8, L.road[1] + 1.8), 'pave') + r(rect(-w, w, ...L.road), 'road') + r(L.lot, 'lawn') + (L.walk ? r(L.walk, 'pave') : '') + r(L.drive, 'pave') + r(L.patio, 'deck') + [[-s * (E.u - 1.9), E.front - 2, 1], [-s * (E.u - 1.8), E.back + 2, 1.25], [s * (E.u - 1.8), E.back + 2.1, 1.1], [-s * (E.u - 1.5), -hv * .1, .8], [hu * .35, E.back + 1.6, .9]].map(([u, v, k]) => dot(at(u, v), 1.35 * k, 'leafs')).join('');
  }
  return { TYPES, WALL, ROOF, MAX, clean, start, floorName, layout, draw, svg, outer };
})();
if (typeof module !== 'undefined') module.exports = Around;

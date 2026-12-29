// 2D plan: odayı yukarıdan SVG olarak çizer. Girdi oda + seçim, çıktı SVG metni; olayları tasarim.js yönetir.
const Plan = (() => {
  const T_ = Dil.T, T = 12; // duvar kalınlığı (cm)
  const r = (x, y, w, h, c) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
  const KINDS = Catalog.KINDS;
  // Eşyanın kendi renkleri simgeye CSS değişkeni olarak geçer
  const dye = (k, it) => `style="--furn:${it && it.c1 || KINDS[k].c[0]};--furn2:${it && it.c2 || KINDS[k].c[1]}"`;
  // Rozetler birbirinin ve oda adlarının üstüne binmesin: çakışanlar az az itilir
  function spread(list, names) {
    const a = list.map(b => ({ ...b, w: b.text ? 28 + b.text.length * 8 + (b.text.includes('%') ? 5 : 0) : 26 }));
    for (let n = 0; n < 24; n++) for (let i = 0; i < a.length; i++) {
      for (let j = i + 1; j < a.length; j++) { const p = a[i], q = a[j], ox = (p.w + q.w) / 2 + 3 - Math.abs(p.x - q.x), oy = 29 - Math.abs(p.y - q.y); if (ox <= 0 || oy <= 0) continue; if (ox < oy) { const s = p.x <= q.x ? -1 : 1; p.x += s * ox / 2; q.x -= s * ox / 2; } else { const s = p.y <= q.y ? -1 : 1; p.y += s * oy / 2; q.y -= s * oy / 2; } }
      for (const c of names) { const p = a[i], oy = 34 - Math.abs(p.y - c.y); if (Math.abs(p.x - c.x) < 36 + p.w / 2 && oy > 0) p.y += p.y < c.y ? -oy : oy; }
    }
    return a;
  }
  // Cihaz rozetleri (piksel). names verilirse önce dağıtılır, null ise yerler hazırdır
  function badges(list, names, sel) {
    return (names ? spread(list, names) : list).map(b => `<g class="bd ${b.type}${b.on ? ' lit' : ''}${b.lost ? ' lost' : ''}${sel && sel.id === b.id ? ' sel' : ''}" data-t="${b.t}" data-id="${b.id}" data-room="${b.room}" transform="translate(${b.x.toFixed(1)} ${b.y.toFixed(1)})"><rect class="hit" x="${-b.w / 2 - 5}" y="-20" width="${b.w + 10}" height="40"/><rect class="pill" x="${-b.w / 2}" y="-13" width="${b.w}" height="26" rx="13"/><path transform="translate(${-b.w / 2 + 5} -8) scale(.667)" d="${b.d}"/>${b.text ? `<text x="${-b.w / 2 + 23}" y="4.600">${b.text}</text>` : ''}</g>`).join('');
  }
  const icon = k => { const q = KINDS[k], m = Math.max(q.w, q.d, 20) * 1.16; return `<svg viewBox="${-m / 2} ${-m / 2} ${m} ${m}" aria-hidden="true"><g class="it" ${dye(k)}>${q.sym(q.w, q.d)}</g></svg>`; };
  const letter = i => String.fromCharCode(65 + i % 26) + (i > 25 ? Math.floor(i / 26) : '');

  // v: {z: px/cm, x, y: kaydırma}; size: {w, h} px
  function draw(room, v, size, sel, stateOf, touch, bare) {
    const X = x => (x * v.z + v.x).toFixed(1), Y = y => (y * v.z + v.y).toFixed(1), path = a => 'M' + a.map(p => X(p.x) + ' ' + Y(p.y)).join('L') + 'Z';
    const pts = room.pts, out = Room.outline(pts, T), W = Room.walls(pts), t = T * v.z, is = id => sel && sel.id === id;
    let s = bare ? '' : grid(v, size);
    s += `<path class="floor" style="fill:${room.floorc || (Room.FLOORS[room.floor] || Room.FLOORS.wood)[1]}" d="${path(pts)}"/>`;
    const order = k => { const q = KINDS[k]; return q.flat ? 0 : q.top ? 3 : q.y != null ? 2 : q.sit ? 1.5 : 1; };
    const items = room.items.slice().sort((a, b) => order(a.k) - order(b.k));
    const item = it => { const st = stateOf(it), grow = touch ? Math.max(0, 40 / v.z - Math.min(it.w, it.d)) / 2 : 0; return `<g class="it${is(it.id) ? ' on' : ''}${st.on && KINDS[it.k].dev ? ' lit' : ''}" data-t="item" data-id="${it.id}" ${dye(it.k, st.tint ? { c1: it.c1, c2: st.tint } : it)} transform="translate(${X(it.x)} ${Y(it.y)}) rotate(${it.r}) scale(${v.z})">${grow ? r(-it.w / 2 - grow, -it.d / 2 - grow, it.w + grow * 2, it.d + grow * 2, 'hit') : ''}${KINDS[it.k].sym(it.w, it.d)}</g>`; };
    s += items.filter(it => order(it.k) < 2).map(item).join('');
    s += `<path class="walls" fill-rule="evenodd" d="${path(out)}${path(pts)}"/>`;
    // Duvar boyası, duvarın iç yüzünde ince bir şerit
    W.forEach(w => { const q = 2.5 / v.z; s += `<path class="coat" stroke="${Room.skinOf(room, w.a).paint}" d="M${X(w.a.x + w.nx * q)} ${Y(w.a.y + w.ny * q)}L${X(w.b.x + w.nx * q)} ${Y(w.b.y + w.ny * q)}"/>`; });
    // Duvarlar: görünmez geniş çizgi tıklamayı kolaylaştırır
    W.forEach((w, i) => {
      const j = (i + 1) % pts.length, a = mid(w.a, out[i]), b = mid(w.b, out[j]);
      if (is(w.a.id) && sel.t === 'wall') s += `<path class="wall-on" d="${path([w.a, w.b, out[j], out[i]])}"/>`;
      s += `<line class="hitline" data-t="wall" data-id="${w.a.id}" x1="${X(a.x)}" y1="${Y(a.y)}" x2="${X(b.x)}" y2="${Y(b.y)}" stroke-width="${Math.max(t, touch ? 34 : 18).toFixed(1)}"/>`;
    });
    room.openings.forEach(q => {
      const i = pts.findIndex(p => p.id === q.wall), w = W[i]; if (!w) return;
      const L = q.len * v.z, ang = Math.atan2(w.uy, w.ux) * 180 / Math.PI, cx = w.a.x + w.ux * q.at, cy = w.a.y + w.uy * q.at, st = stateOf(q);
      // Yerel eksen: x duvar boyunca, +y odanın içi, duvar -t ile 0 arasında
      s += `<g class="op ${q.k}${is(q.id) ? ' on' : ''}" data-t="opening" data-id="${q.id}" transform="translate(${X(cx)} ${Y(cy)}) rotate(${ang.toFixed(2)})"><rect class="hit" x="${-L / 2}" y="${-t - 10}" width="${L}" height="${t + 20}"/><rect class="gap" x="${-L / 2}" y="${-t - .5}" width="${L}" height="${t + 1}"/>`;
      if (q.k === 'door') {
        if (q.st === 'arch') s += `<path class="arc" d="M${-L / 2} ${-t}H${L / 2}M${-L / 2} 0H${L / 2}"/>`;
        else if (q.st === 'slide') s += `<path class="pane" stroke-width="3" d="M${-L / 2} ${-t * .65}H${L * .04}M${-L * .04} ${-t * .3}H${L / 2}"/>`;
        else if (q.st === 'double') s += `<path class="leaf" d="M${-L / 2} 0V${L / 2}M${L / 2} 0V${L / 2}"/><path class="arc" d="M${-L / 2} ${L / 2}A${L / 2} ${L / 2} 0 0 0 0 0A${L / 2} ${L / 2} 0 0 0 ${L / 2} ${L / 2}"/>`;
        else if (q.flip) s += `<path class="leaf" d="M${L / 2} 0V${L}"/><path class="arc" d="M${L / 2} ${L}A${L} ${L} 0 0 1 ${-L / 2} 0"/>`;
        else s += `<path class="leaf" d="M${-L / 2} 0V${L}"/><path class="arc" d="M${-L / 2} ${L}A${L} ${L} 0 0 0 ${L / 2} 0"/>`;
      }
      else { s += `<path class="pane" d="M${-L / 2} ${-t}H${L / 2}M${-L / 2} ${-t / 2}H${L / 2}M${-L / 2} 0H${L / 2}"/>`; if (q.dev || q.curtain) { const c = st.on ? st.lv / 100 : 0, half = L / 2 * (1 - c * .78); s += `<path class="curtain" ${q.cc ? `style="stroke:${q.cc}" ` : ''}d="M${-L / 2} 5h${half}M${L / 2} 5h${-half}"/>`; } }
      s += '</g>';
    });
    s += items.filter(it => order(it.k) >= 2).map(item).join('');
    if (bare) return s.replace(/ data-(t|id)="[^"]*"/g, '');
    // Ölçü yazıları duvarın dışında
    W.forEach((w, i) => {
      const px = w.len * v.z, on = is(w.a.id) && sel.t === 'wall'; if (px < 14 && !on) return;
      const off = Math.max(t, 4) + 15, x = (w.a.x + w.b.x) / 2 * v.z + v.x - w.nx * off, y = (w.a.y + w.b.y) / 2 * v.z + v.y - w.ny * off;
      let a = Math.atan2(w.uy, w.ux) * 180 / Math.PI; if (a > 90.5 || a < -89.5) a += 180;
      s += `<g class="size${on ? ' on' : ''}" data-t="size" data-id="${w.a.id}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)})"><rect class="hit" x="-30" y="-14" width="60" height="28"/><text y="5"><tspan class="let">${letter(i)}</tspan>${px > 62 || on ? ` ${Math.round(w.len)}` : ''}</text></g>`;
    });
    pts.forEach((p, i) => { const m = mid(p, out[i]), on = is(p.id) && sel.t === 'corner'; s += `<g class="corner${on ? ' on' : ''}" data-t="corner" data-id="${p.id}"><circle class="hit" cx="${X(m.x)}" cy="${Y(m.y)}" r="${touch ? 20 : 13}"/><circle class="dot" cx="${X(m.x)}" cy="${Y(m.y)}" r="${on ? 8 : v.z < .3 ? 4 : 5.5}"/></g>`; });
    const it = sel && sel.t === 'item' && room.items.find(q => q.id === sel.id);
    if (it) {
      const w = it.w * v.z / 2 + 5, d = it.d * v.z / 2 + 5, fixed = KINDS[it.k].y != null;
      s += `<g class="frame" transform="translate(${X(it.x)} ${Y(it.y)}) rotate(${it.r})"><rect x="${-w}" y="${-d}" width="${w * 2}" height="${d * 2}" rx="4"/>${fixed ? '' : `<path d="M0 ${d}V${d + 20}"/><g data-t="turn" data-id="${it.id}"><circle class="hit" cy="${d + 28}" r="${touch ? 22 : 14}"/><circle class="turn" cy="${d + 28}" r="9"/></g>`}</g>`;
    }
    return s;
  }
  const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  function grid(v, size) {
    const m = 100 * v.z, h = m / 2, x = ((v.x % m) + m) % m, y = ((v.y % m) + m) % m;
    return `<defs><pattern id="izgara" width="${m}" height="${m}" x="${x}" y="${y}" patternUnits="userSpaceOnUse">${h > 14 ? `<path class="g1" d="M${h} 0V${m}M0 ${h}H${m}"/>` : ''}<path class="g2" d="M0 0V${m}M0 0H${m}"/></pattern></defs><rect class="paper" width="${size.w}" height="${size.h}" fill="url(#izgara)"/>`;
  }
  // Oda adını w × h piksele sığdırır: önce yazı küçülür, sonra ad satırlara bölünür. Yine sığmazsa yazılmaz (null); odaya dokununca adı yan bölmede görünür
  function fitName(name, w, h) {
    name = T_(name);
    const rows = name.length * 11 * .62 > w ? name.split(' ') : [name], longest = Math.max(...rows.map(t => t.length)), px = Math.max(10, Math.min(16, w / (longest * .62)));
    return longest * px * .58 > w + 4 || rows.length * px * 1.05 > h + 2 ? null : { px, rows };
  }
  // Ev planı: bütün odalar yerlerinde. rooms: House.world çıktısı; clash: üst üste binen odaların kimlikleri
  function house(rooms, v, size, sel, stateOf, clash, under) {
    const X = x => (x * v.z + v.x).toFixed(1), Y = y => (y * v.z + v.y).toFixed(1), path = a => 'M' + a.map(p => X(p.x) + ' ' + Y(p.y)).join('L') + 'Z', on = r => sel && sel.id === r.id;
    // Adlar en üstte; dar odada alan yazılmaz, yazı küçülür
    const names = rooms.map(r => { const c = spot(r.pts), b = Room.bounds(r.pts), w = b.w * v.z, tight = w < 96 || b.h * v.z < 74, fit = fitName(r.name, w, b.h * v.z), { px, rows } = fit || {}, m2 = (Room.area(r.pts) / 1e4).toLocaleString('tr-TR', { maximumFractionDigits: 1 }); return !fit ? '' : `<text class="rn" data-r="${r.id}" style="font-size:${px.toFixed(1)}px" x="${X(c.x)}" y="${Y(c.y)}">${rows.map((t, i) => `<tspan x="${X(c.x)}" dy="${(i ? px * 1.05 : -(rows.length - 1) * px * .5).toFixed(1)}">${t.replace(/[&<>"]/g, q => '&#' + q.charCodeAt(0) + ';')}</tspan>`).join('')}${tight ? '' : `<tspan class="m2" x="${X(c.x)}" dy="19">${m2} m²</tspan>`}</text>`; }).join('');
    return grid(v, size) + (under || '') + rooms.slice().sort((a, b) => !!on(a) - !!on(b)).map(r => {
      const gaps = r.ghosts.map(q => { const w = Room.wall(r.pts, r.pts.findIndex(p => p.id === q.wall)), a = q.at - q.len / 2, b = q.at + q.len / 2, f = (t, d) => ({ x: w.a.x + w.ux * t - w.nx * d, y: w.a.y + w.uy * t - w.ny * d }); return `<path class="gap${q.k === 'door' ? ' sill' : ''}" d="${path([f(a, -.6), f(b, -.6), f(b, T + .6), f(a, T + .6)])}"/>`; }).join('');
      return `<g class="hr${on(r) ? ' on' : ''}${clash.includes(r.id) ? ' bad' : ''}" data-t="room" data-id="${r.id}">${draw(r, v, size, null, stateOf, false, true)}${gaps}<path class="veil" d="${path(Room.outline(r.pts, T))}"/></g>`;
    }).join('') + names;
  }
  // Adın yazılacağı yer: odanın duvarlardan en uzak noktası
  function spot(pts) { const b = Room.bounds(pts); let best = null; for (let i = 1; i < 12; i++) for (let j = 1; j < 12; j++) { const x = b.cx + b.w * (i / 12 - .5), y = b.cy + b.h * (j / 12 - .5); if (!Room.inside(pts, x, y)) continue; const d = Room.nearestWall(pts, x, y).dist - Math.hypot(x - b.cx, y - b.cy) * .1; if (!best || d > best.d) best = { x, y, d }; } return best || { x: b.cx, y: b.cy }; }
  // Serbest çizim: konmuş köşeler ve imleçteki aday
  function sketch(pts, cur, v, size) {
    const X = x => x * v.z + v.x, Y = y => y * v.z + v.y, all = cur ? pts.concat(cur) : pts;
    let s = grid(v, size);
    if (pts.length > 1) s += `<path class="floor faint" d="M${all.map(p => X(p.x) + ' ' + Y(p.y)).join('L')}Z"/>`;
    if (all.length > 1) s += `<path class="ink" d="M${all.map(p => X(p.x) + ' ' + Y(p.y)).join('L')}"/>`;
    for (let i = 1; i < all.length; i++) { const a = all[i - 1], b = all[i], n = Math.round(Math.hypot(b.x - a.x, b.y - a.y)); if (n * v.z > 30) s += `<g class="size on"><text x="${(X(a.x) + X(b.x)) / 2}" y="${(Y(a.y) + Y(b.y)) / 2 - 10}">${n}</text></g>`; }
    pts.forEach((p, i) => { s += `<g class="corner${i ? '' : ' on'}"><circle class="dot" cx="${X(p.x)}" cy="${Y(p.y)}" r="${i ? 5.5 : 9}"/></g>`; });
    if (cur) s += `<circle class="ghost" cx="${X(cur.x)}" cy="${Y(cur.y)}" r="6"/>`;
    return s;
  }
  return { draw, house, sketch, icon, letter, spot, badges, spread };
})();

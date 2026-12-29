// Hazır ev planları: 1+1, 2+1 ve 3+1. Her oda dikdörtgen, yeri ve ölçüsü santimetre.
// Yeni plan eklemek için LIST'e bir satır yazın. Kenarlar: n üst, e sağ, s alt, w sol; kenardaki yer hep soldan ya da üstten ölçülür.
const Plans = (() => {
  const R = typeof Room !== 'undefined' ? Room : require('./model.js'), SIDE = { n: 0, e: 1, s: 2, w: 3 };
  // look: zemin ve boya. holes: [door|window, biçim, kenar, yer, genişlik, ek]. things: [tür, kenar, yer, ek] ya da [tür, x, y, ek]
  function make(name, [x, y, w, h], look, holes, things) {
    const r = Object.assign(R.fromShape('rect', w, h, name), look, { pos: { x, y } }), at = (side, p) => side === 's' ? w - p : side === 'w' ? h - p : p;
    r.openings = holes.map(([k, st, side, p, len, more]) => ({ id: R.uid('a'), k, st, wall: r.pts[SIDE[side]].id, at: at(side, p), len, ...(more && more.curtain ? { on: true, lv: 100 } : {}), ...more }));
    r.items = things.map(([k, a, b, more]) => {
      const it = { ...R.makeItem(k, 0, 0), ...more }; if (!(a in SIDE)) return Object.assign(it, { x: a, y: b });
      const q = R.wall(r.pts, SIDE[a]), p = at(a, b);
      return Object.assign(it, { x: q.a.x + q.ux * p + q.nx * (it.d / 2 + 1), y: q.a.y + q.uy * p + q.ny * (it.d / 2 + 1), r: R.mod(Math.round(Math.atan2(q.uy, q.ux) * 180 / Math.PI), 360) });
    });
    return r;
  }
  const drape = cc => ({ curtain: true, cc });

  const salon = (box, door, look, more = []) => { const [, , w, h] = box, y = h - 165; return make('Salon', box, look,
    [['window', 'tall', 'n', 170, 200, drape('#ebe6d9')], ['window', 'normal', 'n', w - 125, 140], ['door', 'normal', 's', door, 90]],
    [['rug', 235, y, { w: 300, d: 200 }], ['sofa', 'w', y, {}], ['coffee', 180, y, { r: 90 }], ['armchair', 300, h - 60, { r: 180 }], ['tvunit', 'e', y + 10, { w: 150 }], ['tv', 'e', y + 10, {}], ['speaker', w - 18, y - 90, { r: 90 }],
      ['floorlamp', 32, h - 28, {}], ['side', 28, y - 135, {}], ['plant', 32, 62, {}], ['ceiling', 220, y, {}], ['ac', 'n', 320, {}], ['table', w - 130, 115, {}],
      ['chair', w - 170, 50, {}], ['chair', w - 90, 50, {}], ['chair', w - 170, 180, { r: 180 }], ['chair', w - 90, 180, { r: 180 }], ['pendant', w - 130, 115, {}], ['vase', w - 130, 115, {}], ['painting', 'w', y, { w: 110, h: 70 }], ['shelf', 's', 150, {}], ['vacuum', 222, h - 20, {}], ...more]); };
  const kitchen = (box, look) => { const [, , w, h] = box; return make('Mutfak', box, look,
    [['door', 'normal', 's', 90, 90], ['window', 'normal', 'n', 200, 120]],
    [['counter', 'e', 185, look.unit], ['upper', 'e', 185, look.unit], ['strip', 'e', 185, {}], ['base', 'n', 190, look.unit], ['dishwasher', 'n', 98, {}], ['fridge', 'e', 345, {}], ['coffeemaker', w - 30, 120, { r: 90 }], ['kettle', w - 30, 250, { r: 90 }],
      ['table2', 110, 230, { w: 95, d: 95 }], ['chair', 110, 163, {}], ['chair', 110, 297, { r: 180 }], ['chair', 42, 230, { r: 270 }], ['chair', 178, 230, { r: 90 }], ['pendant', 110, 230, {}], ['ceiling', 215, h - 130, {}], ['leak', w - 80, 85, {}], ['motion', 'n', 285, {}], ['smoke', 190, h - 60, {}], ['bin', 20, h - 25, {}]]); };
  const bedroom = (box, look, extra = [], doors = []) => { const [, , w] = box; return make('Yatak Odası', box, look,
    [['door', 'normal', 'n', w - 60, 80], ['window', 'tall', 's', 215, 160, drape('#7f93b8')], ...doors],
    [['rug', 235, 190, { w: 190, d: 240, c1: '#7f93b8', c2: '#dfe6ee' }], ['bed2', 'w', 190, {}], ['night', 'w', 84, {}], ['night', 'w', 296, {}], ['tablelamp', 22, 84, {}], ['tablelamp', 22, 296, {}], ['closet', 'n', 130, {}], ['vanity', 'e', 200, {}], ['pouf', w - 80, 200, {}], ['thermostat', 'e', 120, {}], ['ceiling', 200, 190, {}], ['painting', 'w', 190, { up: 150 }], ...extra]); };
  const bath = (box, look) => { const [, , w, h] = box; return make('Banyo', box, look,
    [['door', 'normal', 'n', 60, 80], ['window', 'band', 's', w / 2, 90]],
    [['tub', 's', w / 2, {}], ['toilet', 'w', 210, {}], ['sink', 'e', 105, {}], ['mirror', 'e', 105, {}], ['washer', 'e', 215, {}], ['smartplug', 'e', 165, {}], ['towel', 'w', 130, {}], ['leak', w / 2, h - 95, {}], ['ceiling', w / 2, h / 2, {}], ['rug2', 95, 140, { w: 70, d: 70 }]]); };
  const hall = (box, look, door, things) => make('Koridor', box, look, [['door', 'normal', 'e', box[3] / 2, 95, { c2: door }]], [['motion', 'w', box[3] / 2, {}], ...things]);

  const LIST = {
    '1+1': { note: 'Tek kişi ya da çift için', rooms: () => [
      make('Salon', [0, 0, 480, 400], { floor: 'wood', paint: '#eeebe4' }, [['window', 'tall', 'n', 260, 200, drape('#ebe6d9')], ['door', 'normal', 's', 420, 90]],
        [['rug', 195, 235, {}], ['sofa', 'w', 235, {}], ['coffee', 165, 235, { r: 90 }], ['tvunit', 'e', 225, { w: 130 }], ['tv', 'e', 225, { w: 110 }], ['speaker', 460, 140, { r: 90 }], ['floorlamp', 32, 370, {}], ['ceiling', 200, 235, {}], ['ac', 'n', 85, {}], ['table', 320, 75, { w: 110, d: 75 }], ['chair', 238, 75, { r: 270 }], ['chair', 402, 75, { r: 90 }], ['vase', 320, 75, {}], ['plant', 30, 95, {}], ['painting', 'w', 235, {}], ['cube', 's', 220, {}], ['vacuum', 320, 378, {}]]),
      make('Mutfak', [504, 0, 216, 400], { floor: 'check', paint: '#f4f2ec' }, [['door', 'normal', 's', 90, 90], ['window', 'normal', 'n', 100, 120]],
        [['counter', 'e', 135, { c1: '#4f7d5a' }], ['upper', 'e', 135, { c1: '#4f7d5a' }], ['strip', 'e', 135, {}], ['fridge', 'e', 300, {}], ['coffeemaker', 186, 70, { r: 90 }], ['kettle', 186, 200, { r: 90 }], ['table2', 42, 175, { w: 75, d: 75 }], ['chair', 42, 115, {}], ['chair', 42, 235, { r: 180 }], ['ceiling', 100, 175, {}], ['leak', 135, 30, {}], ['motion', 'n', 25, {}], ['bin', 20, 378, {}]]),
      hall([360, 424, 360, 120], { floor: 'wood', paint: '#ecd9c6' }, '#2f4a5c', [['runner', 180, 60, { r: 90, w: 60, d: 200 }], ['shoes', 's', 235, {}], ['mirror', 's', 235, {}], ['ceiling', 180, 60, {}], ['smoke', 90, 60, {}]]),
      make('Yatak Odası', [0, 424, 336, 360], { floor: 'herring', paint: '#d9cfe0' }, [['door', 'normal', 'e', 60, 80], ['window', 'normal', 's', 250, 140, drape('#7f93b8')]],
        [['rug', 215, 225, { w: 150, d: 220, c1: '#7f93b8', c2: '#dfe6ee' }], ['bed2', 'w', 225, {}], ['night', 'w', 118, {}], ['night', 'w', 332, {}], ['tablelamp', 22, 118, {}], ['tablelamp', 22, 332, {}], ['closet', 'n', 110, {}], ['dresser', 'e', 235, {}], ['thermostat', 'e', 130, {}], ['ceiling', 200, 200, {}], ['painting', 'w', 225, { up: 150 }]]),
      make('Banyo', [360, 568, 360, 216], { floor: 'marble', skin: 'tiles', paint: '#cfe0e6' }, [['door', 'normal', 'n', 100, 80], ['window', 'band', 'e', 108, 90]],
        [['tub', 's', 268, {}], ['toilet', 's', 145, {}], ['sink', 'n', 210, {}], ['mirror', 'n', 210, {}], ['washer', 'w', 170, {}], ['smartplug', 'n', 300, {}], ['towel', 'w', 85, {}], ['leak', 280, 110, {}], ['ceiling', 180, 108, {}], ['rug2', 200, 95, { w: 70, d: 70 }]])
    ] },
    '2+1': { note: 'Çocuklu küçük aile için', rooms: () => [
      salon([0, 0, 560, 420], 440, { floor: 'wood', paint: '#eeebe4' }),
      kitchen([584, 0, 320, 420], { floor: 'check', paint: '#f4f2ec', unit: { c1: '#4f7d5a' } }),
      hall([0, 444, 904, 120], { floor: 'wood', paint: '#ecd9c6' }, '#2f4a5c', [['runner', 190, 66, { r: 90 }], ['console', 'n', 190, { d: 34 }], ['mirror', 'n', 190, {}], ['vase', 190, 18, {}], ['shoes', 'n', 780, {}], ['ceiling', 230, 60, {}], ['ceiling', 680, 60, {}], ['smoke', 450, 60, {}]]),
      bedroom([0, 588, 380, 360], { floor: 'herring', paint: '#d9cfe0' }, [['leafy', 340, 315, {}]]),
      bath([404, 588, 200, 360], { floor: 'marble', skin: 'tiles', paint: '#cfe0e6' }),
      make('Çocuk Odası', [628, 588, 276, 360], { floor: 'wood', paint: '#e9cf8f' }, [['door', 'normal', 'n', 50, 80], ['window', 'normal', 's', 185, 140, drape('#3fa39b')]],
        [['rug2', 165, 250, { w: 100, d: 100 }], ['bed1', 'n', 222, { c2: '#3fa39b' }], ['night', 'n', 140, {}], ['tablelamp', 140, 22, {}], ['closet', 'w', 210, { w: 160 }], ['desk', 's', 200, {}], ['chair', 200, 268, {}], ['ceiling', 138, 190, {}], ['camera', 'e', 260, {}], ['painting', 'e', 105, { w: 70 }]])
    ] },
    '3+1': { note: 'Geniş aile ya da evden çalışan için', rooms: () => [
      salon([0, 0, 620, 440], 500, { floor: 'herring', paint: '#e6ebe2' }, [['armchair', 395, 380, { r: 180 }]]),
      kitchen([644, 0, 340, 440], { floor: 'marble', paint: '#f4f2ec', unit: { c1: '#2f4a5c' } }),
      make('Çalışma Odası', [1008, 0, 300, 440], { floor: 'dark', paint: '#dfe6ee' }, [['door', 'normal', 's', 70, 90], ['window', 'normal', 'n', 150, 140]],
        [['rug', 160, 235, { w: 170, d: 200 }], ['desk', 'n', 150, {}], ['office', 150, 105, { r: 180 }], ['computer', 150, 32, {}], ['desklamp', 100, 36, {}], ['sofa2', 'w', 235, {}], ['shelf', 'e', 200, {}], ['shelf', 'e', 294, {}], ['plant', 268, 405, {}], ['ceiling', 150, 230, {}], ['painting', 'w', 235, {}]]),
      hall([0, 464, 1308, 130], { floor: 'herring', paint: '#ecd9c6' }, '#8c2f3f', [['runner', 200, 72, { r: 90 }], ['runner', 850, 65, { r: 90 }], ['console', 'n', 200, { d: 34 }], ['mirror', 'n', 200, {}], ['vase', 200, 18, {}], ['plant', 620, 28, {}], ['shoes', 'n', 1200, {}], ['mirror', 'n', 1200, {}], ['ceiling', 200, 65, {}], ['ceiling', 650, 65, {}], ['ceiling', 1100, 65, {}], ['smoke', 430, 65, {}], ['painting', 's', 520, {}]]),
      bedroom([0, 618, 420, 380], { floor: 'herring', paint: '#d9cfe0' }, [], [['door', 'normal', 'e', 320, 80]]),
      make('Ebeveyn Banyosu', [444, 618, 180, 380], { floor: 'marble', skin: 'tiles', paint: '#d5dfd0' }, [['window', 'band', 's', 90, 90]],
        [['shower', 'n', 50, {}], ['sink', 'e', 150, {}], ['mirror', 'e', 150, {}], ['toilet', 'e', 260, {}], ['towel', 'w', 170, {}], ['ceiling', 90, 200, {}], ['rug2', 85, 150, { w: 65, d: 65 }]]),
      bath([648, 618, 220, 380], { floor: 'marble', skin: 'tiles', paint: '#cfe0e6' }),
      make('Çocuk Odası', [892, 618, 416, 380], { floor: 'wood', paint: '#e9cf8f' }, [['door', 'normal', 'n', 60, 80], ['window', 'normal', 's', 200, 140, drape('#3fa39b')]],
        [['rug2', 215, 200, { w: 150, d: 150 }], ['bed1', 'n', 362, { c2: '#3fa39b' }], ['night', 'n', 280, {}], ['tablelamp', 280, 22, {}], ['closet', 'w', 210, { w: 180 }], ['desk', 's', 190, {}], ['chair', 190, 290, {}], ['tent', 345, 290, {}], ['ceiling', 210, 190, {}], ['camera', 'w', 345, {}], ['painting', 'e', 105, { w: 70 }]])
    ] }
  };
  const build = key => LIST[key].rooms();
  const total = rooms => Math.round(rooms.reduce((s, r) => s + R.area(r.pts), 0) / 1e4);
  // Seçme kartındaki küçük çizim: odaların şekli, kapı boşlukları ve adları
  function preview(rooms) {
    const shift = (r, p) => ({ x: p.x + (r.pos ? r.pos.x : 0), y: p.y + (r.pos ? r.pos.y : 0) }), b = R.bounds(rooms.flatMap(r => r.pts.map(p => shift(r, p)))), pad = 30;
    const line = rooms.map(r => `<path d="M${r.pts.map(p => { const q = shift(r, p); return q.x + ' ' + q.y; }).join('L')}Z"/>`).join('');
    const gaps = rooms.map(r => r.openings.map(o => { const w = R.wall(r.pts, r.pts.findIndex(p => p.id === o.wall)), p = t => { const q = shift(r, { x: w.a.x + w.ux * t - w.nx * 12, y: w.a.y + w.uy * t - w.ny * 12 }); return q.x + ' ' + q.y; }; return `<path class="${o.k}" d="M${p(o.at - o.len / 2)}L${p(o.at + o.len / 2)}"/>`; }).join('')).join('');
    return `<svg viewBox="${b.cx - b.w / 2 - pad} ${b.cy - b.h / 2 - pad} ${b.w + pad * 2} ${b.h + pad * 2}" aria-hidden="true">${line}${gaps}</svg>`;
  }
  return { LIST, build, total, preview };
})();
if (typeof module !== 'undefined') module.exports = Plans;

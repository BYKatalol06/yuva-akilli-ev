// Plandaki eşya ile paneldeki cihaz arasındaki tek köprü. Panelin kuralları app/ev.js'tedir (getHome, put, DEV ...).
// Bağlı eşyanın durumu evde, bağlı olmayanınki eşyanın kendisinde durur; ekranlar farkı bilmez.
const Devices = (() => {
  const K = Room.KINDS, quiet = { setState() {} }, OWN = 'yuva-plan-cihaz', low = s => s.toLocaleLowerCase('tr');
  const MODES = [['cool', 'Soğutma'], ['heat', 'Isıtma'], ['auto', 'Otomatik'], ['fan', 'Fan']], FANS = [['low', 'Düşük'], ['mid', 'Orta'], ['high', 'Yüksek'], ['auto', 'Oto']];
  // Paneldeki lamba renkleri: ad → [renk, okunuş]
  const TONES = { warm: ['#ffd9a0', 'Sıcak beyaz'], neutral: ['#fff4e0', 'Doğal beyaz'], cool: ['#dcebff', 'Soğuk beyaz'], amber: ['#f5a341', 'Kehribar'], rose: ['#f29ab8', 'Pembe'], blue: ['#6f96f2', 'Mavi'] };
  const CLIM = { t: 22, mode: 'auto', fan: 'auto' }, clamp = (n, a, b) => Math.max(a, Math.min(b, n));

  // Kapı ve pencerelerin wall alanı vardır; cihaz olarak perdeyi temsil ederler
  const typeOf = o => o.wall ? 'blind' : K[o.k].dev;
  const isDevice = o => o.wall ? !!(o.dev || o.curtain) : !!K[o.k].dev;
  const linked = o => o.dev && DEV[o.dev] && !HIDE[o.dev] ? o.dev : null;
  const lost = o => { const id = linked(o); return !!id && DEV[id][2] === 'off'; }; // panelde bağlantısı kopuk
  const name = o => linked(o) ? DEV[o.dev][0] : o.wall ? 'Perde' : K[o.k].n;
  const things = r => r.items.concat(r.openings);

  function stateOf(o) {
    const id = linked(o), type = typeOf(o);
    if (!id) return { on: o.on !== false, lv: o.lv == null ? 100 : o.lv, clim: type === 'clim' ? { ...CLIM, ...o.clim } : undefined };
    const h = getHome(), tone = type === 'light' && TONES[h.color[id]];
    return { on: !!h.on[id] && !lost(o), lv: h.lv[id] == null ? 100 : h.lv[id], clim: type === 'clim' ? climOf(h, id) : undefined, tint: tone ? tone[0] : undefined, tone: h.color[id] || 'warm' };
  }
  // change: { on } | { lv } | { clim: { t, mode, fan } } | { tone }. Bağlı değilse eşyaya yazar ve true döner (kayıt gerekir)
  function set(o, change) {
    const id = linked(o); if (lost(o)) return false;
    if (change.clim) change = { clim: { ...stateOf(o).clim, ...change.clim } };
    if (change.clim) change.clim.t = clamp(change.clim.t, 16, 30);
    if (id) {
      const h = getHome();
      put(quiet, change.clim ? { clim: ext(h.clim, id, change.clim), on: ext(h.on, id, true), scene: '' } : change.tone ? { color: ext(h.color, id, change.tone), on: ext(h.on, id, true) } : change.lv != null ? lvPatch([id], change.lv) : onPatch([id], change.on));
      return false;
    }
    if (change.clim) { o.clim = change.clim; o.on = true; }
    else if (change.lv != null) { o.lv = clamp(change.lv, 0, 100); o.on = o.lv > 0; }
    else { o.on = change.on; if (o.on && o.lv === 0) o.lv = 100; }
    return true;
  }
  // Durumun okunuşu; panelle aynı sözler
  function text(o) {
    const id = linked(o); if (id) return devText(getHome(), id) || 'Bağlantı yok';
    const s = stateOf(o), type = typeOf(o), k = K[o.k] || {};
    if (!s.on) return k.off || 'Kapalı';
    if (type === 'light') return 'Açık · %' + s.lv;
    if (type === 'blind') return s.lv >= 100 ? 'Tamamen açık' : '%' + s.lv + ' açık';
    if (type === 'clim') return MODEN[s.clim.mode] + ' · ' + s.clim.t + '°C';
    return k.on || 'Açık';
  }
  // Rozet: simge, varsa kısa değer
  function badge(o) {
    const s = stateOf(o), type = typeOf(o);
    return { d: o.wall ? P.blinds : P[K[o.k].ic] || P.plug, on: s.on && !(type === 'blind' && !s.lv), lost: lost(o), type, text: !s.on ? '' : type === 'clim' ? s.clim.t + '°' : type === 'blind' && s.lv > 0 && s.lv < 100 ? '%' + s.lv : '' };
  }

  // Panelden gelen cihaz planda hangi eşya olsun: önce adı, sonra türü ve simgesi
  const WORDS = {
    light: [['floorlamp', 'abajur', 'lambader'], ['tablelamp', 'masa', 'başucu', 'gece'], ['strip', 'tezgah', 'şerit', 'led'], ['applique', 'aplik'], ['chandelier', 'avize'], ['pendant', 'sarkıt'], ['spots', 'spot']],
    clim: [['radiator', 'radyatör', 'petek', 'kombi'], ['thermostat', 'termostat']],
    safe: [['doorbell', 'zil'], ['camera', 'kamera'], ['leak', 'kaçağı', 'kaçak'], ['smoke', 'duman', 'gaz']],
    plug: [['tv', 'televizyon', 'tv'], ['coffeemaker', 'kahve'], ['speaker', 'hoparlör'], ['assistant', 'asistan'], ['vacuum', 'süpürge'], ['washer', 'çamaşır'], ['dryer', 'kurutma'], ['dishwasher', 'bulaşık'], ['ceilfan', 'tavan vantilatör'], ['fan', 'vantilatör'], ['purifier', 'hava temizle'], ['modem', 'modem'], ['computer', 'bilgisayar'], ['fireplace', 'şömine'], ['treadmill', 'koşu']]
  }, ICONS = { cam: 'camera', drop: 'leak', thermo: 'thermostat', tv: 'tv', speaker: 'speaker', vac: 'vacuum' }, REST = { light: 'ceiling', clim: 'ac', safe: 'motion', plug: 'smartplug' };
  function kindFor(id) {
    const d = DEV[id], type = d[2] === 'off' ? 'plug' : d[2], n = low(d[0]); if (type === 'blind') return 'blind';
    const hit = (WORDS[type] || []).find(w => w.slice(1).some(x => n.includes(x))), icon = ICONS[d[5]];
    return hit ? hit[0] : icon && K[icon].dev === type ? icon : REST[type] || 'smartplug';
  }
  // Panelde olup planda yeri olmayanlar. home: panel odası; verilmezse hepsi
  function waiting(rooms, home) {
    const used = new Set(rooms.flatMap(things).map(o => o.dev).filter(Boolean));
    return Object.keys(DEV).filter(i => !HIDE[i] && !used.has(i) && (home == null || DEV[i][1] === home || DEV[i][1] === 'ev'));
  }
  // Planda doğan cihazlar: eşya silinince panelden kalkar, geri alınca döner
  let own = {}; try { own = JSON.parse(localStorage.getItem(OWN)) || {}; } catch (e) {}
  const keep = () => { try { localStorage.setItem(OWN, JSON.stringify(own)); } catch (e) {} };
  function create(o, home) {
    const h = getHome(), k = K[o.k] || {}, names = roomIds(home).map(i => low(DEV[i][0])), base = o.wall ? 'Perde' : k.n, s = stateOf(o), id = 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); let label = base, n = 2;
    while (names.includes(low(label))) label = base + ' ' + n++;
    const p = { xdev: ext(h.xdev, id, [label, home, typeOf(o), k.on || '', k.off || '', k.ic || 'blinds', 'Wi-Fi']), on: ext(h.on, id, s.on), lv: ext(h.lv, id, s.lv) }; if (s.clim) p.clim = ext(h.clim, id, s.clim);
    put(quiet, p); own[id] = 1; keep(); return id;
  }
  function sync(rooms) {
    const used = new Set(rooms.flatMap(things).map(o => o.dev)), h = getHome(), hide = { ...h.hide }; let dirty = false;
    for (const id in own) {
      if (!h.xdev[id]) { delete own[id]; keep(); }
      else if (!used.has(id) && !hide[id]) { hide[id] = true; own[id] = 'gizli'; dirty = true; }
      else if (used.has(id) && hide[id] && own[id] === 'gizli') { delete hide[id]; own[id] = 1; dirty = true; }
    }
    if (dirty) { keep(); put(quiet, { hide }); }
  }
  // Yeni eşyayı panele bağla: orada bekleyen aynı tür cihaz varsa ona, yoksa yeni cihaza
  const match = (o, rooms, home) => waiting(rooms, home).find(i => DEV[i][1] === home && kindFor(i) === (o.wall ? 'blind' : o.k));
  function adopt(o, rooms, home, fresh = true) { const id = match(o, rooms, home) || (fresh ? create(o, home) : null); if (id) o.dev = id; return id; }
  return { MODES, FANS, TONES, typeOf, isDevice, linked, lost, name, things, stateOf, set, text, badge, kindFor, waiting, create, sync, adopt };
})();

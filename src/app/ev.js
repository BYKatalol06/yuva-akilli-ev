// Evin ortak durumu ve kuralları: bütün ekranlar aynı evi buradan okur ve buraya yazar.
// kaynak/ekranlar içindeki ortak bloktan üretildi, elle değiştirmeyin.
var ME = 'Siz';
/* Ortak ev durumu: tüm ekranlar aynı evi okur ve yazar */
var HK = 'yuva-home-2';
var ROOMN0 = { salon: 'Salon', mutfak: 'Mutfak', yatak: 'Yatak Odası', cocuk: 'Çocuk Odası', banyo: 'Banyo', bahce: 'Bahçe' }, ROOMN = {};
/* ad, oda, tür, açık metni, kapalı metni, simge, bağlantı */
var DEV0 = {
  s1: ['Tavan Lambası', 'salon', 'light'], s2: ['Abajur', 'salon', 'light'], s3: ['Klima', 'salon', 'clim'], s4: ['Televizyon', 'salon', 'plug', 'Açık', 'Bekleme modunda'], s5: ['Perde', 'salon', 'blind'], s6: ['Hoparlör', 'salon', 'off', '', 'Bağlantı yok'],
  m1: ['Tezgah Işığı', 'mutfak', 'light'], m2: ['Kahve Makinesi', 'mutfak', 'plug', 'Açık · 1,2 kW', 'Kapalı'], m3: ['Su Kaçağı Sensörü', 'mutfak', 'safe', 'Normal', 'İzleme kapalı'], m4: ['Pencere Sensörü', 'mutfak', 'safe', 'Pencere açık', 'İzleme kapalı'],
  y1: ['Başucu Lambası', 'yatak', 'light'], y2: ['Perde', 'yatak', 'blind'], y3: ['Termostat', 'yatak', 'clim'],
  c1: ['Gece Lambası', 'cocuk', 'light'], c2: ['Bebek Kamerası', 'cocuk', 'safe', 'Canlı', 'Gizlilik modu'],
  b1: ['Su Kaçağı Sensörü', 'banyo', 'safe', 'Normal · Pil %15', 'İzleme kapalı'], b2: ['Havlu Isıtıcı', 'banyo', 'plug', 'Açık', 'Kapalı'],
  g1: ['Bahçe Kamerası', 'bahce', 'safe', 'Canlı', 'Kapalı'], g2: ['Bahçe Aydınlatması', 'bahce', 'light'], g3: ['Robot Çim Biçici', 'bahce', 'plug', 'Biçiyor', 'Şarjda'],
  v1: ['Robot Süpürge', 'ev', 'plug', 'Temizliyor', 'Şarjda']
}, DEV = {}, HIDE = {};
var P = {
  bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z', plug: 'M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4', thermo: 'M14 14.5V5a2 2 0 1 0-4 0v9.5a4 4 0 1 0 4 0z',
  lock: 'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4', cam: 'M3 7h12v10H3zM15 10l6-3v10l-6-3z', blinds: 'M4 4h16M5 4v16M19 4v16M5 8h14M5 12h14M5 16h14', sensor: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8v4l2 2',
  snow: 'M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9', more: 'M5 12h.01M12 12h.01M19 12h.01', shield: 'M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6z', auto: 'M13 2 4 14h7l-1 8 9-12h-7z', door: 'M14 3H5v18h9M10 12h11M18 9l3 3-3 3',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4', moon: 'M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10z', film: 'M4 5h16v14H4zM8 5v14M16 5v14M4 9h4M4 15h4M16 9h4M16 15h4',
  undo: 'M9 7 4 12l5 5M4 12h10a5 5 0 0 1 0 10h-2', wifi: 'M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19.5h.01', flame: 'M12 3c1 4 5 5.5 5 10.500a5 5 0 0 1-10 0c0-2 1-3 2-4 .5 1.5 1 2 2 2.500C11.5 9 10.5 6 12 3z', drop: 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z', pin: 'M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12zM12 6.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z', motion: 'M13 4.5a1.5 1.5 0 1 0 0 .01M9 21l2-6 3 3v3M8 12l2-4h4l2 3 3 1M10 8l-1 7', clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2',
  tv: 'M3 5h18v12H3zM8 21h8', speaker: 'M6 3h12v18H6zM12 7h.01M12 11a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', window: 'M4 4h16v16H4zM12 4v16M4 12h16', vac: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', room: 'M4 4h16v16H4zM4 14h16M14 4v10'
};
var TYPES = {
  light: { n: 'Aydınlatma', ic: 'bulb', k: 'light', def: 'Yeni Lamba' }, plug: { n: 'Priz', ic: 'plug', k: 'plug', def: 'Akıllı Priz' }, thermo: { n: 'Termostat', ic: 'thermo', k: 'clim', def: 'Termostat' },
  lock: { n: 'Kilit', ic: 'lock', k: 'safe', def: 'Dolap Kilidi', on: 'Kilitli', off: 'Kilit açık' }, cam: { n: 'Kamera', ic: 'cam', k: 'safe', def: 'Yeni Kamera', on: 'Canlı', off: 'Kapalı' }, blind: { n: 'Perde', ic: 'blinds', k: 'blind', def: 'Perde' },
  sensor: { n: 'Sensör', ic: 'sensor', k: 'safe', def: 'Yeni Sensör', on: 'Normal', off: 'İzleme kapalı' }, clim: { n: 'Klima', ic: 'snow', k: 'clim', def: 'Klima' }, other: { n: 'Diğer', ic: 'more', k: 'plug', def: 'Yeni Cihaz' }
};
var LIGHTS = ['s1', 's2', 'm1', 'y1', 'c1', 'g2'];
function A(d, v) { return { d: d, v: v }; }
var SCENES0 = {
  morning: { name: 'Günaydın', ic: 'sun', acts: [A('s5', 100), A('y2', 100), A('s1', 60), A('m1', 60), A('y1', 60), A('m2', 'on')] },
  away: { name: 'Evden Çıkış', ic: 'door', acts: LIGHTS.map(function (i) { return A(i, 'off'); }).concat([A('locks', 'lock'), A('alarm', 'away')]) },
  movie: { name: 'Film Modu', ic: 'film', acts: [A('s1', 10), A('s2', 10), A('s5', 0), A('s4', 'on')] },
  night: { name: 'İyi Geceler', ic: 'moon', acts: LIGHTS.concat(['s5', 'y2', 's3', 's4', 'm2']).map(function (i) { return A(i, 'off'); }).concat([A('alarm', 'home')]) }
};
var RULES0 = {
  r1: { name: 'Gün batımında ışıklar', trig: 'sunset', cond: '', acts: [A('s1', 60), A('g2', 100)], last: 'Dün 17:01' },
  r2: { name: 'Su kaçağı alarmı', trig: 'leak', cond: '', acts: [A('text', 'Bildirim gönder'), A('text', 'Ana vanayı kapat')], last: 'Hiç çalışmadı' },
  r3: { name: 'Mutfak gece ışığı', trig: 'motion', cond: 'dark', acts: [A('m1', 10)], last: 'Bugün 03:12' },
  r4: { name: 'Tatil modu', trig: 'long', cond: '', acts: [A('text', 'Işıkları rastgele aç/kapat')], last: 'Ağustos' },
  r5: { name: 'Akşam eve dönüş', trig: 'near', cond: '', acts: [A('y3', 't22'), A('alarm', 'off')], last: 'Dün 18:44' },
  r6: { name: 'Herkes çıkınca', trig: 'leave', cond: '', acts: [A('scene', 'away')], last: 'Dün 09:05' }
};
var TRIG = { time: ['Belirli bir saatte', 'saat', 'clock'], sunset: ['Gün batımında', 'gün batımında', 'sun'], near: ['Bir aile üyesi eve yaklaşınca', 'bir aile üyesi eve yaklaşınca', 'pin'], leave: ['Son kişi evden çıkınca', 'son kişi evden çıkınca', 'door'], motion: ['Hareket algılanınca', 'hareket algılanınca', 'motion'], leak: ['Su kaçağı algılanınca', 'su kaçağı algılanınca', 'drop'], long: ['Ev 2 gün boş kalınca', 'ev 2 gün boş kalınca', 'door'] };
var COND = { '': 'Koşul yok', someone: 'Evde en az 1 kişi varsa', nobody: 'Evde kimse yoksa', dark: 'Gün batımından sonra', cold: 'İç sıcaklık 20°C altındaysa' };
var DAYN = ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'];
var PEOPLE0 = [
  { id: 'p1', name: 'Ayşe Yılmaz', role: 'Yönetici', access: 'Tüm cihazlar · Sahip', bg: '#2350D8', in: true }, { id: 'p2', name: 'Mehmet Yılmaz', role: 'Yönetici', access: 'Tüm cihazlar', bg: '#1D6B42', in: true },
  { id: 'p3', name: 'Elif Yılmaz', role: 'Üye', access: 'Işıklar, çocuk odası, sahneler', bg: '#9A4A0C' }, { id: 'p4', name: 'Temizlik görevlisi', role: 'Misafir', access: 'Ön kapı kilidi · Salı 09:00–13:00', bg: '#5B616C' }
];
var ROLEA = { 'Yönetici': 'Tüm cihazlar', 'Üye': 'Işıklar, iklim, sahneler', 'Misafir': 'Yalnızca izin verilen cihazlar' };
var HOME0 = {
  on: { s1: true, s3: true, s5: true, m3: true, m4: true, y1: true, y2: true, b1: true, g1: true },
  lv: { s1: 80, s2: 40, s5: 100, m1: 100, y1: 20, y2: 40, c1: 10, g2: 70 },
  clim: { s3: { t: 23, mode: 'cool', fan: 'auto' }, y3: { t: 21, mode: 'heat', fan: 'auto' } }, eco: true, color: {},
  alarm: 'home', locks: { front: true, garage: true, back: false }, scene: '', rules: { r1: true, r2: true, r3: true, r4: false, r5: true, r6: true }, read: false, dev: 's1', ac: 's3', sel: 's1', cam: 'front',
  homeName: 'Evim', xdev: {}, found: {}, hide: {}, names: {}, moves: {}, xroom: {}, xrule: {}, xscene: {}, sched: {}, people: PEOPLE0, integ: { voice: true, solar: true, api: false }, tfa: true, edit: null, addRoom: '', openAdd: 0, log: [], emg: null
};
function sync(h) {
  HIDE = h.hide; ROOMN = { ev: 'Ev geneli' }; DEV = {};
  Object.keys(ROOMN0).forEach(function (k) { ROOMN[k] = ROOMN0[k]; }); Object.keys(h.xroom).forEach(function (k) { ROOMN[k] = h.xroom[k]; });
  [DEV0, h.xdev].forEach(function (src) { Object.keys(src).forEach(function (i) { var d = src[i].slice(); if (h.names[i]) d[0] = h.names[i]; if (h.moves[i] && ROOMN[h.moves[i]]) d[1] = h.moves[i]; DEV[i] = d; }); });
  return h;
}
function getHome() { var h; try { h = JSON.parse(window.localStorage.getItem(HK) || '{}'); } catch (e) { h = window.__yuvaHome; } h = Object.assign({}, HOME0, h); if (h.emg && Date.now() - h.emg.ts >= 6e5) Object.assign(h, h.emg.prev, { emg: null }); return sync(h); }
function put(c, p, why) { var old = getHome(), h = Object.assign({}, old, p); sync(h); h.log = addLog(old, h, why); window.__yuvaHome = h; try { window.localStorage.setItem(HK, JSON.stringify(h)); } catch (e) {} c.setState({ home: sync(h) }); Yuva.changed(c); }
function resetHome(c) { window.__yuvaHome = null; try { window.localStorage.removeItem(HK); window.localStorage.removeItem('yuva-room'); } catch (e) {} c.setState({ home: getHome() }); Yuva.changed(c); }
function ext(a, k, v) { var o = Object.assign({}, a); o[k] = v; return o; }
function onPatch(ids, v) { var h = getHome(), on = Object.assign({}, h.on), lv = Object.assign({}, h.lv); ids.forEach(function (i) { on[i] = v; if (v && lv[i] === 0) lv[i] = 100; }); return { on: on, lv: lv, scene: '' }; }
function lvPatch(ids, v) { v = Math.max(0, Math.min(100, Math.round(Number(v)))); var h = getHome(), on = Object.assign({}, h.on), lv = Object.assign({}, h.lv); ids.forEach(function (i) { lv[i] = v; on[i] = v > 0; }); return { on: on, lv: lv, scene: '' }; }
function roomIds(r) { return Object.keys(DEV).filter(function (i) { return DEV[i][1] === r && !HIDE[i]; }); }
function devCount() { return Object.keys(DEV).filter(function (i) { return DEV[i][1] !== 'ev' && !HIDE[i]; }).length; }
function onIn(h, r) { return roomIds(r).filter(function (i) { return h.on[i] && DEV[i][2] !== 'off'; }).length; }
var MODEN = { cool: 'Soğutma', heat: 'Isıtma', auto: 'Otomatik', fan: 'Fan' };
var ALARMN = { off: 'Kapalı', home: 'Evdeyim', away: 'Dışarıda' };
function climOf(h, i) { return h.clim[i] || { t: 22, mode: 'auto', fan: 'auto' }; }
function devText(h, i) {
  var d = DEV[i], l = h.lv[i] || 0;
  if (d[2] === 'off') return d[4];
  if (!h.on[i]) return d[4] || 'Kapalı';
  if (d[2] === 'light') return 'Açık · %' + l;
  if (d[2] === 'blind') return l >= 100 ? 'Tamamen açık' : '%' + l + ' açık';
  if (d[2] === 'clim') return MODEN[climOf(h, i).mode] + ' · ' + climOf(h, i).t + '°C';
  return d[3] || 'Açık';
}
function devIcon(i) { var d = DEV[i]; return P[d[5]] || P[{ light: 'bulb', blind: 'blinds', clim: 'snow', safe: 'sensor', off: 'speaker' }[d[2]] || 'plug']; }
/* Odalar: örnek veriler + kullanıcının ekledikleri, taşıdıkları ve kaldırdıkları */
function roomsOf(base, h) {
  var all = {}, out = {};
  Object.keys(base).forEach(function (k) { base[k].devices.forEach(function (d) { all[d.id] = d; }); });
  Object.keys(ROOMN).forEach(function (k) {
    if (k === 'ev') return;
    out[k] = Object.assign({ temp: '—', hum: '—', custom: !base[k] }, base[k], { name: ROOMN[k], devices: roomIds(k).map(function (i) {
      var d = DEV[i], b = all[i] || { id: i, icon: d[5], onT: d[3] || 'Açık', offT: d[4] || 'Kapalı', warm: d[2] === 'light', on: true, meta: (d[6] || 'Matter') + ' · Yeni eklendi', lvl: d[2] === 'light' || d[2] === 'blind' ? 100 : undefined, href: d[2] === 'light' ? 'Mobile-Light.dc.html' : d[2] === 'clim' ? 'Mobile-Climate.dc.html' : '#' };
      return Object.assign({}, b, { name: d[0] });
    }) });
  });
  return out;
}
/* Eylemler: sahneler ve otomasyonlar aynı dili konuşur */
function scenesOf(h) { return Object.assign({}, SCENES0, h.xscene); }
function rulesOf(h) { return Object.assign({}, RULES0, h.xrule); }
function live(o) { return Object.keys(o).filter(function (k) { return o[k]; }); }
function actOk(a) { return !DEV0[a.d] && !DEV[a.d] ? true : !!DEV[a.d] && !HIDE[a.d]; }
function actParts(h, a) {
  if (a.d === 'text') return { n: a.v, v: '', ic: P.auto };
  if (a.d === 'alarm') return { n: 'Alarm', v: ALARMN[a.v], ic: P.shield };
  if (a.d === 'locks') return { n: 'Tüm kapılar', v: 'Kilitle', ic: P.lock };
  if (a.d === 'scene') { var s = scenesOf(h)[a.v]; return { n: 'Sahne', v: s ? s.name : 'Silinmiş sahne', ic: P.auto }; }
  var d = DEV[a.d], r = ROOMN[d[1]];
  var v = a.v === 'on' ? 'Aç' : a.v === 'off' || a.v === 0 ? 'Kapat' : String(a.v)[0] === 't' ? String(a.v).slice(1) + '°C' : '%' + a.v;
  return { n: d[1] === 'ev' ? d[0] : r + ' · ' + d[0], v: v, ic: devIcon(a.d) };
}
function actsText(h, acts) { var l = acts.filter(actOk).map(function (a) { var p = actParts(h, a); return p.v ? p.n + ' ' + p.v : p.n; }); return l.slice(0, 2).join(', ') + (l.length > 2 ? ' ve ' + (l.length - 2) + ' eylem daha' : ''); }
function low1(t) { return t.charAt(0).toLocaleLowerCase('tr') + t.slice(1); }
function daysText(d) { var n = d.filter(Boolean).length; if (n === 7) return 'her gün'; if (n === 5 && !d[5] && !d[6]) return 'hafta içi'; if (n === 2 && d[5] && d[6]) return 'hafta sonu'; return DAYN.filter(function (x, i) { return d[i]; }).join(', '); }
function whenText(r) { var t = r.trig === 'time' ? 'saat ' + r.time + ' · ' + daysText(r.days) : TRIG[r.trig][1]; return t + (r.cond ? ' ve ' + low1(COND[r.cond]) : ''); }
function applyActs(h, acts) {
  var p = { on: Object.assign({}, h.on), lv: Object.assign({}, h.lv), clim: Object.assign({}, h.clim), alarm: h.alarm, locks: h.locks };
  acts.filter(actOk).forEach(function (a) {
    if (a.d === 'text') return;
    if (a.d === 'alarm') { p.alarm = a.v; return; }
    if (a.d === 'locks') { p.locks = { front: true, garage: true, back: true }; return; }
    if (a.d === 'scene') { var s = scenesOf(h)[a.v]; if (s) Object.assign(p, applyActs(Object.assign({}, h, p), s.acts.filter(function (x) { return x.d !== 'scene'; }))); return; }
    if (a.v === 'on' || a.v === 'off') { p.on[a.d] = a.v === 'on'; if (a.v === 'on' && p.lv[a.d] === 0) p.lv[a.d] = 100; return; }
    if (typeof a.v === 'number') { p.lv[a.d] = a.v; p.on[a.d] = a.v > 0; return; }
    p.clim[a.d] = Object.assign({}, climOf(h, a.d), { t: Number(a.v.slice(1)) }); p.on[a.d] = true;
  });
  return p;
}
function toastUndo(c, text, prev) { c.setState({ undo: { text: text, prev: prev } }); clearTimeout(c._u); c._u = setTimeout(function () { c.setState({ undo: null }); }, 7000); }
function say(c, text) { toastUndo(c, text, null); }
function sceneRun(c, id) { var prev = getHome(), s = scenesOf(prev)[id]; put(c, Object.assign(applyActs(prev, s.acts), { scene: id }), { x: s.name + ' sahnesi çalıştı', k: 'auto', ic: s.ic || 'auto', ch: [ME + ' “' + s.name + '” sahnesini çalıştırdınız', s.name + ': ' + s.acts.filter(actOk).length + ' eylem'] }); toastUndo(c, s.name + ' çalıştı', prev); }
function greetNow() { var h = new Date().getHours(); return h < 5 || h >= 22 ? 'İyi geceler' : h < 12 ? 'Günaydın' : h < 18 ? 'İyi günler' : 'İyi akşamlar'; }
function sceneVals(c) { var u = c.state.undo; return { undoOpen: !!u, canUndo: !!(u && u.prev), undoText: u ? u.text : '', undo: function () { if (!u || !u.prev) return; put(c, u.prev, { x: 'Geri alındı: ' + u.text, k: 'dev', ic: 'undo', ch: [ME + ' “Geri al”a dokundunuz'] }); c.setState({ undo: null }); }, homeName: c.state.home.homeName, greet: greetNow(), today: new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' }), inN: c.state.home.people.filter(function (p) { return p.in; }).length, hubN: devCount() + 4 }; }
function sceneList(c) { var h = c.state.home, S = scenesOf(h); return live(S).map(function (k) { return { id: k, name: S[k].name, icon: P[S[k].ic || 'auto'], n: S[k].acts.filter(actOk).length, desc: S[k].acts.filter(actOk).length + ' eylem', text: actsText(h, S[k].acts), active: h.scene === k }; }); }
function lockTap(c, id) {
  var h = getHome();
  if (h.locks[id] && c.state.ask !== id) { c.setState({ ask: id }); clearTimeout(c._a); c._a = setTimeout(function () { c.setState({ ask: null }); }, 4000); return; }
  clearTimeout(c._a); c.setState({ ask: null });
  put(c, { locks: ext(h.locks, id, !h.locks[id]), scene: '' });
}
function opt(list, cur) { return list.map(function (o) { return { v: String(o[0]), t: o[1] }; }); }
function roomOpts() { return Object.keys(ROOMN).filter(function (k) { return k !== 'ev'; }).map(function (k) { return { v: k, t: ROOMN[k] }; }); }
function chip(a) { return { sel: a ? 'true' : 'false', bg: a ? '#2350D8' : 'var(--card)', fg: a ? '#FFFFFF' : 'var(--tx2)', bd: a ? '#2350D8' : 'var(--field)' }; }
/* Cihaz ekleme: seç → eşleştir → ad ve oda */
function addVals(c, onDone) {
  var h = c.state.home, a = c.state.add || { step: 1 }, set = function (p) { c.setState({ add: Object.assign({}, a, p) }); };
  var start = function (type, name, proto, fid) { clearTimeout(c._p); var n = { step: 2, type: type, name: name || TYPES[type].def, proto: proto || 'Matter', fid: fid, room: h.addRoom && ROOMN[h.addRoom] ? h.addRoom : 'salon', err: '' }; c.setState({ add: n }); c._p = setTimeout(function () { c.setState({ add: Object.assign({}, n, { step: 3 }) }); }, 1800); };
  var found = [{ id: 'a', type: 'light', name: 'Akıllı Ampul E27', proto: 'Matter · Wi-Fi' }, { id: 'b', type: 'sensor', name: 'Kapı/Pencere Sensörü', proto: 'Zigbee' }].filter(function (f) { return !h.found[f.id]; }).map(function (f) { return Object.assign({}, f, { icon: P[TYPES[f.type].ic], btn: 'Ekle', bg: '#2350D8', add: function () { start(f.type, f.name, f.proto, f.id); } }); });
  var T = TYPES[a.type] || TYPES.light;
  return { step1: a.step === 1, step2: a.step === 2, step3: a.step === 3, step4: a.step === 4, stepper: ['1. Cihaz seç', '2. Eşleştir', '3. Ad ve oda'].map(function (t, i) { var on = a.step > i; return { t: t, bar: on ? '#2350D8' : 'var(--field)', c: on ? 'var(--link)' : 'var(--mu)', w: on ? 600 : 500 }; }),
    found: found, noFound: !found.length, cats: Object.keys(TYPES).map(function (k) { return { name: TYPES[k].n, icon: P[TYPES[k].ic], pick: function () { start(k); } }; }), scan: function () { start('light', 'Matter Ampul', 'Matter'); },
    addIcon: P[T.ic], addKind: T.n, addName: a.name || '', setAddName: function (e) { set({ name: e.target.value, err: '' }); }, addRooms: roomOpts(), addRoomV: a.room || 'salon', setAddRoom: function (e) { set({ room: e.target.value }); }, addErr: a.err || '',
    addBack: function () { clearTimeout(c._p); c.setState({ add: { step: 1 } }); }, addText: a.done || '', addAgain: function () { c.setState({ add: { step: 1 } }); },
    addSave: function () {
      var n = (a.name || '').trim(); if (!n) return set({ err: 'Cihaza bir ad verin.' });
      if (roomIds(a.room).some(function (i) { return DEV[i][0].toLocaleLowerCase('tr') === n.toLocaleLowerCase('tr'); })) return set({ err: ROOMN[a.room] + ' odasında bu adda bir cihaz var.' });
      var g = getHome(), id = 'x' + Date.now(), p = { xdev: ext(g.xdev, id, [n, a.room, T.k, T.on, T.off, T.ic, a.proto]), on: ext(g.on, id, true), sel: id, addRoom: '' };
      if (T.k === 'light' || T.k === 'blind') p.lv = ext(g.lv, id, 100);
      if (T.k === 'clim') { p.clim = ext(g.clim, id, { t: 22, mode: 'auto', fan: 'auto' }); }
      if (a.fid) p.found = ext(g.found, a.fid, true);
      put(c, p); try { window.localStorage.setItem('yuva-room', a.room); } catch (e) {}
      c.setState({ add: { step: 4, type: a.type, done: n + ', ' + ROOMN[a.room] + ' odasına eklendi.' } }); if (onDone) onDone(a.room, id);
    } };
}
/* Oda ekleme */
function roomVals(c, onDone) {
  var n = c.state.nr, open = n != null;
  return { roomOpen: open, roomName: open ? n.name : '', roomErr: open ? n.err : '', openRoom: function () { c.setState({ nr: { name: '', err: '' } }); }, closeRoom: function () { c.setState({ nr: null }); }, setRoomName: function (e) { c.setState({ nr: { name: e.target.value, err: '' } }); },
    roomIdeas: ['Çalışma Odası', 'Garaj', 'Balkon', 'Koridor'].filter(function (x) { return !Object.keys(ROOMN).some(function (k) { return ROOMN[k] === x; }); }).map(function (x) { return { t: x, pick: function () { c.setState({ nr: { name: x, err: '' } }); } }; }),
    saveRoom: function () {
      var t = (n.name || '').trim(); if (!t) return c.setState({ nr: { name: '', err: 'Odaya bir ad verin.' } });
      if (Object.keys(ROOMN).some(function (k) { return ROOMN[k].toLocaleLowerCase('tr') === t.toLocaleLowerCase('tr'); })) return c.setState({ nr: { name: t, err: 'Bu adda bir oda zaten var.' } });
      var id = 'o' + Date.now(), prev = getHome(); put(c, { xroom: ext(prev.xroom, id, t) }); try { window.localStorage.setItem('yuva-room', id); } catch (e) {} c.setState({ nr: null }); toastUndo(c, t + ' eklendi', prev); if (onDone) onDone(id);
    } };
}
function dropRoom(c, id) { var prev = getHome(), x = Object.assign({}, prev.xroom); delete x[id]; put(c, { xroom: x }); toastUndo(c, prev.xroom[id] + ' kaldırıldı', prev); }
/* Cihaz ayarları: ad, oda, kaldır */
function setVals(c, id, after) {
  var s = c.state.st && c.state.st.id === id ? c.state.st : null, d = DEV[id] || ['', 'salon'], up = function (p) { c.setState({ st: Object.assign({}, s, p) }); };
  return { setOpen: !!s, setName: s ? s.name : '', setRoom: s ? s.room : 'salon', setErr: s ? s.err || '' : '', setRooms: roomOpts(), rmText: s && s.sure ? 'Evet, kaldır' : 'Cihazı kaldır',
    toggleSet: function () { c.setState({ st: s ? null : { id: id, name: d[0], room: d[1] } }); }, onSetName: function (e) { up({ name: e.target.value, err: '' }); }, onSetRoom: function (e) { up({ room: e.target.value }); },
    saveSet: function () { var n = s.name.trim(); if (!n) return up({ err: 'Ad boş olamaz.' }); var prev = getHome(), mv = s.room !== d[1]; put(c, { names: ext(prev.names, id, n), moves: ext(prev.moves, id, s.room) }); c.setState({ st: null }); toastUndo(c, mv ? n + ', ' + ROOMN[s.room] + ' odasına taşındı' : 'Değişiklikler kaydedildi', prev); if (mv && after) after(s.room); },
    rmDev: function () { if (!s || !s.sure) return c.setState({ st: Object.assign({ id: id, name: d[0], room: d[1] }, s, { sure: true }) }); var prev = getHome(); put(c, { hide: ext(prev.hide, id, true) }); c.setState({ st: null, sheet: null }); toastUndo(c, d[0] + ' kaldırıldı', prev); } };
}
/* Cihaz zamanlamaları */
function schedOf(h, id) { return h.sched[id] || (DEV0[id] && ['light', 'clim', 'blind'].indexOf(DEV0[id][2]) >= 0 ? [{ t: '07:00', a: 'Aç', d: 'Hafta içi', on: true }, { t: '00:30', a: 'Kapat', d: 'Her gün', on: true }] : []); }
function schedVals(c, id) {
  var h = c.state.home, l = id ? schedOf(h, id) : [], f = c.state.sf, w = function (n) { put(c, { sched: ext(getHome().sched, id, n) }); };
  return { scheds: l.map(function (s, i) { return { text: s.t + ' · ' + s.a, days: s.d, state: s.on ? 'Aktif' : 'Duraklatıldı', c: s.on ? 'var(--gn)' : 'var(--mu)', sel: s.on ? 'true' : 'false', aria: s.t + ' ' + s.a + ' zamanlaması', flip: function () { w(l.map(function (x, j) { return j === i ? Object.assign({}, x, { on: !x.on }) : x; })); }, rmAria: s.t + ' ' + s.a + ' zamanlamasını sil', rm: function () { var prev = getHome(); w(l.filter(function (x, j) { return j !== i; })); toastUndo(c, 'Zamanlama silindi', prev); } }; }),
    noScheds: !l.length, sfOpen: !!f, sfClosed: !f, sfTime: f ? f.t : '', sfAct: f ? f.a : '', sfDays: f ? f.d : '', openSf: function () { c.setState({ sf: { t: '18:30', a: 'Aç', d: 'Her gün' } }); }, closeSf: function () { c.setState({ sf: null }); },
    onSfTime: function (e) { c.setState({ sf: Object.assign({}, f, { t: e.target.value }) }); }, onSfAct: function (e) { c.setState({ sf: Object.assign({}, f, { a: e.target.value }) }); }, onSfDays: function (e) { c.setState({ sf: Object.assign({}, f, { d: e.target.value }) }); },
    saveSf: function () { if (!f.t) return; w(l.concat([{ t: f.t, a: f.a, d: f.d, on: true }]).sort(function (x, y) { return x.t < y.t ? -1 : 1; })); c.setState({ sf: null }); } };
}
/* Kişiler */
function personVals(c) {
  var h = c.state.home, f = c.state.pf, up = function (p) { c.setState({ pf: Object.assign({}, f, p) }); }, own = f && f.id === 'p1';
  return { pfOpen: !!f, pfTitle: !f ? '' : f.id ? (own ? 'Profili düzenle' : 'Kişiyi düzenle') : 'Kişi davet et', pfName: f ? f.name : '', pfRole: f ? f.role : 'Üye', pfRoleOn: !!f && !own, pfCanRm: !!f && !!f.id && !own, pfErr: f ? f.err || '' : '', pfRmText: f && f.sure ? 'Emin misiniz? Kaldır' : 'Evden çıkar', pfSaveText: f && f.id ? 'Kaydet' : 'Davet oluştur', pfHint: f ? ROLEA[f.role] : '',
    invite: function () { c.setState({ pf: { id: '', name: '', role: 'Üye' } }); }, editMe: function () { var p = h.people[0]; c.setState({ pf: { id: p.id, name: p.name, role: p.role } }); }, closePf: function () { c.setState({ pf: null }); }, onPfName: function (e) { up({ name: e.target.value, err: '' }); }, onPfRole: function (e) { up({ role: e.target.value }); },
    savePf: function () { var n = f.name.trim(); if (!n) return up({ err: 'Bir ad yazın.' }); var prev = getHome(); put(c, { people: f.id ? prev.people.map(function (p) { return p.id === f.id ? Object.assign({}, p, { name: n, role: f.role, access: p.role === f.role ? p.access : ROLEA[f.role] }) : p; }) : prev.people.concat([{ id: 'p' + Date.now(), name: n, role: f.role, access: 'Davet bekliyor · ' + ROLEA[f.role], bg: '#6B3FA0', wait: true }]) }); c.setState({ pf: null }); toastUndo(c, f.id ? 'Kaydedildi' : n + ' davet listesine eklendi', prev); },
    rmPf: function () { if (!f.sure) return up({ sure: true }); var prev = getHome(); put(c, { people: prev.people.filter(function (p) { return p.id !== f.id; }) }); c.setState({ pf: null }); toastUndo(c, f.name + ' evden çıkarıldı', prev); } };
}
function initials(n) { var w = n.trim().split(/\s+/); return ((w[0] || '?')[0] + (w.length > 1 ? w[w.length - 1][0] : (w[0] || '')[1] || '')).toLocaleUpperCase('tr'); }
/* Otomasyon ve sahne düzenleyici */
function blankAuto(kind) { return kind === 'scene' ? { kind: 'scene', id: '', name: '', acts: [] } : { kind: 'rule', id: '', name: '', trig: 'time', time: '18:30', days: [true, true, true, true, true, false, false], cond: '', acts: [A('s1', 60)] }; }
function loadAuto(h) { var e = h.edit; if (!e) return blankAuto('rule'); var s = e.id && (e.kind === 'scene' ? scenesOf(h) : rulesOf(h))[e.id]; return s ? Object.assign(blankAuto(e.kind), s, { id: e.id, acts: s.acts.slice() }) : blankAuto(e.kind); }
function editAuto(c, kind, id) { var e = { kind: kind, id: id || '', n: Date.now() }; put(c, { edit: e }); return e; }
function valOpts(d) { var k = d === 'alarm' ? 'alarm' : d === 'locks' ? 'locks' : d === 'scene' ? 'scene' : (DEV[d] || [])[2]; return k === 'light' ? [[100, '%100'], [70, '%70'], [60, '%60'], [30, '%30'], [10, '%10'], ['off', 'Kapat']] : k === 'blind' ? [[100, 'Tamamen aç'], [50, 'Yarısına kadar'], [0, 'Kapat']] : k === 'clim' ? [['t19', '19°C'], ['t21', '21°C'], ['t22', '22°C'], ['t24', '24°C'], ['t26', '26°C'], ['off', 'Kapat']] : k === 'alarm' ? [['home', 'Evdeyim'], ['away', 'Dışarıda'], ['off', 'Kapalı']] : k === 'locks' ? [['lock', 'Kilitle']] : k === 'scene' ? live(scenesOf(getHome())).map(function (s) { return [s, scenesOf(getHome())[s].name]; }) : [['on', 'Aç'], ['off', 'Kapat']]; }
function autoVals(c) {
  var h = c.state.home, u = c.state.au, sc = u.kind === 'scene', set = function (p) { c.setState({ au: Object.assign({}, u, { err: '', saved: '' }, p) }); }, n = c.state.na;
  var tg = Object.keys(DEV).filter(function (i) { return !HIDE[i] && ['light', 'blind', 'clim', 'plug'].indexOf(DEV[i][2]) >= 0; }).map(function (i) { return { v: i, t: (DEV[i][1] === 'ev' ? '' : ROOMN[DEV[i][1]] + ' · ') + DEV[i][0] }; }).concat([{ v: 'alarm', t: 'Alarm' }, { v: 'locks', t: 'Tüm kapılar' }]).concat(sc ? [] : [{ v: 'scene', t: 'Sahne çalıştır' }]);
  return { auTitle: (u.id ? '' : 'Yeni ') + (sc ? (u.id ? 'Sahneyi düzenle' : 'sahne') : (u.id ? 'Otomasyonu düzenle' : 'otomasyon')), isRule: !sc, auName: u.name, onAuName: function (e) { set({ name: e.target.value }); }, auHint: sc ? 'Örn. Kahvaltı' : 'Örn. Akşam ışıkları',
    trigs: Object.keys(TRIG).map(function (k) { return { v: k, t: TRIG[k][0] }; }), auTrig: u.trig || 'time', onAuTrig: function (e) { set({ trig: e.target.value, time: u.time || '18:30', days: u.days || [true, true, true, true, true, true, true] }); }, isTime: !sc && u.trig === 'time', auTime: u.time || '18:30', onAuTime: function (e) { set({ time: e.target.value }); },
    days: DAYN.map(function (t, i) { var a = !!(u.days || [])[i], k = chip(a); return { label: t, sel: k.sel, bg: k.bg, fg: k.fg, border: k.bd, pick: function () { var d = u.days.slice(); d[i] = !d[i]; set({ days: d }); } }; }),
    conds: Object.keys(COND).map(function (k) { return { v: k, t: COND[k] }; }), auCond: u.cond || '', onAuCond: function (e) { set({ cond: e.target.value }); },
    actions: u.acts.map(function (a, i) { return [a, i]; }).filter(function (x) { return actOk(x[0]); }).map(function (x) { var p = actParts(h, x[0]); return { name: p.n, detail: p.v || 'Otomatik eylem', icon: p.ic, rmAria: p.n + ' eylemini kaldır', rm: function () { set({ acts: u.acts.filter(function (y, j) { return j !== x[1]; }) }); } }; }),
    naOpen: !!n, naClosed: !n, targets: tg, naD: n ? n.d : 's1', naV: n ? n.v : '', naVals: n ? valOpts(n.d).map(function (o) { return { v: String(o[0]), t: o[1] }; }) : [], openNa: function () { c.setState({ na: { d: tg[0].v, v: String(valOpts(tg[0].v)[0][0]) } }); }, closeNa: function () { c.setState({ na: null }); }, onNaD: function (e) { c.setState({ na: { d: e.target.value, v: String(valOpts(e.target.value)[0][0]) } }); }, onNaV: function (e) { c.setState({ na: { d: n.d, v: e.target.value } }); },
    addNa: function () { var o = valOpts(n.d).filter(function (x) { return String(x[0]) === n.v; })[0]; set({ acts: u.acts.filter(function (a) { return a.d !== n.d; }).concat([A(n.d, o[0])]) }); c.setState({ na: null }); },
    auErr: u.err || '', auSaved: u.saved || '', canDel: !!u.id, auDelText: u.sure ? 'Emin misiniz? Sil' : (sc ? 'Sahneyi sil' : 'Otomasyonu sil'),
    auTest: function () { if (!u.acts.length) return set({ err: 'Denemek için en az bir eylem ekleyin.' }); var prev = getHome(); put(c, Object.assign(applyActs(prev, u.acts), { scene: '' }), { x: (u.name.trim() || 'Yeni otomasyon') + ' denendi', k: 'auto', ic: 'auto', ch: [ME + ' “Şimdi dene”ye dokundunuz', actsText(prev, u.acts)] }); toastUndo(c, 'Deneme: eylemler uygulandı', prev); },
    auSave: function () {
      var t = u.name.trim(); if (!t) return set({ err: 'Bir ad yazın.' }); if (!u.acts.length) return set({ err: 'En az bir eylem ekleyin.' }); if (!sc && u.trig === 'time' && !u.days.some(Boolean)) return set({ err: 'En az bir gün seçin.' });
      var g = getHome(), id = u.id || (sc ? 'z' : 'k') + Date.now();
      if (sc) put(c, { xscene: ext(g.xscene, id, { name: t, ic: u.ic || 'auto', acts: u.acts }) }); else put(c, { xrule: ext(g.xrule, id, { name: t, trig: u.trig, time: u.time, days: u.days, cond: u.cond, acts: u.acts, last: u.last || 'Henüz çalışmadı' }), rules: ext(g.rules, id, u.id ? !!g.rules[id] : true) });
      c.setState({ au: Object.assign({}, u, { id: id, name: t, err: '', saved: t + (u.id ? ' güncellendi.' : ' kaydedildi.') }), na: null });
    },
    auDel: function () { if (!u.sure) return set({ sure: true }); var g = getHome(), id = u.id, p = sc ? { xscene: ext(g.xscene, id, null) } : { xrule: ext(g.xrule, id, null) }; put(c, p); c.setState({ au: blankAuto(u.kind), na: null }); toastUndo(c, u.name + ' silindi', g); },
    auNew: function () { c.setState({ au: blankAuto('rule'), na: null }); }, auNewScene: function () { c.setState({ au: blankAuto('scene'), na: null }); } };
}
function ruleList(c) { var h = c.state.home, R = rulesOf(h); return live(R).map(function (k) { var r = R[k], on = !!h.rules[k], w = whenText(r); return { id: k, name: r.name, when: w, When: w.charAt(0).toLocaleUpperCase('tr') + w.slice(1), then: actsText(h, r.acts), last: r.last, icon: P[TRIG[r.trig][2]], on: on }; }); }

/* Etkinlik kaydı: evdeki her değişiklik, nedeniyle birlikte */
var LOG0 = [
  { t: 'Bugün 08:12', x: 'Ön kapı kilitlendi', k: 'sec', ic: 'lock', by: 'Otomatik kilit', ds: ['front'], ch: ['Elif evden çıktı, kapı kapandı', 'Kapı 2 dakika kapalı kaldı', 'Otomatik kilit ön kapıyı kilitledi'] },
  { t: 'Bugün 07:30', x: 'Günaydın sahnesi çalıştı', k: 'auto', ic: 'sun', by: 'Ayşe', ds: ['s5', 'y2', 's1', 'm1', 'y1', 'm2'], ch: ['Ayşe telefondan sahneyi çalıştırdı', 'Günaydın: 6 eylem'] },
  { t: 'Bugün 07:02', x: 'Bahçede hareket algılandı', k: 'sec', ic: 'motion', by: 'Bahçe Kamerası', ds: ['g1'], ch: ['Bahçe Kamerası hareket gördü', '21 saniyelik kayıt alındı', 'Size bildirim gönderildi'] },
  { t: 'Bugün 06:50', x: 'Mutfak penceresi açıldı', k: 'sec', ic: 'window', by: 'Pencere Sensörü', ds: ['m4'], ch: ['Mutfak pencere sensörü açılmayı algıladı', 'Alarm Evdeyim modunda olduğu için siren çalmadı'] },
  { t: 'Bugün 06:45', x: 'Klima 23°C olarak ayarlandı', k: 'dev', ic: 'snow', by: 'Ayşe', ds: ['s3'], ch: ['Ayşe telefondan sıcaklığı değiştirdi'] },
  { t: 'Bugün 03:12', x: 'Tezgah Işığı %10 açıldı', k: 'auto', ic: 'bulb', by: 'Mutfak gece ışığı', ds: ['m1'], ch: ['Mutfakta hareket algılandı', 'Koşul tuttu: gün batımından sonra', '“Mutfak gece ışığı” otomasyonu çalıştı', 'Tezgah Işığı %10 açıldı'] },
  { t: 'Dün 23:40', x: 'İyi Geceler sahnesi çalıştı', k: 'auto', ic: 'moon', by: 'Mehmet', ds: [], ch: ['Mehmet telefondan sahneyi çalıştırdı', 'İyi Geceler: 12 eylem'] },
  { t: 'Dün 18:44', x: 'Arka kapının kilidi açıldı', k: 'sec', ic: 'lock', by: 'Mehmet', ds: ['back'], ch: ['Mehmet tuş takımından kodunu girdi', 'Arka kapının kilidi açıldı'] },
  { t: 'Dün 17:01', x: 'Gün batımında ışıklar çalıştı', k: 'auto', ic: 'sun', by: 'Otomasyon', ds: ['g2'], ch: ['Gün battı (17:01)', '“Gün batımında ışıklar” otomasyonu çalıştı', 'Tavan Lambası %60, Bahçe Aydınlatması %100'] },
  { t: '2 gün önce 21:28', x: 'Hoparlörün bağlantısı koptu', k: 'net', ic: 'speaker', by: 'Hub', ds: ['s6'], ch: ['Hoparlör 3 kez yanıt vermedi', 'Hub ve internet çalışıyordu', 'Sorun yalnızca bu cihazda'] }
];
/* Örnek olaylar saatten ileride görünmesin */
function dayShift(t) { var n = new Date(); if (n.getHours() * 60 + n.getMinutes() >= 495) return t; return t.indexOf('Bugün') === 0 ? t.replace('Bugün', 'Dün') : t.indexOf('Dün') === 0 ? t.replace('Dün', '2 gün önce') : t.replace('2 gün önce', '3 gün önce'); }
function hhmm(ts) { var d = new Date(ts); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
function whenOf(ts) { var d = new Date(ts), n = new Date(), y = new Date(n.getTime() - 864e5); return (d.toDateString() === n.toDateString() ? 'Bugün' : d.toDateString() === y.toDateString() ? 'Dün' : d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })) + ' ' + hhmm(ts); }
function addLog(old, h, why) {
  var L = old.log || [], now = Date.now(), add = function (e) { return [Object.assign({ ts: now, by: 'Siz' }, e)].concat(L).slice(0, 60); };
  if (why && why.off) return L;
  var ids = Object.keys(DEV).filter(function (i) { return DEV[i][2] !== 'off' && (!!old.on[i] !== !!h.on[i] || (h.on[i] && (old.lv[i] || 0) !== (h.lv[i] || 0)) || JSON.stringify(old.clim[i]) !== JSON.stringify(h.clim[i])); });
  if (why) return add(Object.assign({ ds: ids }, why, { ch: why.ch.concat(ids.slice(0, 3).map(function (i) { return DEV[i][0] + ': ' + devText(h, i); })).concat(ids.length > 3 ? [(ids.length - 3) + ' cihaz daha değişti'] : []) }));
  var fresh = Object.keys(h.xdev).filter(function (i) { return !old.xdev[i]; }), gone = Object.keys(h.hide).filter(function (i) { return h.hide[i] && !old.hide[i]; }), rm = Object.keys(h.xroom).filter(function (i) { return !old.xroom[i]; });
  if (fresh.length) return add({ x: DEV[fresh[0]][0] + ' eklendi', k: 'dev', ic: DEV[fresh[0]][5] || 'plug', ds: fresh, ch: [ME + ' cihazı eşleştirdiniz', ROOMN[DEV[fresh[0]][1]] + ' odasına eklendi'] });
  if (gone.length) return add({ x: DEV[gone[0]][0] + ' kaldırıldı', k: 'dev', ic: 'more', ds: gone, ch: [ME + ' cihazı kaldırdınız'] });
  if (rm.length) return add({ x: h.xroom[rm[0]] + ' odası eklendi', k: 'dev', ic: 'room', ds: [], ch: [ME + ' odayı oluşturdunuz'] });
  var LK = { front: 'Ön kapı', garage: 'Garaj kapısı', back: 'Arka kapı' }, lk = Object.keys(LK).filter(function (k) { return old.locks[k] !== h.locks[k]; });
  if (lk.length === 1) return add({ x: LK[lk[0]] + (h.locks[lk[0]] ? ' kilitlendi' : ' kilidi açıldı'), k: 'sec', ic: 'lock', ds: lk, ch: [ME + (h.locks[lk[0]] ? ' kilitlediniz' : ' kilidi açtınız ve onayladınız')] });
  if (old.alarm !== h.alarm) return add({ x: 'Alarm: ' + ALARMN[h.alarm], k: 'sec', ic: 'shield', ds: [], ch: [ME + ' alarm modunu değiştirdiniz', 'Önceki mod: ' + ALARMN[old.alarm]] });
  if (!ids.length) return L;
  if (ids.length > 1) { var rs = ids.map(function (i) { return DEV[i][1]; }), one = rs.every(function (x) { return x === rs[0]; }), off = ids.every(function (i) { return !h.on[i]; }); return add({ x: (one ? ROOMN[rs[0]] + ': ' : '') + ids.length + (off ? ' cihaz kapatıldı' : ' cihaz ayarlandı'), k: 'dev', ic: off ? 'more' : 'bulb', ds: ids, m: 1, ch: [ME + ' toplu ayarladınız'].concat(ids.slice(0, 4).map(function (i) { return DEV[i][0] + ': ' + devText(h, i); })) }).filter(function (e, n) { return !(n === 1 && e.m && now - e.ts < 60000 && String(e.ds) === String(ids)); }); }
  var i = ids[0], tog = !!old.on[i] !== !!h.on[i], tx = tog && !h.on[i] ? ' kapatıldı' : tog && DEV[i][2] !== 'light' && DEV[i][2] !== 'blind' ? ' açıldı' : ': ' + devText(h, i), K = { light: 'bulb', blind: 'blinds', clim: 'snow', safe: 'sensor' };
  return add({ x: DEV[i][0] + tx, k: 'dev', ic: DEV[i][5] || K[DEV[i][2]] || 'plug', ds: [i], s: !tog || (h.on[i] && (DEV[i][2] === 'light' || DEV[i][2] === 'blind')) ? 1 : 0, ch: [ME + (tog ? (h.on[i] ? ' açtınız' : ' kapattınız') : ' ayarladınız'), ROOMN[DEV[i][1]] + ' · ' + DEV[i][0] + ': ' + devText(h, i)] }).filter(function (e, n) { return !(n === 1 && !tog && e.s && now - e.ts < 60000 && e.ds[0] === i); });
}
var LOGK = { dev: ['var(--tint)', 'var(--link)'], sec: ['var(--gt)', 'var(--gn)'], auto: ['var(--wt)', 'var(--wm)'], net: ['var(--rt)', 'var(--rd)'], emg: ['var(--rt)', 'var(--rd)'] };
function logList(h) { return (h.log || []).concat(LOG0).map(function (e, i) { var w = e.ts ? whenOf(e.ts) : dayShift(e.t), d = w.lastIndexOf(' '), c = LOGK[e.k]; return { i: i, key: String(e.ts || e.t), text: e.x, day: w.slice(0, d), at: w.slice(d + 1), time: w, by: e.by, k: e.k === 'emg' ? 'sec' : e.k, icon: P[e.ic] || P.auto, bg: c[0], fg: c[1], dot: c[1], ch: e.ch, ds: e.ds || [] }; }); }
function lastFor(h, id) { var e = logList(h).filter(function (x) { return x.ds.indexOf(id) >= 0; })[0]; return e ? e.time + ' · ' + (e.by === 'Siz' ? 'Siz değiştirdiniz' : e.by) : ''; }
function activityVals(c) {
  var h = c.state.home, f = c.state.af || 'all', all = logList(h), l = all.filter(function (e) { return f === 'all' || e.k === f; }), sel = all.filter(function (e) { return e.key === c.state.ev; })[0], days = [];
  l.forEach(function (e) { if (days.indexOf(e.day) < 0) days.push(e.day); });
  return { acts: days.map(function (d) { return { day: d, items: l.filter(function (e) { return e.day === d; }).map(function (e) { return Object.assign({}, e, { aria: e.text + ', ' + e.time + '. Nedenini göster', open: function () { c.setState({ ev: e.key }); }, bd: sel && sel.key === e.key ? '#2350D8' : 'var(--line)' }); }) }; }), noActs: !l.length,
    actF: [['all', 'Tümü'], ['sec', 'Güvenlik'], ['dev', 'Cihazlar'], ['auto', 'Otomasyon'], ['net', 'Bağlantı']].map(function (x) { var k = chip(x[0] === f); return Object.assign(k, { label: x[1], pick: function () { c.setState({ af: x[0], ev: null }); } }); }),
    evOpen: !!sel, evNone: !sel, evText: sel ? sel.text : '', evTime: sel ? sel.time : '', evIcon: sel ? sel.icon : P.auto, evBg: sel ? sel.bg : 'var(--tile)', evFg: sel ? sel.fg : 'var(--mu)', evBy: sel ? sel.by : '', chain: sel ? sel.ch.map(function (t, i) { return { t: t, n: i + 1, line: i < sel.ch.length - 1 ? 'var(--field)' : 'transparent' }; }) : [], closeEv: function () { c.setState({ ev: null }); } };
}
/* Acil durumlar */
var EMG = {
  smoke: { n: 'Duman algılandı', r: 'Mutfak', by: 'Duman dedektörü', ic: 'flame', bg: '#A81E14', lead: 'Evde kalmayın. Önce herkes dışarı çıksın.', steps: ['Evden çıkın, kapıyı arkanızdan kapatın.', 'Duman varsa eğilerek ilerleyin.', 'Dışarı çıkınca 112’yi arayın, içeri geri girmeyin.'], did: ['Tüm ışıklar açıldı', 'Klima ve havalandırma durduruldu', 'Evdekilere ve size bildirim gitti'], call: '112’yi ara' },
  leak: { n: 'Su kaçağı algılandı', r: 'Banyo', by: 'Su Kaçağı Sensörü', ic: 'drop', bg: '#8A4108', lead: 'Suyu kesin, ardından kaynağı bulun.', steps: ['Ana vananın kapandığını kontrol edin.', 'Su prizlere yaklaştıysa dokunmayın, sigortayı kapatın.', 'Kaçağın kaynağını bulun, gerekirse tesisatçı çağırın.'], did: ['Size ve evdekilere bildirim gitti'], call: 'Tesisatçıyı ara' },
  entry: { n: 'İzinsiz giriş algılandı', r: 'Arka kapı', by: 'Arka kapı sensörü', ic: 'shield', bg: '#A81E14', lead: 'Kameraya bakın. Tanımadığınız biriyse eve girmeyin.', steps: ['Dışarıdaysanız eve girmeyin.', 'Evdeyseniz kilitlenebilen bir odaya geçin.', '112’yi arayın, güvendeyseniz kamerayı izleyin.'], did: ['Siren çalıyor', 'Tüm ışıklar açıldı', 'Kameralar kayda geçti'], call: '112’yi ara' }
};
function emgOn(h) { return h.emg && Date.now() - h.emg.ts < 6e5 ? h.emg : null; }
function emgStart(c, t) {
  var h = getHome(), was = emgOn(h), base = was ? was.prev : { on: h.on, lv: h.lv, clim: h.clim, alarm: h.alarm }, on = Object.assign({}, base.on), lv = Object.assign({}, base.lv), E = EMG[t];
  if (t !== 'leak') Object.keys(DEV).forEach(function (i) { if (DEV[i][2] === 'light' && !HIDE[i]) { on[i] = true; lv[i] = 100; } });
  if (t === 'smoke') Object.keys(DEV).forEach(function (i) { if (DEV[i][2] === 'clim') on[i] = false; });
  put(c, { on: on, lv: lv, clim: base.clim, alarm: t === 'entry' ? 'away' : base.alarm, scene: '', read: false, emg: { type: t, ts: Date.now(), valve: t === 'leak' && !!h.rules.r2, prev: base } }, { x: E.n + ' (prova)', k: 'emg', ic: E.ic, by: E.by, ch: [E.r + ': ' + E.by + ' uyarı verdi'].concat(E.did) });
}
function emgEnd(c, how) { var h = getHome(), e = h.emg; if (!e) return; put(c, Object.assign({}, e.prev, { emg: null }), { x: how, k: 'emg', ic: 'shield', ch: [ME + ' uyarıyı kapattınız', 'Ev önceki durumuna döndü'] }); }
/* Sensörler: uyarı ve izleme durumuyla aynı şeyi söylesin */
function sensorsOf(h) {
  var e = emgOn(h), ok = { bg: 'var(--gt)', fg: 'var(--gn)' }, warn = { bg: 'var(--wt)', fg: 'var(--oi)' }, bad = { bg: 'var(--rt)', fg: 'var(--rd)' }, off = { bg: 'var(--tile)', fg: 'var(--tx2)' }, S = function (n, s, c) { return Object.assign({ name: n, state: s }, c); };
  return { win: h.on.m4 && !HIDE.m4 ? S('Mutfak penceresi', 'Açık', warn) : S('Mutfak penceresi', 'İzleme kapalı', off), smoke: e && e.type === 'smoke' ? S('Duman dedektörü', 'Duman var', bad) : S('Duman dedektörü', 'Normal', ok), leak: e && e.type === 'leak' ? S('Banyo su sensörü', 'Su var', bad) : h.on.b1 && !HIDE.b1 ? S('Banyo su sensörü', 'Pil %15', warn) : S('Banyo su sensörü', 'İzleme kapalı', off) };
}
function armWarnOf(h) { if (h.alarm === 'off') return ''; return (h.on.m4 && !HIDE.m4 ? ['Mutfak penceresi açık'] : []).concat([['front', 'Ön kapı'], ['garage', 'Garaj kapısı'], ['back', 'Arka kapı']].filter(function (x) { return !h.locks[x[0]]; }).map(function (x) { return x[1] + ' kilitli değil'; })).join(' · '); }
function camsLive(h) { return 2 + (h.on.g1 && !HIDE.g1 ? 1 : 0) + (h.on.c2 && !HIDE.c2 ? 1 : 0); }
function emgBanner(c) { var e = emgOn(c.state.home), E = e && EMG[e.type]; return { emgShow: !!e, emgText: E ? E.n + ' · ' + E.r : '', emgBg: E ? E.bg : '#A81E14' }; }
function alertVals(c) {
  var h = c.state.home, e = emgOn(h), t = e ? e.type : c.state.at || 'smoke', E = EMG[t], s = c.state, done = s.dn && !e, set = function (p) { c.setState(p); };
  var ppl = h.people.filter(function (p) { return !p.wait && p.role !== 'Misafir'; });
  return { al: E, alIcon: P[E.ic], alWhen: e ? whenOf(e.ts) : 'Şimdi', alLive: !done, alDone: !!done, alDoneText: s.dn || '', alSteps: E.steps.map(function (x, i) { return { n: i + 1, t: x }; }), alDid: E.did.concat(t === 'leak' ? [e && !e.valve ? 'Ana vana AÇIK' : 'Ana vana kapatıldı'] : []).map(function (x) { return { t: x }; }),
    alCall: s.cl ? 'Prototipte arama yapılmaz' : E.call, call: function () { set({ cl: true }); clearTimeout(c._q); c._q = setTimeout(function () { set({ cl: false }); }, 2600); },
    alMute: s.mu ? 'Siren susturuldu' : 'Sireni sustur', muSel: s.mu ? 'true' : 'false', mute: function () { set({ mu: !s.mu }); }, alTell: s.tl ? 'Herkese haber verildi' : 'Herkese haber ver', tlSel: s.tl ? 'true' : 'false', tell: function () { set({ tl: true }); },
    isLeak: t === 'leak', alValve: e && !e.valve ? 'Ana vanayı kapat' : 'Ana vanayı aç', valve: function () { var g = getHome(); if (emgOn(g)) put(c, { emg: Object.assign({}, g.emg, { valve: !g.emg.valve }) }, { x: g.emg.valve ? 'Ana vana açıldı' : 'Ana vana kapatıldı', k: 'emg', ic: 'drop', ch: [ME + ' vanayı değiştirdiniz'] }); }, valveOk: !!e,
    alEnd: s.sr ? 'Emin misiniz? Kapat' : t === 'entry' ? 'Tanıdık biri, alarmı kapat' : t === 'smoke' ? 'Yanlış alarm' : 'Kaçak giderildi', end: function () { if (!s.sr) { set({ sr: true }); clearTimeout(c._w); c._w = setTimeout(function () { set({ sr: false }); }, 4000); return; } emgEnd(c, E.n + ': ' + (t === 'leak' ? 'giderildi' : t === 'smoke' ? 'yanlış alarm' : 'alarm kapatıldı')); set({ sr: false, dn: t === 'leak' ? 'Kaçak giderildi olarak işaretlendi' : 'Alarm kapatıldı', at: t }); },
    alPpl: ppl.map(function (p) { return { ini: initials(p.name), name: p.name.split(' ')[0], bg: p.bg, st: s.tl ? (p.id === 'p1' ? 'Siz' : 'Haber verildi') : p.in ? 'Evde' : 'Dışarıda' }; }),
    alTypes: Object.keys(EMG).map(function (k) { return Object.assign(chip(k === t && !done), { label: { smoke: 'Duman', leak: 'Su', entry: Dil.on ? 'Break-in' : 'Giriş' }[k], pick: function () { emgStart(c, k); set({ dn: '', mu: false, tl: false, sr: false, cl: false }); } }); }) };
}
/* Bağlantı: neyin, neden koptuğu */
var NET = {
  power: { tab: 'Elektrik', n: 'Evde elektrik kesilmiş görünüyor', why: 'Modem ve hub 09:32’de aynı anda sustu. İkisi birden susunca neden çoğunlukla elektrik kesintisidir.', st: ['bad', 'unk', 'unk', 'unk'], ok: ['Kapı kilitleri pille çalışıyor', 'Su ve duman sensörleri pille çalışıyor'], no: ['Kameralar kayıt almıyor', 'Işıklar ve klima kapalı'], steps: ['Komşularınızda elektrik var mı, sorun.', 'Yalnızca sizde yoksa sigortayı kontrol ettirin.', 'Elektrik gelince ev kendiliğinden bağlanır.'], back: 'Gece gelirse ışıklar kendiliğinden yanmaz.' },
  net: { tab: 'İnternet', n: 'Evin interneti kesik', why: 'Hub çalışıyor ama internete çıkamıyor. Evdeki cihazlar birbirleriyle konuşmaya devam ediyor.', st: ['ok', 'bad', 'ok', 'ok'], ok: ['Otomasyonlar ve duvar anahtarları', 'Evdeyken bu uygulama'], no: ['Dışarıdan erişim ve bildirimler', 'Kamera kayıtlarının buluta yüklenmesi'], steps: ['Modemin internet ışığına bakın.', 'Modemi kapatıp 30 saniye sonra açın.', 'Düzelmezse internet sağlayıcınızı arayın.'], back: 'İnternet gelince biriken olaylar geçmişe eklenir.' },
  hub: { tab: 'Hub', n: 'Hub yanıt vermiyor', why: 'Elektrik ve internet var, ama hub 09:32’den beri sessiz. Sorun hub’ın kendisinde.', st: ['ok', 'ok', 'bad', 'unk'], ok: ['Duvar anahtarları', 'Kilitlerin tuş takımı'], no: ['Otomasyonlar ve sahneler', 'Uygulamadan kontrol'], steps: ['Hub’ın ışığının yandığını kontrol edin.', 'Prizden çekip 10 saniye sonra takın.', 'Açılması 2 dakika sürebilir.'], back: 'Ayarlarınız ve cihazlarınız silinmez.' },
  device: { tab: 'Tek cihaz', n: 'Yalnızca Hoparlör çevrimdışı', why: 'Hub, internet ve diğer cihazlar çalışıyor. Sorun yalnızca Salon’daki hoparlörde.', st: ['ok', 'ok', 'ok', 'warn'], ok: ['Diğer tüm cihazlar', 'Otomasyonlar ve sahneler'], no: ['Hoparlörden müzik ve sesli uyarı'], steps: ['Hoparlörün prize takılı olduğunu kontrol edin.', 'Kapatıp açın ve modeme yaklaştırın.', 'Olmazsa cihazı kaldırıp yeniden ekleyin.'], back: 'Son görülme: 2 gün önce.' },
  fine: { tab: 'Sorunsuz', n: 'Her şey bağlı', why: 'Elektrik, internet ve hub çalışıyor. Yalnızca Salon’daki hoparlör 2 gündür yanıt vermiyor.', st: ['ok', 'ok', 'ok', 'warn'], ok: ['Uzaktan erişim ve bildirimler', 'Otomasyonlar ve kameralar'], no: ['Hoparlör'], steps: [], back: '' }
};
function goEvent(c, k) { put(c, { evGo: { k: k, n: Date.now() } }, { off: 1 }); }
function goNet(c, v) { put(c, { conn: { v: v, n: Date.now() } }, { off: 1 }); }
function netStart() { var x = getHome().conn; return x && Date.now() - x.n < 15000 ? x.v : 'power'; }
function netVals(c) {
  var k = c.state.nt, N = NET[k], S = { ok: ['Çalışıyor', 'var(--gt)', 'var(--gn)', 'M5 12l5 5L20 7'], bad: ['Kesik', 'var(--rt)', 'var(--rd)', 'M6 6l12 12M18 6 6 18'], unk: ['Ulaşılamıyor', 'var(--tile)', 'var(--mu)', 'M9.5 9.500a2.5 2.5 0 1 1 3.5 2.300c-.6.3-1 .8-1 1.500v.7M12 17h.01'], warn: ['1 sorun', 'var(--wt)', 'var(--oi)', 'M12 7v6M12 17h.01'] }, good = k === 'fine', t = c.state.trying, soft = good || k === 'device';
  return { nt: N, ntBg: good ? 'var(--gt)' : k === 'device' ? 'var(--wt)' : 'var(--rt)', ntBd: good ? 'var(--line)' : k === 'device' ? 'var(--onw)' : 'var(--rl)', ntC: good ? 'var(--gn)' : k === 'device' ? 'var(--wm)' : 'var(--rd)', ntIc: good ? 'M5 12l5 5L20 7' : 'M12 3 2 20h20zM12 9v5M12 17h.01',
    chainN: ['Elektrik', 'İnternet', 'Hub', 'Cihazlar'].map(function (l, i) { var s = S[N.st[i]]; return { l: l, s: s[0], bg: s[1], fg: s[2], ic: s[3] }; }), ntOk: N.ok.map(function (x) { return { t: x }; }), ntNo: N.no.map(function (x) { return { t: x }; }), ntSteps: N.steps.map(function (x, i) { return { n: i + 1, t: x }; }), hasSteps: !!N.steps.length, showRetry: !good, ntBack: N.back,
    ntTabs: ['power', 'net', 'hub', 'device', 'fine'].map(function (x) { return Object.assign(chip(x === k), { label: NET[x].tab, pick: function () { clearTimeout(c._r); c.setState({ nt: x, trying: false, failed: false }); } }); }),
    retryText: t ? 'Deneniyor…' : 'Yeniden dene', ntMsg: c.state.failed ? 'Hâlâ bağlanılamadı. Aşağıdaki adımları deneyin.' : '', retry: function () { if (t) return; c.setState({ trying: true, failed: false }); c._r = setTimeout(function () { c.setState({ trying: false, failed: true }); }, 1600); } };
}
var PAGES = ["Main","Mobile-Activity","Mobile-AddDevice","Mobile-Alert","Mobile-Automation","Mobile-Automations","Mobile-Camera","Mobile-Climate","Mobile-Empty","Mobile-Energy","Mobile-Home","Mobile-Light","Mobile-Login","Mobile-Notifications","Mobile-Offline","Mobile-Onboarding","Mobile-Profile","Mobile-Room","Mobile-Rooms","Mobile-Security","Web-Activity","Web-Alert","Web-Automations","Web-Connection","Web-Energy","Web-Rooms","Web-Security","Web-Settings"];
function themed(v) { v.L = {}; PAGES.forEach(function (p) { v.L[p.replace(/-/g, '')] = p + '.dc.html'; }); return v; }

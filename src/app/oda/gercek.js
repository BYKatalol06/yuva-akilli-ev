// Gerçek yüzey fotoğrafları ve eşya modelleri: yalnızca evde kullanılanlar, gerektiği anda yüklenir.
// Kaynak: polyhaven.com (CC0). Dosyalar oda/gercek/ içindedir; resimler betiğin içinde taşındığı için site dosyadan açılınca da çalışır.
const Assets = (() => {
  const root = (document.currentScript && document.currentScript.src || 'oda/gercek.js').replace(/[^/]*$/, 'gercek/');
  // Malzeme numarası → [dosya, desenin gerçek boyu (m), parlaklık 0-1, kabartma, kendi renginin payı, desenin gücü]
  const SURFACES = {
    1: ['laminate_floor_02', 1.7, .62, .7, .6, 1.1], 2: ['large_floor_tiles_02', 1.8, .6, .8, 0, .55], 3: ['curly_teddy_natural', .5, 0, 1.3, 0, 1], 7: ['concrete_floor_02', 2.4, .35, .6, 0, .4], 9: ['herringbone_parquet', 2.6, .62, .7, .6, 1],
    10: ['marble_01', 1.5, .82, .1, 0, .25], 11: ['marble_01', 2.2, .86, .5, .5, .8], 12: ['wood_floor_deck', 1.8, .3, 1, 0, .8], 13: ['leafy_grass', 2, 0, 1, .45, 1], 20: ['leafy_grass', 3.2, 0, .8, .45, 1],
    14: ['red_brick_03', 1, .1, 1.4, .35, .9], 15: ['wood_plank_wall', 1.2, .35, 1, .2, .75], 16: ['long_white_tiles', 1.27, .8, .8, 0, .9], 17: ['white_plaster_02', 1.2, .05, .25, 0, .1], 19: ['white_plaster_02', 1.2, .05, .25, 0, .1], 21: ['white_plaster_02', 1.1, .06, .5, 0, .13],
    22: ['oak_veneer_01', 1.1, .45, .5, .6, 1], 23: ['walnut_veneer', 1.1, .45, .5, .6, 1], 24: ['rough_linen', .27, 0, 1, 0, 1], 25: ['velour_velvet', .28, .12, .8, 0, 1], 26: ['brown_leather', .4, .5, .9, 0, .8], 27: ['terry_cloth', .3, 0, 1.2, 0, .9], 28: ['cotton_jersey', .26, 0, 1, 0, 1],
    // Fotoğrafı olmayanlar: metal, seramik, lake boya
    29: [null, 1, .75, 0, 0, 0], 30: [null, 1, .9, 0, 0, 0], 31: [null, 1, .5, 0, 0, 0]
  };
  const LAYERS = [...new Set(Object.values(SURFACES).map(s => s[0]).filter(Boolean))];
  const store = {}, asked = {}; let told = 0;
  const bytes = s => { const b = atob(s), out = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) out[i] = b.charCodeAt(i); return out; };
  // Resmi istenen boyda tuvale çiz
  const paint = (img, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d', { willReadFrequently: w <= 256 }).drawImage(img, 0, 0, w, h); return c; };
  const picture = s => { const old = () => new Promise((yes, no) => { const i = new Image(); i.onload = () => yes(i); i.onerror = no; i.src = 'data:image/jpeg;base64,' + s; }); return typeof createImageBitmap === 'function' ? createImageBitmap(new Blob([bytes(s)], { type: 'image/jpeg' })).catch(old) : old(); };
  const api = {
    SURFACES, LAYERS, onload: null, get: id => store[id] || null,
    waiting: () => Object.keys(asked).filter(k => asked[k] === 1).length,
    // Varsa verir; yoksa yüklemeyi başlatır ve null döner
    need(id) {
      if (!store[id] && !asked[id]) { asked[id] = 1; const s = document.createElement('script'); s.src = root + id + '.js'; s.onerror = () => { asked[id] = 2; }; document.head.append(s); }
      return store[id] || null;
    },
    // Yüklenen dosya kendini buraya bildirir
    put(id, d) {
      Promise.all((d.pics || [d.pic, d.nor]).map(picture)).then(p => {
        if (d.pics) { const c = document.createElement('canvas'); c.width = 512 * p.length; c.height = 512; p.forEach((q, i) => c.getContext('2d').drawImage(q, i * 512, 0, 512, 512)); store[id] = { size: d.size, n: d.n, v: bytes(d.v), i: bytes(d.i), pic: c, mean: mean(d, c) }; }
        else store[id] = { mean: d.mean, pic: p[0], nor: p[1] };
        asked[id] = 3; clearTimeout(told); told = setTimeout(() => api.onload && api.onload(), 30);
      }).catch(() => { asked[id] = 2; });
    }, paint
  };
  // Modelin iki parçasının ortalama rengi (doğrusal): başka renk seçilince desen korunup renk değişsin
  function mean(d, pic) {
    const s = paint(pic, pic.width / 4, 128), w = s.width, px = s.getContext('2d').getImageData(0, 0, w, 128).data, v = new DataView(bytes(d.v).buffer), sum = [[0, 0, 0, 0], [0, 0, 0, 0]];
    for (let o = 0; o < v.byteLength; o += 16) { const g = sum[v.getUint8(o + 11) ? 1 : 0], q = 4 * (Math.min(127, v.getUint16(o + 14, true) >> 9) * w + Math.min(w - 1, Math.floor(v.getUint16(o + 12, true) / 65536 * w))); for (let k = 0; k < 3; k++) g[k] += Math.pow(px[q + k] / 255, 2.2); g[3]++; }
    return sum.map(g => g.slice(0, 3).map(x => Math.max(.004, x / (g[3] || 1))));
  }
  return api;
})();

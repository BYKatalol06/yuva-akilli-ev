// Yazı tiplerini web için küçültür: yalnızca Türkçe ve İngilizce harfleri bırakır, WOFF2 olarak kaydeder.
// Çalıştırma: node tools/make-fonts.js
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const IN = path.join(__dirname, '../design/fonts'), OUT = path.join(__dirname, '../src/fonts');

const KEEP = new Set();
const addRange = (a, b) => { for (let c = a; c <= b; c++) KEEP.add(c); };
addRange(0x20, 0x7e); addRange(0xa0, 0xff);
for (const ch of 'ĞğİıŞş–—‘’“”•…€₺→←−×Ω₂') KEEP.add(ch.codePointAt(0));

function readTables(font) {
  const tables = {};
  for (let i = 0, n = font.readUInt16BE(4); i < n; i++) {
    const at = 12 + i * 16, offset = font.readUInt32BE(at + 8);
    tables[font.toString('latin1', at, at + 4)] = font.subarray(offset, offset + font.readUInt32BE(at + 12));
  }
  return tables;
}

// cmap format 4: karakter → glif numarası
function glyphOf(cmap) {
  for (let i = 0, n = cmap.readUInt16BE(2); i < n; i++) {
    const t = cmap.subarray(cmap.readUInt32BE(8 + i * 8));
    if (t.readUInt16BE(0) !== 4) continue;
    const seg = t.readUInt16BE(6) / 2;
    return code => {
      for (let s = 0; s < seg; s++) {
        if (code > t.readUInt16BE(14 + s * 2)) continue;
        const start = t.readUInt16BE(16 + seg * 2 + s * 2); if (code < start) return 0;
        const delta = t.readUInt16BE(16 + seg * 4 + s * 2), rangeAt = 16 + seg * 6 + s * 2, range = t.readUInt16BE(rangeAt);
        if (!range) return (code + delta) & 0xffff;
        const g = t.readUInt16BE(rangeAt + range + (code - start) * 2); return g ? (g + delta) & 0xffff : 0;
      }
      return 0;
    };
  }
  throw Error('cmap format 4 yok');
}

// Kullanılmayan harflerin çizimini boşaltır; numaralar değişmediği için diğer tablolar geçerli kalır
function subsetGlyphs(tables) {
  const { glyf, head, maxp } = tables, long = head.readInt16BE(50) === 1, count = maxp.readUInt16BE(4);
  const at = i => long ? tables.loca.readUInt32BE(i * 4) : tables.loca.readUInt16BE(i * 2) * 2;
  const find = glyphOf(tables.cmap), used = new Set([0]), queue = [...KEEP].map(find);
  while (queue.length) {
    const g = queue.pop(); if (used.has(g)) continue; used.add(g);
    const d = glyf.subarray(at(g), at(g + 1)); if (!d.length || d.readInt16BE(0) >= 0) continue;
    for (let p = 10, flags; ;) { // bileşik harf: Ğ = G + şapka
      flags = d.readUInt16BE(p); queue.push(d.readUInt16BE(p + 2));
      p += 4 + (flags & 1 ? 4 : 2) + (flags & 8 ? 2 : flags & 64 ? 4 : flags & 128 ? 8 : 0);
      if (!(flags & 32)) break;
    }
  }
  const parts = [], loca = Buffer.alloc((count + 1) * 4); let size = 0;
  for (let g = 0; g < count; g++) {
    loca.writeUInt32BE(size, g * 4);
    if (!used.has(g)) continue;
    const d = glyf.subarray(at(g), at(g + 1)), pad = Buffer.alloc((4 - d.length % 4) % 4);
    parts.push(d, pad); size += d.length + pad.length;
  }
  loca.writeUInt32BE(size, count * 4);
  tables.glyf = Buffer.concat(parts); tables.loca = loca;
  tables.head = Buffer.from(head); tables.head.writeInt16BE(1, 50);
  return { find, used };
}

const u16 = (...n) => { const b = Buffer.alloc(n.length * 2); n.forEach((x, i) => b.writeUInt16BE(x & 0xffff, i * 2)); return b; };

// Ölçüler: kullanılmayan harflerin genişliği sıfırlanır, sıkışınca yer tutmaz
function subsetMetrics(tables, used) {
  const wide = tables.hhea.readUInt16BE(34), hmtx = tables.hmtx = Buffer.from(tables.hmtx);
  for (let g = 0; g < wide; g++) if (!used.has(g) && g !== wide - 1) hmtx.writeUInt32BE(0, g * 4);
}

// cmap: yalnızca KEEP içindeki karakterler, tek bir format 4 tablosu
function makeCmap(find) {
  const seg = [];
  for (const c of [...KEEP].sort((a, b) => a - b)) {
    const g = find(c), last = seg[seg.length - 1]; if (!g) continue;
    if (last && c === last[1] + 1 && g - c === last[2]) last[1] = c; else seg.push([c, c, g - c]);
  }
  seg.push([0xffff, 0xffff, 1]);
  const n = seg.length, top = 2 ** Math.floor(Math.log2(n)) * 2;
  return Buffer.concat([u16(0, 1, 3, 1, 0, 12, 4, 16 + n * 8, 0, n * 2, top, Math.log2(top / 2), n * 2 - top), u16(...seg.map(x => x[1])), u16(0), u16(...seg.map(x => x[0])), u16(...seg.map(x => x[2])), u16(...seg.map(() => 0))]);
}

// Bir kapsama tablosunda harfin sırası, yoksa -1
function covered(b, g) {
  const n = b.readUInt16BE(2);
  if (b.readUInt16BE(0) === 1) { for (let i = 0; i < n; i++) if (b.readUInt16BE(4 + i * 2) === g) return i; return -1; }
  for (let i = 4; i < 4 + n * 6; i += 6) if (g >= b.readUInt16BE(i) && g <= b.readUInt16BE(i + 2)) return b.readUInt16BE(i + 4) + g - b.readUInt16BE(i);
  return -1;
}
function classOf(b, g) {
  const n = b.readUInt16BE(b.readUInt16BE(0) === 1 ? 4 : 2);
  if (b.readUInt16BE(0) === 1) { const i = g - b.readUInt16BE(2); return i >= 0 && i < n ? b.readUInt16BE(6 + i * 2) : 0; }
  for (let i = 4; i < 4 + n * 6; i += 6) if (g >= b.readUInt16BE(i) && g <= b.readUInt16BE(i + 2)) return b.readUInt16BE(i + 4);
  return 0;
}

// Harf aralıkları (kerning): kullanılan her çiftin değeri eski tablodan okunur, sınıflara ayrılıp yeniden yazılır
function subsetKerning(gpos, glyphs) {
  const features = gpos.subarray(gpos.readUInt16BE(6)), lookups = gpos.subarray(gpos.readUInt16BE(8)), ids = new Set();
  for (let i = 0; i < features.readUInt16BE(0); i++) if (features.toString('latin1', 2 + i * 6, 6 + i * 6) === 'kern') {
    const f = features.subarray(features.readUInt16BE(6 + i * 6)); for (let k = 0; k < f.readUInt16BE(2); k++) ids.add(f.readUInt16BE(4 + k * 2));
  }
  const tables = [...ids].map(id => {
    const l = lookups.subarray(lookups.readUInt16BE(2 + id * 2));
    return Array.from({ length: l.readUInt16BE(4) }, (_, k) => {
      let t = l.subarray(l.readUInt16BE(6 + k * 2)), type = l.readUInt16BE(0);
      if (type === 9) { type = t.readUInt16BE(2); t = t.subarray(t.readUInt32BE(4)); }
      if (type !== 2 || t.readUInt16BE(4) !== 4 || t.readUInt16BE(6)) throw Error('Beklenmeyen kerning tablosu');
      return t;
    });
  });
  const inTable = (t, a, b) => {
    const i = covered(t.subarray(t.readUInt16BE(2)), a); if (i < 0) return null;
    if (t.readUInt16BE(0) === 2) return t.readInt16BE(16 + (classOf(t.subarray(t.readUInt16BE(8)), a) * t.readUInt16BE(14) + classOf(t.subarray(t.readUInt16BE(10)), b)) * 2);
    const set = t.subarray(t.readUInt16BE(10 + i * 2)); for (let k = 0; k < set.readUInt16BE(0); k++) if (set.readUInt16BE(2 + k * 4) === b) return set.readInt16BE(4 + k * 4);
    return null;
  };
  const pair = (a, b) => tables.reduce((sum, list) => { for (const t of list) { const v = inTable(t, a, b); if (v !== null) return sum + v; } return sum; }, 0);
  const rows = glyphs.map(a => glyphs.map(b => pair(a, b)));
  const group = lines => { const seen = new Map([[lines[0].map(() => 0).join(), 0]]); return { of: lines.map(l => { const k = l.join(); if (!seen.has(k)) seen.set(k, seen.size); return seen.get(k); }), n: seen.size }; };
  const first = group(rows), second = group(glyphs.map((_, j) => rows.map(r => r[j])));
  const classes = c => { const on = glyphs.map((g, i) => [g, c.of[i]]).filter(x => x[1]); return Buffer.concat([u16(2, on.length), ...on.map(([g, k]) => u16(g, g, k))]); };
  const cover = glyphs.filter((_, i) => first.of[i]), coverage = u16(1, cover.length, ...cover), c1 = classes(first), c2 = classes(second), values = new Array(first.n * second.n).fill(0);
  rows.forEach((r, i) => r.forEach((v, j) => { values[first.of[i] * second.n + second.of[j]] = v; }));
  const at = 16 + values.length * 2, pairs = Buffer.concat([u16(2, at, 4, 0, at + coverage.length, at + coverage.length + c1.length, first.n, second.n), u16(...values), coverage, c1, c2]);
  if (pairs.length > 0xffff) throw Error('Kerning tablosu çok büyük');
  const script = u16(4, 0, 0, 0xffff, 1, 0), tag = t => Buffer.from(t, 'latin1');
  const scripts = Buffer.concat([u16(2), tag('DFLT'), u16(14), tag('latn'), u16(14), script]), feature = Buffer.concat([u16(1), tag('kern'), u16(8, 0, 1, 0)]);
  return Buffer.concat([u16(1, 0, 10, 10 + scripts.length, 10 + scripts.length + feature.length), scripts, feature, u16(1, 4), u16(2, 0, 1, 8), pairs]);
}

const KNOWN = ['cmap', 'head', 'hhea', 'hmtx', 'maxp', 'name', 'OS/2', 'post', 'cvt ', 'fpgm', 'glyf', 'loca', 'prep', 'CFF ', 'VORG', 'EBDT', 'EBLC', 'gasp', 'hdmx', 'kern', 'LTSH', 'PCLT', 'VDMX', 'vhea', 'vmtx', 'BASE', 'GDEF', 'GPOS'];
const base128 = n => { const out = [n & 127]; while (n >>>= 7) out.unshift(n & 127 | 128); return Buffer.from(out); };

function toWoff2(tables) {
  const tags = Object.keys(tables).filter(t => KNOWN.includes(t) && t !== 'loca').sort(); tags.splice(tags.indexOf('glyf') + 1, 0, 'loca');
  const dir = Buffer.concat(tags.flatMap(t => [Buffer.from([KNOWN.indexOf(t) | (t === 'glyf' || t === 'loca' ? 0xc0 : 0)]), base128(tables[t].length)]));
  const raw = Buffer.concat(tags.map(t => tables[t]));
  const body = zlib.brotliCompressSync(raw, { params: { [zlib.constants.BROTLI_PARAM_MODE]: zlib.constants.BROTLI_MODE_FONT, [zlib.constants.BROTLI_PARAM_QUALITY]: 11, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: raw.length } });
  const head = Buffer.alloc(48), end = 48 + dir.length + body.length, pad = Buffer.alloc((4 - end % 4) % 4);
  head.write('wOF2', 0, 'latin1'); head.writeUInt32BE(0x00010000, 4); head.writeUInt32BE(end + pad.length, 8); head.writeUInt16BE(tags.length, 12);
  head.writeUInt32BE(12 + tags.length * 16 + tags.reduce((s, t) => s + Math.ceil(tables[t].length / 4) * 4, 0), 16);
  head.writeUInt32BE(body.length, 20); head.writeUInt16BE(1, 24);
  return Buffer.concat([head, dir, body, pad]);
}

fs.mkdirSync(OUT, { recursive: true });
for (const file of fs.readdirSync(IN).filter(f => f.endsWith('.ttf'))) {
  const font = fs.readFileSync(path.join(IN, file)), tables = readTables(font);
  const { find, used } = subsetGlyphs(tables);
  subsetMetrics(tables, used); tables.cmap = makeCmap(find);
  tables.GPOS = subsetKerning(tables.GPOS, [...new Set([...KEEP].map(find))].filter(Boolean).sort((a, b) => a - b));
  delete tables.GSUB; delete tables.GDEF; // boşaltılan harflere yönlendirme kalmasın
  tables.post = Buffer.concat([Buffer.from([0, 3, 0, 0]), tables.post.subarray(4, 32)]);
  const out = toWoff2(tables), name = file.replace('.ttf', '.woff2').toLowerCase();
  fs.writeFileSync(path.join(OUT, name), out);
  console.log(name, Math.round(font.length / 1024) + ' KB → ' + Math.round(out.length / 1024) + ' KB');
}

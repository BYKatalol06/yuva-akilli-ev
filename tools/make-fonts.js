// Yazı tiplerini web için küçültür: yalnızca Türkçe ve İngilizce harfleri bırakır, WOFF2 olarak kaydeder.
// Çalıştırma: node tools/make-fonts.js
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const IN = path.join(__dirname, '../design/fonts'), OUT = path.join(__dirname, '../src/fonts');

const KEEP = new Set();
const addRange = (a, b) => { for (let c = a; c <= b; c++) KEEP.add(c); };
addRange(0x20, 0x7e); addRange(0xa0, 0xff);
for (const ch of 'ĞğİıŞş–—‘’“”•…€₺→←−×') KEEP.add(ch.codePointAt(0));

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
  subsetGlyphs(tables);
  delete tables.GSUB; // boşaltılan harflere yönlendirme kalmasın
  tables.post = Buffer.concat([Buffer.from([0, 3, 0, 0]), tables.post.subarray(4, 32)]);
  const out = toWoff2(tables), name = file.replace('.ttf', '.woff2').toLowerCase();
  fs.writeFileSync(path.join(OUT, name), out);
  console.log(name, Math.round(font.length / 1024) + ' KB → ' + Math.round(out.length / 1024) + ' KB');
}

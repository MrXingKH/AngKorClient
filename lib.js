/* small dependency-free helpers (zip reader for .mrpack, safe paths, NeoForge version mapping) */
const zlib = require('zlib'), path = require('path');

function readZip(buf) {
  let e = buf.length - 22;
  while (e >= 0 && buf.readUInt32LE(e) !== 0x06054b50) e--;
  if (e < 0) throw new Error('Not a zip file');
  const n = buf.readUInt16LE(e + 10); let p = buf.readUInt32LE(e + 16); const ents = {};
  for (let i = 0; i < n; i++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error('Corrupt zip');
    const method = buf.readUInt16LE(p + 10), csize = buf.readUInt32LE(p + 20);
    const nl = buf.readUInt16LE(p + 28), el = buf.readUInt16LE(p + 30), cl = buf.readUInt16LE(p + 32), off = buf.readUInt32LE(p + 42);
    ents[buf.toString('utf8', p + 46, p + 46 + nl)] = { method, csize, usize: buf.readUInt32LE(p + 24), off };
    p += 46 + nl + el + cl;
  }
  const get = name => {
    const x = ents[name]; if (!x) throw new Error('Missing ' + name);
    const nl = buf.readUInt16LE(x.off + 26), el = buf.readUInt16LE(x.off + 28), s = x.off + 30 + nl + el;
    const raw = buf.subarray(s, s + x.csize);
    return x.method === 0 ? raw : zlib.inflateRawSync(raw);
  };
  return { names: Object.keys(ents), get, size: name => ents[name] && ents[name].usize };
}
function readNbt(buf) {
  const data = buf.length >= 2 && buf[0] === 0x1f && buf[1] === 0x8b
    ? zlib.gunzipSync(buf, { maxOutputLength: 8 * 1024 * 1024 })
    : buf;
  if (data.length > 8 * 1024 * 1024) throw new Error('NBT data is too large');
  let offset = 0;
  const need = n => { if (n < 0 || offset + n > data.length) throw new Error('Invalid NBT data'); };
  const byte = () => { need(1); return data.readInt8(offset++); };
  const short = () => { need(2); const value = data.readInt16BE(offset); offset += 2; return value; };
  const int = () => { need(4); const value = data.readInt32BE(offset); offset += 4; return value; };
  const string = () => {
    need(2); const length = data.readUInt16BE(offset); offset += 2;
    need(length); const value = data.toString('utf8', offset, offset + length); offset += length; return value;
  };
  const count = size => {
    const value = int();
    if (value < 0 || value > 100000 || value * size > data.length - offset) throw new Error('Invalid NBT collection size');
    return value;
  };
  const payload = (type, depth) => {
    if (depth > 64) throw new Error('NBT data is too deeply nested');
    if (type === 1) return byte();
    if (type === 2) return short();
    if (type === 3) return int();
    if (type === 4) { need(8); const value = data.readBigInt64BE(offset); offset += 8; return value; }
    if (type === 5) { need(4); const value = data.readFloatBE(offset); offset += 4; return value; }
    if (type === 6) { need(8); const value = data.readDoubleBE(offset); offset += 8; return value; }
    if (type === 7) { const length = count(1); need(length); const value = data.subarray(offset, offset + length); offset += length; return value; }
    if (type === 8) return string();
    if (type === 9) {
      const childType = byte(), length = count(1), values = [];
      if (childType < 0 || childType > 12 || (childType === 0 && length)) throw new Error('Invalid NBT list type');
      for (let i = 0; i < length; i++) values.push(payload(childType, depth + 1));
      return values;
    }
    if (type === 10) {
      const value = {};
      while (true) {
        const childType = byte();
        if (childType === 0) return value;
        if (childType < 0 || childType > 12) throw new Error('Invalid NBT tag type');
        const name = string();
        value[name] = payload(childType, depth + 1);
      }
    }
    if (type === 11 || type === 12) {
      const width = type === 11 ? 4 : 8, length = count(width), values = [];
      for (let i = 0; i < length; i++) {
        need(width);
        values.push(type === 11 ? data.readInt32BE(offset) : data.readBigInt64BE(offset));
        offset += width;
      }
      return values;
    }
    throw new Error('Invalid NBT tag type');
  };
  const rootType = byte();
  if (rootType !== 10) throw new Error('Invalid NBT root tag');
  string();
  return payload(rootType, 0);
}
function safeJoin(base, rel) {
  if (/^([a-zA-Z]:|[\\/])/.test(String(rel))) throw new Error('Unsafe path in modpack: ' + rel);
  const root = path.resolve(base), p = path.resolve(root, String(rel).replace(/\\/g, '/'));
  if (p !== root && !p.startsWith(root + path.sep)) throw new Error('Unsafe path in modpack: ' + rel);
  return p;
}
const neoMc = v => {
  const [a, b] = String(v).split(/[.-]/).map(Number);
  return a >= 26 ? `${a}.${b}` : (b === 0 ? `1.${a}` : `1.${a}.${b}`);
};
module.exports = { readZip, readNbt, safeJoin, neoMc };

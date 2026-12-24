/* Tiny local Yggdrasil-compatible skin server (the same idea HMCL uses).
   The game is started with authlib-injector pointing at this server, so for OFFLINE accounts it loads the
   player's skin/cape from here: Singleplayer, and your own view on offline-mode servers. Binds to 127.0.0.1 only. */
const http = require('http'), crypto = require('crypto'), fs = require('fs'), path = require('path');

/* same value Minecraft / offline-mode servers compute: UUID.nameUUIDFromBytes("OfflinePlayer:" + name) */
function offlineUuid(name) {
  const h = crypto.createHash('md5').update('OfflinePlayer:' + name, 'utf8').digest();
  h[6] = (h[6] & 0x0f) | 0x30; h[8] = (h[8] & 0x3f) | 0x80;
  return h.toString('hex');
}
const hex = s => String(s || '').replace(/-/g, '').toLowerCase();
const stripDataUrl = v => {
  if (Buffer.isBuffer(v)) return v;
  const s = String(v || '');
  const data = s.match(/^data:image\/[a-zA-Z0-9.+-]+;base64,(.*)$/);
  return data ? Buffer.from(data[1], 'base64') : Buffer.from(s, 'base64');
};

class SkinServer {
  constructor(dir, log) {
    this.dir = dir; this.log = log || (() => {}); this.profiles = new Map(); this.tex = new Map(); this.port = 0;
    const f = path.join(dir, 'skin-server-key.json');
    try { const j = JSON.parse(fs.readFileSync(f, 'utf8')); this.priv = j.priv; this.pub = j.pub; } catch {}
    if (!this.priv) {
      const k = crypto.generateKeyPairSync('rsa', { modulusLength: 2048, publicKeyEncoding: { type: 'spki', format: 'pem' }, privateKeyEncoding: { type: 'pkcs8', format: 'pem' } });
      this.priv = k.privateKey; this.pub = k.publicKey;
      try { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(f, JSON.stringify({ priv: this.priv, pub: this.pub })); } catch {}
    }
    this.pubDer = this.pub.replace(/-----[^-]+-----|\s/g, '');          // base64 DER (SubjectPublicKeyInfo)
  }
  start() {
    return new Promise((resolve, reject) => {
      if (this.server) return resolve(this.root);
      this.server = http.createServer((q, s) => this.handle(q, s));
      this.server.on('error', reject);
      this.server.listen(0, '127.0.0.1', () => { this.port = this.server.address().port; resolve(this.root); });
      this.server.unref();
    });
  }
  stop() { if (this.server) { this.server.close(); this.server = null; } }
  get root() { return `http://127.0.0.1:${this.port}`; }
  metadata() {
    return { meta: { serverName: 'AngKor Client', implementationName: 'AngKor Client', implementationVersion: '1.0', 'feature.non_email_login': true },
      skinDomains: ['127.0.0.1', 'localhost'], signaturePublickey: this.pub };
  }
  /* skin / cape are base64 PNG strings */
  register({ name, skin, model, cape }) {
    const id = offlineUuid(name), h = b => crypto.createHash('sha256').update(b).digest('hex').slice(0, 40);
    const sk = stripDataUrl(skin);
    const cp = cape ? stripDataUrl(cape) : null;
    this.tex.set(h(sk), sk); if (cp) this.tex.set(h(cp), cp);
    this.profiles.set(id, { id, name, skin: h(sk), cape: cp ? h(cp) : null, model: model === 'slim' ? 'slim' : 'default' });
    return id;
  }
  profileJson(p, signed) {
    const t = { SKIN: { url: `${this.root}/textures/${p.skin}` } };
    if (p.model === 'slim') t.SKIN.metadata = { model: 'slim' };
    if (p.cape) t.CAPE = { url: `${this.root}/textures/${p.cape}` };
    const value = Buffer.from(JSON.stringify({ timestamp: Date.now(), profileId: p.id, profileName: p.name, textures: t })).toString('base64');
    const prop = { name: 'textures', value };
    if (signed) prop.signature = crypto.sign('sha1', Buffer.from(value), this.priv).toString('base64');   // SHA1withRSA, like Mojang
    return { id: p.id, name: p.name, properties: [prop] };
  }
  handle(req, res) {
    const u = new URL(req.url, 'http://x'), p = u.pathname;
    const done = (code, body, type = 'application/json') => {
      const buf = body == null ? Buffer.alloc(0) : Buffer.isBuffer(body) ? body : Buffer.from(typeof body === 'string' ? body : JSON.stringify(body));
      this.log(`${req.method} ${p} -> ${code}`);
      res.writeHead(code, { 'Content-Type': type, 'Content-Length': buf.length }); res.end(buf);
    };
    const byName = n => [...this.profiles.values()].find(x => x.name.toLowerCase() === String(n).toLowerCase());
    let m;
    if (req.method === 'GET' && p === '/') return done(200, this.metadata());
    if (req.method === 'GET' && (m = p.match(/^\/sessionserver\/session\/minecraft\/profile\/([0-9a-fA-F-]{32,36})$/))) {
      const pr = this.profiles.get(hex(m[1]));
      return pr ? done(200, this.profileJson(pr, u.searchParams.get('unsigned') === 'false')) : done(204);
    }
    if (req.method === 'GET' && (m = p.match(/^\/textures\/([0-9a-f]{40})$/))) { const b = this.tex.get(m[1]); return b ? done(200, b, 'image/png') : done(404, { error: 'NotFound' }); }
    if (req.method === 'GET' && (m = p.match(/^\/api\/users\/profiles\/minecraft\/([^/]+)$/))) {
      const pr = byName(decodeURIComponent(m[1])); return pr ? done(200, { id: pr.id, name: pr.name }) : done(204);
    }
    if (req.method === 'POST' && p === '/api/profiles/minecraft') {
      let body = ''; req.on('data', d => { body += d; if (body.length > 65536) req.destroy(); });
      return req.on('end', () => { let names = []; try { names = JSON.parse(body); } catch {} done(200, (Array.isArray(names) ? names : []).map(byName).filter(Boolean).map(x => ({ id: x.id, name: x.name }))); });
    }
    if (req.method === 'GET' && p === '/minecraftservices/publickeys') return done(200, { profilePropertyKeys: [{ publicKey: this.pubDer }], playerCertificateKeys: [{ publicKey: this.pubDer }] });
    if (p === '/sessionserver/session/minecraft/join') return done(204);
    if (p === '/sessionserver/session/minecraft/hasJoined') return done(204);
    return done(404, { error: 'NotFound' });
  }
}
module.exports = { SkinServer, offlineUuid };

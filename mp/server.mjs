// Kicker Line multiplayer test server: serves the game and relays rider positions over a WebSocket (/ws).
// No dependencies. Run: node mp/server.mjs [port]   then share it with: cloudflared tunnel --url http://localhost:PORT
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const PORT = +process.argv[2] || 8777, ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const MAX_PLAYERS = 4;

// Riders' stats, one small file per save code in mp/saves (never handed out by name, not in git). A code is what a rider needs to get them back on another link.
const SAVES = path.join(path.dirname(new URL(import.meta.url).pathname), 'saves'), MAX_SAVES = 1000, MAX_BODY = 60000;
const W1 = 'frosty,sunny,windy,snowy,steep,quick,happy,lucky,brave,silent,golden,silver,wild,cosy,mighty,sleepy,icy,early,smooth,bold,crispy,misty,rapid,sharp,clever,gentle,giant,tiny,fancy,rusty,noble,jolly'.split(',');
const W2 = 'moose,wolf,bear,eagle,otter,lynx,raven,badger,marmot,falcon,hare,fox,yeti,goat,owl,elk,pine,cedar,glacier,summit,ridge,canyon,cabin,lantern,compass,avalanche,boulder,creek,meadow,comet,mitten,sled'.split(',');
const CODE = /^[a-z]{2,12}-[a-z]{2,12}-\d{4}$/, fileOf = code => path.join(SAVES, code + '.json');
const newCode = () => { for (;;) { const c = `${W1[crypto.randomInt(W1.length)]}-${W2[crypto.randomInt(W2.length)]}-${1000 + crypto.randomInt(9000)}`; if (!fs.existsSync(fileOf(c))) return c; } };
const readSave = code => { for (const f of [fileOf(code), fileOf(code) + '.old']) try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { /* the older copy, then nothing */ } return null; };
function writeSave(o) {   // whole or not at all, and yesterday's copy is kept beside it
  fs.mkdirSync(SAVES, { recursive: true }); const f = fileOf(o.code), old = f + '.old';
  if (fs.existsSync(f) && (!fs.existsSync(old) || Date.now() - fs.statSync(old).mtimeMs > 864e5)) { fs.copyFileSync(f, old); fs.utimesSync(old, new Date(), new Date()); }
  fs.writeFileSync(f + '.tmp', JSON.stringify(o)); fs.renameSync(f + '.tmp', f);
}
const tries = new Map(); setInterval(() => tries.clear(), 600000).unref();   // wrong codes and new saves, per visitor per ten minutes: nobody gets to guess their way in
const tired = (req, kind, max) => { const k = kind + (req.headers['cf-connecting-ip'] || req.socket.remoteAddress), n = tries.get(k) || 0; return { full: n >= max, hit: () => tries.set(k, n + 1) }; };
function saves(url, req, res) {
  const out = (code, o) => { if (res.headersSent) return; res.writeHead(code, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(o)); };
  if (req.method !== 'POST' || !/^application\/json/.test(req.headers['content-type'] || '')) return out(405, {});
  const parts = []; let n = 0; req.on('error', () => {});
  req.on('data', c => { n += c.length; if (n > MAX_BODY) { parts.length = 0; out(413, {}); req.destroy(); } else parts.push(c); });
  req.on('end', () => { try {
    let m; try { m = JSON.parse(Buffer.concat(parts).toString()); } catch { return out(400, {}); }
    if (!m || typeof m !== 'object' || m.code !== undefined && !(typeof m.code === 'string' && CODE.test(m.code))) return out(url === '/load' ? 404 : 400, {});
    const old = m.code ? readSave(m.code) : null;
    if (url === '/load') { const t = tired(req, 'l', 20); if (t.full) return out(429, {}); if (!old) { t.hit(); return out(404, {}); } return out(200, old); }
    if (!m.data || typeof m.data !== 'object' || Array.isArray(m.data)) return out(400, {});
    const data = {}; for (const k of Object.keys(m.data).slice(0, 60)) if (/^kickerline3d_\w{1,40}$/.test(k) && typeof m.data[k] === 'string' && m.data[k].length < 20000) data[k] = m.data[k];
    const dev = String(m.dev || '').slice(0, 20);
    if (old && +m.rev !== old.rev && dev !== old.dev) return out(409, {});   // played on since, somewhere else: never overwrite the newer one
    if (!old) { const t = tired(req, 's', 20); if (t.full) return out(429, {}); t.hit(); let c = 0; try { c = fs.readdirSync(SAVES).filter(f => f.endsWith('.json')).length; } catch { /* none yet */ } if (c >= MAX_SAVES) return out(507, {}); }
    const o = { code: m.code || newCode(), rev: Math.max(old?.rev || 0, Math.floor(+m.rev) || 0) + 1, dev, at: new Date().toISOString(), data }; writeSave(o); out(200, { code: o.code, rev: o.rev });
  } catch (e) { console.log('save failed:', e.code || e.message); out(500, {}); } });
}

const server = http.createServer((req, res) => {
  const url = req.url.split('?')[0];
  if (url === '/mp.json') { res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }); return res.end(JSON.stringify({ ws: '/ws', players: clients.size, save: 1 })); }
  if (url === '/save' || url === '/load') return saves(url, req, res);
  if (url !== '/' && url !== '/index.html') { res.writeHead(404); return res.end('not found'); }   // the link is public: the game is one page, and nothing else in this folder is handed out
  const file = path.join(ROOT, 'index.html');
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
    res.end(buf);
  });
});

const clients = new Map();   // socket -> {id}
let nextId = 1;
const uptime = () => Math.round(performance.now() * 10) / 10;   // the lifts run on this clock, so everybody's chairs are in the same place
function frame(text) {   // server -> client text frame (unmasked)
  const data = Buffer.from(text), n = data.length;
  const head = n < 126 ? Buffer.from([0x81, n]) : n < 65536 ? Buffer.from([0x81, 126, n >> 8, n & 255]) : null;
  return head ? Buffer.concat([head, data]) : null;
}
function broadcast(from, text) { const f = frame(text); if (!f) return; for (const s of clients.keys()) if (s !== from && !s.destroyed && s.writableLength < 60000) s.write(f); }   // (somebody whose line is stuck misses a few, instead of getting them all late)

server.on('upgrade', (req, socket) => {
  if (req.url.split('?')[0] !== '/ws' || clients.size >= MAX_PLAYERS) return socket.destroy();
  const accept = crypto.createHash('sha1').update(req.headers['sec-websocket-key'] + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  socket.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${accept}\r\n\r\n`);
  socket.setNoDelay(true);
  const used = new Set([...clients.values()].map(c => c.slot)), slot = [0, 1, 2, 3].find(i => !used.has(i)) ?? 0, me = { id: nextId++, seen: Date.now(), slot };   // slot: which track colour is theirs
  clients.set(socket, me);
  socket.write(frame(JSON.stringify({ t: 'hello', id: me.id, c: me.slot, now: uptime() })));
  console.log(`player ${me.id} joined (${clients.size} online)`);
  let buf = Buffer.alloc(0);
  socket.on('data', chunk => {
    buf = Buffer.concat([buf, chunk]); me.seen = Date.now();
    while (buf.length >= 2) {
      const op = buf[0] & 15, masked = buf[1] & 128;
      let len = buf[1] & 127, off = 2;
      if (len === 126) { if (buf.length < 4) return; len = buf.readUInt16BE(2); off = 4; }
      else if (len === 127) return socket.destroy();   // nothing we send is that big
      if (!masked || buf.length < off + 4 + len) { if (!masked) socket.destroy(); return; }
      const mask = buf.subarray(off, off + 4), data = Buffer.from(buf.subarray(off + 4, off + 4 + len));
      for (let i = 0; i < len; i++) data[i] ^= mask[i & 3];
      buf = buf.subarray(off + 4 + len);
      if (op === 8) { bye(); return socket.destroy(); }
      if (op === 9) { socket.write(Buffer.from([0x8a, 0])); continue; }   // ping -> pong
      if (op !== 1 || len > 8000) continue;
      try { const m = JSON.parse(data.toString()); if (m.t === 'p') { socket.write(frame(JSON.stringify({ t: 'p', c: +m.c || 0, now: uptime() }))); continue; } m.id = me.id; m.cs = me.slot; broadcast(socket, JSON.stringify(m)); } catch { /* ignore junk */ }
    }
  });
  const bye = () => { if (!clients.delete(socket)) return; broadcast(null, JSON.stringify({ t: 'bye', id: me.id })); console.log(`player ${me.id} left (${clients.size} online)`); };
  socket.on('close', bye); socket.on('error', bye);
});
// Riders send 30 times a second. One silent for 20 s is gone (closed tab, dead tunnel link): free the slot.
setInterval(() => { const t = Date.now(); for (const [s, me] of clients) if (t - me.seen > 20000) { s.destroy(); s.emit('close'); } }, 5000);
server.listen(PORT, () => console.log(`Kicker Line multiplayer on http://localhost:${PORT}  (max ${MAX_PLAYERS} riders)`));

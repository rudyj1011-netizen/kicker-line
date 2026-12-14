// Kicker Line multiplayer test server: serves the game and relays rider positions over a WebSocket (/ws).
// No dependencies. Run: node mp/server.mjs [port]   then share it with: cloudflared tunnel --url http://localhost:PORT
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const PORT = +process.argv[2] || 8777, ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const MAX_PLAYERS = 4;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' };

const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  if (url === '/mp.json') { res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }); return res.end(JSON.stringify({ ws: '/ws', players: clients.size })); }
  const file = path.join(ROOT, url === '/' ? 'index.html' : url);
  if (!file.startsWith(ROOT + path.sep) || /[\\/](backup|tools|mp|\.git)[\\/]/.test(file.slice(ROOT.length))) { res.writeHead(404); return res.end(); }
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(buf);
  });
});

const clients = new Map();   // socket -> {id}
let nextId = 1;
function frame(text) {   // server -> client text frame (unmasked)
  const data = Buffer.from(text), n = data.length;
  const head = n < 126 ? Buffer.from([0x81, n]) : n < 65536 ? Buffer.from([0x81, 126, n >> 8, n & 255]) : null;
  return head ? Buffer.concat([head, data]) : null;
}
function broadcast(from, text) { const f = frame(text); if (!f) return; for (const s of clients.keys()) if (s !== from && !s.destroyed) s.write(f); }

server.on('upgrade', (req, socket) => {
  if (req.url.split('?')[0] !== '/ws' || clients.size >= MAX_PLAYERS) return socket.destroy();
  const accept = crypto.createHash('sha1').update(req.headers['sec-websocket-key'] + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  socket.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${accept}\r\n\r\n`);
  socket.setNoDelay(true);
  const me = { id: nextId++, seen: Date.now() };
  clients.set(socket, me);
  socket.write(frame(JSON.stringify({ t: 'hello', id: me.id })));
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
      if (op !== 1 || len > 2000) continue;
      try { const m = JSON.parse(data.toString()); m.id = me.id; broadcast(socket, JSON.stringify(m)); } catch { /* ignore junk */ }
    }
  });
  const bye = () => { if (!clients.delete(socket)) return; broadcast(null, JSON.stringify({ t: 'bye', id: me.id })); console.log(`player ${me.id} left (${clients.size} online)`); };
  socket.on('close', bye); socket.on('error', bye);
});
// Riders send 15 times a second. One silent for 20 s is gone (closed tab, dead tunnel link): free the slot.
setInterval(() => { const t = Date.now(); for (const [s, me] of clients) if (t - me.seen > 20000) { s.destroy(); s.emit('close'); } }, 5000);
server.listen(PORT, () => console.log(`Kicker Line multiplayer on http://localhost:${PORT}  (max ${MAX_PLAYERS} riders)`));

const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const { randomBytes, randomUUID } = require('node:crypto');
const { networkInterfaces } = require('node:os');

const port = Number(process.env.SABBORA_PORT || 8787);
const folder = path.resolve(process.env.SABBORA_DATA || path.join(require('node:os').homedir(), 'Sabbora-Submissions'));
const teacher = process.env.SABBORA_TEACHER_KEY || randomBytes(24).toString('hex');
const rooms = new Map();
const roomConfig = room => ({ id: room.id, title: room.title, allowed: room.allowed });
const kinds = new Set(['audio', 'video', 'screen', 'image', 'link']);
const max = 20 * 1024 * 1024;
const extensions = {
  audio: new Set(['.webm', '.ogg', '.oga', '.mp4', '.m4a', '.aac', '.mp3', '.wav', '.flac', '.opus']),
  video: new Set(['.webm', '.mp4', '.mov', '.m4v', '.mkv', '.avi', '.3gp']),
  image: new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.heic', '.heif', '.avif', '.bmp'])
};
extensions.screen = extensions.video;
let uploads = 0;

async function body(req, limit) {
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw new Error('limit');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const send = (status, value) => {
    res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(value));
  };
  try {
    if (req.method === 'GET' && ['/', '/room.js', '/room.css'].includes(url.pathname)) {
      const file = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
      const data = await fs.readFile(path.join(__dirname, file));
      res.writeHead(200, {
        'Content-Type': { 'index.html': 'text/html; charset=utf-8', 'room.js': 'text/javascript; charset=utf-8', 'room.css': 'text/css' }[file],
        'Content-Security-Policy': "default-src 'self'; media-src 'self' blob:; frame-ancestors 'none'; base-uri 'none'",
        'Referrer-Policy': 'no-referrer'
      });
      return res.end(data);
    }
    const admin = req.headers.authorization === 'Bearer ' + teacher;
    if (req.method === 'POST' && url.pathname === '/api/rooms' && admin) {
      const config = JSON.parse(await body(req, 4096));
      const allowed = [...new Set(config.allowed || [])].filter(kind => kinds.has(kind));
      const title = String(config.title || '').trim().slice(0, 150);
      if (!title || !allowed.length) return send(400, { error: 'invalid' });
      const id = randomBytes(12).toString('hex');
      const room = { id, title, allowed, open: true, items: [] };
      await fs.mkdir(path.join(folder, id), { recursive: true, mode: 0o700 });
      await fs.writeFile(path.join(folder, id, 'room.json'), JSON.stringify(roomConfig(room)), { mode: 0o600 });
      rooms.set(id, room);
      return send(201, room);
    }
    if (req.method === 'GET' && url.pathname === '/api/rooms' && admin) {
      return send(200, [...rooms.values()].map(roomConfig));
    }
    const match = /^\/api\/rooms\/([a-f0-9]{24})(?:\/(close|submit|items)(?:\/([a-f0-9-]{36}))?)?$/.exec(url.pathname);
    const room = match && rooms.get(match[1]);
    if (!room) return send(404, { error: 'missing' });
    const [, id, operation, itemId] = match;
    const dir = path.join(folder, id);
    if (req.method === 'GET' && !operation) {
      const { title, allowed, open } = room;
      return send(200, admin ? room : { title, allowed, open });
    }
    if (req.method === 'POST' && operation === 'close' && admin) {
      room.open = false;
      return send(200, { open: false });
    }
    if (req.method === 'POST' && operation === 'submit' && !itemId) {
      if (!room.open) return send(409, { error: 'closed' });
      const kind = req.headers['x-kind'];
      const name = decodeURIComponent(req.headers['x-name'] || '').trim().slice(0, 100);
      if (!name || !room.allowed.includes(kind)) return send(400, { error: 'invalid' });
      if (uploads >= 8) return send(429, { error: 'busy' });
      uploads++;
      let data;
      try { data = await body(req, kind === 'link' ? 4096 : max); }
      finally { uploads--; }
      if (!data.length) return send(400, { error: 'empty' });
      let extension = '';
      if (kind === 'link') {
        const link = new URL(data.toString('utf8').trim());
        if (!['https:', 'http:'].includes(link.protocol)) return send(400, { error: 'invalid' });
        extension = '.txt';
      } else {
        const original = decodeURIComponent(req.headers['x-filename'] || '');
        extension = path.extname(original).toLowerCase();
        if (!extensions[kind].has(extension)) return send(415, { error: 'type' });
      }
      if (!room.open) return send(409, { error: 'closed' });
      const item = { id: randomUUID(), kind, name, extension, size: data.length, at: new Date().toISOString() };
      await fs.writeFile(path.join(dir, item.id + extension), data, { flag: 'wx', mode: 0o600 });
      try {
        await fs.writeFile(path.join(dir, item.id + '.json'), JSON.stringify(item), { flag: 'wx', mode: 0o600 });
      } catch (error) {
        await fs.unlink(path.join(dir, item.id + extension));
        throw error;
      }
      room.items.push(item);
      return send(201, { received: true });
    }
    const item = admin && operation === 'items' && room.items.find(entry => entry.id === itemId);
    if (item) {
      const file = path.join(dir, item.id + item.extension);
      if (req.method === 'GET') {
        const data = await fs.readFile(file);
        res.writeHead(200, { 'Content-Type': 'application/octet-stream', 'Content-Disposition': 'attachment', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
        return res.end(data);
      }
      if (req.method === 'DELETE') {
        await fs.rm(file, { force: true });
        await fs.rm(path.join(dir, item.id + '.json'), { force: true });
        room.items = room.items.filter(entry => entry !== item);
        return send(200, { deleted: true });
      }
    }
    return send(403, { error: 'forbidden' });
  } catch (error) {
    if (!res.headersSent) send(error.message === 'limit' ? 413 : 400, { error: 'request' });
  }
});
async function start() {
  await fs.mkdir(folder, { recursive: true, mode: 0o700 });
  for (const id of await fs.readdir(folder)) {
    if (!/^[a-f0-9]{24}$/.test(id)) continue;
    const dir = path.join(folder, id);
    try {
      const room = JSON.parse(await fs.readFile(path.join(dir, 'room.json'), 'utf8'));
      room.open = false;
      room.items = [];
      for (const entry of await fs.readdir(dir)) {
        if (!/^[a-f0-9-]{36}\.json$/.test(entry)) continue;
        try { room.items.push(JSON.parse(await fs.readFile(path.join(dir, entry), 'utf8'))); }
        catch { console.warn('Unreadable submission metadata:', entry); }
      }
      rooms.set(id, room);
    } catch { console.warn('Unreadable activity:', id); }
  }
  server.listen(port, process.env.SABBORA_BIND || '0.0.0.0', () => {
  console.log('Teacher / المعلم: http://localhost:' + port + '/#teacher=' + teacher);
  for (const adapter of Object.values(networkInterfaces()).flat()) {
    if (adapter.family === 'IPv4' && !adapter.internal) console.log('LAN / شبكة الفصل: http://' + adapter.address + ':' + port);
  }
  console.log('Files / مجلد الحفظ: ' + folder);
});

}
start().catch(error => { console.error(error.message); process.exitCode = 1; });

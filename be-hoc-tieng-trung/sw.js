/* Bé học tiếng Trung – bộ nhớ đệm để chạy offline. Đổi VERSION khi cập nhật game để máy tải bản mới. */
const VERSION = 'bhtt-v11';
const FILES = ['./', 'index.html', 'app.js', 'data.js', 'images.js', 'audio-index.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION);
    await c.addAll(FILES);
    /* Âm thanh các từ chính (≈ 0,6 MB) lưu sẵn để chạy offline; câu ghép lưu dần khi nghe. */
    try {
      const src = await (await fetch('audio-index.js', { cache: 'no-cache' })).text();
      const idx = JSON.parse(src.slice(src.indexOf('{'), src.lastIndexOf('}') + 1));
      const words = (idx.words || []).map(h => 'audio/zh/' + h + '.mp3');
      await Promise.all(words.map(u => c.add(u).catch(() => {})));
    } catch (err) {}
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('bhtt-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
/* Trình phát của Safari đòi trả lời theo từng đoạn (Range), nên file âm thanh được cắt đoạn ở đây. */
async function audio(req) {
  const c = await caches.open(VERSION);
  let r = await c.match(req.url);
  if (!r) { const n = await fetch(req.url); if (n.ok) c.put(req.url, n.clone()); r = n; }
  const range = req.headers.get('range');
  if (!range || r.status !== 200) return r;
  const buf = await r.arrayBuffer(), m = /bytes=(\d*)-(\d*)/.exec(range) || [];
  const start = +m[1] || 0, end = Math.min(m[2] ? +m[2] : buf.byteLength - 1, buf.byteLength - 1);
  return new Response(buf.slice(start, end + 1), { status: 206, headers: { 'Content-Type': 'audio/mpeg', 'Content-Range': 'bytes ' + start + '-' + end + '/' + buf.byteLength, 'Content-Length': String(end - start + 1) } });
}
/* Có mạng thì lấy bản mới nhất, mất mạng thì dùng bản đã lưu. Phông chữ Google cũng được lưu lại sau lần tải đầu. */
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  const font = /^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (req.method !== 'GET' || (url.origin !== location.origin && !font)) return;
  if (url.origin === location.origin && url.pathname.includes('/audio/')) { e.respondWith(audio(req)); return; }
  const key = req.mode === 'navigate' ? 'index.html' : req;
  const net = url.origin === location.origin ? new Request(req.url, { cache: 'no-cache' }) : req;
  e.respondWith(
    fetch(net).then(r => { if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(VERSION).then(ch => ch.put(key, c)); } return r; })
      .catch(() => caches.match(key).then(hit => hit || caches.match(req, { ignoreSearch: true })))
  );
});

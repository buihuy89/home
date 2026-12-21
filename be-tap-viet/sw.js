/* Bé tập viết – bộ nhớ đệm để chạy offline. Đổi VERSION khi cập nhật game để máy tải bản mới. */
const VERSION = 'btv-v1';
const FILES = ['./', 'index.html', 'app.js', 'data.js', 'audio-index.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION);
    await c.addAll(FILES);
    /* Toàn bộ giọng đọc (≈ 2 MB) lưu sẵn để chạy offline; file nào lỗi thì lưu dần khi nghe. */
    try {
      const src = await (await fetch('audio-index.js', { cache: 'no-cache' })).text();
      const idx = JSON.parse(src.slice(src.indexOf('{'), src.lastIndexOf('}') + 1));
      const ids = [...new Set(Object.values(idx))];
      await Promise.all(ids.map(h => c.add('audio/vi/' + h + '.mp3').catch(() => {})));
    } catch (err) {}
    /* Phông chữ (cả chữ viết tay Playwrite VN) lưu luôn lúc cài, để lần đầu mất mạng vẫn có chữ mẫu. */
    try {
      const html = await (await fetch('index.html', { cache: 'no-cache' })).text();
      const css = (html.match(/https:\/\/fonts\.googleapis\.com\/css2[^"]+/) || [])[0];
      if (css) {
        const url = css.replace(/&amp;/g, '&'), r = await fetch(url);
        if (r.ok) {
          await c.put(url, r.clone());
          const files = [...new Set((await r.text()).match(/https:\/\/fonts\.gstatic\.com\/[^)'"]+/g) || [])];
          await Promise.all(files.map(f => c.add(f).catch(() => {})));
        }
      }
    } catch (err) {}
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('btv-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  const font = /^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (req.method !== 'GET' || (url.origin !== location.origin && !font)) return;
  /* Âm thanh không đổi theo tên file: lấy từ bộ nhớ trước, chưa có mới tải. */
  if (url.origin === location.origin && url.pathname.includes('/audio/')) {
    e.respondWith(caches.open(VERSION).then(c => c.match(req.url).then(hit => hit || fetch(req).then(r => { if (r.ok) c.put(req.url, r.clone()); return r; }))));
    return;
  }
  /* Có mạng thì lấy bản mới nhất, mất mạng thì dùng bản đã lưu. Phông chữ Google cũng được lưu lại sau lần tải đầu. */
  const key = req.mode === 'navigate' ? 'index.html' : req;
  const net = url.origin === location.origin ? new Request(req.url, { cache: 'no-cache' }) : req;
  e.respondWith(
    fetch(net).then(r => { if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(VERSION).then(ch => ch.put(key, c)); } return r; })
      .catch(() => caches.match(key, { ignoreVary: true }).then(hit => hit || caches.match(req, { ignoreSearch: true, ignoreVary: true })))
  );
});

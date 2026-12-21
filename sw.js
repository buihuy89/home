/* Sân chơi của bé – offline cache cho trang chủ và Bé vui học toán.
   Bé tô màu có service worker riêng trong be-to-mau/.
   Đổi VERSION khi cập nhật để máy tải bản mới. */
const VERSION = 'hub-v1';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png',
  'be-hoc-toan/', 'be-hoc-toan/index.html', 'be-hoc-toan/icon-192.png', 'be-hoc-toan/icon-512.png', 'be-to-mau/icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('hub-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.includes('/be-to-mau/') && !url.pathname.endsWith('/be-to-mau/icon-512.png')) return;
  // Network first so updates show up at once; fall back to the cache offline.
  e.respondWith(fetch(req).then(r => {
    if (r.ok) { const c = r.clone(); caches.open(VERSION).then(ch => ch.put(req, c)); }
    return r;
  }).catch(() => caches.match(req, { ignoreSearch: true })));
});

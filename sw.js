/* Sân chơi của bé – offline cache cho trang chủ và Bé vui học toán.
   Bé tô màu, Bé học tiếng Trung, Bé tập viết và Nhân vật của bé có service worker riêng trong thư mục của mình.
   Đổi VERSION khi cập nhật để máy tải bản mới. */
const VERSION = 'hub-v12';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png',
  'be-hoc-toan/', 'be-hoc-toan/index.html', 'be-hoc-toan/audio-index.js', 'be-hoc-toan/lines.js', 'be-hoc-toan/art.js', 'be-hoc-toan/app.js', 'be-hoc-toan/icon-192.png', 'be-hoc-toan/icon-512.png', 'be-to-mau/icon-512.png', 'be-hoc-tieng-trung/icon-512.png', 'be-tap-viet/icon-512.png', 'nhan-vat-cua-be/icon-512.png',
  'audio/be-hoc-toan.mp3', 'audio/be-to-mau.mp3', 'audio/be-hoc-tieng-trung.mp3', 'audio/be-tap-viet.mp3', 'audio/nhan-vat-cua-be.mp3'];
/* Lời dẫn của Bé vui học toán (≈ 5 MB (lời đọc phép tính cộng/trừ không tải trước)) lưu sẵn để chạy offline; lỗi thì bỏ qua, file nào thiếu sẽ lưu dần khi nghe. */
async function precacheToan() {
  try {
    const c = await caches.open(VERSION);
    const src = await (await fetch('be-hoc-toan/audio-index.js', { cache: 'no-cache' })).text();
    const idx = JSON.parse(src.slice(src.indexOf('{'), src.lastIndexOf('}') + 1));
    /* Lời đọc phép tính (cộng/trừ) rất nhiều nên không tải trước: nghe tới đâu lưu tới đó. */
    await Promise.all(Object.entries(idx).filter(([k]) => !/ (cộng|trừ) /.test(k)).map(([, f]) => c.add('be-hoc-toan/audio/' + f).catch(() => {})));
  } catch (err) {}
}
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(precacheToan).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('hub-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
/* Trình phát của Safari đòi trả lời theo từng đoạn (Range) cho file âm thanh; chỉ áp dụng cho /audio/ ở gốc trang chủ. */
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
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if ((url.pathname.startsWith(new URL('audio/', registration.scope).pathname) || url.pathname.startsWith(new URL('be-hoc-toan/audio/', registration.scope).pathname)) && url.pathname.endsWith('.mp3')) { e.respondWith(audio(req)); return; }
  // Games with their own service worker manage their own files (only their tile icons are cached here).
  const own = ['/be-to-mau/', '/be-hoc-tieng-trung/', '/be-tap-viet/', '/nhan-vat-cua-be/'].find(p => url.pathname.includes(p));
  if (own && !url.pathname.endsWith(own + 'icon-512.png')) return;
  // Network first so updates show up at once; fall back to the cache offline.
  e.respondWith(fetch(req).then(r => {
    if (r.ok) { const c = r.clone(); caches.open(VERSION).then(ch => ch.put(req, c)); }
    return r;
  }).catch(() => caches.match(req, { ignoreSearch: true })));
});

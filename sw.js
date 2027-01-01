// Chạy offline: lấy bản mới từ mạng trước, mất mạng thì dùng bản đã lưu.
// Không đụng tới api.github.com (dữ liệu đã có bộ nhớ riêng trong app).
const CACHE = 'oops-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (url.origin !== location.origin && !url.hostname.includes('fonts.g')) return;
  e.respondWith(
    fetch(e.request)
      .then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return res; })
      .catch(() => caches.match(e.request, { ignoreSearch: url.pathname.endsWith('keys.json') }))
  );
});

const CACHE = 'casio-yenthy-v8';
const ASSETS = ['./', './index.html', './firebase-config.js', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/icon-180.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  const cacheable = u.origin === self.location.origin || u.hostname === 'www.gstatic.com' || u.hostname.startsWith('fonts.');
  if (!cacheable) return; // máy chủ Firebase: luôn đi thẳng, không lưu đệm
  // trang và cấu hình: ưu tiên mạng để nhận bản mới, mất mạng thì dùng bản đã lưu
  if (u.origin === self.location.origin && (u.pathname.endsWith('/') || u.pathname.endsWith('.html') || u.pathname.endsWith('firebase-config.js'))) {
    e.respondWith(fetch(e.request).then(res => { const cp = res.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); return res; }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(res => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); } return res; })));
});

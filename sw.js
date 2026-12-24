const CACHE = 'noor-v2';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
  ...['app', 'auth', 'firestore'].map(m => `https://www.gstatic.com/firebasejs/10.12.2/firebase-${m}-compat.js`)];
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  const fixed = /gstatic\.com|fonts\.googleapis\.com|api\.alquran\.cloud/.test(u.hostname);
  if (!fixed && u.origin !== location.origin) return;
  const save = res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); } return res; };
  // own files: newest first, cache when offline; libraries and surahs: cache first
  e.respondWith(fixed
    ? caches.match(r).then(hit => hit || fetch(r).then(save))
    : fetch(r).then(save).catch(() => caches.match(r, { ignoreSearch: true }).then(h => h || caches.match('index.html'))));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window' }).then(l => l.length ? l[0].focus() : clients.openWindow('./')));
});

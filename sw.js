// Menüplanung – Service Worker (Offline-Betrieb und Update-Erkennung)
const VERSION = '0.6.9';
const CACHE = 'mnp-cache-' + VERSION;
const DATEIEN = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'qrcode.js', 'jsQR.js'];

self.addEventListener('install', e => {
  // cache: 'reload' – nie eine alte Datei aus dem Browser-Zwischenspeicher übernehmen
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(DATEIEN.map(d =>
    fetch(new Request(d, { cache: 'reload' })).then(r => { if (!r.ok) throw new Error(d); return c.put(d, r); })
  ))));
});

self.addEventListener('activate', e => {
  // nur die eigenen alten Caches löschen (alle Apps unter app-laden.github.io teilen sich den Speicher)
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('mnp-cache-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('message', e => { if (e.data === 'skipWaiting') self.skipWaiting(); });

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  if (new URL(r.url).origin !== location.origin) return;
  if (r.mode === 'navigate') {
    e.respondWith(caches.open(CACHE).then(c => c.match('index.html')).then(x => x || fetch(r)));
    return;
  }
  e.respondWith(caches.open(CACHE).then(c => c.match(r, { ignoreSearch: true })).then(x => x || fetch(r)));
});

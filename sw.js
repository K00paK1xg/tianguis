// Offline support. Raise the number whenever you change any file, so phones pick up the new version.
const CACHE = 'tianguis-13';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'content.js', 'story.js', 'art.js', 'manifest.webmanifest', 'icon-192.png', 'fonts/figtree.woff2', 'fonts/lilita-one.woff2', 'fonts/playfair.woff2', 'fonts/lobster.woff2', 'fonts/patrick-hand.woff2', 'fonts/limelight.woff2', 'fonts/racing-sans-one.woff2', 'fonts/special-elite.woff2', 'fonts/grandstander.woff2', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('tianguis-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => {
    if (r.ok || r.type === 'opaque') { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  })));
});

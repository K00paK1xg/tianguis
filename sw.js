// Offline support and updates.
// On every release, raise this number and VERSION in app.js to match. That is what tells phones there is something new.
const CACHE = 'tianguis-32';
const CORE = ['./', 'index.html', 'style.css', 'app.js', 'content.js', 'story.js', 'sounds.js', 'voice.js', 'art.js'];
const EXTRA = ['manifest.webmanifest', 'icon-192.png', 'icon-512.png', ...['figtree', 'lilita-one', 'playfair', 'lobster', 'patrick-hand', 'limelight', 'racing-sans-one', 'special-elite', 'grandstander'].map(f => `fonts/${f}.woff2`)];
const latest = f => new Request(f, { cache: 'reload' }); // skip the browser's own copy, which can be minutes out of date

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await c.addAll(CORE.map(latest));
  // Caught halfway through a GitHub rebuild, or app.js wasn't uploaded: keep the working version and try again later
  if (!(await (await c.match('app.js')).text()).includes(`const VERSION = ${CACHE.slice(9)};`)) { await caches.delete(CACHE); throw new Error('app.js and sw.js are from different versions'); }
  await Promise.allSettled(EXTRA.map(f => c.add(latest(f)))); // a missing font must not block an update
  // Versions up to 13 have no update button, so replace those straight away. Later ones wait for the button.
  if ((await caches.keys()).some(k => +(/^tianguis-(\d+)$/.exec(k)?.[1] ?? 99) < 14)) self.skipWaiting();
})()));
self.addEventListener('message', e => { if (e.data === 'update') self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('tianguis-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), hit = await c.match(e.request, { ignoreSearch: true });
    if (hit) return hit;
    try { const r = await fetch(e.request); if (r.ok) e.waitUntil(c.put(e.request, r.clone())); return r; }
    catch (err) { const page = e.request.mode === 'navigate' && await c.match('index.html'); if (page) return page; throw err; }
  })());
});

// Service worker: keeps the site installable, and caches static assets
// (photos, fonts, sounds, logos) stale-while-revalidate for instant repeat visits.
// Menu data, orders, order-status and every /api call always go straight to the
// network, never a cache.
// Waiter tablet (offline mode): the waiter page, its scripts/styles, the menu
// data and the item photos are also kept so the page still opens with no
// internet. Those are network-first (fresh when online, cached copy when not).
const CACHE = 'olv-static-v2';
const PAGES = 'olv-pages-v1'; // waiter shell + menu.json (network-first)
const STATIC = /^\/assets\/(photos|fonts|sounds|motion\/vendor)\/|^\/assets\/[^/]+\.(webp|png|jpg|svg)$/;
const SHELL = /^\/(waiter(\.html)?|data\/menu\.json|assets\/(olv-theme\.css|olv-staff\.css|back-nav\.js|olv-sounds\.js))$/;
const IMG_HOST = /^https:\/\/[a-z0-9]+\.supabase\.co\/storage\//;
self.addEventListener('install', (e) => { self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k !== PAGES).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// network first; if the network fails or is slow (>4s) and we hold a copy, use the copy
function networkFirst(r, key) {
  return caches.open(PAGES).then((c) => {
    const net = fetch(r).then((res) => { if (res.ok) c.put(key, res.clone()); return res; });
    return new Promise((resolve, reject) => {
      const t = setTimeout(() => c.match(key).then((h) => { if (h) resolve(h); }), 4000);
      net.then((res) => { clearTimeout(t); resolve(res); },
        (err) => { clearTimeout(t); c.match(key).then((h) => (h ? resolve(h) : reject(err))); });
    });
  });
}
function staleWhileRevalidate(r) {
  return caches.open(CACHE).then((c) => c.match(r).then((hit) => {
    const net = fetch(r).then((res) => { if (res.ok || res.type === 'opaque') c.put(r, res.clone()); return res; });
    if (hit) { net.catch(() => {}); return hit; }
    return net;
  }));
}
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || r.headers.has('range')) return;
  if (u.origin === location.origin) {
    if (SHELL.test(u.pathname)) {
      // navigations to /waiter and /waiter.html share one cache entry
      const key = u.pathname.startsWith('/waiter') ? '/waiter.html' : u.pathname;
      e.respondWith(networkFirst(r, key));
      return;
    }
    if (STATIC.test(u.pathname)) { e.respondWith(staleWhileRevalidate(r)); return; }
    return;
  }
  // item photos hosted on Supabase storage (opaque, cache-only-for-images)
  if (r.destination === 'image' || IMG_HOST.test(r.url)) {
    if (IMG_HOST.test(r.url)) e.respondWith(staleWhileRevalidate(r));
  }
});

// Keeps the app on the device so it opens without a connection. Raise V at every update.
const V = 'mb-14', FILES = ['./', 'index.html', 'app.css', 'privacy.html', 'manifest.webmanifest', 'vendor/supabase.js', 'vendor/figtree.woff2', 'icons/icon.svg', 'icons/icon-192.png', ...['app', 'core', 'store', 'i18n', 'config', 'recipes', 'steps', 'why', 'tips', 'art', 'privacy', 'version', 'batch'].map(f => `js/${f}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil((async () => {
  const old = (await caches.keys()).filter(x => x.startsWith('mb-') && x !== V); await Promise.all(old.map(x => caches.delete(x))); await self.clients.claim();
  // Pages from before version 9 cannot reload themselves, so do it for them once.
  if (old.some(x => +x.slice(3) < 9)) for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url).catch(() => { });
})()));
self.addEventListener('fetch', e => { const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return; e.respondWith(fetch(e.request.mode === 'navigate' ? new Request(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }) : new Request(e.request, { cache: 'no-cache' })).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(k => k.put(u.pathname, c)) } return r }).catch(async () => await caches.match(e.request, { ignoreSearch: true }) || Response.error())) });

// Installable app. Always asks the network first so a new version shows up straight away; the saved copy is the backup.
const C = 'backyard-1', SHELL = ['index.html', 'play.html', 'base.css', 'tv.css', 'vendor/shrikhand.woff2', 'vendor/figtree.woff2', 'icons/icon-192.png'];
addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => Promise.allSettled(SHELL.map(u => c.add(u)))).then(() => skipWaiting())) });
addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('backyard-') && x !== C).map(x => caches.delete(x)))).then(() => clients.claim())) });
async function keep(req, res) { if (!res.ok || res.type !== 'basic') return; const c = await caches.open(C), u = new URL(req.url); for (const old of await c.keys(req, { ignoreSearch: true })) if (new URL(old.url).search !== u.search) await c.delete(old); await c.put(req, res) }
addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin || r.headers.has('range')) return;
  e.respondWith((async () => {
    const versioned = u.searchParams.has('v') && r.mode !== 'navigate', hit = versioned && await caches.match(r); if (hit) return hit;
    try { const res = await fetch(r.mode === 'navigate' ? new Request(r.url, { cache: 'no-cache', credentials: 'same-origin' }) : r); e.waitUntil(keep(r, res.clone())); return res }
    catch (err) { const old = await caches.match(r, { ignoreSearch: true }); if (old) return old; throw err }
  })());
});

const CACHE = 'quemsoueu-v2';
const ARQUIVOS = ['./', 'manifest.webmanifest', 'icone-180.png', 'icone-192.png'];
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(ARQUIVOS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('quemsoueu-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), salvo = await c.match(r, { ignoreSearch: true });
    const rede = (r.mode === 'navigate' ? fetch(r.url, { cache: 'no-cache' }) : fetch(r)).then(x => { if (x.ok) c.put(r, x.clone()); return x; });
    if (!salvo) return rede;
    if (r.mode !== 'navigate') { rede.catch(() => {}); return salvo; }
    return Promise.race([rede, new Promise(ok => setTimeout(() => ok(salvo), 2500))]).catch(() => salvo);
  })());
});

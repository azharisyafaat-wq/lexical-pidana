// Lexical Pidana (versi publik). Dibuat otomatis oleh build.mjs; jangan diubah manual.
const CACHE = 'lexical-pidana-03afe2467291';
const AWAL = ["./","./index.html","./app.980629704ef8.lpx","./data/kuhp.51aa517625d1.lpx","./data/lampiran.35c3ba5e9f23.lpx","./manifest.webmanifest","./icons/icon-192.png","./icons/apple-touch-icon.png","./icons/favicon-32.png"];
const CDN = ["https://cdnjs.cloudflare.com/ajax/libs/react/18.3.1/umd/react.production.min.js","https://cdnjs.cloudflare.com/ajax/libs/react-dom/18.3.1/umd/react-dom.production.min.js"];
self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all([...AWAL, ...CDN].map((u) => c.add(new Request(u, { cache: 'reload' })).catch(() => {})))));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('lexical-pidana') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
const halaman = (u) => u.origin === location.origin && (u.pathname.endsWith('/') || u.pathname.endsWith('/index.html'));
async function jaringanDulu(r) {
  const c = await caches.open(CACHE);
  try {
    const n = await Promise.race([fetch(r), new Promise((_, gagal) => setTimeout(() => gagal(new Error('lambat')), 6000))]);
    if (n && n.type === 'opaqueredirect') return n;
    if (n && n.ok && !n.redirected) { c.put('./index.html', n.clone()); return n; }
    throw new Error('status ' + (n && n.status));
  } catch (x) {
    return (await c.match('./index.html')) || (await c.match(r, { ignoreSearch: true })) || Response.error();
  }
}
async function simpananDulu(r) {
  const c = await caches.open(CACHE);
  if (r.cache !== 'reload') { const ada = await c.match(r, { ignoreSearch: true }); if (ada) return ada; }
  const n = await fetch(r);
  if (n.ok) c.put(r, n.clone());
  return n;
}
async function basiSambilPerbarui(r, e) {
  const c = await caches.open(CACHE);
  const ada = await c.match(r, { ignoreSearch: new URL(r.url).origin === location.origin });
  const baru = fetch(r).then((n) => { if (n && (n.ok || n.type === 'opaque')) c.put(r, n.clone()); return n; }).catch(() => ada || Response.error());
  if (ada) { e.waitUntil(baru.then(() => {}, () => {})); return ada; }
  return baru;
}
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  const sama = u.origin === location.origin;
  if (!(sama || u.hostname === 'cdnjs.cloudflare.com' || u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com')) return;
  if (r.mode === 'navigate' || halaman(u)) { e.respondWith(jaringanDulu(r)); return; }
  if (sama && u.pathname.endsWith('/layanan.txt')) return; // alamat layanan selalu dibaca langsung dari jaringan
  if (sama && u.pathname.endsWith('.lpx')) { e.respondWith(simpananDulu(r)); return; }
  e.respondWith(basiSambilPerbarui(r, e));
});

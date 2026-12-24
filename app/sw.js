// Lexical Pidana, aplikasi mandiri. Dibuat oleh build.mjs; jangan diubah manual.
const CACHE = 'lpm-b067a9e3c70a';
const AWAL = ["./","./3ca6df150de117cf33c9.lpx","./00ccf319b20d76e4c341.lpx","./351a951440e904f02a30.lpx","./lib/react.d949f1c3687a.js","./lib/react-dom.35f4f974f4b2.js","./lib/jspdf.98ccf17aa10c.js","./icons/apple-touch-icon.png","./icons/favicon-32.png"];
const TAMBAHAN = ["./3ebc6e79b8da324a663b.lpx","./82e2b5c2bdec25e875a8.lpx"];
const bersidik = (u) => u.endsWith('.lpx') || u.startsWith('./lib/'); // nama berkas memuat sidik isinya, jadi salinan lama tetap benar
self.addEventListener('install', (e) => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await Promise.all([...AWAL, ...TAMBAHAN].map(async (u) => {
    const lama = bersidik(u) ? await caches.match(u) : undefined;
    if (lama) await c.put(u, lama);
    else if (AWAL.includes(u)) await c.add(new Request(u, { cache: 'reload' }));
  }));
  await self.skipWaiting();
})()));
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('lpm-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || !u.href.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    if (r.mode === 'navigate') {
      // Versi terbaru selalu ditanyakan ke server (GitHub Pages membolehkan peramban memakai salinan 10 menit); bila jaringan putus
      // atau lebih lambat dari 2,5 detik, versi tersimpan yang dibuka.
      const jaringan = fetch(r.url, { cache: 'no-cache' }), simpanan = await c.match('./');
      if (!simpanan) return jaringan;
      const tepat = jaringan.then((n) => (n.ok ? n : simpanan), () => simpanan);
      return Promise.race([tepat, new Promise((ok) => setTimeout(() => ok(simpanan), 2500))]);
    }
    const ada = r.cache === 'reload' ? undefined : await c.match(r, { ignoreSearch: true });
    if (ada) return ada;
    const n = await fetch(r);
    if (n.ok && bersidik('./' + u.href.slice(self.registration.scope.length))) await c.put(r.url, n.clone());
    return n;
  })());
});

// Lexical Pidana: situs dinonaktifkan 20 Desember 2026 atas persetujuan pemilik.
// Service worker ini menggantikan versi lama di perangkat yang pernah memasang aplikasi: menghapus salinan aplikasi
// yang tersimpan, melepaskan dirinya sendiri, lalu memuat ulang jendela yang terbuka agar halaman pemberitahuan tampil.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const ks = await caches.keys();
    await Promise.all(ks.filter((k) => k.startsWith('lexical-pidana')).map((k) => caches.delete(k)));
    await self.registration.unregister();
    const jendela = await self.clients.matchAll({ type: 'window' });
    await Promise.all(jendela.map((c) => c.navigate(c.url).catch(() => {})));
  })());
});

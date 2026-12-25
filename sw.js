// Ứng dụng đã chuyển sang /bao-lu-ban/. Tệp này chỉ gỡ bản cũ còn giữ trên máy rồi tự gỡ chính nó.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('blb-v2-')) await caches.delete(k);
  await self.registration.unregister();
  for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url).catch(() => {});
})()));

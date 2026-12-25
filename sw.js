// Giữ phần vỏ và bản đồ trên máy để mở được khi mất mạng. Số liệu thiên tai không bao giờ lấy từ đây.
const CACHE = 'blb-v2-3';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'config.js', 'manifest.webmanifest', 'icon.svg', 'src/places.js', 'src/points.js', 'src/time.js', 'src/hot.js', 'src/country.js', 'src/vnmap.js', 'src/sky.js', 'src/risk.js', 'src/sources.js', 'src/flood.js', 'src/map.js', 'src/satellite.js', 'src/sos.js', 'maps/xa.json', 'maps/vn.json', 'maps/lethuy.png', 'maps/dongha.png', 'maps/donghoi.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('blb-v2-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // Có mạng thì lấy bản mới; mất mạng hoặc quá bốn giây thì dùng bản đã giữ.
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(e.request, { signal: AbortSignal.timeout(4000) });
      if (res.ok) cache.put(e.request, res.clone());
      return res;
    } catch { return (await cache.match(e.request, { ignoreSearch: true })) ?? Response.error(); }
  })());
});

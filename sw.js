const CACHE_NAME = 'kontrol-v18-cache';
const ASSETS = ['./', './index.html', './manifest.json'];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE_NAME).then(c => c.put(event.request, copy)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(event.request).then(m => m || new Response('Çevrimdışı mod', { status: 503 })))
  );
});

// Background Sync (Arka Plan Senkronizasyonu)
self.addEventListener('sync', event => {
  if (event.tag === 'kontrol-sync') {
    event.waitUntil(Promise.resolve());
  }
});

// Periodic Background Sync (Periyodik Senkronizasyon)
self.addEventListener('periodicsync', event => {
  if (event.tag === 'kontrol-periodic') {
    event.waitUntil(Promise.resolve());
  }
});

// Web Push Notification (Bildirim Dinleyicisi)
self.addEventListener('push', event => {
  const data = event.data ? event.data.text() : 'Kontrol uygulamasında yeni güncelleme var.';
  event.waitUntil(
    self.registration.showNotification('Kilit Kontrol', {
      body: data,
      icon: './icon-192.png',
      badge: './icon-192.png'
    })
  );
});

// عامل الخدمة: يسمح بتثبيت التطبيق وفتحه بدون إنترنت
const CACHE = 'medireminder-v1';

// نفعل النسخة الجديدة مباشرة
self.addEventListener('install', (e) => {
  // نخزن الصفحة الرئيسية والأيقونات من أول زيارة
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['./', './manifest.webmanifest', './icons/icon-192.png', './icons/icon.svg'])));
  self.skipWaiting();
});
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

// نجلب من الشبكة أولاً ليظهر أحدث تحديث، وإن انقطعت نستخدم المخزن
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.location.origin)) return;
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() => caches.match(request, { ignoreSearch: true })),
  );
});

// الضغط على الإشعار يفتح التطبيق
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(self.clients.matchAll({ type: 'window' }).then((list) => (list[0] ? list[0].focus() : self.clients.openWindow('./'))));
});

const CACHE_NAME = 'calendar-v11'; // Если будешь менять код сайта, меняй v4 на v5, v6 и т.д.
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon.png'
];

// Установка: кэшируем файлы и сразу активируем новый Service Worker
self.addEventListener('install', (e) => {
  self.skipWaiting(); // Заставляет примениться изменениям немедленно
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS);
    })
  );
});

// Активация: удаляем ВСЕ старые кэши (v1, v2, v3 и т.д.)
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            return caches.delete(cache);
          }
        })
      );
    }).then(() => self.clients.claim()) // Захватываем контроль над страницей
  );
});

// Запросы: сначала пытаемся взять из сети, если нет интернета — берем из кэша
self.addEventListener('fetch', (e) => {
  e.respondWith(
    fetch(e.request)
      .then((response) => {
        // Если скачали успешно, обновляем кэш
        const responseClone = response.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(e.request, responseClone);
        });
        return response;
      })
      .catch(() => caches.match(e.request)) // Если сети нет, отдаем из кэша
  );
});

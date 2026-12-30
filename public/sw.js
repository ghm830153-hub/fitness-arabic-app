self.addEventListener('install', event => event.waitUntil(caches.open('fitmaster-v2').then(cache => cache.addAll(['./', './manifest.webmanifest']))))
self.addEventListener('activate', event => event.waitUntil(clients.claim()))
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
    const copy = response.clone()
    caches.open('fitmaster-v1').then(cache => cache.put(event.request, copy))
    return response
  }).catch(() => cached)))
})

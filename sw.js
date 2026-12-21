/* Handaventures offline copy, version 55397cc5be45.
   Made by tools/build.mjs from src/sw.template.js: change that file, not sw.js.
   It keeps the game's own files on the device so the game opens without internet.
   It keeps nothing about the player. */
const CACHE = 'handaventures-55397cc5be45';
const FILES = ["./","./manifest.webmanifest","./icons/icon-192.png","./icons/icon-512.png","./icons/maskable-192.png","./icons/maskable-512.png","./icons/apple-touch-icon.png","./icons/favicon-32.png"];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(FILES.map((f) => new Request(f, { cache: 'no-cache' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('handaventures-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  // The game is one page, so any page inside the game's folder opens it, online or not.
  const key = req.mode === 'navigate' ? './' : req;
  event.respondWith(caches.match(key, { cacheName: CACHE, ignoreSearch: true }).then((hit) => hit || fetch(req)));
});

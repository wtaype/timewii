// public/sw.js — Service Worker minimalista y seguro para entornos corporativos/Citrix
// Solo caché offline same-origin: 0 notificaciones push, 0 permisos invasivos
const CACHE = 'timewii-v3';
const PRECACHE = ['/', '/manifest.webmanifest', '/timewii-icon.svg', '/favicon.ico'];
const STATIC_PREFIXES = ['/_astro/', '/google/', '/fontawesome/', '/timewii/'];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(PRECACHE).catch(() => {})).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Assets estáticos: Cache-First (0ms en visitas repetidas)
  if (STATIC_PREFIXES.some((p) => url.pathname.startsWith(p)) || url.pathname === '/timewii-icon.svg' || url.pathname === '/favicon.ico') {
    e.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        }).catch(() => cached || Response.error());
      })
    );
    return;
  }

  // HTML navegaciones: Network-First con respaldo offline
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => caches.match(req).then((m) => m || caches.match('/')))
    );
  }
});

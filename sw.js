// sw.js — Service worker FluxShare
// À placer dans le MÊME dossier que hartar.html (même origine, même niveau)
// Il permet : l'installation PWA (icône + plein écran) et un fonctionnement hors-ligne basique.

const CACHE_NAME = "fluxshare-cache-v1";
const APP_SHELL = [
  self.registration.scope // met en cache l'URL de la page qui a enregistré ce SW (hartar.html)
];

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL).catch(() => {}))
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((names) =>
      Promise.all(names.filter((n) => n !== CACHE_NAME).map((n) => caches.delete(n)))
    ).then(() => self.clients.claim())
  );
});

// Stratégie : réseau d'abord, repli sur le cache si hors-ligne (et mise à jour du cache à chaque succès réseau).
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        return response;
      })
      .catch(() =>
        caches.match(event.request).then((cached) => cached || caches.match(self.registration.scope))
      )
  );
});

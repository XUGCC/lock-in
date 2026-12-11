/* =========================================================================
 * LOCK IN PWA — Offline-First Service Worker (iOS Safari & Mobile Web)
 * Isolated inside pwa/ — completely independent from Android APK www/
 * ========================================================================= */
const CACHE_NAME = "lockin-pwa-v3.8.1-r1";

const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./styles.css",
  "./app.js",
  "./skills-data.js",
  "./stage-bg.js",
  "./scenes3d.js",
  "./funk-lab.js",
  "./pwa-ios.js",
  "./lock-in-icon.png",
  "./default-album-cover.webp",
  "./icons/apple-touch-icon-180.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./fonts/Anton-Regular.ttf",
  "./fonts/JetBrainsMono-Bold.woff2",
  "./fonts/Montserrat-Black.woff2",
  "./vendor/gsap.min.js",
  "./vendor/three.module.min.js",
  "./prism/index.html",
  "./prism/studio.html",
  "./prism/src/styles.css",
  "./prism/src/studio.css",
  "./prism/src/cards-config.js",
  "./prism/src/custom-cards.js",
  "./prism/src/main.js",
  "./prism/src/studio.js",
  "./prism/src/sound.js",
  "./prism/assets/brand/stage-optical-dark.webp",
  "./prism/assets/characters/lock-lock.png",
  "./prism/assets/characters/lock-point.png",
  "./prism/assets/characters/lock-wrist-roll.png",
  "./prism/assets/characters/lock-up-lock.png",
  "./prism/assets/characters/lock-pace.png",
  "./prism/assets/characters/lock-groove.png",
  "./prism/assets/characters/lock-scooby-doo.png",
  "./prism/assets/characters/lock-stop-and-go.png",
  "./prism/assets/characters/lock-skeeter-rabbit.png",
  "./prism/assets/characters/lock-leo-walk.png",
  "./prism/assets/characters/lock-kick-walk.png",
  "./prism/assets/characters/lock-pimp-walk.png",
  "./prism/assets/characters/lock-alpha.png",
  "./prism/assets/characters/lock-which-a-way.png",
  "./prism/assets/characters/lock-double-lock.png",
  "./prism/assets/characters/lock-freestyle.png",
  "./prism/assets/characters/funk-vinyl.png",
  "./prism/assets/characters/funk-disco.png",
  "./prism/assets/characters/funk-afro.png",
  "./prism/assets/characters/funk-cassette.png",
  "./prism/assets/characters/funk-boombox.png",
  "./prism/assets/characters/funk-hat.png",
  "./prism/assets/characters/funk-mic.png",
  "./prism/assets/characters/funk-shades.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.allSettled(
          PRECACHE_URLS.map((url) =>
            cache.add(new Request(url, { cache: "reload" }))
          )
        )
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("lockin-pwa-") && k !== CACHE_NAME)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // HTML navigations: Network-First so new updates propagate, falling back to cache offline
  if (req.mode === "navigate" || req.destination === "document") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, clone));
          }
          return res;
        })
        .catch(() =>
          caches
            .match(req, { ignoreSearch: true })
            .then((hit) => hit || caches.match("./index.html"))
        )
    );
    return;
  }

  // Static assets (JS, CSS, fonts, 3D sprites): Cache-First with background refresh
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      const networkFetch = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, clone));
          }
          return res;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});

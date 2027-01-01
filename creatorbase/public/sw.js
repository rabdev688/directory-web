// Registered in production only, see components/pwa/PwaProvider.tsx.
// Raise VERSION after changing this file or offline.html.
const VERSION = "v1";
const PAGES = `creatorbase-pages-${VERSION}`;
const ASSETS = `creatorbase-assets-${VERSION}`;
const IMAGES = `creatorbase-images-${VERSION}`;
const OFFLINE_URL = "/offline.html";
const LIMITS = { [PAGES]: 30, [ASSETS]: 200, [IMAGES]: 120 };

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(PAGES).then((cache) => cache.add(new Request(OFFLINE_URL, { cache: "reload" }))));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k.startsWith("creatorbase-") && !(k in LIMITS)).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  );
});

async function store(cacheName, request, response) {
  const cache = await caches.open(cacheName);
  await cache.put(request, response);
  const keys = (await cache.keys()).filter((k) => new URL(k.url).pathname !== OFFLINE_URL);
  await Promise.all(keys.slice(0, Math.max(0, keys.length - LIMITS[cacheName])).map((k) => cache.delete(k)));
}

async function pageFirstFromNetwork(event) {
  try {
    const response = await fetch(event.request);
    if (response.ok && !response.redirected) {
      event.waitUntil(store(PAGES, event.request, response.clone()).catch(() => {}));
    }
    return response;
  } catch {
    const cached = await caches.match(event.request, { ignoreSearch: true, ignoreVary: true });
    return cached ?? (await caches.match(OFFLINE_URL)) ?? Response.error();
  }
}

async function cacheFirst(event, cacheName) {
  const cached = await caches.match(event.request, { ignoreVary: true });
  if (cached) return cached;
  const response = await fetch(event.request);
  if (response.ok) event.waitUntil(store(cacheName, event.request, response.clone()).catch(() => {}));
  return response;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (request.mode === "navigate") event.respondWith(pageFirstFromNetwork(event));
  else if (url.pathname.startsWith("/_next/static/")) event.respondWith(cacheFirst(event, ASSETS));
  else if (url.pathname === "/_next/image" || /\.(png|svg|webp|jpg)$/.test(url.pathname)) {
    event.respondWith(cacheFirst(event, IMAGES));
  }
});

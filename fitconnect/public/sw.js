// FitConnect service worker.
// Bump this on every deploy that should invalidate old caches.
const SW_VERSION = "v1";

const STATIC_CACHE = `fitconnect-static-${SW_VERSION}`;
const PAGES_CACHE = `fitconnect-pages-${SW_VERSION}`;
const RSC_CACHE = `fitconnect-rsc-${SW_VERSION}`;
const IMAGE_CACHE = `fitconnect-images-${SW_VERSION}`;
const OFFLINE_CACHE = `fitconnect-offline-${SW_VERSION}`;

const CURRENT_CACHES = new Set([STATIC_CACHE, PAGES_CACHE, RSC_CACHE, IMAGE_CACHE, OFFLINE_CACHE]);

const OFFLINE_URL = "/offline";
const IMAGE_CACHE_LIMIT = 60;

const NEVER_CACHE_PATH_PREFIXES = ["/admin", "/dashboard"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const offlineCache = await caches.open(OFFLINE_CACHE);
      const response = await fetch(new Request(OFFLINE_URL, { cache: "reload" }));
      if (!response.ok) return;
      await offlineCache.put(OFFLINE_URL, response.clone());

      // Best-effort precache of the offline page's own static chunks, so it still
      // hydrates (the "Try again" / directory link buttons) on a device that has
      // never loaded anything else from this app before going offline.
      const html = await response.clone().text();
      const assetPaths = Array.from(html.matchAll(/\/_next\/static\/[^"'\s)]+/g)).map((m) => m[0]);
      const staticCache = await caches.open(STATIC_CACHE);
      await Promise.all(
        Array.from(new Set(assetPaths)).map(async (path) => {
          try {
            const assetResponse = await fetch(path);
            if (assetResponse.ok) await staticCache.put(path, assetResponse);
          } catch {
            // Best effort only — a missing chunk here just means the offline
            // page stays static (non-interactive) on a first-ever offline visit.
          }
        }),
      );
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(names.filter((name) => !CURRENT_CACHES.has(name)).map((name) => caches.delete(name)));
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

function isNeverCachePath(pathname) {
  return NEVER_CACHE_PATH_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

function isRscRequest(request, url) {
  return request.headers.get("RSC") === "1" || url.searchParams.has("_rsc");
}

function isStaticAsset(url) {
  return url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/") || url.pathname === "/favicon.png";
}

async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length <= maxEntries) return;
  const excess = keys.length - maxEntries;
  for (let i = 0; i < excess; i += 1) {
    await cache.delete(keys[i]);
  }
}

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response && response.ok) {
    cache.put(request, response.clone());
  }
  return response;
}

async function staleWhileRevalidate(request, cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  const networkFetch = fetch(request)
    .then((response) => {
      if (response && (response.ok || response.type === "opaque")) {
        cache.put(request, response.clone());
        if (maxEntries) trimCache(cacheName, maxEntries);
      }
      return response;
    })
    .catch(() => undefined);
  return cached || (await networkFetch) || Response.error();
}

async function networkFirstNavigation(request, url) {
  const neverCache = isNeverCachePath(url.pathname);
  try {
    const response = await fetch(request);
    if (response && response.ok && !neverCache) {
      const cache = await caches.open(PAGES_CACHE);
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    const pagesCache = await caches.open(PAGES_CACHE);
    const cachedPage = await pagesCache.match(request);
    if (cachedPage) return cachedPage;
    const offlineCache = await caches.open(OFFLINE_CACHE);
    const offlinePage = await offlineCache.match(OFFLINE_URL);
    return offlinePage || Response.error();
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.protocol !== "http:" && url.protocol !== "https:") return;

  const isSameOrigin = url.origin === self.location.origin;
  const isNavigation = request.mode === "navigate" || request.destination === "document";

  // RSC payload fetches (client-side navigation data) must never share a cache
  // entry with the full HTML document for the same URL, so this is checked
  // before the navigation branch below, regardless of request.mode.
  if (isSameOrigin && isRscRequest(request, url)) {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(request);
          if (response && response.ok) {
            const cache = await caches.open(RSC_CACHE);
            cache.put(request, response.clone());
          }
          return response;
        } catch {
          const cache = await caches.open(RSC_CACHE);
          const cached = await cache.match(request);
          if (cached) return cached;
          throw new Error("rsc-fetch-failed");
        }
      })(),
    );
    return;
  }

  if (isSameOrigin && isNavigation) {
    event.respondWith(networkFirstNavigation(request, url));
    return;
  }

  if (isSameOrigin && isStaticAsset(url)) {
    event.respondWith(cacheFirst(request, STATIC_CACHE));
    return;
  }

  if (request.destination === "image") {
    event.respondWith(staleWhileRevalidate(request, IMAGE_CACHE, IMAGE_CACHE_LIMIT));
    return;
  }
});

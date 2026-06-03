// NexSolve AI Service Worker
// Cache strategy: Network-first for API, Cache-first for static assets

const CACHE_VERSION = "nexsolve-v1";
const STATIC_CACHE = `${CACHE_VERSION}-static`;
const API_CACHE = `${CACHE_VERSION}-api`;

const STATIC_ASSETS = ["/", "/dashboard", "/offline", "/manifest.json"];

const CACHE_FIRST_PATTERNS = [
  /\/_next\/static\//,
  /\/fonts\//,
  /\.(?:png|jpg|jpeg|svg|gif|webp|ico|woff2?)$/,
];

const NEVER_CACHE = [/\/api\/pusher\/auth/, /\/api\/stripe\//];

// Install: pre-cache static shell
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll(STATIC_ASSETS))
      .then(() => self.skipWaiting())
  );
});

// Activate: clean up old caches
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("nexsolve-") && k !== STATIC_CACHE && k !== API_CACHE)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

// Fetch: routing strategy
self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Only handle same-origin and HTTPS
  if (url.origin !== self.location.origin && !url.href.startsWith("https://")) return;

  // Never cache certain routes
  if (NEVER_CACHE.some((p) => p.test(url.pathname))) return;

  // Cache-first for static assets
  if (CACHE_FIRST_PATTERNS.some((p) => p.test(url.pathname))) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (response.ok) {
            const clone = response.clone();
            caches.open(STATIC_CACHE).then((cache) => cache.put(request, clone));
          }
          return response;
        });
      })
    );
    return;
  }

  // Network-first for everything else (API routes, pages)
  event.respondWith(
    fetch(request)
      .then((response) => {
        // Cache successful GET page requests for offline fallback
        if (request.method === "GET" && response.ok && !url.pathname.startsWith("/api/")) {
          const clone = response.clone();
          caches.open(STATIC_CACHE).then((cache) => cache.put(request, clone));
        }
        return response;
      })
      .catch(() => {
        // Offline fallback
        return (
          caches.match(request) ||
          caches.match("/offline") ||
          new Response("Offline — please check your connection", {
            status: 503,
            headers: { "Content-Type": "text/plain" },
          })
        );
      })
  );
});

// Push notifications
self.addEventListener("push", (event) => {
  if (!event.data) return;

  let payload;
  try {
    payload = event.data.json();
  } catch {
    payload = { title: "NexSolve AI", body: event.data.text() };
  }

  event.waitUntil(
    self.registration.showNotification(payload.title ?? "NexSolve AI", {
      body: payload.body ?? "",
      icon: "/icons/icon-192x192.png",
      badge: "/icons/icon-72x72.png",
      data: payload.url ? { url: payload.url } : undefined,
      tag: payload.tag ?? "nexsolve",
    })
  );
});

// Notification click → open URL
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = event.notification.data?.url ?? "/dashboard";
  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((clients) => {
        const existing = clients.find((c) => c.url.includes(url) && "focus" in c);
        return existing ? existing.focus() : self.clients.openWindow(url);
      })
  );
});

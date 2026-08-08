const SHELL_CACHE = "coach-shell-v3";
const RUNTIME_CACHE = "coach-runtime-v3";
const OFFLINE_URL = "/offline.html";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(["/manifest.json", OFFLINE_URL]))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== SHELL_CACHE && k !== RUNTIME_CACHE).map((k) => caches.delete(k)))
      )
  );
  self.clients.claim();
});

function isStaticAsset(url) {
  // Content-hashed build output - always same-origin, safe to cache
  // aggressively since a new deploy gets new filenames.
  return url.origin === self.location.origin && (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/"));
}

// A finished conversation's history is effectively immutable - once the AI
// has replied, those messages don't change. Safe to let this go through
// the same network-first/cache-fallback path as pages, unlike the live
// dashboard or conversation list, which must always be current. This is
// what actually makes "view a past lesson offline" true - Phase 3's
// blanket "never touch /api/" rule was correct for live data but meant
// this never worked, even though it was an original goal.
function isConversationDetailRequest(url) {
  return /\/api\/conversations\/[^/]+\/messages$/.test(url.pathname);
}

// Everything else under /api/ (dashboard, dictionary, conversation list,
// pin/folder/bookmark writes) and all of /socket.io/ - never cached, must
// always hit the network live.
function isLiveOnlyRequest(url) {
  if (url.pathname.startsWith("/socket.io/")) return true;
  if (!url.pathname.includes("/api/")) return false;
  return !isConversationDetailRequest(url);
}

async function networkFirstWithCache(request) {
  try {
    const res = await fetch(request);
    if (res.ok) {
      const clone = res.clone();
      caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, clone));
    }
    return res;
  } catch {
    const cached = await caches.match(request);
    if (cached) return cached;
    if (request.mode === "navigate") {
      const offline = await caches.match(OFFLINE_URL);
      if (offline) return offline;
    }
    return Response.error();
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);

  if (isLiveOnlyRequest(url)) return;

  if (isStaticAsset(url)) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((res) => {
            if (res.ok) {
              const clone = res.clone();
              caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, clone));
            }
            return res;
          })
      )
    );
    return;
  }

  // Pages, RSC payloads, and now conversation detail API responses too:
  // network-first, so you always see fresh content when online, falling
  // back to cache (or the offline page, for navigations) only when the
  // network actually fails.
  event.respondWith(networkFirstWithCache(request));
});

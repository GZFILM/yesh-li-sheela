/* Yesh Li Sheela service worker: network first, cached copy when offline. Raise CACHE on every publish. */
const CACHE = "ylsh-v0.13";
const CORE = ["./", "./index.html", "./manifest.webmanifest", "./icons/icon-192.png?i=2", "./icons/icon-512.png?i=2"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map(u => new Request(u, { cache: "reload" }))))); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  /* the page and the manifest (which names the icon) always fresh: GitHub lets the browser keep them 10 minutes */
  const fresh = r.mode === "navigate" || /\.(html|webmanifest)$/.test(new URL(r.url).pathname);
  e.respondWith((fresh ? fetch(r.url, { cache: "no-cache", credentials: "same-origin" }) : fetch(r)).then(res => { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); return res; })
    .catch(() => caches.match(r).then(m => m || caches.match("./"))));
});

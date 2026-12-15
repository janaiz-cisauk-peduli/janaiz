const CACHE = "janaiz-1b2e1ac24a";
const ASSETS = ["./", "app.js", "data/content.json", "fonts/schibsted-grotesk-latin-500-normal.woff2", "fonts/schibsted-grotesk-latin-700-normal.woff2", "fonts/schibsted-grotesk-latin-800-normal.woff2", "fonts/source-sans-3-latin-400-italic.woff2", "fonts/source-sans-3-latin-400-normal.woff2", "fonts/source-sans-3-latin-600-normal.woff2", "images/bee85b2804.webp", "images/d2.svg", "images/d3.svg", "images/d3a.svg", "images/d3b.svg", "images/d3c.svg", "images/d3d.svg", "images/d5b.svg", "images/d9b.svg", "images/d9c.svg", "images/effcd4c78e.png", "images/icon-192.png", "images/icon-512.png", "images/logo-full.webp", "images/m0.webp", "images/m1.webp", "images/m2.webp", "images/m3.webp", "images/m5.webp", "images/m6.webp", "index.html", "manifest.webmanifest", "styles.css"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => Promise.all(ASSETS.map(a => fetch(new Request(a, {cache: "reload"})).then(r => { if (!r.ok) throw new Error(a); return c.put(new Request(a), r); })))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// Network-first: saat online selalu ambil versi terbaru; saat offline pakai cache.
self.addEventListener("fetch", e => {
if (e.request.method !== "GET") return;
const u = new URL(e.request.url);
if (u.origin !== location.origin) return;
e.respondWith(fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); } return r; }).catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || (e.request.mode === "navigate" ? caches.match("./") : Response.error()))));
});

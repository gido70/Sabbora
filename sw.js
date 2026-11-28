"use strict";
/* سبّورة: يعمل بلا إنترنت بعد أول زيارة. غيّر VERSION عند كل تحديث. */
const VERSION = "sb-v5.4";
const CORE = ["./", "./assets/css/app.css", "./assets/icons/apple-touch-icon.png", "./assets/icons/favicon-32.png", "./assets/icons/icon-192.png", "./assets/icons/icon-512.png", "./assets/icons/logo.svg", "./assets/icons/maskable-512.png", "./assets/js/app.js", "./assets/js/db.js", "./assets/js/guide.js", "./assets/js/i18n.js", "./assets/js/library.js", "./assets/js/samples.js", "./assets/js/roster.js", "./assets/js/importer.js", "./vendor/fonts/lexend-latin-400-normal.woff2", "./vendor/fonts/lexend-latin-600-normal.woff2", "./vendor/fonts/lexend-latin-700-normal.woff2", "./vendor/fonts/Amiri-Regular.ttf", "./vendor/fonts/Amiri-Bold.ttf", "./vendor/fflate.min.js", "./index.html", "./manifest.webmanifest", "./vendor/fonts/inter-400.woff2", "./vendor/fonts/inter-600.woff2", "./vendor/fonts/inter-700.woff2", "./vendor/fonts/plex-arabic-400.woff2", "./vendor/fonts/plex-arabic-600.woff2", "./vendor/fonts/plex-arabic-700.woff2", "./vendor/mammoth.browser.min.js", "./vendor/pdf.min.js", "./vendor/pdf.worker.min.js"];
self.addEventListener("install", e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE.map(path => new Request(path, { cache: "reload" })))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("sb-v") && x !== VERSION).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(VERSION).then(x => x.put(req, c)); return r; }).catch(() => caches.open(VERSION).then(async c => (await c.match(req, { ignoreSearch: true })) || c.match("./index.html"))));
    return;
  }
  e.respondWith(caches.open(VERSION).then(c => c.match(req)).then(r => r || fetch(req).then(res => { const c = res.clone(); caches.open(VERSION).then(x => x.put(req, c)); return res; })));
});

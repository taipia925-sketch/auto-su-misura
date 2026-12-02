// Service worker: pagina e risorse sempre aggiornate dalla rete (network-first), copia locale per l'uso offline.
const V = "asm-v5";
const CORE = ["./", "./index.html", "./privacy.html", "./manifest.webmanifest", "./css/style.css", "./js/app.js",
  "./fonts/archivo-expanded-light.woff2", "./fonts/archivo-expanded-medium.woff2", "./fonts/inter-regular.woff2", "./fonts/inter-medium.woff2", "./fonts/inter-semibold.woff2",
  "./fonts/instrument-serif.woff2", "./fonts/instrument-serif-italic.woff2", "./icons/icon-192.png"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).catch(() => {})); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const u = new URL(e.request.url); if (u.origin !== location.origin) return;
  if (u.pathname.includes("/media/")) return; // i video usano richieste parziali: li gestisce il browser
  if (u.pathname.includes("/fonts/")) { e.respondWith(caches.match(e.request).then(m => m || fetch(e.request))); return; }
  e.respondWith(fetch(e.request).then(r => { if (r.ok && r.status === 200) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request).then(m => m || caches.match("./index.html"))));
});

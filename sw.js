/* Service worker: leitura offline (PWA)
   Aumente a versão sempre que publicar mudanças no site. */
const VERSION = "rc-v3";
const SHELL = [
  "./", "index.html", "css/style.css",
  "js/data.js", "js/i18n.js", "js/art.js", "js/flipbook.js", "js/app.js",
  "vendor/page-flip.browser.js", "vendor/leaflet/leaflet.js", "vendor/leaflet/leaflet.css",
  "assets/fonts/playfair-display-latin-600-normal.woff2", "assets/fonts/playfair-display-latin-700-normal.woff2", "assets/fonts/playfair-display-latin-800-normal.woff2",
  "assets/fonts/instrument-sans-latin-400-normal.woff2", "assets/fonts/instrument-sans-latin-600-normal.woff2",
  "assets/logo/logo-rio-branco.png", "assets/icons/icon-192.png", "manifest.webmanifest"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== "rc-edicoes").map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // mapas e serviços externos: sempre rede
  if (url.origin !== location.origin) return;
  // páginas: rede primeiro, cache se estiver offline
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put("./", copy)); return r; }).catch(() => caches.match("./")));
    return;
  }
  // arquivos: cache primeiro, depois rede
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(r => {
    if (r.ok && (url.pathname.includes("/vendor/") || url.pathname.includes("/assets/"))) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
    // páginas das revistas já abertas ficam guardadas para ler offline
    if (r.ok && url.pathname.includes("/edicoes/")) { const copy = r.clone(); caches.open("rc-edicoes").then(c => c.put(req, copy)); }
    return r;
  })));
});

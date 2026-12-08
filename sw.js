/* Service worker: leitura offline (PWA)
   - Página, CSS e JS: sempre da rede (versão mais nova); o cache só é usado sem internet.
   - Imagens, fontes, bibliotecas e páginas das revistas: cache primeiro (não mudam). */
const VERSION = "rc-v20";
const SHELL = [
  "./", "index.html", "css/style.css",
  "js/fotos.js", "js/escolas.js", "js/data.js", "js/i18n.js", "js/art.js", "js/flipbook.js", "js/content.js", "js/app.js",
  "vendor/page-flip.browser.js", "vendor/leaflet/leaflet.js", "vendor/leaflet/leaflet.css",
  "assets/fonts/unbounded-latin-500-normal.woff2", "assets/fonts/unbounded-latin-700-normal.woff2", "assets/fonts/unbounded-latin-800-normal.woff2",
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
  if (url.origin !== location.origin) return;           // mapas e serviços externos: rede
  if (url.pathname.endsWith("/sw.js")) return;
  if (/^\/(api|admin)(\/|$)/.test(url.pathname)) return;   // painel e API: sempre rede, sem cache

  const media = /\/(edicoes|assets|vendor)\//.test(url.pathname);
  if (media) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(url.pathname.includes("/edicoes/") ? "rc-edicoes" : VERSION).then(c => c.put(req, copy)); }
      return r;
    })));
    return;
  }
  // HTML, CSS, JS: rede primeiro
  e.respondWith(fetch(req).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(req.mode === "navigate" ? "./" : req, copy)); }
    return r;
  }).catch(() => caches.match(req.mode === "navigate" ? "./" : req, { ignoreSearch: true })));
});

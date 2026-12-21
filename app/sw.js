/* Service worker de la app del OAN: funciona sin conexión con la última versión descargada. */
const VERSION = 'oan-app-v2';
const SHELL = ['./', 'index.html', 'app.css', 'app.js', 'manifest.webmanifest', 'data/es.json', 'data/en.json', 'data/cielo.json',
  'fonts/atkinson-hyperlegible-latin-400-normal.woff2', 'fonts/atkinson-hyperlegible-latin-700-normal.woff2', 'fonts/atkinson-hyperlegible-latin-400-italic.woff2',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', '../assets/logo-oan.png',
  '../assets/favicon.svg', '../assets/fonts/big-shoulders-display-latin-800-normal.woff2', '../assets/fonts/big-shoulders-display-latin-600-normal.woff2',
  ...['historic', 'sede-academica', 'domo-planetario', 'solar', 'pillars', 'rho-ophiuchi', 'deep-field', 'galaxy-m74', 'abell2744',
    'observatory-garden', 'isleia-blue', 'cosmic-cliffs', 'campus', 'observatory-archive-restored', 'espectra-cover'].map(n => `img/${n}.webp`)];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('oan-') && k !== VERSION && k !== 'oan-media').map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // datos y código: red primero, copia guardada si no hay conexión
  if (url.origin === location.origin && /\/app\/(data\/|app\.js|app\.css|index\.html|$)/.test(url.pathname)) {
    e.respondWith(fetch(req).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put(req, copy)); return r; })
      .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
    return;
  }
  // imágenes: caché primero
  if (req.destination === 'image' || req.destination === 'font' || url.hostname === 'i.ytimg.com') {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
      if (r.ok || r.type === 'opaque') { const copy = r.clone(); caches.open('oan-media').then(c => c.put(req, copy)); }
      return r;
    }).catch(() => hit)));
  }
});

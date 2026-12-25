// Alles offline. Verhoog VERSIE bij elke uitgave.
const VERSIE = 'abracadabra-r46-010911';
const BESTANDEN = ['./', 'index.html', 'stijl.css', 'manifest.webmanifest', 'js/hoofd.js', 'js/toeval.js', 'js/land.js', 'js/land.worker.js', 'js/taal.js', 'js/volk.js', 'js/verhalen.js', 'js/antwoord.js', 'js/wereld3d.js', 'js/klank.js', 'js/kaart.js', 'js/museum.js', 'js/bebouwing.js', 'js/geheimen.js', 'js/vorm.js', 'js/komeet.js', 'js/mensen.js', 'js/familie.js', 'js/brief.js', 'js/gebaren.js', 'js/aard.js', 'js/donker.js', 'js/schil.js', 'js/depot.js', 'js/eerder.js', 'js/dobber.js', 'js/spreek.js', 'js/hand.js', 'js/klop.js', 'js/stok.js', 'js/bron.js', 'js/voordoen.js',
  'fonts/averia-serif-libre-latin-400-normal.woff2', 'fonts/averia-serif-libre-latin-400-italic.woff2', 'fonts/averia-serif-libre-latin-700-normal.woff2', 'fonts/averia-sans-libre-latin-400-normal.woff2', 'fonts/averia-sans-libre-latin-700-normal.woff2', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSIE).then(c => c.addAll(BESTANDEN.map(b => new Request(b, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('abracadabra-') && n !== VERSIE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSIE).then(c => c.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request))));
});

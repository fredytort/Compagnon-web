// Compagnon, l'appli web (iPhone, iPad) : ce service worker garde tous les fichiers de l'appli pour qu'elle s'ouvre
// sans réseau. Fabriqué par « node scripts/construire.mjs --web » : VERSION (empreinte de tous les fichiers) et FICHIERS
// sont remplis à la fabrication. Une nouvelle version mise en ligne attend que l'appli le demande (« Mettre à jour »).
// Les adresses et les trajets (IGN, TomTom, OpenStreetMap) passent par le réseau, jamais par ce cache ; rien n'est
// envoyé nulle part : les données de l'appli restent dans l'appareil.
const VERSION = "compagnon-b0.9-3555808f79d9";
const FICHIERS = ["./","aide/images/02e167fda4fea4e7.jpg","aide/images/1c32b997d2cee6f8.jpg","aide/images/1ea5e1eac7a27cb7.jpg","aide/images/2ec8efdf63a7795b.jpg","aide/images/3363cba9754d15f2.jpg","aide/images/6b1ee50f423d7762.jpg","aide/images/784d901130a43168.jpg","aide/images/8482536e8851ea49.jpg","aide/images/8e508f8dcdad72c8.jpg","aide/images/8eb88363c8046fa5.jpg","aide/images/91a289341a9a7f9b.jpg","aide/images/955990beba4c74ae.jpg","aide/images/9f5119b864f96fe5.jpg","aide/images/b4e788a661e01276.jpg","aide/images/c3ecc9329ce9ed30.jpg","aide/images/cb57cf3ba0ca9d2f.jpg","aide/images/e6d2b78d9802e20d.jpg","aide/images/ebb2ee5e5ce14dd2.jpg","aide/images/fdf6455867a3b8ab.jpg","aide/images/feecc073d695c3e8.jpg","aide/index.json","aide/pages/installer-l-appli.html","aide/pages/les-besoins-accessoires-costumes-vehicules.html","aide/pages/les-factures.html","aide/pages/les-reperages.html","aide/pages/les-trajets-du-jour.html","aide/pages/nouveautes-version-par-version.html","aide/pages/presentation.html","aide/pages/questions-frequentes.html","aide/pages/renvoyer-a-productor.html","aide/pages/se-reperer-dans-l-appli.html","aide/pages/sur-iphone-et-ipad.html","aide/pages/sur-le-tournage-la-shot-list.html","app.css","app.js","icones/icone-180.png","icones/icone-192.png","icones/icone-512.png","index.html","manifest.webmanifest"];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FICHIERS.map((f) => new Request(f, { cache: 'reload' })))));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k.startsWith('compagnon-') && k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// « Mettre à jour » dans l'appli : la nouvelle version prend la main (la page se recharge)
self.addEventListener('message', (e) => { if (e.data === 'activer') self.skipWaiting(); });

self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET') return;
  if (new URL(r.url).origin !== self.location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(VERSION);
    const x = await c.match(r, { ignoreSearch: true });
    if (x) return x;
    if (r.mode === 'navigate') { const page = await c.match('./'); if (page) return page; }
    return fetch(r);
  })());
});

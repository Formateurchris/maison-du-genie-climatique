// La maison du génie climatique – mise en cache pour l'usage hors connexion
const VERSION = 'maison-20261224-module-chauffe-eau';
const PRECACHE = [
"./",
"./activite.js",
"./editeur/",
"./fiche.js",
"./fiches-data.js",
"./jszip.min.js",
"./lecture.js",
"./manifest.webmanifest",
"./modules.js",
"./protege.js",
"./suivi.js",
"./timer.js",
"./fiches-vierges/Fiche-suivi-A3-BP-MIGCS-vierge.docx",
"./fiches-vierges/Fiche-suivi-A3-BP-MIGCS-vierge.pdf",
"./fiches-vierges/Fiche-suivi-A3-CAP-MIS-vierge.docx",
"./fiches-vierges/Fiche-suivi-A3-CAP-MIS-vierge.pdf",
"./fiches-vierges/Fiche-suivi-A3-CAP-MIT-vierge.docx",
"./fiches-vierges/Fiche-suivi-A3-CAP-MIT-vierge.pdf",
"./fiches-word/BP.docx",
"./fiches-word/MIS.docx",
"./fiches-word/MIT.docx",
"./icons/apple-touch-icon.png",
"./icons/icon-192.png",
"./icons/icon-512.png",
"./icons/icon-maskable-512.png",
"./m/adoucisseur/agc-data.js",
"./m/adoucisseur/",
"./m/ambassadeurs-renovation/agc-data.js",
"./m/ambassadeurs-renovation/",
"./m/anim-chaudiere-condensation/",
"./m/anim-chauffage/",
"./m/anim-circulateur/",
"./m/anim-solaire/",
"./m/atelier-cablage/",
"./m/atelier-photovoltaique/",
"./m/baionnette/agc-data.js",
"./m/baionnette/",
"./m/chalumeau-oa/agc-data.js",
"./m/chalumeau-oa/",
"./m/chalumeau-oa/img/bouteilles.jpg",
"./m/chalumeau-oa/img/chalumeau.jpg",
"./m/chalumeau-oa/img/chariot.jpg",
"./m/chalumeau-oa/img/chaussures.jpg",
"./m/chalumeau-oa/img/clapet_c2.jpg",
"./m/chalumeau-oa/img/clapet_o2.jpg",
"./m/chalumeau-oa/img/colliers_o.jpg",
"./m/chalumeau-oa/img/colliers_s.jpg",
"./m/chalumeau-oa/img/decoupeur.jpg",
"./m/chalumeau-oa/img/detendeur.jpg",
"./m/chalumeau-oa/img/etiq_c2.jpg",
"./m/chalumeau-oa/img/etiq_o2.jpg",
"./m/chalumeau-oa/img/etoile.jpg",
"./m/chalumeau-oa/img/lance.jpg",
"./m/chalumeau-oa/img/lunettes.jpg",
"./m/chalumeau-oa/img/manos.jpg",
"./m/chalumeau-oa/img/posfixe.jpg",
"./m/chalumeau-oa/img/poste.jpg",
"./m/chalumeau-oa/img/rapides.jpg",
"./m/chalumeau-oa/img/soudeur.jpg",
"./m/chalumeau-oa/img/tuyaux.jpg",
"./m/chantier-c12/agc-data.js",
"./m/chantier-c12/",
"./m/chantier-c21/agc-data.js",
"./m/chantier-c21/",
"./m/chantier-c22/agc-data.js",
"./m/chantier-c22/",
"./m/chantier-c23/agc-data.js",
"./m/chantier-c23/",
"./m/chantier-c24/agc-data.js",
"./m/chantier-c24/",
"./m/chantier-c25/agc-data.js",
"./m/chantier-c25/",
"./m/chapeau-gendarme/agc-data.js",
"./m/chapeau-gendarme/",
"./m/chaudiere-mise-en-service/agc-data.js",
"./m/chaudiere-mise-en-service/animation.html",
"./m/chaudiere-mise-en-service/",
"./m/chaudiere-ecs/agc-data.js",
"./m/chaudiere-ecs/animation.html",
"./m/chaudiere-ecs/",
"./m/chauffe-eau-solaire/agc-data.js",
"./m/chauffe-eau-solaire/",
"./m/circulateur/agc-data.js",
"./m/circulateur/",
"./m/coudes-90/agc-data.js",
"./m/coudes-90/",
"./m/qui-fait-quoi-mis/agc-data.js",
"./m/qui-fait-quoi-mis/",
"./m/risques-metier-mis/agc-data.js",
"./m/risques-metier-mis/",
"./m/epi-mis/agc-data.js",
"./m/epi-mis/",
"./m/tri-dechets-mis/agc-data.js",
"./m/tri-dechets-mis/",
"./m/cycle-eau/agc-data.js",
"./m/cycle-eau/",
"./m/dimensionner-sanitaire/agc-data.js",
"./m/dimensionner-sanitaire/",
"./m/epi/agc-data.js",
"./m/epi/",
"./m/evacuation/agc-data.js",
"./m/evacuation/",
"./m/froid-heiwa/",
"./m/froid-rak/",
"./m/gaz-naturel/agc-data.js",
"./m/gaz-naturel/",
"./m/jeu-circuit/",
"./m/jeu-symboles-chauffage/",
"./m/jeu-symboles-sanitaires/",
"./m/multimetre/agc-data.js",
"./m/multimetre/",
"./m/piquage-coude/agc-data.js",
"./m/piquage-coude/",
"./m/piquage-oblique/agc-data.js",
"./m/piquage-oblique/",
"./m/piquage-penetration/agc-data.js",
"./m/piquage-penetration/",
"./m/preparer-chantier/agc-data.js",
"./m/preparer-chantier/",
"./m/qui-fait-quoi/agc-data.js",
"./m/qui-fait-quoi/",
"./m/radiateurs/agc-data.js",
"./m/radiateurs/",
"./m/risques-metier/agc-data.js",
"./m/risques-metier/",
"./m/securites-hydrauliques/agc-data.js",
"./m/securites-hydrauliques/",
"./m/vanne-3-voies/agc-data.js",
"./m/vanne-3-voies/",
"./m/vase-expansion/agc-data.js",
"./m/vase-expansion/",
"./m/tri-dechets/agc-data.js",
"./m/tri-dechets/",
"./m/vmc/agc-data.js",
"./m/vmc/",
"./m/wc/agc-data.js",
"./m/wc/",
"./m/plancher-chauffant/agc-data.js",
"./m/plancher-chauffant/",
"./m/chauffe-eau-electrique/agc-data.js",
"./m/chauffe-eau-electrique/"
];
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => {
    for (const c of l) if ('focus' in c) return c.focus();
    return clients.openWindow(self.registration.scope);
  }));
});
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(PRECACHE.map(u => new Request(encodeURI(decodeURI(u)), {cache: 'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== 'maison-fonts').map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, url = new URL(r.url);
  if (r.method !== 'GET' || r.headers.has('range') || url.pathname.endsWith('.mp4')) return; // vidéos : en ligne
  if (url.hostname.endsWith('fonts.googleapis.com') || url.hostname.endsWith('fonts.gstatic.com')) {
    e.respondWith(caches.open('maison-fonts').then(c => c.match(r).then(hit => {
      const net = fetch(r).then(res => { c.put(r, res.clone()); return res; }).catch(() => hit);
      return hit || net;
    })));
    return;
  }
  if (url.origin !== location.origin) return;
  if (r.mode === 'navigate') { // réseau d'abord, pour avoir les mises à jour
    e.respondWith(fetch(r.url, {cache: 'no-store', credentials: 'same-origin'}).then(res => { const cp = res.clone(); caches.open(VERSION).then(c => c.put(r, cp)); return res; })
      .catch(() => caches.match(r, {ignoreSearch: true}).then(hit => hit || caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(r).then(hit => hit || fetch(r)));
});

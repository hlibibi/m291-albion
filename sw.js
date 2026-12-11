// Service worker : l'app fonctionne hors connexion une fois chargée
const NOM_CACHE = "cuisinedufrigo-v1";

const FICHIERS = [
  "./",
  "./index.html",
  "./frigo.html",
  "./resultats.html",
  "./recette.html",
  "./favoris.html",
  "./style.css",
  "./data.json",
  "./ingredients.json",
  "./js/utils.js",
  "./js/app.js",
  "./js/frigo.js",
  "./js/resultats.js",
  "./js/recette.js",
  "./js/favoris.js"
];

// Installation : on met tous les fichiers de l'app en cache
self.addEventListener("install", function (evenement) {
  evenement.waitUntil(
    caches.open(NOM_CACHE).then(function (cache) {
      return cache.addAll(FICHIERS);
    })
  );
  self.skipWaiting();
});

// Activation : on supprime les anciens caches
self.addEventListener("activate", function (evenement) {
  evenement.waitUntil(
    caches.keys().then(function (noms) {
      return Promise.all(noms
        .filter(function (nom) { return nom !== NOM_CACHE; })
        .map(function (nom) { return caches.delete(nom); }));
    })
  );
  self.clients.claim();
});

// Réseau d'abord (pour avoir la dernière version), cache si pas de connexion
self.addEventListener("fetch", function (evenement) {
  if (evenement.request.method !== "GET") return;

  evenement.respondWith(
    fetch(evenement.request)
      .then(function (reponse) {
        if (reponse.ok && new URL(evenement.request.url).origin === self.location.origin) {
          const copie = reponse.clone();
          caches.open(NOM_CACHE).then(function (cache) {
            cache.put(evenement.request, copie);
          });
        }
        return reponse;
      })
      .catch(function () {
        return caches.match(evenement.request, { ignoreSearch: true });
      })
  );
});

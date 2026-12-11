// E1 — Accueil : dernières recherches + toutes les recettes
const conteneur = document.getElementById("liste-cartes");
const conteneurRecherches = document.getElementById("liste-recherches");

function ilYa(dateTexte) {
  const jours = Math.floor((Date.now() - new Date(dateTexte).getTime()) / 86400000);
  if (jours <= 0) return "aujourd'hui";
  if (jours === 1) return "hier";
  return "il y a " + jours + " jours";
}

function afficherRecherches(recettes) {
  const recherches = lireStockage(CLE_RECHERCHES, []);

  if (recherches.length === 0) {
    conteneurRecherches.innerHTML = "<p class='etat-vide'>Pas encore de recherche. Tape sur « Qu'est-ce que je cuisine ? » pour commencer.</p>";
    return;
  }

  conteneurRecherches.innerHTML = recherches.map(function (recherche, index) {
    const tags = recherche.ingredients.map(function (ingredient) {
      return '<span class="tag">' + echapper(ingredient) + '</span>';
    }).join("");
    const nombre = trierRecettes(recettes, recherche.ingredients).length;

    return '<article class="carte">' +
      '<h3 class="visually-hidden">Recherche : ' + echapper(recherche.ingredients.join(", ")) + '</h3>' +
      '<a href="resultats.html" class="lien-carte" data-index="' + index + '">' +
        '<span class="visually-hidden">Relancer la recherche</span>' +
        '<span class="tags">' + tags + '</span>' +
        '<span class="carte-info">' + nombre + (nombre > 1 ? ' recettes' : ' recette') + ' · ' + ilYa(recherche.date) + '</span>' +
      '</a>' +
    '</article>';
  }).join("");
}

// Relancer une recherche : on remet ses ingrédients dans le frigo avant d'ouvrir les résultats
conteneurRecherches.addEventListener("click", function (evenement) {
  const lien = evenement.target.closest("a[data-index]");
  if (!lien) return;
  const recherches = lireStockage(CLE_RECHERCHES, []);
  const recherche = recherches[Number(lien.dataset.index)];
  if (recherche) {
    ecrireStockage(CLE_FRIGO, recherche.ingredients);
  }
});

async function chargerAccueil() {
  // État 1 — Chargement
  conteneur.innerHTML = "<p class='etat-chargement'>Chargement des recettes en cours...</p>";

  try {
    const recettes = await chargerJSON("./data.json");

    afficherRecherches(recettes);

    // État 3 — Vide
    if (recettes.length === 0) {
      conteneur.innerHTML = "<p class='etat-vide'>Aucune recette enregistrée pour le moment.</p>";
      return;
    }

    // État 2 — Succès : une carte par recette, générée avec .map()
    conteneur.innerHTML = recettes.map(function (recette) {
      return carteRecetteHTML(recette);
    }).join("");
  } catch (erreur) {
    // État 4 — Erreur
    console.error("Détail technique :", erreur);
    conteneur.innerHTML = "<p class='etat-erreur'>⚠️ Impossible de charger les recettes. Veuillez réessayer ultérieurement.</p>";
    conteneurRecherches.innerHTML = "";
  }
}

chargerAccueil();

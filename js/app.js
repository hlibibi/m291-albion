const conteneur = document.getElementById("liste-cartes");

// État 1 — Chargement
conteneur.innerHTML = "<p class='etat-chargement'>Chargement des recettes en cours...</p>";

fetch("./data.json")
  .then(function (reponse) {
    if (!reponse.ok) {
      throw new Error("Erreur de chargement : " + reponse.status);
    }
    return reponse.json();
  })
  .then(function (recettes) {
    // État 3 — Vide
    if (recettes.length === 0) {
      conteneur.innerHTML = "<p class='etat-vide'>Aucune recette enregistrée pour le moment.</p>";
      return;
    }

    // État 2 — Succès
    conteneur.innerHTML = recettes.map(function (recette) {
      const tags = recette.ingredients.map(function (ingredient) {
        return '<span class="tag">' + ingredient + '</span>';
      }).join("");

      return '<article class="carte">' +
        '<h3>' + recette.nom + '</h3>' +
        '<p class="carte-description">' + recette.description + '</p>' +
        '<span class="tags">' + tags + '</span>' +
        '<span class="carte-info">' + recette.temps + ' min · ' + recette.difficulte + ' · ' + recette.portions + ' portions</span>' +
        '</article>';
    }).join("");
  })
  .catch(function (erreur) {
    // État 4 — Erreur
    console.error("Détail technique :", erreur);
    conteneur.innerHTML = "<p class='etat-erreur'>⚠️ Impossible de charger les recettes. Veuillez réessayer ultérieurement.</p>";
  });

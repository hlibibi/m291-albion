// E5 — Favoris : recettes enregistrées dans le navigateur (localStorage)
const conteneur = document.getElementById("liste-favoris");

async function chargerFavoris() {
  const favoris = lireStockage(CLE_FAVORIS, []);

  // Aucun favori
  if (favoris.length === 0) {
    conteneur.innerHTML = "<p class='etat-vide'>Tape ♥ sur une recette pour la retrouver ici.</p>";
    return;
  }

  conteneur.innerHTML = "<p class='etat-chargement'>Chargement de tes favoris...</p>";

  try {
    const recettes = await chargerJSON("./data.json");
    const frigo = lireStockage(CLE_FRIGO, []);

    // On garde l'ordre des favoris (le dernier ajouté en premier)
    const recettesFavorites = favoris
      .map(function (id) {
        return recettes.find(function (recette) { return recette.id === id; });
      })
      .filter(Boolean);

    if (recettesFavorites.length === 0) {
      conteneur.innerHTML = "<p class='etat-vide'>Tape ♥ sur une recette pour la retrouver ici.</p>";
      return;
    }

    conteneur.innerHTML = recettesFavorites.map(function (recette) {
      // Si le frigo est rempli, on montre aussi ce qui manque
      const analyse = frigo.length > 0 ? analyserRecette(recette, frigo) : null;
      return carteRecetteHTML(recette, analyse);
    }).join("");
  } catch (erreur) {
    console.error("Détail technique :", erreur);
    conteneur.innerHTML = "<p class='etat-erreur'>⚠️ Impossible de charger tes favoris. Veuillez réessayer ultérieurement.</p>";
  }
}

chargerFavoris();

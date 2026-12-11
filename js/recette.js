// E4 — Détail recette : ingrédients (possédés / à acheter), temps, étapes, favori
const conteneur = document.getElementById("detail-recette");
const lienRetour = document.getElementById("lien-retour");

const parametres = new URLSearchParams(window.location.search);
const idRecette = Number(parametres.get("id"));
const frigo = lireStockage(CLE_FRIGO, []);

// ← Retour : revient à la page précédente de l'app (résultats, favoris ou accueil)
lienRetour.addEventListener("click", function (evenement) {
  if (document.referrer && new URL(document.referrer).origin === window.location.origin) {
    evenement.preventDefault();
    history.back();
  }
});

function estFavori(id) {
  return lireStockage(CLE_FAVORIS, []).includes(id);
}

function basculerFavori(id) {
  let favoris = lireStockage(CLE_FAVORIS, []);
  if (favoris.includes(id)) {
    favoris = favoris.filter(function (favori) { return favori !== id; });
    ecrireStockage(CLE_FAVORIS, favoris);
    return false;
  }
  favoris.unshift(id); // la dernière ajoutée apparaît en premier
  ecrireStockage(CLE_FAVORIS, favoris);
  return true;
}

function ligneIngredient(nom, etat) {
  if (etat === "possede") {
    return '<li class="ingredient ingredient-possede"><span class="coche" aria-hidden="true">✓</span>' +
      echapper(nom) + '<span class="visually-hidden"> (dans ton frigo)</span></li>';
  }
  if (etat === "manquant") {
    return '<li class="ingredient ingredient-manquant"><span class="coche" aria-hidden="true"></span>' +
      echapper(nom) + ' <span class="a-acheter">à acheter</span></li>';
  }
  return '<li class="ingredient ingredient-neutre"><span class="coche" aria-hidden="true">•</span>' + echapper(nom) + '</li>';
}

function afficherRecette(recette) {
  document.title = recette.nom + " — CuisineDuFrigo";

  // Sans frigo (ex : arrivée depuis les favoris), on affiche une liste simple
  let ingredientsHTML;
  if (frigo.length === 0) {
    ingredientsHTML = recette.ingredients.map(function (nom) {
      return ligneIngredient(nom, "neutre");
    }).join("");
  } else {
    const analyse = analyserRecette(recette, frigo);
    ingredientsHTML =
      analyse.possedes.map(function (nom) { return ligneIngredient(nom, "possede"); }).join("") +
      analyse.manquants.map(function (nom) { return ligneIngredient(nom, "manquant"); }).join("");
  }

  const base = recette.ingredientsDeBase && recette.ingredientsDeBase.length > 0
    ? '<p class="ingredients-base">+ ' + echapper(recette.ingredientsDeBase.join(", ")) + ' (de base)</p>'
    : "";

  const etapes = recette.etapes.map(function (etape) {
    return '<li>' + echapper(etape) + '</li>';
  }).join("");

  const favori = estFavori(recette.id);

  conteneur.innerHTML =
    '<div class="detail-visuel">' +
      illustration(recette.id) +
      '<button type="button" id="btn-favori" class="btn-icone btn-favori" aria-pressed="' + favori + '" aria-label="Recette favorite">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.5-9.2C1 8.3 3.2 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.8 0 6 3.8 4.5 7.3C19.5 16.4 12 21 12 21z"/></svg>' +
      '</button>' +
    '</div>' +
    '<h1>' + echapper(recette.nom) + '</h1>' +
    '<p class="detail-info">' + recette.temps + ' min · ' + echapper(recette.difficulte) + ' · ' + recette.portions + ' portions</p>' +
    '<p class="detail-description">' + echapper(recette.description) + '</p>' +
    '<h2>Ingrédients</h2>' +
    '<ul class="liste-ingredients" role="list">' + ingredientsHTML + '</ul>' +
    base +
    '<h2>Étapes</h2>' +
    '<ol class="etapes" role="list">' + etapes + '</ol>';

  const btnFavori = document.getElementById("btn-favori");
  btnFavori.addEventListener("click", function () {
    const ajoute = basculerFavori(recette.id);
    btnFavori.setAttribute("aria-pressed", ajoute);
    afficherToast(ajoute ? "Ajoutée aux favoris" : "Retirée des favoris");
  });
}

async function chargerRecette() {
  conteneur.innerHTML = "<p class='etat-chargement'>Chargement de la recette...</p>";

  try {
    const recettes = await chargerJSON("./data.json");
    const recette = recettes.find(function (r) { return r.id === idRecette; });

    if (!recette) {
      conteneur.innerHTML = '<div class="etat-vide"><p>Cette recette n\'existe pas.</p>' +
        '<a href="index.html" class="btn-primaire">Retour à l\'accueil</a></div>';
      return;
    }

    afficherRecette(recette);
  } catch (erreur) {
    console.error("Détail technique :", erreur);
    conteneur.innerHTML = "<p class='etat-erreur'>⚠️ Impossible de charger la recette. Veuillez réessayer ultérieurement.</p>";
  }
}

chargerRecette();

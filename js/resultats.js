// E3 — Résultats : recettes filtrées et triées selon le frigo
const conteneur = document.getElementById("liste-resultats");
const titre = document.getElementById("titre-resultats");
const recap = document.getElementById("recap-ingredients");
const filtres = document.querySelectorAll('input[name="temps"]');

const frigo = lireStockage(CLE_FRIGO, []);
let recettes = [];

function tempsMaximum() {
  const coche = document.querySelector('input[name="temps"]:checked');
  return coche ? Number(coche.value) : 0;
}

function afficherResultats() {
  const max = tempsMaximum();

  const resultats = trierRecettes(recettes, frigo).filter(function (resultat) {
    return max === 0 || resultat.recette.temps <= max;
  });

  const nombre = resultats.length;
  titre.textContent = nombre + (nombre > 1 ? " recettes" : " recette");
  document.title = titre.textContent + " — CuisineDuFrigo";

  // Aucune recette trouvée
  if (nombre === 0) {
    conteneur.innerHTML = '<div class="etat-vide">' +
      '<p>Aucune recette avec ça… essaie d\'enlever un ingrédient' + (max > 0 ? ' ou d\'allonger le temps' : '') + '.</p>' +
      '<a href="frigo.html" class="btn-primaire">Modifier mes ingrédients</a>' +
      '</div>';
    return;
  }

  conteneur.innerHTML = resultats.map(function (resultat) {
    return carteRecetteHTML(resultat.recette, resultat.analyse);
  }).join("");
}

async function chargerResultats() {
  // Personne n'a rempli le frigo : on renvoie vers E2
  if (frigo.length === 0) {
    titre.textContent = "Ton frigo est vide";
    recap.textContent = "";
    conteneur.innerHTML = '<div class="etat-vide">' +
      '<p>Ajoute d\'abord tes ingrédients pour voir les recettes.</p>' +
      '<a href="frigo.html" class="btn-primaire">Remplir mon frigo</a>' +
      '</div>';
    return;
  }

  // Rappel des ingrédients saisis en haut
  recap.textContent = frigo.join(" · ");

  conteneur.innerHTML = "<p class='etat-chargement'>Recherche des recettes...</p>";

  try {
    recettes = await chargerJSON("./data.json");
    afficherResultats();
  } catch (erreur) {
    console.error("Détail technique :", erreur);
    titre.textContent = "Oups";
    conteneur.innerHTML = "<p class='etat-erreur'>⚠️ Impossible de charger les recettes. Veuillez réessayer ultérieurement.</p>";
  }
}

// Filtre par temps de préparation
filtres.forEach(function (filtre) {
  filtre.addEventListener("change", afficherResultats);
});

chargerResultats();

// Fonctions partagées par toutes les pages de CuisineDuFrigo.
// Ce fichier est chargé AVANT le script propre à chaque page.

// Ingrédients toujours considérés comme présents (voir brief, section 6)
const INGREDIENTS_DE_BASE = ["sel", "poivre", "huile", "eau", "sucre", "farine"];

// Clés utilisées dans le localStorage du navigateur
const CLE_FRIGO = "cdf-frigo";
const CLE_FAVORIS = "cdf-favoris";
const CLE_RECHERCHES = "cdf-recherches";

// Normalisation avant comparaison :
// minuscules, sans accents, au singulier, sans espaces
// « Courgettes » → « courgette » · « Œufs » → « oeuf »
function normaliser(texte) {
  return texte
    .toLowerCase()
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim()
    .split(/\s+/)
    .map(function (mot) {
      // pluriel simple : on enlève le « s » ou le « x » final
      return mot.length > 3 ? mot.replace(/[sx]$/, "") : mot;
    })
    .join("");
}

function estIngredientDeBase(nom) {
  return INGREDIENTS_DE_BASE.map(normaliser).includes(normaliser(nom));
}

// Lecture / écriture dans le localStorage (protégées si le stockage est bloqué)
function lireStockage(cle, valeurParDefaut) {
  try {
    const valeur = localStorage.getItem(cle);
    return valeur ? JSON.parse(valeur) : valeurParDefaut;
  } catch (erreur) {
    return valeurParDefaut;
  }
}

function ecrireStockage(cle, valeur) {
  try {
    localStorage.setItem(cle, JSON.stringify(valeur));
  } catch (erreur) {
    console.error("Stockage impossible :", erreur);
  }
}

// Chargement d'un fichier JSON avec fetch + async/await
async function chargerJSON(chemin) {
  const reponse = await fetch(chemin);
  if (!reponse.ok) {
    throw new Error("Erreur de chargement de " + chemin + " : " + reponse.status);
  }
  return await reponse.json();
}

// Empêche d'injecter du HTML quand on affiche un texte (ex : ce que tape l'utilisateur)
function echapper(texte) {
  return String(texte)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Compare une recette avec le frigo de l'utilisateur
function analyserRecette(recette, frigo) {
  const frigoNormalise = frigo.map(normaliser);
  const possedes = [];
  const manquants = [];

  recette.ingredients.forEach(function (ingredient) {
    if (frigoNormalise.includes(normaliser(ingredient)) || estIngredientDeBase(ingredient)) {
      possedes.push(ingredient);
    } else {
      manquants.push(ingredient);
    }
  });

  const total = recette.ingredients.length;
  return {
    possedes: possedes,
    manquants: manquants,
    pourcentage: total === 0 ? 1 : possedes.length / total
  };
}

// Filtre + tri : % d'ingrédients possédés, puis le plus rapide en cas d'égalité
function trierRecettes(recettes, frigo) {
  return recettes
    .map(function (recette) {
      return { recette: recette, analyse: analyserRecette(recette, frigo) };
    })
    .filter(function (resultat) {
      return resultat.analyse.possedes.length > 0;
    })
    .sort(function (a, b) {
      return (b.analyse.pourcentage - a.analyse.pourcentage) || (a.recette.temps - b.recette.temps);
    });
}

function texteBadge(manquants) {
  if (manquants.length === 0) {
    return "Tout est là ✓";
  }
  let texte = "Il manque : " + manquants.slice(0, 2).join(", ");
  if (manquants.length > 2) {
    texte += " +" + (manquants.length - 2);
  }
  return texte;
}

// Petite illustration (assiette) qui varie selon la recette
function illustration(id) {
  const positions = [[38, 40], [62, 40], [40, 62], [60, 60]];
  const p = positions[id % positions.length];
  return '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">' +
    '<circle cx="50" cy="50" r="32" fill="#f2a93b"/>' +
    '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="11" fill="#237a46"/>' +
    '</svg>';
}

// HTML d'une carte recette (utilisé sur l'accueil, les résultats et les favoris)
function carteRecetteHTML(recette, analyse) {
  let badge = "";
  if (analyse) {
    const classe = analyse.manquants.length === 0 ? "badge badge-ok" : "badge badge-manque";
    badge = '<span class="' + classe + '">' + echapper(texteBadge(analyse.manquants)) + '</span>';
  }

  return '<article class="carte">' +
    '<a href="recette.html?id=' + recette.id + '" class="lien-carte carte-recette">' +
      '<span class="vignette">' + illustration(recette.id) + '</span>' +
      '<span class="carte-recette-texte">' +
        '<h3>' + echapper(recette.nom) + '</h3>' +
        '<span class="carte-info">' + recette.temps + ' min · ' + echapper(recette.difficulte) + '</span>' +
        badge +
      '</span>' +
    '</a>' +
  '</article>';
}

// Message court en bas de l'écran (ex : « Ajoutée aux favoris »)
function afficherToast(message) {
  const ancien = document.querySelector(".toast");
  if (ancien) {
    ancien.remove();
  }
  const toast = document.createElement("p");
  toast.className = "toast";
  toast.setAttribute("role", "status");
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(function () {
    toast.remove();
  }, 2500);
}

// Hors connexion : enregistre le service worker (sw.js)
if ("serviceWorker" in navigator) {
  window.addEventListener("load", function () {
    navigator.serviceWorker.register("sw.js").catch(function (erreur) {
      console.warn("Service worker non enregistré :", erreur);
    });
  });
}

// E2 — Mon frigo : saisie des ingrédients sous forme de tags
const formulaire = document.getElementById("form-ingredient");
const champ = document.getElementById("champ-ingredient");
const listeSuggestions = document.getElementById("suggestions");
const listeTags = document.getElementById("liste-tags");
const compteur = document.getElementById("compteur");
const aide = document.getElementById("aide");
const btnVoir = document.getElementById("btn-voir");
const messageInfo = document.getElementById("message-info");

let frigo = lireStockage(CLE_FRIGO, []);
let referenceIngredients = [];

// ---------- Ajout des ingrédients ----------

// « poulet, tomate » → 2 tags (découpage sur les virgules)
function ajouterTexte(texte) {
  const morceaux = texte.split(",")
    .map(function (morceau) { return morceau.trim(); })
    .filter(function (morceau) { return morceau !== ""; });

  const nouveaux = [];
  const doublons = [];
  const inconnus = [];

  morceaux.forEach(function (nom) {
    const cle = normaliser(nom);
    const indexExistant = frigo.findIndex(function (ingredient) {
      return normaliser(ingredient) === cle;
    });

    // Ingrédient en double : pas de second tag, l'existant clignote
    if (indexExistant !== -1) {
      doublons.push(indexExistant);
      return;
    }

    // Si l'ingrédient est connu, on garde l'orthographe de référence
    const reference = referenceIngredients.find(function (ingredient) {
      return normaliser(ingredient) === cle;
    });
    if (!reference && !estIngredientDeBase(nom)) {
      inconnus.push(nom);
    }
    frigo.push(reference || nom.toLowerCase());
    nouveaux.push(frigo.length - 1);
  });

  // Ingrédient inconnu : ajouté quand même, avec un message discret
  if (inconnus.length > 0) {
    messageInfo.textContent = "« " + inconnus.join(", ") + " » pas reconnu, on cherche quand même.";
  } else if (doublons.length > 0 && nouveaux.length === 0) {
    messageInfo.textContent = "Déjà dans ton frigo.";
  } else {
    messageInfo.textContent = "";
  }

  champ.value = "";
  masquerSuggestions();
  afficherTags(nouveaux, doublons);
}

function retirerIngredient(index) {
  const nom = frigo[index];
  frigo.splice(index, 1);
  messageInfo.textContent = nom + " retiré.";
  afficherTags([], []);
  champ.focus();
}

// ---------- Affichage ----------

function afficherTags(nouveaux, doublons) {
  ecrireStockage(CLE_FRIGO, frigo);

  listeTags.innerHTML = frigo.map(function (nom, index) {
    let classe = "tag tag-frigo";
    if (nouveaux.includes(index)) classe += " tag-apparait";
    if (doublons.includes(index)) classe += " tag-clignote";

    return '<li><span class="' + classe + '">' + echapper(nom) +
      '<button type="button" class="tag-supprimer" data-index="' + index + '" aria-label="Retirer ' + echapper(nom) + '">×</button>' +
      '</span></li>';
  }).join("");

  const nombre = frigo.length;
  compteur.textContent = nombre + (nombre > 1 ? " ingrédients" : " ingrédient") + " · sépare-les par des virgules";

  // Bouton désactivé tant qu'il n'y a aucun ingrédient
  btnVoir.disabled = nombre === 0;
  btnVoir.textContent = nombre === 0 ? "Voir les recettes" : "Voir les recettes (" + nombre + ") →";
  aide.hidden = nombre > 0;
}

// ---------- Suggestions (dès 2 lettres) ----------

function texteEnCours() {
  // Seul le dernier morceau après une virgule sert à la suggestion
  const morceaux = champ.value.split(",");
  return morceaux[morceaux.length - 1].trim();
}

function afficherSuggestions() {
  const saisie = texteEnCours();
  if (saisie.length < 2) {
    masquerSuggestions();
    return;
  }

  const cle = normaliser(saisie);
  const dejaDansFrigo = frigo.map(normaliser);
  const disponibles = referenceIngredients.filter(function (ingredient) {
    return !dejaDansFrigo.includes(normaliser(ingredient));
  });

  // D'abord ceux qui commencent par la saisie, puis ceux qui la contiennent
  const debut = disponibles.filter(function (i) { return normaliser(i).startsWith(cle); });
  const contient = disponibles.filter(function (i) {
    return !normaliser(i).startsWith(cle) && normaliser(i).includes(cle);
  });
  const resultats = debut.concat(contient).slice(0, 5);

  if (resultats.length === 0) {
    masquerSuggestions();
    return;
  }

  listeSuggestions.innerHTML = resultats.map(function (ingredient) {
    return '<li><button type="button" class="suggestion" data-nom="' + echapper(ingredient) + '">' + echapper(ingredient) + '</button></li>';
  }).join("");
  listeSuggestions.hidden = false;
  champ.setAttribute("aria-expanded", "true");
}

function masquerSuggestions() {
  listeSuggestions.hidden = true;
  listeSuggestions.innerHTML = "";
  champ.setAttribute("aria-expanded", "false");
}

function choisirSuggestion(nom) {
  const morceaux = champ.value.split(",");
  morceaux[morceaux.length - 1] = nom;
  ajouterTexte(morceaux.join(","));
  champ.focus();
}

// ---------- Événements ----------

// Bouton « + » ou touche Entrée
formulaire.addEventListener("submit", function (evenement) {
  evenement.preventDefault();
  if (champ.value.trim() === "") {
    champ.focus();
    return;
  }
  ajouterTexte(champ.value);
  champ.focus();
});

champ.addEventListener("input", afficherSuggestions);

// Clavier : flèche bas pour entrer dans les suggestions, Échap pour les fermer
champ.addEventListener("keydown", function (evenement) {
  if (evenement.key === "ArrowDown" && !listeSuggestions.hidden) {
    evenement.preventDefault();
    listeSuggestions.querySelector(".suggestion").focus();
  } else if (evenement.key === "Escape") {
    masquerSuggestions();
  }
});

listeSuggestions.addEventListener("keydown", function (evenement) {
  const boutons = Array.from(listeSuggestions.querySelectorAll(".suggestion"));
  const position = boutons.indexOf(document.activeElement);

  if (evenement.key === "ArrowDown") {
    evenement.preventDefault();
    boutons[Math.min(position + 1, boutons.length - 1)].focus();
  } else if (evenement.key === "ArrowUp") {
    evenement.preventDefault();
    if (position <= 0) {
      champ.focus();
    } else {
      boutons[position - 1].focus();
    }
  } else if (evenement.key === "Escape") {
    masquerSuggestions();
    champ.focus();
  }
});

listeSuggestions.addEventListener("click", function (evenement) {
  const bouton = evenement.target.closest(".suggestion");
  if (bouton) {
    choisirSuggestion(bouton.dataset.nom);
  }
});

// Ferme les suggestions quand on clique ailleurs
document.addEventListener("click", function (evenement) {
  if (!formulaire.contains(evenement.target)) {
    masquerSuggestions();
  }
});

// ✕ sur un tag
listeTags.addEventListener("click", function (evenement) {
  const bouton = evenement.target.closest(".tag-supprimer");
  if (bouton) {
    retirerIngredient(Number(bouton.dataset.index));
  }
});

// « Voir les recettes » : on garde la recherche dans l'historique puis on part sur E3
btnVoir.addEventListener("click", function () {
  if (frigo.length === 0) return;

  const recherches = lireStockage(CLE_RECHERCHES, []).filter(function (recherche) {
    return recherche.ingredients.map(normaliser).sort().join("|") !== frigo.map(normaliser).sort().join("|");
  });
  recherches.unshift({ ingredients: frigo.slice(), date: new Date().toISOString() });
  ecrireStockage(CLE_RECHERCHES, recherches.slice(0, 3));

  window.location.href = "resultats.html";
});

// ---------- Démarrage ----------

async function initialiser() {
  afficherTags([], []);
  try {
    referenceIngredients = await chargerJSON("./ingredients.json");
  } catch (erreur) {
    // Sans la liste, la saisie fonctionne quand même (juste sans suggestions)
    console.error("Détail technique :", erreur);
  }
}

initialiser();

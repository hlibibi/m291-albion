# m291-albion

Albion, médiamaticien 3ème année · SM-C2b · Module ICT 291

## Ce que je veux apprendre

- à faire un site interactif

## Mon app : CuisineDuFrigo

Une app mobile qui propose des recettes à partir des ingrédients qu'on a déjà chez soi, pour éviter le gaspillage.

![Design final](mon_app/Design/design-final.png)

## Livrables

| Étape | Fichier |
| --- | --- |
| Pitch | [`mon_app/Design/pitch.md`](mon_app/Design/pitch.md) |
| Persona | [`mon_app/Design/persona.md`](mon_app/Design/persona.md) |
| User flow | [`mon_app/Design/user-flow.md`](mon_app/Design/user-flow.md) |
| Brief (spécification) | [`brief.md`](brief.md) |
| Wireframe | [`mon_app/Design/wireframes/`](mon_app/Design/wireframes/) |
| Propositions de design (IA) | [`mon_app/Design/propositions/`](mon_app/Design/propositions/) |
| Critique et choix final | [`mon_app/Design/critique.md`](mon_app/Design/critique.md) |
| Design final | [`mon_app/Design/design-final.png`](mon_app/Design/design-final.png) |
| Tests utilisateurs et audit d'accessibilité | [`mon_app/Design/tests-utilisateurs.md`](mon_app/Design/tests-utilisateurs.md) |
| Fiche d'observation e2-7 | [`mon_app/Design/fiche-observation.md`](mon_app/Design/fiche-observation.md) |

## Le code (4 semaines)

| Semaine | Ce qui est fait | Fichiers |
| --- | --- | --- |
| 1 | Structure HTML des 5 écrans + données JSON | `index.html`, `frigo.html`, `resultats.html`, `recette.html`, `favoris.html`, `data.json` (32 recettes), `ingredients.json` |
| 2 | Saisie en tags (bouton « + », Entrée, virgules), normalisation, suggestions dès 2 lettres, filtrage et tri | `js/utils.js`, `js/frigo.js`, `js/resultats.js` |
| 3 | Fiche détail (possédé / à acheter), favoris en localStorage, cas limites, styles du design final | `js/recette.js`, `js/favoris.js`, `style.css` |
| 4 | Navigation clavier et focus visible, filtre par temps, hors connexion | `js/frigo.js`, `style.css`, `sw.js` |

Les données sont chargées avec `fetch` + `async/await` (fonction `chargerJSON` dans `js/utils.js`), puis les cartes sont générées avec `.map()` et injectées avec `innerHTML`. Chaque écran gère 4 états : chargement, succès, vide et erreur.

### Lancer l'app

`fetch` ne fonctionne pas en ouvrant `index.html` directement (`file://`). Il faut un serveur local : **Live Server** dans VS Code, ou GitHub Pages.

## Autres fichiers

- [`kit-ia.md`](kit-ia.md) — mon kit d'outils IA
- [`grille-roast-e2-1.md`](grille-roast-e2-1.md) — grille de l'exercice roast

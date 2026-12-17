# Révisions – Typologie des traces

Application de révision pour l'examen de **typologie des traces** (BA1 sciences forensiques, ESC-UNIL, automne 2026).

## Ce qu'il y a dedans

| Section | Contenu |
|---|---|
| Accueil | Ta prochaine séance de révision et ta progression |
| Plan | Les 10 séances du 20 décembre au 9 janvier, à cocher |
| Résumé | Une fiche par chapitre, avec une barre de recherche |
| Chronologie | Tous les personnages par siècle (début / milieu / fin) |
| Flashcards | 118 définitions à retourner, filtrables par chapitre |
| Vrai ou faux | 104 affirmations avec correction expliquée |
| Mes résumés | Tes 10 résumés de cours complets en PDF |

Ta progression (cartes sues, erreurs du vrai ou faux, séances cochées) reste enregistrée dans le navigateur de chaque appareil.

## Mettre l'application en ligne avec GitHub Pages

### Avec l'application GitHub Desktop

1. Ouvre **GitHub Desktop** et connecte-toi à ton compte.
2. Menu **File → New repository…**
   - Name : `revision-typologie`
   - Local path : choisis un dossier sur ton ordinateur
   - Clique sur **Create repository**.
3. Ouvre ce dossier (bouton **Show in Finder / Show in Explorer**) et copie-y **tout le contenu** du dossier `app` (index.html, style.css, app.js, sw.js, manifest.webmanifest, .nojekyll, README.md et les dossiers `data`, `icons`, `pdf`).
   Attention : le fichier `.nojekyll` est caché sur Mac et Windows ; s'il manque, ce n'est pas grave.
4. Retourne dans GitHub Desktop : les fichiers apparaissent à gauche. En bas à gauche, écris un résumé (par exemple « Première version ») puis clique sur **Commit to main**.
5. Clique sur **Publish repository** en haut.
   - Pour GitHub Pages gratuit, **décoche « Keep this code private »** (voir la remarque plus bas).
6. Sur le site github.com, ouvre ton dépôt → **Settings** → **Pages**.
   - Source : **Deploy from a branch**
   - Branch : **main**, dossier **/ (root)** → **Save**.
7. Après une ou deux minutes, l'adresse de ton application s'affiche en haut de la page Pages, du type
   `https://ton-pseudo.github.io/revision-typologie/`.

### Sans application, directement sur github.com

1. Sur github.com : **+** en haut à droite → **New repository** → nom `revision-typologie` → **Public** → **Create repository**.
2. Clique sur **uploading an existing file** et glisse tout le contenu du dossier `app` (les dossiers compris). Chaque fichier doit faire moins de 25 Mo : c'est le cas.
3. **Commit changes**, puis active Pages comme à l'étape 6 ci-dessus.

## L'installer sur ton téléphone

Ouvre l'adresse GitHub Pages sur ton téléphone :
- **iPhone (Safari)** : bouton Partager → **Sur l'écran d'accueil**.
- **Android (Chrome)** : menu ⋮ → **Installer l'application** ou **Ajouter à l'écran d'accueil**.

L'application s'ouvre alors comme une vraie app et fonctionne aussi sans connexion (les PDF restent disponibles hors ligne une fois ouverts une première fois).

## Remarque sur la confidentialité

Avec un compte GitHub gratuit, GitHub Pages ne fonctionne qu'avec un dépôt **public** : n'importe qui ayant l'adresse peut voir le site, tes résumés PDF et ton prénom (sur la page d'accueil et dans les PDF). Si tu préfères garder tout privé :
- garde le dépôt **privé** (tu n'auras pas d'adresse web) ;
- et utilise l'application en ouvrant simplement `index.html` dans ton navigateur depuis le dossier téléchargé : tout fonctionne, sauf le mode hors ligne et l'installation sur téléphone.

## Mettre à jour plus tard

Modifie ou remplace les fichiers dans le dossier, puis dans GitHub Desktop : **Commit to main** → **Push origin**. Le site se met à jour en une ou deux minutes.
Si l'ancienne version reste affichée sur ton téléphone, ferme complètement l'application et rouvre-la.

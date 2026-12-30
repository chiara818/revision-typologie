# Criminologie — s'entraîner à l'examen

Application d'entraînement à l'**examen écrit d'introduction à la criminologie** (Prof. Aebi, BA1 sciences forensiques, UNIL).
En ligne : https://chiara818.github.io/revision-typologie/crimino/

## Le format reproduit

L'examen écrit compte **100 affirmations réparties en 10 blocs de 10**, dont **50 sont correctes**. Il faut cocher les correctes et ignorer les autres.

| Ce que tu fais | Points |
|---|---|
| Cocher une affirmation correcte | +1 |
| Cocher une affirmation fausse | −1 |
| Ne pas cocher | 0 |

Bonus de 10 points pour la présence, maximum 60 points, durée 110 minutes.
Note = points ÷ 10, arrondi au demi-point, avec l'exception 35–39 points = 3.5. Il faut **40 points** pour réussir.

## Les quatre onglets

- **Examen blanc chronométré** : 100 affirmations tirées au sort (50 correctes, 50 fausses), réparties en 10 blocs avec au moins une correcte par bloc, minuteur de 110 minutes, barème et note réels, puis le détail des erreurs par chapitre.
- **Chapitre par chapitre** : blocs de 10, correction et explication immédiates après chaque bloc.
- **Mes erreurs** : rejoue les affirmations ratées.
- **Mes résumés** : les cinq fiches de cours en PDF (47 pages), avec un aperçu de chacune et un bouton pour tester le chapitre juste après l'avoir relu.

## La banque

`bank.js` contient 202 affirmations tirées du cours et du *Précis de criminologie* (Killias, Aebi, Kuhn, 4e éd., 2019), chapitres 1 à 5, avec une explication pour chacune. Chaque entrée a la forme :

```js
{c: 3, v: 1, t: "l'affirmation", e: "l'explication"}
```

`c` = chapitre, `v` = 1 si l'affirmation est correcte et 0 si elle est fausse.

Pour ajouter les chapitres 6 à 11, il suffit d'ajouter des entrées à ce tableau et les intitulés manquants dans `window.CHAPS` en haut du fichier. Rien d'autre à modifier.

## Technique

Quelques fichiers statiques, aucune dépendance, aucune connexion requise une fois la page chargée. La progression est enregistrée dans le navigateur de chaque appareil (`localStorage`, clé `crimino.v1`).

## Le style

La mise en page reprend celle des fiches de révision : papier quadrillé crème, écriture Patrick Hand (`ph.woff2`, licence SIL OFL), surligneurs rose, jaune, vert, violet et cyan, filets roses et encadrés colorés. Tout est dans le `<style>` de `index.html`.

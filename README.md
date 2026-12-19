# DigiLine · V-Pet Digivolution

Éditeur de familles de Digimon pour Digital Monster Color et Pendulum Color. Crée un arbre, relie deux formes, règle les conditions d’évolution et teste les seuils. Les projets sont sauvegardés dans le navigateur. Exporte une sauvegarde JSON pour changer d’appareil ou de navigateur.

## Lancer l’application

Depuis la racine du dépôt, avec Python 3 installé, exécute la commande suivante.

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Ouvre [DigiLine](http://127.0.0.1:8080/) dans un navigateur récent. L’application utilise directement les sources HTML, CSS et JavaScript de `dist/`. Aucun outil de compilation ni serveur de données n’est nécessaire. Pour déployer l’application, publie le contenu de ce dossier sur un hébergement statique.

## Ressources

Le catalogue embarque 359 entrées, dont des variantes par appareil, avec 13 planches fournies et six créations personnalisées. La famille de Guilmon comprend Guilmon V3, Growlmon V1 et WarGrowlmon. Dans Ressources, ouvre la fiche de Growlmon pour voir la transformation en WarGrowlmon.

- `dist/model.js` définit les stades, les règles et les données de l’éditeur.
- `dist/app.js` gère les interactions avec l’arbre et les fiches.
- `dist/io.js` gère la bibliothèque et les imports et exports.
- `dist/catalog.js` et `dist/packs.js` décrivent le catalogue et les planches.
- `dist/sprites/`, `dist/sheets/` et `dist/cutins/` contiennent les ressources graphiques.
- `dist/vmon.html`, `dist/guilmon.html`, `dist/growlmon.html` et `dist/wargrowlmon.html` sont des lecteurs d’animations autonomes.

## Vérification

Avec Node.js 20 ou plus récent, lance `node tests/smoke.cjs`. Le test vérifie les ressources, la recherche de WarGrowlmon, la création d’un lien depuis Growlmon et la sauvegarde locale simulée.

## Crédits

Projet de fans indépendant. Les personnages et illustrations Digimon appartiennent à leurs ayants droit. Les planches de référence proviennent de [The Spriters Resource](https://www.spriters-resource.com/). Les références de chaque appareil sont disponibles dans l’application. Les profils renvoient à [Digimon Web](https://digimon.net/).

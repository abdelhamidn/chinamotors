# China Motors

Site vitrine des voitures chinoises vendues au Maroc, comparées aux modèles européens et américains.
Trois langues : français, anglais, arabe. Rien n'est vendu : chaque fiche renvoie vers le site officiel.

Next.js 16, TypeScript, Tailwind CSS. Toutes les pages sont générées à l'avance, sans backend.

## Lancer le site

Il faut [Node.js](https://nodejs.org) 20.9 ou plus récent.

```bash
npm install
npm run dev      # développement, http://localhost:3000
npm run build    # version de production
npm start
```

## Mettre en ligne

Importer le dépôt sur [Vercel](https://vercel.com/new), sans autre réglage. Ajouter ensuite la variable
`NEXT_PUBLIC_SITE_URL` (par exemple `https://www.exemple.ma`) pour les liens de référencement, puis redéployer.

## Modifier le contenu

| Quoi | Où |
| --- | --- |
| Modèles, prix, fiches techniques | `src/data/cars.json` |
| Marques, importateurs, sites officiels | `src/data/brands.json` |
| Intervalles de vidange et sources | `src/data/service.json` |
| Photos, auteurs, licences | `src/data/photos.json` |
| Textes des trois langues | `src/dictionaries/` |

Dans `cars.json` : `p` prix, `v` versions, `e` énergie, `t` carrosserie, `hp` puissance, `acc` 0 à 100 km/h,
`vmax` vitesse, `r` autonomie électrique. Une valeur absente s'affiche « n.c. ».

## Photos

Les photos viennent de Wikimedia Commons et sont chargées depuis ses serveurs. Pour les copier dans le projet,
en AVIF plus léger :

```bash
npm run photos
```

Les licences exigent de citer l'auteur : garder les crédits des fiches et de la page « Sources et crédits ».

## Données

Prix publics et fiches techniques relevés en décembre 2026. Les intervalles de vidange sont souvent publiés
pour d'autres marchés : les faire confirmer par les concessionnaires marocains avant une mise en ligne officielle.

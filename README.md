# FIT TRACK

Application de suivi de musculation installable sur téléphone. Les données restent dans le stockage local du navigateur ; pense à exporter une sauvegarde dans l’onglet **Plus**.

## Utilisation sur téléphone

L’application doit être servie en HTTPS pour fonctionner hors ligne et être installable. Une fois publiée :

- **iPhone** : ouvre le site dans Safari, touche **Partager**, puis **Sur l’écran d’accueil**.
- **Android** : ouvre le site dans Chrome, touche **⋮**, puis **Installer l’application** ou **Ajouter à l’écran d’accueil**.

## Publication avec GitHub Pages

Le dépôt contient le workflow `.github/workflows/pages.yml`. Dans les paramètres GitHub du dépôt :

1. Rétablis `main` comme branche par défaut si nécessaire.
2. Dans **Settings → Pages**, choisis **GitHub Actions** comme source.
3. Lance **Actions → Publish FIT TRACK → Run workflow** sur `main` si le déploiement ne démarre pas automatiquement.

Le site sera disponible à `https://lulucasse.github.io/fit-track/`.

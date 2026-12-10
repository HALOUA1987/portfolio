# Portfolio – Badr HALOUA

Site statique bilingue (FR / EN), avec mode sombre, publié sur GitHub Pages.

- `index.html` : la page
- `assets/css/style.css`, `assets/js/main.js` : style et interactions (langue, thème, animation de l'en-tête)
- `assets/img/` : photo, logos, favicon
- `cv/` : CV PDF en français et en anglais

## Déploiement

Chaque push sur `main` déclenche `.github/workflows/deploy.yml`, qui publie le site sur GitHub Pages.

Une seule fois, dans le dépôt : **Settings → Pages → Build and deployment → Source : GitHub Actions**.

## Mettre à jour un CV

Remplacer `cv/Badr_HALOUA_CV_FR.pdf` ou `cv/Badr_HALOUA_CV_EN.pdf` en gardant le même nom, puis pousser sur `main`.

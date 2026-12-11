# Nomar Press-on Nails — maquette

Site Astro statique (19 pages), hébergé sur Vercel. Toutes les infos : `src/config/site.ts`. Photos : `src/assets/collection/`.

## Commandes
- `npm run dev` — aperçu local
- `npm test` — build + SEO + sécurité + navigateur (≈ 2 400 contrôles)
- `npm test -- --lighthouse` — ajoute Lighthouse (médiane de 3, mobile et bureau)
- `node tests/shot.mjs` — captures dans `captures/`
- `node tests/make-images.mjs` — régénère l’image de partage et les icônes

## Pages
Accueil · Collection (filtres) · 9 fiches modèles · Commander (formulaire qui prépare le message Instagram + carte) · FAQ · Mentions légales · Confidentialité · Conditions d’utilisation · Cookies · 404 · 500 · page hors connexion.

Ce qui manque : `INFOS-MANQUANTES.md`. Rapport : `RAPPORT.md`.

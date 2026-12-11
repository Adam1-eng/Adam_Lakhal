# Rapport — Nomar Press-on Nails (cahier des charges « prompt majeur » appliqué)

Date : 11 décembre 2026 · Branche : `claude/bold-hawking-si680d` · Projet Vercel : `nomar-press-on-nails-maquette` (aperçu privé)

## 1. Ce qui a changé

| Changement | Fichiers | Comment c’est vérifié | Statut |
|---|---|---|---|
| Une seule source de vérité (nom, Instagram, lieu, prix, FAQ, étapes, légal) | `src/config/site.ts` | Tests SEO : FAQ affichée = config, prix masqués tant qu’inconnus | ✅ |
| 19 pages : Accueil, Collection, 9 fiches, Commander, FAQ, 4 pages légales, 404, 500 | `src/pages/**` | Test « page attendue » + liens internes | ✅ |
| Accueil dans l’ordre demandé : H1, carrousel, ce qu’elle crée, comment commander, liens, appel final | `src/pages/index.astro`, `Carousel.astro` | Test carrousel (bouton suivant) | ✅ |
| Fiche détaillée par modèle, photo agrandie, « Commander ce modèle » | `src/pages/collection/[id].astro`, `Viewer.astro` | Parcours complet + axe sur la visionneuse | ✅ |
| Filtres par style, mémorisés dans l’adresse, jamais hors écran | `src/pages/collection/index.astro` | Test des 3 filtres à 390 px | ✅ |
| Formulaire qui prépare le message Instagram (copié automatiquement) | `src/pages/contact.astro` | Parcours e2e, presse-papiers, erreur, anti-injection | ✅ |
| FAQ accessible : une seule réponse ouverte, `aria-expanded` | `Faq.astro`, `faq.astro` | Test interaction + JSON-LD FAQPage | ✅ |
| Pages légales (loi algérienne 18-07), sans champ vide | `mentions-legales`, `confidentialite`, `conditions-utilisation`, `cookies` | Test « aucun texte bidon » | ✅ |
| Barre d’action collée en bas (Commander + Instagram) | `MobileBar.astro` | Cachée en haut, sur Commander, pendant la saisie, quand la photo est agrandie, sur ordinateur | ✅ |
| Sécurité : CSP stricte à empreintes (aucun `unsafe-inline`), HSTS, nosniff, X-Frame, Referrer, Permissions, COOP | `astro.config.mjs`, `vercel.json` | 459 contrôles sécurité | ✅ |
| Installable + page hors connexion (service worker « réseau d’abord ») | `public/manifest.webmanifest`, `sw.js`, `offline.html` | Test sécurité du service worker | ✅ |
| SEO : titre/description uniques, fil d’Ariane, JSON-LD (Store, WebSite, FAQ, fil d’Ariane), image de partage, robots, sitemap | `Base.astro`, `sitemap.xml.ts`, `robots.txt.ts`, `public/og.png` | 1 183 contrôles SEO | ✅ |
| Mobile d’abord : photo au-dessus du titre, textes ≥ 16 px, zones tactiles ≥ 44 px | `Base.astro`, `global.css`, pages | Mesures Playwright à 360/375/390/430 px | ✅ |

## 2. Résultats des tests

| Suite | Résultat |
|---|---|
| Build | sans erreur ni avertissement |
| SEO | 1 183 / 1 183 |
| Sécurité | 459 / 459 |
| Navigateur, mobile, accessibilité (axe WCAG 2.2 AA, 0 violation), parcours complet, sans JavaScript, mouvement réduit | 772 / 772 |
| **Total** | **2 415 réussis, 0 échec** |
| Lighthouse (médiane de 3) | Performance **100** mobile et **100** bureau sur Accueil, Collection, Fiche, Commander · Accessibilité 100 · Bonnes pratiques 100 · LCP mobile 1,0–1,8 s · CLS < 0,05 · TBT ≤ 11 ms |

Le score « SEO » de Lighthouse est à 63–66 **volontairement** : la maquette est bloquée pour Google (`noindex`) tant que la cliente n’a pas validé. Il n’y a aucune autre erreur SEO.

## 3. Mobile — 10 problèmes trouvés, classés par impact

| # | Problème | Correction | Effet attendu |
|---|---|---|---|
| 1 | La grande photo poussait le bouton « Commander » sous l’écran | Photo réduite au-dessus du titre | Action principale visible sans défiler |
| 2 | Aucune action collée en bas | Barre « Commander un modèle » + Instagram | Commander en 1 toucher depuis n’importe où |
| 3 | Commander demandait d’écrire seule sur Instagram | Formulaire qui rédige et copie le message | Moins d’abandon |
| 4 | Pas de fiche par modèle | 9 fiches avec « Commander ce modèle » (pré-rempli) | Parcours en 3 touches : collection → fiche → commander |
| 5 | Liens du pied de page et du fil d’Ariane trop petits (30 × 42 px) | Zones ≥ 44 × 44 px | Moins d’erreurs de toucher |
| 6 | En-tête débordait de 5 px à 360 px | Espacements resserrés, logo réduit | Aucun défilement horizontal |
| 7 | Textes d’aide à 14 px | Passés à 16 px | Lisibilité |
| 8 | Contraste insuffisant (texte doré sur rose, texte sur fond bordeaux) | Couleurs ajustées (AA) | Lisible en plein soleil |
| 9 | Légende de la photo agrandie illisible | Fond sombre derrière la légende | Contraste AA |
| 10 | Pas de page hors connexion ni d’installation | Manifest + service worker minimal | Le site s’installe comme une appli |

## 4. Liste de vérification finale

- [x] Build sans erreur ni avertissement
- [x] Sécurité : tous les tests réussis
- [x] SEO : tous les contrôles réussis
- [x] Accessibilité : 0 violation sur toutes les pages
- [x] Plus aucun « [À compléter] », « XXX », reste de l’ancien site (cils, Laval, $)
- [x] Un seul contact (Instagram), identique partout
- [x] Liens internes sans erreur
- [x] Mobile 360/375/390/430/768 et bureau : rien ne déborde
- [x] Carrousel, filtres, FAQ, formulaire, carte testés
- [x] Lighthouse dans les objectifs (mobile ≥ 95, bureau ≥ 98)
- [ ] Liens Instagram à tester à la main (Instagram bloque les robots)
- [ ] Mise en ligne en production : **attend ton « go »** et un nom de domaine

## 5. Les 3 points de conversion les plus faibles

1. **Pas de prix affiché** → les visiteuses doivent écrire pour connaître le prix. *Correctif :* donner les prix en DA, ils s’afficheront sur chaque fiche et sur l’accueil.
2. **Un seul canal (Instagram)** → certaines clientes préfèrent WhatsApp ou l’appel. *Correctif :* donner un numéro WhatsApp, le bouton s’ajoute à la barre mobile et à la page Commander.
3. **Aucune info livraison/taille** → c’est la première question avant d’acheter des press-on. *Correctif :* donner les zones de livraison et la méthode de taille (kit, mesures), un bloc et une réponse FAQ s’ajoutent.

## 6. Ce qui n’a pas été fait (et pourquoi)

| Demande du prompt | Raison |
|---|---|
| Administration `/admin`, base Postgres (Neon), Vercel Blob | Demande de créer des comptes et services (et un coût éventuel) : il faut ton accord et tes accès. Le site actuel n’en a pas besoin pour fonctionner. |
| Compteur anonyme de clics + bannière cookies | Il faut une base de données pour stocker les clics. Sans compteur, le site ne dépose aucun cookie : aucune bannière n’est nécessaire (c’est écrit dans la politique cookies). |
| Dépôt d’avis par lien personnel | Dépend de l’administration. Section Avis prête, masquée tant qu’il n’y a pas d’avis réels. |
| Domaine, redirections `www`, Search Console, courriel ImprovMX | Il faut un nom de domaine acheté et ton accord. |
| Conditions de vente | Retours, échanges, remboursements inconnus : je n’invente pas. |
| Direction créative « Aura » (bleu/rouge/nuit, anneau 3D, ASCII LAKAURAA) | Ce sont les couleurs et le style de **Lakauraa**, pas de Nomar. J’ai gardé la palette de Nomar (bordeaux, rose poudré, crème, doré), tirée de ses photos. |
| Choix du numéro WhatsApp selon le pays | Aucun numéro connu. |

## 7. Choix à valider

1. Le nom « Nomar Press-on Nails ».
2. Mes titres descriptifs des 9 modèles.
3. Le parcours de commande « message Instagram préparé par le site ».
4. Le vouvoiement.

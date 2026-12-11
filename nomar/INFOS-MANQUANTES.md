# Infos manquantes — Nomar Press-on Nails

Tout se change dans **un seul fichier** : `src/config/site.ts`. Une valeur vide reste masquée sur le site (aucun texte bidon).

| # | Info | Effet quand elle est fournie | Où |
|---|---|---|---|
| 1 | Nom exact de la marque (déduit de @nomar_press_on_nails) | Corrige le nom partout | `identity.name`, `identity.brand` |
| 2 | Prix de chaque modèle (DA) | Prix sur chaque fiche, « À partir de … » sur l’accueil, réponse FAQ | `collection[].price` |
| 3 | Vrais noms des modèles | Remplace mes titres descriptifs | `collection[].title` |
| 4 | Adresse précise ou point de retrait (lien Google Maps) | Repère exact sur la carte | `identity.location.geo` |
| 5 | WhatsApp / téléphone | Boutons WhatsApp et appel (page Commander, barre mobile) | `identity.whatsapp`, `identity.phone` |
| 6 | Courriel (après test de réception) | Lien courriel | `identity.email` |
| 7 | Livraison, paiement, délai, guide des tailles | Bloc d’infos + réponses FAQ | `ordering` |
| 8 | Nom de domaine | Canonique, sitemap, Search Console, image de partage absolue | `identity.siteUrl` |
| 9 | Statut légal, RC, NIF, nom de la responsable | Mentions légales complètes | `identity.legal` |
| 10 | Conditions de vente (retours, échanges, remboursement) | Page « Conditions de vente » (non créée : rien ne doit être inventé) | — |
| 11 | Son histoire + une photo d’elle (si elle le souhaite) | Page « À propos » | — |
| 12 | Vrais avis clients | Section Avis (masquée tant qu’il n’y en a pas) | `reviews` |
| 13 | Accord écrit pour publier les 9 photos | — | — |

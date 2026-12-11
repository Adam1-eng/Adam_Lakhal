# Infos manquantes — Nomar Press-on Nails

Tout se modifie dans `src/config/site.ts`. Une valeur `null` reste masquée sur le site.

| Info | État | Où la mettre |
|---|---|---|
| Nom exact de la marque | Déduit de @nomar_press_on_nails, à confirmer | `identity.name`, `identity.brand` |
| Ville / adresse | Inconnue (seulement « Algérie ») | `identity.city` |
| Téléphone / WhatsApp | Inconnu | `identity.phone`, `identity.whatsapp` |
| Courriel | Inconnu | `identity.email` |
| Prix (DA) | Inconnus — aucun prix affiché | `collection[].price` |
| Vrais noms des modèles | Titres descriptifs tirés des photos | `collection[].title` |
| Livraison, paiement, délai, tailles | Inconnus — section masquée | `ordering` |
| Nom de domaine | Inconnu | `identity.siteUrl` |
| Accord écrit pour les 9 photos | Photos fournies par Adam, à confirmer avec la cliente | — |
| Pages légales | À rédiger quand l'identité de l'entreprise est connue (loi 18-07 sur les données personnelles) | — |

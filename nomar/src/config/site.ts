/**
 * SOURCE UNIQUE DE VÉRITÉ — tout le site lit ce fichier.
 * Une valeur `null` ou une liste vide = l'élément est masqué sur le site.
 * Rien ici n'est inventé : ce qui est inconnu reste null (voir INFOS-MANQUANTES.md).
 */

export const status = {
  demo: true,
  demoBanner:
    'Maquette de démonstration préparée par Adam Lakhal. Ce n’est pas le site officiel de Nomar Press-on Nails.',
};

export const identity = {
  /** Déduit du compte Instagram @nomar_press_on_nails — à confirmer. */
  name: 'Nomar Press-on Nails',
  brand: 'Nomar',
  tagline: 'Press-on nails',
  /** Fait connu : elle crée ses ongles elle-même, puis les vend. */
  craft: 'Des faux ongles créés à la main, set par set, puis vendus prêts à poser.',
  country: 'Algérie',
  countryCode: 'DZ',
  /** Donné par Adam : « Béjaia, Seddouk ». Adresse précise inconnue. */
  location: {
    city: 'Seddouk',
    wilaya: 'Béjaïa',
    postalCode: '06011',
    /** Point exact (atelier / point de retrait) : inconnu. Le renseigner déplace le repère. */
    geo: null as { lat: number; lng: number } | null,
    /** Centre de la commune de Seddouk (OpenStreetMap, relation 4070075). */
    townGeo: { lat: 36.54723, lng: 4.68946 },
  },
  instagram: {
    handle: 'nomar_press_on_nails',
    url: 'https://www.instagram.com/nomar_press_on_nails/',
    dmUrl: 'https://ig.me/m/nomar_press_on_nails',
  },
  phone: null as string | null,
  whatsapp: null as string | null,
  email: null as string | null,
  /** Domaine non connu : laissé null (canonique, sitemap et Search Console s'activent quand il est renseigné). */
  siteUrl: null as string | null,
  /** Statut légal, registre du commerce (RC), NIF : inconnus, lignes masquées. */
  legal: {
    status: null as string | null,
    rc: null as string | null,
    nif: null as string | null,
    owner: null as string | null,
  },
};

/** Hébergeur (fait public, requis dans les mentions légales). */
export const host = {
  name: 'Vercel Inc.',
  address: '440 N Barranca Ave #4133, Covina, CA 91723, États-Unis',
  url: 'https://vercel.com',
};

/** Réalisation de la maquette. */
export const maker = { name: 'Adam Lakhal' };

/** Date de dernière mise à jour des pages légales. */
export const legalUpdated = '2026-12-11';

/** Navigation : 5 éléments maximum. */
export const nav = [
  { href: '/', label: 'Accueil' },
  { href: '/collection', label: 'Collection' },
  { href: '/faq', label: 'FAQ' },
  { href: '/contact', label: 'Commander' },
];

/** Formatage des prix : dinar algérien. Un prix null n'est pas affiché. */
export const currency = { code: 'DZD', label: 'DA' };

export type Palette = 'rose' | 'bordeaux' | 'french';
export type Shape = 'amande' | 'carrée';

export interface NailSet {
  id: string;
  /** Titre descriptif tiré de la photo (à remplacer par ses vrais noms de modèles). */
  title: string;
  description: string;
  palette: Palette[];
  shape: Shape;
  photo: string;
  alt: string;
  price: number | null;
}

export const paletteLabels: Record<Palette, string> = {
  rose: 'Rose & nude',
  bordeaux: 'Bordeaux & rouge',
  french: 'French',
};

/** Les 9 photos fournies par Adam (sets créés par la cliente). */
export const collection: NailSet[] = [
  {
    id: 'french-perles-noeuds',
    title: 'French rose, perles & nœuds nacrés',
    description: 'Base rose, french blanche bordée de perles, deux nœuds irisés.',
    palette: ['rose', 'french'],
    shape: 'amande',
    photo: '04.jpg',
    alt: 'Cinq faux ongles amande rose pâle à french blanche, bordés de petites perles roses, deux ornés d’un nœud irisé.',
    price: null,
  },
  {
    id: 'bordeaux-reflet',
    title: 'Bordeaux brillant',
    description: 'Bordeaux profond, finition ultra-brillante.',
    palette: ['bordeaux'],
    shape: 'amande',
    photo: '08.jpg',
    alt: 'Dix faux ongles amande bordeaux très brillants posés sur leur bande transparente.',
    price: null,
  },
  {
    id: 'french-leopard',
    title: 'French léopard & nœuds blancs',
    description: 'Base nude, pointes léopard, deux nœuds blancs en relief.',
    palette: ['french', 'rose'],
    shape: 'amande',
    photo: '02.jpg',
    alt: 'Dix faux ongles amande nude aux pointes léopard, deux ornés d’un nœud blanc, sur une carte blanche posée sur une fourrure.',
    price: null,
  },
  {
    id: 'fleurs-bordeaux',
    title: 'Fleurs bordeaux & perles dorées',
    description: 'Dégradé nude et blanc, fleurs bordeaux au cœur doré.',
    palette: ['bordeaux', 'rose'],
    shape: 'amande',
    photo: '03.jpg',
    alt: 'Cinq faux ongles amande nude à pointe blanche, décorés de fleurs bordeaux au centre doré, sur une fourrure blanche.',
    price: null,
  },
  {
    id: 'coeurs-rouges',
    title: 'Cœurs rouges sur blanc lait',
    description: 'Blanc laiteux semé de petits cœurs rouges.',
    palette: ['bordeaux'],
    shape: 'amande',
    photo: '07.jpg',
    alt: 'Dix faux ongles amande blanc laiteux décorés de petits cœurs rouges, dans une boîte transparente.',
    price: null,
  },
  {
    id: 'french-classique',
    title: 'French classique',
    description: 'Rose naturel et pointe blanche nette.',
    palette: ['french', 'rose'],
    shape: 'amande',
    photo: '09.jpg',
    alt: 'Deux rangées de faux ongles amande rose naturel à french blanche, sur fond blanc.',
    price: null,
  },
  {
    id: 'french-noeuds-roses',
    title: 'French blanche & nœuds roses',
    description: 'Forme carrée, rose et french blanche, deux nœuds roses.',
    palette: ['french', 'rose'],
    shape: 'carrée',
    photo: '06.jpg',
    alt: 'Dix faux ongles carrés rose à french blanche, deux ornés d’un nœud rose, sur une carte blanche.',
    price: null,
  },
  {
    id: 'bordeaux-presentoir',
    title: 'Bordeaux glacé',
    description: 'Bordeaux laqué, montré sur présentoirs dorés.',
    palette: ['bordeaux'],
    shape: 'amande',
    photo: '01.jpg',
    alt: 'Dix faux ongles amande bordeaux laqués, chacun sur un petit présentoir doré.',
    price: null,
  },
  {
    id: 'rose-nacre',
    title: 'Rose nacré',
    description: 'Rose poudré à reflet nacré, juste sorti de la lampe.',
    palette: ['rose'],
    shape: 'amande',
    photo: '05.jpg',
    alt: 'Dix faux ongles amande rose nacré sur deux supports transparents, à côté d’une lampe UV.',
    price: null,
  },
];

/** Photos utilisées hors collection. */
export const media = {
  hero: '03.jpg',
  craft: ['01.jpg', '05.jpg'],
};

/** Avis clients : uniquement de vrais avis. Liste vide = section masquée. */
export const reviews: { author: string; text: string; date: string }[] = [];

/** Inconnu : livraison, paiement, délais, tailles. Rien n'est affiché tant que c'est vide. */
export const ordering = {
  delivery: null as string | null,
  payment: null as string | null,
  leadTime: null as string | null,
  sizing: null as string | null,
};

/** Comment commander : étapes du site lui-même (rien sur ses délais, inconnus). */
export const steps = [
  { n: '01', title: 'Choisissez un modèle', text: 'Parcourez la collection et ouvrez la fiche du set qui vous plaît.' },
  { n: '02', title: 'Préparez votre message', text: 'Le formulaire Commander rédige le message pour vous : modèle, prénom, précisions.' },
  { n: '03', title: 'Envoyez-le sur Instagram', text: `Le message est copié : collez-le dans la conversation avec @${'nomar_press_on_nails'}.` },
];

const shapesList = [...new Set(collection.map((s) => s.shape))];

/** FAQ construite à partir de la config : aucune réponse inventée. */
export const faq: { q: string; a: string }[] = [
  {
    q: 'Qu’est-ce que des press-on nails ?',
    a: 'Ce sont des faux ongles prêts à poser, que l’on applique soi-même sur ses ongles naturels, sans rendez-vous en salon.',
  },
  {
    q: 'Les ongles sont-ils vraiment faits main ?',
    a: 'Oui. Chaque set de la collection est créé à la main, ongle par ongle, avant d’être vendu.',
  },
  {
    q: 'Comment commander ?',
    a: `Par message Instagram à @${identity.instagram.handle}. La page Commander prépare le message pour vous : il suffit ensuite de le coller dans la conversation.`,
  },
  {
    q: 'Quels sont les prix ?',
    a: collection.some((s) => s.price != null)
      ? `Le prix est indiqué sur la fiche de chaque modèle, en ${currency.label}.`
      : 'Les prix ne sont pas encore affichés sur le site. Demandez le prix du modèle qui vous plaît par message Instagram.',
  },
  {
    q: 'Quelles formes d’ongles sont proposées ?',
    a: `Dans la collection actuelle : forme ${shapesList.join(' et forme ')}. La forme est indiquée sur chaque fiche.`,
  },
  {
    q: 'Où se trouve Nomar ?',
    a: `À ${identity.location.city}, dans la wilaya de ${identity.location.wilaya} (${identity.country}). L’adresse précise n’est pas publiée sur le site.`,
  },
  {
    q: 'Livrez-vous ?',
    a: ordering.delivery ?? 'Les modalités de livraison ne sont pas encore publiées sur le site. Demandez-les par message Instagram.',
  },
];

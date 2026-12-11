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
  /** Domaine non connu : laissé null. */
  siteUrl: null as string | null,
};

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

/** Inconnu : livraison, paiement, délais, tailles. Rien n'est affiché tant que c'est vide. */
export const ordering = {
  delivery: null as string | null,
  payment: null as string | null,
  leadTime: null as string | null,
  sizing: null as string | null,
};

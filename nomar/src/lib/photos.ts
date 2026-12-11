import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>('../assets/collection/*.jpg', { eager: true });

/** Renvoie la photo importée à partir de son nom de fichier déclaré dans la config. */
export function photo(name: string): ImageMetadata {
  const hit = files[`../assets/collection/${name}`];
  if (!hit) throw new Error(`Photo introuvable : ${name}`);
  return hit.default;
}

export function price(value: number | null, label: string): string | null {
  if (value == null) return null;
  return `${new Intl.NumberFormat('fr-DZ').format(value)} ${label}`;
}

/** Image registry: pack shots by product slug, lifestyle photos by name. Built to WebP/AVIF by astro:assets. */
import type { ImageMetadata } from 'astro';
import type { Product } from './products';

const packs = import.meta.glob<{ default: ImageMetadata }>('../assets/products/*.jpg', { eager: true });
const photos = import.meta.glob<{ default: ImageMetadata }>('../assets/photos/*.jpg', { eager: true });

const byName = (g: typeof packs, name: string) => Object.entries(g).find(([k]) => k.endsWith(`/${name}.jpg`))?.[1].default;

/** Only products with their OWN pack shot get one. Shared or wrong-size shots were removed on purpose. */
export function productImage(p: Product) {
  const src = p.image ? byName(packs, p.image) : undefined;
  return src ? { src, alt: `Fresh2go ${p.name} pack` } : null;
}

export function photo(name: string) {
  const src = byName(photos, name);
  if (!src) throw new Error(`Missing photo ${name}`);
  return src;
}

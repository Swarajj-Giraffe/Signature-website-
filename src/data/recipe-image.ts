import type { Recipe } from './recipes';
import { photo, productImage } from './images';
import { productBySlug } from './products';
export function recipeImage(r: Recipe) {
  if (r.image.kind === 'photo') return { src: photo(r.image.name) };
  const img = productImage(productBySlug(r.image.name)!);
  if (!img) throw new Error(`No pack shot for ${r.image.name}`);
  return { src: img.src };
}

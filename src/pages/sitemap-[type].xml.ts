import type { APIRoute } from 'astro';
import { SITE } from '../data/facts';
import { categories, products, CONTENT_UPDATED } from '../data/products';
import { recipes } from '../data/recipes';
import { markets } from '../data/markets';
import { corePages } from '../data/pages';

const lists: Record<string, string[]> = {
  pages: [...corePages.map((p) => p.path), ...markets.map((m) => `/export/${m.slug}/`)],
  products: [...categories.map((c) => `/products/${c.slug}/`), ...products.map((p) => `/products/${p.slug}/`)],
  recipes: recipes.map((r) => `/recipes/${r.slug}/`),
};
export function getStaticPaths() { return Object.keys(lists).map((type) => ({ params: { type } })); }
export const GET: APIRoute = ({ params }) => new Response(
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${lists[params.type!].map((p) => `  <url><loc>${SITE}${p}</loc><lastmod>${CONTENT_UPDATED}</lastmod></url>`).join('\n')}\n</urlset>\n`,
  { headers: { 'content-type': 'application/xml; charset=utf-8' } });

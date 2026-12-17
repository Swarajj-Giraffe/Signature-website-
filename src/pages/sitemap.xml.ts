import type { APIRoute } from 'astro';
import { SITE } from '../data/facts';
import { CONTENT_UPDATED } from '../data/products';
const maps = ['pages', 'products', 'recipes'];
export const GET: APIRoute = () => new Response(
  `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${maps.map((m) => `  <sitemap><loc>${SITE}/sitemap-${m}.xml</loc><lastmod>${CONTENT_UPDATED}</lastmod></sitemap>`).join('\n')}\n</sitemapindex>\n`,
  { headers: { 'content-type': 'application/xml; charset=utf-8' } });

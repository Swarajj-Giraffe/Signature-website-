import type { APIRoute } from 'astro';
import { facts, fact, SITE, BRAND, PARENT } from '../data/facts';
import { categories, productsIn, packText, kind } from '../data/products';
import { corePages } from '../data/pages';
import { markets } from '../data/markets';
import { recipes } from '../data/recipes';

// Built from the same facts file as the pages: unapproved facts never appear here either.
export const GET: APIRoute = () => {
  const certs = fact(facts.certifications);
  const email = fact(facts.email), phone = fact(facts.phone);
  const L: string[] = [];
  L.push(`# ${BRAND} by Signature Foods`, '');
  L.push(`> ${BRAND} makes tortillas, corn tacos and nachos, naan, paratha, thepla, chapati, pita and pizza bases for professional kitchens (restaurant and QSR chains, cloud kitchens, hotels, caterers), retailers, private-label brands and importers. Ambient and frozen formats. ${BRAND} is a brand of ${PARENT}, India. B2B platform: "Always on the Menu".`, '');
  L.push('Key facts:');
  L.push(`- Company: ${PARENT}`);
  L.push(`- Brand: ${BRAND}`);
  if (certs) L.push(`- Certifications: ${certs.join(', ')}`);
  L.push('- Formats: ambient (room temperature) and frozen (−18 °C)');
  L.push('- Shelf life: given per product on the spec sheet, not as one figure for the range');
  L.push('- Services: food service supply, private label and custom development, export');
  L.push('- Consumers can buy on BigBasket, JioMart and Hyperpure');
  if (email) L.push(`- Email: ${email}`);
  if (phone) L.push(`- Phone: ${phone}`);
  L.push('', '## Pages', '');
  corePages.forEach((p) => L.push(`- [${p.name}](${SITE}${p.path})${p.about ? `: ${p.about}` : ''}`));
  L.push('', '## Products', '');
  categories.forEach((c) => {
    L.push(`### [${c.name}](${SITE}/products/${c.slug}/)`, '', c.short, '');
    productsIn(c.slug).forEach((p) => L.push(`- [${p.name}](${SITE}/products/${p.slug}/): ${kind(p)}, ${p.format}${packText(p) ? `, ${packText(p)}` : ''}`));
    L.push('');
  });
  L.push('## Export markets', '');
  markets.forEach((m) => L.push(`- [${m.name}](${SITE}/export/${m.slug}/)`));
  L.push('', '## Recipes', '');
  recipes.forEach((r) => L.push(`- [${r.name}](${SITE}/recipes/${r.slug}/): ${r.summary}`));
  L.push('', '## Optional', '', `- [FAQ](${SITE}/faq/)`, `- [Sitemap](${SITE}/sitemap.xml)`, '');
  return new Response(L.join('\n'), { headers: { 'content-type': 'text/plain; charset=utf-8' } });
};

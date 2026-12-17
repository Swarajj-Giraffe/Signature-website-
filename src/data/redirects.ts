/**
 * 301 map from the old WordPress site. Source of truth for astro.config redirects and the README table.
 * Keys are old paths (with trailing slash). Add every URL from the old Yoast sitemap here.
 */
export const redirects: Record<string, string> = {
  '/food-services/': '/food-service/',
  '/fresh2go/': '/where-to-buy/',
  '/why-signature-food/': '/quality/',
  '/pizza-base/': '/products/8in-pizza-base/',
  '/fresh-paratha/': '/products/indian-flatbreads/',
  '/tortilla/': '/products/frozen-tortillas/',
  '/fresh-tortilla/': '/products/frozen-tortillas/',
  '/fresh-tortilla1/': '/products/ambient-tortillas/',
  '/naan/': '/products/restaurant-style-naan/',
  '/tepla/': '/products/thepla/',
  '/pancake-2/': '/products/', // mini pancake is not in the current range
  '/folded-flatbread-2/': '/products/pizza-bases-pita/', // folded flatbread is not in the current range
  '/contact-us/': '/contact/',
  '/privacy-policy-2/': '/privacy-policy/',
  '/vertical-home/': '/',
  '/portfolio/': '/',
  '/portfolio/ytvhbh/': '/',
  '/brouchure/': '/products/',
  '/blogs/': '/recipes/',
  '/blog-category/': '/recipes/',
};

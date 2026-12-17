/** JSON-LD templates. Every value comes from facts.ts or products.ts. */
import { facts, fact, SITE, BRAND, PARENT, socialLinks } from './facts';

export const ORG_ID = `${SITE}/#organization`;
export const BRAND_ID = `${SITE}/#brand`;
export const SITE_ID = `${SITE}/#website`;

export const abs = (path: string) => new URL(path, SITE).href;

export function organization() {
  const addr = fact(facts.address);
  const certs = fact(facts.certifications) ?? [];
  const org: Record<string, unknown> = {
    '@type': 'Organization',
    '@id': ORG_ID,
    name: PARENT,
    legalName: PARENT,
    url: SITE,
    logo: abs('/logo.png'),
    brand: { '@id': BRAND_ID },
  };
  const phone = fact(facts.phone);
  const email = fact(facts.email);
  if (phone) org.telephone = phone;
  if (email) org.email = email;
  if (phone || email) {
    org.contactPoint = { '@type': 'ContactPoint', contactType: 'sales', ...(phone && { telephone: phone }), ...(email && { email }), areaServed: 'Worldwide', availableLanguage: ['en', 'hi'] };
  }
  if (addr) {
    org.address = { '@type': 'PostalAddress', streetAddress: addr.street, addressLocality: addr.locality, addressRegion: addr.region, postalCode: addr.postalCode, addressCountry: addr.country };
  }
  const year = fact(facts.foundingYear);
  if (year) org.foundingDate = year;
  if (certs.length) {
    org.hasCredential = certs.map((name) => ({ '@type': 'EducationalOccupationalCredential', name, credentialCategory: 'Food safety certification' }));
  }
  const same = socialLinks().map((s) => s.url);
  if (same.length) org.sameAs = same;
  return org;
}

export function brand() {
  return {
    '@type': 'Brand',
    '@id': BRAND_ID,
    name: BRAND,
    slogan: facts.platform.value,
    url: SITE,
    logo: abs('/logo.png'),
  };
}

export function website() {
  return { '@type': 'WebSite', '@id': SITE_ID, url: SITE, name: BRAND, inLanguage: 'en-IN', publisher: { '@id': ORG_ID } };
}

export type Crumb = { name: string; path: string };
export function breadcrumbs(crumbs: Crumb[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: abs(c.path) })),
  };
}

export function faqPage(faqs: { q: string; a: string }[], path: string) {
  return {
    '@type': 'FAQPage',
    '@id': abs(path) + '#faq',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
}

export function collection(name: string, path: string, description: string, items: { name: string; path: string }[]) {
  return {
    '@type': 'CollectionPage',
    '@id': abs(path),
    name,
    description,
    url: abs(path),
    isPartOf: { '@id': SITE_ID },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: items.length,
      itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(it.path), name: it.name })),
    },
  };
}

/** Wrap a list of nodes in one @graph. */
export function graph(nodes: unknown[]) {
  return { '@context': 'https://schema.org', '@graph': nodes.filter(Boolean) };
}

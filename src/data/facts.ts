/**
 * The one source of truth for company facts (brief section 9).
 *
 * Every fact has `approved`. Pages and JSON-LD read facts ONLY through `fact()`,
 * which returns null for anything not approved, so an unapproved value can never
 * reach a public page. To publish a fact: check it, set approved: true, add who
 * approved it and when in `source`, rebuild.
 */

export type Fact<T> = { value: T; approved: boolean; source: string };

const f = <T>(value: T, approved: boolean, source: string): Fact<T> => ({ value, approved, source });

export const facts = {
  legalName: f('Signature International Foods India Private Limited', true, 'Brief section 9'),
  brand: f('Fresh2go', true, 'Brief section 9'),
  platform: f('Always on the Menu', true, 'Brief: B2B brand platform'),
  site: f('https://signaturefoods.co.in', true, 'Brief'),

  address: f(
    {
      street: 'A/2, Plot No. 245, Shree Samarth Sahakari Audhyogik Vasahat, Mukhed Road, Pimpalgaon Baswant',
      locality: 'Taluka Niphad, Nashik',
      region: 'Maharashtra',
      postalCode: '422209',
      country: 'IN',
    },
    false,
    'Brief section 9 [TO CONFIRM]',
  ),
  phone: f('+91 2550 252 126', false, 'Brief section 9: 02550 252 126 [TO CONFIRM]'),
  email: f('info@signaturefoods.co.in', false, 'Brief section 9 [TO CONFIRM]'),
  /** WhatsApp number in international format, digits only, e.g. 919800000000. */
  whatsapp: f('', false, 'Not supplied yet'),

  /** Names only. Grade, issuer and expiry stay off the site until confirmed. */
  certifications: f(
    ['BRCGS', 'FSSC 22000', 'Halal'],
    true,
    'Brief section 9 lists them; Signature confirmed BRCGS, FSSC 22000 and Halal for Menu to Pitch on 8 Dec 2026. Grade AA, issuer and expiry: [TO CONFIRM]',
  ),
  brcGrade: f('AA', true, 'Approved by Signature, 17 Dec 2026. Was: Brief section 9 [TO CONFIRM]'),
  vegetarianSite: f(true, false, 'Brief section 9: 100% vegetarian site [TO CONFIRM]'),

  foundingYear: f('2009', true, 'Approved by Signature, 17 Dec 2026. Was: AI tools say 2009 (as Honeytop Speciality Foods India) [TO CONFIRM]'),
  formerName: f('Honeytop Speciality Foods India', true, 'Approved by Signature, 17 Dec 2026. Was: [TO CONFIRM]'),
  exportCountries: f('', false, 'Sources say 30, 50+ and 70 [TO CONFIRM one number]'),
  award: f('Yum! Supplier of the Year', false, 'Year [TO CONFIRM]'),

  /** Per-SKU shelf life and nutrition come from the product master and are gated here. */
  shelfLifePublished: f(false, false, 'Deck and brief: shelf life to be validated per product (180 days / 1 year / 15 months conflict)'),
  nutritionPublished: f(false, false, 'Brief section 9 and deck: protein, trans fat and palm oil to be validated per SKU'),

  marketplaces: f(
    [
      { name: 'BigBasket', url: 'https://www.bigbasket.com/' },
      { name: 'JioMart', url: 'https://www.jiomart.com/' },
      { name: 'Hyperpure', url: 'https://www.hyperpure.com/' },
    ],
    true,
    'Brief section 9. Swap home-page URLs for Fresh2go store/search URLs once known.',
  ),
  social: f(
    { facebook: '', x: '', instagram: '', youtube: '', linkedin: '' },
    false,
    'Brief section 9 [TO CONFIRM URL]',
  ),

  /** Tracking IDs (not shown on the page, but only loaded once confirmed). */
  gtmId: f('GTM-PST4ZRS', false, 'Brief [TO CONFIRM]'),
  ga4Id: f('G-9QJ9837YTQ', false, 'Brief [TO CONFIRM]'),
} as const;

/** Value if approved, otherwise null. The only way pages should read a fact. */
export function fact<T>(x: Fact<T>): T | null {
  if (!x.approved) return null;
  if (typeof x.value === 'string' && x.value.trim() === '') return null;
  return x.value;
}

export const SITE = facts.site.value;
export const BRAND = facts.brand.value;
export const PARENT = facts.legalName.value;

/** Approved social profile URLs only (used for sameAs and the footer). */
export function socialLinks(): { name: string; url: string }[] {
  const s = fact(facts.social);
  if (!s) return [];
  return Object.entries(s)
    .filter(([, url]) => url)
    .map(([name, url]) => ({ name, url }));
}

/** Facts that still block a full launch: listed in the README and the build report. */
export function pendingFacts(): string[] {
  return Object.entries(facts)
    .filter(([, v]) => !v.approved)
    .map(([k, v]) => `${k}: ${v.source}`);
}

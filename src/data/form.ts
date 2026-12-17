/** Sample request form options. Shared by the page and the API so validation matches. */
export const businessTypes = [
  'Restaurant or QSR chain', 'Single restaurant or café', 'Cloud kitchen', 'Hotel, banqueting or caterer', 'Airline or institutional caterer',
  'Distributor or wholesaler', 'Importer', 'Retailer', 'Private-label brand', 'Other',
];
export const volumes = ['Trial quantity only', 'Under 500 packs a month', '500 to 2,000 packs a month', '2,000 to 10,000 packs a month', 'Over 10,000 packs a month', 'Not sure yet'];
export const challenges = ['Cost', 'Consistency', 'Speed of service', 'Storage and shelf life', 'Menu development', 'Other'];
export const NOT_SURE = 'not-sure';
export const REQUIRED = ['name', 'company', 'email', 'country', 'business_type'] as const;

export type Lead = {
  name: string; company: string; role?: string; email: string; phone?: string; country: string; business_type: string;
  products: string[]; volume?: string; challenge?: string; message?: string;
};

export function validate(input: Record<string, unknown>, knownProducts: string[]): { lead?: Lead; errors: Record<string, string> } {
  const s = (k: string, max = 200) => String(input[k] ?? '').trim().slice(0, max);
  const errors: Record<string, string> = {};
  const lead: Lead = {
    name: s('name'), company: s('company'), role: s('role'), email: s('email'), phone: s('phone', 40), country: s('country', 80),
    business_type: s('business_type'), volume: s('volume'), challenge: s('challenge'), message: s('message', 3000),
    products: (Array.isArray(input.products) ? input.products : String(input.products ?? '').split(','))
      .map((x) => String(x).trim()).filter((x) => x && (knownProducts.includes(x) || x === NOT_SURE)).slice(0, 40),
  };
  if (!lead.name) errors.name = 'Enter your name.';
  if (!lead.company) errors.company = 'Enter your company or business name.';
  if (!lead.email) errors.email = 'Enter your email address.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(lead.email)) errors.email = 'Enter an email address like name@company.com.';
  if (lead.phone && !/^[+\d][\d\s()-]{6,}$/.test(lead.phone)) errors.phone = 'Enter a phone number with country code, like +91 98000 00000.';
  if (!lead.country) errors.country = 'Enter your country.';
  if (!businessTypes.includes(lead.business_type)) errors.business_type = 'Choose your type of business.';
  if (lead.volume && !volumes.includes(lead.volume)) lead.volume = '';
  if (lead.challenge && !challenges.includes(lead.challenge)) lead.challenge = '';
  return Object.keys(errors).length ? { errors } : { lead, errors };
}

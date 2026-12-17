/**
 * Product master for the site. products.json is generated from the Menu to Pitch product master
 * (SKU list + catalogue, checked by Signature on 8 Dec 2026). Shelf life and nutrition are in the
 * file but only shown once facts.shelfLifePublished / facts.nutritionPublished are approved.
 */
import raw from './products.json';
import { facts, fact, BRAND } from './facts';
import { abs, ORG_ID, BRAND_ID } from './schema';

export type Product = (typeof raw)[number];
export type CategorySlug = 'ambient-tortillas' | 'frozen-tortillas' | 'speciality-health-tortillas' | 'indian-flatbreads' | 'pizza-bases-pita';

export const products: Product[] = raw;
export const CONTENT_UPDATED = '2026-12-17';

export type Category = {
  slug: CategorySlug;
  name: string;
  short: string;
  h1: string;
  answer: string;
  intro: string[];
  photo: string;
  photoAlt: string;
  faqs: { q: string; a: string }[];
};

export const categories: Category[] = [
  {
    slug: 'ambient-tortillas',
    name: 'Ambient tortillas',
    short: 'Wheat tortillas stored at room temperature, in 6″, 8.5″ and 10″.',
    h1: 'Ambient tortillas for kitchens without freezer space',
    answer:
      'Fresh2go ambient tortillas are soft wheat tortillas you store cool and dry at room temperature, with no freezer needed. They come in three sizes, 6″, 8.5″ and 10″, ten pieces to a pack, for tacos, lunch rolls, wraps and burritos. Request a sample to test them on your own line.',
    intro: [
      'Ambient tortillas suit kitchens, kiosks and cloud kitchens that are short on freezer space or that serve from many outlets. Each size has a natural job on the menu: the 6″ for street tacos, the 8.5″ for everyday lunch rolls and the 10″ for larger burritos.',
      'Each pack is labelled for storage in cool, dry conditions away from sunlight. Ask our team for the spec sheet with shelf life for the market you are buying for.',
    ],
    photo: 'ambient-tortilla-board',
    photoAlt: 'Soft folded wheat tortillas on a wooden board next to a vegetable wrap and a bowl of hummus',
    faqs: [
      { q: 'What is an ambient tortilla?', a: 'An ambient tortilla is a tortilla made to be stored at room temperature instead of in a freezer. You keep Fresh2go ambient tortillas cool, dry and out of sunlight until you use them.' },
      { q: 'Which ambient tortilla size should I choose?', a: 'Use the 6″ for street tacos and small plates, the 8.5″ for daily lunch rolls and wraps, and the 10″ for overstuffed burritos. Many kitchens stock two sizes to cover the whole menu.' },
      { q: 'How many tortillas are in a pack?', a: 'Each ambient tortilla pack holds 10 pieces: 300 g for the 6″, 480 g for the 8.5″ and 640 g for the 10″.' },
      { q: 'Should I choose ambient or frozen tortillas?', a: 'Choose ambient if freezer space or cold-chain delivery is the constraint. Choose frozen if you want the widest choice of sizes and flavours, including whole wheat, multigrain, spinach, beetroot and grill-marked tortillas.' },
    ],
  },
  {
    slug: 'frozen-tortillas',
    name: 'Frozen tortillas, tacos and nachos',
    short: 'Plain tortillas from 6″ to 12″, grill-marked tortillas, corn tacos and nachos.',
    h1: 'Frozen tortillas, corn tacos and nachos for busy kitchens',
    answer:
      'Fresh2go frozen tortillas are plain wheat tortillas in 6″, 8″, 10″ and 12″, plus grill-marked tortillas that already carry char lines, and corn tacos and nachos for frying. Keep them frozen at −18 °C, thaw, then heat on a griddle or in a microwave in seconds. Ask for a sample.',
    intro: [
      'The plain range covers every format from appetiser platters (6″) and combo wraps (8″) to burritos (10″) and tortilla bowls (12″). Grill-marked tortillas give a pressed, toasted look for paninis and quesadillas without a panini press.',
      'Corn tacos and corn nachos are made from whole ground corn and are fried in the kitchen, so they reach the table hot.',
    ],
    photo: 'grill-mark-wraps',
    photoAlt: 'Two grill-marked tortilla wraps filled with chicken and salad on a wooden board',
    faqs: [
      { q: 'How do I heat frozen tortillas?', a: 'Thaw the pack, twist it to separate the tortillas, then heat each one on a griddle at 180–200 °C for 6–8 seconds a side, or in a microwave at full power for about 8 seconds.' },
      { q: 'What are grill-mark tortillas used for?', a: 'Grill-mark tortillas already carry char lines, so paninis, quesadillas and pressed wraps look toasted without a panini press. They come in plain and whole wheat, 10.5″.' },
      { q: 'How are Fresh2go corn tacos and nachos cooked?', a: 'Thaw, then fry in oil at 180 °C for about 42 seconds and serve hot. They are made from whole ground corn and are not meant to be reheated.' },
      { q: 'Which frozen tortilla sizes are available?', a: 'Plain frozen tortillas come in 6″, 8″, 10″ and 12″. Grill-mark tortillas are 10.5″ and corn tacos are 6″.' },
    ],
  },
  {
    slug: 'speciality-health-tortillas',
    name: 'Speciality and health tortillas',
    short: 'Whole wheat, multigrain, spinach and beetroot tortillas.',
    h1: 'Whole wheat, multigrain, spinach and beetroot tortillas',
    answer:
      'Fresh2go speciality tortillas let a menu offer more than a plain wrap: whole wheat in 8″ and 10″, multigrain in 8″ and 11.5″, spinach in 10.5″ and 11.5″, and beetroot in 10.5″. All are frozen, heat in seconds and suit healthy wraps, bowls and catering pinwheels.',
    intro: [
      'Colour and grain do a lot of work on a menu board. Spinach and beetroot tortillas make a wrap look different before anyone tastes it, and whole wheat and multigrain give guests a choice they increasingly ask for.',
      'Every speciality tortilla is stored frozen and heated the same way as our plain range, so your team does not have to learn a new method.',
    ],
    photo: 'wrap-platter',
    photoAlt: 'A platter of cut tortilla wraps with different fillings and small bowls of dips',
    faqs: [
      { q: 'Which speciality tortillas does Fresh2go make?', a: 'Whole wheat (8″ and 10″), multigrain (8″ and 11.5″), spinach (10.5″ and 11.5″) and beetroot (10.5″).' },
      { q: 'What grains are in the multigrain tortilla?', a: 'The multigrain flour includes ragi among other grains. The full ingredient list is on each product page and on the pack.' },
      { q: 'Do the speciality tortillas need different handling?', a: 'No. Keep them frozen at −18 °C, thaw, then heat on a griddle or in a microwave exactly as you would a plain tortilla.' },
      { q: 'What dishes work best with coloured tortillas?', a: 'Healthy wraps, burrito bowls and catering pinwheels, where the colour of the cut edge shows on the plate.' },
    ],
  },
  {
    slug: 'indian-flatbreads',
    name: 'Indian flatbreads',
    short: 'Naan, Malabar and laccha paratha, thepla and chapati.',
    h1: 'Frozen naan, paratha, thepla and chapati for professional kitchens',
    answer:
      'Fresh2go Indian flatbreads give a kitchen restaurant-style breads without a dough station: three naans, Malabar and laccha parathas, thepla and a 35 g chapati. They are stored frozen and finished on a hot pan, griddle or microwave, for thalis, curries, rolls and meal boxes.',
    intro: [
      'Hand-made breads take skilled staff and space. Fresh2go flatbreads arrive ready to finish, so a curry house, a hotel buffet or a cloud kitchen can serve the same bread on every plate, from the first order to the last.',
      'Parathas are finished on a hot pan with a little oil or butter. Chapatis heat in seconds on a griddle or in a microwave.',
    ],
    photo: 'naan-curry',
    photoAlt: 'A large naan on a wooden board with bowls of curry, chutney and salad',
    faqs: [
      { q: 'Which Indian flatbreads does Fresh2go make?', a: 'Restaurant-style naan, garlic and coriander naan, plain naan, 7″ and 8″ Malabar paratha, 8″ and 9″ laccha paratha, thepla and a 35 g chapati.' },
      { q: 'How do I cook a frozen paratha?', a: 'Take it out of all packaging, place it on a hot pan, add about a spoon of oil or butter to each side and cook for 1–2 minutes a side until golden brown.' },
      { q: 'How do I heat the chapati?', a: 'Thaw, twist the pack to separate the chapatis, then heat each one on a hot pan for about 6 seconds a side, or microwave one for 8 seconds or six together for 45 seconds.' },
      { q: 'How do I store Fresh2go naan?', a: 'Keep it frozen at −18 °C or below in a dry place, and do not refreeze once thawed. Ask our team for the finishing method that suits your equipment.' },
    ],
  },
  {
    slug: 'pizza-bases-pita',
    name: 'Pizza bases and pita',
    short: '8″ pizza base, round shawarma pita, pita pockets and oval pita.',
    h1: 'Pizza bases and pita breads for QSR, cafés and shawarma counters',
    answer:
      'Fresh2go makes an 8″ frozen pizza base, an 8″ round pita for shawarma, 6″ pita pockets and an oval pita. Each comes frozen, is heated in a pan, grill, oven or microwave in minutes, and gives you the same size of bread on every order, from falafel pockets to personal pizzas.',
    intro: [
      'Pita and pizza are where a consistent base matters most: a shawarma needs a round that rolls without tearing, and a pocket needs to open cleanly for stuffing.',
      'The 8″ pizza base is baked from frozen at 180 °C in 8–12 minutes, or on a covered pan on a low flame.',
    ],
    photo: 'pita-sandwiches',
    photoAlt: 'Stuffed pita pockets with salad on a wooden board',
    faqs: [
      { q: 'What pita breads does Fresh2go make?', a: 'An 8″ round pita for shawarma and wraps, 6″ pita pockets for stuffing, and an oval pita.' },
      { q: 'How do I bake the Fresh2go pizza base?', a: 'Top it from frozen with sauce, vegetables and cheese, then bake at 180 °C on the middle rack for 8–12 minutes, or on a covered pan over a low flame for 12–15 minutes.' },
      { q: 'How do I heat pita pockets?', a: 'Sprinkle lightly with water and grill on medium for 1–2 minutes, turning once, or heat on a pan for about a minute, turning once.' },
      { q: 'How many pizza bases are in a pack?', a: 'The 8″ pizza base comes two to a 200 g pack.' },
    ],
  },
];

export const categoryBySlug = (s: string) => categories.find((c) => c.slug === s)!;
export const productsIn = (s: CategorySlug) => products.filter((p) => p.category === s);
export const productBySlug = (s: string) => products.find((p) => p.slug === s);

/* ---------- wording helpers: every sentence is built from product-master fields ---------- */

const FAMILY: Record<string, string> = {
  tortilla: 'tortilla',
  taco: 'corn taco',
  nachos: 'corn nacho chips',
  naan: 'naan',
  thepla: 'thepla',
  paratha: 'paratha',
  chapati: 'chapati',
  pizza_base: 'pizza base',
  shawarma_pita: 'round pita',
  pita: 'pita',
};

export function kind(p: Product) {
  if (p.slug.includes('grill-mark')) return p.variant === 'whole wheat' ? 'grill-marked whole wheat tortilla' : 'grill-marked wheat tortilla';
  if (p.family === 'tortilla') {
    if (p.format === 'ambient') return 'room-temperature wheat tortilla';
    if (p.variant === 'plain') return 'plain wheat tortilla';
    return `${p.variant} tortilla`;
  }
  if (p.family === 'naan') return p.variant === 'restaurant style' ? 'restaurant-style naan' : `${p.variant} naan`;
  if (p.family === 'paratha') return `${p.variant[0].toUpperCase()}${p.variant.slice(1)} paratha`;
  return FAMILY[p.family] ?? p.family;
}

export const fmtList = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`);

export function packText(p: Product) {
  if (p.pieces_per_pack && p.net_weight_g) return `${p.pieces_per_pack} pieces, ${fmtWeight(p.net_weight_g)} net`;
  if (p.net_weight_g) return `${fmtWeight(p.net_weight_g)} net`;
  if (p.pieces_per_pack) return `${p.pieces_per_pack} pieces`;
  return null;
}
const fmtWeight = (g: number) => (g >= 1000 ? `${(g / 1000).toLocaleString('en-IN')} kg` : `${g} g`);

export const storageShort = (p: Product) => (p.format === 'ambient' ? 'Ambient: store cool and dry' : 'Frozen: keep at −18 °C or below');

/** 40-60 word answer block, assembled only from product-master fields. */
export function productAnswer(p: Product) {
  const pack = packText(p);
  const uses = fmtList(p.use_cases.slice(0, 4));
  const store = p.format === 'ambient' ? 'is stored cool and dry at room temperature' : 'is stored frozen at −18 °C and finished in the kitchen';
  return `The ${BRAND} ${p.name} is a ${kind(p)} for professional kitchens. ${pack ? `It comes ${pack}, ` : 'It '}${pack ? store.replace(/^is/, 'and is') : store}. Chefs use it for ${uses}. Request a sample to test it on your menu, or ask for the spec sheet.`;
}

const TYPOS: [RegExp, string][] = [
  [/Preaheat|Preahet/g, 'Preheat'], [/packging/g, 'packaging'], [/chpatti|chapatti(?!es)/gi, 'chapati'], [/chapatties/gi, 'chapatis'],
  [/secods/g, 'seconds'], [/pitta/g, 'pita'], [/ \./g, '.'], [/\s+,/g, ','], [/applies oil/g, 'apply oil'], [/to gether/g, 'together'],
  [/For\.$/m, ''], [/serve hot/gi, 'serve hot.'], [/\.\.+/g, '.'], [/Do not reheat\.For/g, 'Do not reheat. For'], [/Once thawed, Do/g, 'Once thawed, do'],
  [/After Thawing/g, 'After thawing'], [/ @ /g, ' at '], [/180° C/g, '180 °C'], [/200° C/g, '200 °C'], [/ +/g, ' '],
];
export const clean = (s: string | null) => (s ? TYPOS.reduce((t, [a, b]) => t.replace(a, b), s).trim() : null);

export type SpecRow = { label: string; value: string };
export function specRows(p: Product): SpecRow[] {
  const ask = 'On request';
  const rows: SpecRow[] = [
    { label: 'Product', value: p.name },
    { label: 'Category', value: categoryBySlug(p.category).name },
    { label: 'Size', value: p.size_in ? `${p.size_in}″ diameter` : ask },
    { label: 'Pack', value: packText(p) ?? ask },
    { label: 'Format', value: p.format === 'ambient' ? 'Ambient (room temperature)' : 'Frozen' },
    { label: 'Storage', value: clean(p.storage)! },
    { label: 'Shelf life', value: fact(facts.shelfLifePublished) && p.shelf_life ? p.shelf_life : 'See spec sheet (on request)' },
  ];
  if (fact(facts.nutritionPublished)) {
    if (p.protein_g_100g) rows.push({ label: 'Protein', value: `${p.protein_g_100g} g per 100 g` });
    if (p.trans_fat_free) rows.push({ label: 'Trans fat', value: 'Trans-fat free' });
  }
  rows.push({ label: 'Milk in ingredients', value: p.contains_milk ? 'Yes' : 'No' });
  const uses = fmtList(p.use_cases);
  rows.push({ label: 'Typical uses', value: uses[0].toUpperCase() + uses.slice(1) });
  return rows;
}

export function productFaqs(p: Product) {
  const faqs = [
    { q: `How should I store the ${p.name}?`, a: clean(p.storage)! },
    { q: `What can I make with the ${p.name}?`, a: `Kitchens use it for ${fmtList(p.use_cases)}. Tell us your menu and we will suggest how it fits.` },
    { q: `What is in the ${p.name}?`, a: `Ingredients as declared on the pack: ${clean(p.ingredients)}` },
  ];
  const heat = clean(p.heating);
  if (heat) faqs.splice(1, 0, { q: `How do I heat the ${p.name}?`, a: `From the pack: ${heat.replace(/\n+/g, ' ')}` });
  faqs.push({ q: `Can I get a sample of the ${p.name}?`, a: `Yes. Use the sample request form, tick the ${p.name} and tell us about your kitchen. Our team will confirm the sample and the spec sheet with you.` });
  return faqs.slice(0, 5);
}

export const productPath = (p: Product) => `/products/${p.slug}/`;
export const categoryPath = (c: { slug: string }) => `/products/${c.slug}/`;

export function productSchema(p: Product, image: string | null) {
  const add = specRows(p)
    .filter((r) => !['Product', 'Category'].includes(r.label) && r.value !== 'On request' && !r.value.startsWith('See spec'))
    .map((r) => ({ '@type': 'PropertyValue', name: r.label, value: r.value }));
  return {
    '@type': 'Product',
    '@id': abs(productPath(p)) + '#product',
    name: `${BRAND} ${p.name}`,
    sku: p.slug,
    url: abs(productPath(p)),
    description: productAnswer(p),
    category: categoryBySlug(p.category).name,
    brand: { '@id': BRAND_ID },
    manufacturer: { '@id': ORG_ID },
    ...(image && { image: abs(image) }),
    additionalProperty: add,
  };
}

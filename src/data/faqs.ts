/** FAQ groups. The /faq/ page shows all of them; other pages reuse a group. Answers use approved facts only. */
import { facts, fact, BRAND, PARENT } from './facts';
import { categories, products } from './products';

const certs = fact(facts.certifications);
const certText = certs ? certs.join(', ').replace(/, ([^,]*)$/, ' and $1') : null;

export type FaqGroup = { id: string; title: string; faqs: { q: string; a: string }[] };

export const foodServiceFaqs = [
  { q: 'Do you supply restaurant chains and QSR brands?', a: `Yes. ${BRAND} supplies breads to restaurant and QSR chains, cloud kitchens, hotels, cafés and caterers. Tell us your menu and volumes and we will recommend the sizes and formats to trial.` },
  { q: 'Can you match a bread to my existing recipe?', a: 'Yes. Send us the bread you use today, or describe the size, thickness, texture and shelf life you need. We develop to a client’s specification and test it with your team before you switch.' },
  { q: 'Should my kitchen use ambient or frozen breads?', a: 'Ambient tortillas suit outlets with little freezer space or long delivery routes. Frozen breads give the widest range and let you thaw only what each shift needs. Many chains use both.' },
  { q: 'How quickly can my team serve a Fresh2go bread?', a: 'Frozen tortillas heat on a griddle in 6–8 seconds a side, chapatis in about 6 seconds a side and parathas in 1–2 minutes a side, following the pack instructions.' },
  { q: 'How do I start a trial?', a: 'Request a sample. Tell us your business type, the breads you are interested in and your monthly volume, and our team will contact you to arrange samples and spec sheets.' },
];

export const exportFaqs = [
  { q: 'Do you export Fresh2go breads?', a: `Yes. ${PARENT} supplies importers, distributors and food-service operators outside India with ambient and frozen breads. Tell us your market and channel and we will share the right spec sheets.` },
  { q: 'Which products are best for export?', a: 'Ambient tortillas travel without a freezer chain. The frozen range, including Indian flatbreads, pita and speciality tortillas, ships frozen and is stored at −18 °C.' },
  { q: 'Can you pack under my brand or label for my market?', a: 'Yes. We can pack breads under your own brand. Labelling, language and pack format are agreed per market during development.' },
  { q: 'Which certifications cover your production?', a: certText ? `Our production site is certified to ${certText}. Ask our team for current certificates for your import file.` : 'Ask our team for the current certificates for your import file.' },
  { q: 'How do I get export pricing and samples?', a: 'Use the sample request form, choose your country and business type, and give an estimate of monthly volume. Our export team will reply with samples and a quotation.' },
];

export const groups: FaqGroup[] = [
  {
    id: 'about-fresh2go',
    title: 'About Fresh2go',
    faqs: [
      { q: 'What is Fresh2go?', a: `${BRAND} is a range of tortillas, Indian flatbreads, pita and pizza bases for professional kitchens and home cooks. It is made by ${PARENT}.` },
      { q: 'What does “Always on the Menu” mean?', a: 'It is our promise to food businesses: breads that are there every shift, behave the same way every time and make your menu easier to run.' },
      { q: 'How many products are in the Fresh2go range?', a: `${products.length} products in five families: ${categories.map((c) => c.name.toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' and $1')}.` },
      { q: 'Where are Fresh2go breads made?', a: `They are made in India by ${PARENT}, at our own production site.` },
    ],
  },
  {
    id: 'products',
    title: 'Products and storage',
    faqs: [
      { q: 'What is the difference between ambient and frozen tortillas?', a: 'Ambient tortillas are stored cool and dry at room temperature. Frozen tortillas are stored at −18 °C and thawed before use. The frozen range includes more sizes and flavours.' },
      { q: 'What is the shelf life of Fresh2go products?', a: 'Shelf life depends on the product and how it is stored, so we give it per product on the spec sheet rather than as one number. Ask our team for the spec sheet for the products you need.' },
      { q: 'Can I refreeze a thawed bread?', a: 'No. The pack instructions for the frozen range say not to refreeze once thawed. Thaw only what you need for the shift.' },
      { q: 'Do any products contain milk?', a: 'The 8″ Malabar paratha lists milk in its ingredients. Check each product page or pack for the full ingredient declaration.' },
      { q: 'Where can I see ingredients?', a: 'Every product page lists the ingredients as declared on the pack, with storage and heating instructions.' },
      { q: 'Do you make whole wheat or multigrain options?', a: 'Yes: whole wheat and multigrain tortillas, a grill-marked whole wheat tortilla, and whole wheat flour in the laccha paratha, thepla and chapati.' },
    ],
  },
  { id: 'food-service', title: 'Food service and ordering', faqs: foodServiceFaqs },
  {
    id: 'private-label',
    title: 'Private label and custom development',
    faqs: [
      { q: 'Do you make private-label breads?', a: 'Yes. We make breads to a client’s specification and pack them under the client’s brand, for retail, food service and export.' },
      { q: 'What can be customised?', a: 'Size, thickness, recipe, flavour, pack count, pack format and labelling. Shelf-life targets are agreed during development and confirmed by testing.' },
      { q: 'How does development start?', a: 'Send us a brief through the sample request form: the product, the channel, the volume and any reference product. Our team will arrange a call and samples.' },
    ],
  },
  { id: 'export', title: 'Export', faqs: exportFaqs },
  {
    id: 'quality',
    title: 'Quality and food safety',
    faqs: [
      { q: 'Which food-safety certifications do you hold?', a: certText ? `Our production site is certified to ${certText}. Certificates are available on request.` : 'Certificates are available on request.' },
      { q: 'Is Fresh2go Halal certified?', a: certs?.includes('Halal') ? 'Yes, our production is Halal certified. Ask our team for the current certificate.' : 'Ask our team for current certificates.' },
      { q: 'Can I visit or audit the factory?', a: 'Contact our team with your audit or supplier-approval requirements and we will tell you what we can share and arrange.' },
    ],
  },
  {
    id: 'buying',
    title: 'Buying Fresh2go at home',
    faqs: [
      { q: 'Where can I buy Fresh2go?', a: 'Selected Fresh2go products are sold on BigBasket and JioMart. Restaurants can also buy through Hyperpure.' },
      { q: 'Can I buy directly from your website?', a: 'No. This site is for business enquiries and samples. Home cooks can buy through our marketplace partners.' },
    ],
  },
];

export const allFaqs = groups.flatMap((g) => g.faqs);

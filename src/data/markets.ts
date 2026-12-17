/** Export market pages. Each market has its own content: no city or country swaps. Regulatory notes are general guidance for importers, not claims about Fresh2go registrations. */
export type Market = {
  slug: string; name: string; country: string; h1: string; answer: string;
  buyers: string; picks: { slug: string; why: string }[]; needs: string[]; faqs: { q: string; a: string }[];
};

export const markets: Market[] = [
  {
    slug: 'uae', name: 'UAE', country: 'United Arab Emirates',
    h1: 'Tortillas, parathas and pita for UAE importers and food service',
    answer: 'Fresh2go supplies UAE importers, distributors and food-service groups with frozen Malabar paratha, chapati, naan and shawarma pita, and ambient tortillas that need no freezer. We pack to your label, share spec sheets and certificates for registration, and can develop breads to your own specification.',
    buyers: 'The UAE’s cafeterias, shawarma counters, hotel buffets and cloud kitchens serve South Asian, Arab and international menus side by side, often from the same kitchen. Distributors there tend to want a short list of breads that covers all three.',
    picks: [
      { slug: '8in-round-pita', why: 'Round pita for shawarma and wraps.' },
      { slug: '8in-malabar-paratha', why: 'Flaky paratha for cafeterias and Kerala menus.' },
      { slug: 'chapati-35g', why: 'Small chapati for meal boxes and staff catering.' },
      { slug: '10in-ambient-tortilla', why: 'Ambient tortilla for outlets with little freezer space.' },
    ],
    needs: ['Arabic and English labelling, agreed with your importer before production.', 'Halal certification for the products you list.', 'Spec sheets and ingredient declarations for product registration.', 'A mix of ambient and frozen products so you can consolidate shipments.'],
    faqs: [
      { q: 'Which Fresh2go breads sell best into UAE food service?', a: 'Round pita for shawarma, Malabar paratha and chapati for cafeterias and meal boxes, and ambient tortillas for chains with limited freezer space. We suggest a starting list once we know your channel.' },
      { q: 'Can you supply Arabic and English labels?', a: 'Yes. Label language and artwork are agreed with the importer during development, so the pack meets your registration needs.' },
      { q: 'Can I mix ambient and frozen products?', a: 'Ambient and frozen products need different storage, so they are planned as separate lines. Tell us your volumes and our export team will advise.' },
    ],
  },
  {
    slug: 'gcc', name: 'GCC', country: 'Saudi Arabia',
    h1: 'Flatbreads for distributors across Saudi Arabia, Qatar, Kuwait, Oman and Bahrain',
    answer: 'Fresh2go works with GCC distributors who supply hypermarkets, catering companies and restaurant groups across Saudi Arabia, Qatar, Kuwait, Oman and Bahrain. We offer frozen Indian flatbreads, pita and tortillas, plus ambient tortillas, packed to your label with documents for each country’s registration.',
    buyers: 'GCC distributors often serve several countries from one warehouse, and contract caterers feed large workforces every day. Both need breads that are easy to store, quick to serve and consistent from one shipment to the next.',
    picks: [
      { slug: 'chapati-35g', why: 'Portion-sized chapati for contract catering.' },
      { slug: '9in-laccha-paratha', why: 'Layered paratha for South Asian menus.' },
      { slug: '6in-pita-pockets', why: 'Pockets for falafel and sandwich counters.' },
      { slug: '12in-plain-tortilla', why: 'Large tortilla for wraps and tortilla bowls.' },
    ],
    needs: ['Arabic labelling that follows the destination country’s rules.', 'Halal certification and supporting documents.', 'Pack counts that suit catering as well as retail.', 'Spec sheets for each country’s product registration, handled with your importer.'],
    faqs: [
      { q: 'Do you supply contract caterers in the GCC?', a: 'We supply distributors who serve contract caterers. Chapati, paratha and large tortillas are the usual starting point because they are quick to serve at volume.' },
      { q: 'Can one pack design work across several GCC countries?', a: 'Often, but label rules differ between countries. We agree the label with your importer before production so it fits every market you sell into.' },
      { q: 'What documents can you provide for registration?', a: 'Spec sheets, ingredient declarations, certificates and label artwork. Tell us the destination country and our team will confirm what we can provide.' },
    ],
  },
  {
    slug: 'uk', name: 'UK', country: 'United Kingdom',
    h1: 'Naan, paratha and tortillas for UK importers, retailers and restaurants',
    answer: 'Fresh2go supplies UK importers and wholesalers serving Indian restaurants, takeaways and world-food aisles with frozen naan, paratha, thepla and chapati, and with tortillas for wraps. We can pack under your brand and provide the ingredient and allergen information UK labels need.',
    buyers: 'The UK has a long-established Indian restaurant and takeaway trade, and supermarkets carry a growing range of regional Indian breads. Wholesalers want authentic regional breads that are quick to finish and consistent in size.',
    picks: [
      { slug: 'garlic-coriander-naan', why: 'A takeaway favourite, ready to finish.' },
      { slug: '8in-malabar-paratha', why: 'Flaky Kerala-style paratha for restaurants and retail.' },
      { slug: 'thepla', why: 'Gujarati thepla for world-food aisles.' },
      { slug: '10in-whole-wheat-tortilla', why: 'Whole wheat wraps for cafés and lunch menus.' },
    ],
    needs: ['Ingredient lists with allergens emphasised, as UK labelling requires.', 'Private-label packs for retailers and wholesalers.', 'Frozen supply planned around your shipping schedule.', 'Spec sheets and certificates for supplier approval.'],
    faqs: [
      { q: 'Which Fresh2go breads suit UK Indian restaurants?', a: 'Garlic and coriander naan, plain naan, laccha and Malabar paratha, and chapati. They are frozen and finished in the kitchen.' },
      { q: 'Can you make retail packs under our own brand for the UK?', a: 'Yes. We develop private-label packs with your label and agree the format and artwork with you before production.' },
      { q: 'Do you provide allergen information?', a: 'Every product has a declared ingredient list, shown on its product page. We provide spec sheets with allergen information for supplier approval.' },
    ],
  },
  {
    slug: 'usa', name: 'USA', country: 'United States',
    h1: 'Frozen Indian flatbreads and tortillas for US importers and distributors',
    answer: 'Fresh2go supplies US importers and distributors serving Indian grocery stores, restaurants and food-service operators with frozen paratha, naan, thepla and chapati, along with speciality tortillas. We can pack under your brand and provide the spec sheets your importer needs for US labelling.',
    buyers: 'In the US, Indian grocery chains and restaurant suppliers want regional breads that are hard to make at scale locally, such as Malabar paratha, laccha paratha and thepla, in packs that work in a home freezer and a restaurant walk-in.',
    picks: [
      { slug: '9in-laccha-paratha', why: 'Layered whole wheat paratha for grocery and restaurants.' },
      { slug: '8in-malabar-paratha', why: 'Flaky Kerala-style paratha.' },
      { slug: 'thepla', why: 'Gujarati thepla for Indian grocery.' },
      { slug: '10-5in-spinach-tortilla', why: 'Spinach wraps for cafés and lunch menus.' },
    ],
    needs: ['Labels in the US format, including a Nutrition Facts panel, agreed with your importer.', 'Spec sheets and documents for your importer’s food-safety checks.', 'Frozen supply planned around container schedules.', 'Private-label packs for grocery chains.'],
    faqs: [
      { q: 'Which Fresh2go breads suit the US market?', a: 'Regional Indian breads such as laccha and Malabar paratha, thepla, naan and chapati, plus speciality tortillas for cafés. Our export team will suggest a starting list for your channel.' },
      { q: 'Can you provide US-format labels?', a: 'Label format and artwork are agreed with your importer during development, including the nutrition panel US rules require.' },
      { q: 'Do you make private label for US grocery chains?', a: 'Yes. We can pack under your brand, with label artwork agreed before production.' },
    ],
  },
];
export const marketBySlug = (s: string) => markets.find((m) => m.slug === s)!;

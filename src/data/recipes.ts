/**
 * Menu ideas. Dish list approved by Signature for Menu to Pitch (8 Dec 2026).
 * Method and quantities are kitchen guidance written for the site [chef review TO CONFIRM before launch].
 * Bread heating steps follow each product's pack instructions.
 */
export type Recipe = {
  slug: string;
  name: string;
  summary: string;
  products: string[];
  image: { kind: 'photo' | 'pack'; name: string; alt: string };
  cuisine: string;
  course: string;
  yield: string;
  prep: number; // minutes
  cook: number; // minutes
  ingredients: string[];
  steps: string[];
  tip?: string;
};

export const recipes: Recipe[] = [
  {
    slug: 'tikka-quesadilla',
    name: 'Tikka quesadilla',
    summary: 'Chicken or paneer tikka and cheese folded in a tortilla and toasted until crisp.',
    products: ['10in-plain-tortilla', '10-5in-grill-mark-plain', '10in-ambient-tortilla'],
    image: { kind: 'photo', name: 'ambient-tortilla-board', alt: 'Folded tortillas on a board with a vegetable filling and hummus' },
    cuisine: 'Indian fusion', course: 'Main', yield: '4 quesadillas', prep: 10, cook: 8,
    ingredients: ['4 Fresh2go 10″ tortillas', '300 g chicken tikka or paneer tikka, sliced', '160 g grated mozzarella or processed cheese', '1 onion, thinly sliced', '2 tbsp mint chutney', 'Oil or butter for the pan'],
    steps: ['Thaw frozen tortillas as the pack directs.', 'Spread a little mint chutney over half of each tortilla.', 'Layer cheese, tikka and onion on that half, then fold the tortilla over.', 'Toast on a medium-hot pan or griddle with a little oil until golden and the cheese melts, turning once.', 'Cut into wedges and serve hot with more chutney.'],
    tip: 'Grill-mark tortillas give a pressed look straight from the pan.',
  },
  {
    slug: 'pressed-panini-wrap',
    name: 'Pressed panini wrap',
    summary: 'A grill-mark tortilla filled and pressed like a panini, without a panini press.',
    products: ['10-5in-grill-mark-plain', '10-5in-grill-mark-ww'],
    image: { kind: 'photo', name: 'grill-mark-wraps', alt: 'Two grill-marked wraps filled with chicken and salad' },
    cuisine: 'Continental', course: 'Main', yield: '4 wraps', prep: 10, cook: 6,
    ingredients: ['4 Fresh2go 10.5″ grill-mark tortillas', '300 g grilled chicken or vegetables', '120 g cheese slices', '4 tbsp pesto', 'Lettuce and tomato'],
    steps: ['Thaw the tortillas as the pack directs.', 'Spread pesto down the centre of each tortilla.', 'Add cheese, the chicken or vegetables, lettuce and tomato.', 'Fold in the sides and roll tightly.', 'Warm seam-side down on a hot pan until the cheese softens, turn once, then cut in half.'],
  },
  {
    slug: 'breakfast-burrito',
    name: 'Breakfast burrito',
    summary: 'Scrambled egg, potato and beans wrapped in a large tortilla.',
    products: ['10in-plain-tortilla', '12in-plain-tortilla', '10in-ambient-tortilla'],
    image: { kind: 'photo', name: 'tortilla-wrap-salad', alt: 'A filled tortilla wrap with salad and a stack of tortillas' },
    cuisine: 'Mexican', course: 'Breakfast', yield: '4 burritos', prep: 10, cook: 12,
    ingredients: ['4 Fresh2go 10″ or 12″ tortillas', '6 eggs, beaten', '2 boiled potatoes, diced and pan-fried', '200 g cooked beans', '80 g grated cheese', 'Salsa to serve'],
    steps: ['Scramble the eggs softly and season.', 'Warm each tortilla on a hot griddle for a few seconds a side.', 'Fill with egg, potato, beans and cheese.', 'Fold in the ends and roll up tightly.', 'Toast seam-side down for a minute to seal, and serve with salsa.'],
  },
  {
    slug: 'tortilla-sushi',
    name: 'Tortilla sushi',
    summary: 'A filling rolled tight in a tortilla and sliced into rounds for platters.',
    products: ['10-5in-spinach-tortilla', '10-5in-beetroot-tortilla', '10in-plain-tortilla'],
    image: { kind: 'photo', name: 'wrap-platter', alt: 'A platter of wrap rounds with colourful fillings' },
    cuisine: 'Fusion', course: 'Starter', yield: '32 pieces', prep: 20, cook: 0,
    ingredients: ['4 Fresh2go spinach or beetroot tortillas', '2 cups cooked sticky rice, seasoned', '1 cucumber, cut into strips', '1 carrot, cut into strips', '4 tbsp spicy mayonnaise'],
    steps: ['Thaw and lightly warm the tortillas so they roll without cracking.', 'Spread a thin layer of rice over each tortilla, leaving a border at the top.', 'Lay cucumber, carrot and a line of mayonnaise along the bottom edge.', 'Roll up tightly and rest seam-side down for five minutes.', 'Trim the ends and cut each roll into eight rounds.'],
    tip: 'Coloured tortillas show at the cut edge, which is what makes the platter.',
  },
  {
    slug: 'loaded-shawarma-roll',
    name: 'Loaded shawarma roll',
    summary: 'Shawarma with fries, pickles and garlic sauce rolled in a round pita.',
    products: ['8in-round-pita'],
    image: { kind: 'photo', name: 'pita-sandwiches', alt: 'Pita breads filled with salad and meat on a board' },
    cuisine: 'Middle Eastern', course: 'Main', yield: '4 rolls', prep: 10, cook: 5,
    ingredients: ['4 Fresh2go 8″ round pitas', '400 g chicken shawarma, sliced', '4 tbsp garlic sauce', 'A handful of fries', 'Pickled cucumber and turnip'],
    steps: ['Thaw the pitas, then heat each side for 10–20 seconds on a hot pan, as the pack directs.', 'Spread garlic sauce over each pita.', 'Add shawarma, fries and pickles in a line down the middle.', 'Roll tightly and wrap the base in paper.', 'Toast the roll on the pan for a few seconds to seal and serve.'],
  },
  {
    slug: 'pita-crisps',
    name: 'Pita crisps with dips',
    summary: 'Pita cut into wedges, baked crisp and served with hummus.',
    products: ['6in-pita-pockets', 'oval-pita'],
    image: { kind: 'pack', name: '6in-pita-pockets', alt: 'Fresh2go 6″ pita pockets pack' },
    cuisine: 'Middle Eastern', course: 'Snack', yield: '48 crisps', prep: 5, cook: 10,
    ingredients: ['6 Fresh2go pita pockets or oval pitas', '3 tbsp olive oil', 'Salt and za’atar or chaat masala', 'Hummus to serve'],
    steps: ['Thaw the pitas and cut each into eight wedges.', 'Toss with olive oil and seasoning.', 'Spread on a tray and bake in a hot oven until crisp and golden, turning once.', 'Cool for a few minutes and serve with hummus.'],
  },
  {
    slug: 'naaniza',
    name: 'Naaniza (naan pizza)',
    summary: 'Naan topped like a pizza and finished in the oven.',
    products: ['plain-naan', 'garlic-coriander-naan', 'restaurant-style-naan'],
    image: { kind: 'photo', name: 'flatbread-pizzas', alt: 'Flatbreads topped like pizzas with cheese, tomato and vegetables' },
    cuisine: 'Indian fusion', course: 'Main', yield: '4 naanizas', prep: 10, cook: 10,
    ingredients: ['4 Fresh2go naans', '6 tbsp pizza or makhani sauce', '160 g grated mozzarella', '100 g paneer, cubed', '1 onion and 1 capsicum, sliced'],
    steps: ['Thaw the naans.', 'Spread sauce over each naan.', 'Top with cheese, paneer, onion and capsicum.', 'Bake in a hot oven until the cheese bubbles and the edges colour.', 'Cut into slices and serve.'],
  },
  {
    slug: 'malabar-paratha-roll',
    name: 'Malabar paratha roll',
    summary: 'Kerala-style fry and onions rolled in a flaky Malabar paratha.',
    products: ['8in-malabar-paratha', '7in-malabar-paratha'],
    image: { kind: 'pack', name: '8in-malabar-paratha', alt: 'Fresh2go 8″ Malabar paratha pack' },
    cuisine: 'South Indian', course: 'Main', yield: '4 rolls', prep: 10, cook: 10,
    ingredients: ['4 Fresh2go Malabar parathas', '400 g chicken fry or vegetable fry', '1 onion, sliced', '2 eggs (optional)', 'Oil or butter'],
    steps: ['Cook each paratha on a hot pan with a spoon of oil or butter, 1–2 minutes a side until golden, as the pack directs.', 'If using egg, pour a little beaten egg on the pan and press the paratha onto it to cook together.', 'Fill with the fry and onions.', 'Roll up and wrap the base in paper to serve.'],
  },
  {
    slug: 'chapati-nachos',
    name: 'Chapati nachos',
    summary: 'Chapati cut into triangles, fried crisp and loaded like nachos.',
    products: ['chapati-35g'],
    image: { kind: 'pack', name: 'chapati-35g', alt: 'Fresh2go chapati 35 g pack' },
    cuisine: 'Indian fusion', course: 'Snack', yield: '2 platters', prep: 10, cook: 10,
    ingredients: ['10 Fresh2go chapatis', 'Oil for frying', '200 g cooked beans or chana', '150 g grated cheese', 'Salsa, onion and coriander'],
    steps: ['Thaw the chapatis and cut each into six triangles.', 'Deep-fry in batches until crisp, then drain.', 'Spread on a platter and top with beans and cheese.', 'Warm under a grill until the cheese melts.', 'Finish with salsa, onion and coriander.'],
  },
  {
    slug: 'chapati-samosa',
    name: 'Chapati samosa',
    summary: 'Spiced potato and peas folded into chapati cones and fried.',
    products: ['chapati-35g'],
    image: { kind: 'pack', name: 'chapati-35g', alt: 'Fresh2go chapati 35 g pack' },
    cuisine: 'North Indian', course: 'Snack', yield: '16 samosas', prep: 20, cook: 10,
    ingredients: ['8 Fresh2go chapatis', '3 boiled potatoes, mashed', '1/2 cup peas', '1 onion, chopped', 'Spices: cumin, chilli, garam masala', 'Flour paste to seal', 'Oil for frying'],
    steps: ['Cook the onion, peas and spices, then mix with the potato and cool.', 'Thaw the chapatis and cut each in half.', 'Fold each half into a cone and seal the edge with flour paste.', 'Fill with the potato mix and seal the top.', 'Fry until golden and serve with chutney.'],
  },
  {
    slug: 'chapati-maggi-roll',
    name: 'Chapati Maggi roll',
    summary: 'Masala noodles rolled in a warm chapati for a quick snack.',
    products: ['chapati-35g'],
    image: { kind: 'pack', name: 'chapati-35g', alt: 'Fresh2go chapati 35 g pack' },
    cuisine: 'Indian street food', course: 'Snack', yield: '4 rolls', prep: 5, cook: 8,
    ingredients: ['4 Fresh2go chapatis', '2 packs instant masala noodles', '1 onion and 1 capsicum, chopped', 'Ketchup or chutney'],
    steps: ['Cook the noodles with the onion and capsicum until just dry.', 'Heat each chapati on a hot pan for about 6 seconds a side, as the pack directs.', 'Spread ketchup or chutney, add the noodles and roll up.', 'Serve straight away.'],
  },
  {
    slug: 'chapati-lasagna',
    name: 'Chapati lasagna',
    summary: 'Chapati used as pasta sheets, layered with sauce and cheese and baked.',
    products: ['chapati-35g'],
    image: { kind: 'pack', name: 'chapati-35g', alt: 'Fresh2go chapati 35 g pack' },
    cuisine: 'Italian fusion', course: 'Main', yield: '1 tray (6 portions)', prep: 20, cook: 25,
    ingredients: ['10 Fresh2go chapatis', '500 ml tomato and vegetable sauce', '300 ml white sauce', '200 g grated cheese'],
    steps: ['Thaw the chapatis.', 'Spread a little tomato sauce in a baking tray and cover with a layer of chapatis.', 'Add tomato sauce, white sauce and cheese, then repeat the layers.', 'Finish with white sauce and cheese.', 'Bake in a hot oven until bubbling and golden, then rest before cutting.'],
  },
];

export const recipeBySlug = (s: string) => recipes.find((r) => r.slug === s);
export const iso = (m: number) => `PT${m}M`;

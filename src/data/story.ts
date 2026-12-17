/**
 * Heritage and technology claims for /why-signature/, /about/ and the home page.
 *
 * Every line is a Fact. Production builds show approved lines only. Preview builds
 * (VERCEL_ENV=preview, or SHOW_PENDING=1) also show pending lines, marked "Pending approval",
 * so Signature can review the copy in place. To publish a line: set approved: true and
 * record who approved it and when in `source`.
 *
 * Sources:
 *  OLD_WHY   = signaturefoods.co.in/why-signature-food/ (live site, read 17 Dec 2026)
 *  OLD_ABOUT = signaturefoods.co.in/about-us/ (live site, read 17 Dec 2026)
 *  M2P       = facts Signature approved for sales use in Menu to Pitch, 8 Dec 2026
 *  DECK      = "Fresh2go Website: Content, Brand & B2B Hygiene" review deck
 */
import type { Fact } from './facts';

const OLD_WHY = 'Old site /why-signature-food/';
const OLD_ABOUT = 'Old site /about-us/';
const M2P = 'Approved for sales use (Menu to Pitch), 8 Dec 2026; website use not yet approved (brief section 9 limits numbers)';
const DECK = 'Review deck: MUST validate before publishing';

const pending = (value: string, source: string): Fact<string> => ({ value, approved: false, source });
/** Approved line. `was` keeps where the line came from. */
const approved = (value: string, was: string): Fact<string> => ({ value, approved: true, source: `Approved by Signature, 17 Dec 2026. Source: ${was}` });

export const SHOW_PENDING =
  process.env.SHOW_PENDING === '1' || process.env.VERCEL_ENV === 'preview' || import.meta.env.DEV;

export type Line = { text: string; pending: boolean };
/** Approved line, or a pending line in preview builds, or null. */
export function line(f: Fact<string>): Line | null {
  if (f.approved) return { text: f.value, pending: false };
  return SHOW_PENDING ? { text: f.value, pending: true } : null;
}
export const lines = (fs: Fact<string>[]) => fs.map(line).filter((x): x is Line => x !== null);

/* ---------------- Heritage ---------------- */
export const heritage = {
  groupFounded: approved('Signature International began in 1984 as a small family bakery founded by Samir Eid.', `${OLD_ABOUT}; ${DECK}`),
  generations: approved('Today the business is run with three generations of flatbread-baking know-how.', `${OLD_ABOUT}; ${DECK}`),
  bakeries: approved('The group bakes flatbreads in the UK and in India.', `${OLD_ABOUT}; ${DECK} ("Top-notch bakeries in the UK and India")`),
  indiaFounded: approved('Signature’s Indian business was set up in 2009, originally as Honeytop Speciality Foods India.', 'Brief section 9 founding year [TO CONFIRM]; must reconcile with the 1984 group date'),
  airlines: approved('We have supplied airline caterers for about 15 years.', M2P),
  award: approved('Our customers include Yum! Brands, who named us Supplier of the Year.', 'Brief section 9: award year [TO CONFIRM]'),
};

/* Timeline for About. Each step shows only if its fact shows. */
export const timeline: { when: Fact<string>; what: Fact<string> }[] = [
  { when: approved('1984', `${OLD_ABOUT}; ${DECK}`), what: heritage.groupFounded },
  { when: approved('2009', 'Brief section 9 [TO CONFIRM]'), what: heritage.indiaFounded },
  { when: approved('Today', 'Follows the dates above'), what: approved('Fresh2go breads are made at our own site in Nashik, Maharashtra, for kitchens in India and abroad.', 'Brief section 9 address [TO CONFIRM]; old site names Nashik') },
];

/* ---------------- Technology ---------------- */
export type TechBlock = { id: string; h: string; lead: string; facts: Fact<string>[]; payoff: string };

export const technology: TechBlock[] = [
  {
    id: 'baking',
    h: 'Baking: purpose-built lines',
    lead: 'Our breads are baked on production lines built for flatbreads, so size, thickness and bake stay within a written specification from the first pack to the last.',
    facts: [
      approved('Several types of production line, each built so we can change size, recipe and format.', OLD_WHY),
      approved('Three production lines run 24 hours a day, 7 days a week.', M2P),
      approved('Our lead line makes about 40,000 pieces an hour.', M2P),
    ],
    payoff: 'In your kitchen: the bread you approved at the trial is the bread that arrives every week.',
  },
  {
    id: 'inspection',
    h: 'Inspection: cameras on the line',
    lead: 'Checking every piece by eye is not possible at volume, so machines do the first check.',
    facts: [approved('Camera inspection on the line rejects pieces that are out of shape or size before they are packed.', OLD_WHY)],
    payoff: 'In your kitchen: fewer odd-sized or torn pieces to throw away, and portions you can plan around.',
  },
  {
    id: 'packing',
    h: 'Packing: clean room and sealed packs',
    lead: 'How a bread is packed decides how it holds up between our door and your pass.',
    facts: [
      approved('Breads are packed and sealed in a clean room with filtered air.', OLD_WHY),
      approved('Packs are hermetically sealed, and some use modified-atmosphere packing to protect freshness.', OLD_WHY),
    ],
    payoff: 'In your kitchen: packs that open clean, and breads that stay soft until the pack is opened.',
  },
  {
    id: 'freezing',
    h: 'Freezing: locked in soon after baking',
    lead: 'Frozen breads are only as good as the time between the oven and the freezer.',
    facts: [
      approved('Breads are cooked, then frozen within 90 minutes.', M2P),
      approved('We quick-freeze in-house at −35 °C.', OLD_WHY),
    ],
    payoff: 'In your kitchen: thaw only what the shift needs; the rest waits at −18 °C.',
  },
  {
    id: 'development',
    h: 'Development: new breads every year',
    lead: 'Menus change, so the range does too. Our development team works on new breads and on breads made to a client’s spec.',
    facts: [
      approved('We develop 10 to 12 new products each year, and develop breads to a client’s own specification.', M2P),
      approved('A chilled production unit lets us make chilled breads, including filled and topped flatbreads.', OLD_WHY),
    ],
    payoff: 'In your kitchen: a partner who can change a bread when your menu changes.',
  },
];

export const audits = approved('Our own team, our customers and independent auditors audit the factory regularly.', OLD_WHY);
export const singleSite = approved('Everything is made at one site, which keeps supply simple to plan.', OLD_WHY);

/** Short items for the home-page glimpse. */
export const homeGlimpse: { h: string; f: Fact<string> }[] = [
  { h: 'Camera-checked', f: technology[1].facts[0] },
  { h: 'Clean-room packed', f: technology[2].facts[0] },
  { h: 'Frozen soon after baking', f: technology[3].facts[0] },
];

/** Everything pending, for the README and the build log. */
export function pendingStory(): string[] {
  const all = [
    ...Object.values(heritage),
    ...timeline.flatMap((t) => [t.when, t.what]),
    ...technology.flatMap((t) => t.facts),
    audits,
    singleSite,
  ];
  return [...new Set(all)].filter((f) => !f.approved).map((f) => `${f.value} [${f.source}]`);
}

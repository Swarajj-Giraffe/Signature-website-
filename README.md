# Fresh2go by Signature Foods: website

Marketing site for **signaturefoods.co.in**. Its jobs, in order: win B2B enquiries and sample requests, be the source AI tools quote, and send consumers to BigBasket, JioMart and Hyperpure.

Astro 5 (static HTML) + one Vercel function for the sample form. GSAP + ScrollTrigger for motion. All content is in the HTML; JavaScript only adds motion, form validation and tracking.

## Run it

```bash
npm install
```

```bash
npm run dev
```

```bash
npm run build && npm run check
```

`npm run check` runs the acceptance checks on the built site: one H1 and a 40–60 word answer block per page, alt text and dimensions on every image, Organization/WebSite/BreadcrumbList JSON-LD on every page, canonical and description, `lang="en-IN"`, and no banned wording (`TO CONFIRM`, "largest", "identical", "zero waste", "flawless", "no palm oil", "What's Your Vibe", "Cheat Code", "Surprise Me", the old footer).

## Deploy (Vercel)

1. Import this repo in Vercel (framework: Astro). Region: `bom1` is set in `vercel.json`.
2. Set `LEAD_WEBHOOK_URL`: where sample requests are POSTed as JSON. A free option is a Google Apps Script web app that appends a row to a Sheet and emails sales. Until it is set, the form returns an error in production rather than losing leads silently.
3. Point the domain at Vercel. The 301s in `src/data/redirects.ts` go live with the deploy.

## Where things live

| What | File |
|---|---|
| Approved company facts (the only source) | `src/data/facts.ts` |
| Product master (31 products) | `src/data/products.json`, wording helpers in `src/data/products.ts` |
| JSON-LD templates | `src/data/schema.ts` (+ Product in `products.ts`, Recipe in `src/pages/recipes/[slug].astro`) |
| FAQ groups (28 answers) | `src/data/faqs.ts` |
| Export markets | `src/data/markets.ts` |
| Recipes | `src/data/recipes.ts` |
| Redirect map | `src/data/redirects.ts` |
| llms.txt, robots.txt, sitemaps | `src/pages/llms.txt.ts`, `robots.txt.ts`, `sitemap.xml.ts`, `sitemap-[type].xml.ts` |
| Design tokens | `src/styles/global.css` |
| dataLayer events | `src/scripts/track.ts` |
| Motion | `src/scripts/motion.ts` |
| Form API | `src/pages/api/sample.ts`, rules in `src/data/form.ts` |

## How facts are gated

Every fact in `facts.ts` has `approved: true|false` and a `source`. Pages, JSON-LD and llms.txt read facts only through `fact()`, which returns nothing for unapproved facts. **An unconfirmed value cannot reach a public page.** To publish one: check it, set `approved: true`, write who approved it and when in `source`, rebuild.

### Waiting for approval (hidden on the site today)

| Fact | Effect once approved |
|---|---|
| Plant address | Shown on Contact, added to Organization schema |
| Phone 02550 252 126, email info@signaturefoods.co.in | Footer, Contact, schema, llms.txt; phone gets `phone_click` |
| WhatsApp number | Click-to-chat button on every page (`whatsapp_click`) |
| BRC grade AA, 100% vegetarian site, certificate issuers and expiry | Not used yet; certification **names** (BRCGS, FSSC 22000, Halal) are published |
| Founding year 2009 / former name Honeytop | About page, `foundingDate` |
| Export country count (30 / 50+ / 70) | Not used anywhere until one number is approved |
| Yum! Supplier of the Year + year | About page |
| Shelf life per SKU (`shelfLifePublished`) | Spec tables show it instead of "See spec sheet (on request)" |
| Protein, trans fat per SKU (`nutritionPublished`) | Added to spec tables and Product schema |
| Social profile URLs | Footer and `sameAs` |
| GTM-PST4ZRS / G-9QJ9837YTQ | GTM loads with Consent Mode (default denied) and a consent bar |
| Brand hex values, display font, Fresh2go logo | Currently: green #36E77B, tomato #FF4143, cream #FFFBF4 (sampled from the mockups), Bowlby One + Karla, a text wordmark |

### Heritage and technology lines (`src/data/story.ts`)

The About, Why Signature and home pages carry heritage and technology lines taken from Signature's current website and from facts approved for Menu to Pitch sales use. Your review deck flags the heritage story as must-validate, and the brief allows no numbers outside section 9, so **every line starts as pending**:

- **Production builds** (`VERCEL_ENV=production`) show approved lines only. A block whose lines are all pending is left out.
- **Preview builds** (`VERCEL_ENV=preview`, or `SHOW_PENDING=1 npm run build`) also show pending lines, with a dashed outline and a "Pending approval" badge, so Signature can review them in context.
- `npm run check` fails if "Pending approval" appears in a production build.

Lines waiting: 1984 / Samir Eid family bakery; three generations; UK and India bakeries; India business set up in 2009 as Honeytop; Nashik site; ~15 years supplying airline caterers; Yum! Supplier of the Year; production lines built for flexibility; three lines 24/7; ~40,000 pieces an hour; camera inspection; clean-room packing; hermetic and modified-atmosphere packs; frozen within 90 minutes; quick-freezing at −35 °C; 10–12 new products a year; chilled unit; regular factory audits; single site. Left out on purpose because they can't be defended as written: "leading", "most sophisticated", "Europe and Asia's go-to", "freshness without preservatives" (several products list preservatives) and "100 miles from Mumbai".

Factory, line and team photos would make these pages much stronger. None were available, so the pages use food photography and a drawn process panel rather than stock factory images.

### Other things to confirm

- **Recipe methods and quantities** were written for the site from the dish list Signature approved for Menu to Pitch. A chef should review them.
- **Pack shots.** The three naans and both grill-mark tortillas shared one image each, and the 10″ plain and 7″ Malabar paratha have none. Those pages say "Pack shot coming soon" instead of showing a wrong pack. Ambient 6″, 8.5″ and 10″ each have their own shot.
- **Photos** are crops from the 2026 catalogue. Replace them with the original high-resolution files.
- **Marketplace links** go to each store's home page. Swap in the Fresh2go store or search URLs.
- **Privacy policy** is a draft for legal review.
- **Redirects**: `/pancake-2/` and `/folded-flatbread-2/` point to the range because those products are not in the current list. Every URL in the old Yoast sitemap (67, fetched 17 Dec 2026) now has a 301; old blog posts go to the closest recipe or to the bread they use. `/careers/` goes to Contact because there is no careers page.

## Redirect map (301)

| Old URL | New URL |
|---|---|
| `/food-services/` | `/food-service/` |
| `/fresh2go/` | `/where-to-buy/` |
| `/why-signature-food/` | `/quality/` |
| `/pizza-base/` | `/products/8in-pizza-base/` |
| `/fresh-paratha/` | `/products/indian-flatbreads/` |
| `/tortilla/` | `/products/frozen-tortillas/` |
| `/fresh-tortilla/` | `/products/frozen-tortillas/` |
| `/fresh-tortilla1/` | `/products/ambient-tortillas/` |
| `/naan/` | `/products/restaurant-style-naan/` |
| `/tepla/` | `/products/thepla/` |
| `/pancake-2/` | `/products/` |
| `/folded-flatbread-2/` | `/products/pizza-bases-pita/` |
| `/contact-us/` | `/contact/` |
| `/privacy-policy-2/` | `/privacy-policy/` |
| `/vertical-home/` | `/` |
| `/portfolio/` | `/` |
| `/portfolio/ytvhbh/` | `/` |
| `/brouchure/` | `/products/` |
| `/blogs/` | `/recipes/` |
| `/blog-category/` | `/recipes/` |
| `/nachos-tacos/` | `/products/frozen-tortillas/` |
| `/about-us/` | `/about/` |
| `/careers/` | `/contact/` |
| `/pita/` | `/products/pizza-bases-pita/` |
| `/lacha-malbar-paratha/` | `/products/indian-flatbreads/` |
| `/chapati/` | `/products/chapati-35g/` |
| `/fresh-naan/` | `/products/restaurant-style-naan/` |
| `/fresh-chapati/` | `/products/chapati-35g/` |
| `/fresh-pizza/` | `/products/8in-pizza-base/` |
| `/fresh-pita/` | `/products/pizza-bases-pita/` |
| `/disclosure/` | `/privacy-policy/` |
| `/portfolio_page/` | `/` |
| `/portfolio_page/tortilla-wrap/` | `/products/` |
| `/elementor-hf/footer/` | `/` |
| `/masonry-gallery-category/main/` | `/` |
| `/author/cyrus/` | `/recipes/` |
| `/5-delicious-ramzan-inspired-tortilla-recipes/` | `/recipes/` |
| `/pizza-base-panini/` | `/products/8in-pizza-base/` |
| `/garlic-bread-pizza-sticks-secondary-dish/` | `/products/8in-pizza-base/` |
| `/veggie-delight-pizza/` | `/products/8in-pizza-base/` |
| `/margherita-pizza/` | `/products/8in-pizza-base/` |
| `/mini-pizza-bites-finger-food/` | `/products/8in-pizza-base/` |
| `/pita-chips-with-yogurt-dip/` | `/recipes/pita-crisps/` |
| `/roasted-veggie-pita-wrap/` | `/products/8in-round-pita/` |
| `/falafel-stuffed-pita-secondary-dish/` | `/products/6in-pita-pockets/` |
| `/classic-veggie-pita-pocket/` | `/products/6in-pita-pockets/` |
| `/pita-pizza-with-pesto/` | `/products/pizza-bases-pita/` |
| `/tortilla-samosas-secondary-dish/` | `/recipes/` |
| `/tortilla-breakfast-roll/` | `/recipes/breakfast-burrito/` |
| `/grilled-veggie-tortilla-pizza/` | `/products/frozen-tortillas/` |
| `/tortilla-chips-with-guacamole-dip/` | `/products/corn-nachos/` |
| `/veggie-fiesta-wrap/` | `/recipes/` |
| `/gluten-free-bread/` | `/products/` |
| `/category/type-of-bread/` | `/products/` |
| `/category/type-of-bread/indian-breads/` | `/products/indian-flatbreads/` |
| `/category/type-of-bread/pita/` | `/products/pizza-bases-pita/` |
| `/category/type-of-bread/pizza-base/` | `/products/pizza-bases-pita/` |
| `/category/type-of-bread/tortilla/` | `/products/frozen-tortillas/` |
| `/category/prep-time/` | `/recipes/` |
| `/category/prep-time/30-to-60-mins/` | `/recipes/` |
| `/category/prep-time/under-30-mins/` | `/recipes/` |
| `/category/health-preference/` | `/recipes/` |
| `/category/health-preference/normal/` | `/recipes/` |
| `/category/preference/` | `/recipes/` |
| `/category/preference/vegetarian/` | `/recipes/` |

## Tracking

Events go to `window.dataLayer`. **No personal data** (name, email, phone, message) is ever pushed; `pushEvent()` also drops any value that looks like an email or phone number.

| Event | When | Parameters |
|---|---|---|
| `generate_lead` | Only after the server confirms a sample request (once per submission) | form_name, business_type, country, products |
| `sample_cta_click` | Any "Request a sample" button | cta_location, product |
| `marketplace_click` | BigBasket / JioMart / Hyperpure buttons | marketplace, product |
| `whatsapp_click` | WhatsApp button or wa.me link | cta_location |
| `phone_click` | Any `tel:` link | cta_location |
| `catalogue_download` | Any PDF link or `data-track="catalogue_download"` | file_name |

Add `?debug=events` to any URL to log every push to the console. Test log: `docs/tracking-test-log.md`.

## Motion

GSAP "Standard" tier inside `gsap.matchMedia('(prefers-reduced-motion: no-preference)')`: a 12px fade-up reveal (`power1.out`, 0.35s, `top 90%`, `play none none reverse`) and a `back.out(1.4)` grid stagger. Elements already on screen at load are never animated, and spec tables are never animated. SplitText on the hero H1 was left out on purpose: the H1 is the LCP element.

## Results at build time

- Acceptance checks: 67 pages, 0 problems.
- No horizontal scroll at 375px; screenshots checked at 375 and 1440.
- JavaScript off: every heading, paragraph, table and image visible; FAQ answers in the HTML.
- Lighthouse mobile, local server without compression: Home 87–96 performance, product page 96, form 97; Accessibility 100, SEO 100, Best practices 100 on all three. CLS 0.008 on Home.

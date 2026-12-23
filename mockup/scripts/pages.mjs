// Builds every page into dist/: the home page from page/index.html and one product page per family from
// scripts/products.json, with the shared head, header and footer from page/partials.
import {readFile, writeFile, mkdir} from 'node:fs/promises';
import {aboutPage, contactPage, notFoundPage} from './company-pages.mjs';

const part = async (n) => readFile(`page/partials/${n}.html`, 'utf8');
const [head, header, footer] = await Promise.all(['head', 'header', 'footer'].map(part));
const products = JSON.parse(await readFile('scripts/products.json', 'utf8'));
const SITE = 'https://signaturefoods.co.in';
const A = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13m-5-5 5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const PAUSE = '<svg class="i-pause" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 1.5v11M11 1.5v11" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg><svg class="i-play" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 1.5l9 5.5-9 5.5z" fill="currentColor"/></svg>';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const img = ([f, alt], sizes, extra = '') => `<img src="/img/${f}-1170.webp" srcset="/img/${f}-640.webp 640w, /img/${f}-900.webp 900w, /img/${f}-1170.webp 1170w" sizes="${sizes}" alt="${esc(alt)}" width="1170" height="1654" ${extra}>`;
const fill = (html) => html.replace('<!--#head-->', head).replace('<!--#header-->', header).replace('<!--#footer-->', footer);
const TBC = '<span class="tbc">To confirm</span>';

const flowIcons = [
  ['One bread', '<svg viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="34" rx="24" ry="9"/><path d="M8 34v3c0 5 11 9 24 9s24-4 24-9v-3"/></svg>'],
  ['A pack', '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="12" y="16" width="40" height="34" rx="6"/><path d="M12 26h40M24 16v-4h16v4"/></svg>'],
  ['A case', '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 22l24-10 24 10v24L32 56 8 46z"/><path d="M8 22l24 10 24-10M32 32v24"/></svg>'],
  ['A pallet', '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="10" y="12" width="20" height="14"/><rect x="34" y="12" width="20" height="14"/><rect x="10" y="28" width="20" height="14"/><rect x="34" y="28" width="20" height="14"/><path d="M6 46h52M10 46v8M32 46v8M54 46v8"/></svg>'],
];

function productPage(p) {
  const url = `${SITE}/products/${p.slug}/`;
  const others = products.filter((o) => o.slug !== p.slug);
  const chips = p.chips.length ? `<div class="stage__chips" role="group" aria-label="${esc(p.chipsLabel)}">${p.chips.map((c, i) => c.pick
      ? `<button class="chip" type="button" data-pick="${c.pick}" data-label="A stack of ${esc(c.label.toLowerCase())}" aria-pressed="${i === 0 ? 'true' : 'false'}">${esc(c.label)}</button>`
      : `<button class="chip" type="button" data-size="${c.size}" aria-pressed="${i === p.chips.length - 1 ? 'true' : 'false'}">${esc(c.label)}</button>`).join('')}</div>` : '<span></span>';
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {'@type': 'Product', '@id': `${url}#product`, name: p.name, description: p.lead, url, image: `${SITE}/img/${p.photoAmbient[0]}-1170.webp`,
        brand: {'@type': 'Brand', name: 'Fresh2go'}, manufacturer: {'@id': `${SITE}/#org`}, category: 'Flatbreads'},
      {'@type': 'BreadcrumbList', itemListElement: [
        {'@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/`},
        {'@type': 'ListItem', position: 2, name: 'Products', item: `${SITE}/#range`},
        {'@type': 'ListItem', position: 3, name: p.short, item: url}]},
    ],
  };
  return fill(`<!doctype html>
<html lang="en" class="light-top">
<head>
<!--#head-->
<title>${esc(p.name)} | Fresh2go flatbreads</title>
<meta name="description" content="${esc(p.lead)}">
<meta property="og:title" content="${esc(p.name)} | Fresh2go flatbreads">
<meta property="og:description" content="${esc(p.lead)}">
<link rel="canonical" href="${url}">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
<!--#header-->
<main id="main">
  <section class="p-hero" aria-labelledby="p-h">
    <div class="wrap">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><a href="/#range">Products</a><span aria-hidden="true">/</span><span aria-current="page">${esc(p.short)}</span></nav>
      <div class="p-hero__grid">
        <div class="p-hero__copy enter">
          <p class="kick">${esc(p.count)}: ${esc(p.family)}</p>
          <h1 id="p-h">${esc(p.h1)}</h1>
          <p class="lead">${esc(p.lead)}</p>
          <div class="btns"><a class="btn btn--go" href="/#sample">Request samples and a spec sheet ${A}</a><a class="btn btn--line" href="#specs">See formats and specs</a></div>
        </div>
        <div class="stage enter-stage" data-bread="${p.kind}" data-label="A stack of ${esc(p.short.toLowerCase())}, turning slowly">
          <div class="stage__gl"></div>
          ${img(p.photoAmbient, '(min-width: 1024px) 740px, 80vw', 'class="stage__fallback"')}
          <p class="stage__hint">Drag to turn</p>
          <div class="stage__bar">${chips}<button class="icon-btn" type="button" data-pause aria-pressed="false" aria-label="Stop the bread turning">${PAUSE}</button></div>
        </div>
      </div>
    </div>
  </section>

  <section class="glance glance--spec" aria-label="Buyer's specification">
    <div class="wrap"><ul>
      <li><span>Sizes</span><b>${p.sizes === 'To confirm' ? TBC : esc(p.sizes)}</b></li>
      <li><span>Weight per bread</span><b>${TBC}</b></li>
      <li><span>Shelf life</span><b>${TBC}</b></li>
      <li><span>Pack</span><b>${TBC}</b></li>
      <li><span>Case</span><b>${TBC}</b></li>
      <li><span>Storage</span><b>Frozen or ambient</b></li>
    </ul><p class="glance__note">The full specification sheet comes with your samples. <a href="/#sample">Ask for the spec sheet</a></p></div>
  </section>

  <section class="sec" aria-labelledby="overview-h">
    <div class="wrap doc">
      <nav class="doc__nav" aria-label="On this page"><ol>${[['overview', 'Overview'], ['breads', 'The breads'], ['kitchens', 'In the kitchen'], ['storage', 'Storage'], ['specs', 'Specs'], ['questions', 'Questions']].map(([id, t]) => `<li><a href="#${id}">${t}</a></li>`).join('')}</ol></nav>
      <div class="doc__body">
        <section id="overview" aria-labelledby="overview-h"><h2 id="overview-h" class="state">${esc(p.statement)}</h2>${p.overview.map((t) => `<p>${esc(t)}</p>`).join('')}</section>
        <section id="breads" aria-labelledby="breads-h"><h2 id="breads-h">The breads in this family</h2><p>${esc(p.count)} in all. The full list, with codes and pack sizes, comes with the specification sheet.</p>
          <ul class="list">${p.breads.map(([n, d]) => `<li><b>${esc(n)}</b><span>${d ? esc(d) : TBC}</span></li>`).join('')}<li><b>Full list of ${esc(p.count)}</b><span>${TBC}</span></li></ul></section>
        <section id="kitchens" aria-labelledby="kitchens-h"><h2 id="kitchens-h">How kitchens use it</h2><p>${esc(p.usesText)}</p>
          <div class="kgrid">${p.kitchens.map(([t, d]) => `<div><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join('')}</div></section>
        <section id="storage" aria-labelledby="storage-h"><h2 id="storage-h">Storage and handling</h2><p>Choose the format that suits your cold chain. Storage figures come from Signature's specification sheets.</p>
          <div class="two"><div><h3>Frozen</h3><ul class="list"><li><b>Store at</b><span>${TBC}</span></li><li><b>Shelf life</b><span>${TBC}</span></li><li><b>To thaw</b><span>${TBC}</span></li></ul></div>
          <div><h3>Ambient</h3><ul class="list"><li><b>Store at</b><span>${TBC}</span></li><li><b>Shelf life</b><span>${TBC}</span></li><li><b>Once opened</b><span>${TBC}</span></li></ul></div></div></section>
      </div>
    </div>
  </section>

  <figure class="bleed">${img(p.bleed, '100vw', 'loading="lazy"')}</figure>

  <section class="sec" id="specs" aria-labelledby="specs-h" style="background:var(--sand)">
    <div class="wrap">
      <div class="sh sh--hl"><div><h2 id="specs-h">Formats and specs</h2><p class="lead">Choose frozen or ambient to see the pack that suits your kitchen. A full specification sheet comes with every sample.</p></div><figure class="hl" data-hl="pouch"><div class="hl__stage"></div><figcaption><span>Move across the pack to open it</span><span class="hl__read" aria-live="polite"></span></figcaption></figure></div>
      <div class="spec" data-picker>
        <div class="spec__ph">
          <div class="st3d st3d--cold" data-scene="cold"  data-mode="frozen"><div class="st3d__gl" role="img" aria-label="A sealed pack of tortillas that frosts over when frozen is chosen and warms when ambient is chosen"></div></div>
          ${img(p.photoAmbient, '(min-width: 900px) 640px, 80vw', 'data-when="ambient" hidden loading="lazy"')}
          ${img(p.photoFrozen, '(min-width: 900px) 640px, 80vw', 'data-when="frozen" loading="lazy"')}
        </div>
        <div class="spec__body">
          <div class="btns" role="group" aria-label="Format"><button class="chip" type="button" data-format="frozen" aria-pressed="true">Frozen</button><button class="chip" type="button" data-format="ambient" aria-pressed="false">Ambient</button></div>
          <ul class="rows">
            <li><span>Family</span><span>${esc(p.count)}: ${esc(p.family)}</span></li>
            <li><span>Sizes</span><span>${p.sizes === 'To confirm' ? TBC : esc(p.sizes)}</span></li>
            <li><span>Formats</span><span>Frozen or ambient</span></li>
            <li><span>Shelf life</span><span>${TBC}</span></li>
            <li><span>Pieces per pack</span><span>${TBC}</span></li>
            <li><span>Certified</span><span>BRCGS grade AA · FSSC 22000 · Halal</span></li>
            <li><span>Made in</span><span>Nashik, India</span></li>
          </ul>
          <p class="sample">Values marked To confirm come from Signature's specification sheets.</p>
        </div>
      </div>
    </div>
  </section>

  <section class="sec" aria-labelledby="questions-h">
    <div class="wrap doc">
      <div aria-hidden="true"></div>
      <div class="doc__body"><section id="questions" class="qa" aria-labelledby="questions-h"><h2 id="questions-h">Questions about ${esc(p.short.toLowerCase())}</h2>
        <details open><summary>Can I get a size that is not on the list?</summary><p>Tell us the size and the dish with your sample request, and the bakery confirms what the line can make.</p></details>
        <details><summary>How should I warm them?</summary><p>Warming guidance for each bread and format comes with the specification sheet.</p></details>
        <details><summary>Can the packs carry my own brand?</summary><p>The bakery packs to your own label for food service and export. Ask with your sample request.</p></details>
        <p style="margin-top:24px"><a class="ulink" href="/faq/">Read every question in the FAQ</a></p>
      </section></div>
    </div>
  </section>

  <section class="sec dark" id="order" aria-labelledby="order-h">
    <div class="wrap ship">
      <div>
        <p class="kick">For trade buyers</p>
        <h2 id="order-h" style="margin-top:14px">Order and ship</h2>
        <p class="lead muted" style="margin-top:22px">Minimum order, lead time and pallet layout for trade buyers, with a specification sheet for your supplier form.</p>
        <ol class="flow">${flowIcons.map(([t, s]) => `<li>${s}<span>${t}</span></li>`).join('')}</ol>
      </div>
      <div class="ship__tiles">
        <div><span>Minimum order</span><b>To confirm</b></div>
        <div><span>Lead time</span><b>To confirm</b></div>
        <div><span>Ships</span><b>Frozen or ambient</b></div>
        <div><span>Private label</span><b>To confirm</b></div>
      </div>
    </div>
  </section>

  <section class="sec" id="related" aria-labelledby="related-h" style="background:var(--sand)">
    <div class="wrap">
      <div class="sh"><h2 id="related-h">More from the range</h2><p class="lead">31 breads in four families, all baked on the same line in Nashik.</p></div>
      <div class="range" style="grid-template-columns:repeat(auto-fit,minmax(240px,1fr))">${others.map((o) => `<a class="card" href="/products/${o.slug}/"><span class="ph">${img(o.photoAmbient, '(min-width: 1024px) 400px, 80vw', 'loading="lazy"')}</span><h3>${esc(o.name)}</h3><p>${esc(o.count)}: ${esc(o.family)}.</p><span class="more">See ${esc(o.short.toLowerCase())} ${A}</span></a>`).join('')}</div>
    </div>
  </section>

  <section class="close" aria-labelledby="close-h">
    <div class="wrap">
      <h2 id="close-h">Test ${esc(p.short.toLowerCase())} in your own kitchen</h2>
      <div class="btns"><a class="btn btn--go" href="/#sample">Request samples ${A}</a><a class="btn btn--line" href="/#range">See the whole range</a></div>
    </div>
  </section>
</main>
<!--#footer-->
</body>
</html>
`);
}


// FAQ: answers use only the approved facts. A question whose answer is still to confirm says so, and stays out of
// the FAQPage schema.
const FAQ = [
  ['The company', [
    ['Who makes Fresh2go flatbreads?', 'Signature International Foods India Private Limited bakes every Fresh2go bread at its own bakery in Nashik, India. The company was founded in 1984.'],
    ['Where are the breads made?', 'In Nashik, India, on the company\'s own line, from pressing to packing. <a class="ulink" href="/#line">See the line, press to pack</a>.'],
    ['Which certifications does the bakery hold?', 'BRCGS food safety at Grade AA, FSSC 22000 and Halal.'],
  ]],
  ['The range', [
    ['What breads do you make?', 'Thirty-one breads in four families: <a class="ulink" href="/products/tortillas/">tortillas, tacos and nachos</a> (11), <a class="ulink" href="/products/multigrain-vegetable-tortillas/">multigrain and vegetable tortillas</a> (7), <a class="ulink" href="/products/indian-flatbreads/">Indian flatbreads</a> (9) and <a class="ulink" href="/products/pizza-bases-pita/">pizza bases and pita</a> (4).'],
    ['Do the breads come frozen or ambient?', 'Both. Every family is sold frozen or ambient, so you can pick the format that suits your kitchen and your cold chain.'],
    ['What sizes do the tortillas come in?', 'Wheat tortillas run from 6 to 12 inches. Sizes for the other three families come on their specification sheets.'],
    ['Can I buy Fresh2go for my own kitchen at home?', 'Yes. Fresh2go packs for home cooks are listed on BigBasket and JioMart. <a class="ulink" href="/#home">See the home packs</a>.'],
  ]],
  ['Ordering and shipping', [
    ['What is the minimum order?', null],
    ['What is the lead time?', null],
    ['What is the shelf life, and how should the breads be stored?', null],
    ['Do you make private-label flatbreads?', null],
    ['Which countries do you export to?', null],
  ]],
  ['Samples', [
    ['How do I request a sample?', 'Fill in the <a class="ulink" href="/#sample">sample form</a> with your business and the breads you want to test. A full specification sheet comes with every sample.'],
  ]],
];
const TBC_ANSWER = '<span class="tbc">To confirm.</span> Our team confirms this for your kitchen when you <a class="ulink" href="/#sample">request a sample</a>.';
const strip = (h) => h.replace(/<[^>]+>/g, '');
const slugify = (q) => q.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function faqPage() {
  const url = `${SITE}/faq/`;
  const answered = FAQ.flatMap(([, qs]) => qs).filter(([, a]) => a);
  const ld = {'@context': 'https://schema.org', '@graph': [
    {'@type': 'FAQPage', '@id': `${url}#faq`, url, mainEntity: answered.map(([q, a]) => ({'@type': 'Question', name: q, acceptedAnswer: {'@type': 'Answer', text: strip(a)}}))},
    {'@type': 'BreadcrumbList', itemListElement: [
      {'@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/`},
      {'@type': 'ListItem', position: 2, name: 'FAQ', item: url}]},
  ]};
  const desc = 'Answers for trade buyers on Fresh2go flatbreads: who bakes them, the 31-bread range, frozen or ambient formats, certifications and how to request a sample.';
  return fill(`<!doctype html>
<html lang="en" class="light-top">
<head>
<!--#head-->
<title>Questions about Fresh2go flatbreads | FAQ</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:title" content="Questions about Fresh2go flatbreads | FAQ">
<meta property="og:description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
<!--#header-->
<main id="main">
  <section class="p-hero f-hero" aria-labelledby="f-h">
    <div class="wrap">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><span aria-current="page">FAQ</span></nav>
      <div class="f-hero__grid">
        <div class="enter">
          <p class="kick">For trade buyers and home cooks</p>
          <h1 id="f-h">Questions about Fresh2go flatbreads</h1>
          <p class="lead">Who bakes them, what the range holds and how to test them in your kitchen. Anything still to confirm is marked, and our team answers it with your sample.</p>
          <nav class="f-jump" aria-label="Topics">${FAQ.map(([t]) => `<a class="chip" href="#${slugify(t)}">${esc(t)}</a>`).join('')}</nav>
        </div>
        <figure class="f-hero__ph enter-stage">${img(['wrap-platter', 'A platter of filled tortilla wraps'], '(min-width: 1024px) 520px, 80vw', 'fetchpriority="high"')}</figure>
      </div>
    </div>
  </section>

  <section class="faq-sec" aria-label="Questions and answers" style="background:var(--sand)">
    <div class="wrap faq">
      ${FAQ.map(([t, qs]) => `<div class="faq__group" id="${slugify(t)}">
        <h2>${esc(t)}</h2>
        <div class="faq__list">${qs.map(([q, a], i) => `<details${i === 0 ? ' open' : ''}><summary><span>${esc(q)}</span><i aria-hidden="true"></i></summary><div class="faq__a"><p>${a || TBC_ANSWER}</p></div></details>`).join('')}</div>
      </div>`).join('\n      ')}
    </div>
  </section>

  <section class="close" aria-labelledby="close-h">
    <div class="wrap">
      <h2 id="close-h">Ask us with a sample in hand</h2>
      <div class="btns"><a class="btn btn--go" href="/#sample">Request samples ${A}</a><a class="btn btn--line" href="/#range">See the whole range</a></div>
    </div>
  </section>
</main>
<!--#footer-->
</body>
</html>
`);
}

// Export markets: only approved facts (range, formats, certifications, Nashik). Countries, terms, lead time and
// minimum order are not approved yet, so they show To confirm and stay out of the schema.
function exportPage() {
  const url = `${SITE}/export/`;
  const desc = 'Fresh2go tortillas and flatbreads for importers and distributors: 31 breads from one Nashik bakery, frozen or ambient, certified to BRCGS grade AA, FSSC 22000 and Halal.';
  const ld = {'@context': 'https://schema.org', '@graph': [
    {'@type': 'WebPage', '@id': `${url}#page`, url, name: 'Flatbread exports from Nashik', description: desc, about: {'@id': `${SITE}/#org`}},
    {'@type': 'BreadcrumbList', itemListElement: [
      {'@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/`},
      {'@type': 'ListItem', position: 2, name: 'Export', item: url}]},
  ]};
  const tbc = [
    ['Countries we ship to', 'The market list comes from the export team.'],
    ['Shipping terms', 'Incoterms and ports of loading.'],
    ['Minimum order', 'Per container, frozen or ambient.'],
    ['Lead time', 'From order to loading in Nashik.'],
    ['Labels and languages', 'Pack text for your market.'],
    ['Market certificates', 'Health and import papers your country asks for.'],
  ];
  return fill(`<!doctype html>
<html lang="en" class="light-top">
<head>
<!--#head-->
<title>Flatbread exports for importers and distributors | Fresh2go</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:title" content="Flatbread exports for importers and distributors | Fresh2go">
<meta property="og:description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
<!--#header-->
<main id="main">
  <section class="p-hero f-hero" aria-labelledby="x-h">
    <div class="wrap">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><span aria-current="page">Export</span></nav>
      <div class="f-hero__grid">
        <div class="enter">
          <p class="kick">For importers and distributors</p>
          <h1 id="x-h">Flatbread exports from Nashik</h1>
          <p class="lead">Thirty-one tortillas and flatbreads from one certified bakery, shipped frozen or ambient. Tell us your market and we confirm the formats, terms and paperwork with your sample.</p>
          <div class="btns"><a class="btn btn--go" href="/#sample">Request an export sample ${A}</a><a class="btn btn--line" href="#markets">See what we confirm</a></div>
        </div>
        <figure class="f-hero__ph enter-stage">${img(['pita-sandwiches', 'Filled pita breads on a serving board'], '(min-width: 1024px) 520px, 80vw', 'fetchpriority="high"')}</figure>
      </div>
    </div>
  </section>

  <section class="sec dark" id="ships" aria-labelledby="ships-h">
    <div class="wrap ship">
      <div>
        <p class="kick">What ships</p>
        <h2 id="ships-h" style="margin-top:14px">One bakery, four families, two formats</h2>
        <p class="lead muted" style="margin-top:22px">Every bread is baked, packed and certified in Nashik, then sent frozen or ambient to suit your cold chain.</p>
        <ol class="flow">${flowIcons.map(([t, s]) => `<li>${s}<span>${t}</span></li>`).join('')}</ol>
      </div>
      <div class="ship__tiles">
        <div><span>Range</span><b>31 breads in four families</b></div>
        <div><span>Formats</span><b>Frozen or ambient</b></div>
        <div><span>Certified</span><b>BRCGS grade AA</b></div>
        <div><span>Also certified</span><b>FSSC 22000 and Halal</b></div>
      </div>
    </div>
  </section>

  <section class="sec" id="partners" aria-labelledby="partners-h">
    <div class="wrap">
      <div class="sh"><h2 id="partners-h">Built for importers, distributors and foodservice groups</h2><p class="lead">One bakery in Nashik, three ways to buy from it.</p></div>
      <div class="kgrid kgrid--wide">
        <div><h3>Importers</h3><p>Frozen or ambient bread across the four families, with pack text for your market.</p></div>
        <div><h3>Distributors</h3><p>Mixed orders across the range, so one supplier covers a whole bread menu.</p></div>
        <div><h3>Foodservice groups</h3><p>One specification for every site, baked on the same line in Nashik.</p></div>
      </div>
    </div>
  </section>

  <section class="sec" id="markets" aria-labelledby="markets-h" style="background:var(--sand)">
    <div class="wrap">
      <div class="sh sh--hl"><div><h2 id="markets-h">Markets and terms</h2><p class="lead">These details come from Signature's export team. Until they are approved for the site, we confirm each one with your sample request.</p></div><div class="st3d st3d--export" data-scene="export"><div class="st3d__gl" role="img" aria-label="Cartons stack up on a pallet as you scroll, then the pallet rolls into a shipping container"></div><img class="st3d__fallback" src="/img/line-conveyor-692.webp" alt="Stacks of tortillas on the conveyor" width="692" height="597" loading="lazy"></div></div>
      <ul class="x-grid">${tbc.map(([t, d]) => `<li><span>${esc(t)}</span><b class="tbc">To confirm</b><p>${esc(d)}</p></li>`).join('')}</ul>
    </div>
  </section>

  <section class="sec" id="papers" aria-labelledby="papers-h">
    <div class="wrap split">
      <div>
        <h2 id="papers-h">Papers with every shipment</h2>
        <p class="lead" style="margin-top:20px">The export team confirms the documents your market needs before the first order ships.</p>
        <ul class="list">
          <li><b>Specification sheet</b><span>With every sample</span></li>
          <li><b>Halal certificate</b><span>Certified site</span></li>
          <li><b>Food safety certificates</b><span>BRCGS grade AA, FSSC 22000</span></li>
          <li><b>Certificate of origin</b><span>${TBC}</span></li>
          <li><b>Health certificate</b><span>${TBC}</span></li>
        </ul>
      </div>
      <figure class="split__ph"><img src="/img/line-conveyor-692.webp" alt="Stacks of tortillas riding a conveyor towards packing" width="692" height="441" loading="lazy"></figure>
    </div>
  </section>

  <section class="sec" id="range" aria-labelledby="range-h" style="background:var(--sand)">
    <div class="wrap">
      <div class="sh"><h2 id="range-h">Breads for your market</h2><p class="lead">Each family has its own page with formats, specifications and the dishes it goes into.</p></div>
      <div class="range">${products.map((o) => `<a class="card" href="/products/${o.slug}/"><span class="ph">${img(o.photoAmbient, '(min-width: 1024px) 400px, 80vw', 'loading="lazy"')}</span><h3>${esc(o.name)}</h3><p>${esc(o.count)}: ${esc(o.family)}.</p><span class="more">See ${esc(o.short.toLowerCase())} ${A}</span></a>`).join('')}</div>
    </div>
  </section>

  <section class="sec" id="start" aria-labelledby="start-h">
    <div class="wrap x-start">
      <div>
        <h2 id="start-h">How an export order starts</h2>
        <ol class="steps-list">
          <li><b>1</b><span>Request a sample and tell us your country, your format and the breads you want to test.</span></li>
          <li><b>2</b><span>A full specification sheet comes with every sample.</span></li>
          <li><b>3</b><span>The export team confirms terms, lead time and paperwork for your market.</span></li>
        </ol>
        <div class="btns" style="margin-top:32px"><a class="btn btn--go" href="/#sample">Request an export sample ${A}</a><a class="btn btn--line" href="/faq/">Read the FAQ</a></div>
      </div>
      <figure class="x-start__ph">${img(['wrap-platter', 'A platter of filled tortilla wraps'], '(min-width: 900px) 560px, 80vw', 'loading="lazy"')}</figure>
    </div>
  </section>
</main>
<!--#footer-->
</body>
</html>
`);
}

export async function buildPages(formHtml, capsHtml = '') {
  const home = await readFile('page/index.html', 'utf8');
  await writeFile('dist/index.html', fill(home).replace('<!--ssr:sample-form-->', formHtml).replace('<!--ssr:capabilities-->', capsHtml));
  for (const p of products) {
    await mkdir(`dist/products/${p.slug}`, {recursive: true});
    await writeFile(`dist/products/${p.slug}/index.html`, productPage(p));
  }
  await mkdir('dist/faq', {recursive: true});
  await writeFile('dist/faq/index.html', faqPage());
  await mkdir('dist/export', {recursive: true});
  await writeFile('dist/export/index.html', exportPage());
  await mkdir('dist/about', {recursive: true});
  await writeFile('dist/about/index.html', aboutPage(fill));
  await mkdir('dist/contact', {recursive: true});
  await writeFile('dist/contact/index.html', contactPage(fill, formHtml));
  await writeFile('dist/404.html', notFoundPage(fill));
  const urls = ['/', ...products.map((p) => `/products/${p.slug}/`), '/export/', '/faq/', '/about/', '/contact/'];
  await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
  console.log(`pages written: ${urls.length}`);
}

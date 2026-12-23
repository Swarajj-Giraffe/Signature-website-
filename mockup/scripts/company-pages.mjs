// About and Contact pages. Facts come from the approved list and Signature's own site
// (About, Why Signature Foods, Contact): no figures beyond the approved ones.
const SITE = 'https://signaturefoods.co.in';
const ADDRESS = ['A/2, Plot No. 245, Shree Samarth Sahkari Audhyogik Vasahat', 'Mukhed Road, Pimpalgaon Baswant', 'Taluka Niphad, District Nashik 422209', 'Maharashtra, India'];
const PHONE = '+91 2550 252126';
const PHONE_HREF = '+912550252126';
const EMAIL = 'info@signaturefoods.co.in';
const MAP = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Signature International Foods, Mukhed Road, Pimpalgaon Baswant, Nashik 422209');

const ORG = {
  '@type': 'Organization', '@id': `${SITE}/#org`, name: 'Signature International Foods India Private Limited', url: `${SITE}/`,
  foundingDate: '1984', founder: {'@type': 'Person', name: 'Samir Eid'}, email: EMAIL, telephone: PHONE,
  address: {'@type': 'PostalAddress', streetAddress: `${ADDRESS[0]}, ${ADDRESS[1]}`, addressLocality: 'Nashik', addressRegion: 'Maharashtra', postalCode: '422209', addressCountry: 'IN'},
};

const head = (title, desc, path, type) => `<title>${title}</title>
<meta name="description" content="${desc}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<link rel="canonical" href="${SITE}${path}">
<script type="application/ld+json">${JSON.stringify({'@context': 'https://schema.org', '@graph': [ORG, {'@type': type, url: `${SITE}${path}`, name: title, about: {'@id': `${SITE}/#org`}}]})}</script>`;

const img = (f, w, h, alt, extra = '') => `<img src="/img/${f}" alt="${alt}" width="${w}" height="${h}" ${extra}>`;

export function aboutPage(fill) {
  return fill(`<!doctype html>
<html lang="en" class="light-top">
<head>
<!--#head-->
${head('About Signature International Foods | Fresh2go', 'A family bakery started by Samir Eid in 1984, now baking flatbreads in the UK and India. The Nashik bakery holds BRCGS grade AA, FSSC 22000 and Halal certification.', '/about/', 'AboutPage')}
</head>
<body>
<!--#header-->
<main id="main">
  <section class="c-hero" aria-labelledby="about-h">
    <div class="wrap c-hero__grid">
      <div class="c-hero__copy">
        <h1 id="about-h" data-split>Flatbread bakers since 1984</h1>
        <p class="lead" data-reveal><span>A family bakery that grew into bakeries in the UK and India.</span></p>
        <div class="btns" data-reveal><a class="btn btn--go" href="/#sample" data-magnetic>Request a sample</a><a class="btn btn--line" href="/contact/" data-magnetic>Talk to the bakery</a></div>
      </div>
      <div class="st3d st3d--globe" data-globe>
        <div class="st3d__gl" role="img" aria-label="A globe marking Signature's bakeries in the UK and in Nashik, India, joined by an arc"></div>
        <img class="st3d__fallback" src="/img/team-nashik-800.webp" alt="The Signature team in Nashik" width="800" height="354">
        <div class="st3d__bar">
          <div class="seg" role="group" aria-label="Turn the globe to a bakery">
            <button type="button" data-place="uk" aria-pressed="false">UK bakery</button>
            <button type="button" data-place="nashik" aria-pressed="false">Nashik bakery</button>
          </div>
          <p class="st3d__hint">Drag to turn</p>
        </div>
      </div>
    </div>
  </section>

  <section class="sec story-tl" id="story" aria-labelledby="story-h">
    <div class="wrap tl-grid">
      <div class="tl-intro">
        <h2 id="story-h">From one family bakery to two countries</h2>
        <p class="lead muted">Third-generation flatbread bakers, with the same idea they started with: bake the bread the customer wants.</p>
      </div>
      <ol class="tl" data-timeline>
        <li class="tl__track" aria-hidden="true"><span class="tl__fill"></span></li>
        <li class="tl__step"><b>1984</b><h3>A family bakery</h3><p>Samir Eid starts a small family bakery with one idea: bake flatbreads however the customer wants them.</p></li>
        <li class="tl__step"><b>Three generations</b><h3>Know-how handed down</h3><p>The recipes and the baking skill pass from one generation of the family to the next.</p></li>
        <li class="tl__step"><b>UK and India</b><h3>Bakeries in two countries</h3><p>Signature now bakes flatbreads in the UK and in India.</p></li>
        <li class="tl__step"><b>Nashik</b><h3>An automated plant</h3><p>The Nashik bakery bakes Indian and continental breads on bespoke lines, checked by cameras.</p></li>
        <li class="tl__step"><b>Certified</b><h3>BRCGS grade AA</h3><p>The Nashik site holds BRCGS grade AA, FSSC 22000 and Halal certification.</p></li>
        <li class="tl__step"><b>Fresh2go</b><h3>Breads for home cooks</h3><p>Fresh2go brings the same breads to kitchens at home, in online shops across India.</p></li>
      </ol>
    </div>
  </section>

  <section class="band" aria-labelledby="band-h">
    <figure class="band__ph" data-parallax>${img('team-nashik-1600.webp', 1600, 708, 'The Signature team in Nashik, standing together in front of the company\'s certificates and awards', 'loading="lazy"')}</figure>
    <div class="wrap band__in">
      <h2 id="band-h">Brought to you, or bought by you</h2>
      <p class="lead">For kitchens that serve thousands and for the family table, from the same Nashik team.</p>
    </div>
  </section>

  <section class="sec" id="make" aria-labelledby="make-h">
    <div class="wrap">
      <div class="sh"><h2 id="make-h">What we make</h2><p class="lead">31 breads in four families, each sold frozen or ambient.</p></div>
      <ul class="make">
        <li><a href="/products/tortillas/"><b>11</b><span>Tortillas, tacos and nachos</span></a></li>
        <li><a href="/products/multigrain-vegetable-tortillas/"><b>7</b><span>Multigrain and vegetable tortillas</span></a></li>
        <li><a href="/products/indian-flatbreads/"><b>9</b><span>Indian flatbreads</span></a></li>
        <li><a href="/products/pizza-bases-pita/"><b>4</b><span>Pizza bases and pita</span></a></li>
      </ul>
    </div>
  </section>

  <section class="sec" id="values" aria-labelledby="values-h">
    <div class="wrap">
      <div class="sh"><h2 id="values-h">How we bake</h2><p class="lead">Technology on the line, care in the recipe.</p></div>
      <div class="vals" data-reveal>
        <article class="val"><figure class="print">${img('line-shaping-712.webp', 712, 441, 'Hands pressing rounds of dough on the line', 'loading="lazy"')}</figure><h3>Bespoke baking</h3><p>Product, ingredients, size, pack and shelf life, set to your menu. A kitchen tells us the dish and the bakery works back to the bread, so one bakery can make a soft wrap for a lunch counter and a base for a café pizza.</p></article>
        <article class="val"><figure class="print">${img('line-robot-arm-712.webp', 712, 441, 'A robot arm stacking flatbreads on the packing line', 'loading="lazy"')}</figure><h3>Technology and care</h3><p>Automated lines with little manual handling, and cameras that reject any bread out of shape. The recipes are the family's own, handed down and kept the same from batch to batch.</p></article>
        <article class="val"><figure class="print">${img('line-cooling-712.webp', 712, 441, 'Flatbreads cooling on the line before packing', 'loading="lazy"')}</figure><h3>Quality you can audit</h3><p>Our team, our customers and third parties audit the site regularly. Breads are packed in a clean room with filtered air, on a fully vegetarian site.</p></article>
      </div>
    </div>
  </section>

  <section class="sec" id="people" aria-labelledby="people-h" style="background:var(--sand)">
    <div class="wrap">
      <div class="sh"><h2 id="people-h">The people who run the bakery</h2><p class="lead">Names and photos come from Signature before launch.</p></div>
      <ul class="list list--people">
        <li><b>Founder</b><span>Samir Eid</span></li>
        <li><b>Managing director</b><span class="tbc">To confirm</span></li>
        <li><b>Head of quality</b><span class="tbc">To confirm</span></li>
        <li><b>Export lead</b><span class="tbc">To confirm</span></li>
      </ul>
    </div>
  </section>

  <section class="sec dark" id="certified" aria-labelledby="cert-h">
    <div class="wrap">
      <div class="sh"><h2 id="cert-h">Certified at the Nashik site</h2><p class="lead muted">Packed in a clean room with filtered air, on a fully vegetarian site.</p></div>
      <ul class="badges" data-reveal>
        <li><b>BRCGS</b><span>Food safety, grade AA</span></li>
        <li><b>FSSC 22000</b><span>Food safety system</span></li>
        <li><b>Halal</b><span>Certified</span></li>
      </ul>
    </div>
  </section>

  <section class="close" aria-labelledby="close-h">
    <div class="wrap" data-reveal>
      <h2 id="close-h">Talk to the bakery</h2>
      <div class="btns"><a class="btn btn--go" href="/contact/" data-magnetic>Contact us</a><a class="btn btn--line" href="/#range" data-magnetic>See the range</a></div>
    </div>
  </section>
</main>
<!--#footer-->
</body>
</html>
`);
}

const ROUTES = [
  ['Food service', 'QSR chains, hotels, caterers and cloud kitchens.', 'wrap-platter-640.webp', 'Food service enquiry'],
  ['Export', 'Importers and distributors outside India.', 'tortilla-wrap-salad-640.webp', 'Export enquiry'],
  ['Private label', 'Your recipe and your pack, baked on our line.', 'pita-sandwiches-640.webp', 'Private-label enquiry'],
  ['At home', 'Questions about Fresh2go packs in the shops.', 'corn-nachos-bowl-640.webp', 'Fresh2go at home'],
];

export function contactPage(fill, formHtml) {
  const arrow = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 15 15 5M7 5h8v8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  return fill(`<!doctype html>
<html lang="en" class="light-top">
<head>
<!--#head-->
${head('Contact Signature International Foods | Fresh2go', 'Write, call or visit the Fresh2go bakery in Pimpalgaon Baswant, Nashik, or request a flatbread sample.', '/contact/', 'ContactPage')}
</head>
<body>
<!--#header-->
<main id="main">
  <section class="c-hero" aria-labelledby="contact-h">
    <div class="wrap c-hero__grid">
      <div class="c-hero__copy">
        <h1 id="contact-h" data-split>Talk to the bakery</h1>
        <p class="lead" data-reveal><span>Samples, specifications, export or your own label: tell us what you need.</span></p>
        <div class="btns" data-reveal><a class="btn btn--go" href="#sample" data-magnetic>Request a sample</a><a class="btn btn--line" href="mailto:${EMAIL}" data-magnetic>Email us</a></div>
      </div>
      <div class="st3d st3d--box" data-box>
        <div class="st3d__gl" role="img" aria-label="A Fresh2go sample box that opens to show a stack of flatbreads"></div>
        <img class="st3d__fallback" src="/img/ambient-tortilla-board-640.webp" alt="Tortillas on a wooden board" width="640" height="905">
        <div class="st3d__bar">
          <button class="btn btn--line btn--sm" type="button" data-box-open aria-pressed="false">Open the box</button>
          <div class="seg seg--quiet" role="group" aria-label="Choose the bread in the box">
            <button type="button" data-box-kind="tortilla" aria-pressed="true">Tortilla</button>
            <button type="button" data-box-kind="naan" aria-pressed="false">Naan</button>
            <button type="button" data-box-kind="paratha" aria-pressed="false">Paratha</button>
            <button type="button" data-box-kind="pita" aria-pressed="false">Pita</button>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="sec reach" id="reach" aria-labelledby="reach-h">
    <div class="wrap">
      <h2 id="reach-h" class="vh">Ways to reach us</h2>
      <div class="reach__grid" data-reveal>
        <article class="rcard">
          <h3>Write</h3>
          <a class="rcard__big" href="mailto:${EMAIL}">${EMAIL}</a>
          <button class="copy" type="button" data-copy="${EMAIL}"><span>Copy email</span></button>
        </article>
        <article class="rcard">
          <h3>Call</h3>
          <a class="rcard__big" href="tel:${PHONE_HREF}">${PHONE}</a>
          <button class="copy" type="button" data-copy="${PHONE}"><span>Copy number</span></button>
        </article>
        <article class="rcard">
          <h3>Visit</h3>
          <address>${ADDRESS.join('<br>')}</address>
          <a class="ulink" href="${MAP}" rel="noopener" target="_blank">Get directions</a>
        </article>
      </div>
    </div>
  </section>

  <section class="sec" id="routes" aria-labelledby="routes-h" style="background:var(--paper2)">
    <div class="wrap">
      <div class="sh"><h2 id="routes-h">Who are you buying for?</h2><p class="lead">Pick your trade and your email reaches the right team with the subject already written.</p></div>
      <div class="routes" data-reveal>
        ${ROUTES.map(([t, d, f, subj]) => `<a class="route" href="mailto:${EMAIL}?subject=${encodeURIComponent(subj)}"><span class="route__ph">${img(f, 640, 905, '', 'loading="lazy"')}</span><span class="route__in"><b>${t}</b><span>${d}</span></span><span class="route__go">${arrow}</span></a>`).join('\n        ')}
      </div>
    </div>
  </section>

  <section class="sec" id="sample" aria-labelledby="sample-h">
    <div class="wrap sample-grid">
      <div>
        <h2 id="sample-h">Request a sample</h2>
        <p class="lead muted" style="margin-top:22px">Tell us what you serve and which bread you want to test. Our team replies with the formats that fit.</p>
        <ol class="steps-list">
          <li><b>1</b><span>Tell us your kitchen, your dish and the bread you want to try.</span></li>
          <li><b>2</b><span>We send a sample pack with its specification sheet.</span></li>
          <li><b>3</b><span>You test it on your own menu, then we talk sizes and packs.</span></li>
        </ol>
      </div>
      <div class="form-card" data-island="sample-form">${formHtml}</div>
    </div>
  </section>

  <section class="where" aria-labelledby="where-h">
    <figure class="where__ph" data-parallax>${img('line-conveyor-692.webp', 692, 597, 'Stacks of tortillas on the conveyor at the Nashik bakery', 'loading="lazy"')}</figure>
    <div class="wrap where__in" data-reveal>
      <h2 id="where-h">Pimpalgaon Baswant, Nashik</h2>
      <p class="lead">Where every Fresh2go bread is baked, packed and certified.</p>
      <a class="btn btn--go" href="${MAP}" rel="noopener" target="_blank" data-magnetic>Get directions</a>
    </div>
  </section>
</main>
<!--#footer-->
</body>
</html>
`);
}

export function notFoundPage(fill) {
  return fill(`<!doctype html>
<html lang="en" class="light-top">
<head>
<!--#head-->
<title>Page not found | Fresh2go</title>
<meta name="description" content="This page is not on the Fresh2go site. See the 31 breads in the range or request a sample.">
<meta name="robots" content="noindex">
</head>
<body>
<!--#header-->
<main id="main">
  <section class="sec nf" aria-labelledby="nf-h">
    <div class="wrap nf__grid">
      <div>
        <h1 id="nf-h">This basket is empty</h1>
        <p class="lead muted">The page you asked for is not here. The breads are.</p>
        <div class="btns"><a class="btn btn--go" href="/#range">See the range</a><a class="btn btn--line" href="/">Back to the home page</a></div>
      </div>
      <div class="st3d st3d--basket" data-scene="basket"><div class="st3d__gl" role="img" aria-label="An empty bread basket with a few crumbs in it"></div></div>
    </div>
  </section>
</main>
<!--#footer-->
</body>
</html>
`);
}

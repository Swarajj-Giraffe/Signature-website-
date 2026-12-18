// Builds every page into dist/: the home page from page/index.html and one product page per family from
// scripts/products.json, with the shared head, header and footer from page/partials.
import {readFile, writeFile, mkdir} from 'node:fs/promises';

const part = async (n) => readFile(`page/partials/${n}.html`, 'utf8');
const [head, header, footer] = await Promise.all(['head', 'header', 'footer'].map(part));
const products = JSON.parse(await readFile('scripts/products.json', 'utf8'));
const SITE = 'https://signaturefoods.co.in';
const A = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13m-5-5 5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const PAUSE = '<svg class="i-pause" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 1.5v11M11 1.5v11" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg><svg class="i-play" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 1.5l9 5.5-9 5.5z" fill="currentColor"/></svg>';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const img = ([f, alt], sizes, extra = '') => `<img src="/img/${f}-1170.webp" srcset="/img/${f}-640.webp 640w, /img/${f}-1170.webp 1170w" sizes="${sizes}" alt="${esc(alt)}" width="1170" height="1654" ${extra}>`;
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
          <p class="kick">${esc(p.count)} · ${esc(p.family)}</p>
          <h1 id="p-h">${esc(p.h1)}</h1>
          <p class="lead">${esc(p.lead)}</p>
          <div class="btns"><a class="btn btn--go" href="/#sample">Request a sample ${A}</a><a class="btn btn--line" href="#specs">See formats and specs</a></div>
        </div>
        <div class="stage enter-stage" data-bread="${p.kind}" data-label="A stack of ${esc(p.short.toLowerCase())}, turning slowly">
          <div class="stage__gl"></div>
          ${img(p.photoAmbient, '(min-width: 1024px) 740px, 100vw', 'class="stage__fallback"')}
          <p class="stage__hint">Drag to turn</p>
          <div class="stage__bar">${chips}<button class="icon-btn" type="button" data-pause aria-pressed="false" aria-label="Stop the bread turning">${PAUSE}</button></div>
        </div>
      </div>
    </div>
  </section>

  <section class="sec" id="specs" aria-labelledby="specs-h" style="background:var(--sand)">
    <div class="wrap">
      <div class="sh"><h2 id="specs-h">Formats and specs</h2><p class="lead">Choose frozen or ambient to see the pack that suits your kitchen. A full specification sheet comes with every sample.</p></div>
      <div class="spec" data-picker>
        <div class="spec__ph">
          ${img(p.photoAmbient, '(min-width: 900px) 640px, 100vw', 'data-when="ambient" hidden loading="lazy"')}
          ${img(p.photoFrozen, '(min-width: 900px) 640px, 100vw', 'data-when="frozen" loading="lazy"')}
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

  <section class="sec" id="uses" aria-labelledby="uses-h">
    <div class="wrap">
      <div class="sh"><h2 id="uses-h">Where it ends up</h2><p class="lead">${esc(p.usesText)}</p></div>
      <div class="uses">${p.uses.map((u, i) => `<figure>${img(u, i ? '(min-width: 900px) 520px, 100vw' : '(min-width: 900px) 740px, 100vw', 'loading="lazy"')}</figure>`).join('')}</div>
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
      <div class="range" style="grid-template-columns:repeat(auto-fit,minmax(240px,1fr))">${others.map((o) => `<a class="card" href="/products/${o.slug}/"><span class="ph">${img(o.photoAmbient, '(min-width: 1024px) 400px, 100vw', 'loading="lazy"')}</span><h3>${esc(o.name)}</h3><p>${esc(o.count)}: ${esc(o.family)}.</p><span class="more">See ${esc(o.short.toLowerCase())} ${A}</span></a>`).join('')}</div>
    </div>
  </section>

  <section class="close" aria-labelledby="close-h">
    <div class="wrap">
      <h2 id="close-h">Test ${esc(p.short.toLowerCase())} in your own kitchen</h2>
      <div class="btns"><a class="btn btn--go" href="/#sample">Request a sample ${A}</a><a class="btn btn--line" href="/#range">See the whole range</a></div>
    </div>
  </section>
</main>
<!--#footer-->
</body>
</html>
`);
}

export async function buildPages(formHtml) {
  const home = await readFile('page/index.html', 'utf8');
  await writeFile('dist/index.html', fill(home).replace('<!--ssr:sample-form-->', formHtml));
  for (const p of products) {
    await mkdir(`dist/products/${p.slug}`, {recursive: true});
    await writeFile(`dist/products/${p.slug}/index.html`, productPage(p));
  }
  const urls = ['/', ...products.map((p) => `/products/${p.slug}/`)];
  await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
  console.log(`pages written: ${urls.length}`);
}

# Fresh2go website mockup

A design mockup of signaturefoods.co.in: a home page and one page per bread family, for an 80/20 split between trade buyers (food service, export, private label) and home cooks.

- `page/index.html` is the home page; `page/partials/` holds the shared head, header and footer.
- Product pages are built from `scripts/products.json` by `scripts/pages.mjs` into `dist/products/<slug>/`: tortillas, multigrain-vegetable-tortillas, indian-flatbreads, pizza-bases-pita.
- `public/site.css` is the one stylesheet; `src/site.ts` runs the header, the 3D stage, the pinned production line, counters, the format picker and the line film.
- `src/bread.js` draws the 3D flatbread stack with three.js (tortilla, multigrain, naan, laccha paratha, pita), loaded only when a stage comes near.
- The sample form is Astryx (`src/SampleForm.tsx`, theme in `src/theme/fresh2go.ts`), prerendered and hydrated on approach.

```bash
npm install
npm run build
```

The build writes `dist/`; serve it from its root (`npx serve dist`), since pages link from `/`.

Stand-ins still to replace:
- `public/img/line-loop.mp4` is built from the line photographs; swap in real line footage.
- Shelf life, pieces per pack, minimum order, lead time, private label and non-tortilla sizes read "To confirm".
- The export card reuses a range photograph; the oven photograph is low resolution.
- The form sends to `samples@fresh2go.example`; Tag Manager and Search Console tags are not loaded yet; there is no privacy policy page.

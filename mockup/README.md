# Fresh2go website mockup

A one-page design mockup of signaturefoods.co.in for the board: 80% food service, export and private label, 20% home kitchens.

- `page/index.html` is the page, written on the taste-skill kit (copied into `public/assets`).
- `src/` holds the React islands: the sample form in Astryx (`SampleForm.tsx`, theme in `src/theme/fresh2go.ts`) and the hairline line drawings in the technology section.
- The hero's 3D still is the kit's product render, spec `public/assets/objects/product-render/specs/flatbreads.json`.

```bash
npm install
npm run build
```

The build writes `dist/`: open `dist/index.html` through any static server (`npx serve dist`).

Stand-ins still to replace: the form sends to `samples@fresh2go.example`, the canonical URL is not set, and the photographs are the client's catalogue shots (factory photographs to come).

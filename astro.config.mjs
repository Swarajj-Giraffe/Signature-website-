// @ts-check
import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';
import { redirects } from './src/data/redirects.ts';

// Every old URL answers 301 (old WordPress URLs all end in a slash).
const redirectMap = Object.fromEntries(
  Object.entries(redirects).flatMap(([from, to]) => {
    const r = { status: /** @type {301} */ (301), destination: to };
    return [[from, r]];
  }),
);

export default defineConfig({
  site: 'https://signaturefoods.co.in',
  trailingSlash: 'always',
  output: 'static',
  adapter: vercel(),
  redirects: redirectMap,
  build: { inlineStylesheets: 'always' },
  image: { responsiveStyles: false },
  prefetch: false,
});

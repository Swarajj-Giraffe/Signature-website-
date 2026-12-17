// Acceptance checks on the built site (run after `npm run build`): node scripts/check-site.mjs
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'node-html-parser';

const ROOT = existsSync('.vercel/output/static') ? '.vercel/output/static' : 'dist/client';
const BANNED = [/TO CONFIRM/, /\blargest\b/i, /\bidentical\b/i, /zero waste/i, /\bflawless\b/i, /no palm oil/i, /what.s your vibe/i, /cheat code/i, /surprise me/i, /naturesbasket/i, /download our app/i, /Pending approval/];
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') ? [p] : []; });
const words = (s) => s.trim().split(/\s+/).filter(Boolean).length;

let fails = 0, pages = 0;
const fail = (page, msg) => { fails++; console.log(`FAIL ${page}: ${msg}`); };
for (const file of walk(ROOT)) {
  pages++;
  const page = file.replace(ROOT, '').replace(/index\.html$/, '');
  const html = readFileSync(file, 'utf8');
  const doc = parse(html);
  if (doc.querySelector('html')?.getAttribute('lang') !== 'en-IN') fail(page, 'lang is not en-IN');
  const h1s = doc.querySelectorAll('h1');
  if (h1s.length !== 1) fail(page, `${h1s.length} H1s`);
  const ans = doc.querySelector('[data-answer]');
  if (!ans) fail(page, 'no answer block');
  else {
    const n = words(ans.text);
    if (n < 40 || n > 60) fail(page, `answer block is ${n} words`);
    // answer must follow the H1 closely (same section)
    if (h1s[0] && ans.parentNode !== h1s[0].parentNode) fail(page, 'answer block is not next to the H1');
  }
  doc.querySelectorAll('img').forEach((img) => {
    if (!img.hasAttribute('alt')) fail(page, `img without alt: ${img.getAttribute('src')}`);
    if (!img.getAttribute('width') || !img.getAttribute('height')) fail(page, `img without dimensions: ${img.getAttribute('src')}`);
  });
  const visible = doc.querySelector('body').text;
  for (const re of BANNED) if (re.test(visible)) fail(page, `banned text ${re}`);
  const ld = doc.querySelectorAll('script[type="application/ld+json"]');
  if (!ld.length) fail(page, 'no JSON-LD');
  for (const s of ld) {
    try {
      const g = JSON.parse(s.text)['@graph'];
      const types = g.map((n) => n['@type']);
      for (const t of ['Organization', 'WebSite', 'BreadcrumbList']) if (!types.includes(t)) fail(page, `JSON-LD missing ${t}`);
      if (/TO CONFIRM/i.test(s.text)) fail(page, 'JSON-LD contains TO CONFIRM');
    } catch (e) { fail(page, `bad JSON-LD ${e.message}`); }
  }
  if (!doc.querySelector('link[rel=canonical]')) fail(page, 'no canonical');
  if (!doc.querySelector('meta[name=description]')?.getAttribute('content')) fail(page, 'no meta description');
}
for (const f of ['llms.txt', 'robots.txt', 'sitemap.xml']) {
  const t = readFileSync(join(ROOT, f), 'utf8');
  for (const re of BANNED) if (re.test(t)) fail(f, `banned text ${re}`);
}
const robots = readFileSync(join(ROOT, 'robots.txt'), 'utf8');
if (/Disallow: \/\s*$/m.test(robots)) fail('robots.txt', 'blocks the whole site');
console.log(`\n${pages} pages checked, ${fails} problem(s).`);
process.exit(fails ? 1 : 0);

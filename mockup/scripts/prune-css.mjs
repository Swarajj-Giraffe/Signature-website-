// Drops Astryx atomic rules whose classes no built script or page uses (astryx.css ships every component's styles).
import postcss from 'postcss';
import {readFile, writeFile, readdir} from 'node:fs/promises';

const dir = 'dist/app';
const files = (await readdir(dir)).filter((f) => f.endsWith('.js')).map((f) => `${dir}/${f}`);
const text = (await Promise.all([...files, 'dist/index.html', 'dist/products/tortillas/index.html'].map((f) => readFile(f, 'utf8')))).join('\n');
const used = new Set(text.match(/\bx[a-z0-9]{4,9}\b/g));
const cssFile = `${dir}/islands.css`;
const before = await readFile(cssFile, 'utf8');
const root = postcss.parse(before);
root.walkRules((rule) => {
  if (rule.parent?.type === 'atrule' && /keyframes/.test(rule.parent.name)) return;
  const keep = rule.selectors.filter((sel) => {
    const bare = sel.replace(/:not\([^)]*\)/g, '');
    const cls = bare.match(/\.x[a-z0-9]{4,9}\b/g);
    return !cls || cls.every((c) => used.has(c.slice(1)));
  });
  if (!keep.length) rule.remove(); else rule.selectors = keep;
});
for (let n = 1; n;) { n = 0; root.walkAtRules((at) => { if (at.nodes && !at.nodes.length) { at.remove(); n++; } }); }
const after = root.toString();
await writeFile(cssFile, after);
console.log(`islands.css ${Math.round(before.length / 1024)} KB -> ${Math.round(after.length / 1024)} KB`);

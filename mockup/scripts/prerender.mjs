// Renders the Astryx form to HTML and writes dist/index.html from page/index.html.
import {build} from 'vite';
import {readFile, writeFile, rm} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';

await build({configFile: 'vite.config.mjs', logLevel: 'warn', build: {ssr: 'src/prerender.tsx', outDir: '.ssr', emptyOutDir: true, rollupOptions: {input: 'src/prerender.tsx', output: {entryFileNames: 'prerender.mjs'}}}, ssr: {noExternal: ['@astryxdesign/core']}});
const {render} = await import(pathToFileURL('.ssr/prerender.mjs').href);
const page = await readFile('page/index.html', 'utf8');
await writeFile('dist/index.html', page.replace('<!--ssr:sample-form-->', render()));
await rm('.ssr', {recursive: true, force: true});
console.log('dist/index.html written');

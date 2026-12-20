// Renders the Astryx form to HTML, then writes every page into dist/ (scripts/pages.mjs).
import {build} from 'vite';
import {rm} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {buildPages} from './pages.mjs';

await build({configFile: 'vite.config.mjs', logLevel: 'warn', build: {ssr: 'src/prerender.tsx', outDir: '.ssr', emptyOutDir: true, rollupOptions: {input: 'src/prerender.tsx', output: {entryFileNames: 'prerender.mjs'}}}, ssr: {noExternal: ['@astryxdesign/core']}});
const {render, renderCaps} = await import(pathToFileURL('.ssr/prerender.mjs').href);
await buildPages(render(), renderCaps());
await rm('.ssr', {recursive: true, force: true});

import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';

// The page itself (page/index.html) is hand-written for the taste-skill kit; Vite builds only the React islands.
export default defineConfig({
  plugins: [react()],
  publicDir: 'public',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    cssCodeSplit: false,
    rollupOptions: {
      input: 'src/islands.tsx',
      output: {entryFileNames: '_app/islands.js', chunkFileNames: '_app/[name].js', assetFileNames: '_app/islands[extname]'},
    },
  },
});

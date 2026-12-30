import { copyFileSync, mkdirSync } from 'node:fs';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

// Gives every route its own index.html, so /about etc. open directly on any static host.
const staticRoutes = (routes: string[]): Plugin => ({
  name: 'static-routes',
  apply: 'build',
  closeBundle() {
    for (const route of routes) {
      mkdirSync(`dist/${route}`, { recursive: true });
      copyFileSync('dist/index.html', `dist/${route}/index.html`);
    }
  },
});

export default defineConfig({
  plugins: [react(), tailwindcss(), staticRoutes(['about', 'work', 'contact'])],
  build: { chunkSizeWarningLimit: 1200 },
});

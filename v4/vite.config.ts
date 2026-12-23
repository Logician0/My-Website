import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

const root = path.dirname(fileURLToPath(import.meta.url));

/** Serves pages in `npm run preview` the way Vercel does: the prerendered file, else app.html. */
const previewLikeVercel: Plugin = {
  name: 'preview-like-vercel',
  configurePreviewServer(server) {
    server.middlewares.use((req, _res, next) => {
      const [route, query] = (req.url ?? '/').split('?');
      if (!path.extname(route)) {
        const page = `${route.replace(/\/$/, '')}/index.html`;
        const file = existsSync(path.join(root, 'dist', path.normalize(page))) ? page : '/app.html';
        req.url = query ? `${file}?${query}` : file;
      }
      next();
    });
  },
};

export default defineConfig({
  // Tailwind is used by the /admin page only (see src/pages/admin.css).
  plugins: [react(), tailwindcss(), previewLikeVercel],
  resolve: { alias: { '@': path.resolve(root, 'src') } },
  server: { port: 5184, strictPort: true },
  preview: { port: 5185, strictPort: true },
});

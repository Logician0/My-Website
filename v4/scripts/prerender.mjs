// Writes real HTML for every public page, so search engines and link previews see the content.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const { render, routes } = await import(pathToFileURL(path.resolve('.ssr/entry-server.js')).href);
const template = await readFile('dist/index.html', 'utf8');
const origin = 'https://logiciancreatives.in';
const esc = (s) => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

// Shell for /admin and unknown URLs (vercel.json falls back to this file).
await writeFile('dist/app.html', template);

for (const [route, meta] of Object.entries(routes)) {
  const url = origin + (route === '/' ? '/' : route);
  const html = template
    .replace(/<title>.*?<\/title>/s, () => `<title>${esc(meta.title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, (_, a) => a + esc(meta.description))
    .replace(/(<meta property="og:title" content=")[^"]*/, (_, a) => a + esc(meta.title))
    .replace(/(<meta property="og:description" content=")[^"]*/, (_, a) => a + esc(meta.description))
    .replace(/(<meta property="og:url" content=")[^"]*/, (_, a) => a + url)
    .replace(/(<link rel="canonical" href=")[^"]*/, (_, a) => a + url)
    .replace('<div id="root"></div>', () => `<div id="root" data-path="${route}">${render(route)}</div>`);
  const file = route === '/' ? 'dist/index.html' : `dist${route}/index.html`;
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, html);
}

const urls = Object.keys(routes).map((r) => `  <url><loc>${origin}${r}</loc></url>`).join('\n');
await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
await rm('.ssr', { recursive: true, force: true });
console.log(`Prerendered ${Object.keys(routes).length} pages`);

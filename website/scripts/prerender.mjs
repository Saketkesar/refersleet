// Renders every route to real HTML so crawlers see the full content without running JavaScript.
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const { render, PAGES, metaFor, urlFor } = await import(pathToFileURL(path.join(ROOT, 'dist-ssr', 'entry-server.js')));
const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf-8');

const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function html(meta, route) {
  const head = [
    `<title>${esc(meta.title)}</title>`,
    `<meta name="description" content="${esc(meta.description)}" />`,
    `<meta name="robots" content="${meta.index ? 'index, follow, max-image-preview:large' : 'noindex, follow'}" />`,
    `<link rel="canonical" href="${esc(urlFor(meta.path))}" />`,
    `<meta property="og:title" content="${esc(meta.title)}" />`,
    `<meta property="og:description" content="${esc(meta.description)}" />`,
    `<meta property="og:url" content="${esc(urlFor(meta.path))}" />`,
    meta.jsonLd ? `<script type="application/ld+json">${JSON.stringify(meta.jsonLd).replace(/</g, '\\u003c')}</script>` : '',
  ].join('\n    ');
  const body = render(route);
  // Replacer functions keep "$" in content (e.g. "$50") from being treated as a pattern.
  return template.replace('<!--seo-->', () => head).replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);
}

const write = (file, content) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
};

for (const meta of PAGES) write(path.join(DIST, meta.path, 'index.html'), html(meta, meta.path));
write(path.join(DIST, '404.html'), html(metaFor('/missing/'), '/missing/'));

const urls = PAGES.filter((p) => p.index).map((p) =>
  `  <url><loc>${esc(urlFor(p.path))}</loc>${p.lastmod ? `<lastmod>${p.lastmod}</lastmod>` : ''}</url>`);
write(path.join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);

fs.rmSync(path.join(ROOT, 'dist-ssr'), { recursive: true, force: true });
console.log(`Pre-rendered ${PAGES.length} pages, ${urls.length} in the sitemap`);

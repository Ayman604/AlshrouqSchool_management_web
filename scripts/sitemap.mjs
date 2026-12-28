import {
    readFileSync, 
    writeFileSync,
    copyFileSync,
    existsSync
 } from 'node:fs';

const dist = 'dist/AlshoruqSchool_management_web';
const siteUrl = 'https://alshoruqschool.edu.sa';
const prerenderedPath = `${dist}/prerendered-routes.json`;

if (!existsSync(prerenderedPath)) {
  throw new Error(`Missing ${prerenderedPath}. Run "ng build" first.`);
}

const raw = JSON.parse(readFileSync(prerenderedPath, 'utf8'));
const routes = Array.isArray(raw) ? raw : raw.routes ?? {};
const routeList = Array.isArray(routes) ? routes : Object.keys(routes);
const today = new Date().toISOString().slice(0, 10);

// const urls = [...new Set(routeList)]
//   .filter((r) => typeof r === 'string' && r.startsWith('/') && r !== '/')
//   .map(
//     (r) =>
//       `<url><loc>${encodeURI(siteUrl + r)}</loc><lastmod>${today}</lastmod></url>`
//   );
const normalizedRoutes = [...new Set(routeList)]
  .filter((r) => typeof r === 'string' && r.startsWith('/'))
  .map((r) => (r === '/home' ? '/' : r));

const uniqueRoutes = [...new Set(normalizedRoutes)];

const urls = uniqueRoutes.map((r) => {
  const loc = r === '/' ? `${siteUrl}/` : encodeURI(`${siteUrl}${r}`);
  return `<url><loc>${loc}</loc><lastmod>${today}</lastmod></url>`;
});


const xml =
  `<?xml version="1.0" encoding="UTF-8"?>` +
  `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">` +
  urls.join('') +
  `</urlset>`;

const outDir = `${dist}/browser`;
writeFileSync(`${outDir}/sitemap.xml`, xml, 'utf8');

// إبقاء الـ CSR shell كـ index.html فقط إذا كان مناسبًا لاستضافتك (مثلاً Cloudflare Pages)
const csrIndex = `${outDir}/index.csr.html`;
if (existsSync(csrIndex)) {
  copyFileSync(csrIndex, `${outDir}/index.html`);
}

console.log(`Generated ${outDir}/sitemap.xml with ${urls.length} URLs.`);
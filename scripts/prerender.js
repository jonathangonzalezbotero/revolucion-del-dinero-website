// Corre después de `react-scripts build` (hook "postbuild" de npm). Escribe un HTML completo por
// página pública: el <head> (título, descripción, canonical, OG, JSON-LD) sale de src/seoData.js
// y el <body> es la página misma, pintada con scripts/ssr.js. Así la leen igual las personas,
// Google, las vistas previas de WhatsApp y los robots de IA, que no ejecutan JavaScript.
//
// Además escribe:
//   build/app.html     cáscara vacía y noindex para las rutas privadas (gracias, pagar, check-in)
//   build/404.html     Vercel la sirve con estado 404 en cualquier dirección que no exista
//   build/sitemap.xml  las rutas indexables
//
// Cada etiqueta inyectada lleva data-prerendered para que Seo.js la quite cuando Helmet toma el control.

const fs = require('fs');
const path = require('path');
const seoData = require('../src/seoData');

const buildDir = path.join(__dirname, '..', 'build');
const templatePath = path.join(buildDir, 'index.html');

if (!fs.existsSync(templatePath)) {
  console.error(`prerender: ${templatePath} not found — run "react-scripts build" first.`);
  process.exit(1);
}

const template = fs.readFileSync(templatePath, 'utf8');

function escapeHtmlAttr(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildHead(route) {
  const url = `${seoData.SITE_URL}${route.path}`;
  const title = escapeHtmlAttr(route.title);
  const description = escapeHtmlAttr(route.description);
  const jsonLdList = [].concat(route.jsonLd || []);
  const jsonLdTags = jsonLdList
    .map((schema) => `<script type="application/ld+json" data-prerendered="true">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>`)
    .join('');

  return [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" data-prerendered="true" />`,
    `<link rel="canonical" href="${url}" data-prerendered="true" />`,
    route.noindex ? `<meta name="robots" content="noindex, nofollow" data-prerendered="true" />` : '',
    `<meta property="og:type" content="website" data-prerendered="true" />`,
    `<meta property="og:url" content="${url}" data-prerendered="true" />`,
    `<meta property="og:title" content="${title}" data-prerendered="true" />`,
    `<meta property="og:description" content="${description}" data-prerendered="true" />`,
    `<meta property="og:image" content="${route.image}" data-prerendered="true" />`,
    `<meta property="og:locale" content="${route.ogLocale || 'es_AU'}" data-prerendered="true" />`,
    ...(route.alternates || []).map((a) => `<link rel="alternate" hreflang="${a.lang}" href="${seoData.SITE_URL}${a.path}" data-prerendered="true" />`),
    `<meta property="og:site_name" content="Revolución del Dinero" data-prerendered="true" />`,
    `<meta name="twitter:card" content="summary_large_image" data-prerendered="true" />`,
    `<meta name="twitter:title" content="${title}" data-prerendered="true" />`,
    `<meta name="twitter:description" content="${description}" data-prerendered="true" />`,
    `<meta name="twitter:image" content="${route.image}" data-prerendered="true" />`,
    jsonLdTags,
  ].join('');
}

const ROOT = '<div id="root"></div>';
if (!template.includes(ROOT)) throw new Error('prerender: no encontré el contenedor #root en build/index.html');

const pintar = require('./ssr');
const base = template.replace(/<meta name="description"[^>]*>/, '');

// Los reemplazos van con función: el texto trae "$250", que String.replace leería como un patrón.
function escribir(archivo, head, body, lang) {
  let html = base.replace(/<title>[^<]*<\/title>/, () => head);
  if (lang) html = html.replace(/<html lang="[^"]*"/, () => `<html lang="${lang}"`);
  if (body) html = html.replace(ROOT, () => `<div id="root">${body}</div>`);
  const outPath = path.join(buildDir, archivo);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html);
}

for (const route of seoData.ROUTES) {
  // Los botones de enviar salen apagados y React los enciende al montar. Sin esto, un envío antes de que
  // cargue el JavaScript sería un GET nativo con nombre, correo y teléfono en la URL (y en el píxel).
  const body = pintar(route.path).replace(/<button type="submit"(?![^>]*\sdisabled)/g, '<button type="submit" disabled=""');
  if (!body.includes('<h1')) throw new Error(`prerender: ${route.path} salió sin <h1>`);
  escribir(route.outputFile, buildHead(route), body, route.htmlLang);
  console.log(`prerender: ${route.path} -> build/${route.outputFile}`);
}

const NOINDEX = '<meta name="robots" content="noindex, nofollow" data-prerendered="true" />';
// Con OG de la marca: /ruta/pagar y /base/pagar se comparten por WhatsApp como enlaces de referido.
const og = (prop, valor) => `<meta property="og:${prop}" content="${escapeHtmlAttr(valor)}" data-prerendered="true" />`;
escribir('app.html', [
  '<title>Revolución del Dinero</title>',
  NOINDEX,
  og('type', 'website'),
  og('site_name', 'Revolución del Dinero'),
  og('title', 'Revolución del Dinero'),
  og('description', 'Educación financiera en español'),
  og('image', seoData.DEFAULT_OG_IMAGE),
].join(''));
escribir('404.html', `<title>${seoData.NOT_FOUND_TITLE}</title>${NOINDEX}`, pintar('/404'));

const urls = seoData.ROUTES.filter((r) => !r.noindex)
  .map((r) => `  <url><loc>${seoData.SITE_URL}${r.path}</loc></url>`);
fs.writeFileSync(
  path.join(buildDir, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
);

console.log(`prerender: listo (${seoData.ROUTES.length} páginas, ${urls.length} en el sitemap).`);

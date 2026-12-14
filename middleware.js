// Vercel Edge Middleware: serves a fully pre-rendered HTML snapshot (correct
// <title>/description/canonical/OG/Twitter/JSON-LD baked in) to search and
// social-link-preview crawlers, since this is a client-side-only React SPA —
// crawlers that don't execute JavaScript (WhatsApp, Facebook, Twitter/X,
// LinkedIn, Slack, Discord, ...) would otherwise only ever see the generic
// fallback tags from public/index.html, no matter which route was requested.
//
// Real users and JS-executing bots (Googlebot renders JS) are untouched —
// this only intercepts requests whose User-Agent matches a known crawler.
//
// Keep HOME_HTML / BOOTCAMP_HTML / CIRCULO_HTML's title/description/JSON-LD in sync with
// src/pages/Home.js, Bootcamp.js and Programa.js (via src/components/Seo.js) if
// that copy changes — this file can't share code with the React bundle since
// it runs in a separate Edge runtime.

export const config = {
  matcher: ['/', '/bootcamp', '/ruta', '/base', '/circulo', '/360'],
};

const SITE_URL = 'https://www.revoluciondeldinero.com';
// 1200x630 JPG crop of src/assets/images/Jonathan_01.webp, served from
// public/ so the URL is stable (bundled src/assets get hashed filenames) and
// in JPG because WhatsApp/LinkedIn previews don't reliably render WebP.
const OG_IMAGE = `${SITE_URL}/assets/jonathan-og.jpg`;

const BOT_UA_RE =
  /facebookexternalhit|Facebot|Twitterbot|LinkedInBot|WhatsApp|TelegramBot|Slackbot|Discordbot|SkypeUriPreview|Pinterest|redditbot|Applebot|vkShare|Googlebot|Google-InspectionTool|bingbot|DuckDuckBot|Baiduspider|YandexBot|Sogou|Exabot|ia_archiver|W3C_Validator/i;

function safeJsonLd(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

function page({ title, description, path, image = OG_IMAGE, type = 'website', jsonLd, heading, body, noindex = false }) {
  const url = `${SITE_URL}${path}`;
  const jsonLdList = Array.isArray(jsonLd) ? jsonLd : [jsonLd];

  return `<!doctype html>
<html lang="es">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${title}</title>
<meta name="description" content="${description}" />
<link rel="canonical" href="${url}" />${noindex ? '\n<meta name="robots" content="noindex, nofollow" />' : ''}
<meta property="og:type" content="${type}" />
<meta property="og:url" content="${url}" />
<meta property="og:site_name" content="Revolución del Dinero" />
<meta property="og:locale" content="es_AU" />
<meta property="og:title" content="${title}" />
<meta property="og:description" content="${description}" />
<meta property="og:image" content="${image}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${title}" />
<meta name="twitter:description" content="${description}" />
<meta name="twitter:image" content="${image}" />
${jsonLdList.map((schema) => `<script type="application/ld+json">${safeJsonLd(schema)}</script>`).join('\n')}
</head>
<body>
<h1>${heading}</h1>
<p>${body}</p>
<p><a href="${url}">${url}</a></p>
</body>
</html>`;
}

const HOME_HTML = page({
  title: 'Revolución del Dinero — Educación Financiera en Español para Latinos | Jonathan González',
  description:
    'Aprende a reprogramar tu mente, administrar tu dinero e invertir con confianza. Comunidad de educación financiera 100% en español para latinos en Australia y el mundo, liderada por Jonathan González.',
  path: '/',
  heading: 'Revolución del Dinero — Educación Financiera en Español para Latinos',
  body: 'Aprende a reprogramar tu mente, administrar tu dinero e invertir con confianza. Comunidad de educación financiera 100% en español para latinos en Australia y el mundo, liderada por Jonathan González.',
  jsonLd: [
    { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Revolución del Dinero', url: SITE_URL, inLanguage: 'es' },
    {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: 'Jonathan González Botero',
      url: SITE_URL,
      image: OG_IMAGE,
      jobTitle: 'Fundador, Revolución del Dinero',
      description: 'Educador financiero para la comunidad latina en Australia y el mundo.',
      sameAs: ['https://www.skool.com/revolucion-del-dinero-7029'],
    },
  ],
});

// Sin temario publicado y sin lenguaje de asesoría sobre productos financieros, igual que
// la página real: esto es lo que WhatsApp, Meta y Google leen del enlace /bootcamp, así
// que es texto publicado con el mismo peso que el de src/pages/Bootcamp.js.
const BOOTCAMP_DESCRIPTION =
  'Un día presencial en español para ordenar tu plata: tus números, tus deudas, tus hábitos y tu proyección del año. Sábado 28 de noviembre de 2026, de 10:00 a 20:00, en Gold Coast, Australia. $250 AUD por persona o $400 AUD para dos, con el curso completo «Proyección anual financiera» incluido.';

const BOOTCAMP_HTML = page({
  title: 'Bootcamp Financiero en Gold Coast · Sábado 28 de noviembre de 2026 | Revolución del Dinero',
  description: BOOTCAMP_DESCRIPTION,
  path: '/bootcamp',
  heading: 'Bootcamp Financiero en Gold Coast — Sábado 28 de noviembre de 2026',
  body: BOOTCAMP_DESCRIPTION,
  jsonLd: {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: 'Bootcamp Financiero — Revolución del Dinero',
    description: BOOTCAMP_DESCRIPTION,
    startDate: '2026-11-28T10:00:00+10:00',
    endDate: '2026-11-28T20:00:00+10:00',
    doorTime: '2026-11-28T09:30:00+10:00',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    eventStatus: 'https://schema.org/EventScheduled',
    location: {
      '@type': 'Place',
      name: 'Gold Coast, Australia',
      address: { '@type': 'PostalAddress', addressLocality: 'Gold Coast', addressRegion: 'QLD', addressCountry: 'AU' },
    },
    image: [OG_IMAGE],
    inLanguage: 'es',
    organizer: { '@type': 'Person', name: 'Jonathan González Botero', url: SITE_URL },
    offers: [
      {
        '@type': 'Offer',
        name: 'Entrada individual',
        price: '250',
        priceCurrency: 'AUD',
        availability: 'https://schema.org/InStock',
        url: `${SITE_URL}/bootcamp`,
        validFrom: '2026-09-12',
      },
      {
        '@type': 'Offer',
        name: 'Entrada para dos personas',
        price: '400',
        priceCurrency: 'AUD',
        availability: 'https://schema.org/InStock',
        url: `${SITE_URL}/bootcamp`,
        validFrom: '2026-09-12',
      },
    ],
  },
});

// Los tres programas de un año. Mismos textos que PROGRAMAS_SEO de src/seoData.js: esto es
// lo que WhatsApp, Meta y Google leen de los enlaces /ruta, /base y /circulo.
const DISCLAIMER =
  'Revolución del Dinero ofrece educación financiera general. No damos asesoría sobre productos financieros específicos. Para decisiones sobre inversiones, seguros, superannuation, préstamos o impuestos, consulta a un profesional licenciado en Australia.';

function programaPage({ nombre, path, title, description, individual, pareja, noindex = false }) {
  return page({
    noindex,
    title,
    description,
    path,
    heading: title.replace(' | Revolución del Dinero', ''),
    body: description,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: `${nombre} — Revolución del Dinero`,
      description,
      serviceType: 'Programa de educación financiera en español',
      inLanguage: 'es',
      provider: { '@type': 'Person', name: 'Jonathan González Botero', url: SITE_URL },
      image: [OG_IMAGE],
      offers: [
        {
          '@type': 'Offer',
          name: `${nombre} — Individual`,
          price: String(individual),
          priceCurrency: 'AUD',
          availability: 'https://schema.org/InStock',
          url: `${SITE_URL}${path}`,
        },
        {
          '@type': 'Offer',
          name: `${nombre} — Para dos personas`,
          price: String(pareja),
          priceCurrency: 'AUD',
          availability: 'https://schema.org/InStock',
          url: `${SITE_URL}${path}`,
        },
      ],
      termsOfService: `${SITE_URL}/terminos`,
      disclaimer: DISCLAIMER,
    },
  });
}

const RUTA_HTML = programaPage({
  nombre: 'Ruta del Revolucionario',
  path: '/ruta',
  title: 'Ruta del Revolucionario — El camino completo para ordenar tu plata, online y en español | Revolución del Dinero',
  description:
    'Las 7 etapas de la Ruta del Revolucionario en Skool, con una carpeta nueva cada dos semanas, Q&A mensual en vivo, la comunidad online, las plantillas y el curso «Proyección anual financiera». Un año, a tu ritmo, en español y desde cualquier país. $700 AUD, $1.000 para dos, o 6 cuotas de $126.',
  individual: 700,
  pareja: 1000,
});

const BASE_HTML = programaPage({
  nombre: 'Revolución Base',
  path: '/base',
  title: 'Revolución Base — La Ruta completa, con mentorías grupales y Bootcamp | Revolución del Dinero',
  description:
    'La Ruta del Revolucionario completa, una bienvenida 1:1 con Jonathan González, 12 mentorías grupales con tus números en pantalla, expertos invitados de Australia, 12 noches de Cashflow online, Revolución 360 y tu entrada al Bootcamp Financiero, presencial o en vivo. Un año, en español. $1.000 AUD, $1.500 para dos, o 6 cuotas de $180.',
  individual: 1000,
  pareja: 1500,
  noindex: true, // se vende solo en el Bootcamp
});

// /circulo era el "Círculo Presencial" de $1.000 (hoy Revolución Base, en /base). Desde el
// 26 nov 2026 es el Círculo Privado.
const CIRCULO_HTML = programaPage({
  nombre: 'Círculo Privado',
  path: '/circulo',
  title: 'Círculo Privado — Un año con Jonathan González, uno a uno | Revolución del Dinero',
  description:
    'Todo lo de Revolución Base, más 12 mentorías 1:1 de una hora con Jonathan González, una al mes, la Ruta del Emprendedor, la Libreta Revolución del Dinero y una entrada extra al Bootcamp Financiero. Un año, en español. $3.000 AUD, $4.500 para dos, o 6 cuotas de $540.',
  individual: 3000,
  pareja: 4500,
  noindex: true, // se vende solo en el Bootcamp
});

const CRAWLER_PAGES = {
  '/bootcamp': BOOTCAMP_HTML,
  '/ruta': RUTA_HTML,
  '/base': BASE_HTML,
  '/circulo': CIRCULO_HTML,
};

// /360 en el idioma del navegador (decisión de Jonathan, 14 dic 2026): quien prefiere inglés va a /en/360, salvo que
// ya haya elegido idioma con el selector de la página (cookie rd_lang). Los robots nunca se redirigen: cada versión
// tiene su HTML prerenderizado con hreflang, así Google indexa las dos.
function prefersEnglish(acceptLanguage) {
  if (!acceptLanguage) return false;
  const langs = acceptLanguage
    .split(',')
    .map((part, i) => {
      const [tag, ...params] = part.trim().split(';');
      const q = params.map((x) => x.trim()).find((x) => x.startsWith('q='));
      const weight = q ? Number(q.slice(2)) : 1;
      return { lang: tag.trim().toLowerCase().split('-')[0], weight: Number.isFinite(weight) ? weight : 0, i };
    })
    .sort((a, b) => b.weight - a.weight || a.i - b.i);
  const hit = langs.find((l) => l.weight > 0 && (l.lang === 'es' || l.lang === 'en'));
  return !!hit && hit.lang === 'en';
}

export default function middleware(request) {
  const ua = request.headers.get('user-agent') || '';
  const url = new URL(request.url);
  const { pathname } = url;

  if (pathname === '/360') {
    if (BOT_UA_RE.test(ua)) return; // build/360/index.html ya trae su <head>
    const cookie = request.headers.get('cookie') || '';
    const chose = /(?:^|;\s*)rd_lang=(es|en)/.exec(cookie);
    if (chose ? chose[1] === 'en' : prefersEnglish(request.headers.get('accept-language'))) {
      url.pathname = '/en/360';
      return new Response(null, { status: 307, headers: { location: url.toString(), vary: 'Accept-Language, Cookie' } });
    }
    return;
  }

  if (!BOT_UA_RE.test(ua)) return;

  const html = CRAWLER_PAGES[pathname] || HOME_HTML;

  return new Response(html, {
    status: 200,
    headers: { 'content-type': 'text/html; charset=utf-8' },
  });
}

// Plain-data (CommonJS) module: the single source of truth for per-route SEO
// metadata. It's imported both by React (via webpack/Babel interop) and directly
// by `node scripts/prerender.js`, which can't parse JSX — hence no JSX here.

const SITE_URL = 'https://www.revoluciondeldinero.com';
const DEFAULT_OG_IMAGE = `${SITE_URL}/assets/comunidad-og.jpg`;
const SKOOL_URL = 'https://www.skool.com/revolucion-del-dinero-7029';

const INSTAGRAM_URL = 'https://www.instagram.com/jonathangonzalezbotero/';

const HOME_TITLE = 'Revolución del Dinero: educación financiera en español y la app Revolución 360';
const HOME_DESCRIPTION = 'Educación financiera en español con Jonathan González: Revolución 360, la app para planear tu año financiero con cierres mensuales, y la Ruta del Revolucionario, desde cualquier país.';

// Quién es quién para Google y la IA. Cada ficha tiene un @id y las demás la citan, así se entiende
// que 360 es de Revolución del Dinero y no otra app con un nombre parecido.
const ORG_ID = `${SITE_URL}/#organizacion`;
const PERSONA_ID = `${SITE_URL}/#jonathan`;

const ORGANIZACION = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': ORG_ID,
  name: 'Revolución del Dinero',
  url: SITE_URL,
  logo: `${SITE_URL}/logo512.png`,
  description: 'Educación financiera en español: la app Revolución 360, la Ruta del Revolucionario y eventos presenciales en Australia.',
  founder: { '@id': PERSONA_ID },
  sameAs: [SKOOL_URL],
};

// Solo lo que ya está publicado en el sitio. Un dato nuevo lo confirma Jonathan antes.
const PERSONA = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  '@id': PERSONA_ID,
  name: 'Jonathan González Botero',
  alternateName: 'Jonathan González',
  url: SITE_URL,
  image: `${SITE_URL}/360/jonathan-evento.webp`,
  jobTitle: 'Fundador de Revolución del Dinero',
  description: 'Enseña finanzas personales en español. Ingeniero de software colombiano que vive en Australia.',
  knowsAbout: ['Finanzas personales', 'Educación financiera', 'Presupuesto'],
  worksFor: { '@id': ORG_ID },
  sameAs: [INSTAGRAM_URL],
};

const HOME_JSON_LD = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Revolución del Dinero',
    url: SITE_URL,
    inLanguage: 'es',
    publisher: { '@id': ORG_ID },
  },
  ORGANIZACION,
  PERSONA,
];

const NOT_FOUND_TITLE = 'Página no encontrada | Revolución del Dinero';

const EVENTO_TITLE = 'Taller de Finanzas Personales en Gold Coast · $10 AUD | Revolución del Dinero';
const EVENTO_DESCRIPTION = 'Taller presencial de finanzas personales en español, en el Robina Events Centre, Gold Coast, Australia. Sábado 12 de septiembre de 2026, de 3:00 a 6:30 pm. Entrada $10 AUD e incluye a tu pareja o acompañante. Lo recaudado en entradas se dona a las familias afectadas por el terremoto en Colombia.';

const EVENTO_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'Event',
  name: 'Taller de Finanzas Personales — Revolución del Dinero',
  description: EVENTO_DESCRIPTION,
  startDate: '2026-09-12T15:00:00+10:00',
  endDate: '2026-09-12T18:30:00+10:00',
  doorTime: '2026-09-12T14:30:00+10:00',
  eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
  eventStatus: 'https://schema.org/EventScheduled',
  location: {
    '@type': 'Place',
    name: 'Robina Events Centre',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Robina',
      addressRegion: 'QLD',
      addressCountry: 'AU',
    },
  },
  image: [DEFAULT_OG_IMAGE],
  organizer: {
    '@type': 'Person',
    name: 'Jonathan González Botero',
    url: SITE_URL,
  },
  offers: {
    '@type': 'Offer',
    price: '10',
    priceCurrency: 'AUD',
    availability: 'https://schema.org/InStock',
    url: `${SITE_URL}/evento`,
    validFrom: '2026-01-01',
  },
};

const BOOTCAMP_TITLE = 'Bootcamp Financiero en Gold Coast · Sábado 28 de noviembre de 2026 | Revolución del Dinero';
const BOOTCAMP_DESCRIPTION = 'Un día presencial en español para ordenar tu plata: tus números, tus deudas, tus hábitos y tu proyección del año. Sábado 28 de noviembre de 2026, de 10:00 a 20:00, en Gold Coast, Australia. $250 AUD por persona o $400 AUD para dos, con el curso completo «Proyección anual financiera» incluido.';

// Educación y formación — deliberadamente sin temario publicado. Ver la cabecera de
// src/pages/Bootcamp.js.
const BOOTCAMP_JSON_LD = {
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
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Gold Coast',
      addressRegion: 'QLD',
      addressCountry: 'AU',
    },
  },
  image: [DEFAULT_OG_IMAGE],
  inLanguage: 'es',
  organizer: {
    '@type': 'Person',
    name: 'Jonathan González Botero',
    url: SITE_URL,
  },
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
};

const BOOTCAMP_GRACIAS_TITLE = 'Tu lugar en el Bootcamp está confirmado | Revolución del Dinero';
const BOOTCAMP_GRACIAS_DESCRIPTION = 'Confirmación de compra del Bootcamp Financiero del sábado 28 de noviembre de 2026 en Gold Coast, con el curso «Proyección anual financiera» incluido.';

// Disclaimer legal obligatorio. Va en /terminos y en el JSON-LD de los programas. Jonathan no tiene licencia AFSL en Australia y opera bajo su ABN personal:
// esta línea es la que separa educación financiera general de asesoría sobre productos
// financieros. Se declara una sola vez acá para que no pueda divergir entre páginas, y se
// pinta legible (ver .cir-disclaimer), no gris sobre gris.
const DISCLAIMER_AFSL = 'Revolución del Dinero ofrece educación financiera general. No damos asesoría sobre productos financieros específicos. Para decisiones sobre inversiones, seguros, superannuation, préstamos o impuestos, consulta a un profesional licenciado en Australia.';

// CIRCULO_* describe la página anterior de /circulo (el "Círculo Presencial" de $1.000,
// que hoy es Revolución Base). Solo lo usan src/pages/Circulo.js y CirculoGracias.js, que
// se conservan como referencia y ya no tienen ruta. /circulo es ahora el Círculo Privado:
// ver PROGRAMAS_SEO más abajo.
const CIRCULO_TITLE = 'Círculo Presencial — Un año de acompañamiento financiero en español, en Australia | Revolución del Dinero';
const CIRCULO_DESCRIPTION = 'Un año con Jonathan González y un grupo pequeño de latinos en Australia para ordenar tu plata: grupo privado de WhatsApp, sesiones mensuales en grupo, 4 sesiones uno a uno, el Bootcamp Financiero de noviembre y el evento «Libera tu potencial» de marzo, presenciales e incluidos. $1.000 AUD o 6 cuotas de $180. Todo en español.';

// Se declara como Service y no como Event: es un programa de un año, no una fecha. Sin
// conteo de contenido y sin lenguaje de asesoría sobre productos financieros — ver la
// cabecera de src/pages/Circulo.js.
const CIRCULO_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: 'Círculo Presencial — Revolución del Dinero',
  description: CIRCULO_DESCRIPTION,
  serviceType: 'Programa de educación financiera y acompañamiento en grupo',
  inLanguage: 'es',
  areaServed: {
    '@type': 'Place',
    name: 'Gold Coast, Queensland, Australia',
  },
  provider: {
    '@type': 'Person',
    name: 'Jonathan González Botero',
    url: SITE_URL,
  },
  image: [DEFAULT_OG_IMAGE],
  offers: [
    {
      '@type': 'Offer',
      name: 'Círculo Presencial — Individual',
      price: '1000',
      priceCurrency: 'AUD',
      availability: 'https://schema.org/InStock',
      url: `${SITE_URL}/circulo`,
    },
    {
      '@type': 'Offer',
      name: 'Círculo Presencial — Para dos personas',
      price: '1500',
      priceCurrency: 'AUD',
      availability: 'https://schema.org/InStock',
      url: `${SITE_URL}/circulo`,
    },
  ],
  termsOfService: `${SITE_URL}/terminos`,
  disclaimer: DISCLAIMER_AFSL,
};

const CIRCULO_GRACIAS_TITLE = 'Ya estás en el Círculo Presencial | Revolución del Dinero';
const CIRCULO_GRACIAS_DESCRIPTION = 'Confirmación de tu entrada al Círculo Presencial de Revolución del Dinero, con tu plan de pago, el enlace para agendar tu primera sesión uno a uno y la fecha del Bootcamp Financiero incluido.';

// --- Los tres programas de un año (/ruta, /base, /circulo) -------------------------------
//
// Qué incluye cada uno sale de src/config/programas.js; acá va solo lo que leen Google,
// WhatsApp y Meta. Se declaran como Service: son programas de un año, no una fecha. El
// mismo texto sale en el HTML de cada página (scripts/prerender.js).
function programaJsonLd({ nombre, path, description, individual, pareja }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: `${nombre} — Revolución del Dinero`,
    description,
    serviceType: 'Programa de educación financiera en español',
    inLanguage: 'es',
    provider: {
      '@type': 'Person',
      name: 'Jonathan González Botero',
      url: SITE_URL,
    },
    image: [DEFAULT_OG_IMAGE],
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
    disclaimer: DISCLAIMER_AFSL,
  };
}

const RUTA_DESCRIPTION = 'Las 7 etapas de la Ruta del Revolucionario en Skool, con una carpeta nueva cada dos semanas, Q&A mensual en vivo, la comunidad online, las plantillas y el curso «Proyección anual financiera». Un año, a tu ritmo, en español y desde cualquier país. $700 AUD, $1.000 para dos, o 6 cuotas de $126.';
const BASE_DESCRIPTION = 'La Ruta del Revolucionario completa, una bienvenida 1:1 con Jonathan González, 12 mentorías grupales con tus números en pantalla, expertos invitados de Australia, 12 noches de Cashflow online, Revolución 360 y tu entrada al Bootcamp Financiero, presencial o en vivo. Un año, en español. $1.000 AUD, $1.500 para dos, o 6 cuotas de $180.';
const PRIVADO_DESCRIPTION = 'Todo lo de Revolución Base, más 12 mentorías 1:1 de una hora con Jonathan González, una al mes, la Ruta del Emprendedor, la Libreta Revolución del Dinero y una entrada extra al Bootcamp Financiero. Un año, en español. $3.000 AUD, $4.500 para dos, o 6 cuotas de $540.';

const PROGRAMAS_SEO = {
  ruta: {
    title: 'Ruta del Revolucionario — El camino completo para ordenar tu plata, online y en español | Revolución del Dinero',
    description: RUTA_DESCRIPTION,
    jsonLd: programaJsonLd({ nombre: 'Ruta del Revolucionario', path: '/ruta', description: RUTA_DESCRIPTION, individual: 700, pareja: 1000 }),
  },
  base: {
    title: 'Revolución Base — La Ruta completa, con mentorías grupales y Bootcamp | Revolución del Dinero',
    description: BASE_DESCRIPTION,
    jsonLd: programaJsonLd({ nombre: 'Revolución Base', path: '/base', description: BASE_DESCRIPTION, individual: 1000, pareja: 1500 }),
  },
  privado: {
    title: 'Círculo Privado — Un año con Jonathan González, uno a uno | Revolución del Dinero',
    description: PRIVADO_DESCRIPTION,
    jsonLd: programaJsonLd({ nombre: 'Círculo Privado', path: '/circulo', description: PRIVADO_DESCRIPTION, individual: 3000, pareja: 4500 }),
  },
};

// /360 — Revolución 360, la app.
const R360_TITLE = 'Revolución 360: planea tu año financiero con cierres mensuales | Revolución del Dinero';
// Imagen para compartir: escena hecha en Higgsfield + captura de Inicio + logo (1200x630).
// 15 dic 2026: una por idioma, con el titular nuevo. Nombre nuevo para que WhatsApp y Facebook no muestren la vieja guardada.
const R360_OG_IMAGE = `${SITE_URL}/360/og-360-es.jpg`;
const R360_OG_IMAGE_EN = `${SITE_URL}/360/og-360-en.jpg`;
const R360_DESCRIPTION = 'Tu plan del año, tus metas, tus deudas y tus inversiones en una sola app, en español y sin conectar tu banco. US$1 el primer mes; después US$8 al mes o US$80 al año.';
// /en/360 — la misma página en inglés (14 dic 2026). Mismo precio. hreflang une las dos versiones para Google.
const R360_EN_TITLE = 'Revolución 360: plan your money for the year with monthly reviews | Revolución del Dinero';
const R360_EN_DESCRIPTION = 'Your yearly plan, goals, debts and investments in one app, in English or Spanish, without connecting your bank. US$1 for the first month, then US$8 a month or US$80 a year.';
const R360_ALTERNATES = [
  { lang: 'es', path: '/360' },
  { lang: 'en', path: '/en/360' },
  { lang: 'x-default', path: '/360' },
];
// Sin calificaciones ni número de usuarios: todavía no hay datos reales que declarar.
function r360JsonLd({ path, description, inLanguage }) {
  const oferta = (name, price) => ({ '@type': 'Offer', name, price, priceCurrency: 'USD', url: `${SITE_URL}${path}` });
  const en = inLanguage === 'en';
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      '@id': `${SITE_URL}/360#app`,
      name: 'Revolución 360',
      alternateName: en ? 'Revolución 360 by Revolución del Dinero' : 'Revolución 360 de Revolución del Dinero',
      url: `${SITE_URL}${path}`,
      image: `${SITE_URL}/360/og-360-${inLanguage}.jpg`,
      screenshot: `${SITE_URL}/360/${en ? 'en/' : ''}m-inicio.webp`,
      description,
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'Web',
      inLanguage: ['es', 'en'],
      offers: en
        ? [oferta('First month', '1'), oferta('Monthly', '8'), oferta('Yearly', '80')]
        : [oferta('Primer mes', '1'), oferta('Mensual', '8'), oferta('Anual', '80')],
      publisher: { '@id': ORG_ID },
    },
    ORGANIZACION,
  ];
}
const R360_SEO = {
  es: { title: R360_TITLE, description: R360_DESCRIPTION, ogLocale: 'es_AU', image: R360_OG_IMAGE, jsonLd: r360JsonLd({ path: '/360', description: R360_DESCRIPTION, inLanguage: 'es' }) },
  en: { title: R360_EN_TITLE, description: R360_EN_DESCRIPTION, ogLocale: 'en_US', image: R360_OG_IMAGE_EN, jsonLd: r360JsonLd({ path: '/en/360', description: R360_EN_DESCRIPTION, inLanguage: 'en' }) },
};

const TERMINOS_TITLE = 'Términos y política de reembolso | Revolución del Dinero';
const TERMINOS_DESCRIPTION = 'Términos de compra y política de reembolso de los programas y eventos presenciales de Revolución del Dinero, en lenguaje llano.';

// Cada página pública: scripts/prerender.js escribe su HTML completo y, si no es noindex ni
// fueraDelMapa, la pone en el sitemap. Necesita también su rewrite en vercel.json.
const ROUTES = [
  {
    path: '/',
    outputFile: 'index.html',
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    image: DEFAULT_OG_IMAGE,
    jsonLd: HOME_JSON_LD,
  },
  {
    path: '/bootcamp',
    fueraDelMapa: true, // el Bootcamp del 28 de noviembre de 2026 ya pasó
    outputFile: 'bootcamp/index.html',
    title: BOOTCAMP_TITLE,
    description: BOOTCAMP_DESCRIPTION,
    image: DEFAULT_OG_IMAGE,
    jsonLd: BOOTCAMP_JSON_LD,
  },
  {
    path: '/360',
    outputFile: '360/index.html',
    title: R360_TITLE,
    description: R360_DESCRIPTION,
    image: R360_OG_IMAGE,
    jsonLd: R360_SEO.es.jsonLd,
    alternates: R360_ALTERNATES,
  },
  {
    path: '/en/360',
    outputFile: 'en/360/index.html',
    title: R360_EN_TITLE,
    description: R360_EN_DESCRIPTION,
    image: R360_OG_IMAGE_EN,
    ogLocale: 'en_US',
    htmlLang: 'en',
    jsonLd: R360_SEO.en.jsonLd,
    alternates: R360_ALTERNATES,
  },
  {
    path: '/ruta',
    outputFile: 'ruta/index.html',
    title: PROGRAMAS_SEO.ruta.title,
    description: PROGRAMAS_SEO.ruta.description,
    image: DEFAULT_OG_IMAGE,
    jsonLd: PROGRAMAS_SEO.ruta.jsonLd,
  },
  {
    path: '/base',
    outputFile: 'base/index.html',
    noindex: true,
    title: PROGRAMAS_SEO.base.title,
    description: PROGRAMAS_SEO.base.description,
    image: DEFAULT_OG_IMAGE,
    jsonLd: PROGRAMAS_SEO.base.jsonLd,
  },
  {
    path: '/circulo',
    outputFile: 'circulo/index.html',
    noindex: true,
    title: PROGRAMAS_SEO.privado.title,
    description: PROGRAMAS_SEO.privado.description,
    image: DEFAULT_OG_IMAGE,
    jsonLd: PROGRAMAS_SEO.privado.jsonLd,
  },
  {
    path: '/terminos',
    outputFile: 'terminos/index.html',
    title: TERMINOS_TITLE,
    description: TERMINOS_DESCRIPTION,
    image: DEFAULT_OG_IMAGE,
  },
];

module.exports = {
  SITE_URL,
  DEFAULT_OG_IMAGE,
  SKOOL_URL,
  INSTAGRAM_URL,
  NOT_FOUND_TITLE,
  HOME_TITLE,
  HOME_DESCRIPTION,
  HOME_JSON_LD,
  EVENTO_TITLE,
  EVENTO_DESCRIPTION,
  EVENTO_JSON_LD,
  BOOTCAMP_TITLE,
  BOOTCAMP_DESCRIPTION,
  BOOTCAMP_JSON_LD,
  BOOTCAMP_GRACIAS_TITLE,
  BOOTCAMP_GRACIAS_DESCRIPTION,
  CIRCULO_TITLE,
  CIRCULO_DESCRIPTION,
  CIRCULO_JSON_LD,
  CIRCULO_GRACIAS_TITLE,
  CIRCULO_GRACIAS_DESCRIPTION,
  PROGRAMAS_SEO,
  R360_TITLE,
  R360_DESCRIPTION,
  R360_SEO,
  R360_OG_IMAGE,
  DISCLAIMER_AFSL,
  TERMINOS_TITLE,
  TERMINOS_DESCRIPTION,
  ROUTES,
};

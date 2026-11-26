// Single source of truth de los tres programas de un año que se venden desde el Bootcamp
// del 28 de noviembre de 2026.
//
//   Ruta del Revolucionario  →  /ruta      $700 / $1.000
//   Revolución Base          →  /base      $1.000 / $1.500
//   Círculo Privado          →  /circulo   $3.000 / $4.500
//
// Qué incluye cada uno sale de las fichas de claude/estado-del-negocio.md (26 nov 2026).
// Los niveles NO se arman sumando: ver «Qué incluye cada nivel» más abajo.
//
// `publico`: si el programa se muestra en la home, el menú, el pie y el sitemap. Base y
// el Círculo Privado se venden solo en el Bootcamp (decisión de Jonathan, 26 nov 2026):
// sus páginas funcionan para el QR de la sala, pero no se enlazan y llevan noindex.
//
// El espejo del servidor es api/_lib/programas.js (price IDs, importes en centavos y
// tags). Si cambia un importe, cambia en los dos.

export const NUMERO_CUOTAS = 6;
export const RECARGO_CUOTAS_PCT = 8;

export const CURSO_PROYECCION = 'Proyección anual financiera';

// PAGO ÚNICO: lleva la comisión de la pasarela encima del precio anunciado, igual que el
// resto del sitio. CUOTAS: 8% de recargo por financiar, que ya cubre la comisión.
const precio = (anunciado, cobro, mensual) => ({
  unico: { anunciado, cobro },
  cuotas: { mensual, numero: NUMERO_CUOTAS, total: mensual * NUMERO_CUOTAS },
});

// --- Qué incluye cada nivel -------------------------------------------------------------
//
// Fuente: claude/estado-del-negocio.md → «Qué incluye cada producto — fichas» (26 nov
// 2026) y el copy de «Producto único» de claude/creativo-y-contenido.md. NO se arma
// sumando niveles: la Ruta tiene cosas que Base no tiene (el Q&A mensual, el bono de 3
// meses de Revolución 360) y no tiene cosas que Base sí (WhatsApp, 1:1). Cada nivel lleva
// su lista completa.
//
// `estrella: true` = exclusivo del Círculo Privado (la página le pone la etiqueta).

const ETAPAS = {
  titulo: 'Las 7 etapas de la Ruta del Revolucionario',
  texto: 'De Despertar a Círculo del Mentor, en Skool. Las primeras etapas ya están publicadas y cada dos semanas sale una carpeta nueva: vas a avanzar a tu ritmo, a la hora que te sirva.',
};

const PROYECCION = {
  titulo: `El curso «${CURSO_PROYECCION}»`,
  texto: 'El Excel de tu año completo, con su video paso a paso: tus ingresos, tus gastos, tus deudas y tus metas a doce meses.',
};

const INCLUYE_RUTA = [
  ETAPAS,
  {
    titulo: 'Q&A mensual en vivo',
    texto: 'Una vez al mes me traes tus dudas del contenido y las resolvemos juntos.',
  },
  {
    titulo: 'La comunidad online en Skool',
    texto: 'Gente que habla tu idioma y va por el mismo camino. Ahí vas a poder preguntar sin pena.',
  },
  {
    titulo: 'Las plantillas',
    texto: 'Ponle precio a tu sueño, Estado Financiero y el sistema de frascos, para que sepas por dónde empezar.',
  },
  PROYECCION,
  {
    titulo: 'Biblioteca de Q&A',
    texto: 'Todas las sesiones en vivo quedan grabadas. Si no puedes a esa hora, la ves después.',
  },
  {
    titulo: 'Bono de 48 horas: 3 meses de Revolución 360',
    texto: 'La app para tener tus ahorros, tus deudas y tus metas en un solo lugar. Te la llevas si entras en las primeras 48 horas.',
  },
];

// Lo de Revolución Base que también recibe el Círculo Privado. El bono de 48 horas va
// aparte porque el Círculo no lo lleva.
const INCLUYE_BASE_COMUN = [
  {
    titulo: 'Tu bienvenida 1:1 con Jonathan',
    texto: 'Una sesión conmigo para mirar tus números reales y definir por dónde empiezas.',
  },
  { ...ETAPAS, titulo: 'La Ruta del Revolucionario completa: las 7 etapas' },
  PROYECCION,
  {
    titulo: '12 mentorías grupales en vivo: Tu Proyección en pantalla',
    texto: 'Una al mes. Ponemos tus números en pantalla y vemos qué haces tú, aquí, en Australia: tu super, tus impuestos, tu primera casa.',
  },
  {
    titulo: 'Expertos invitados de Australia',
    texto: 'Super, impuestos, primera casa, offset: gente que sabe de cada tema, invitada a enseñarle al grupo.',
  },
  {
    titulo: '12 noches de Cashflow online',
    texto: 'Una al mes, todos al tiempo: el juego de Kiyosaki, para practicar decisiones de plata sin arriesgar la tuya.',
  },
  {
    titulo: 'La comunidad y el grupo de WhatsApp',
    texto: 'Gente que habla tu idioma y va en lo mismo que tú, en Skool y en WhatsApp.',
  },
  {
    titulo: 'Biblioteca de sesiones en vivo',
    texto: 'Las sesiones quedan guardadas: si después del turno no llegaste, la ves cuando puedas.',
  },
  {
    titulo: 'Revolución 360, gratis',
    texto: 'La app para tener toda tu plata en un solo lugar, incluida todo el año.',
  },
  {
    titulo: 'Tu entrada al Bootcamp Financiero',
    texto: 'Presencial o en vivo online; no se entrega grabado. Si entras el día del Bootcamp, ese día ya es tu entrada.',
  },
];

const BONO_BASE = {
  titulo: 'Bono de 48 horas: «Empieza tu idea de negocio»',
  texto: 'El curso para darle forma a tu idea de negocio, que se vende aparte en US$200. Te lo llevas si entras en las primeras 48 horas.',
};

const INCLUYE_PRIVADO = [
  {
    titulo: '12 mentorías 1:1 con Jonathan, de una hora',
    texto: 'Una al mes, tú y yo solos, con tus números, para decidir el siguiente paso de tu plan. La que no se usa se pierde: no se acumula.',
    estrella: true,
  },
  {
    titulo: 'La Ruta del Emprendedor',
    texto: 'Con «Empieza tu idea de negocio» y «Finanzas para emprendedores», para montar tu negocio con los números en orden.',
    estrella: true,
  },
  {
    titulo: 'La Ruta del Inversionista, cuando exista',
    texto: 'Para pasar de tu primer portafolio a uno que entiendes y sabes hacer crecer. Entra a tu año apenas se publique.',
    estrella: true,
  },
  {
    titulo: 'La Libreta Revolución del Dinero',
    texto: 'Personalizada y exclusiva de este nivel, para llevar tu año por escrito.',
    estrella: true,
  },
  {
    titulo: 'Una entrada extra al Bootcamp Financiero',
    texto: 'Para que traigas a quien tú quieras.',
    estrella: true,
  },
];

// --- Los tres programas -----------------------------------------------------------------

export const PROGRAMAS = {
  ruta: {
    id: 'ruta',
    oferta: 'ruta-del-revolucionario',
    path: '/ruta',
    nombre: 'Ruta del Revolucionario',
    nombreCorto: 'la Ruta',
    cta: 'Quiero entrar a la Ruta',
    publico: true,
    badge: 'Un año · Online, desde cualquier país',
    titular: <>El camino completo para ordenar tu plata, <span className="bc-ital">a tu ritmo.</span></>,
    lead: 'Vas a recorrer las 7 etapas de la Ruta en Skool, a tu ritmo, con una carpeta nueva cada dos semanas. Y una vez al mes me traes tus preguntas en vivo.',
    resumen: 'El contenido completo, a tu ritmo.',
    paraQuien: 'Para ti si quieres el paso a paso y prefieres avanzar por tu cuenta.',
    seguimiento: 'Q&A mensual en vivo',
    renovacion: 'Si quieres seguir, renuevas por 3 años al mismo precio que pagaste al entrar.',
    precios: {
      individual: precio(700, 713, 126),
      pareja: precio(1000, 1018, 180),
    },
    priceIds: {
      individual: {
        unico: process.env.REACT_APP_STRIPE_PRICE_RUTA_INDIVIDUAL,
        cuotas: process.env.REACT_APP_STRIPE_PRICE_RUTA_INDIVIDUAL_CUOTAS,
      },
      pareja: {
        unico: process.env.REACT_APP_STRIPE_PRICE_RUTA_PAREJA,
        cuotas: process.env.REACT_APP_STRIPE_PRICE_RUTA_PAREJA_CUOTAS,
      },
    },
    incluye: INCLUYE_RUTA,
    // La Ruta no tiene sesiones 1:1: su página de gracias no lleva el link de Calendly.
    agendaEnGracias: false,
  },

  base: {
    id: 'base',
    oferta: 'revolucion-base',
    path: '/base',
    nombre: 'Revolución Base',
    nombreCorto: 'Revolución Base',
    cta: 'Quiero entrar a Revolución Base',
    publico: false,
    badge: 'Un año · Online + Bootcamp',
    titular: <>La Ruta completa, <span className="bc-ital">y un grupo que no te deja soltarla.</span></>,
    lead: 'La Ruta completa, tu bienvenida 1:1 conmigo, 12 mentorías grupales con tus números en pantalla, 12 noches de Cashflow y tu Bootcamp Financiero.',
    resumen: 'El contenido, más el grupo y las mentorías.',
    paraQuien: 'Para ti si sabes que solo no lo vas a terminar.',
    seguimiento: 'Bienvenida 1:1 + 12 mentorías grupales + WhatsApp',
    renovacion: 'Si quieres seguir, renuevas por 3 años al mismo precio que pagaste al entrar.',
    precios: {
      individual: precio(1000, 1018, 180),
      pareja: precio(1500, 1527, 270),
    },
    // Revolución Base es el mismo producto de Stripe que antes se vendía en /circulo como
    // "Círculo Presencial", así que acepta las variables que ya están en Vercel.
    priceIds: {
      individual: {
        unico: process.env.REACT_APP_STRIPE_PRICE_BASE_INDIVIDUAL || process.env.REACT_APP_STRIPE_PRICE_CIRCULO_INDIVIDUAL,
        cuotas: process.env.REACT_APP_STRIPE_PRICE_BASE_INDIVIDUAL_CUOTAS || process.env.REACT_APP_STRIPE_PRICE_CIRCULO_INDIVIDUAL_CUOTAS,
      },
      pareja: {
        unico: process.env.REACT_APP_STRIPE_PRICE_BASE_PAREJA || process.env.REACT_APP_STRIPE_PRICE_CIRCULO_PAREJA,
        cuotas: process.env.REACT_APP_STRIPE_PRICE_BASE_PAREJA_CUOTAS || process.env.REACT_APP_STRIPE_PRICE_CIRCULO_PAREJA_CUOTAS,
      },
    },
    incluye: [...INCLUYE_BASE_COMUN, BONO_BASE],
    // Calendly en gracias: para agendar la bienvenida 1:1.
    agendaEnGracias: true,
  },

  privado: {
    id: 'privado',
    oferta: 'circulo-privado',
    path: '/circulo',
    nombre: 'Círculo Privado',
    nombreCorto: 'el Círculo Privado',
    cta: 'Quiero entrar al Círculo Privado',
    publico: false,
    badge: 'Un año · Con Jonathan, uno a uno',
    titular: <>Un año conmigo, <span className="bc-ital">uno a uno.</span></>,
    lead: 'Todo lo de Revolución Base, y una hora conmigo cada mes: tú y yo solos, con tus números, para que tu plan sea solo tuyo.',
    resumen: 'Todo lo anterior, más Jonathan uno a uno.',
    paraQuien: 'Para ti si quieres que alguien se siente contigo a mirar tus números.',
    seguimiento: 'Todo Base + 12 mentorías 1:1 de una hora',
    renovacion: 'Si quieres seguir, renuevas por 3 años por $5.000.',
    precios: {
      individual: precio(3000, 3054, 540),
      pareja: precio(4500, 4580, 810),
    },
    // Variables NUEVAS (PRIVADO, no CIRCULO): las REACT_APP_STRIPE_PRICE_CIRCULO_* que ya
    // existen apuntan a los precios de $1.000 de Revolución Base.
    priceIds: {
      individual: {
        unico: process.env.REACT_APP_STRIPE_PRICE_PRIVADO_INDIVIDUAL,
        cuotas: process.env.REACT_APP_STRIPE_PRICE_PRIVADO_INDIVIDUAL_CUOTAS,
      },
      pareja: {
        unico: process.env.REACT_APP_STRIPE_PRICE_PRIVADO_PAREJA,
        cuotas: process.env.REACT_APP_STRIPE_PRICE_PRIVADO_PAREJA_CUOTAS,
      },
    },
    incluye: [...INCLUYE_BASE_COMUN, ...INCLUYE_PRIVADO],
    agendaEnGracias: true,
  },
};

// El orden de la escalera, de menor a mayor. Lo usan la comparación entre programas de
// cada página y las tarjetas de la home.
export const ESCALERA = ['ruta', 'base', 'privado'];

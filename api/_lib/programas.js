// Los tres programas de un año que se venden desde el Bootcamp del 28 de noviembre de
// 2026: Ruta del Revolucionario, Revolución Base y Círculo Privado.
//
// Este archivo es la autoridad del SERVIDOR: qué precio de Stripe corresponde a cada
// combinación, cuánto tiene que valer ese precio y qué tags lleva cada programa en
// Revolución 360. El espejo para el navegador es src/config/programas.js — si cambia un
// importe hay que cambiarlo en los dos.
//
// `oferta` es el valor de `metadata.oferta` de la Stripe Checkout Session. Es el mismo
// que ya llevan los 12 payment links creados en Stripe el 25 de noviembre (los QR de la
// sala), así que api/stripe-webhook.js trata igual una compra hecha desde la página y una
// hecha desde un QR.
//
// `tier` es 'individual' o 'pareja' y `plan` es 'unico' o 'cuotas': también los mismos
// valores que la metadata de los payment links.

const NUMERO_CUOTAS = 6;

// Los importes van en centavos, como los devuelve Stripe. api/create-programa-checkout.js
// comprueba que el precio configurado en la variable de entorno valga exactamente esto
// antes de abrir el pago: una variable mal pegada en Vercel no puede terminar cobrando el
// importe de otro programa.
const PROGRAMAS = {
  ruta: {
    id: 'ruta',
    oferta: 'ruta-del-revolucionario',
    nombre: 'Ruta del Revolucionario',
    path: '/ruta',
    tagPago: 'ruta-revolucionario',
    tagNoPago: 'ruta-revolucionario-no-pago',
    precios: {
      individual: {
        unico: { env: ['REACT_APP_STRIPE_PRICE_RUTA_INDIVIDUAL'], centavos: 71300 },
        cuotas: { env: ['REACT_APP_STRIPE_PRICE_RUTA_INDIVIDUAL_CUOTAS'], centavos: 12600 },
      },
      pareja: {
        unico: { env: ['REACT_APP_STRIPE_PRICE_RUTA_PAREJA'], centavos: 101800 },
        cuotas: { env: ['REACT_APP_STRIPE_PRICE_RUTA_PAREJA_CUOTAS'], centavos: 18000 },
      },
    },
  },
  base: {
    id: 'base',
    oferta: 'revolucion-base',
    nombre: 'Revolución Base',
    path: '/base',
    tagPago: 'revolucion-base',
    tagNoPago: 'revolucion-base-no-pago',
    // Revolución Base es el producto de Stripe que antes se vendía en /circulo como
    // "Círculo Presencial": mismos cuatro precios. Por eso acepta también las variables
    // REACT_APP_STRIPE_PRICE_CIRCULO_* que ya están puestas en Vercel, y no hace falta
    // configurar nada nuevo para este programa.
    precios: {
      individual: {
        unico: { env: ['REACT_APP_STRIPE_PRICE_BASE_INDIVIDUAL', 'REACT_APP_STRIPE_PRICE_CIRCULO_INDIVIDUAL'], centavos: 101800 },
        cuotas: { env: ['REACT_APP_STRIPE_PRICE_BASE_INDIVIDUAL_CUOTAS', 'REACT_APP_STRIPE_PRICE_CIRCULO_INDIVIDUAL_CUOTAS'], centavos: 18000 },
      },
      pareja: {
        unico: { env: ['REACT_APP_STRIPE_PRICE_BASE_PAREJA', 'REACT_APP_STRIPE_PRICE_CIRCULO_PAREJA'], centavos: 152700 },
        cuotas: { env: ['REACT_APP_STRIPE_PRICE_BASE_PAREJA_CUOTAS', 'REACT_APP_STRIPE_PRICE_CIRCULO_PAREJA_CUOTAS'], centavos: 27000 },
      },
    },
  },
  privado: {
    id: 'privado',
    oferta: 'circulo-privado',
    nombre: 'Círculo Privado',
    path: '/circulo',
    tagPago: 'circulo-privado',
    tagNoPago: 'circulo-privado-no-pago',
    // Variables NUEVAS a propósito (PRIVADO, no CIRCULO): las REACT_APP_STRIPE_PRICE_CIRCULO_*
    // que ya existen en Vercel apuntan a los precios de $1.000 de Revolución Base. Si esta
    // página las reutilizara, anunciaría $3.000 y cobraría $1.018.
    precios: {
      individual: {
        unico: { env: ['REACT_APP_STRIPE_PRICE_PRIVADO_INDIVIDUAL'], centavos: 305400 },
        cuotas: { env: ['REACT_APP_STRIPE_PRICE_PRIVADO_INDIVIDUAL_CUOTAS'], centavos: 54000 },
      },
      pareja: {
        unico: { env: ['REACT_APP_STRIPE_PRICE_PRIVADO_PAREJA'], centavos: 458000 },
        cuotas: { env: ['REACT_APP_STRIPE_PRICE_PRIVADO_PAREJA_CUOTAS'], centavos: 81000 },
      },
    },
  },
};

// El tag que dispara en Revolución 360 el correo de bienvenida con el acceso a Skool. Los tres
// programas incluyen Skool, así que los tres lo llevan — pero SOLO cuando Stripe confirma
// el pago (ver _lib/programaRegistration.js), nunca al llenar el formulario.
const TAG_ACCESO = 'acceso-comunidad';

function programaPorId(id) {
  return Object.prototype.hasOwnProperty.call(PROGRAMAS, id) ? PROGRAMAS[id] : null;
}

function programaPorOferta(oferta) {
  return Object.values(PROGRAMAS).find((p) => p.oferta === oferta) || null;
}

// Devuelve { priceId, centavos, variables } para una combinación, o null si la
// combinación no existe. `priceId` viene vacío si ninguna de las variables está puesta.
function precioDe(programa, tier, plan) {
  const def = programa?.precios?.[tier]?.[plan];
  if (!def) return null;
  const variable = def.env.find((name) => process.env[name]);
  return {
    priceId: variable ? process.env[variable].trim() : '',
    centavos: def.centavos,
    variables: def.env,
  };
}

module.exports = { PROGRAMAS, NUMERO_CUOTAS, TAG_ACCESO, programaPorId, programaPorOferta, precioDe };

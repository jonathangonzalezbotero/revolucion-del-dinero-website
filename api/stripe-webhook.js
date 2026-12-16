const Stripe = require('stripe');
const { syncPaidBootcampSession } = require('./_lib/bootcampRegistration');
const { syncPaidTallerSession } = require('./_lib/tallerRegistration');
const { syncPaidProgramaSession } = require('./_lib/programaRegistration');
const { programaPorOferta } = require('./_lib/programas');
const { cancelAtTrasCuotas } = require('./_lib/planCuotas');

// Cuántas mensualidades se cobran en el plan en cuotas. Tiene que coincidir con
// NUMERO_CUOTAS de src/config/programas.js (y de src/config/circulo.js), que es lo que
// anuncian las páginas.
const NUMERO_CUOTAS = 6;

// La fuente de verdad de "esta persona pagó". Solo acá se ponen las etiquetas de comprador en
// Revolución 360, incluida la que manda el acceso a Skool.
//
// Vercel auto-parses JSON bodies by default, but Stripe signature verification requires
// the exact raw bytes that were sent, so body parsing is disabled below and the raw
// buffer is read manually.
module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const stripeSecret = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripeSecret || !webhookSecret) {
    console.error('Missing STRIPE_SECRET_KEY or STRIPE_WEBHOOK_SECRET');
    return res.status(500).json({ error: 'Stripe webhook not configured.' });
  }

  const stripe = new Stripe(stripeSecret);

  let event;
  try {
    const rawBody = await buffer(req);
    event = stripe.webhooks.constructEvent(rawBody, req.headers['stripe-signature'], webhookSecret);
  } catch (err) {
    console.error('Stripe webhook signature verification failed', err.message);
    return res.status(400).json({ error: `Webhook signature verification failed: ${err.message}` });
  }

  if (event.type !== 'checkout.session.completed') {
    return res.status(200).json({ received: true });
  }

  const session = event.data.object;

  // Una cuenta de Stripe, varios productos: la sesión se enruta por `metadata.oferta`. La llevan las
  // páginas (/bootcamp, /evento, /ruta, /base, /circulo) y los payment links de los QR. Una sesión sin oferta
  // conocida (p. ej. la suscripción de la app) no es de este sitio y se ignora.
  const oferta = session.metadata?.oferta;
  const programa = programaPorOferta(oferta);

  // Si 360 no guardó la compra se le responde 500 a Stripe, que reintenta durante días: no hay otro
  // lugar donde quede y de ahí sale el acceso a Skool. Repetir el envío no duplica nada.
  let reintentar = false;
  try {
    let result = null;
    if (oferta === 'bootcamp') result = await syncPaidBootcampSession(session);
    else if (oferta === 'taller') result = await syncPaidTallerSession(session);
    else if (programa) result = await syncPaidProgramaSession(session, programa);
    if (result && !result.synced) console.error('stripe-webhook: sesión sin registrar en 360:', result.reason, session.id);
  } catch (err) {
    reintentar = !err.permanente;
    console.error('stripe-webhook: 360 no guardó la sesión', session.id, err.message);
  }

  // El plan en cuotas del Círculo es una suscripción mensual que TIENE que apagarse sola
  // al sexto cobro. Stripe Checkout no acepta `cancel_at` al crear la sesión, así que se
  // fija acá, en cuanto la suscripción existe.
  //
  // Esto no se puede dejar para después: una suscripción sin `cancel_at` cobra el séptimo
  // mes, el octavo y el noveno. Es un cargo no autorizado a alguien que pagó $1.000 —
  // disputa y reputación. Va después del envío a 360 y en su propio try, para que un
  // fallo de 360 no impida programar la cancelación ni al revés.
  //
  // Vale para el Círculo Presencial (la página anterior de /circulo) y para los tres
  // programas nuevos, vengan de la página o de un QR: una suscripción creada desde un
  // payment link tampoco trae fecha de fin.
  const esPlanEnCuotas = oferta === 'circulo-presencial' || Boolean(programa);
  if (esPlanEnCuotas && session.mode === 'subscription' && session.subscription) {
    try {
      await programarFinDeCuotas(stripe, session.subscription, session.metadata);
    } catch (err) {
      // Se registra con prefijo identificable y con el ID de la suscripción, porque esto
      // hay que arreglarlo a mano en el dashboard si falla. No se le devuelve error a
      // Stripe: el pago ya entró y un reintento no cambiaría nada.
      console.error(
        'stripe-webhook: NO SE PUDO PROGRAMAR EL FIN DE LAS CUOTAS — fíjalo a mano en Stripe para la suscripción',
        session.subscription,
        err,
      );
    }
  }

  if (reintentar) return res.status(500).json({ error: 'No se pudo registrar la compra en 360.' });
  return res.status(200).json({ received: true });
};

// Fija `cancel_at` para que se cobren exactamente NUMERO_CUOTAS mensualidades y la
// suscripción se apague sola. El ancla es `billing_cycle_anchor` (la fecha real sobre la
// que Stripe calcula los cobros), no `created`, que puede diferir.
//
// Idempotente: si la suscripción ya trae un `cancel_at`, no se toca. Stripe puede reenviar
// el mismo evento, y reescribirlo no aportaría nada.
//
// De paso copia la metadata de la sesión a la suscripción cuando esta viene vacía, que es
// lo que pasa con los payment links: así en el dashboard se ve a qué programa pertenece.
async function programarFinDeCuotas(stripe, subscriptionId, sessionMetadata) {
  const sub = await stripe.subscriptions.retrieve(subscriptionId);

  if (sub.cancel_at) {
    console.log('stripe-webhook: la suscripción ya tenía cancel_at, no se toca', subscriptionId, sub.cancel_at);
    return;
  }

  const anchor = sub.billing_cycle_anchor || sub.start_date || sub.created;
  const cancelAt = cancelAtTrasCuotas(anchor, NUMERO_CUOTAS);

  const sinMetadata = !sub.metadata?.oferta && sessionMetadata?.oferta;
  await stripe.subscriptions.update(subscriptionId, {
    cancel_at: cancelAt,
    ...(sinMetadata ? { metadata: sessionMetadata } : {}),
  });

  console.log(
    `stripe-webhook: cuotas programadas — ${NUMERO_CUOTAS} cobros, suscripción ${subscriptionId}`,
    `se apaga el ${new Date(cancelAt * 1000).toISOString()}`,
  );
}

module.exports.config = { api: { bodyParser: false } };

async function buffer(readable) {
  const chunks = [];
  for await (const chunk of readable) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks);
}

const Stripe = require('stripe');
const { codigoDeCookie } = require('./_lib/referido');
const { programaPorId, precioDe } = require('./_lib/programas');
const {
  isTrustedOrigin,
  isSubmittedTooFast,
  isPlausibleEmail,
  isPlausiblePhone,
  isPlausibleName,
  isRateLimited,
  clientIp,
} = require('./_lib/antiSpam');

// Mismo criterio que api/create-bootcamp-checkout.js: por IP y generoso.
const IP_LIMIT = { max: 10, windowMs: 10 * 60 * 1000 };

// Un solo endpoint de checkout para los tres programas de un año: Ruta del Revolucionario
// (/ruta), Revolución Base (/base) y Círculo Privado (/circulo). Calca la estructura de
// api/create-circulo-checkout.js, que se conserva para las pestañas viejas que sigan
// abiertas con la página anterior.
//
// El navegador manda `programa`, `tier` y `plan`. NUNCA un price ID ni un importe: el
// precio se resuelve acá desde las variables de entorno, y además se comprueba contra
// Stripe que ese precio valga lo que la página anuncia. Si no coincide, no se cobra.
//
// La metadata usa los mismos nombres que el resto del sitio (nombre, tel, tier,
// amigoNombre, amigoTel) más `plan`, `amigoEmail` y `oferta`. `oferta` es lo que
// api/stripe-webhook.js usa para poner los tags y para apagar las cuotas al sexto cobro.
module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const stripeSecret = process.env.STRIPE_SECRET_KEY;
  if (!stripeSecret) {
    console.error('programa-checkout: falta la variable STRIPE_SECRET_KEY');
    return res.status(500).json({ error: 'El pago no está configurado todavía. Escríbenos y lo resolvemos contigo.' });
  }

  if (!isTrustedOrigin(req)) {
    console.warn('programa-checkout: origen no confiable', req.headers.origin, req.headers.referer);
    return res.status(403).json({ error: 'Solicitud no permitida.' });
  }

  const {
    programa: programaId, nombre, email, tel, amigoNombre, amigoTel, amigoEmail, tier, plan, empresa, startedAt,
  } = req.body || {};

  if (empresa) {
    console.warn('programa-checkout: honeypot lleno');
    return res.status(400).json({ error: 'No se pudo iniciar el pago. Intenta de nuevo.' });
  }
  if (isSubmittedTooFast(startedAt)) {
    console.warn('programa-checkout: enviado demasiado rápido');
    return res.status(400).json({ error: 'No se pudo iniciar el pago. Revisa tus datos y vuelve a intentarlo.' });
  }
  if (isRateLimited(`ip:${clientIp(req)}`, IP_LIMIT)) {
    console.warn('programa-checkout: rate limited', clientIp(req));
    return res.status(429).json({ error: 'Demasiados intentos. Espera unos minutos y vuelve a intentarlo.' });
  }

  const programa = programaPorId(programaId);
  if (!programa) {
    return res.status(400).json({ error: 'Elige uno de los programas.' });
  }
  if (tier !== 'individual' && tier !== 'pareja') {
    return res.status(400).json({ error: 'Elige si entras solo o con alguien.' });
  }
  if (plan !== 'unico' && plan !== 'cuotas') {
    return res.status(400).json({ error: 'Elige si pagas de una vez o en cuotas.' });
  }

  const precio = precioDe(programa, tier, plan);
  if (!precio.priceId) {
    console.error(`programa-checkout: falta la variable de entorno ${precio.variables.join(' o ')}`);
    return res.status(500).json({ error: 'Esa forma de pago no está disponible en este momento. Escríbenos y lo resolvemos contigo.' });
  }

  if (!nombre?.trim() || !email?.trim() || !tel?.trim()) {
    return res.status(400).json({ error: 'Faltan datos: nombre, correo y teléfono son requeridos.' });
  }
  if (!isPlausibleEmail(email.trim())) {
    return res.status(400).json({ error: 'El correo no es válido.' });
  }
  if (!isPlausibleName(nombre.trim()) || !isPlausiblePhone(tel.trim())) {
    return res.status(400).json({ error: 'Revisa tu nombre y tu teléfono.' });
  }
  // La segunda persona recibe su propio acceso, así que su correo es obligatorio: es a
  // donde le llega.
  if (tier === 'pareja') {
    if (!amigoNombre?.trim() || !amigoTel?.trim() || !amigoEmail?.trim()) {
      return res.status(400).json({ error: 'Para entrar con alguien necesitamos su nombre, su teléfono y su correo.' });
    }
    if (!isPlausibleEmail(amigoEmail.trim())) {
      return res.status(400).json({ error: 'El correo de quien entra contigo no es válido.' });
    }
    if (amigoEmail.trim().toLowerCase() === email.trim().toLowerCase()) {
      return res.status(400).json({ error: 'El correo de quien entra contigo tiene que ser distinto al tuyo: ahí le llega su acceso.' });
    }
  }

  const origin = req.headers.origin || `https://${req.headers.host}`;
  const esPareja = tier === 'pareja';

  const metadata = {
    nombre: nombre.trim(),
    tel: tel.trim(),
    tier,
    plan,
    amigoNombre: esPareja ? amigoNombre.trim() : '',
    amigoTel: esPareja ? amigoTel.trim() : '',
    amigoEmail: esPareja ? amigoEmail.trim() : '',
    oferta: programa.oferta,
    origen: 'web',
  };

  // Referido: solo Ruta y Base (el Círculo Privado se vende 1:1 y no se refiere). El
  // código sale de la cookie r360_ref y se valida acá; sin cookie válida no cambia nada.
  if (programa.id === 'ruta' || programa.id === 'base') {
    const ref = codigoDeCookie(req.headers.cookie);
    if (ref) metadata.ref = ref;
  }

  try {
    const stripe = new Stripe(stripeSecret);

    // Cinturón y tirantes: el precio configurado tiene que valer exactamente lo que la
    // página anuncia, en AUD, y ser del tipo correcto. Protege de una variable mal pegada
    // en Vercel (por ejemplo, el precio de Base en la variable del Círculo Privado).
    const price = await stripe.prices.retrieve(precio.priceId);
    const tipoEsperado = plan === 'cuotas' ? 'recurring' : 'one_time';
    if (!price.active || price.currency !== 'aud' || price.unit_amount !== precio.centavos || price.type !== tipoEsperado) {
      console.error(
        `programa-checkout: EL PRECIO NO COINCIDE para ${programa.id}/${tier}/${plan} — la variable ${precio.variables.join(' o ')} apunta a ${precio.priceId}`,
        `(${price.unit_amount} ${price.currency}, ${price.type}, activo=${price.active}); se esperaba ${precio.centavos} aud ${tipoEsperado}. No se cobra.`,
      );
      return res.status(500).json({ error: 'Esa forma de pago no está disponible en este momento. Escríbenos y lo resolvemos contigo.' });
    }

    const session = await stripe.checkout.sessions.create({
      mode: plan === 'cuotas' ? 'subscription' : 'payment',
      line_items: [{ price: precio.priceId, quantity: 1 }],
      customer_email: email.trim(),
      // Sin códigos de descuento: decisión de Jonathan para estos tres programas.
      success_url: `${origin}${programa.path}/gracias?nombre=${encodeURIComponent(nombre.trim())}&tier=${tier}&plan=${plan}`,
      cancel_url: `${origin}${programa.path}`,
      metadata,
      // En modo suscripción la metadata de la sesión NO se copia a la suscripción, que es
      // el objeto que se mira en el dashboard durante los seis meses.
      ...(plan === 'cuotas' ? { subscription_data: { metadata } } : {}),
    });
    return res.status(200).json({ url: session.url });
  } catch (err) {
    console.error('programa-checkout: no se pudo crear la sesión de Stripe', err);
    return res.status(502).json({ error: 'No se pudo iniciar el pago. Intenta de nuevo.' });
  }
};

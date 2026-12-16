const Stripe = require('stripe');
const {
  isTrustedOrigin,
  isSubmittedTooFast,
  isPlausibleEmail,
  isPlausiblePhone,
  isPlausibleName,
  isRateLimited,
  clientIp,
} = require('./_lib/antiSpam');

// Pago de las entradas del taller (/evento). Mismos controles que create-bootcamp-checkout.js.
// El navegador manda `tier`, nunca un precio. El contacto ya se guardó en api/evento-lead.js y
// api/stripe-webhook.js lo pasa a comprador con `oferta: 'taller'`.
const IP_LIMIT = { max: 10, windowMs: 10 * 60 * 1000 };

// Lo anunciado, en centavos. En Stripe puede llevar encima la comisión de la pasarela (hasta 10 %): un
// price ID equivocado en Vercel no puede cobrar otra cosa.
const ENTRADAS = {
  general: { env: 'STRIPE_PRICE_GENERAL', centavos: 1000 },
  vip: { env: 'STRIPE_PRICE_VIP', centavos: 2000 },
};
const NO_DISPONIBLE = 'El pago no está disponible en este momento. Escríbenos y lo resolvemos.';

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if (!isTrustedOrigin(req)) return res.status(403).json({ error: 'Solicitud no permitida.' });

  const { nombre, email, tel, amigoNombre, amigoTel, tier, empresa, startedAt } = req.body || {};
  if (empresa || isSubmittedTooFast(startedAt)) {
    return res.status(400).json({ error: 'No se pudo iniciar el pago. Revisa tus datos y vuelve a intentarlo.' });
  }
  if (isRateLimited(`ip:${clientIp(req)}`, IP_LIMIT)) {
    return res.status(429).json({ error: 'Demasiados intentos. Espera unos minutos y vuelve a intentarlo.' });
  }
  if (!Object.prototype.hasOwnProperty.call(ENTRADAS, tier)) return res.status(400).json({ error: 'Elige una de las dos entradas.' });
  if (!nombre?.trim() || !email?.trim() || !tel?.trim()) {
    return res.status(400).json({ error: 'Faltan tu nombre, tu correo o tu teléfono.' });
  }
  if (!isPlausibleName(nombre.trim()) || !isPlausibleEmail(email.trim()) || !isPlausiblePhone(tel.trim())) {
    return res.status(400).json({ error: 'Revisa tu nombre, tu correo y tu teléfono.' });
  }

  const entrada = ENTRADAS[tier];
  const priceId = (process.env[entrada.env] || '').trim();
  if (!process.env.STRIPE_SECRET_KEY || !priceId) {
    console.error('evento-checkout: falta STRIPE_SECRET_KEY o', entrada.env);
    return res.status(500).json({ error: NO_DISPONIBLE });
  }

  const origin = req.headers.origin || `https://${req.headers.host}`;
  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const precio = await stripe.prices.retrieve(priceId);
    const importeBien = precio.unit_amount >= entrada.centavos && precio.unit_amount <= entrada.centavos * 1.1;
    if (!precio.active || precio.currency !== 'aud' || precio.type !== 'one_time' || !importeBien) {
      console.error('evento-checkout: el precio no coincide', entrada.env, precio.unit_amount, precio.currency, precio.type, precio.active);
      return res.status(500).json({ error: NO_DISPONIBLE });
    }

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: [{ price: priceId, quantity: 1 }],
      customer_email: email.trim(),
      success_url: `${origin}/evento?pago=ok&entrada=${tier}`,
      cancel_url: `${origin}/evento`,
      metadata: {
        nombre: nombre.trim(),
        tel: tel.trim(),
        tier,
        amigoNombre: amigoNombre?.trim() || '',
        amigoTel: amigoTel?.trim() || '',
        oferta: 'taller',
      },
    });
    return res.status(200).json({ url: session.url });
  } catch (err) {
    console.error('evento-checkout: no se pudo crear la sesión de Stripe', err);
    return res.status(502).json({ error: 'No se pudo iniciar el pago. Intenta de nuevo.' });
  }
};

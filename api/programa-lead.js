const { registerProgramaLead } = require('./_lib/programaRegistration');
const { programaPorId } = require('./_lib/programas');
const { consentimientoDe } = require('./_lib/crm360');
const {
  isTrustedOrigin,
  isSubmittedTooFast,
  isPlausibleEmail,
  isPlausiblePhone,
  isPlausibleName,
} = require('./_lib/antiSpam');

// Guarda en Revolución 360 el contacto de quien llena el formulario de /ruta, /base o
// /circulo, ANTES de que se abra el checkout de Stripe, con el tag `<programa>-no-pago`.
// Un abandono de checkout sin el correo capturado es la venta más cara que puede perder
// el negocio.
//
// Se llama fire-and-forget desde el navegador (con `keepalive`) y nunca se espera, así
// que no puede retrasar la redirección a Stripe. Siempre responde 200 a un envío bien
// formado: el cliente no tiene nada útil que hacer con un fallo del CRM, que queda en el
// log con el prefijo "programa-lead:".
//
// Este endpoint NO da acceso a nada: `acceso-comunidad` se pone solo cuando Stripe
// confirma el pago, en api/stripe-webhook.js.
const SILENT_OK = { ok: true };

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!isTrustedOrigin(req)) {
    console.warn('programa-lead: origen no confiable', req.headers.origin, req.headers.referer);
    return res.status(403).json({ error: 'Solicitud no permitida.' });
  }

  const { programa: programaId, nombre, email, tel, amigoNombre, amigoTel, amigoEmail, aceptaCorreos, empresa, startedAt } = req.body || {};

  const programa = programaPorId(programaId);
  if (!programa) {
    return res.status(400).json({ error: 'Programa desconocido.' });
  }

  // Honeypot invisible: una persona no puede llenar este campo.
  if (empresa) {
    console.warn('programa-lead: honeypot lleno');
    return res.status(200).json(SILENT_OK);
  }

  if (isSubmittedTooFast(startedAt)) {
    console.warn('programa-lead: enviado demasiado rápido');
    return res.status(200).json(SILENT_OK);
  }

  if (!nombre?.trim() || !email?.trim() || !tel?.trim()) {
    return res.status(400).json({ error: 'Faltan datos: nombre, correo y teléfono son requeridos.' });
  }

  const cleanNombre = nombre.trim();
  const cleanEmail = email.trim();
  const cleanTel = tel.trim();
  const cleanAmigoEmail = amigoEmail?.trim() || '';

  if (!isPlausibleName(cleanNombre) || !isPlausibleEmail(cleanEmail) || !isPlausiblePhone(cleanTel)) {
    return res.status(400).json({ error: 'Revisa tu nombre, correo y teléfono.' });
  }

  try {
    await registerProgramaLead(programa, {
      nombre: cleanNombre,
      email: cleanEmail,
      tel: cleanTel,
      amigoNombre: amigoNombre?.trim() || '',
      amigoTel: amigoTel?.trim() || '',
      // Un correo de acompañante mal escrito no puede tumbar el registro de quien compra.
      amigoEmail: isPlausibleEmail(cleanAmigoEmail) ? cleanAmigoEmail : '',
      consentimiento: consentimientoDe(req, aceptaCorreos),
    });
  } catch (err) {
    console.error(`programa-lead: fallo el registro en 360 (${programa.id}) para`, cleanEmail, err.message);
  }

  return res.status(200).json({ ok: true });
};

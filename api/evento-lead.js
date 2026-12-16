const { registerTallerLead } = require('./_lib/tallerRegistration');
const { consentimientoDe } = require('./_lib/crm360');
const {
  isTrustedOrigin,
  isSubmittedTooFast,
  isPlausibleEmail,
  isPlausiblePhone,
  isPlausibleName,
} = require('./_lib/antiSpam');

// Guarda en Revolución 360 el contacto del taller (/evento) ANTES de abrir el pago, con la etiqueta
// `taller-feb-2027-no-pago`. El navegador no espera la respuesta; siempre responde 200 y un fallo queda
// en el log con el prefijo "evento-lead:".
const SILENT_OK = { ok: true };

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Control que más pesa contra el spam: un envío real siempre viene del sitio en un
  // navegador, que siempre manda Origin en un fetch POST. Un script que golpea el
  // endpoint directamente, no.
  if (!isTrustedOrigin(req)) {
    console.warn('evento-lead: origen no confiable', req.headers.origin, req.headers.referer);
    return res.status(403).json({ error: 'Solicitud no permitida.' });
  }

  const { nombre, email, tel, amigoNombre, amigoTel, aceptaCorreos, empresa, startedAt } = req.body || {};

  // Honeypot invisible: una persona no puede llenar este campo.
  if (empresa) {
    console.warn('evento-lead: honeypot lleno');
    return res.status(200).json(SILENT_OK);
  }

  if (isSubmittedTooFast(startedAt)) {
    console.warn('evento-lead: enviado demasiado rápido');
    return res.status(200).json(SILENT_OK);
  }

  if (!nombre?.trim() || !email?.trim() || !tel?.trim()) {
    return res.status(400).json({ error: 'Faltan datos: nombre, correo y teléfono son requeridos.' });
  }

  const cleanNombre = nombre.trim();
  const cleanEmail = email.trim();
  const cleanTel = tel.trim();

  if (!isPlausibleName(cleanNombre) || !isPlausibleEmail(cleanEmail) || !isPlausiblePhone(cleanTel)) {
    return res.status(400).json({ error: 'Revisa tu nombre, correo y teléfono.' });
  }

  try {
    await registerTallerLead({
      nombre: cleanNombre,
      email: cleanEmail,
      tel: cleanTel,
      amigoNombre: amigoNombre?.trim() || '',
      amigoTel: amigoTel?.trim() || '',
      consentimiento: consentimientoDe(req, aceptaCorreos),
    });
  } catch (err) {
    // Se traga a propósito: una caída del CRM no puede aparecerle a alguien que va camino
    // a pagar. Queda en el log para recuperar el registro a mano.
    console.error('evento-lead: fallo el registro en 360 para', cleanEmail, err.message);
  }

  return res.status(200).json({ ok: true });
};

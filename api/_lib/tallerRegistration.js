const { enviarA360, acompanante } = require('./crm360');

// Taller presencial del 27 de febrero de 2027 en Revolución 360.
//   Al llenar el formulario (antes de pagar)  →  `taller-feb-2027-no-pago`
//   Cuando Stripe confirma el pago            →  `taller-feb-2027` + tipo de entrada, y se quita la anterior
const TALLER_TAG = 'taller-feb-2027';
const NO_PAGO_TAG = `${TALLER_TAG}-no-pago`;
// Los mismos nombres con los que se importaron las entradas de septiembre.
const ENTRADA_TAGS = { general: 'entrada-general', vip: 'entrada-vip' };

async function registerTallerLead({ nombre, email, tel, amigoNombre, amigoTel, consentimiento }) {
  await enviarA360({
    email,
    nombre,
    tel,
    campos: acompanante({ nombre: amigoNombre, tel: amigoTel }),
    poner: [NO_PAGO_TAG],
    consentimiento,
  });
}

async function syncPaidTallerSession(session) {
  if (session.payment_status !== 'paid') return { synced: false, reason: 'not paid' };

  const { nombre, tel, amigoNombre, amigoTel, tier } = session.metadata || {};
  const email = session.customer_details?.email || session.customer_email;
  if (!email) return { synced: false, reason: 'missing email' };

  await enviarA360({
    email,
    nombre: nombre || session.customer_details?.name || '',
    tel: tel || session.customer_details?.phone,
    campos: acompanante({ nombre: amigoNombre, tel: amigoTel }),
    poner: [TALLER_TAG, ENTRADA_TAGS[tier]].filter(Boolean),
    quitar: [NO_PAGO_TAG],
  });
  return { synced: true };
}

module.exports = { registerTallerLead, syncPaidTallerSession };

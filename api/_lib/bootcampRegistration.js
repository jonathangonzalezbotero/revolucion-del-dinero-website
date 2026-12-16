const { enviarA360, acompanante } = require('./crm360');

// La única etiqueta del Bootcamp. NO es `acceso-comunidad`: esa manda el acceso a Skool, que no
// va incluido en una entrada de un día.
const BOOTCAMP_TAG = 'bootcamp-may-2027';

// Al enviar el formulario, ANTES del pago: quien no termina de pagar también queda en 360.
async function registerBootcampLead({ nombre, email, tel, amigoNombre, amigoTel, consentimiento }) {
  await enviarA360({
    email,
    nombre,
    tel,
    campos: acompanante({ nombre: amigoNombre, tel: amigoTel }),
    poner: [BOOTCAMP_TAG],
    consentimiento,
  });
}

// Desde api/stripe-webhook.js, con el correo que Stripe cobró (puede ser distinto al del formulario).
async function syncPaidBootcampSession(session) {
  if (session.payment_status !== 'paid') return { synced: false, reason: 'not paid' };

  const { nombre, tel, amigoNombre, amigoTel } = session.metadata || {};
  const email = session.customer_details?.email || session.customer_email;
  if (!email || !nombre) return { synced: false, reason: 'missing metadata' };

  await registerBootcampLead({ nombre, email, tel: tel || session.customer_details?.phone, amigoNombre, amigoTel });
  return { synced: true };
}

module.exports = { registerBootcampLead, syncPaidBootcampSession, BOOTCAMP_TAG };

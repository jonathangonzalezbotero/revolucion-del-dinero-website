const { enviarA360, acompanante } = require('./crm360');
const { TAG_ACCESO } = require('./programas');

// Ruta del Revolucionario, Revolución Base y Círculo Privado en Revolución 360.
//
//   Al llenar el formulario (antes de pagar)  →  `<programa>-no-pago`
//   Cuando Stripe confirma el pago            →  `acceso-comunidad` + `<programa>`,
//                                                y se quita `<programa>-no-pago`
//
// `acceso-comunidad` dispara en 360 el correo con el acceso a Skool: SOLO con el pago confirmado.

async function registerProgramaLead(programa, { nombre, email, tel, amigoNombre, amigoTel, amigoEmail, consentimiento }) {
  await enviarA360({
    email,
    nombre,
    tel,
    campos: acompanante({ nombre: amigoNombre, tel: amigoTel, email: amigoEmail }),
    poner: [programa.tagNoPago],
    consentimiento,
  });
}

// Desde api/stripe-webhook.js, cuando Stripe confirma el pago (o el primer cobro de las cuotas).
// En la página la metadata trae nombre, tel y acompañante; en los payment links de los QR solo
// oferta, tier y plan, y el resto sale de lo que la persona escribió en Stripe.
async function syncPaidProgramaSession(session, programa) {
  if (session.payment_status !== 'paid' && session.payment_status !== 'no_payment_required') {
    return { synced: false, reason: 'not paid' };
  }

  const meta = session.metadata || {};
  const email = session.customer_details?.email || session.customer_email;
  if (!email) return { synced: false, reason: 'missing email' };

  const nombre = (meta.nombre || session.customer_details?.name || '').trim();
  const amigo = {
    nombre: (meta.amigoNombre || '').trim(),
    tel: (meta.amigoTel || '').trim(),
    email: (meta.amigoEmail || '').trim(),
  };

  await enviarA360({
    email,
    nombre,
    tel: meta.tel || session.customer_details?.phone,
    campos: acompanante(amigo),
    poner: [TAG_ACCESO, programa.tagPago],
    quitar: [programa.tagNoPago],
  });

  // La segunda persona es un contacto propio con sus mismas etiquetas: así recibe SU acceso a Skool.
  // No lleva permiso de marketing: no fue ella quien llenó el formulario.
  if (amigo.email && amigo.email.toLowerCase() !== email.toLowerCase()) {
    try {
      await enviarA360({
        email: amigo.email,
        nombre: amigo.nombre,
        tel: amigo.tel,
        campos: acompanante({ nombre, email }),
        poner: [TAG_ACCESO, programa.tagPago],
        quitar: [programa.tagNoPago],
      });
    } catch (err) {
      if (!err.permanente) throw err;
      console.error('programa: 360 no aceptó a la segunda persona de la sesión', session.id, err.message);
    }
  }

  return { synced: true };
}

module.exports = { registerProgramaLead, syncPaidProgramaSession };

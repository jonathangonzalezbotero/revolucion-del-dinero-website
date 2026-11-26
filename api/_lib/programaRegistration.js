const { parsePhoneNumberFromString } = require('libphonenumber-js');
const { splitName, upsertContact, addTagByName, removeTagByName } = require('./systeme');
const { TAG_ACCESO } = require('./programas');

// CRM de los tres programas (Ruta del Revolucionario, Revolución Base, Círculo Privado).
// Módulo propio, separado de los del evento, el Bootcamp y el Círculo Presencial. Lo
// único compartido es _lib/systeme.js.
//
// LOS TAGS, Y CUÁNDO SE PONEN
//
//   Al llenar el formulario (antes de pagar)  →  `<programa>-no-pago`
//   Cuando Stripe confirma el pago            →  `acceso-comunidad` + `<programa>`,
//                                                y se quita `<programa>-no-pago`
//
// `acceso-comunidad` dispara el correo con el acceso a Skool, así que se pone SOLO con el
// pago confirmado. La página vieja de /circulo lo ponía al llenar el formulario: quien
// abandonaba el checkout recibía el acceso sin haber pagado. Acá no.

function normalizePhone(raw) {
  if (!raw) return '';
  const parsed = parsePhoneNumberFromString(raw, 'AU');
  return parsed && parsed.isValid() ? parsed.format('E.164') : raw;
}

// Los tres slugs existen en la cuenta de systeme.io (comprobado el 26 nov 2026).
function partnerFields({ amigoNombre, amigoTel, amigoEmail }) {
  const fields = [];
  if (amigoNombre) fields.push({ slug: 'partners_name', value: amigoNombre });
  if (amigoTel) fields.push({ slug: 'partners_phone', value: normalizePhone(amigoTel) });
  if (amigoEmail) fields.push({ slug: 'partners_email', value: amigoEmail });
  return fields;
}

// Al enviar el formulario, ANTES del pago: el contacto queda guardado aunque abandone el
// checkout, con un tag que dice exactamente eso.
async function registerProgramaLead(programa, { nombre, email, tel, amigoNombre, amigoTel, amigoEmail }) {
  const { firstName, surname } = splitName(nombre);

  const contact = await upsertContact({
    email,
    firstName,
    surname,
    phone: normalizePhone(tel),
    extraFields: partnerFields({ amigoNombre, amigoTel, amigoEmail }),
  });

  await addTagByName(contact.id, programa.tagNoPago);

  return { contactId: contact.id, email };
}

// Desde api/stripe-webhook.js, cuando Stripe confirma el pago (o el primer cobro de las
// cuotas). Sirve para las dos puertas de entrada:
//
//   · La página (/ruta, /base, /circulo): la metadata trae nombre, tel y los datos de
//     quien entra con el comprador.
//   · Los payment links de los QR: la metadata solo trae oferta, tier y plan, así que el
//     nombre y el teléfono salen de lo que la persona escribió en el checkout de Stripe
//     (`customer_details`). Por un QR no llegan los datos de la segunda persona.
async function syncPaidProgramaSession(session, programa) {
  if (session.payment_status !== 'paid' && session.payment_status !== 'no_payment_required') {
    return { synced: false, reason: 'not paid' };
  }

  const meta = session.metadata || {};
  const email = session.customer_details?.email || session.customer_email;
  const nombre = (meta.nombre || session.customer_details?.name || '').trim();
  if (!email) {
    return { synced: false, reason: 'missing email' };
  }

  const amigoNombre = (meta.amigoNombre || '').trim();
  const amigoTel = (meta.amigoTel || '').trim();
  const amigoEmail = (meta.amigoEmail || '').trim();

  const { firstName, surname } = splitName(nombre);
  const contact = await upsertContact({
    email,
    firstName,
    surname,
    phone: normalizePhone(meta.tel || session.customer_details?.phone || ''),
    extraFields: partnerFields({ amigoNombre, amigoTel, amigoEmail }),
  });

  const conAcceso = await addTagByName(contact.id, TAG_ACCESO);
  await addTagByName(contact.id, programa.tagPago);

  // Igual que en el evento: el "no pagó" solo se quita cuando el tag de acceso de verdad
  // quedó puesto. Si falló, el contacto sigue en un segmento que alguien puede trabajar a
  // mano.
  if (conAcceso) {
    await removeTagByName(contact.id, programa.tagNoPago);
  } else {
    console.error('programa: no se pudo poner', TAG_ACCESO, '— se conserva', programa.tagNoPago, 'en el contacto', contact.id);
  }

  // La segunda persona de una entrada para dos es un contacto propio, con sus mismos
  // tags: así systeme.io le manda SU correo de acceso a Skool a SU dirección. En su propio
  // try: un fallo acá no puede marcar como no sincronizado a quien pagó.
  let partnerContactId = null;
  if (amigoEmail && amigoEmail.toLowerCase() !== email.toLowerCase()) {
    try {
      const amigo = splitName(amigoNombre || '');
      const partner = await upsertContact({
        email: amigoEmail,
        firstName: amigo.firstName,
        surname: amigo.surname,
        phone: normalizePhone(amigoTel),
        extraFields: [
          { slug: 'partners_name', value: nombre },
          { slug: 'partners_email', value: email },
        ],
      });
      await addTagByName(partner.id, TAG_ACCESO);
      await addTagByName(partner.id, programa.tagPago);
      partnerContactId = partner.id;
    } catch (err) {
      console.error('programa: no se pudo registrar a la segunda persona', amigoEmail, 'de la sesión', session.id, err);
    }
  }

  return { synced: true, contactId: contact.id, partnerContactId, email };
}

module.exports = { registerProgramaLead, syncPaidProgramaSession, normalizePhone };

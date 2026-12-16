const { parsePhoneNumberFromString } = require('libphonenumber-js');

// El CRM del sitio es Revolución 360 (Admin › Conexiones web). Solo en el servidor: la clave
// nunca va al navegador. Formato de la conexión: revolucion-360/docs/CRM.md › "Conexiones web".
//
//   R360_CONEXION_URL    la dirección de la conexión, tal como la muestra el admin
//   R360_CONEXION_CLAVE  su clave secreta (rk_live_…)

// La clave solo viaja a la app: una dirección mal pegada en Vercel no puede mandarla a otro sitio.
const DIRECCION_RE = /^https:\/\/app\.revoluciondeldinero\.com\/api\/crm\/conexiones\/[a-z0-9-]+$/;

class ErrorCrm extends Error {
  constructor(message, permanente = false) {
    super(message);
    this.permanente = permanente; // reintentar no lo arregla (p. ej. un correo inválido)
  }
}

// Crea o actualiza el contacto y, en la misma llamada, quita y pone etiquetas. Repetirla no
// duplica nada. Lanza ErrorCrm si 360 no lo guardó: quien llama decide si reintenta.
async function enviarA360({ email, nombre, tel, campos, poner = [], quitar = [], consentimiento }) {
  const url = (process.env.R360_CONEXION_URL || '').trim();
  const clave = (process.env.R360_CONEXION_CLAVE || '').trim();
  if (!clave || !DIRECCION_RE.test(url)) throw new ErrorCrm('falta R360_CONEXION_URL o R360_CONEXION_CLAVE, o la dirección no es válida');

  const res = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${clave}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      locale: 'es',
      email,
      name: nombre,
      phone: normalizarTel(tel),
      fields: campos,
      tags: poner,
      removeTags: quitar,
      ...consentimiento,
    }),
    redirect: 'error',
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new ErrorCrm(`360 respondió ${res.status} ${(await res.text().catch(() => '')).slice(0, 120)}`, res.status === 400);
}

// Los formularios aceptan el teléfono como la persona lo escriba; sin código de país se asume Australia.
function normalizarTel(tel) {
  if (!tel) return '';
  const p = parsePhoneNumberFromString(tel, 'AU');
  return p && p.isValid() ? p.format('E.164') : tel;
}

// Campos extra del contacto con los datos de quien viene con él.
function acompanante({ nombre, tel, email }) {
  return {
    ...(nombre ? { partners_name: nombre } : {}),
    ...(tel ? { partners_phone: normalizarTel(tel) } : {}),
    ...(email ? { partners_email: email } : {}),
  };
}

// Constancia del permiso para enviar marketing. La casilla sale marcada (decisión de Jonathan, 16 dic
// 2026) y la constancia lo dice. Sin casilla no se manda nada: 360 no le envía campañas.
// 360 nunca levanta una baja con esto.
function consentimientoDe(req, aceptaCorreos) {
  if (aceptaCorreos !== true) return undefined;
  return {
    consent: { email: true },
    evidence: {
      text: 'Quiero recibir correos de Revolución del Dinero (casilla marcada por defecto)',
      url: req.headers.referer || '',
      ip: String(req.headers['x-forwarded-for'] || '').split(',')[0].trim(),
      userAgent: String(req.headers['user-agent'] || '').slice(0, 300),
    },
  };
}

module.exports = { enviarA360, acompanante, consentimientoDe };

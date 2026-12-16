// Prueba de los tres programas de un año (PROGRAMAS.md): simula el webhook de Stripe y el
// endpoint de checkout con Stripe y Revolución 360 FALSOS. No toca nada real ni necesita
// claves.
//
//   node scripts/test-programas.js
const path = require('path');
const Module = require('module');
const root = path.join(__dirname, '..');
const calls = []; const enviados = []; let estado360 = 200;
// 360 falso: registra cada envío como las llamadas de antes (contacto, etiquetas puestas y quitadas)
process.env.R360_CONEXION_URL = 'https://app.revoluciondeldinero.com/api/crm/conexiones/prueba';
process.env.R360_CONEXION_CLAVE = 'rk_fake';
global.fetch = async (url, o) => {
  const b = JSON.parse(o.body); const id = 'c_' + b.email;
  enviados.push({ url, clave: o.headers.Authorization, ...b });
  if (estado360 !== 200) return { ok: false, status: estado360, text: async () => 'error' };
  calls.push(['upsert', b.email, b.name, b.phone, JSON.stringify(b.fields)]);
  for (const t of b.removeTags) calls.push(['tag-', id, t]);
  for (const t of b.tags) calls.push(['tag+', id, t]);
  return { ok: true, status: 200 };
};
// stripe falso
let currentEvent; const subUpdates = []; let priceReturned; const sessionsCreated = [];
const stripePath = require.resolve('stripe', { paths: [root] });
function FakeStripe() { return {
  webhooks: { constructEvent: () => currentEvent },
  subscriptions: {
    retrieve: async (id) => ({ id, billing_cycle_anchor: Math.floor(Date.UTC(2026, 10, 28, 6, 0, 0) / 1000), metadata: {} }),
    update: async (id, p) => { subUpdates.push([id, p]); },
  },
  prices: { retrieve: async () => priceReturned },
  checkout: { sessions: { create: async (p) => { sessionsCreated.push(p); return { url: 'https://stripe.test/x' }; } } },
}; }
require.cache[stripePath] = { id: stripePath, filename: stripePath, loaded: true, exports: FakeStripe };

process.env.STRIPE_SECRET_KEY = 'sk_fake'; process.env.STRIPE_WEBHOOK_SECRET = 'whsec_fake';
for (const k of Object.keys(process.env)) if (k.startsWith('REACT_APP_STRIPE_PRICE_')) delete process.env[k];
process.env.REACT_APP_STRIPE_PRICE_CIRCULO_INDIVIDUAL = 'price_base_ind';
process.env.REACT_APP_STRIPE_PRICE_PRIVADO_PAREJA_CUOTAS = 'price_priv_par_cuotas';

const webhook = require(path.join(root, 'api/stripe-webhook.js'));
const checkout = require(path.join(root, 'api/create-programa-checkout.js'));
const { Readable } = require('stream');
function res() { const r = { code: 0, body: null, setHeader() {}, status(c) { r.code = c; return r; }, json(b) { r.body = b; return r; } }; return r; }
async function hook(session) {
  calls.length = 0; enviados.length = 0; subUpdates.length = 0;
  currentEvent = { type: 'checkout.session.completed', data: { object: session } };
  const req = Readable.from([Buffer.from('{}')]); req.method = 'POST'; req.headers = { 'stripe-signature': 'x' };
  const r = res(); await webhook(req, r); return r;
}
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };

(async () => {
  // 1. Página, Círculo Privado, pareja en cuotas
  await hook({ id: 'cs_1', mode: 'subscription', subscription: 'sub_1', payment_status: 'paid', customer_details: { email: 'ana@x.com' },
    metadata: { oferta: 'circulo-privado', nombre: 'Ana Pérez', tel: '0412345678', tier: 'pareja', plan: 'cuotas', amigoNombre: 'Luis Gómez', amigoTel: '0499888777', amigoEmail: 'luis@x.com' } });
  ok(calls.some(c => c[0] === 'tag+' && c[1] === 'c_ana@x.com' && c[2] === 'acceso-comunidad'), 'privado web: comprador recibe acceso-comunidad');
  ok(calls.some(c => c[0] === 'tag+' && c[1] === 'c_ana@x.com' && c[2] === 'circulo-privado'), 'privado web: comprador recibe circulo-privado');
  ok(calls.some(c => c[0] === 'tag-' && c[2] === 'circulo-privado-no-pago'), 'privado web: se quita no-pago');
  ok(calls.some(c => c[0] === 'tag+' && c[1] === 'c_luis@x.com' && c[2] === 'acceso-comunidad'), 'privado web: la segunda persona recibe su acceso');
  ok(calls.some(c => c[0] === 'upsert' && c[1] === 'ana@x.com' && c[3] === '+61412345678' && c[4].includes('partners_email')), 'privado web: teléfono E.164 y partners_email');
  const d = subUpdates[0] && new Date(subUpdates[0][1].cancel_at * 1000).toISOString();
  ok(subUpdates.length === 1 && d === '2027-05-28T05:00:00.000Z', 'cuotas: cancel_at justo antes del 7.º cobro → ' + d);

  // 2. QR (payment link), Ruta, individual en cuotas: sin nombre en metadata
  await hook({ id: 'cs_2', mode: 'subscription', subscription: 'sub_2', payment_status: 'paid',
    customer_details: { email: 'qr@x.com', name: 'Carla Ruiz', phone: '+61400111222' },
    metadata: { oferta: 'ruta-del-revolucionario', origen: 'bootcamp-28-nov', plan: 'cuotas', tier: 'individual' } });
  ok(calls.some(c => c[0] === 'upsert' && c[1] === 'qr@x.com' && c[2] === 'Carla Ruiz' && c[3] === '+61400111222'), 'QR ruta: contacto creado con nombre y tel del checkout');
  ok(calls.some(c => c[0] === 'tag+' && c[2] === 'ruta-revolucionario') && calls.some(c => c[2] === 'acceso-comunidad'), 'QR ruta: tags de pago');
  ok(subUpdates.length === 1 && subUpdates[0][1].cancel_at && subUpdates[0][1].metadata?.oferta === 'ruta-del-revolucionario', 'QR ruta: cuotas se apagan y la suscripción recibe metadata');

  // 3. QR pago único Base: sin suscripción
  await hook({ id: 'cs_3', mode: 'payment', payment_status: 'paid', customer_details: { email: 'b@x.com', name: 'Beto' }, metadata: { oferta: 'revolucion-base', plan: 'unico', tier: 'individual' } });
  ok(calls.some(c => c[2] === 'revolucion-base') && subUpdates.length === 0, 'QR base pago único: tags y ninguna suscripción tocada');

  // 4. Bootcamp y fallos de 360
  await hook({ id: 'cs_5', mode: 'payment', payment_status: 'paid', customer_details: { email: 'bc@x.com' }, metadata: { oferta: 'bootcamp', nombre: 'Boot Camp', tel: '0412345678' } });
  ok(calls.some(c => c[2] === 'bootcamp-may-2027') && !calls.some(c => c[2] === 'acceso-comunidad'), 'bootcamp: solo bootcamp-may-2027');

  await hook({ id: 'cs_t', mode: 'payment', payment_status: 'paid', customer_details: { email: 't@x.com' }, metadata: { oferta: 'taller', nombre: 'Tere', tel: '0412345678', tier: 'vip', amigoNombre: 'Leo' } });
  ok(enviados[0].tags.join() === 'taller-feb-2027,entrada-vip' && enviados[0].removeTags.join() === 'taller-feb-2027-no-pago' && enviados[0].fields.partners_name === 'Leo', 'taller VIP pagado: etiquetas y acompañante');
  const compraRuta = { id: 'cs_6', mode: 'subscription', subscription: 'sub_6', payment_status: 'paid', customer_details: { email: 'r@x.com', name: 'Rita' }, metadata: { oferta: 'ruta-del-revolucionario' } };
  estado360 = 503; let w = await hook(compraRuta);
  ok(w.code === 500 && subUpdates.length === 1, '360 caído → 500 (Stripe reintenta) y las cuotas igual se programan');
  estado360 = 400; w = await hook(compraRuta);
  ok(w.code === 200, '360 rechaza el correo → no se reintenta');
  estado360 = 200; w = await hook({ id: 'cs_7', mode: 'subscription', subscription: 'sub_7', payment_status: 'paid', customer_details: { email: 'app@x.com' }, metadata: {} });
  ok(w.code === 200 && enviados.length === 0 && subUpdates.length === 0, 'sesión sin oferta (p. ej. la app) → se ignora');
  const buena = process.env.R360_CONEXION_URL;
  process.env.R360_CONEXION_URL = 'https://otro-sitio.com/api/crm/conexiones/x'; w = await hook(compraRuta);
  ok(w.code === 500 && enviados.length === 0, 'dirección que no es de la app → la clave no sale');
  process.env.R360_CONEXION_URL = buena;

  // Formularios: casilla de correos
  const lead = async (archivo, extra) => { enviados.length = 0; const x = res(); await require(path.join(root, archivo))({ method: 'POST', socket: {}, headers: { origin: 'https://www.revoluciondeldinero.com', 'x-forwarded-for': '203.0.113.7, 10.0.0.1' }, body: { nombre: 'Ana Pérez', email: 'ana@gmail.com', tel: '0412345678', startedAt: Date.now() - 10000, ...extra } }, x); return x; };
  await lead('api/programa-lead.js', { programa: 'ruta', aceptaCorreos: true });
  ok(enviados[0].consent.email === true && enviados[0].evidence.ip === '203.0.113.7' && enviados[0].tags.join() === 'ruta-revolucionario-no-pago', 'formulario Ruta: no-pago, permiso y constancia');
  await lead('api/bootcamp-lead.js', { aceptaCorreos: false });
  ok(!enviados[0].consent && enviados[0].tags.join() === 'bootcamp-may-2027', 'formulario Bootcamp sin casilla: sin permiso de marketing');

  await lead('api/evento-lead.js', { aceptaCorreos: true });
  ok(enviados[0].tags.join() === 'taller-feb-2027-no-pago' && enviados[0].consent.email, 'formulario taller: no-pago y permiso');

  // Checkout del taller
  process.env.STRIPE_PRICE_GENERAL = 'price_gen';
  const taller = require(path.join(root, 'api/create-evento-checkout.js'));
  const pedir = async (precio, extra) => { priceReturned = precio; const x = res(); await taller({ method: 'POST', socket: {}, headers: { origin: 'https://www.revoluciondeldinero.com' }, body: { nombre: 'Ana Pérez', email: 'ana@gmail.com', tel: '0412345678', tier: 'general', startedAt: Date.now() - 10000, ...extra } }, x); return x; };
  let k = await pedir({ active: true, currency: 'aud', unit_amount: 1050, type: 'one_time' });
  ok(k.code === 200 && sessionsCreated[0].metadata.oferta === 'taller' && sessionsCreated[0].success_url.endsWith('/evento?pago=ok&entrada=general'), 'checkout taller: $10,50 → sesión creada');
  k = await pedir({ active: true, currency: 'aud', unit_amount: 25500, type: 'one_time' });
  ok(k.code === 500 && sessionsCreated.length === 1, 'checkout taller: precio que no coincide → NO cobra');
  k = await pedir({}, { tier: 'vip' });
  ok(k.code === 500 && sessionsCreated.length === 1, 'checkout taller VIP sin variable → NO cobra');
  sessionsCreated.length = 0;

  // 5. Checkout: precio correcto, precio equivocado, variable faltante
  const body = { programa: 'base', nombre: 'Ana Pérez', email: 'ana@gmail.com', tel: '0412345678', tier: 'individual', plan: 'unico', startedAt: Date.now() - 10000 };
  const mk = (b) => ({ method: 'POST', headers: { origin: 'https://www.revoluciondeldinero.com', host: 'www.revoluciondeldinero.com' }, body: b, socket: {} });
  priceReturned = { active: true, currency: 'aud', unit_amount: 101800, type: 'one_time' };
  let r = res(); await checkout(mk(body), r);
  ok(r.code === 200 && sessionsCreated[0].mode === 'payment' && sessionsCreated[0].metadata.oferta === 'revolucion-base' && sessionsCreated[0].success_url.includes('/base/gracias') && !sessionsCreated[0].allow_promotion_codes, 'checkout base: sesión creada con variable CIRCULO_*, sin códigos de descuento');
  priceReturned = { active: true, currency: 'aud', unit_amount: 101800, type: 'recurring' };
  r = res(); await checkout(mk({ ...body, programa: 'privado', tier: 'pareja', plan: 'cuotas', amigoNombre: 'Luis', amigoTel: '0499888777', amigoEmail: 'luis@gmail.com' }), r);
  ok(r.code === 500 && sessionsCreated.length === 1, 'checkout privado: precio que no coincide → NO cobra');
  priceReturned = { active: true, currency: 'aud', unit_amount: 81000, type: 'recurring' };
  r = res(); await checkout(mk({ ...body, programa: 'privado', tier: 'pareja', plan: 'cuotas', amigoNombre: 'Luis', amigoTel: '0499888777', amigoEmail: 'luis@gmail.com' }), r);
  ok(r.code === 200 && sessionsCreated[1].mode === 'subscription' && sessionsCreated[1].subscription_data.metadata.amigoEmail === 'luis@gmail.com', 'checkout privado pareja cuotas: suscripción con metadata');
  r = res(); await checkout(mk({ ...body, programa: 'privado', tier: 'pareja', plan: 'cuotas', amigoNombre: 'Luis', amigoTel: '0499888777' }), r);
  ok(r.code === 400, 'checkout pareja sin correo de la segunda persona → 400');
  r = res(); await checkout(mk({ ...body, programa: 'ruta' }), r);
  ok(r.code === 500 && sessionsCreated.length === 2, 'checkout ruta sin variable configurada → error claro, no cobra');
  r = res(); await checkout({ ...mk(body), headers: {} }, r);
  ok(r.code === 403, 'checkout sin Origin → 403');
  console.log(fails ? `\n${fails} FALLARON` : '\nTODO PASA');
  process.exit(fails ? 1 : 0);
})();

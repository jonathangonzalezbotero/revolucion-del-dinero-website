const { codigoValido, cookieDeRef } = require('./_lib/referido');

// /r/<código> y /r/<código>/<destino> (vercel.json los reescribe a /api/ref). Guarda el código en la
// cookie r360_ref (30 días) y manda a la página de ventas: /ruta, /base o, por defecto, /360 (la app).
// Solo destinos de esta lista (nunca una URL que venga en el enlace). El Círculo Privado no se refiere
// (decisión de Jonathan, 14 dic 2026: se vende 1:1). Código inválido: redirige igual, sin cookie.
// A propósito no escribe nada en los logs (ni el código ni la URL).
const DESTINOS = { ruta: '/ruta', base: '/base', app: '/360' };

module.exports = (req, res) => {
  const codigo = codigoValido(Array.isArray(req.query?.codigo) ? req.query.codigo[0] : req.query?.codigo);
  if (codigo) res.setHeader('Set-Cookie', cookieDeRef(codigo));
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Referrer-Policy', 'no-referrer');
  const d = String(Array.isArray(req.query?.destino) ? req.query.destino[0] : req.query?.destino || '').toLowerCase();
  res.setHeader('Location', DESTINOS[d] || '/360');
  return res.status(302).end();
};

// Cualquier dirección que no existe (última regla de vercel.json). Devuelve la página build/404.html con
// estado 404: Vercel, por su cuenta, respondía 200 con la portada.
module.exports = async (req, res) => {
  const html = await fetch('https://www.revoluciondeldinero.com/404.html')
    .then((r) => (r.ok ? r.text() : ''))
    .catch(() => '');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600');
  res.setHeader('X-Robots-Tag', 'noindex');
  return res.status(404).send(html || '<!doctype html><title>Página no encontrada</title><p>Esta página no existe. <a href="/">Ir al inicio</a></p>');
};

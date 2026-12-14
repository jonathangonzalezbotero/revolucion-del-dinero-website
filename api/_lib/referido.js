// Referidos: un mismo enlace /r/<código> por persona. Sirve para registrarse en la app
// (/360 agrega ?ref=) y para comprar Ruta o Base (el checkout agrega `ref` a la metadata).
// El código SIEMPRE se valida acá con esta regex, venga de donde venga.
const REF_RE = /^[a-z0-9]{4,16}$/;
const REF_COOKIE = 'r360_ref';
const REF_MAX_AGE = 30 * 24 * 60 * 60; // 30 días

// Devuelve el código en minúsculas si es válido, o null.
function codigoValido(valor) {
  if (typeof valor !== 'string') return null;
  const v = valor.trim().toLowerCase();
  return REF_RE.test(v) ? v : null;
}

// Extrae y valida el código de un header `cookie`. null si no hay o no es válido.
function codigoDeCookie(header) {
  if (typeof header !== 'string' || !header) return null;
  for (const parte of header.split(';')) {
    const i = parte.indexOf('=');
    if (i < 0) continue;
    if (parte.slice(0, i).trim() === REF_COOKIE) return codigoValido(parte.slice(i + 1));
  }
  return null;
}

// No es HttpOnly a propósito: la página /360 la lee en el navegador para armar el enlace
// de registro. El valor es un código público y validado, sin datos personales.
function cookieDeRef(codigo) {
  return `${REF_COOKIE}=${codigo}; Max-Age=${REF_MAX_AGE}; Path=/; SameSite=Lax; Secure`;
}

module.exports = { REF_RE, REF_COOKIE, codigoValido, codigoDeCookie, cookieDeRef };

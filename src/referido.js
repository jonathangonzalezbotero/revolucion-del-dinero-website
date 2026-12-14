// Referidos del lado del navegador. Un enlace como /ruta?ref=<código>, /ruta/pagar?ref=<código>
// o /360?ref=<código> deja el código en la cookie r360_ref (30 días); el servidor la lee en
// api/create-programa-checkout.js (Ruta y Base) y /360 la agrega al enlace de registro.
// La regla del código es la MISMA de api/_lib/referido.js (no se puede importar de ahí: el
// bundle solo ve src/). Gana el último enlace abierto.
export const REF_RE = /^[a-z0-9]{4,16}$/;
export const REF_COOKIE = 'r360_ref';
const REF_MAX_AGE = 30 * 24 * 60 * 60;

// Código en minúsculas si es válido, o null.
export function codigoValido(valor) {
  if (typeof valor !== 'string') return null;
  const v = valor.trim().toLowerCase();
  return REF_RE.test(v) ? v : null;
}

// Código válido de ?ref= en la URL actual (o en el `search` que se pase), o null.
export function refDeUrl(search) {
  const s = search !== undefined ? search : typeof window !== 'undefined' ? window.location.search : '';
  try {
    return codigoValido(new URLSearchParams(s).get('ref'));
  } catch {
    return null;
  }
}

// Código válido de la cookie r360_ref, o null.
export function refDeCookie(cookie) {
  const c = cookie !== undefined ? cookie : typeof document !== 'undefined' ? document.cookie : '';
  for (const parte of String(c || '').split(';')) {
    const i = parte.indexOf('=');
    if (i < 0) continue;
    if (parte.slice(0, i).trim() === REF_COOKIE) return codigoValido(parte.slice(i + 1));
  }
  return null;
}

// El código que vale ahora: primero ?ref= de la URL y, si no hay, la cookie. Así quien lee
// durante el primer render (antes de que corra el efecto de App) ya ve el enlace recién abierto.
export function refActual() {
  return refDeUrl() || refDeCookie();
}

// Guarda ?ref= en la cookie (30 días, path=/, SameSite=Lax, Secure solo en https). Si no hay
// ?ref= válido no toca nada. Devuelve el código guardado o null.
export function capturarRef(search) {
  if (typeof document === 'undefined') return null;
  const codigo = refDeUrl(search);
  if (!codigo) return null;
  const https = typeof window !== 'undefined' && window.location.protocol === 'https:';
  document.cookie = `${REF_COOKIE}=${codigo}; Max-Age=${REF_MAX_AGE}; Path=/; SameSite=Lax${https ? '; Secure' : ''}`;
  return codigo;
}

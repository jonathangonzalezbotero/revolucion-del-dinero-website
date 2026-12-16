// Vercel Edge Middleware: solo el idioma de /360.
//
// Los robots ya no reciben una versión aparte (16 dic 2026). Cada página pública sale del build
// con todo su texto en el HTML (scripts/prerender.js), igual para personas y robots: los de
// ChatGPT, Claude y Perplexity no ejecutan JavaScript, y antes leían una página vacía.

export const config = {
  matcher: ['/360'],
};

// Buscadores, vistas previas de enlaces e IA. Ninguno se redirige por idioma: cada versión tiene
// su HTML con hreflang, así se indexan las dos.
const BOT_UA_RE =
  /bot\b|bot\/|crawler|spider|facebookexternalhit|Facebot|meta-external|WhatsApp|SkypeUriPreview|Pinterest|vkShare|Google-InspectionTool|Google-Extended|GoogleOther|ia_archiver|W3C_Validator|ChatGPT-User|Claude-User|Perplexity-User|cohere-ai|MistralAI-User/i;

// /360 en el idioma del navegador (decisión de Jonathan, 14 dic 2026): quien prefiere inglés va a
// /en/360, salvo que ya haya elegido idioma con el selector de la página (cookie rd_lang).
function prefersEnglish(acceptLanguage) {
  if (!acceptLanguage) return false;
  const langs = acceptLanguage
    .split(',')
    .map((part, i) => {
      const [tag, ...params] = part.trim().split(';');
      const q = params.map((x) => x.trim()).find((x) => x.startsWith('q='));
      const weight = q ? Number(q.slice(2)) : 1;
      return { lang: tag.trim().toLowerCase().split('-')[0], weight: Number.isFinite(weight) ? weight : 0, i };
    })
    .sort((a, b) => b.weight - a.weight || a.i - b.i);
  const hit = langs.find((l) => l.weight > 0 && (l.lang === 'es' || l.lang === 'en'));
  return !!hit && hit.lang === 'en';
}

export default function middleware(request) {
  if (BOT_UA_RE.test(request.headers.get('user-agent') || '')) return;

  const cookie = request.headers.get('cookie') || '';
  const chose = /(?:^|;\s*)rd_lang=(es|en)/.exec(cookie);
  if (chose ? chose[1] === 'en' : prefersEnglish(request.headers.get('accept-language'))) {
    const url = new URL(request.url);
    url.pathname = '/en/360';
    return new Response(null, { status: 307, headers: { location: url.toString(), vary: 'Accept-Language, Cookie' } });
  }
}

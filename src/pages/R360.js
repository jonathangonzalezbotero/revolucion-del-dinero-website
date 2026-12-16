/**
 * /360 — Revolución 360, la app.
 *
 * El teléfono se queda quieto y las pantallas cambian mientras haces scroll.
 * Revisión del 15 dic 2026 (/impeccable critique): sin frase palabra por palabra, sin tarjetas
 * con íconos 3D, sin resplandores ni etiquetas en mayúsculas, titulares sin cursiva. Las pantallas son capturas de la app real
 * (8 dic 2026) con una persona de demostración: sin el nombre ni el negocio de Jonathan,
 * cifras ilustrativas.
 *
 * Diseño: sistema de diseño de Revolución del Dinero (papel, tinta, amarillo #F2CD00,
 * Newsreader + Geist). Un solo bloque oscuro por página: el hero.
 *
 * Imágenes en public/360/. Para cambiar una pantalla, reemplaza su .webp (390×844 a 2x).
 */
import { useEffect, useId, useRef, useState } from 'react';
import { refActual } from '../referido';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import Seo from '../components/Seo';
import { R360_SEO } from '../seoData';
import './R360.css';

// La app ya está abierta (Jonathan, 8 dic 2026): los botones llevan al registro.
// `?lang=` hace que la app abra en el mismo idioma de esta página (la app lo guarda en su cookie).
const APP = 'https://app.revoluciondeldinero.com';

const IMG = '/360';

// Textos de la página en español (/360) e inglés (/en/360), decisión de Jonathan del 14 dic 2026.
// Mismo precio para todos: US$1 el primer mes, después US$8 al mes o US$80 al año.
// Capturas de la app por idioma (15 dic 2026): /360 usa public/360/, /en/360 usa public/360/en/ (app en inglés, misma persona de ejemplo).
export const COPY = {
  es: {
    path: '/360',
    nav: { precio: 'Precio', preguntas: 'Preguntas frecuentes', entrar: 'Entrar', cta: 'Empezar por US$1', menu: 'Abrir menú', cerrar: 'Cerrar menú', idioma: 'Idioma' },
    hero: {
      // Jonathan (15 dic 2026): titular con la segunda parte en amarillo y cursiva.
      h1a: 'Planea tu año financiero', h1b: 'con cierres mensuales',
      texto: 'Una app para administrar tu dinero de todo el año. Lo anotas tú sin tener que conectar tu banco',
      ver: 'Ver cómo funciona', alt: 'Pantalla de inicio de Revolución 360',
    },
    marca: 'Una app de',
    pantallaDe: (x) => `Pantalla de ${x}`,
    // Orden (15 dic 2026): primero lo que hace distinta a la app, el plan del año y el cierre de mes.
    // Inicio ya se ve en el hero; Inversiones quedó como una frase en Metas (en la app está en Patrimonio).
    pasos: [
      { id: 'plan', eyebrow: 'Plan anual', titulo: 'Desde enero sabes cuánto te va a sobrar en el año',
        texto: 'Anotas lo que entra y lo que sale cada mes. El plan se arma según te paguen semanal, quincenal o mensual, en tu moneda' },
      { id: 'cierre', eyebrow: 'Cierre de mes', titulo: 'Cierras el mes en cinco minutos',
        texto: 'Una vez al mes la app te pregunta qué quedó pendiente, revisas tus saldos contra el banco y ajustas el mes que viene' },
      { id: 'hoy', eyebrow: 'Por pagar', titulo: 'Cuando pagas algo, lo marcas',
        texto: 'Ves lo que te toca pagar. Marcas el alquiler como pagado y la app hace el resto. Sale el dinero de tu cuenta, baja la deuda si era una cuota y sube tu meta si era un ahorro. No tienes que anotar cada café' },
      { id: 'metas', eyebrow: 'Metas', titulo: 'Ahorra sabiendo para qué',
        texto: 'El viaje que llevas años aplazando o el fondo de emergencia. En cada meta ves lo que llevas y cuándo llegas a este ritmo. En Patrimonio ves tus inversiones, con lo que pusiste y lo que valen hoy' },
      { id: 'deudas', eyebrow: 'Deudas e impuestos', titulo: 'Sabes cuándo terminas de pagar cada deuda',
        texto: 'Con cada cuota ves cuánto se fue en intereses y cuánto bajó de verdad la deuda. Y si trabajas por tu cuenta, te ayuda a apartar lo de los impuestos' },
      { id: 'diagnostico', eyebrow: 'Tu diagnóstico', titulo: 'Te falta un colchón para los imprevistos',
        texto: 'La app mira tus números y te dice cómo vas, en palabras y con tu siguiente paso. Por ejemplo, cuántos meses aguantas sin sueldo' },
      { id: 'academia', eyebrow: 'Academia', titulo: 'Aprendes con clases cortas',
        texto: 'Empiezas por la bienvenida a la app y sigues con clases cortas que vamos sumando. Cada clase te da puntos para subir de nivel. Así, el presupuesto que empiezas en enero no se queda en febrero' },
    ],
    // Quién está detrás (15 dic 2026): foto de Jonathan hablando en un evento (public/360/jonathan-evento.webp, recorte cuadrado de 09563.jpg). Borrador: él reescribe el texto.
    quien: {
      h2: 'Soy Jonathan González',
      texto: 'Enseño finanzas personales en español, en eventos presenciales y en la Ruta del Revolucionario. Revolución 360 es la app donde se pone en práctica la teoría',
      link: 'Conoce Revolución del Dinero', alt: 'Jonathan González en un evento de Revolución del Dinero',
    },
    laptop: { h2: 'También en tu computador', texto: 'La misma app, con todo tu año a la vista', alt: 'Revolución 360 en el computador' },
    precio: {
      titulo: 'Empiezas por un dólar', label: 'El primer mes',
      despues: <>Después, <b>US$8 al mes</b> o <b>US$80 al año</b>. Con el año te ahorras US$16</>,
      renueva: 'Se renueva sola. La pausas o la cancelas cuando quieras desde tu perfil',
      incluye: ['Plan anual, metas, deudas, inversiones y cuentas', 'Cierre de mes guiado y tu diagnóstico', 'Academia, retos y racha'],
      nota: 'Se cobra en dólares estadounidenses. Necesitas una tarjeta para registrarte',
      aviso: '¿Eres de Revolución Base o del Círculo Privado? Revolución 360 va incluida en tu año. Te llega un correo mío con un código de acceso para que no pagues nada',
    },
    // Preguntas frecuentes (15 dic 2026): solo lo confirmado por Jonathan o lo que ya dice la app.
    faq: {
      titulo: 'Preguntas frecuentes',
      items: [
        { q: '¿Qué pasa después del primer mes?', a: 'Se renueva sola por US$8 al mes, o US$80 si eliges el año. La pausas o la cancelas cuando quieras desde tu perfil' },
        { q: 'Si cancelo, ¿pierdo lo que anoté?', a: 'No. Sigues con todo hasta el final del periodo que pagaste. Después tu cuenta queda en solo lectura, así que ves tus datos y los puedes exportar, pero no editar. Nada se borra' },
        { q: '¿Tengo que conectar mi banco?', a: 'No. Lo anotas tú. Nadie entra a tus cuentas ni te pedimos las claves de tu banco' },
        { q: '¿Quién ve mis números?', a: 'Solo tú. Nuestro equipo no ve tus montos, tus cuentas ni tus deudas' },
        { q: '¿Funciona en mi país y en mi moneda?', a: 'Sí. Eliges tu moneda y armas el plan según te paguen semanal, quincenal o mensual. La suscripción se cobra en dólares estadounidenses' },
        { q: '¿Hay que descargar algo?', a: 'No. Entras desde el navegador del teléfono o del computador, con tu correo' },
        { q: '¿Tengo que saber de finanzas?', a: 'No. La Academia empieza por una bienvenida a la app y sigue con clases cortas' },
        { q: '¿Es asesoría financiera?', a: 'No. La app te muestra tus números y referencias generales, pero no te recomienda inversiones' },
      ],
    },
    final: 'No hace falta ganar más para arrancar. Hace falta saber qué está pasando con tus ingresos',
    footer: { herramienta: 'Una herramienta de', terminos: 'Términos', ilustrativas: 'Las cifras de las pantallas son ilustrativas', paginas: 'Páginas' },
  },
  en: {
    path: '/en/360',
    nav: { precio: 'Pricing', preguntas: 'FAQ', entrar: 'Sign in', cta: 'Start for US$1', menu: 'Open menu', cerrar: 'Close menu', idioma: 'Language' },
    hero: {
      h1a: 'Plan your money for the year', h1b: 'with monthly reviews',
      texto: 'An app to manage your money for the whole year. You write it down yourself, without having to connect your bank',
      ver: 'See how it works', alt: 'Revolución 360 home screen',
    },
    marca: 'An app by',
    pantallaDe: (x) => `${x} screen`,
    pasos: [
      { id: 'plan', eyebrow: 'Yearly plan', titulo: "From January you know how much you'll have left over for the year",
        texto: 'Write down what comes in and goes out each month. The plan is built around getting paid weekly, every two weeks or monthly, in your currency' },
      { id: 'cierre', eyebrow: 'Month close', titulo: 'Close the month in five minutes',
        texto: "Once a month the app asks what's still pending, you check your balances against the bank and adjust the month ahead" },
      { id: 'hoy', eyebrow: 'To pay', titulo: 'When you pay something, you tick it off',
        texto: "You see what's due. Mark the rent as paid and the app does the rest. The money leaves your account, the debt goes down if it was a repayment and your goal goes up if it was savings. You don't log every coffee" },
      { id: 'metas', eyebrow: 'Goals', titulo: 'Save knowing what for',
        texto: "The trip you've been putting off for years or your emergency fund. Every goal shows how far along you are and when you'll get there at this pace. Under Net worth you see your investments, with what you put in and what they're worth today" },
      { id: 'deudas', eyebrow: 'Debts and taxes', titulo: "You know when you'll finish paying each debt",
        texto: 'With every repayment you see how much went to interest and how much the debt really dropped. And if you work for yourself, it helps you set aside money for taxes' },
      { id: 'diagnostico', eyebrow: 'Your check-up', titulo: 'You need a cushion for the unexpected',
        texto: "The app looks at your numbers and tells you how you're doing, in plain words and with your next step. For example, how many months you could last without a paycheck" },
      { id: 'academia', eyebrow: 'Academy', titulo: 'Learn with short lessons',
        texto: 'You start with the welcome to the app and keep going with short lessons we keep adding. Every lesson gives you points to level up. So the budget you start in January is still going in February' },
    ],
    quien: {
      h2: "I'm Jonathan González",
      texto: 'I teach personal finance in Spanish, at live events and in the Ruta del Revolucionario. Revolución 360 is the app where you put the theory into practice',
      link: 'About Revolución del Dinero', alt: 'Jonathan González at a Revolución del Dinero event',
    },
    laptop: { h2: 'On your computer too', texto: 'The same app, with your whole year in view', alt: 'Revolución 360 on a computer' },
    precio: {
      titulo: 'Start for one dollar', label: 'Your first month',
      despues: <>Then <b>US$8 a month</b> or <b>US$80 a year</b>. The yearly plan saves you US$16</>,
      renueva: 'It renews automatically. Pause or cancel it anytime from your profile',
      incluye: ['Yearly plan, goals, debts, investments and accounts', 'Guided month close and your check-up', 'Academy, challenges and streak'],
      nota: 'Charged in US dollars. You need a card to sign up',
      aviso: "In Revolución Base or the Círculo Privado? Revolución 360 is included in your year. I'll send you a personal email with an access code so you don't pay anything",
    },
    faq: {
      titulo: 'Questions',
      items: [
        { q: 'What happens after the first month?', a: 'It renews automatically at US$8 a month, or US$80 if you choose the year. Pause or cancel it anytime from your profile' },
        { q: 'If I cancel, do I lose what I wrote down?', a: "No. You keep everything until the end of the period you paid for. After that your account is read-only, so you can see and export your data, but not edit it. Nothing is deleted" },
        { q: 'Do I have to connect my bank?', a: 'No. You write it down yourself. No one gets into your accounts and we never ask for your bank passwords' },
        { q: 'Who sees my numbers?', a: 'Only you. Our team does not see your amounts, accounts or debts' },
        { q: 'Does it work in my country and currency?', a: 'Yes. You choose your currency and build the plan around getting paid weekly, every two weeks or monthly. The subscription is charged in US dollars' },
        { q: 'Do I need to download anything?', a: 'No. You sign in from the browser on your phone or computer, with your email' },
        { q: 'Do I need to know about finance?', a: 'No. The Academy starts with a welcome to the app and keeps going with short lessons' },
        { q: 'Is this financial advice?', a: "No. The app shows you your numbers and general benchmarks, but it doesn't recommend investments" },
      ],
    },
    final: "You don't need to earn more to get started. You need to know what's happening with your income",
    footer: { herramienta: 'A tool by', terminos: 'Terms', ilustrativas: 'Figures on the screens are for illustration only', paginas: 'Pages' },
  },
};

// Idiomas con su bandera (Jonathan, 15 dic 2026): español con Colombia, inglés con Australia.
const IDIOMAS = [
  { lang: 'es', code: 'ES', nombre: 'Español', Bandera: BanderaCol },
  { lang: 'en', code: 'EN', nombre: 'English', Bandera: BanderaAu },
];

function BanderaCol() {
  return (
    <svg className="r3-flag" viewBox="0 0 30 20" width="21" height="14" aria-hidden="true">
      <rect width="30" height="10" fill="#FCD116" />
      <rect y="10" width="30" height="5" fill="#003893" />
      <rect y="15" width="30" height="5" fill="#CE1126" />
    </svg>
  );
}

// Estrella de n puntas para la bandera de Australia.
const estrella = (cx, cy, r, n = 7) =>
  Array.from({ length: n * 2 }, (_, i) => {
    const rad = i % 2 ? r * 0.45 : r;
    const a = (Math.PI * i) / n - Math.PI / 2;
    return `${(cx + rad * Math.cos(a)).toFixed(2)},${(cy + rad * Math.sin(a)).toFixed(2)}`;
  }).join(' ');

function BanderaAu() {
  const id = useId().replace(/:/g, '');
  return (
    <svg className="r3-flag" viewBox="0 0 60 30" width="28" height="14" aria-hidden="true">
      <defs>
        <clipPath id={`s${id}`}><rect width="60" height="30" /></clipPath>
        <clipPath id={`t${id}`}><path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" /></clipPath>
      </defs>
      <rect width="60" height="30" fill="#012169" />
      <g transform="scale(.5)" clipPath={`url(#s${id})`}>
        <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
        <path d="M0,0 L60,30 M60,0 L0,30" clipPath={`url(#t${id})`} stroke="#C8102E" strokeWidth="4" />
        <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
        <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
      </g>
      <g fill="#fff">
        <polygon points={estrella(15, 22.5, 4.2)} />
        <polygon points={estrella(45, 25, 2.4)} />
        <polygon points={estrella(37.5, 14, 2.4)} />
        <polygon points={estrella(45, 5.5, 2.4)} />
        <polygon points={estrella(51.5, 12.5, 2.4)} />
        <polygon points={estrella(47.5, 17, 1.4, 5)} />
      </g>
    </svg>
  );
}

// Cambiar de idioma a mano: queda guardado y el sitio ya no redirige por el idioma del navegador (middleware.js).
const recordarIdioma = (lang) => {
  document.cookie = `rd_lang=${lang}; path=/; max-age=31536000; samesite=lax`;
};

const prefiereQuieto = () =>
  typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Progreso de 0 a 1 de un elemento mientras cruza la pantalla.
function progreso(el, inicio = 1, fin = 0) {
  if (!el) return 0;
  const r = el.getBoundingClientRect();
  const vh = window.innerHeight;
  const total = r.height + vh * (inicio - fin);
  const hecho = vh * inicio - r.top;
  return Math.min(1, Math.max(0, hecho / total));
}

function Telefono({ src, alt, className = '' }) {
  return (
    <div className={`r3-phone ${className}`}>
      <div className="r3-phone-screen">
        <img src={src} alt={alt} loading="lazy" />
      </div>
      <span className="r3-phone-island" aria-hidden="true" />
    </div>
  );
}

function R360({ lang = 'es' }) {
  const t = COPY[lang];
  const SHOTS = lang === 'en' ? `${IMG}/en` : IMG;
  const otro = lang === 'es' ? 'en' : 'es';
  const ref = refActual();
  const APP_URL = `${APP}/registro?lang=${lang}${ref ? `&ref=${ref}` : ''}`;
  const ENTRAR_URL = `${APP}/entrar?lang=${lang}`;
  const heroRef = useRef(null);
  const laptopRef = useRef(null);
  const pasoRefs = useRef([]);
  const [activo, setActivo] = useState(0);
  const [menu, setMenu] = useState(false);
  const menuBtnRef = useRef(null);
  const Otra = IDIOMAS.find((x) => x.lang === otro);

  // Menú del celular: se cierra con Escape (y el foco vuelve al botón) y no deja hacer scroll detrás.
  useEffect(() => {
    if (!menu) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') { setMenu(false); menuBtnRef.current?.focus(); }
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [menu]);
  const cerrarMenu = () => setMenu(false);

  // Scroll: un solo listener, con requestAnimationFrame, que escribe variables CSS.
  useEffect(() => {
    const quieto = prefiereQuieto();
    if (quieto) return undefined;
    let frame = 0;
    const tick = () => {
      frame = 0;
      const h = progreso(heroRef.current, 1, 0);
      heroRef.current?.style.setProperty('--p', h.toFixed(3));
      const l = progreso(laptopRef.current, 1, 0.3);
      laptopRef.current?.style.setProperty('--p', l.toFixed(3));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(tick); };
    tick();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  // El paso activo es el que está cruzando la mitad de la pantalla.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActivo(Number(e.target.dataset.i));
        });
      },
      { rootMargin: '-45% 0px -45% 0px' }
    );
    pasoRefs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="r3">
      <Seo
        title={R360_SEO[lang].title}
        description={R360_SEO[lang].description}
        path={t.path}
        image={R360_SEO[lang].image}
        locale={R360_SEO[lang].ogLocale}
        jsonLd={R360_SEO[lang].jsonLd}
        alternates={[{ lang: 'es', path: COPY.es.path }, { lang: 'en', path: COPY.en.path }, { lang: 'x-default', path: COPY.es.path }]}
      />
      <Helmet>
        <html lang={lang} />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Newsreader:ital,opsz,wght@0,6..72,400..600;1,6..72,400..600&display=swap"
        />
      </Helmet>

      {/* ---------- NAV: enlaces en computadora, menú de hamburguesa en celular ---------- */}
      <header className={`r3-nav${menu ? ' r3-nav-open' : ''}`}>
        <div className="r3-wrap r3-nav-in">
          <Link to={t.path} className="r3-nav-logo" aria-label="Revolución 360">
            <img src={`${IMG}/logo-360-claro.png`} alt="Revolución 360" />
          </Link>
          <nav className="r3-nav-links">
            <a href="#precio">{t.nav.precio}</a>
            <a href="#preguntas">{t.nav.preguntas}</a>
            <a href={ENTRAR_URL}>{t.nav.entrar}</a>
            <a
              href={COPY[otro].path}
              className="r3-lang"
              lang={otro}
              hrefLang={otro}
              aria-label={Otra.nombre}
              onClick={() => recordarIdioma(otro)}
            >
              <Otra.Bandera />{Otra.code}
            </a>
            <a href={APP_URL} className="r3-btn r3-btn-sm">{t.nav.cta}</a>
          </nav>
          <button
            type="button"
            ref={menuBtnRef}
            className="r3-burger"
            aria-expanded={menu}
            aria-controls="r3-menu"
            aria-label={menu ? t.nav.cerrar : t.nav.menu}
            onClick={() => setMenu((m) => !m)}
          >
            <span aria-hidden="true" />
          </button>
        </div>
        <div id="r3-menu" className="r3-menu" hidden={!menu}>
          <div className="r3-wrap r3-menu-in">
            <a href={ENTRAR_URL} className="r3-menu-link" onClick={cerrarMenu}>{t.nav.entrar}</a>
            <a href="#preguntas" className="r3-menu-link" onClick={cerrarMenu}>{t.nav.preguntas}</a>
            <div className="r3-menu-lang">
              <span>{t.nav.idioma}</span>
              <div className="r3-seg" role="group" aria-label={t.nav.idioma}>
                {IDIOMAS.map(({ lang: l, code, nombre, Bandera }) => (
                  <a
                    key={l}
                    href={COPY[l].path}
                    lang={l}
                    hrefLang={l}
                    aria-current={l === lang ? 'page' : undefined}
                    aria-label={nombre}
                    onClick={() => { if (l !== lang) recordarIdioma(l); cerrarMenu(); }}
                  >
                    <Bandera />{code}
                  </a>
                ))}
              </div>
            </div>
            <a href={APP_URL} className="r3-btn r3-btn-yellow r3-btn-block" onClick={cerrarMenu}>{t.nav.cta}</a>
          </div>
        </div>
        {menu && <div className="r3-menu-fondo" onClick={cerrarMenu} aria-hidden="true" />}
      </header>

      {/* ---------- HERO (el único bloque oscuro) ---------- */}
      <section className="r3-hero" ref={heroRef}>
        <div className="r3-wrap r3-hero-text">
          <Link to="/" className="r3-marca">{t.marca} <b>Revolución del Dinero</b></Link>
          <h1>{t.hero.h1a} <span className="r3-ital">{t.hero.h1b}</span></h1>
          <p>{t.hero.texto}</p>
          <div className="r3-hero-cta">
            <a href={APP_URL} className="r3-btn r3-btn-yellow">{t.nav.cta}</a>
            <a href="#funciones" className="r3-link-light">{t.hero.ver}</a>
          </div>
        </div>
        <div className="r3-hero-stage">
          <Telefono src={`${SHOTS}/m-inicio.webp`} alt={t.hero.alt} className="r3-hero-phone" />
        </div>
      </section>

      {/* ---------- EL RECORRIDO: teléfono quieto, pantallas que cambian ---------- */}
      <section className="r3-tour" id="funciones">
        <div className="r3-wrap r3-tour-grid">
          <div className="r3-tour-steps">
            {t.pasos.map((p, i) => (
              <article
                key={p.id}
                className={`r3-step${i === activo ? ' on' : ''}`}
                data-i={i}
                ref={(el) => { pasoRefs.current[i] = el; }}
              >
                <span className="r3-step-label">{p.eyebrow}</span>
                <h2>{p.titulo}</h2>
                <p>{p.texto}</p>
                {/* En celular no hay teléfono fijo: cada paso lleva su pantalla. */}
                <Telefono src={`${SHOTS}/m-${p.id}.webp`} alt={t.pantallaDe(p.eyebrow)} className="r3-step-phone" />
              </article>
            ))}
          </div>
          <div className="r3-tour-stage" aria-hidden="true">
            <div className="r3-tour-sticky">
              <div className="r3-phone r3-phone-stack">
                <div className="r3-phone-screen">
                  {t.pasos.map((p, i) => (
                    <img
                      key={p.id}
                      src={`${SHOTS}/m-${p.id}.webp`}
                      alt=""
                      className={i === activo ? 'on' : i < activo ? 'past' : ''}
                      loading={i < 2 ? 'eager' : 'lazy'}
                    />
                  ))}
                </div>
                <span className="r3-phone-island" />
              </div>
              <div className="r3-dots">
                {t.pasos.map((p, i) => <span key={p.id} className={i === activo ? 'on' : ''} />)}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- EN EL COMPUTADOR ---------- */}
      <section className="r3-laptop-sec" ref={laptopRef}>
        <div className="r3-wrap">
          <div className="r3-head">
            <h2>{t.laptop.h2}</h2>
            <p>{t.laptop.texto}</p>
          </div>
          <div className="r3-laptop">
            <div className="r3-laptop-lid">
              <div className="r3-laptop-screen">
                <img src={`${SHOTS}/d-inicio.webp`} alt={t.laptop.alt} loading="lazy" />
              </div>
            </div>
            <div className="r3-laptop-base" aria-hidden="true" />
          </div>
        </div>
      </section>

      {/* ---------- QUIÉN ESTÁ DETRÁS ---------- */}
      <section className="r3-sec r3-quien-sec">
        <div className="r3-wrap r3-quien">
          <img src={`${IMG}/jonathan-evento.webp`} alt={t.quien.alt} loading="lazy" width="1000" height="1000" />
          <div className="r3-quien-text">
            <h2>{t.quien.h2}</h2>
            <p>{t.quien.texto}</p>
            <Link to="/">{t.quien.link}</Link>
          </div>
        </div>
      </section>

      {/* ---------- PRECIO ---------- */}
      <section className="r3-sec" id="precio">
        <div className="r3-wrap r3-price-wrap">
          <div className="r3-head">
            <h2>{t.precio.titulo}</h2>
          </div>
          <div className="r3-price">
            <span className="r3-label">{t.precio.label}</span>
            <div className="r3-price-big">US$1</div>
            <p className="r3-price-after">{t.precio.despues}</p>
            <p className="r3-price-renueva">{t.precio.renueva}</p>
            <ul>
              {t.precio.incluye.map((x) => <li key={x}>{x}</li>)}
            </ul>
            <a href={APP_URL} className="r3-btn r3-btn-block">{t.nav.cta}</a>
            <p className="r3-note">{t.precio.nota}</p>
          </div>
          <p className="r3-aviso">{t.precio.aviso}</p>
        </div>
      </section>

      {/* ---------- PREGUNTAS FRECUENTES ---------- */}
      <section className="r3-sec r3-faq-sec" id="preguntas">
        <div className="r3-wrap r3-faq-wrap">
          <h2>{t.faq.titulo}</h2>
          <div className="r3-faq">
            {t.faq.items.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- CIERRE ---------- */}
      <section className="r3-final">
        <div className="r3-wrap">
          <h2>{t.final}</h2>
          <a href={APP_URL} className="r3-btn">{t.nav.cta}</a>
        </div>
      </section>

      <footer className="r3-footer">
        <div className="r3-wrap">
          <div className="r3-footer-top">
            <div className="r3-footer-brand">
              <img src={`${IMG}/sello-negro.png`} alt="" />
              <p>
                <b>Revolución 360</b>
                <span>{t.footer.herramienta} <Link to="/">Revolución del Dinero</Link></span>
              </p>
            </div>
            <nav className="r3-footer-links" aria-label={t.footer.paginas}>
              <a href="#preguntas">{t.nav.preguntas}</a>
              <a href={ENTRAR_URL}>{t.nav.entrar}</a>
              <Link to="/terminos">{t.footer.terminos}</Link>
              <a href={COPY[otro].path} lang={otro} hrefLang={otro} onClick={() => recordarIdioma(otro)}>
                <Otra.Bandera />{Otra.nombre}
              </a>
            </nav>
          </div>
          <div className="r3-footer-legal">
            <span>{t.footer.ilustrativas}</span>
            <span>© 2026 Revolución del Dinero</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default R360;

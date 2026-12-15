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
import { useEffect, useRef, useState } from 'react';
import { refActual } from '../referido';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import Seo from '../components/Seo';
import { R360_SEO, R360_OG_IMAGE } from '../seoData';
import './R360.css';

// La app ya está abierta (Jonathan, 8 dic 2026): los botones llevan al registro.
// `?lang=` hace que la app abra en el mismo idioma de esta página (la app lo guarda en su cookie).
const APP = 'https://app.revoluciondeldinero.com';

const IMG = '/360';

// Textos de la página en español (/360) e inglés (/en/360), decisión de Jonathan del 14 dic 2026.
// Mismo precio para todos: US$1 el primer mes, después US$8 al mes o US$80 al año.
// Las capturas del teléfono siguen en español: cuando se saquen de la app en inglés, cada idioma tendrá las suyas.
export const COPY = {
  es: {
    path: '/360',
    nav: { precio: 'Precio', entrar: 'Entrar', cta: 'Empezar por US$1' },
    hero: {
      h1: 'Haz tu plan del año y cierra cada mes.',
      texto: 'Una app para llevar tu dinero del año, mes a mes. Lo anotas tú, sin conectar tu banco. El primer mes cuesta US$1.',
      ver: 'Ver cómo funciona', alt: 'Pantalla de inicio de Revolución 360',
      cuenta: '¿Ya tienes cuenta?',
    },
    pantallaDe: (x) => `Pantalla de ${x}`,
    // Orden (15 dic 2026): primero lo que hace distinta a la app, el plan del año y el cierre de mes.
    // Inicio ya se ve en el hero; Inversiones quedó como una frase en Metas (en la app está en Patrimonio).
    pasos: [
      { id: 'plan', eyebrow: 'Plan anual', titulo: 'Desde enero sabes cuánto te va a sobrar en el año.',
        texto: 'Anotas lo que entra y lo que sale cada mes. Te pagan semanal, quincenal o mensual, en tu moneda: el plan se arma con eso.' },
      { id: 'cierre', eyebrow: 'Cierre de mes', titulo: 'Cierras el mes en cinco minutos.',
        texto: 'Una vez al mes la app te pregunta qué quedó pendiente, revisas tus saldos contra el banco y ajustas el mes que viene.' },
      { id: 'hoy', eyebrow: 'Por pagar', titulo: 'Cuando pagas algo, lo marcas',
        texto: 'Ves lo que te toca pagar. Marcas el alquiler como pagado y la app hace el resto: sale el dinero de tu cuenta, baja la deuda si era una cuota y sube tu meta si era un ahorro. No tienes que anotar cada café.' },
      { id: 'metas', eyebrow: 'Metas', titulo: 'Ahorra sabiendo para qué.',
        texto: 'El viaje que llevas años aplazando o el fondo de emergencia: cada meta con lo que llevas y cuándo llegas a este ritmo. Y en Patrimonio, tus inversiones, con lo que pusiste y lo que valen hoy.' },
      { id: 'deudas', eyebrow: 'Deudas e impuestos', titulo: 'Sabes cuándo terminas de pagar cada deuda.',
        texto: 'Con cada cuota ves cuánto se fue en intereses y cuánto bajó de verdad la deuda. Y si trabajas por tu cuenta, te ayuda a apartar lo de los impuestos.' },
      { id: 'diagnostico', eyebrow: 'Tu diagnóstico', titulo: '«Te falta un colchón para los imprevistos.»',
        texto: 'La app mira tus números y te dice cómo vas, en palabras y con tu siguiente paso. Por ejemplo, cuántos meses aguantas sin sueldo.' },
      { id: 'academia', eyebrow: 'Academia y retos', titulo: 'Retos de 7 y de 30 días, y una racha semanal.',
        texto: 'Una guía para arrancar con la app y clases cortas que vamos sumando. Así, el presupuesto que empiezas en enero no se queda en febrero.' },
    ],
    // Quién está detrás (15 dic 2026): foto de Jonathan en un evento. Borrador: él reescribe el texto.
    quien: {
      h2: 'Soy Jonathan González.',
      texto: 'Enseño finanzas personales en español, en eventos presenciales y en la Ruta del Revolucionario. Revolución 360 es la app donde ese plan sigue durante el año.',
      link: 'Conoce Revolución del Dinero', alt: 'Jonathan González en un evento de Revolución del Dinero',
    },
    laptop: { h2: 'También en la computadora.', texto: 'La misma app, con todo tu año a la vista.', alt: 'Revolución 360 en la computadora' },
    precio: {
      titulo: 'Empiezas por un dólar.', label: 'El primer mes',
      despues: <>Después, <b>US$8 al mes</b> o <b>US$80 al año</b>. Con el año te ahorras US$16.</>,
      incluye: ['Plan anual, metas, deudas, inversiones y cuentas', 'Cierre de mes guiado y tu diagnóstico', 'Academia, retos y racha'],
      nota: 'Se cobra en dólares estadounidenses. Necesitas una tarjeta para registrarte.',
      aviso: '¿Eres de Revolución Base o del Círculo Privado? Revolución 360 va incluida en tu año, sin costo.',
    },
    final: 'No hace falta ganar más para arrancar. Hace falta saber qué está pasando con lo que ya entra.',
    footer: { herramienta: 'Una herramienta de', terminos: 'Términos', ilustrativas: 'Las cifras de las pantallas son ilustrativas.' },
  },
  en: {
    path: '/en/360',
    nav: { precio: 'Pricing', entrar: 'Sign in', cta: 'Start for US$1' },
    hero: {
      h1: 'Plan your year and close every month.',
      texto: 'An app to run your money for the year, month by month. You write it down yourself, without connecting your bank. The first month costs US$1.',
      ver: 'See how it works', alt: 'Revolución 360 home screen',
      cuenta: 'Already have an account?',
    },
    pantallaDe: (x) => `${x} screen`,
    pasos: [
      { id: 'plan', eyebrow: 'Yearly plan', titulo: "From January you know how much you'll have left over for the year.",
        texto: 'Write down what comes in and goes out each month. Paid weekly, every two weeks or monthly, in your currency: the plan is built around that.' },
      { id: 'cierre', eyebrow: 'Month close', titulo: 'Close the month in five minutes.',
        texto: "Once a month the app asks what's still pending, you check your balances against the bank and adjust the month ahead." },
      { id: 'hoy', eyebrow: 'To pay', titulo: 'When you pay something, you tick it off',
        texto: "You see what's due. Mark the rent as paid and the app does the rest: the money leaves your account, the debt goes down if it was a repayment and your goal goes up if it was savings. You don't log every coffee." },
      { id: 'metas', eyebrow: 'Goals', titulo: 'Save knowing what for.',
        texto: "The trip you've been putting off for years or your emergency fund: every goal with how far along you are and when you'll get there at this pace. And under Net worth, your investments, with what you put in and what they're worth today." },
      { id: 'deudas', eyebrow: 'Debts and taxes', titulo: "You know when you'll finish paying each debt.",
        texto: 'With every repayment you see how much went to interest and how much the debt really dropped. And if you work for yourself, it helps you set aside money for taxes.' },
      { id: 'diagnostico', eyebrow: 'Your check-up', titulo: '“You need a cushion for the unexpected.”',
        texto: "The app looks at your numbers and tells you how you're doing, in plain words and with your next step. For example, how many months you could last without a paycheck." },
      { id: 'academia', eyebrow: 'Academy and challenges', titulo: '7- and 30-day challenges, and a weekly streak.',
        texto: 'A guide to get started with the app and short lessons we keep adding. So the budget you start in January is still going in February.' },
    ],
    quien: {
      h2: "I'm Jonathan González.",
      texto: 'I teach personal finance in Spanish, at live events and in the Ruta del Revolucionario. Revolución 360 is the app where that plan keeps going through the year.',
      link: 'About Revolución del Dinero', alt: 'Jonathan González at a Revolución del Dinero event',
    },
    laptop: { h2: 'On your computer too.', texto: 'The same app, with your whole year in view.', alt: 'Revolución 360 on a computer' },
    precio: {
      titulo: 'Start for one dollar.', label: 'Your first month',
      despues: <>Then <b>US$8 a month</b> or <b>US$80 a year</b>. The yearly plan saves you US$16.</>,
      incluye: ['Yearly plan, goals, debts, investments and accounts', 'Guided month close and your check-up', 'Academy, challenges and streak'],
      nota: 'Charged in US dollars. You need a card to sign up.',
      aviso: 'In Revolución Base or the Círculo Privado? Revolución 360 is included in your year at no cost.',
    },
    final: "You don't need to earn more to get started. You need to know what's happening with what already comes in.",
    footer: { herramienta: 'A tool by', terminos: 'Terms', ilustrativas: 'Figures on the screens are for illustration only.' },
  },
};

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
  const otro = lang === 'es' ? 'en' : 'es';
  const ref = refActual();
  const APP_URL = `${APP}/registro?lang=${lang}${ref ? `&ref=${ref}` : ''}`;
  const ENTRAR_URL = `${APP}/entrar?lang=${lang}`;
  const heroRef = useRef(null);
  const laptopRef = useRef(null);
  const pasoRefs = useRef([]);
  const [activo, setActivo] = useState(0);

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
        image={R360_OG_IMAGE}
        locale={R360_SEO[lang].ogLocale}
        alternates={[{ lang: 'es', path: COPY.es.path }, { lang: 'en', path: COPY.en.path }, { lang: 'x-default', path: COPY.es.path }]}
      />
      <Helmet>
        <html lang={lang} />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Newsreader:ital,opsz,wght@0,6..72,400..600;1,6..72,400..600&display=swap"
        />
      </Helmet>

      {/* ---------- NAV ---------- */}
      <header className="r3-nav">
        <div className="r3-wrap r3-nav-in">
          <Link to={t.path} className="r3-nav-logo" aria-label="Revolución 360">
            <img src={`${IMG}/logo-360-claro.png`} alt="Revolución 360" />
          </Link>
          <nav className="r3-nav-links">
            <a href="#precio">{t.nav.precio}</a>
            <a href={ENTRAR_URL}>{t.nav.entrar}</a>
            <a
              href={COPY[otro].path}
              className="r3-lang"
              lang={otro}
              hrefLang={otro}
              aria-label={otro === 'en' ? 'English' : 'Español'}
              onClick={() => recordarIdioma(otro)}
            >
              {otro.toUpperCase()}
            </a>
            <a href={APP_URL} className="r3-btn r3-btn-sm">{t.nav.cta}</a>
          </nav>
        </div>
      </header>

      {/* ---------- HERO (el único bloque oscuro) ---------- */}
      <section className="r3-hero" ref={heroRef}>
        <div className="r3-wrap r3-hero-text">
          <h1>{t.hero.h1}</h1>
          <p>{t.hero.texto}</p>
          <div className="r3-hero-cta">
            <a href={APP_URL} className="r3-btn r3-btn-yellow">{t.nav.cta}</a>
            <a href="#funciones" className="r3-link-light">{t.hero.ver}</a>
          </div>
          <p className="r3-hero-cuenta">{t.hero.cuenta} <a href={ENTRAR_URL}>{t.nav.entrar}</a></p>
        </div>
        <div className="r3-hero-stage">
          <Telefono src={`${IMG}/m-inicio.webp`} alt={t.hero.alt} className="r3-hero-phone" />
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
                <Telefono src={`${IMG}/m-${p.id}.webp`} alt={t.pantallaDe(p.eyebrow)} className="r3-step-phone" />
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
                      src={`${IMG}/m-${p.id}.webp`}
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
                <img src={`${IMG}/d-inicio.webp`} alt={t.laptop.alt} loading="lazy" />
              </div>
            </div>
            <div className="r3-laptop-base" aria-hidden="true" />
          </div>
        </div>
      </section>

      {/* ---------- QUIÉN ESTÁ DETRÁS ---------- */}
      <section className="r3-sec r3-quien-sec">
        <div className="r3-wrap r3-quien">
          <img src="/assets/jonathan-og.jpg" alt={t.quien.alt} loading="lazy" width="1200" height="630" />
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
            <ul>
              {t.precio.incluye.map((x) => <li key={x}>{x}</li>)}
            </ul>
            <a href={APP_URL} className="r3-btn r3-btn-block">{t.nav.cta}</a>
            <p className="r3-note">{t.precio.nota}</p>
          </div>
          <p className="r3-aviso">{t.precio.aviso}</p>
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
        <div className="r3-wrap r3-footer-in">
          <div className="r3-footer-brand">
            <img src={`${IMG}/sello-negro.png`} alt="Revolución del Dinero" />
            <span>{t.footer.herramienta} <Link to="/">Revolución del Dinero</Link></span>
          </div>
          <div className="r3-footer-meta">
            <a href={ENTRAR_URL}>{t.nav.entrar}</a>
            <Link to="/terminos">{t.footer.terminos}</Link>
            <span>{t.footer.ilustrativas}</span>
            <span>© 2026 Revolución del Dinero</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default R360;

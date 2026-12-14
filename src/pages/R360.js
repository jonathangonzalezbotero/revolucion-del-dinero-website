/**
 * /360 — Revolución 360, la app.
 *
 * Página de producto al estilo de las páginas de Apple: el teléfono se queda quieto y las
 * pantallas cambian mientras haces scroll. Las pantallas son capturas de la app real
 * (8 dic 2026) con una persona de demostración: sin el nombre ni el negocio de Jonathan,
 * cifras ilustrativas.
 *
 * Diseño: sistema de diseño de Revolución del Dinero (papel, tinta, amarillo #F2CD00,
 * Newsreader + Geist). Un solo bloque oscuro por página: el hero.
 *
 * Imágenes en public/360/. Para cambiar una pantalla, reemplaza su .webp (390×844 a 2x).
 */
import { useEffect, useRef, useState } from 'react';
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
    nav: { funciones: 'Funciones', precio: 'Precio', entrar: 'Entrar', cta: 'Empezar por US$1' },
    hero: {
      h1a: 'Tu dinero, por fin,', h1b: 'en un solo lugar.',
      texto: 'Tu dinero vive en tres bancos, dos tarjetas y una nota del teléfono. Revolución 360 lo pone todo en un solo lugar.',
      ver: 'Ver cómo funciona ›', alt: 'Pantalla de inicio de Revolución 360',
    },
    frase: 'Vas a hacer tu plan del año, vas a cerrar cada mes y te vas a dar cuenta de a dónde se va tu dinero antes de que se vaya.',
    pantallaDe: (x) => `Pantalla de ${x}`,
    pasos: [
      { id: 'inicio', eyebrow: 'Inicio', titulo: 'Abres la app y sabes cómo vas.',
        texto: 'Cuánto entra y cuánto sale este mes, cuánto te falta por pagar y cuánto tienes en total. Se acabó abrir la app del banco en la noche sin saber qué hacer con lo que ves.' },
      { id: 'hoy', eyebrow: 'Por pagar', titulo: 'Pagas algo, lo marcas, y ya.',
        texto: 'En Inicio ves lo que te toca pagar. Marcas el alquiler como pagado, ahí mismo, y la app hace el resto: sale el dinero de tu cuenta, baja la deuda si era una cuota y sube tu meta si era un ahorro. No tienes que anotar cada café ni cuadrar nada a mano.' },
      { id: 'plan', eyebrow: 'Plan anual', titulo: 'Tu año completo, en una sola pantalla.',
        texto: 'Anotas lo que entra y lo que sale cada mes y, desde enero, ves cuánto te va a sobrar en el año. Si solo quieres planear, con esto ya tienes.' },
      { id: 'metas', eyebrow: 'Metas', titulo: 'Ahorra sabiendo para qué.',
        texto: 'El viaje que llevas años aplazando, el fondo de emergencia, la deuda que te quieres sacar de encima. Cada meta con su fecha, lo que llevas y cuándo llegas si sigues a este ritmo.' },
      { id: 'deudas', eyebrow: 'Deudas e impuestos', titulo: 'Tus deudas, con fecha de salida.',
        texto: 'Cuánto debes, cuánto pagas cada mes y cuándo termina cada una. Con cada cuota ves cuánto se fue en intereses y cuánto bajó de verdad la deuda. Y si trabajas por tu cuenta, te ayuda a apartar lo de los impuestos para que no te tome por sorpresa.' },
      { id: 'inversiones', eyebrow: 'Inversiones', titulo: 'Lo que tienes invertido, sin hojas de Excel.',
        texto: 'Tus ETF, tu fondo de pensión, tu cripto y hasta tu casa: cuánto pusiste y cuánto vale hoy, todo junto. Lo escribes tú, sin conectar tu banco.' },
      { id: 'cierre', eyebrow: 'Cierre de mes', titulo: 'Cierras el mes en cinco minutos.',
        texto: 'Una vez al mes la app te pregunta qué quedó pendiente, revisas tus saldos contra el banco y ajustas el mes que viene. El mes ya no se acaba sin que sepas qué pasó.' },
      { id: 'diagnostico', eyebrow: 'Tu diagnóstico', titulo: 'Lo que nadie te había dicho de tu dinero.',
        texto: 'Cuánto te sobra, cuánto ahorras, cuánto se te va en deudas y cuántos meses aguantas sin sueldo. En palabras, con tu siguiente paso, y sin regañarte.' },
      { id: 'academia', eyebrow: 'Academia y retos', titulo: 'Aprendes y, esta vez, no lo sueltas.',
        texto: 'Una guía para arrancar con la app, retos de 7 y de 30 días y una racha semanal. Las clases cortas las vamos sumando. Así, el presupuesto que empiezas en enero no se queda en febrero.' },
    ],
    hecho: {
      eyebrow: 'Hecho para ti', titulo: 'No tienes que saber de finanzas para poner tu dinero en orden.',
      items: [
        { img: 'il-billetera.webp', titulo: 'Todo junto, por fin', texto: 'Bancos, tarjetas, efectivo y deudas en una sola pantalla.' },
        { img: 'il-meta.webp', titulo: 'Metas con fecha', texto: 'Le pones fecha a tu meta y sabes cuánto apartar cada mes.' },
        { img: 'il-racha.webp', titulo: 'Para que no lo sueltes', texto: 'Retos cortos y una racha semanal que te traen de vuelta.' },
        { img: 'il-seguridad.webp', titulo: 'Sin las claves de tu banco', texto: 'Tú anotas lo que quieres. Nadie entra a tus cuentas.' },
        { img: 'il-planta.webp', titulo: 'Aprendes mientras la usas', texto: 'Una guía para arrancar y clases cortas que vamos sumando.' },
        { img: 'il-calendario.webp', titulo: 'Se ajusta a cómo te pagan', texto: 'Semanal, quincenal o mensual, y en tu moneda: tu plan se arma con eso.' },
      ],
    },
    laptop: { eyebrow: 'También en tu computadora', h2a: 'Y cuando quieras verlo en grande,', h2b: 'también.', texto: 'La misma app en la computadora, con todo tu año a la vista.', alt: 'Revolución 360 en la computadora' },
    precio: {
      eyebrow: 'Precio', titulo: 'Empiezas por un dólar.', label: 'El primer mes',
      despues: <>Después, <b>US$8 al mes</b> o <b>US$80 al año</b>.</>,
      incluye: ['Plan anual, metas, deudas, inversiones y cuentas', 'Cierre de mes guiado y tu diagnóstico', 'Academia, retos y racha'],
      nota: 'Se cobra en dólares estadounidenses. Necesitas una tarjeta para registrarte.',
      avisoTitulo: '¿Eres de Revolución Base o del Círculo Privado?', avisoTexto: 'Revolución 360 va incluida en tu año, sin costo.',
    },
    final: { a: 'Deja de adivinar', b: 'a dónde se va tu dinero.' },
    footer: { herramienta: 'Una herramienta de', terminos: 'Términos', ilustrativas: 'Las cifras de las pantallas son ilustrativas.' },
  },
  en: {
    path: '/en/360',
    nav: { funciones: 'Features', precio: 'Pricing', entrar: 'Sign in', cta: 'Start for US$1' },
    hero: {
      h1a: 'All your money,', h1b: 'finally in one place.',
      texto: 'Your money lives in three banks, two cards and a note on your phone. Revolución 360 brings it all together in one place.',
      ver: 'See how it works ›', alt: 'Revolución 360 home screen',
    },
    frase: "You'll plan your year, close every month and see where your money goes before it's gone.",
    pantallaDe: (x) => `${x} screen`,
    pasos: [
      { id: 'inicio', eyebrow: 'Home', titulo: 'Open the app and know where you stand.',
        texto: "What's coming in and going out this month, what you still have to pay and how much you have in total. No more opening your banking app at night with no idea what to make of it." },
      { id: 'hoy', eyebrow: 'To pay', titulo: 'Pay something, tick it off, done.',
        texto: "Home shows you what's due. Mark the rent as paid right there and the app does the rest: the money leaves your account, the debt goes down if it was a repayment and your goal goes up if it was savings. No logging every coffee, no balancing anything by hand." },
      { id: 'plan', eyebrow: 'Yearly plan', titulo: 'Your whole year on one screen.',
        texto: "Write down what comes in and goes out each month and, from January, see how much you'll have left over for the year. If all you want is to plan, this is all you need." },
      { id: 'metas', eyebrow: 'Goals', titulo: 'Save knowing what for.',
        texto: "The trip you've been putting off for years, your emergency fund, the debt you want gone. Every goal with its date, how far along you are and when you'll get there at this pace." },
      { id: 'deudas', eyebrow: 'Debts and taxes', titulo: 'Your debts, with an end date.',
        texto: "How much you owe, how much you pay each month and when each one ends. With every repayment you see how much went to interest and how much the debt really dropped. And if you work for yourself, it helps you set aside money for taxes so they don't catch you off guard." },
      { id: 'inversiones', eyebrow: 'Investments', titulo: 'Everything you\'ve invested, no spreadsheets.',
        texto: "Your ETFs, your retirement fund, your crypto and even your home: what you put in and what it's worth today, all together. You enter it yourself, without connecting your bank." },
      { id: 'cierre', eyebrow: 'Month close', titulo: 'Close the month in five minutes.',
        texto: "Once a month the app asks what's still pending, you check your balances against the bank and adjust the month ahead. No more months ending without knowing what happened." },
      { id: 'diagnostico', eyebrow: 'Your check-up', titulo: 'What no one ever told you about your money.',
        texto: "How much you have left over, how much you save, how much goes to debt and how many months you could last without a paycheck. In plain words, with your next step, and no lecturing." },
      { id: 'academia', eyebrow: 'Academy and challenges', titulo: 'You learn, and this time it sticks.',
        texto: "A guide to get started with the app, 7- and 30-day challenges and a weekly streak. We keep adding short lessons. So the budget you start in January is still going in February." },
    ],
    hecho: {
      eyebrow: 'Made for you', titulo: "You don't need to know finance to get your money in order.",
      items: [
        { img: 'il-billetera.webp', titulo: 'Everything together, finally', texto: 'Banks, cards, cash and debts on a single screen.' },
        { img: 'il-meta.webp', titulo: 'Goals with a date', texto: 'Give your goal a date and know how much to set aside each month.' },
        { img: 'il-racha.webp', titulo: 'So you stick with it', texto: 'Short challenges and a weekly streak that bring you back.' },
        { img: 'il-seguridad.webp', titulo: 'No bank passwords', texto: 'You enter what you want. No one gets into your accounts.' },
        { img: 'il-planta.webp', titulo: 'Learn as you go', texto: 'A guide to get started and short lessons we keep adding.' },
        { img: 'il-calendario.webp', titulo: 'Fits how you get paid', texto: 'Weekly, fortnightly or monthly, and in your currency: your plan is built around it.' },
      ],
    },
    laptop: { eyebrow: 'On your computer too', h2a: 'And when you want the big picture,', h2b: "it's there.", texto: 'The same app on your computer, with your whole year in view.', alt: 'Revolución 360 on a computer' },
    precio: {
      eyebrow: 'Pricing', titulo: 'Start for one dollar.', label: 'Your first month',
      despues: <>Then <b>US$8 a month</b> or <b>US$80 a year</b>.</>,
      incluye: ['Yearly plan, goals, debts, investments and accounts', 'Guided month close and your check-up', 'Academy, challenges and streak'],
      nota: 'Charged in US dollars. You need a card to sign up.',
      avisoTitulo: 'Are you in Revolución Base or the Círculo Privado?', avisoTexto: 'Revolución 360 is included in your year at no cost.',
    },
    final: { a: 'Stop guessing', b: 'where your money goes.' },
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

// Código de referido (cookie r360_ref que deja /r/<código>). Se valida igual que en el servidor.
function codigoRef() {
  if (typeof document === 'undefined') return null;
  const m = document.cookie.match(/(?:^|;\s*)r360_ref=([^;]*)/);
  const v = m ? m[1].trim().toLowerCase() : '';
  return /^[a-z0-9]{4,16}$/.test(v) ? v : null;
}

function R360({ lang = 'es' }) {
  const t = COPY[lang];
  const otro = lang === 'es' ? 'en' : 'es';
  const ref = codigoRef();
  const APP_URL = `${APP}/registro?lang=${lang}${ref ? `&ref=${ref}` : ''}`;
  const ENTRAR_URL = `${APP}/entrar?lang=${lang}`;
  const heroRef = useRef(null);
  const fraseRef = useRef(null);
  const laptopRef = useRef(null);
  const pasoRefs = useRef([]);
  const [activo, setActivo] = useState(0);
  const [palabras, setPalabras] = useState(0);

  // Scroll: un solo listener, con requestAnimationFrame, que escribe variables CSS.
  useEffect(() => {
    const quieto = prefiereQuieto();
    let frame = 0;
    const total = t.frase.split(' ').length;
    const tick = () => {
      frame = 0;
      if (!quieto) {
        const h = progreso(heroRef.current, 1, 0);
        heroRef.current?.style.setProperty('--p', h.toFixed(3));
        const l = progreso(laptopRef.current, 1, 0.3);
        laptopRef.current?.style.setProperty('--p', l.toFixed(3));
      }
      const f = progreso(fraseRef.current, 0.75, 0.6);
      setPalabras(quieto ? total : Math.round(f * total));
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
  }, [t.frase]);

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

  // Entradas suaves de los bloques (.r3-in).
  useEffect(() => {
    const els = document.querySelectorAll('.r3-reveal');
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('r3-in'); io.unobserve(e.target); }
      }),
      { threshold: 0.15 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const palabrasFrase = t.frase.split(' ');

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
            <a href="#funciones">{t.nav.funciones}</a>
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
          <img className="r3-hero-logo" src={`${IMG}/logo-360-oscuro.png`} alt="Revolución 360" />
          <h1>{t.hero.h1a} <span className="r3-ital">{t.hero.h1b}</span></h1>
          <p>{t.hero.texto}</p>
          <div className="r3-hero-cta">
            <a href={APP_URL} className="r3-btn r3-btn-yellow">{t.nav.cta}</a>
            <a href="#funciones" className="r3-link-light">{t.hero.ver}</a>
          </div>
        </div>
        <div className="r3-hero-stage">
          <img className="r3-hero-glow" src={`${IMG}/m-inicio.webp`} alt="" aria-hidden="true" />
          <Telefono src={`${IMG}/m-inicio.webp`} alt={t.hero.alt} className="r3-hero-phone" />
        </div>
      </section>

      {/* ---------- LA FRASE ---------- */}
      <section className="r3-frase" ref={fraseRef}>
        <div className="r3-frase-sticky">
          <div className="r3-wrap">
            <p>
              {palabrasFrase.map((w, i) => (
                <span key={i} className={i < palabras ? 'on' : ''}>{w} </span>
              ))}
            </p>
          </div>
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
                <span className="r3-eyebrow">{p.eyebrow}</span>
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

      {/* ---------- HECHO PARA TI ---------- */}
      <section className="r3-sec">
        <div className="r3-wrap">
          <div className="r3-head r3-reveal">
            <span className="r3-eyebrow">{t.hecho.eyebrow}</span>
            <h2>{t.hecho.titulo}</h2>
          </div>
          <div className="r3-bento">
            {t.hecho.items.map((h) => (
              <div className="r3-card r3-reveal" key={h.titulo}>
                <img src={`${IMG}/${h.img}`} alt="" loading="lazy" />
                <h3>{h.titulo}</h3>
                <p>{h.texto}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- EN EL COMPUTADOR ---------- */}
      <section className="r3-laptop-sec" ref={laptopRef}>
        <div className="r3-wrap">
          <div className="r3-head r3-reveal">
            <span className="r3-eyebrow">{t.laptop.eyebrow}</span>
            <h2>{t.laptop.h2a} <span className="r3-ital">{t.laptop.h2b}</span></h2>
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

      {/* ---------- PRECIO ---------- */}
      <section className="r3-sec" id="precio">
        <div className="r3-wrap r3-price-wrap">
          <div className="r3-head r3-reveal">
            <span className="r3-eyebrow">{t.precio.eyebrow}</span>
            <h2>{t.precio.titulo}</h2>
          </div>
          <div className="r3-price r3-reveal">
            <span className="r3-label">{t.precio.label}</span>
            <div className="r3-price-big">US$1</div>
            <p className="r3-price-after">{t.precio.despues}</p>
            <ul>
              {t.precio.incluye.map((x) => <li key={x}>{x}</li>)}
            </ul>
            <a href={APP_URL} className="r3-btn r3-btn-block">{t.nav.cta}</a>
            <p className="r3-note">{t.precio.nota}</p>
          </div>
          <div className="r3-aviso r3-reveal">
            <b>{t.precio.avisoTitulo}</b>
            <span>{t.precio.avisoTexto}</span>
          </div>
        </div>
      </section>

      {/* ---------- CIERRE ---------- */}
      <section className="r3-final">
        <div className="r3-wrap r3-reveal">
          <h2>{t.final.a} <span className="r3-ital">{t.final.b}</span></h2>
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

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
import { R360_TITLE, R360_DESCRIPTION, R360_OG_IMAGE } from '../seoData';
import './R360.css';

// La app ya está abierta (Jonathan, 8 dic 2026): los botones llevan al registro.
const APP_URL = 'https://app.revoluciondeldinero.com/registro';
const ENTRAR_URL = 'https://app.revoluciondeldinero.com/entrar';

const IMG = '/360';

const PASOS = [
  {
    id: 'inicio',
    eyebrow: 'Inicio',
    titulo: 'Cada mañana sabes qué te falta por pagar.',
    texto: 'Abres la app y ves cuánto te sobra este mes, qué se paga hoy y qué falta por pagar. Se acabó revisar el app del banco en la noche sin saber qué hacer con lo que ves.',
  },
  {
    id: 'hoy',
    eyebrow: 'Hoy',
    titulo: 'Pagas algo, lo marcas, y ya.',
    texto: 'Marcas el arriendo como pagado y la app hace el resto: sale la plata de tu cuenta, baja la deuda si era una cuota y sube tu meta si era un ahorro. No tienes que anotar cada café ni cuadrar nada a mano.',
  },
  {
    id: 'plan',
    eyebrow: 'Plan anual',
    titulo: 'Tu año completo, en una sola pantalla.',
    texto: 'Vas a poner lo que entra y lo que sale, mes a mes, y desde enero vas a saber cuánto te sobra en el año. Si eres de los que solo quieren planear, con esto ya tienes.',
  },
  {
    id: 'metas',
    eyebrow: 'Metas',
    titulo: 'Ahorra sabiendo para qué.',
    texto: 'El viaje que llevas años aplazando, el fondo de emergencia, la deuda que te quieres sacar de encima. Cada meta con su fecha, lo que llevas y el ritmo al que vas a llegar.',
  },
  {
    id: 'deudas',
    eyebrow: 'Deudas e impuestos',
    titulo: 'Tus deudas, con fecha de salida.',
    texto: 'Cuánto debes, cuánto pagas cada mes y cuándo termina cada una. Con cada cuota ves cuánto se fue en intereses y cuánto bajó de verdad la deuda. Y si trabajas por tu cuenta, te ayuda a apartar lo de los impuestos para que no te coja por sorpresa.',
  },
  {
    id: 'inversiones',
    eyebrow: 'Inversiones',
    titulo: 'Lo que tienes invertido, sin hojas de Excel.',
    texto: 'Tus ETF, tu fondo de pensión, tu cripto y hasta tu apartamento: cuánto pusiste y cuánto vale hoy, todo junto. Lo escribes tú, sin conectar tu banco.',
  },
  {
    id: 'cierre',
    eyebrow: 'Cierre de mes',
    titulo: 'Cierras el mes en cinco minutos.',
    texto: 'Una vez al mes la app te pregunta qué quedó pendiente, revisas tus saldos contra el banco y ajustas el mes que viene. El mes ya no se acaba sin que sepas qué pasó.',
  },
  {
    id: 'diagnostico',
    eyebrow: 'Tu diagnóstico',
    titulo: 'Lo que nadie te había dicho de tu plata.',
    texto: 'Cuánto te sobra, cuánto ahorras, cuánto se te va en deudas y cuántos meses aguantas sin sueldo. En palabras, con tu siguiente paso, y sin regañarte.',
  },
  {
    id: 'proyeccion',
    eyebrow: 'Proyección',
    titulo: 'Tus próximos 12 meses, antes de vivirlos.',
    texto: '¿Y si pierdo un ingreso? ¿Y si dejo de aportar a algo? Mueves una pieza y ves de una qué le pasa a tu saldo.',
  },
  {
    id: 'academia',
    eyebrow: 'Academia y retos',
    titulo: 'Aprendes y, esta vez, no lo sueltas.',
    texto: 'Una guía para arrancar con la app, retos de 7 y de 30 días y una racha que te hace volver. Las clases de plata van llegando de a poco. El presupuesto que empiezas en enero ya no se queda en febrero.',
  },
];

const HECHO = [
  { img: 'il-billetera.webp', titulo: 'Tu plata en un solo lugar', texto: 'Bancos, tarjetas y efectivo, en una sola vista.' },
  { img: 'il-meta.webp', titulo: 'Metas con fecha', texto: 'Sabes cuánto apartar cada mes para llegar.' },
  { img: 'il-racha.webp', titulo: 'El hábito', texto: 'Una racha semanal que te recuerda volver.' },
  { img: 'il-seguridad.webp', titulo: 'Sin conectar tu banco', texto: 'Tú decides qué pones. Lo escribes tú: nadie entra a tus cuentas.' },
  { img: 'il-planta.webp', titulo: 'Academia incluida', texto: 'Empiezas con la guía de la app; las clases de plata van llegando.' },
  { img: 'il-calendario.webp', titulo: 'En tu moneda, a tu ritmo', texto: 'Eliges tu moneda y cada cuánto te pagan. En español y de tú.' },
];

const FRASE = 'Vas a hacer tu plan del año, vas a cerrar cada mes y te vas a dar cuenta de a dónde se va tu plata antes de que se vaya.';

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

function R360() {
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
    const total = FRASE.split(' ').length;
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

  const palabrasFrase = FRASE.split(' ');

  return (
    <div className="r3">
      <Seo title={R360_TITLE} description={R360_DESCRIPTION} path="/360" image={R360_OG_IMAGE} />
      <Helmet>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Newsreader:ital,opsz,wght@0,6..72,400..600;1,6..72,400..600&display=swap"
        />
      </Helmet>

      {/* ---------- NAV ---------- */}
      <header className="r3-nav">
        <div className="r3-wrap r3-nav-in">
          <Link to="/360" className="r3-nav-logo" aria-label="Revolución 360">
            <img src={`${IMG}/logo-360-claro.png`} alt="Revolución 360" />
          </Link>
          <nav className="r3-nav-links">
            <a href="#funciones">Funciones</a>
            <a href="#precio">Precio</a>
            <a href={ENTRAR_URL}>Entrar</a>
            <a href={APP_URL} className="r3-btn r3-btn-sm">Empezar por US$1</a>
          </nav>
        </div>
      </header>

      {/* ---------- HERO (el único bloque oscuro) ---------- */}
      <section className="r3-hero" ref={heroRef}>
        <div className="r3-wrap r3-hero-text">
          <img className="r3-hero-logo" src={`${IMG}/logo-360-oscuro.png`} alt="Revolución 360" />
          <h1>Tu plata, por fin, <span className="r3-ital">en un solo lugar.</span></h1>
          <p>
            Tu plata vive en tres bancos, dos tarjetas y una nota del celular. Revolución 360 la
            pone toda en un solo lugar.
          </p>
          <div className="r3-hero-cta">
            <a href={APP_URL} className="r3-btn r3-btn-yellow">Empezar por US$1</a>
            <a href="#funciones" className="r3-link-light">Ver cómo funciona ›</a>
          </div>
        </div>
        <div className="r3-hero-stage">
          <img className="r3-hero-glow" src={`${IMG}/m-inicio.webp`} alt="" aria-hidden="true" />
          <Telefono src={`${IMG}/m-inicio.webp`} alt="Pantalla de inicio de Revolución 360" className="r3-hero-phone" />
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
            {PASOS.map((p, i) => (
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
                <Telefono src={`${IMG}/m-${p.id}.webp`} alt={`Pantalla de ${p.eyebrow}`} className="r3-step-phone" />
              </article>
            ))}
          </div>
          <div className="r3-tour-stage" aria-hidden="true">
            <div className="r3-tour-sticky">
              <div className="r3-phone r3-phone-stack">
                <div className="r3-phone-screen">
                  {PASOS.map((p, i) => (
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
                {PASOS.map((p, i) => <span key={p.id} className={i === activo ? 'on' : ''} />)}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- HECHO PARA TI ---------- */}
      <section className="r3-sec">
        <div className="r3-wrap">
          <div className="r3-head r3-reveal">
            <span className="r3-eyebrow">Hecho para ti</span>
            <h2>No tienes que saber de finanzas para poner tu plata en orden.</h2>
          </div>
          <div className="r3-bento">
            {HECHO.map((h) => (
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
            <span className="r3-eyebrow">También en tu computador</span>
            <h2>Y cuando quieras verlo en grande, <span className="r3-ital">también.</span></h2>
            <p>La misma app en el computador, con todo tu año a la vista.</p>
          </div>
          <div className="r3-laptop">
            <div className="r3-laptop-lid">
              <div className="r3-laptop-screen">
                <img src={`${IMG}/d-inicio.webp`} alt="Revolución 360 en el computador" loading="lazy" />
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
            <span className="r3-eyebrow">Precio</span>
            <h2>Empiezas por un dólar.</h2>
          </div>
          <div className="r3-price r3-reveal">
            <span className="r3-label">El primer mes</span>
            <div className="r3-price-big">US$1</div>
            <p className="r3-price-after">Después, <b>US$8 al mes</b> o <b>US$80 al año</b>.</p>
            <ul>
              <li>Plan anual, metas, deudas, inversiones y cuentas</li>
              <li>Cierre de mes guiado y tu diagnóstico</li>
              <li>Proyección de 12 meses</li>
              <li>Academia, retos y racha</li>
            </ul>
            <a href={APP_URL} className="r3-btn r3-btn-block">Empezar por US$1</a>
            <p className="r3-note">Se cobra en dólares estadounidenses. Necesitas una tarjeta para registrarte.</p>
          </div>
          <div className="r3-aviso r3-reveal">
            <b>¿Eres de Revolución Base o del Círculo Privado?</b>
            <span>Revolución 360 va incluida en tu año, sin costo.</span>
          </div>
        </div>
      </section>

      {/* ---------- CIERRE ---------- */}
      <section className="r3-final">
        <div className="r3-wrap r3-reveal">
          <h2>Deja de adivinar <span className="r3-ital">a dónde se va tu plata.</span></h2>
          <a href={APP_URL} className="r3-btn">Empezar por US$1</a>
        </div>
      </section>

      <footer className="r3-footer">
        <div className="r3-wrap r3-footer-in">
          <div className="r3-footer-brand">
            <img src={`${IMG}/sello-negro.png`} alt="Revolución del Dinero" />
            <span>Una herramienta de <Link to="/">Revolución del Dinero</Link></span>
          </div>
          <div className="r3-footer-meta">
            <Link to="/terminos">Términos</Link>
            <span>Las cifras de las pantallas son ilustrativas.</span>
            <span>© 2026 Revolución del Dinero</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default R360;

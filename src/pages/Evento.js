/**
 * /evento — taller presencial del sábado 27 de febrero de 2027.
 *
 * Textos aprobados por Jonathan el 16 dic 2026 (sin la donación de septiembre). Compra:
 *   1. POST /api/evento-lead            contacto en Revolución 360, `taller-feb-2027-no-pago`
 *   2. POST /api/create-evento-checkout sesión de Stripe con `oferta: 'taller'`
 *   3. api/stripe-webhook.js            pago confirmado → `taller-feb-2027` + tipo de entrada
 */
import { useEffect, useRef, useState } from 'react';
import './Programa.css';
import './Evento.css';
import FotoTaller from '../assets/images/_MG_0188.webp';
import FotoGrupo from '../assets/images/Comunidad.webp';
import Mentor from '../components/Mentor';
import SiteNav from '../components/SiteNav';
import SiteFooter from '../components/SiteFooter';
import TestimonialsSection from '../components/TestimonialsSection';
import Seo from '../components/Seo';
import { EVENTO_TITLE, EVENTO_DESCRIPTION, EVENTO_JSON_LD } from '../seoData';
import { ENTRADAS, TALLER_DIA, TALLER_FECHA, TALLER_HORARIO, TALLER_LUGAR } from '../config/taller';

const TARDE = [
  ['Creencias limitantes', 'Calificas de 1 a 10 las frases sobre el dinero con las que creciste'],
  ['Qué es libertad financiera', 'Calculas cuánto necesitas al mes para cubrir tus gastos sin tener que trabajar'],
  ['Administrar mi dinero', 'Armas tu plan de gastos mensuales con tus propios números'],
  ['Tranquilidad financiera', 'Ves cómo empezar a ahorrar y armar un fondo de emergencia desde cero'],
];

const PREGUNTAS = [
  ['¿A qué hora llego?', 'Las puertas abren a las 2:30 pm y empezamos a las 3:00 en punto'],
  ['¿Hay parqueadero?', 'Sí, y va incluido'],
  ['¿Hay comida?', 'No. Hay dos descansos, así que come algo antes o trae tu snack'],
  ['¿Me van a vender algo?', 'Sí. Al final presento mis programas durante quince minutos. Si no te interesan, igual te llevas el taller completo'],
  ['¿Y si compro y no puedo ir?', 'No devolvemos el dinero, pero puedes mandar a alguien en tu lugar'],
  ['¿Es en español?', 'Sí, de principio a fin'],
];

const CONTENIDO_PIXEL = 'Taller Febrero 2027';

function Evento() {
  const [tier, setTier] = useState('general');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [pagado, setPagado] = useState(false);

  const formRef = useRef(null);
  const compraRef = useRef(null);
  const nombreRef = useRef(null);
  const abiertoEnRef = useRef(Date.now());
  const leadRef = useRef(false);

  // Al volver de Stripe con el pago hecho. La dirección se limpia para que recargar no repita la compra en el píxel.
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const comprada = ENTRADAS[p.get('entrada')];
    if (p.get('pago') === 'ok' && comprada) {
      window.fbq?.('track', 'Purchase', { value: comprada.precio, currency: 'AUD', content_name: CONTENIDO_PIXEL, content_category: 'taller' });
      setPagado(true);
      window.history.replaceState({}, '', '/evento');
    } else {
      window.fbq?.('track', 'ViewContent', { content_name: CONTENIDO_PIXEL, content_category: 'taller', currency: 'AUD', value: ENTRADAS.general.precio });
    }
  }, []);

  const irAComprar = (nueva) => {
    if (nueva) setTier(nueva);
    compraRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    nombreRef.current?.focus({ preventScroll: true });
  };

  const comprar = async (e) => {
    e.preventDefault();
    const form = formRef.current;
    if (!form.reportValidity()) return;

    const f = new FormData(form);
    const datos = {
      ...Object.fromEntries(['nombre', 'email', 'tel', 'amigoNombre', 'amigoTel', 'empresa'].map((k) => [k, String(f.get(k) || '').trim()])),
      startedAt: abiertoEnRef.current,
    };
    const post = (url, body, extra) => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), ...extra });
    const pixel = { content_name: CONTENIDO_PIXEL, content_category: 'taller', currency: 'AUD', value: ENTRADAS[tier].precio };

    setError('');
    setCargando(true);

    // El contacto se guarda antes del pago, sin esperar la respuesta.
    post('/api/evento-lead', { ...datos, aceptaCorreos: f.get('aceptaCorreos') === 'on' }, { keepalive: true })
      .catch((err) => console.error('evento-lead failed', err));
    if (!leadRef.current) window.fbq?.('track', 'Lead', pixel);
    leadRef.current = true;

    try {
      const res = await post('/api/create-evento-checkout', { ...datos, tier });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) throw new Error(data.error || 'No se pudo iniciar el pago. Intenta de nuevo.');
      window.fbq?.('track', 'InitiateCheckout', pixel);
      window.location.href = data.url;
    } catch (err) {
      console.error('create-evento-checkout failed', err);
      setError(err instanceof TypeError ? 'No se pudo iniciar el pago. Intenta de nuevo.' : err.message);
      setCargando(false);
    }
  };

  const cta = `Apartar mi cupo por $${ENTRADAS[tier].precio}`;

  return (
    <div className="page-programa page-evento">
      <Seo title={EVENTO_TITLE} description={EVENTO_DESCRIPTION} path="/evento" jsonLd={EVENTO_JSON_LD} />

      <SiteNav
        links={[
          { label: 'La tarde', href: '#tarde' },
          { label: 'Entradas', href: '#entradas' },
          { label: 'Preguntas', href: '#faq' },
        ]}
        cta={{ label: 'Apartar mi cupo', onClick: () => irAComprar() }}
      />

      {pagado && <p className="ev-listo" role="status">Tu cupo está apartado. Nos vemos en Robina el {TALLER_DIA}</p>}

      <main>
        <section className="pg-hero on-dark">
          <div className="wrap pg-hero-grid">
            <div className="pg-hero-copy">
              <h1>Tu primer paso hacia la <span className="ital">libertad financiera</span></h1>
              <p className="pg-lead">Una tarde en Gold Coast para sentarte con tus números y salir con tu plan de gastos del mes hecho</p>
              <div className="pg-meta-row">
                <div className="pg-chip"><small>Fecha</small><b>{TALLER_FECHA}</b></div>
                <div className="pg-chip"><small>Hora</small><b>{TALLER_HORARIO}</b></div>
                <div className="pg-chip"><small>Lugar</small><b>{TALLER_LUGAR}</b></div>
                <div className="pg-chip"><small>Entrada</small><b>${ENTRADAS.general.precio} AUD</b></div>
              </div>
              <ul className="pg-check"><li>Tu entrada incluye a alguien más sin costo</li></ul>
              <img className="ev-grupo" src={FotoGrupo} alt="Grupo de asistentes al primer evento de Revolución del Dinero en Gold Coast" />
            </div>

            <div className="pg-formcard-sticky" id="entrar" ref={compraRef}>
              <div className="pg-formcard">
                <h2>Aparta tu cupo</h2>
                <div className="pg-choice">
                  {Object.entries(ENTRADAS).map(([id, x]) => (
                    <button key={id} type="button" className={`pg-opt${tier === id ? ' pg-on' : ''}`} onClick={() => { setTier(id); setError(''); }} aria-pressed={tier === id}>
                      <span className="pg-radio"></span>
                      <span className="pg-opt-body"><b>{x.nombre}, ${x.precio} AUD</b><small>{x.incluye}</small></span>
                    </button>
                  ))}
                </div>

                {error && <div className="pg-error" role="alert">{error}</div>}

                <form ref={formRef} onSubmit={comprar} noValidate>
                  <div className="pg-field"><label htmlFor="evNombre">Nombre completo</label><input id="evNombre" name="nombre" type="text" autoComplete="name" placeholder="Tu nombre y apellido" ref={nombreRef} required /></div>
                  <div className="pg-field"><label htmlFor="evEmail">Correo electrónico</label><input id="evEmail" name="email" type="email" autoComplete="email" placeholder="tucorreo@ejemplo.com" required /></div>
                  <div className="pg-field"><label htmlFor="evTel">Teléfono</label><input id="evTel" name="tel" type="tel" autoComplete="tel" placeholder="+61 ..." required /></div>

                  <div className="pg-hp" aria-hidden="true"><label htmlFor="evEmpresa">Empresa</label><input id="evEmpresa" name="empresa" type="text" tabIndex={-1} autoComplete="off" /></div>

                  <div className="pg-divider">¿Vienes con alguien? <span>Va incluido, no paga extra</span></div>
                  <div className="pg-field"><label htmlFor="evAmigoNombre">Su nombre (opcional)</label><input id="evAmigoNombre" name="amigoNombre" type="text" placeholder="Nombre y apellido" /></div>
                  <div className="pg-field"><label htmlFor="evAmigoTel">Su teléfono (opcional)</label><input id="evAmigoTel" name="amigoTel" type="tel" placeholder="+61 ..." /></div>

                  <label className="acepta-correos">
                    <input type="checkbox" name="aceptaCorreos" defaultChecked />
                    <span>Quiero recibir correos de Revolución del Dinero</span>
                  </label>

                  <button type="submit" className="btn btn-yellow btn-block btn-lg" disabled={cargando}>{cargando ? 'Abriendo el pago…' : cta}</button>
                  <div className="pg-trust"><span>Pago seguro con Stripe</span></div>
                </form>
              </div>
            </div>
          </div>
        </section>

        <section className="ev-sec" id="tarde">
          <div className="wrap ev-tarde">
            <div>
              <h2>Qué vas a hacer esa tarde</h2>
              <dl>
                {TARDE.map(([titulo, texto]) => <div key={titulo}><dt>{titulo}</dt><dd>{texto}</dd></div>)}
              </dl>
            </div>
            <img src={FotoTaller} alt="Asistente trabajando en el workbook durante un taller" loading="lazy" />
          </div>
        </section>

        <section className="ev-sec ev-entradas" id="entradas">
          <div className="wrap">
            <h2>Las dos entradas</h2>
            <div className="ev-tabla">
              {Object.entries(ENTRADAS).map(([id, x]) => (
                <div className="ev-fila" key={id}>
                  <h3>{x.nombre}</h3>
                  <b>${x.precio} <small>AUD</small></b>
                  <p>{x.incluye}</p>
                  <button type="button" className={`btn ${id === 'vip' ? 'btn-ink' : 'btn-outline'}`} onClick={() => irAComprar(id)}>Elegir {x.nombre}</button>
                </div>
              ))}
            </div>
          </div>
        </section>

        <TestimonialsSection eyebrow={null} heading="Lo que dijo la gente al salir del primer evento" />

        <Mentor />

        <section className="ev-sec ev-faq" id="faq">
          <div className="wrap">
            <h2>Preguntas frecuentes</h2>
            <div className="faq-list">
              {PREGUNTAS.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
            </div>
          </div>
        </section>

        <section className="ev-sec ev-cierre">
          <div className="wrap">
            <h2>Nos vemos en Robina el {TALLER_DIA}</h2>
            <button type="button" className="btn btn-yellow btn-lg" onClick={() => irAComprar()}>{cta}</button>
          </div>
        </section>
      </main>

      <SiteFooter
        links={[
          { label: 'Inicio', to: '/' },
          { label: 'Revolución 360', to: '/360' },
          { label: 'Términos', to: '/terminos' },
        ]}
        legal={['© 2026 Revolución del Dinero · Jonathan González Botero']}
      />
    </div>
  );
}

export default Evento;

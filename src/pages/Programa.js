/**
 * PÁGINA DE VENTA DE LOS TRES PROGRAMAS DE UN AÑO
 * ===============================================
 *
 *   /ruta     → Ruta del Revolucionario   ($700 / $1.000)
 *   /base     → Revolución Base           ($1.000 / $1.500)
 *   /circulo  → Círculo Privado           ($3.000 / $4.500)
 *
 * Una sola página para los tres: lo que cambia entre ellos (nombre, precios, qué incluye)
 * vive en src/config/programas.js. Se le pasa `programaId` desde src/App.js.
 *
 * CONTEXTO
 * Se venden desde el escenario del Bootcamp Financiero del sábado 28 de noviembre de
 * 2026. Quien abre esta página ya pasó el día con Jonathan: es público CALIENTE. Por eso
 * la página es corta y directa — qué incluye, qué cuesta, formulario — y no la lectura
 * larga de la página anterior de /circulo (src/pages/Circulo.js, que se conserva en el
 * repo como referencia, igual que Evento.js).
 *
 * DISEÑO
 * Reutiliza Bootcamp.css (.bc-*) y Circulo.css (.cir-*). Lo propio va en Programa.css
 * con prefijo .pg-.
 *
 * FLUJO DE COMPRA (el orden no es negociable)
 *   1. POST /api/programa-lead   → contacto en systeme.io con el tag `<programa>-no-pago`.
 *                                  Fire-and-forget con `keepalive`: si el CRM falla, el
 *                                  checkout se abre igual.
 *   2. Píxel de Meta             → `Lead`.
 *   3. POST /api/create-programa-checkout → Stripe Checkout Session ('payment' si es pago
 *                                  único, 'subscription' si es cuotas).
 *   4. Píxel de Meta             → `InitiateCheckout`.
 *   5. Redirección a Stripe. success_url → <ruta>/gracias · cancel_url → <ruta>
 *   6. api/stripe-webhook.js enruta por `metadata.oferta`: pone `acceso-comunidad` y el
 *      tag del programa, quita el `-no-pago`, registra a la segunda persona como contacto
 *      propio y —si es cuotas— fija el fin de la suscripción al sexto cobro.
 *
 * REGLAS QUE ESTA PÁGINA RESPETA
 *   · Ningún número de cupos ni aforo. Ningún precio de fundador.
 *   · Ningún código de descuento ni crédito del Bootcamp.
 *   · Ni licencias, ni AFSL, ni "esto no es asesoría" en el cuerpo: vive en /terminos.
 *   · El link de Calendly no aparece acá. Solo en la página de gracias.
 *   · El servidor es la autoridad sobre el precio: el navegador manda `programa`, `tier`
 *     y `plan`, nunca un price ID.
 */

import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import './Bootcamp.css';
import './Circulo.css';
import './Programa.css';
import Logo from '../assets/images/logo.webp';
import useRevealOnScroll from '../hooks/useRevealOnScroll';
import Seo from '../components/Seo';
import { PROGRAMAS_SEO } from '../seoData';
import { PROGRAMAS, ESCALERA, NUMERO_CUOTAS, RECARGO_CUOTAS_PCT } from '../config/programas';

const INDIVIDUAL = 'individual';
const PAREJA = 'pareja';

// Un contacto en systeme.io antes del pago, siempre. Sin `await`: la escritura en el CRM
// no puede retrasar la redirección a Stripe, y una caída del CRM no puede impedirle a
// nadie pagar.
function enviarContactoAlCrm(payload) {
  fetch('/api/programa-lead', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    keepalive: true,
  }).catch((err) => {
    console.error('programa-lead failed', err);
  });
}

const pesos = (n) => n.toLocaleString('es-CO');

function Programa({ programaId, soloPago = false }) {
  const programa = PROGRAMAS[programaId];
  const seo = PROGRAMAS_SEO[programaId];

  const [tier, setTier] = useState(INDIVIDUAL);
  const [plan, setPlan] = useState('unico');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  const formRef = useRef(null);
  const nombreRef = useRef(null);
  const emailRef = useRef(null);
  const telRef = useRef(null);
  const amigoNombreRef = useRef(null);
  const amigoTelRef = useRef(null);
  const amigoEmailRef = useRef(null);
  const empresaRef = useRef(null);
  const compraRef = useRef(null);
  const abiertoEnRef = useRef(Date.now());
  const leadEnviadoRef = useRef(false);

  useRevealOnScroll();

  const precio = programa.precios[tier];
  const esCuotas = plan === 'cuotas';
  const individual = programa.precios[INDIVIDUAL];
  const pareja = programa.precios[PAREJA];

  // Si falta el price ID de la combinación elegida no se intenta cobrar: mensaje claro y
  // botón deshabilitado.
  const faltaConfiguracion = !programa.priceIds[tier][plan];

  useEffect(() => {
    window.fbq?.('track', 'ViewContent', {
      content_name: programa.nombre,
      content_category: programa.oferta,
      currency: 'AUD',
      value: programa.precios[INDIVIDUAL].unico.anunciado,
    });
  }, [programa]);

  const irAComprar = (e) => {
    e?.preventDefault();
    compraRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    nombreRef.current?.focus({ preventScroll: true });
  };

  const elegir = (nuevoTier, nuevoPlan) => (e) => {
    setTier(nuevoTier);
    setPlan(nuevoPlan);
    setError('');
    irAComprar(e);
  };

  const comprar = async (e) => {
    e.preventDefault();

    const nombre = nombreRef.current.value.trim();
    const email = emailRef.current.value.trim();
    const tel = telRef.current.value.trim();
    const amigoNombre = amigoNombreRef.current?.value.trim() || '';
    const amigoTel = amigoTelRef.current?.value.trim() || '';
    const amigoEmail = amigoEmailRef.current?.value.trim() || '';

    if (!nombre || !email || !tel) {
      formRef.current.reportValidity();
      return;
    }
    if (tier === PAREJA) {
      if (!amigoNombre || !amigoTel || !amigoEmail) {
        setError('Para entrar con alguien necesitamos su nombre, su teléfono y su correo: ahí le llega su propio acceso.');
        formRef.current.reportValidity();
        return;
      }
      if (amigoEmail.toLowerCase() === email.toLowerCase()) {
        setError('El correo de quien entra contigo tiene que ser distinto al tuyo: ahí le llega su acceso.');
        return;
      }
    }
    if (faltaConfiguracion) {
      setError('Esa forma de pago no está disponible en este momento. Escríbenos y lo resolvemos contigo.');
      return;
    }

    setError('');

    const empresa = empresaRef.current?.value || '';
    const startedAt = abiertoEnRef.current;

    // 1. El contacto se guarda ANTES del pago. Siempre.
    enviarContactoAlCrm({
      programa: programa.id, nombre, email, tel, amigoNombre, amigoTel, amigoEmail, empresa, startedAt,
    });

    // 2. Píxel: Lead.
    if (!leadEnviadoRef.current) {
      window.fbq?.('track', 'Lead', {
        em: email.toLowerCase(),
        ph: tel,
        content_name: programa.nombre,
        content_category: programa.oferta,
        currency: 'AUD',
        value: esCuotas ? precio.cuotas.total : precio.unico.anunciado,
      });
      leadEnviadoRef.current = true;
    }

    // 3. Stripe Checkout Session.
    setCargando(true);
    try {
      const res = await fetch('/api/create-programa-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          programa: programa.id, nombre, email, tel, amigoNombre, amigoTel, amigoEmail, tier, plan, empresa, startedAt,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) throw new Error(data.error || 'No se pudo iniciar el pago.');

      // 4. Píxel: InitiateCheckout, ya con la sesión creada.
      window.fbq?.('track', 'InitiateCheckout', {
        em: email.toLowerCase(),
        ph: tel,
        content_name: `${programa.nombre} · ${tier} · ${esCuotas ? 'cuotas' : 'pago unico'}`,
        content_category: programa.oferta,
        currency: 'AUD',
        value: esCuotas ? precio.cuotas.mensual : precio.unico.cobro,
      });

      // 5. A Stripe.
      window.location.href = data.url;
    } catch (err) {
      console.error('create-programa-checkout failed', err);
      setError(err.message === 'No se pudo iniciar el pago.'
        ? 'No se pudo iniciar el pago. Intenta de nuevo.'
        : err.message);
      setCargando(false);
    }
  };

  // La tarjeta de compra (única en la página). La usan la página de ventas y /<programa>/pagar.
  const tarjetaCompra = (
          <div className="bc-formcard-sticky" id="entrar" ref={compraRef}>
            <div className="bc-formcard">
              <h3>{programa.nombre}</h3>
              <p className="bc-fsub">
                Vas a elegir si entras solo o con alguien, y si lo pagas de una vez o en {NUMERO_CUOTAS} cuotas.
              </p>

              <div className="bc-choice">
                <button
                  type="button"
                  className={`bc-opt${tier === INDIVIDUAL ? ' bc-on' : ''}`}
                  onClick={() => { setTier(INDIVIDUAL); setError(''); }}
                  aria-pressed={tier === INDIVIDUAL}
                >
                  <span className="bc-radio"></span>
                  <span className="bc-opt-body">
                    <b>Entro yo</b>
                    <small>Un acceso · ${pesos(individual.unico.anunciado)}</small>
                  </span>
                </button>

                <button
                  type="button"
                  className={`bc-opt${tier === PAREJA ? ' bc-on' : ''}`}
                  onClick={() => { setTier(PAREJA); setError(''); }}
                  aria-pressed={tier === PAREJA}
                >
                  <span className="bc-radio"></span>
                  <span className="bc-opt-body">
                    <b>Entro con alguien</b>
                    <small>Dos accesos · ${pesos(pareja.unico.anunciado)}</small>
                  </span>
                </button>
              </div>

              <div className="cir-plan">
                <button
                  type="button"
                  className={plan === 'unico' ? 'cir-on' : ''}
                  onClick={() => { setPlan('unico'); setError(''); }}
                  aria-pressed={plan === 'unico'}
                >
                  De una vez
                  <small>${pesos(precio.unico.anunciado)} el año</small>
                </button>
                <button
                  type="button"
                  className={esCuotas ? 'cir-on' : ''}
                  onClick={() => { setPlan('cuotas'); setError(''); }}
                  aria-pressed={esCuotas}
                >
                  En {NUMERO_CUOTAS} cuotas
                  <small>${pesos(precio.cuotas.mensual)} al mes</small>
                </button>
              </div>

              <div className="cir-total">
                {esCuotas ? (
                  <>
                    <div className="cir-amt">
                      <sup>$</sup>{pesos(precio.cuotas.mensual)} <em>/mes</em>
                    </div>
                    <small>
                      Son {NUMERO_CUOTAS} pagos y ahí termina, no tienes que cancelar nada. En total, ${pesos(precio.cuotas.total)}.
                    </small>
                  </>
                ) : (
                  <>
                    <div className="cir-amt">
                      <sup>$</sup>{pesos(precio.unico.anunciado)} <em>AUD</em>
                    </div>
                    <small>Un pago. El año completo.</small>
                  </>
                )}
              </div>

              {error && <div className="bc-error">{error}</div>}
              {faltaConfiguracion && !error && (
                <div className="bc-error">
                  Esa forma de pago no está abierta en este momento. Escríbeme y lo
                  resolvemos.
                </div>
              )}

              <form ref={formRef} onSubmit={comprar} noValidate>
                <div className="bc-field">
                  <label htmlFor="pgNombre">Nombre completo</label>
                  <input id="pgNombre" name="nombre" type="text" autoComplete="name" placeholder="Tu nombre y apellido" ref={nombreRef} required />
                </div>
                <div className="bc-field">
                  <label htmlFor="pgEmail">Correo electrónico</label>
                  <input id="pgEmail" name="email" type="email" autoComplete="email" placeholder="tucorreo@ejemplo.com" ref={emailRef} required />
                </div>
                <div className="bc-field">
                  <label htmlFor="pgTel">Teléfono</label>
                  <input id="pgTel" name="tel" type="tel" autoComplete="tel" placeholder="+61 ..." ref={telRef} required />
                </div>

                {/* Honeypot: invisible para una persona, irresistible para un bot. */}
                <div className="bc-hp" aria-hidden="true">
                  <label htmlFor="pgEmpresa">Empresa</label>
                  <input id="pgEmpresa" name="empresa" type="text" tabIndex={-1} autoComplete="off" ref={empresaRef} />
                </div>

                {tier === PAREJA && (
                  <>
                    <div className="bc-divider">
                      Los datos de quien entra contigo <span>Para mandarle su propio acceso</span>
                    </div>
                    <div className="bc-field">
                      <label htmlFor="pgAmigoNombre">Su nombre completo</label>
                      <input id="pgAmigoNombre" name="amigoNombre" type="text" placeholder="Nombre y apellido" ref={amigoNombreRef} required />
                    </div>
                    <div className="bc-field">
                      <label htmlFor="pgAmigoEmail">Su correo electrónico</label>
                      <input id="pgAmigoEmail" name="amigoEmail" type="email" placeholder="sucorreo@ejemplo.com" ref={amigoEmailRef} required />
                    </div>
                    <div className="bc-field">
                      <label htmlFor="pgAmigoTel">Su teléfono</label>
                      <input id="pgAmigoTel" name="amigoTel" type="tel" placeholder="+61 ..." ref={amigoTelRef} required />
                    </div>
                  </>
                )}

                <button type="submit" className="btn btn-gold btn-block btn-lg" disabled={cargando || faltaConfiguracion}>
                  {cargando ? 'Abriendo el pago…' : programa.cta}
                </button>

                <p className="bc-fee">
                  {esCuotas ? (
                    <>
                      En {NUMERO_CUOTAS} cuotas de ${pesos(precio.cuotas.mensual)} vas a pagar ${pesos(precio.cuotas.total)} en
                      total. Ese {RECARGO_CUOTAS_PCT}% de más es por pagarlo en cuotas.
                    </>
                  ) : (
                    <>
                      Y ojo: en la pantalla de pago te va a salir ${pesos(precio.unico.cobro)}. Esos $
                      {precio.unico.cobro - precio.unico.anunciado} son la comisión del pago con tarjeta,
                      no se quedan conmigo.
                    </>
                  )}
                </p>

                <div className="bc-trust-mini">
                  <span>✓ Pago seguro con Stripe</span>
                  <span>✓ Todo en español</span>
                </div>
              </form>
            </div>
          </div>
  );

  // /ruta/pagar y /base/pagar: pago directo de los enlaces de referido. Mismo formulario y
  // misma lógica de arriba; solo se quita lo que vende.
  if (soloPago) {
    return (
      <div className="page-bootcamp page-circulo page-programa pg-solo">
        <Seo
          title={`Pagar ${programa.nombre} | Revolución del Dinero`}
          description={`Paga ${programa.nombre}: un año completo, solo o con alguien, de una vez o en ${NUMERO_CUOTAS} cuotas.`}
          path={`${programa.path}/pagar`}
          noindex
        />
        <section className="bc-hero">
          <div className="bc-hero-bg" />
          <div className="wrap pg-solo-wrap">
            <img className="pg-solo-logo" src={Logo} alt="Revolución del Dinero" />
            {tarjetaCompra}
          </div>
        </section>
        <footer className="bc-footer">
          <div className="wrap">
            <div>
              <a href="/terminos">Términos y política de reembolso</a>
            </div>
            <div className="bc-cr">
              © 2026 Revolución del Dinero · Jonathan González Botero · Gold Coast, Australia
            </div>
          </div>
        </footer>
      </div>
    );
  }

  return (
    <div className="page-bootcamp page-circulo page-programa">
      <Seo title={seo.title} description={seo.description} path={programa.path} jsonLd={seo.jsonLd} noindex={!programa.publico} />

      <div className="bc-ann">
        {programa.nombre} · <b>Un año completo desde el día que entras</b>
      </div>

      {/* ---------- HERO + TARJETA DE COMPRA ---------- */}
      <section className="bc-hero">
        <div className="bc-hero-bg">
          <video src="/videos/hero-bg.mp4" poster="/videos/hero-bg-poster.webp" autoPlay muted loop playsInline />
        </div>

        <div className="wrap bc-hero-grid">
          <div className="bc-hero-copy">
            <span className="bc-badge">{programa.badge}</span>
            <h1>{programa.titular}</h1>
            <p className="bc-lead">{programa.lead}</p>

            <div className="bc-hero-cta">
              <button type="button" className="btn btn-gold btn-block btn-lg" onClick={irAComprar}>
                {programa.cta}
              </button>
            </div>

            <div className="bc-meta-row">
              <div className="bc-chip">
                <div className="bc-chip-head"><small>Dónde</small></div>
                <b>Online, en Skool</b>
              </div>
              <div className="bc-chip">
                <div className="bc-chip-head"><small>Cuánto dura</small></div>
                <b>Un año</b>
              </div>
              <div className="bc-chip bc-chip-price">
                <div className="bc-chip-head"><small>Qué cuesta</small></div>
                <b>
                  ${pesos(individual.unico.anunciado)} · o {NUMERO_CUOTAS} cuotas de ${pesos(individual.cuotas.mensual)}
                </b>
              </div>
            </div>

            <ul className="pg-check">
              {programa.incluye.map((item) => (
                <li key={item.titulo} className={item.estrella ? 'pg-star' : ''}>
                  {item.titulo}
                </li>
              ))}
            </ul>
          </div>

          {tarjetaCompra}
        </div>
      </section>

      {/* ---------- QUÉ INCLUYE ---------- */}
      <section className="bc-sec" id="que-incluye">
        <div className="wrap">
          <div className="bc-sec-head reveal">
            <span className="bc-eyebrow">Qué incluye</span>
            <h2>Esto es lo que recibes en {programa.nombreCorto}.</h2>
            <p>Un año completo, contado desde el día que entras.</p>
          </div>

          <div className="cir-includes">
            {programa.incluye.map((item, i) => (
              <div className="cir-inc reveal" key={item.titulo}>
                <div className="cir-ic">{String(i + 1).padStart(2, '0')}</div>
                <div>
                  <h3>
                    {item.titulo}
                    {item.estrella && <span className="cir-worth">Solo en el Círculo Privado</span>}
                  </h3>
                  <p>{item.texto}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- LOS TRES CAMINOS ----------
          Solo en /base y /circulo, que se abren desde el QR del Bootcamp. /ruta es pública
          (webinar) y no enlaza a Base ni al Círculo, que se venden solo en el Bootcamp. */}
      {!programa.publico && (
      <section className="bc-sec" id="caminos" style={{ background: 'var(--paper)' }}>
        <div className="wrap">
          <div className="bc-sec-head reveal">
            <span className="bc-eyebrow">Los tres caminos</span>
            <h2>Tres formas de hacer el mismo año.</h2>
            <p>Elige la que de verdad vas a usar.</p>
          </div>

          <div className="pg-ladder">
            {ESCALERA.map((id) => {
              const p = PROGRAMAS[id];
              const actual = id === programa.id;
              return (
                <div className={`pg-step reveal${actual ? ' pg-step-on' : ''}`} key={id}>
                  {actual && <span className="pg-step-flag">Estás viendo este</span>}
                  <h3>{p.nombre}</h3>
                  <div className="pg-step-price">
                    <sup>$</sup>{pesos(p.precios.individual.unico.anunciado)} <em>AUD</em>
                  </div>
                  <p className="pg-step-sub">
                    ${pesos(p.precios.pareja.unico.anunciado)} para dos · o {NUMERO_CUOTAS} cuotas de $
                    {pesos(p.precios.individual.cuotas.mensual)}
                  </p>
                  <p className="pg-step-res"><b>{p.resumen}</b> {p.paraQuien}</p>
                  <p className="pg-step-seg">{p.seguimiento}</p>
                  {actual ? (
                    <button type="button" className="btn btn-gold btn-block" onClick={irAComprar}>
                      {p.cta}
                    </button>
                  ) : (
                    <Link to={p.path} className="btn btn-outline btn-block">Ver {p.nombre} →</Link>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
      )}

      {/* ---------- PRECIO ---------- */}
      <section className="bc-sec" id="precio">
        <div className="wrap">
          <div className="bc-sec-head reveal">
            <span className="bc-eyebrow">Qué cuesta</span>
            <h2>${pesos(individual.unico.anunciado)} el año si entras solo. ${pesos(pareja.unico.anunciado)} si entras con alguien.</h2>
            <p>
              La de dos es para que entres con quien tú quieras: tu pareja, tu hermano, tu
              flatmate. Cada uno recibe su propio acceso.
            </p>
          </div>

          <div className="cir-prices">
            <div className="cir-card">
              <span className="cir-card-name">Entro yo</span>
              <div className="cir-card-price">
                <sup>$</sup>{pesos(individual.unico.anunciado)} <em>AUD</em>
              </div>
              <p style={{ color: 'var(--ink-soft)', fontSize: '.95rem' }}>
                El año entero, un acceso.
              </p>
              <div className="cir-alt">
                <b>Y si prefieres no pagarlo de una vez, son {NUMERO_CUOTAS} cuotas de $
                  {pesos(individual.cuotas.mensual)} al mes.</b> El total queda en $
                {pesos(individual.cuotas.total)}, y ahí termina: no tienes que cancelar nada.
              </div>
              <button type="button" className="btn btn-emerald btn-block" onClick={elegir(INDIVIDUAL, 'unico')}>
                Pagar de una vez
              </button>
              <button
                type="button"
                className="btn btn-outline btn-block"
                style={{ marginTop: 10 }}
                onClick={elegir(INDIVIDUAL, 'cuotas')}
              >
                Prefiero las {NUMERO_CUOTAS} cuotas de ${pesos(individual.cuotas.mensual)}
              </button>
              <p className="cir-fee">
                Y ojo: si lo pagas de una vez, en la pantalla de pago te va a salir ${pesos(individual.unico.cobro)}.
                Esos ${individual.unico.cobro - individual.unico.anunciado} son la comisión del pago con tarjeta, no se quedan
                conmigo. En cuotas, el {RECARGO_CUOTAS_PCT}% de más es por pagarlo en cuotas.
              </p>
            </div>

            <div className="cir-card cir-card-dark">
              <span className="cir-card-flag">Trae a quien tú quieras</span>
              <span className="cir-card-name">Entro con alguien</span>
              <div className="cir-card-price">
                <sup>$</sup>{pesos(pareja.unico.anunciado)} <em>AUD</em>
              </div>
              <p style={{ color: 'rgba(246,241,231,.78)', fontSize: '.95rem' }}>
                El año entero, dos accesos. Sale a $
                {pesos(pareja.unico.anunciado / 2)} cada uno.
              </p>
              <div className="cir-alt">
                <b>Y si prefieren no pagarlo de una vez, son {NUMERO_CUOTAS} cuotas de $
                  {pesos(pareja.cuotas.mensual)} al mes.</b> El total queda en $
                {pesos(pareja.cuotas.total)}, y ahí termina: no tienes que cancelar nada.
              </div>
              <button type="button" className="btn btn-gold btn-block" onClick={elegir(PAREJA, 'unico')}>
                Pagar de una vez
              </button>
              <button
                type="button"
                className="btn btn-outline btn-block"
                style={{ marginTop: 10, borderColor: 'rgba(246,241,231,.4)', color: 'var(--cream)' }}
                onClick={elegir(PAREJA, 'cuotas')}
              >
                Preferimos las {NUMERO_CUOTAS} cuotas de ${pesos(pareja.cuotas.mensual)}
              </button>
              <p className="cir-fee">
                Y ojo: si lo pagas de una vez, en la pantalla de pago te va a salir ${pesos(pareja.unico.cobro)}.
                Esos ${pareja.unico.cobro - pareja.unico.anunciado} son la comisión del pago con tarjeta, no se quedan
                conmigo. En cuotas, el {RECARGO_CUOTAS_PCT}% de más es por pagarlo en cuotas.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- PREGUNTAS FRECUENTES ---------- */}
      <section className="bc-sec" id="faq" style={{ background: 'var(--paper)' }}>
        <div className="wrap">
          <div className="bc-sec-head reveal">
            <span className="bc-eyebrow">Lo que más me preguntan</span>
            <h2>Lo que más me preguntan.</h2>
          </div>

          <div className="bc-faq">
            <details className="bc-qa">
              <summary>¿Qué pasa apenas pago? <span className="bc-pl">+</span></summary>
              <div className="bc-ans">
                En unos minutos te llega un correo con el <b>acceso a Skool</b>, que es donde
                vive todo el contenido. Si entras con alguien, a esa persona le llega el
                suyo a su propio correo. Si no lo ves, mira en la carpeta de spam.
              </div>
            </details>

            <details className="bc-qa">
              <summary>Si pago en cuotas, ¿me siguen cobrando después? <span className="bc-pl">+</span></summary>
              <div className="bc-ans">
                No. Son <b>{NUMERO_CUOTAS} cobros, uno al mes, y ahí termina</b>: no tienes que
                cancelar nada. Y ojo: tu acceso es el año completo, no seis meses.
              </div>
            </details>

            <details className="bc-qa">
              <summary>¿Cuánto dura el acceso? <span className="bc-pl">+</span></summary>
              <div className="bc-ans">
                <b>Un año entero desde el día que entras.</b> No hay renovación automática:
                al terminar el año no se te cobra nada más. {programa.renovacion}
              </div>
            </details>

            <details className="bc-qa">
              <summary>¿Tengo que saber de finanzas? <span className="bc-pl">+</span></summary>
              <div className="bc-ans">
                No. Aquí no hay matemáticas raras: sumar, restar y sacar porcentajes. Lo único
                que vas a necesitar es ganas de mirar tus números de frente.
              </div>
            </details>
          </div>
        </div>
      </section>

      {/* ---------- CIERRE ---------- */}
      <section className="bc-final">
        <div className="wrap bc-inner">
          <span className="bc-eyebrow">{programa.nombre}</span>
          <h2>Lo que cambia tu plata no es un día. <span className="bc-ital">Es el año que sigue.</span></h2>
          <p>
            Saber qué hacer no es lo difícil. Lo difícil es hacerlo doce meses seguidos. Y
            para eso no vas a estar solo.
          </p>
          <button type="button" className="btn btn-gold btn-lg" onClick={irAComprar}>
            {programa.cta}
          </button>
          <p className="bc-final-fee">
            ${pesos(individual.unico.anunciado)} el año, o {NUMERO_CUOTAS} cuotas de $
            {pesos(individual.cuotas.mensual)}. Un año entero desde el día que entras.
          </p>
        </div>
      </section>

      {/* ---------- PIE ---------- */}
      <footer className="bc-footer">
        <div className="wrap">
          <img src={Logo} alt="Revolución del Dinero" />
          <div>
            <a href="/terminos">Términos y política de reembolso</a>
          </div>
          <div className="bc-cr">
            © 2026 Revolución del Dinero · Jonathan González Botero · Gold Coast, Australia
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Programa;

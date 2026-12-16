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
 * Sistema visual de /360 (shared.css). Lo del formulario y los precios vive en Circulo.css
 * (.cir-*) y lo propio de la página en Programa.css (.pg-*).
 *
 * FLUJO DE COMPRA (el orden no es negociable)
 *   1. POST /api/programa-lead   → contacto en Revolución 360 con el tag `<programa>-no-pago`.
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
import './Circulo.css';
import './Programa.css';
import Logo from '../assets/images/logo.webp';
import useRevealOnScroll from '../hooks/useRevealOnScroll';
import Seo from '../components/Seo';
import SiteNav from '../components/SiteNav';
import SiteFooter from '../components/SiteFooter';
import { PROGRAMAS_SEO } from '../seoData';
import { PROGRAMAS, ESCALERA, NUMERO_CUOTAS, RECARGO_CUOTAS_PCT } from '../config/programas';

const INDIVIDUAL = 'individual';
const PAREJA = 'pareja';

// Un contacto en Revolución 360 antes del pago, siempre. Sin `await`: la escritura en el CRM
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
  const aceptaRef = useRef(null);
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
      aceptaCorreos: aceptaRef.current?.checked === true,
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
          <div className="pg-formcard-sticky" id="entrar" ref={compraRef}>
            <div className="pg-formcard">
              <h3>{programa.nombre}</h3>
              <p className="pg-fsub">
                Vas a elegir si entras solo o con alguien, y si lo pagas de una vez o en {NUMERO_CUOTAS} cuotas.
              </p>

              <div className="pg-choice">
                <button
                  type="button"
                  className={`pg-opt${tier === INDIVIDUAL ? ' pg-on' : ''}`}
                  onClick={() => { setTier(INDIVIDUAL); setError(''); }}
                  aria-pressed={tier === INDIVIDUAL}
                >
                  <span className="pg-radio"></span>
                  <span className="pg-opt-body">
                    <b>Entro yo</b>
                    <small>Un acceso · ${pesos(individual.unico.anunciado)}</small>
                  </span>
                </button>

                <button
                  type="button"
                  className={`pg-opt${tier === PAREJA ? ' pg-on' : ''}`}
                  onClick={() => { setTier(PAREJA); setError(''); }}
                  aria-pressed={tier === PAREJA}
                >
                  <span className="pg-radio"></span>
                  <span className="pg-opt-body">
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

              {error && <div className="pg-error" role="alert">{error}</div>}
              {faltaConfiguracion && !error && (
                <div className="pg-error" role="alert">
                  Esa forma de pago no está abierta en este momento. Escríbeme y lo
                  resolvemos.
                </div>
              )}

              <form ref={formRef} onSubmit={comprar} noValidate>
                <div className="pg-field">
                  <label htmlFor="pgNombre">Nombre completo</label>
                  <input id="pgNombre" name="nombre" type="text" autoComplete="name" placeholder="Tu nombre y apellido" ref={nombreRef} required />
                </div>
                <div className="pg-field">
                  <label htmlFor="pgEmail">Correo electrónico</label>
                  <input id="pgEmail" name="email" type="email" autoComplete="email" placeholder="tucorreo@ejemplo.com" ref={emailRef} required />
                </div>
                <div className="pg-field">
                  <label htmlFor="pgTel">Teléfono</label>
                  <input id="pgTel" name="tel" type="tel" autoComplete="tel" placeholder="+61 ..." ref={telRef} required />
                </div>

                {/* Honeypot: invisible para una persona, irresistible para un bot. */}
                <div className="pg-hp" aria-hidden="true">
                  <label htmlFor="pgEmpresa">Empresa</label>
                  <input id="pgEmpresa" name="empresa" type="text" tabIndex={-1} autoComplete="off" ref={empresaRef} />
                </div>

                {tier === PAREJA && (
                  <>
                    <div className="pg-divider">
                      Los datos de quien entra contigo <span>Para mandarle su propio acceso</span>
                    </div>
                    <div className="pg-field">
                      <label htmlFor="pgAmigoNombre">Su nombre completo</label>
                      <input id="pgAmigoNombre" name="amigoNombre" type="text" placeholder="Nombre y apellido" ref={amigoNombreRef} required />
                    </div>
                    <div className="pg-field">
                      <label htmlFor="pgAmigoEmail">Su correo electrónico</label>
                      <input id="pgAmigoEmail" name="amigoEmail" type="email" placeholder="sucorreo@ejemplo.com" ref={amigoEmailRef} required />
                    </div>
                    <div className="pg-field">
                      <label htmlFor="pgAmigoTel">Su teléfono</label>
                      <input id="pgAmigoTel" name="amigoTel" type="tel" placeholder="+61 ..." ref={amigoTelRef} required />
                    </div>
                  </>
                )}

                <label className="acepta-correos">
                  <input type="checkbox" name="aceptaCorreos" defaultChecked ref={aceptaRef} />
                  <span>Quiero recibir correos de Revolución del Dinero</span>
                </label>

                <button type="submit" className="btn btn-yellow btn-block btn-lg" disabled={cargando || faltaConfiguracion}>
                  {cargando ? 'Abriendo el pago…' : programa.cta}
                </button>

                <p className="pg-fee">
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

                <div className="pg-trust">
                  <span>Pago seguro con Stripe</span>
                  <span>Todo en español</span>
                </div>
              </form>
            </div>
          </div>
  );

  const pie = (
    <SiteFooter
      links={[{ label: 'Términos y política de reembolso', href: '/terminos' }]}
      legal={['© 2026 Revolución del Dinero · Jonathan González Botero · Gold Coast, Australia']}
    />
  );

  // /ruta/pagar y /base/pagar: pago directo de los enlaces de referido. Mismo formulario y
  // misma lógica de arriba; solo se quita lo que vende.
  if (soloPago) {
    return (
      <div className="page-programa pg-solo">
        <Seo
          title={`Pagar ${programa.nombre} | Revolución del Dinero`}
          description={`Paga ${programa.nombre}: un año completo, solo o con alguien, de una vez o en ${NUMERO_CUOTAS} cuotas.`}
          path={`${programa.path}/pagar`}
          noindex
        />
        <header className="pg-head">
          <a href="/" className="pg-head-logo">
            <img className="pg-solo-logo" src="/360/sello-negro.png" alt="Revolución del Dinero" />
          </a>
        </header>
        <section className="pg-solo-sec">
          <div className="wrap pg-solo-wrap">
            {tarjetaCompra}
          </div>
        </section>
        {pie}
      </div>
    );
  }

  const enlaces = [
    { label: 'Qué incluye', href: '#que-incluye' },
    ...(!programa.publico ? [{ label: 'Los tres caminos', href: '#caminos' }] : []),
    { label: 'Qué cuesta', href: '#precio' },
    { label: 'Preguntas', href: '#faq' },
  ];

  return (
    <div className="page-programa">
      <Seo title={seo.title} description={seo.description} path={programa.path} jsonLd={seo.jsonLd} noindex={!programa.publico} />

      <SiteNav
        logo={{ src: Logo, alt: 'Revolución del Dinero', to: '/' }}
        links={enlaces}
        cta={{ label: programa.cta, onClick: irAComprar }}
      />

      <p className="pg-ann">
        {programa.nombre} · <b>Un año completo desde el día que entras</b>
      </p>

      {/* ---------- HERO + TARJETA DE COMPRA ---------- */}
      <section className="pg-hero on-dark">
        <div className="pg-hero-bg" aria-hidden="true">
          <video src="/videos/hero-bg.mp4" poster="/videos/hero-bg-poster.webp" autoPlay muted loop playsInline />
        </div>
        <div className="wrap pg-hero-grid">
          <div className="pg-hero-copy">
            <span className="eyebrow">{programa.badge}</span>
            <h1>{programa.titular}</h1>
            <p className="pg-lead">{programa.lead}</p>

            <div className="pg-hero-cta">
              <button type="button" className="btn btn-yellow btn-lg" onClick={irAComprar}>
                {programa.cta}
              </button>
            </div>

            <div className="pg-meta-row">
              <div className="pg-chip">
                <small>Dónde</small>
                <b>Online, en Skool</b>
              </div>
              <div className="pg-chip">
                <small>Cuánto dura</small>
                <b>Un año</b>
              </div>
              <div className="pg-chip">
                <small>Qué cuesta</small>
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
      <section className="pg-sec" id="que-incluye">
        <div className="wrap">
          <div className="pg-sec-head">
            <span className="eyebrow">Qué incluye</span>
            <h2>Esto es lo que recibes en {programa.nombreCorto}.</h2>
            <p>Un año completo, contado desde el día que entras.</p>
          </div>

          <div className="cir-includes">
            {programa.incluye.map((item, i) => (
              <div className="cir-inc" key={item.titulo}>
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
      <section className="pg-sec pg-sec-soft" id="caminos">
        <div className="wrap">
          <div className="pg-sec-head">
            <span className="eyebrow">Los tres caminos</span>
            <h2>Tres formas de hacer el mismo año.</h2>
            <p>Elige la que de verdad vas a usar.</p>
          </div>

          <div className="pg-ladder">
            {ESCALERA.map((id) => {
              const p = PROGRAMAS[id];
              const actual = id === programa.id;
              return (
                <div className={`pg-step${actual ? ' pg-step-on' : ''}`} key={id}>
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
                    <button type="button" className="btn btn-yellow btn-block" onClick={irAComprar}>
                      {p.cta}
                    </button>
                  ) : (
                    <Link to={p.path} className="btn btn-outline btn-block">Ver {p.nombre}</Link>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
      )}

      {/* ---------- PRECIO ---------- */}
      <section className="pg-sec" id="precio">
        <div className="wrap">
          <div className="pg-sec-head">
            <span className="eyebrow">Qué cuesta</span>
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
              <p className="cir-card-note">
                El año entero, un acceso.
              </p>
              <div className="cir-alt">
                <b>Y si prefieres no pagarlo de una vez, son {NUMERO_CUOTAS} cuotas de $
                  {pesos(individual.cuotas.mensual)} al mes.</b> El total queda en $
                {pesos(individual.cuotas.total)}, y ahí termina: no tienes que cancelar nada.
              </div>
              <button type="button" className="btn btn-ink btn-block" onClick={elegir(INDIVIDUAL, 'unico')}>
                Pagar de una vez
              </button>
              <button
                type="button"
                className="btn btn-outline btn-block cir-btn-second"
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

            <div className="cir-card cir-card-on">
              <span className="cir-card-flag">Trae a quien tú quieras</span>
              <span className="cir-card-name">Entro con alguien</span>
              <div className="cir-card-price">
                <sup>$</sup>{pesos(pareja.unico.anunciado)} <em>AUD</em>
              </div>
              <p className="cir-card-note">
                El año entero, dos accesos. Sale a $
                {pesos(pareja.unico.anunciado / 2)} cada uno.
              </p>
              <div className="cir-alt">
                <b>Y si prefieren no pagarlo de una vez, son {NUMERO_CUOTAS} cuotas de $
                  {pesos(pareja.cuotas.mensual)} al mes.</b> El total queda en $
                {pesos(pareja.cuotas.total)}, y ahí termina: no tienes que cancelar nada.
              </div>
              <button type="button" className="btn btn-yellow btn-block" onClick={elegir(PAREJA, 'unico')}>
                Pagar de una vez
              </button>
              <button
                type="button"
                className="btn btn-outline btn-block cir-btn-second"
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
      <section className="pg-sec pg-sec-soft" id="faq">
        <div className="wrap">
          <div className="pg-sec-head">
            <span className="eyebrow">Lo que más me preguntan</span>
            <h2>Lo que más me preguntan.</h2>
          </div>

          <div className="faq-list">
            <details>
              <summary>¿Qué pasa apenas pago?</summary>
              <p>
                En unos minutos te llega un correo con el <b>acceso a Skool</b>, que es donde
                vive todo el contenido. Si entras con alguien, a esa persona le llega el
                suyo a su propio correo. Si no lo ves, mira en la carpeta de spam.
              </p>
            </details>

            <details>
              <summary>Si pago en cuotas, ¿me siguen cobrando después?</summary>
              <p>
                No. Son <b>{NUMERO_CUOTAS} cobros, uno al mes, y ahí termina</b>: no tienes que
                cancelar nada. Y ojo: tu acceso es el año completo, no seis meses.
              </p>
            </details>

            <details>
              <summary>¿Cuánto dura el acceso?</summary>
              <p>
                <b>Un año entero desde el día que entras.</b> No hay renovación automática:
                al terminar el año no se te cobra nada más. {programa.renovacion}
              </p>
            </details>

            <details>
              <summary>¿Tengo que saber de finanzas?</summary>
              <p>
                No. Aquí no hay matemáticas raras: sumar, restar y sacar porcentajes. Lo único
                que vas a necesitar es ganas de mirar tus números de frente.
              </p>
            </details>
          </div>
        </div>
      </section>

      {/* ---------- CIERRE ---------- */}
      <section className="pg-final">
        <div className="wrap pg-final-inner">
          <span className="eyebrow">{programa.nombre}</span>
          <h2>Lo que cambia tu plata no es un día. <span className="ital">Es el año que sigue.</span></h2>
          <p>
            Saber qué hacer no es lo difícil. Lo difícil es hacerlo doce meses seguidos. Y
            para eso no vas a estar solo.
          </p>
          <button type="button" className="btn btn-yellow btn-lg" onClick={irAComprar}>
            {programa.cta}
          </button>
          <p className="pg-final-fee">
            ${pesos(individual.unico.anunciado)} el año, o {NUMERO_CUOTAS} cuotas de $
            {pesos(individual.cuotas.mensual)}. Un año entero desde el día que entras.
          </p>
        </div>
      </section>

      {pie}
    </div>
  );
}

export default Programa;

/**
 * /ruta/gracias · /base/gracias · /circulo/gracias
 *
 * success_url de la Stripe Checkout Session de los tres programas de un año. Recibe
 * `programaId` desde src/App.js y lee `nombre`, `tier` y `plan` de la URL.
 *
 * Esta página NO manda el acceso a Skool. Lo manda Revolución 360 por correo cuando
 * api/stripe-webhook.js le pone `acceso-comunidad` al contacto, que solo pasa con el pago
 * confirmado.
 *
 * Lleva el link de Calendly (LINK_AGENDA), el mismo de la página de gracias anterior:
 * decisión de Jonathan del 26 nov 2026. Se apaga por programa con `agendaEnGracias` en
 * src/config/programas.js.
 *
 * Quien paga desde un QR (payment link de Stripe) no pasa por acá: ve la confirmación de
 * Stripe y recibe el mismo correo de acceso.
 */

import { useEffect, useState } from 'react';
import './Circulo.css';
import './Programa.css';
import Seo from '../components/Seo';
import SiteFooter from '../components/SiteFooter';
import { LINK_AGENDA } from '../config/agenda';
import { PROGRAMAS, NUMERO_CUOTAS } from '../config/programas';

const pesos = (n) => n.toLocaleString('es-CO');

function ProgramaGracias({ programaId }) {
  const programa = PROGRAMAS[programaId];
  const [nombre, setNombre] = useState('');
  const [compra, setCompra] = useState({ tier: 'individual', plan: 'unico' });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const nombreParam = (params.get('nombre') || '').trim();
    const tier = params.get('tier') === 'pareja' ? 'pareja' : 'individual';
    const plan = params.get('plan') === 'cuotas' ? 'cuotas' : 'unico';

    if (nombreParam) setNombre(nombreParam.split(/\s+/)[0]);
    setCompra({ tier, plan });

    // Purchase. El valor es lo que Stripe realmente cobra hoy: el importe con la comisión
    // en pago único, o la primera mensualidad en cuotas. Solo se dispara si la URL trae
    // `tier`: así una visita directa a la página no cuenta como venta.
    if (params.get('tier')) {
      const p = programa.precios[tier];
      window.fbq?.('track', 'Purchase', {
        value: plan === 'cuotas' ? p.cuotas.mensual : p.unico.cobro,
        currency: 'AUD',
        content_name: `${programa.nombre} · ${tier} · ${plan === 'cuotas' ? 'cuotas' : 'pago unico'}`,
        content_category: programa.oferta,
      });
    }
  }, [programa]);

  const p = programa.precios[compra.tier];
  const esCuotas = compra.plan === 'cuotas';
  const esPareja = compra.tier === 'pareja';

  return (
    <div className="page-programa pg-gracias">
      <Seo
        title={`Ya estás en ${programa.nombre} | Revolución del Dinero`}
        description={`Confirmación de tu entrada a ${programa.nombre} de Revolución del Dinero, con tu plan de pago y tus siguientes pasos.`}
        path={`${programa.path}/gracias`}
      />

      <header className="pg-head">
        <a href="/" className="pg-head-logo">
          <img src="/360/sello-negro.png" alt="Revolución del Dinero" />
        </a>
        <span className="pg-ann">
          {programa.nombre} · <b>Ya estás adentro</b>
        </span>
      </header>

      <section className="pg-thanks">
        <div className="wrap">
          <div className="pg-thanks-inner">
            <div className="pg-tick" aria-hidden="true">✓</div>
            <h1>
              {nombre ? `Bienvenido, ${nombre}. ` : 'Bienvenido. '}
              <span className="accent ital">Ya estás adentro.</span>
            </h1>
            <p className="pg-sub">
              Entró tu pago y tu acceso está confirmado por <b>un año entero desde hoy</b>. En
              unos minutos te llega el correo de bienvenida con el link para entrar a Skool
              {esPareja ? ', y a quien entra contigo le llega el suyo a su propio correo' : ''}:
              si no lo ves, mira en la carpeta de spam.
            </p>

            {/* La duda número uno: "¿me van a seguir cobrando?" */}
            <div className="pg-practical">
              <div className="pg-prow">
                <div>
                  <small>Lo que compraste</small>
                  <b>{programa.nombre} · {esPareja ? 'Para dos' : 'Individual'}</b>
                  <span className="pg-psub">Un año entero, desde hoy.</span>
                </div>
              </div>
              <div className="pg-prow pg-prow-warn">
                <div>
                  <small>Tu pago</small>
                  {esCuotas ? (
                    <>
                      <b>{NUMERO_CUOTAS} pagos de ${pesos(p.cuotas.mensual)} al mes</b>
                      <span className="pg-psub">
                        El primero ya entró. Quedan {NUMERO_CUOTAS - 1}, y después del sexto{' '}
                        <b>ahí termina</b>: no tienes que cancelar nada. En total,
                        ${pesos(p.cuotas.total)}.
                      </span>
                    </>
                  ) : (
                    <>
                      <b>Un pago de ${pesos(p.unico.cobro)}</b>
                      <span className="pg-psub">
                        Listo, no hay más cobros. Y no hay renovación automática.
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {programa.agendaEnGracias && (
              <div className="pg-agenda">
                <span className="eyebrow">Tu primer paso</span>
                <h2>Agenda tu primera sesión conmigo.</h2>
                <p>
                  Empezamos por acá: para ver dónde estás y por dónde arrancamos tu año.
                  Eliges tú el día y la hora.
                </p>
                <div className="pg-scope">
                  <b>Tu presupuesto, tus deudas, tus hábitos y cómo tienes repartidas tus
                  cuentas.</b> Con nombres y con números, no en general.
                </div>
                <a
                  className="btn btn-yellow btn-block btn-lg"
                  href={LINK_AGENDA}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Agendar mi primera sesión
                </a>
                <p className="pg-notis">
                  Mientras más pronto la agendes, más pronto arranca tu año con un punto de
                  partida claro.
                </p>
              </div>
            )}

            <div className="pg-sec-head pg-sec-head-sm">
              <span className="eyebrow">Lo que recibes</span>
              <h2>Esto es lo que incluye tu año.</h2>
            </div>

            <ul className="pg-check pg-check-list">
              {programa.incluye.map((item) => (
                <li key={item.titulo} className={item.estrella ? 'pg-star' : ''}>{item.titulo}</li>
              ))}
            </ul>

            <p className="pg-close">
              Nos vemos adentro. Y esta vez no lo estás haciendo solo.
            </p>
          </div>
        </div>
      </section>

      <SiteFooter
        links={[{ label: 'Términos y política de reembolso', href: '/terminos' }]}
        legal={['© 2026 Revolución del Dinero · Jonathan González Botero · Gold Coast, Australia']}
      />
    </div>
  );
}

export default ProgramaGracias;

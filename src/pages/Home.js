/**
 * Portada (/), rehecha el 16 dic 2026.
 *
 * Presenta Revolución del Dinero y lleva a su app. /360 es la página del producto (cómo funciona,
 * precio, registro); acá solo se explica qué es y de quién. Textos aprobados por Jonathan en
 * .claude/orchestrator/design/copy-portada.md. Reglas suyas: sin dos puntos para explicar y sin
 * punto al final de la frase.
 *
 * Los videos opinan del evento, no de la app: van solo en Eventos.
 * Base y el Círculo Privado se venden solo en el Bootcamp: no se enlazan desde la web.
 */
import { Link } from 'react-router-dom';
import './Home.css';
import FotoHero from '../assets/images/Jonathan_06.webp';
import FotoJonathan from '../assets/images/Jonathan_03.webp';
import FotoSala from '../assets/images/_MG_0156.webp';
import SiteNav from '../components/SiteNav';
import SiteFooter from '../components/SiteFooter';
import TestimonialsSection from '../components/TestimonialsSection';
import Seo from '../components/Seo';
import { refActual } from '../referido';
import { FECHA_DIA } from '../config/bootcamp';
import { HOME_TITLE, HOME_DESCRIPTION, HOME_JSON_LD } from '../seoData';

const APP = 'https://app.revoluciondeldinero.com';

function Home() {
  const ref = refActual();

  return (
    <div className="page-home">
      <Seo title={HOME_TITLE} description={HOME_DESCRIPTION} path="/" jsonLd={HOME_JSON_LD} />

      <SiteNav
        links={[
          { label: 'Jonathan', href: '#jonathan' },
          { label: 'Eventos', href: '#eventos' },
          { label: 'La Ruta', to: '/ruta' },
          { label: 'Entrar', href: `${APP}/entrar?lang=es` },
        ]}
        cta={{ label: 'Conoce la app', to: '/360' }}
      />

      <main>
        <section className="hm-hero on-dark">
          <div className="hm-hero-grid">
            <div className="hm-hero-text">
              <h1>No hace falta ganar más <span className="ital">para arrancar</span></h1>
              <p>
                Hace falta saber qué está pasando con tus ingresos. Soy Jonathan González y en
                Revolución del Dinero enseño finanzas personales en español
              </p>
              <Link to="/360" className="btn btn-yellow btn-lg">Conoce la app</Link>
            </div>
            <div className="hm-hero-foto">
              <img src={FotoHero} alt="Jonathan González enseñando frente a una sala llena en un evento de Revolución del Dinero" />
            </div>
          </div>
        </section>

        <section className="sec">
          <div className="wrap hm-app">
            <div className="hm-app-text">
              <h2>Revolución 360 es la app donde se pone en práctica la teoría</h2>
              <p>Una app para administrar tu dinero de todo el año. Lo anotas tú sin tener que conectar tu banco</p>
              <ul>
                <li>Desde enero sabes cuánto te va a sobrar en el año</li>
                <li>Cuando pagas algo, lo marcas</li>
                <li>Cierras el mes en cinco minutos</li>
              </ul>
              <div className="hm-precio">
                <h3>Empiezas por un dólar</h3>
                <p>Después pagas US$8 al mes o US$80 al año. La pausas o la cancelas cuando quieras desde tu perfil</p>
              </div>
              <Link to="/360" className="btn btn-ink btn-lg">Ver cómo funciona</Link>
            </div>
            <div className="hm-tel">
              <img src="/360/m-inicio.webp" alt="Pantalla de inicio de Revolución 360" width="780" height="1688" loading="lazy" />
            </div>
          </div>
        </section>

        <section className="sec hm-jona-sec" id="jonathan">
          <div className="wrap hm-jona">
            <img src={FotoJonathan} alt="Jonathan González hablando en un evento" loading="lazy" />
            <div>
              <h2>Lo más importante es tener a alguien que te guíe en el camino</h2>
              <p>
                Es lo que más me dicen las personas. Cuando alguien revisa con ellas sus finanzas
                sienten el acompañamiento y es mucho más fácil
              </p>
              <p>
                Llegué a Australia hace 6 años. Manejé Uber, lavé platos y limpié oficinas antes de
                trabajar como ingeniero de software
              </p>
              <p>
                En la <Link to="/ruta">Ruta del Revolucionario</Link> te acompaño durante un año, con
                una sesión de preguntas en vivo cada mes
              </p>
            </div>
          </div>
        </section>

        <section className="sec" id="eventos">
          <div className="wrap hm-evento">
            <div>
              <h2>El próximo Bootcamp es el {FECHA_DIA}</h2>
              <p>Es un sábado entero en persona, en Gold Coast, Australia</p>
              <Link to="/bootcamp" className="btn btn-outline btn-lg">Ver el Bootcamp</Link>
            </div>
            <img src={FotoSala} alt="Personas levantando la mano durante un evento de Revolución del Dinero" loading="lazy" />
          </div>
        </section>

        <TestimonialsSection eyebrow={null} heading="Lo que dijo la gente al salir del primer evento" />

        <section className="sec hm-cierre">
          <div className="wrap">
            <h2>Haz tu planeación anual con cierres mensuales</h2>
            <a href={`${APP}/registro?lang=es${ref ? `&ref=${ref}` : ''}`} className="btn btn-yellow btn-lg">Empezar por US$1</a>
          </div>
        </section>
      </main>

      <SiteFooter
        links={[
          { label: 'Revolución 360', to: '/360' },
          { label: 'Ruta del Revolucionario', to: '/ruta' },
          { label: 'Bootcamp Financiero', to: '/bootcamp' },
          { label: 'Términos', to: '/terminos' },
        ]}
        legal={['© 2026 Revolución del Dinero · Jonathan González Botero']}
      />
    </div>
  );
}

export default Home;

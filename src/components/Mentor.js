// Jonathan como mentor. El mismo bloque en la portada y en /evento (texto aprobado el 16 dic 2026).
import { Link } from 'react-router-dom';
import './Mentor.css';
import FotoJonathan from '../assets/images/Jonathan_03.webp';

function Mentor() {
  return (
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
  );
}

export default Mentor;

/**
 * Pie de página con el estilo de /360 (15 dic 2026): sello y marca a la izquierda, enlaces a la
 * derecha, y abajo, separado por una línea, la letra chica.
 *
 * Props:
 *   links  [{ label, href } | { label, to }]
 *   legal  [string | node]   líneas de letra chica (la última suele ser el ©)
 *   tagline  texto bajo la marca (opcional)
 */
import { Link } from 'react-router-dom';
import './SiteFooter.css';

const SELLO = '/360/sello-negro.png';

function SiteFooter({ links = [], legal = [], tagline = 'Educación financiera en español' }) {
  return (
    <footer className="site-footer">
      <div className="site-footer-wrap">
        <div className="site-footer-top">
          <div className="site-footer-brand">
            <img src={SELLO} alt="" width="44" height="44" />
            <p>
              <b>Revolución del Dinero</b>
              <span>{tagline}</span>
            </p>
          </div>
          {links.length > 0 && (
            <nav className="site-footer-links" aria-label="Páginas">
              {links.map((l) => (l.to
                ? <Link key={l.label} to={l.to}>{l.label}</Link>
                : <a key={l.label} href={l.href}>{l.label}</a>))}
            </nav>
          )}
        </div>
        {legal.length > 0 && (
          <div className="site-footer-legal">
            {legal.map((x, i) => <span key={i}>{x}</span>)}
          </div>
        )}
      </div>
    </footer>
  );
}

export default SiteFooter;

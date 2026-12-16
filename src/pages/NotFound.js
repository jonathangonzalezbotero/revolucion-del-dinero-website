// Cualquier dirección que no existe. El build la deja en build/404.html y Vercel la sirve con estado 404.
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import './NotFound.css';
import SiteNav from '../components/SiteNav';
import SiteFooter from '../components/SiteFooter';
import { NOT_FOUND_TITLE } from '../seoData';

function NotFound() {
  return (
    <div className="page-404">
      <Helmet>
        <title>{NOT_FOUND_TITLE}</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <SiteNav />
      <main className="wrap nf-head">
        <h1>Esta página no existe</h1>
        <p className="nf-lead">El enlace está mal escrito o la página ya no está.</p>
        <div className="nf-cta">
          <Link to="/" className="btn btn-ink">Ir al inicio</Link>
          <Link to="/360" className="btn btn-outline">Ver Revolución 360</Link>
        </div>
      </main>
      <SiteFooter legal={['© 2026 Revolución del Dinero']} />
    </div>
  );
}

export default NotFound;

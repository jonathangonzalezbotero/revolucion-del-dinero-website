/**
 * Menú del sitio con el estilo de /360 (15 dic 2026): enlaces y un botón en computadora,
 * hamburguesa a la derecha en celular con un panel compacto (enlaces, y el botón principal
 * en amarillo al final, donde cae el pulgar). /360 tiene su propio menú en R360.js.
 *
 * Props:
 *   logo   { src, alt, to = '/' }
 *   links  [{ label, href } | { label, to }]   enlaces de texto (anclas o rutas)
 *   cta    { label, href } | { label, to } | { label, onClick }   botón principal
 *   menuLabel / closeLabel   textos del botón de hamburguesa (accesibilidad)
 */
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import './SiteNav.css';

function Enlace({ item, className, onClick }) {
  if (item.to) return <Link to={item.to} className={className} onClick={onClick}>{item.label}</Link>;
  if (item.href) return <a href={item.href} className={className} onClick={onClick}>{item.label}</a>;
  return (
    <button type="button" className={className} onClick={(e) => { item.onClick?.(e); onClick?.(e); }}>
      {item.label}
    </button>
  );
}

function SiteNav({ logo, links = [], cta, menuLabel = 'Abrir menú', closeLabel = 'Cerrar menú' }) {
  const [menu, setMenu] = useState(false);
  const btnRef = useRef(null);
  const cerrar = () => setMenu(false);

  // Escape cierra y devuelve el foco; con el panel abierto no se hace scroll detrás.
  useEffect(() => {
    if (!menu) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') { setMenu(false); btnRef.current?.focus(); } };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [menu]);

  return (
    <header className={`site-nav${menu ? ' site-nav-open' : ''}`}>
      <div className="site-nav-in">
        <Link to={logo?.to || '/'} className="site-nav-logo">
          <img src={logo?.src} alt={logo?.alt || 'Revolución del Dinero'} />
        </Link>
        <nav className="site-nav-links">
          {links.map((l) => <Enlace key={l.label} item={l} />)}
          {cta && <Enlace item={cta} className="btn btn-ink site-nav-cta" />}
        </nav>
        <button
          type="button"
          ref={btnRef}
          className="site-burger"
          aria-expanded={menu}
          aria-controls="site-menu"
          aria-label={menu ? closeLabel : menuLabel}
          onClick={() => setMenu((m) => !m)}
        >
          <span aria-hidden="true" />
        </button>
      </div>
      <div id="site-menu" className="site-menu" hidden={!menu}>
        <div className="site-menu-in">
          {links.map((l) => <Enlace key={l.label} item={l} className="site-menu-link" onClick={cerrar} />)}
          {cta && <Enlace item={cta} className="btn btn-yellow btn-block site-menu-cta" onClick={cerrar} />}
        </div>
      </div>
      {menu && <div className="site-menu-fondo" onClick={cerrar} aria-hidden="true" />}
    </header>
  );
}

export default SiteNav;

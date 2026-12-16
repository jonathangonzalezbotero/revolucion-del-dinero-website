import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Home from './pages/Home';
import Bootcamp from './pages/Bootcamp';
import BootcampGracias from './pages/BootcampGracias';
import Programa from './pages/Programa';
import ProgramaGracias from './pages/ProgramaGracias';
import Terminos from './pages/Terminos';
import R360 from './pages/R360';
import NotFound from './pages/NotFound';
import useFacebookPixelPageView from './hooks/useFacebookPixelPageView';
import { capturarRef } from './referido';

function PixelTracker() {
  useFacebookPixelPageView();
  return null;
}

// Cualquier página con ?ref=<código> guarda el código en la cookie r360_ref (también al navegar
// dentro de la SPA). Quien lo lee en el primer render usa refActual(), que mira la URL primero.
function RefCapture() {
  const { search } = useLocation();
  useEffect(() => {
    capturarRef(search);
  }, [search]);
  return null;
}

// Las páginas, sin el router: scripts/ssr.js las pinta en Node con StaticRouter. Una página pública
// nueva va acá, en ROUTES de src/seoData.js y en vercel.json; una privada, acá y en vercel.json.
export function Rutas() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      {/* /evento (taller del 12 de septiembre de 2026) ya pasó: vercel.json la redirige a /bootcamp. */}
      <Route path="/bootcamp" element={<Bootcamp />} />
      <Route path="/bootcamp/gracias" element={<BootcampGracias />} />
      {/* Los tres programas de un año, una sola página (src/config/programas.js). `key` fuerza un
          formulario limpio al saltar de un programa a otro desde "Los tres caminos". */}
      <Route path="/ruta" element={<Programa key="ruta" programaId="ruta" />} />
      {/* Pago directo (enlaces de referido): solo la tarjeta de compra, sin la página de ventas. */}
      <Route path="/ruta/pagar" element={<Programa key="ruta-pagar" programaId="ruta" soloPago />} />
      <Route path="/ruta/gracias" element={<ProgramaGracias programaId="ruta" />} />
      <Route path="/base" element={<Programa key="base" programaId="base" />} />
      <Route path="/base/pagar" element={<Programa key="base-pagar" programaId="base" soloPago />} />
      <Route path="/base/gracias" element={<ProgramaGracias programaId="base" />} />
      <Route path="/circulo" element={<Programa key="privado" programaId="privado" />} />
      <Route path="/circulo/gracias" element={<ProgramaGracias programaId="privado" />} />
      <Route path="/360" element={<R360 key="es" lang="es" />} />
      <Route path="/en/360" element={<R360 key="en" lang="en" />} />
      <Route path="/terminos" element={<Terminos />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <PixelTracker />
      <RefCapture />
      <Rutas />
    </BrowserRouter>
  );
}

export default App;

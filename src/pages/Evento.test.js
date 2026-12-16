import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import Evento from './Evento';

// El Jest de CRA no resuelve react-router v7: acá solo hace falta que los enlaces se pinten.
jest.mock('react-router-dom', () => ({ Link: ({ to, children, ...p }) => <a href={to} {...p}>{children}</a> }), { virtual: true });

const abrir = () => render(<HelmetProvider><Evento /></HelmetProvider>);
const llenar = () => {
  fireEvent.change(screen.getByLabelText('Nombre completo'), { target: { value: 'Ana Pérez' } });
  fireEvent.change(screen.getByLabelText('Correo electrónico'), { target: { value: 'ana@gmail.com' } });
  fireEvent.change(screen.getByLabelText('Teléfono'), { target: { value: '0412345678' } });
};

beforeEach(() => {
  window.history.replaceState({}, '', '/evento');
  window.fbq = jest.fn();
  Element.prototype.scrollIntoView = jest.fn(); // jsdom no lo trae
  global.fetch = jest.fn(async () => ({ ok: false, json: async () => ({ error: 'Sin pago en la prueba' }) }));
  jest.spyOn(console, 'error').mockImplementation(() => {});
});

test('VIP: guarda el contacto con su permiso, pide el pago y muestra el error', async () => {
  abrir(); llenar();
  fireEvent.click(screen.getByRole('button', { name: 'Elegir VIP' }));
  fireEvent.click(screen.getAllByRole('button', { name: 'Apartar mi cupo por $20' })[0]);
  await waitFor(() => expect(screen.getByRole('alert').textContent).toBe('Sin pago en la prueba'));
  const [lead, pago] = global.fetch.mock.calls.map(([url, o]) => [url, JSON.parse(o.body)]);
  expect(lead[0]).toBe('/api/evento-lead');
  expect(lead[1]).toMatchObject({ nombre: 'Ana Pérez', email: 'ana@gmail.com', aceptaCorreos: true });
  expect(pago[0]).toBe('/api/create-evento-checkout');
  expect(pago[1].tier).toBe('vip');
});

test('sin datos no envía nada; sin casilla va sin permiso', async () => {
  abrir();
  fireEvent.click(screen.getAllByRole('button', { name: 'Apartar mi cupo por $10' })[0]);
  expect(global.fetch).not.toHaveBeenCalled();
  llenar();
  fireEvent.click(screen.getByLabelText('Quiero recibir correos de Revolución del Dinero'));
  fireEvent.click(screen.getAllByRole('button', { name: 'Apartar mi cupo por $10' })[0]);
  await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(2));
  expect(JSON.parse(global.fetch.mock.calls[0][1].body).aceptaCorreos).toBe(false);
});

test('al volver del pago confirma el cupo y limpia la dirección', () => {
  window.history.replaceState({}, '', '/evento?pago=ok&entrada=vip');
  abrir();
  expect(screen.getByRole('status').textContent).toContain('Tu cupo está apartado');
  expect(window.location.search).toBe('');
  expect(window.fbq).toHaveBeenCalledWith('track', 'Purchase', expect.objectContaining({ value: 20 }));
});

const { codigoValido, codigoDeCookie, cookieDeRef } = require('../api/_lib/referido');

test('valida el código', () => {
  expect(codigoValido('abc123')).toBe('abc123');
  expect(codigoValido('ABC123')).toBe('abc123');
  expect(codigoValido('abc')).toBeNull();
  expect(codigoValido('a'.repeat(17))).toBeNull();
  expect(codigoValido('ab-123')).toBeNull();
  expect(codigoValido('ab12;x=1')).toBeNull();
  expect(codigoValido(undefined)).toBeNull();
});

test('extrae el código del header cookie', () => {
  expect(codigoDeCookie('a=1; r360_ref=abc123; b=2')).toBe('abc123');
  expect(codigoDeCookie('r360_ref=abc123')).toBe('abc123');
  expect(codigoDeCookie('xr360_ref=abc123')).toBeNull();
  expect(codigoDeCookie('r360_ref=<script>')).toBeNull();
  expect(codigoDeCookie('')).toBeNull();
  expect(codigoDeCookie(undefined)).toBeNull();
});

test('la cookie lleva los atributos pedidos', () => {
  const c = cookieDeRef('abc123');
  expect(c).toMatch(/Max-Age=2592000/);
  expect(c).toMatch(/SameSite=Lax/);
  expect(c).toMatch(/Secure/);
  expect(c).toMatch(/Path=\//);
  expect(c).not.toMatch(/HttpOnly/);
});

describe('referido en el navegador (src/referido.js)', () => {
  const nav = require('./referido');
  const limpiar = () => {
    document.cookie = 'r360_ref=; Max-Age=0; Path=/';
    window.history.pushState({}, '', '/');
  };
  beforeEach(limpiar);
  afterEach(limpiar);

  test('valida igual que el servidor', () => {
    ['abc123', 'ABC123', 'abc', 'a'.repeat(17), 'ab-123', 'ab12;x=1', '', undefined, null, 5].forEach((v) => {
      expect(nav.codigoValido(v)).toBe(codigoValido(v));
    });
  });

  test('refDeUrl lee ?ref= válido y descarta el inválido', () => {
    expect(nav.refDeUrl('?ref=ABC123')).toBe('abc123');
    expect(nav.refDeUrl('?x=1&ref=abc123')).toBe('abc123');
    expect(nav.refDeUrl('?ref=<script>')).toBeNull();
    expect(nav.refDeUrl('?ref=abc')).toBeNull();
    expect(nav.refDeUrl('')).toBeNull();
  });

  test('refDeCookie lee la cookie r360_ref', () => {
    expect(nav.refDeCookie('a=1; r360_ref=abc123; b=2')).toBe('abc123');
    expect(nav.refDeCookie('xr360_ref=abc123')).toBeNull();
    expect(nav.refDeCookie('r360_ref=ab-1')).toBeNull();
    expect(nav.refDeCookie('')).toBeNull();
  });

  test('capturarRef guarda la cookie; sin ?ref válido no toca nada', () => {
    expect(nav.capturarRef('?ref=abc123')).toBe('abc123');
    expect(document.cookie).toMatch(/r360_ref=abc123/);
    expect(nav.capturarRef('?ref=!!')).toBeNull();
    expect(nav.capturarRef('')).toBeNull();
    expect(document.cookie).toMatch(/r360_ref=abc123/);
  });

  test('refActual: ?ref= primero, si no la cookie; gana el último enlace', () => {
    expect(nav.refActual()).toBeNull();
    document.cookie = 'r360_ref=viejo123; Path=/';
    expect(nav.refActual()).toBe('viejo123');
    window.history.pushState({}, '', '/360?ref=nuevo456');
    expect(nav.refActual()).toBe('nuevo456');
    nav.capturarRef();
    expect(nav.refDeCookie()).toBe('nuevo456');
    window.history.pushState({}, '', '/360?ref=');
    expect(nav.refActual()).toBe('nuevo456');
  });
});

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

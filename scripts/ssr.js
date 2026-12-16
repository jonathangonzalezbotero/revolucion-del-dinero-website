// Pinta una ruta de la app como HTML, en Node, después de `react-scripts build`.
// Usa el mismo preset de Babel que CRA, así que no hay un segundo build que mantener.
const fs = require('fs');
const path = require('path');
const Module = require('module');
const babel = require('@babel/core');

process.env.NODE_ENV = 'production';
process.env.BABEL_ENV = 'production';

const raiz = path.join(__dirname, '..');
const src = path.join(raiz, 'src') + path.sep;
const manifest = JSON.parse(fs.readFileSync(path.join(raiz, 'build', 'asset-manifest.json'), 'utf8')).files;

// src/*.js: JSX e import → CommonJS.
const cargarJs = Module._extensions['.js'];
Module._extensions['.js'] = (m, archivo) => {
  if (!archivo.startsWith(src)) return cargarJs(m, archivo);
  const { code } = babel.transformFileSync(archivo, {
    babelrc: false,
    configFile: false,
    presets: [[require.resolve('babel-preset-react-app'), { runtime: 'automatic' }]],
    plugins: [require.resolve('@babel/plugin-transform-modules-commonjs')],
  });
  return m._compile(code, archivo);
};

Module._extensions['.css'] = () => {};

// Imágenes: la URL con hash que dejó webpack. CRA incrusta las de menos de 10 kB, que no salen en el manifest.
const MIME = { '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
Object.keys(MIME).forEach((ext) => {
  Module._extensions[ext] = (m, archivo) => {
    const base = path.basename(archivo, ext);
    const clave = Object.keys(manifest).find((k) => k.startsWith(`static/media/${base}.`) && k.endsWith(ext));
    m.exports = clave ? manifest[clave] : `data:${MIME[ext]};base64,${fs.readFileSync(archivo).toString('base64')}`;
  };
});

// El <head> lo arma scripts/prerender.js con src/seoData.js; acá Helmet no pinta nada.
const helmet = require.resolve('react-helmet-async');
require.cache[helmet] = Object.assign(new Module(helmet), {
  loaded: true,
  exports: { Helmet: () => null, HelmetProvider: ({ children }) => children },
});

const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { StaticRouter } = require('react-router-dom');
const { Rutas } = require('../src/App');

module.exports = (ruta) =>
  renderToStaticMarkup(React.createElement(StaticRouter, { location: ruta }, React.createElement(Rutas)));

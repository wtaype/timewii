// src/core/rutas.js
// 🗺️ Enrutador Central de TimeWii
import { limpiarPrefijoIdioma, buildRuta } from '@idioma';

export const RUTAS = {
  general: '/',
  hora: '/hora',
  metricas: '/metricas',
  eeuu: '/eeuu',
  ruleta: '/ruleta',
  calculadora: '/calculadora',
  pronunciar: '/pronunciar',
  ajustes: '/ajustes'
};

export const normalizarRuta = (path = '/') => limpiarPrefijoIdioma(path);

export const esRutaActiva = (href = '/', currentPath = '/') => {
  const base = normalizarRuta(href);
  const actual = normalizarRuta(currentPath);
  if (base === '/') return actual === '/';
  return actual === base || actual.startsWith(`${base}/`);
};

export const rutaConIdioma = (href = '/', lang = 'es') => buildRuta(href, lang);

export default { RUTAS, normalizarRuta, esRutaActiva, rutaConIdioma };

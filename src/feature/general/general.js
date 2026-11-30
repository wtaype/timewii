// src/feature/general/general.js
import { initDirectorio } from './secciones/directorio/directorio.js';
import { initDeletreador } from './secciones/deletreador/deletreador.js';
import { initMonedas } from './secciones/monedas/monedas.js';
import { initTimekeeper } from './secciones/timekeeper/timekeeper.js';
import es from './idioma/es.json';
import en from './idioma/en.json';

const DICTS = { es, en };

function getByPath(obj, path) {
  return String(path || '').split('.').reduce((acc, part) => acc?.[part], obj);
}

function syncGeneralLang() {
  const sec = document.getElementById('section-general');
  if (!sec) return;
  const lang = document.documentElement.lang === 'en' ? 'en' : 'es';
  const t = DICTS[lang] || DICTS.es;

  sec.querySelectorAll('[data-g-i18n]').forEach((el) => {
    const val = getByPath(t, el.getAttribute('data-g-i18n'));
    if (typeof val === 'string') el.textContent = val;
  });
  sec.querySelectorAll('[data-g-ph]').forEach((el) => {
    const val = getByPath(t, el.getAttribute('data-g-ph'));
    if (typeof val === 'string') el.setAttribute('placeholder', val);
  });
  sec.querySelectorAll('[data-g-col]').forEach((el) => {
    const val = getByPath(t, el.getAttribute('data-g-col'));
    if (typeof val === 'string') el.textContent = val;
  });
}

export function init() {
  if (!document.getElementById('section-general')) return;
  syncGeneralLang();
  initDirectorio();
  initDeletreador();
  initMonedas();
  initTimekeeper();
}

export const initGeneral = init;
export default { init, initGeneral };

// src/feature/general/general.js
import { initDirectorio } from './secciones/directorio/directorio.js';
import { initDeletreador } from './secciones/deletreador/deletreador.js';
import { initMonedas } from './secciones/monedas/monedas.js';
import { initTimekeeper } from './secciones/timekeeper/timekeeper.js';
import { vozSoportada, hablar } from '@widev/voz.js';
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
  const sec = document.getElementById('section-general');
  if (!sec) return;
  syncGeneralLang();
  initDirectorio();
  initDeletreador();
  initMonedas();
  initTimekeeper();

  // Delegación única de pronunciación para Direcciones USPS y Unidades (0 listeners duplicados)
  if (vozSoportada() && sec.dataset.voiceBound !== 'true') {
    sec.dataset.voiceBound = 'true';
    sec.addEventListener('click', (e) => {
      const pill = e.target.closest('#genAbbrGrid .gen-pill-item, #genUnidadesGrid .gen-pill-item');
      if (!pill) return;
      const raw = pill.querySelector('.gen-pill-text')?.textContent || '';
      const term = raw.split('(')[0].trim();
      if (!term) return;
      sec.querySelectorAll('.gen-pill-item.is-speaking').forEach((el) => el.classList.remove('is-speaking'));
      pill.classList.add('is-speaking');
      hablar(term, {
        lang: 'en',
        onEnd: () => pill.classList.remove('is-speaking'),
        onError: () => pill.classList.remove('is-speaking')
      });
    });
  }
}

export const initGeneral = init;
export default { init, initGeneral };

// src/feature/general/secciones/monedas/monedas.js
import { MONEDAS_DATA, monedaAInglesFormal } from '@semillas/numbersMoneyData.js';
import es from '../../idioma/es.json';
import en from '../../idioma/en.json';

const DICTS = { es, en };

export function initMonedas() {
  const input = document.getElementById('genMoneyInput');
  const clearBtn = document.getElementById('genMoneyClearBtn');
  const liveFormal = document.getElementById('genMoneyLiveFormal');
  const grid = document.getElementById('genMonedaGrid');

  if (!input || !liveFormal || !grid) return;

  function updateMoneyReader() {
    const lang = document.documentElement.lang === 'en' ? 'en' : 'es';
    const t = DICTS[lang].monedas;
    const raw = input.value.trim();
    if (!raw) {
      liveFormal.textContent = t.empty;
      return;
    }
    const res = monedaAInglesFormal(raw);
    liveFormal.textContent = res ? `${res.montoFormateado} · ${res.formal}` : t.invalid;
  }

  function renderTarifasGrid() {
    grid.innerHTML = '';
    MONEDAS_DATA.forEach((item) => {
      const pill = document.createElement('div');
      pill.className = 'gen-pill-item';
      pill.title = `${item.contexto} (Clic para cargar)`;
      pill.innerHTML = `
        <span class="gen-pill-money">${item.monto}</span>
        <span class="gen-pill-desc">${item.enFormal}</span>
      `;
      pill.addEventListener('click', () => {
        input.value = item.monto.replace('$', '');
        updateMoneyReader();
      });
      grid.appendChild(pill);
    });
  }

  input.addEventListener('input', updateMoneyReader);
  clearBtn?.addEventListener('click', () => {
    input.value = '';
    updateMoneyReader();
    input.focus();
  });

  if (window.__twMonLang) window.removeEventListener('wi-lang-changed', window.__twMonLang);
  window.__twMonLang = updateMoneyReader;
  window.addEventListener('wi-lang-changed', updateMoneyReader);
  renderTarifasGrid();
  updateMoneyReader();
}

export default { initMonedas };

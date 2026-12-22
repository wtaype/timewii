// src/feature/general/secciones/monedas/monedas.js
import { MONEDAS_DATA, monedaAInglesFormal } from '@semillas/numbersMoneyData.js';
import { vozSoportada, hablar, detenerVoz } from '@widev/voz.js';
import { PREF_KEYS, getStr } from '@widev/prefs.js';
import es from '../../idioma/es.json';
import en from '../../idioma/en.json';

const DICTS = { es, en };

export function initMonedas() {
  const input = document.getElementById('genMoneyInput');
  const clearBtn = document.getElementById('genMoneyClearBtn');
  const liveFormal = document.getElementById('genMoneyLiveFormal');
  const speakTrigger = document.getElementById('genMoneySpeakTrigger');
  const volIco = document.getElementById('genMoneyVolIco');
  const grid = document.getElementById('genMonedaGrid');

  if (!input || !liveFormal || !grid) return;
  const canSpeak = vozSoportada();
  if (volIco) volIco.hidden = !canSpeak;
  if (!canSpeak && speakTrigger) {
    speakTrigger.removeAttribute('title');
    speakTrigger.removeAttribute('role');
    speakTrigger.removeAttribute('tabindex');
  }

  function updateMoneyReader() {
    const lang = document.documentElement.lang === 'en' ? 'en' : 'es';
    const t = DICTS[lang].monedas;
    const raw = input.value.trim();
    if (!raw) {
      liveFormal.textContent = t.empty;
      delete liveFormal.dataset.say;
      return;
    }
    const res = monedaAInglesFormal(raw);
    if (res) {
      liveFormal.textContent = `${res.montoFormateado} · ${res.formal}`;
      liveFormal.dataset.say = res.formal;
    } else {
      liveFormal.textContent = t.invalid;
      delete liveFormal.dataset.say;
    }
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

  if (input.dataset.bound !== 'true') {
    input.dataset.bound = 'true';
    const defMoney = getStr(PREF_KEYS.moneyDefault, '277.78');
    if (defMoney) input.value = defMoney;
    const toggleSpeak = () => {
      if (!canSpeak || !speakTrigger) return;
      if (speakTrigger.classList.contains('is-speaking')) {
        detenerVoz();
        speakTrigger.classList.remove('is-speaking');
        return;
      }
      const txt = liveFormal.dataset.say;
      if (!txt) return;
      speakTrigger.classList.add('is-speaking');
      hablar(txt, {
        lang: 'en',
        onEnd: () => speakTrigger.classList.remove('is-speaking'),
        onError: () => speakTrigger.classList.remove('is-speaking')
      });
    };

    input.addEventListener('input', updateMoneyReader);
    clearBtn?.addEventListener('click', () => {
      input.value = '';
      updateMoneyReader();
      input.focus();
    });
    speakTrigger?.addEventListener('click', toggleSpeak);
    speakTrigger?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleSpeak(); }
    });
    renderTarifasGrid();
  }

  updateMoneyReader();
}

export default { initMonedas };

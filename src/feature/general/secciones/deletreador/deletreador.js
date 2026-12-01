// src/feature/general/secciones/deletreador/deletreador.js
// 🔤 Controlador del Deletreador: Modo General por defecto + Lugares, Nombres y Militar
import { PHONETIC_GENERAL, PHONETIC_SYMBOLS } from '@semillas/phoneticGeneral.js';
import { PHONETIC_THINGS } from '@semillas/phoneticThings.js';
import { PHONETIC_NAMES } from '@semillas/phoneticNames.js';
import { PHONETIC_MILITARY } from '@semillas/phoneticMilitary.js';
import es from '../../idioma/es.json';
import en from '../../idioma/en.json';

const DICTS_I18N = { es, en };

export function initDeletreador() {
  const input = document.getElementById('genSpellerInput');
  const clearBtn = document.getElementById('genSpellerClearBtn');
  const output = document.getElementById('genSpellerOutput');
  const hint = document.getElementById('genSpellerCountHint');
  const modeButtons = document.querySelectorAll('.gen-mode-btn');

  if (!input || !output) return;

  let currentMode = localStorage.getItem('timewii_speller_mode') || 'general';
  if (!['general', 'things', 'names', 'military'].includes(currentMode)) currentMode = 'general';

  modeButtons.forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-mode') === currentMode);
  });

  function getActiveDictionary() {
    if (currentMode === 'things') return PHONETIC_THINGS;
    if (currentMode === 'names') return PHONETIC_NAMES;
    if (currentMode === 'military') return PHONETIC_MILITARY;
    return PHONETIC_GENERAL;
  }

  function updateSpeller() {
    const lang = document.documentElement.lang === 'en' ? 'en' : 'es';
    const t = DICTS_I18N[lang].deletreador;
    const val = input.value.toUpperCase();
    const cleanVal = val.trim();
    output.innerHTML = '';

    if (!cleanVal) {
      output.innerHTML = `<span class="gen-empty-state-text">${t.empty}</span>`;
      if (hint) hint.textContent = t.hint;
      return;
    }

    if (hint) {
      hint.textContent = `${cleanVal.length} ${t.hintCount}`;
    }

    const dict = getActiveDictionary();

    for (let i = 0; i < val.length; i++) {
      const char = val[i];
      if (char === ' ') {
        const space = document.createElement('div');
        space.style.cssText = 'width:14px;display:inline-block;';
        output.appendChild(space);
        continue;
      }

      const match = dict[char] || PHONETIC_SYMBOLS[char];
      const card = document.createElement('div');
      card.className = 'gen-spell-card';

      if (match) {
        card.innerHTML = `
          <span class="gen-spell-char">${char}</span>
          <span class="gen-spell-word">${match.word}</span>
          <span class="gen-spell-phrase">${match.example}</span>
        `;
      } else {
        card.innerHTML = `
          <span class="gen-spell-char">${char}</span>
          <span class="gen-spell-word">${t.symbol}</span>
          <span class="gen-spell-phrase">${t.symbolPhrase} "${char}"</span>
        `;
      }
      output.appendChild(card);
    }
  }

  input.addEventListener('input', updateSpeller);
  clearBtn?.addEventListener('click', () => {
    input.value = '';
    updateSpeller();
    input.focus();
  });

  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      modeButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      currentMode = btn.getAttribute('data-mode') || 'general';
      try { localStorage.setItem('timewii_speller_mode', currentMode); } catch {}
      updateSpeller();
    });
  });

  if (window.__twSpellLang) window.removeEventListener('wi-lang-changed', window.__twSpellLang);
  window.__twSpellLang = updateSpeller;
  window.addEventListener('wi-lang-changed', updateSpeller);
  updateSpeller();
}

export default { initDeletreador };

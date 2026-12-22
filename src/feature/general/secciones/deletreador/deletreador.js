// src/feature/general/secciones/deletreador/deletreador.js
// 🔤 Deletreador Pro: 9 diccionarios DRY, 5 grupos con colores propios, sub-botones hijos interactivos y 0 copia innecesaria
import { FONETICA_SIMBOLOS, normalizarClave } from '@semillas/foneticaBase.js';
import { FONETICA_GENERAL_1 } from '@semillas/foneticaGeneral1.js';
import { FONETICA_GENERAL_2 } from '@semillas/foneticaGeneral2.js';
import { FONETICA_LUGARES_EEUU } from '@semillas/foneticaLugaresEEUU.js';
import { FONETICA_LUGARES_PAISES } from '@semillas/foneticaLugaresPaises.js';
import { FONETICA_NOMBRE_MUJER } from '@semillas/foneticaNombreMujer.js';
import { FONETICA_NOMBRE_HOMBRE } from '@semillas/foneticaNombreHombre.js';
import { FONETICA_MILITAR } from '@semillas/foneticaMilitar.js';
import { FONETICA_SPANISH_1 } from '@semillas/foneticaSpanish1.js';
import { FONETICA_SPANISH_2 } from '@semillas/foneticaSpanish2.js';
import { escHtml } from '@widev/mensajes.js';
import { vozSoportada, VOICE_RATES, getVoicePrefs, setVoicePrefs, hablar, hablarSecuencia, detenerVoz } from '@widev/voz.js';
import { PREF_KEYS, getStr } from '@widev/prefs.js';
import es from '../../idioma/es.json';
import en from '../../idioma/en.json';

const I18N = { es, en };
const KEY_MODE = 'timewii_speller_mode';

// Configuración única data-driven de los 5 grupos y 9 variantes
const GROUPS = {
  general: [
    { key: 'general1', tag: '1', subEs: 'General 1', subEn: 'General 1', fullEs: 'General 1', fullEn: 'General 1', color: '#1877f2', lang: 'en', dict: FONETICA_GENERAL_1 },
    { key: 'general2', tag: '2', subEs: 'General 2', subEn: 'General 2', fullEs: 'General 2', fullEn: 'General 2', color: '#06b6d4', lang: 'en', dict: FONETICA_GENERAL_2 }
  ],
  lugares: [
    { key: 'lugares_eeuu', tag: 'US', subEs: 'EEUU', subEn: 'USA', fullEs: 'Lugares EEUU', fullEn: 'Places USA', color: '#2563eb', lang: 'en', dict: FONETICA_LUGARES_EEUU },
    { key: 'lugares_paises', tag: '🌍', subEs: 'Países', subEn: 'Countries', fullEs: 'Lugares Países', fullEn: 'Places World', color: '#f59e0b', lang: 'en', dict: FONETICA_LUGARES_PAISES }
  ],
  nombres: [
    { key: 'nombres_mujer', tag: '♀', subEs: 'Mujer', subEn: 'Female', fullEs: 'Nombres Mujer', fullEn: 'Names Female', color: '#ec4899', lang: 'en', dict: FONETICA_NOMBRE_MUJER },
    { key: 'nombres_hombre', tag: '♂', subEs: 'Hombre', subEn: 'Male', fullEs: 'Nombres Hombre', fullEn: 'Names Male', color: '#6366f1', lang: 'en', dict: FONETICA_NOMBRE_HOMBRE }
  ],
  militar: [
    { key: 'militar', tag: '', subEs: 'OTAN / NATO', subEn: 'NATO', fullEs: 'Militar', fullEn: 'Military', color: '#16a34a', lang: 'en', dict: FONETICA_MILITAR }
  ],
  spanish: [
    { key: 'spanish1', tag: '1', subEs: 'Palabras', subEn: 'Words', fullEs: 'Spanish Palabras', fullEn: 'Spanish Words', color: '#f97316', lang: 'es', dict: FONETICA_SPANISH_1 },
    { key: 'spanish2', tag: '2', subEs: 'Nombres', subEn: 'Names', fullEs: 'Spanish Nombres', fullEn: 'Spanish Names', color: '#e11d48', lang: 'es', dict: FONETICA_SPANISH_2 }
  ]
};

const LEGACY_MAP = { general: 'general1', things: 'lugares_eeuu', names: 'nombres_mujer', military: 'militar' };

function resolveState(savedKey) {
  const mapped = LEGACY_MAP[savedKey] || savedKey;
  for (const [group, list] of Object.entries(GROUPS)) {
    const idx = list.findIndex((v) => v.key === mapped);
    if (idx >= 0) return { group, idx };
  }
  return { group: 'general', idx: 0 };
}

export function initDeletreador() {
  const card = document.getElementById('cuadroDeletreador');
  const input = document.getElementById('genSpellerInput');
  const clearBtn = document.getElementById('genSpellerClearBtn');
  const speakBtn = document.getElementById('genSpellerSpeakBtn');
  const rateBtn = document.getElementById('genSpellerRateBtn');
  const output = document.getElementById('genSpellerOutput');
  const hint = document.getElementById('genSpellerCountHint');
  const submodesBox = document.getElementById('genSpellerSubmodes');
  const modeButtons = Array.from(document.querySelectorAll('#genSpellerModes .gen-mode-btn'));
  if (!card || !input || !output) return;

  const canSpeak = vozSoportada();
  if (speakBtn) speakBtn.hidden = !canSpeak;
  if (rateBtn) rateBtn.hidden = !canSpeak;
  const syncRateUI = () => {
    if (!rateBtn) return;
    const r = getVoicePrefs().rate;
    rateBtn.textContent = `${r.toFixed(r === 0.75 ? 2 : 1)}×`;
  };
  let isSpeaking = false;
  const clearHighlights = () => output.querySelectorAll('.is-speaking').forEach((el) => el.classList.remove('is-speaking'));
  const setSpeakingUI = (on) => {
    isSpeaking = on;
    speakBtn?.classList.toggle('is-speaking', on);
    const ico = speakBtn?.querySelector('i');
    if (ico) ico.className = on ? 'fa-solid fa-stop' : 'fa-solid fa-volume-high';
    if (!on) clearHighlights();
  };

  const lastVariantIdx = { general: 0, lugares: 0, nombres: 0, militar: 0, spanish: 0 };
  let active = resolveState(localStorage.getItem(KEY_MODE) || 'general1');
  lastVariantIdx[active.group] = active.idx;

  const getUiLang = () => (document.documentElement.lang === 'en' ? 'en' : 'es');
  const getVariant = () => GROUPS[active.group][active.idx];

  function renderSubmodes() {
    if (!submodesBox) return;
    const isEn = getUiLang() === 'en';
    const list = GROUPS[active.group];
    submodesBox.innerHTML = list.map((v, i) => `
      <button
        type="button"
        class="gen-submode-btn${i === active.idx ? ' active' : ''}"
        data-sub-idx="${i}"
        style="--btn-accent:${v.color};"
      >${escHtml(isEn ? v.subEn : v.subEs)}</button>
    `).join('');
  }

  function syncModeUI(animate = false) {
    const v = getVariant();
    card.style.setProperty('--sp-accent', v.color);
    card.dataset.spMode = v.key;

    modeButtons.forEach((btn) => {
      const g = btn.getAttribute('data-group');
      const gIdx = g === active.group ? active.idx : lastVariantIdx[g] || 0;
      const gVar = GROUPS[g]?.[gIdx];
      if (!gVar) return;
      btn.style.setProperty('--btn-accent', gVar.color);
      btn.classList.toggle('active', g === active.group);
      const tag = btn.querySelector('.gen-mode-tag');
      if (tag && gVar.tag) tag.textContent = gVar.tag;
    });

    renderSubmodes();

    if (animate) {
      output.classList.remove('sp-swap');
      void output.offsetWidth;
      output.classList.add('sp-swap');
    }
  }

  function updateSpeller() {
    const uiLang = getUiLang();
    const t = I18N[uiLang].deletreador;
    const v = getVariant();
    const modeName = uiLang === 'en' ? v.fullEn : v.fullEs;
    const raw = input.value.toUpperCase();
    const trimmed = raw.trim();

    output.textContent = '';
    if (!trimmed) {
      const span = document.createElement('span');
      span.className = 'gen-empty-state-text';
      span.textContent = t.empty;
      output.appendChild(span);
      if (hint) hint.textContent = t.hint;
      return;
    }

    if (hint) hint.textContent = `${trimmed.length} ${t.hintCount} ${modeName}`;

    const frag = document.createDocumentFragment();
    for (let i = 0; i < raw.length; i++) {
      const ch = raw[i];
      if (ch === ' ') {
        const sp = document.createElement('div');
        sp.className = 'gen-spell-space';
        frag.appendChild(sp);
        continue;
      }

      const norm = normalizarClave(ch);
      const match = v.dict[norm] || v.dict[ch] || FONETICA_SIMBOLOS[ch];
      const div = document.createElement('div');
      div.className = 'gen-spell-card';

      if (match) {
        const sayText = v.key === 'militar'
          ? match.word
          : (v.lang === 'es' ? `${norm}, de ${match.word}` : `${norm}, as in ${match.word}`);
        div.dataset.say = sayText;
        div.dataset.lang = v.lang;
        if (match.alt) div.title = `Alt: ${match.alt}`;
        div.innerHTML = `
          <span class="gen-spell-char">${escHtml(ch)}</span>
          <span class="gen-spell-word">${escHtml(match.word)}</span>
          <span class="gen-spell-phrase">${escHtml(match.example)}</span>
          ${match.alt ? `<span class="gen-spell-alt">${escHtml(match.alt)}</span>` : ''}
        `;
      } else {
        div.innerHTML = `
          <span class="gen-spell-char">${escHtml(ch)}</span>
          <span class="gen-spell-word">${escHtml(t.symbol)}</span>
          <span class="gen-spell-phrase">${escHtml(t.symbolPhrase)} "${escHtml(ch)}"</span>
        `;
      }
      frag.appendChild(div);
    }
    output.appendChild(frag);
  }

  function applySelection(group, idx) {
    active = { group, idx };
    lastVariantIdx[group] = idx;
    try { localStorage.setItem(KEY_MODE, getVariant().key); } catch {}
    syncModeUI(true);
    updateSpeller();
  }

  function selectGroup(group) {
    const list = GROUPS[group];
    if (!list) return;
    if (active.group === group) {
      if (list.length > 1) applySelection(group, (active.idx + 1) % list.length);
    } else {
      applySelection(group, lastVariantIdx[group] || 0);
    }
  }

  if (input.dataset.bound !== 'true') {
    input.dataset.bound = 'true';
    const defWord = getStr(PREF_KEYS.spellerDefault, 'SMILE');
    if (defWord) input.value = defWord;
    input.addEventListener('input', () => { if (isSpeaking) { detenerVoz(); setSpeakingUI(false); } updateSpeller(); });
    clearBtn?.addEventListener('click', () => {
      if (isSpeaking) { detenerVoz(); setSpeakingUI(false); }
      input.value = '';
      updateSpeller();
      input.focus();
    });
    rateBtn?.addEventListener('click', () => {
      const curr = getVoicePrefs().rate;
      const next = VOICE_RATES[(VOICE_RATES.indexOf(curr) + 1) % VOICE_RATES.length];
      setVoicePrefs({ rate: next });
      syncRateUI();
    });
    speakBtn?.addEventListener('click', () => {
      if (isSpeaking) { detenerVoz(); setSpeakingUI(false); return; }
      const cards = Array.from(output.querySelectorAll('.gen-spell-card[data-say]'));
      if (!cards.length) return;
      setSpeakingUI(true);
      hablarSecuencia(
        cards.map((el) => ({ el, text: el.dataset.say, lang: el.dataset.lang || 'en' })),
        {
          onStep: (el) => { clearHighlights(); el?.classList.add('is-speaking'); },
          onDone: () => setSpeakingUI(false)
        }
      );
    });
    output.addEventListener('click', (e) => {
      if (!canSpeak) return;
      const cardEl = e.target.closest('.gen-spell-card[data-say]');
      if (!cardEl) return;
      setSpeakingUI(false);
      clearHighlights();
      cardEl.classList.add('is-speaking');
      hablar(cardEl.dataset.say, {
        lang: cardEl.dataset.lang || 'en',
        onEnd: () => cardEl.classList.remove('is-speaking'),
        onError: () => cardEl.classList.remove('is-speaking')
      });
    });
    modeButtons.forEach((btn) => {
      btn.addEventListener('click', () => { if (isSpeaking) { detenerVoz(); setSpeakingUI(false); } selectGroup(btn.getAttribute('data-group')); });
    });
    submodesBox?.addEventListener('click', (e) => {
      const subBtn = e.target.closest('.gen-submode-btn');
      if (!subBtn) return;
      const idx = Number(subBtn.getAttribute('data-sub-idx'));
      if (!isNaN(idx) && idx !== active.idx) { if (isSpeaking) { detenerVoz(); setSpeakingUI(false); } applySelection(active.group, idx); }
    });
  }

  syncRateUI();
  syncModeUI(false);
  updateSpeller();
}

export default { initDeletreador };

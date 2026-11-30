// src/feature/general/secciones/timekeeper/timekeeper.js
// 🦭 Controlador UI del Cuadro TimeKeeper (conectado a feature/general/lib/tituloTimekeeper.js)
import { configurar } from '@semillas';
import { resolverTemporada } from '@widev/temporada.js';
import {
  getTkState, setNotifMode, setLunchDurationSec,
  startLunch, triggerAlert, resetToWorking,
  fmtMMSS, fmtHHMMSS, fmtClock
} from '../../lib/tituloTimekeeper.js';
import es from '../../idioma/es.json';
import en from '../../idioma/en.json';

const DICTS = { es, en };
let uiInterval = null;

function getLang() {
  return document.documentElement.lang === 'en' ? 'en' : 'es';
}

export function initTimekeeper() {
  const card = document.getElementById('cuadroTimekeeper');
  if (!card) return;

  const headTitle = document.getElementById('tkHeaderTitle');
  const btnWork = document.getElementById('tkBtnWorking');
  const btnLunch = document.getElementById('tkBtnLunch');
  const txtLunch = document.getElementById('tkTxtOptLunch');
  const gearBtn = document.getElementById('tkBtnSettings');
  const drawer = document.getElementById('tkSettingsDrawer');
  const customMin = document.getElementById('tkCustomMinInput');
  const btnConfirm = document.getElementById('tkBtnConfirm');
  const video = document.getElementById('tkVideo');
  const seasonTag = document.getElementById('tkSeasonTag');

  const t1L = document.getElementById('tkHudTop1Lbl'), t1V = document.getElementById('tkHudTop1Val');
  const t2L = document.getElementById('tkHudTop2Lbl'), t2V = document.getElementById('tkHudTop2Val');
  const t3L = document.getElementById('tkHudTop3Lbl'), t3V = document.getElementById('tkHudTop3Val');
  const botL = document.getElementById('tkHudBotLeft'), botR = document.getElementById('tkHudBotRight');
  const fill = document.getElementById('tkProgressFill');
  const posTxt = document.getElementById('tkPosText');

  function setVideoFile(file) {
    if (!video) return;
    if (!video.getAttribute('src')?.endsWith(file)) {
      video.src = `/timewii/${file}`;
      video.play().catch(() => {});
    }
  }

  function syncSeasonBadge() {
    if (!seasonTag) return;
    const activa = resolverTemporada(configurar.timeline);
    const l = getLang();
    seasonTag.textContent = activa ? (l === 'en' ? activa.tagEn : activa.tagEs) : '';
  }

  function syncSettingsUI() {
    const st = getTkState();
    card.querySelectorAll('[data-tk-notif]').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-tk-notif') === st.notifMode);
    });
    const matchedPreset = Array.from(card.querySelectorAll('[data-tk-dur]')).some(
      (b) => Number(b.getAttribute('data-tk-dur')) === st.durSec
    );
    card.querySelectorAll('[data-tk-dur]').forEach((b) => {
      b.classList.toggle('active', Number(b.getAttribute('data-tk-dur')) === st.durSec);
    });
    if (customMin) {
      if (!matchedPreset && st.durSec >= 60) {
        customMin.value = String(Math.round(st.durSec / 60));
        customMin.classList.add('active');
      } else {
        customMin.classList.remove('active');
      }
    }
  }

  function renderUI() {
    const st = getTkState();
    const l = getLang();
    const t = DICTS[l].timekeeper;

    card.setAttribute('data-lunch-state', st.state);
    btnWork?.classList.toggle('active', st.state === 'working');
    btnLunch?.classList.toggle('active', st.state !== 'working');

    if (st.state === 'working') {
      setVideoFile('work.mp4');
      const elapsed = Date.now() - st.workStartAt;
      if (headTitle) headTitle.textContent = t.title;
      if (txtLunch) txtLunch.textContent = t.optLunch;
      if (t1L) t1L.textContent = t.hudWorkStart;
      if (t1V) t1V.textContent = fmtClock(st.workStartAt);
      if (t2L) t2L.textContent = t.hudWorkElapsed;
      if (t2V) t2V.textContent = fmtHHMMSS(elapsed);
      if (t3L) t3L.textContent = t.hudWorkNow;
      if (t3V) t3V.textContent = fmtClock(Date.now());
      if (botL) botL.textContent = t.hudWorkBotL;
      if (botR) botR.textContent = fmtHHMMSS(elapsed);
      if (fill) fill.style.width = '100%';
      if (posTxt) posTxt.textContent = t.posWork[new Date().getMinutes() % t.posWork.length];
    } else if (st.state === 'lunch') {
      setVideoFile('lunch.mp4');
      if (txtLunch) txtLunch.textContent = t.optLunchActive;
      const leftMs = st.lunchEndAt - Date.now();
      if (leftMs <= 0) {
        triggerAlert();
        return;
      }
      const totalMs = Math.max(1000, st.lunchEndAt - st.lunchStartAt);
      const elapsedMs = Math.min(totalMs, Date.now() - st.lunchStartAt);
      const mmss = fmtMMSS(leftMs);
      const minsLeft = Math.ceil(leftMs / 60000);
      if (headTitle) headTitle.textContent = `${mmss} (${minsLeft}m)`;
      if (t1L) t1L.textContent = t.hudLunchStart;
      if (t1V) t1V.textContent = fmtClock(st.lunchStartAt);
      if (t2L) t2L.textContent = t.hudLunchElapsed;
      if (t2V) t2V.textContent = fmtMMSS(elapsedMs);
      if (t3L) t3L.textContent = t.hudLunchEnd;
      if (t3V) t3V.textContent = fmtClock(st.lunchEndAt);
      if (botL) botL.textContent = t.hudLunchBotL;
      if (botR) botR.textContent = mmss;
      if (fill) fill.style.width = `${Math.max(4, Math.round((leftMs / totalMs) * 100))}%`;
      if (posTxt) posTxt.textContent = t.posLunch[new Date().getMinutes() % t.posLunch.length];
    } else {
      setVideoFile('work.mp4');
      if (headTitle) headTitle.textContent = '00:00 · TimeKeeper!';
      if (txtLunch) txtLunch.textContent = t.optLunchActive;
      if (t1L) t1L.textContent = t.hudLunchStart;
      if (t1V) t1V.textContent = st.lunchStartAt ? fmtClock(st.lunchStartAt) : '--:--';
      if (t2L) t2L.textContent = t.hudLunchElapsed;
      if (t2V) t2V.textContent = fmtMMSS(st.lunchEndAt - st.lunchStartAt || 3600000);
      if (t3L) t3L.textContent = t.hudLunchEnd;
      if (t3V) t3V.textContent = st.lunchEndAt ? fmtClock(st.lunchEndAt) : '--:--';
      if (botL) botL.textContent = t.hudAlertBotL;
      if (botR) botR.textContent = '00:00';
      if (fill) fill.style.width = '100%';
      if (posTxt) posTxt.textContent = t.posAlert;
    }
  }

  if (card.dataset.bound !== 'true') {
    card.dataset.bound = 'true';

    gearBtn?.addEventListener('click', () => {
      const hidden = drawer?.classList.toggle('tk-hidden');
      gearBtn.classList.toggle('active', !hidden);
    });

    card.querySelectorAll('[data-tk-notif]').forEach((b) => {
      b.addEventListener('click', () => {
        setNotifMode(b.getAttribute('data-tk-notif'));
        syncSettingsUI();
      });
    });

    card.querySelectorAll('[data-tk-dur]').forEach((b) => {
      b.addEventListener('click', () => {
        const sec = Number(b.getAttribute('data-tk-dur'));
        setLunchDurationSec(sec);
        if (customMin) customMin.value = '';
        syncSettingsUI();
        if (sec === 5) {
          drawer?.classList.add('tk-hidden');
          gearBtn?.classList.remove('active');
          startLunch(5);
        }
      });
    });

    customMin?.addEventListener('input', () => {
      const mins = parseInt(customMin.value, 10);
      if (!isNaN(mins) && mins >= 1 && mins <= 240) {
        setLunchDurationSec(mins * 60);
        syncSettingsUI();
      }
    });

    btnWork?.addEventListener('click', () => {
      if (getTkState().state !== 'working') resetToWorking();
    });

    btnLunch?.addEventListener('click', () => {
      const st = getTkState();
      if (st.state === 'lunch') resetToWorking();
      else startLunch();
    });

    btnConfirm?.addEventListener('click', resetToWorking);
  }

  const handleLang = () => { syncSeasonBadge(); renderUI(); };
  if (window.__twTkStateEv) window.removeEventListener('tw-timekeeper-changed', window.__twTkStateEv);
  if (window.__twTkLangEv) window.removeEventListener('wi-lang-changed', window.__twTkLangEv);
  window.__twTkStateEv = renderUI;
  window.__twTkLangEv = handleLang;
  window.addEventListener('tw-timekeeper-changed', renderUI);
  window.addEventListener('wi-lang-changed', handleLang);

  syncSeasonBadge();
  syncSettingsUI();
  renderUI();

  if (uiInterval) clearInterval(uiInterval);
  uiInterval = setInterval(renderUI, 1000);
}

export default { initTimekeeper };

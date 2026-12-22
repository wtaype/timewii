// src/feature/general/secciones/timekeeper/timekeeper.js
// 🦭 Controlador UI del Cuadro TimeKeeper (conectado a feature/general/lib/tituloTimekeeper.js)
import { configurar } from '@semillas';
import { resolverTemporada } from '@widev/temporada.js';
import { onVisibleInterval } from '@widev/reloj.js';
import {
  getTkState, setNotifMode, setLunchDurationSec,
  startLunch, triggerAlert, resetToWorking,
  fmtMMSS, fmtHHMMSS, fmtClock
} from '../../lib/tituloTimekeeper.js';
import es from '../../idioma/es.json';
import en from '../../idioma/en.json';

const DICTS = { es, en };
const getLang = () => (document.documentElement.lang === 'en' ? 'en' : 'es');
const setText = (el, val) => { if (el && el.textContent !== val) el.textContent = val; };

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

  let lastVideoFile = '';
  let lastWidth = '';
  let videoBooted = false;
  let idleVideoTimer = null;
  function attachVideo(file, base) {
    if (!video || !video.isConnected) return;
    if (!video.getAttribute('src')?.endsWith(file)) {
      video.poster = `/timewii/${base}-poster.webp`;
      video.src = `/timewii/${file}`;
      video.play().catch(() => {});
    }
  }
  function setVideoFile(file) {
    if (!video || lastVideoFile === file) return;
    lastVideoFile = file;
    const base = file.replace(/\.mp4$/, '');
    video.poster = `/timewii/${base}-poster.webp`;
    if (!videoBooted) {
      videoBooted = true;
      const run = () => attachVideo(lastVideoFile, lastVideoFile.replace(/\.mp4$/, ''));
      if (typeof window.requestIdleCallback === 'function') {
        idleVideoTimer = window.requestIdleCallback(run, { timeout: 900 });
      } else {
        idleVideoTimer = setTimeout(run, 350);
      }
      return;
    }
    attachVideo(file, base);
  }

  const setFill = (w) => { if (fill && lastWidth !== w) { lastWidth = w; fill.style.width = w; } };

  function syncSeasonBadge() {
    if (!seasonTag) return;
    const activa = resolverTemporada(configurar.timeline);
    const l = getLang();
    setText(seasonTag, activa ? (l === 'en' ? activa.tagEn : activa.tagEs) : '');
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
    const t = DICTS[getLang()].timekeeper;
    const now = Date.now();
    const minIdx = new Date(now).getMinutes();

    if (card.getAttribute('data-lunch-state') !== st.state) {
      card.setAttribute('data-lunch-state', st.state);
    }
    btnWork?.classList.toggle('active', st.state === 'working');
    btnLunch?.classList.toggle('active', st.state !== 'working');

    if (st.state === 'working') {
      setVideoFile('work.mp4');
      const elapsed = fmtHHMMSS(now - st.workStartAt);
      setText(headTitle, t.title);
      setText(txtLunch, t.optLunch);
      setText(t1L, t.hudWorkStart);
      setText(t1V, fmtClock(st.workStartAt));
      setText(t2L, t.hudWorkElapsed);
      setText(t2V, elapsed);
      setText(t3L, t.hudWorkNow);
      setText(t3V, fmtClock(now));
      setText(botL, t.hudWorkBotL);
      setText(botR, elapsed);
      setFill('100%');
      setText(posTxt, t.posWork[minIdx % t.posWork.length]);
    } else if (st.state === 'lunch') {
      setVideoFile('lunch.mp4');
      setText(txtLunch, t.optLunchActive);
      const leftMs = st.lunchEndAt - now;
      if (leftMs <= 0) { triggerAlert(); return; }
      const totalMs = Math.max(1000, st.lunchEndAt - st.lunchStartAt);
      const mmss = fmtMMSS(leftMs);
      setText(headTitle, `${mmss} (${Math.ceil(leftMs / 60000)}m)`);
      setText(t1L, t.hudLunchStart);
      setText(t1V, fmtClock(st.lunchStartAt));
      setText(t2L, t.hudLunchElapsed);
      setText(t2V, fmtMMSS(Math.min(totalMs, now - st.lunchStartAt)));
      setText(t3L, t.hudLunchEnd);
      setText(t3V, fmtClock(st.lunchEndAt));
      setText(botL, t.hudLunchBotL);
      setText(botR, mmss);
      setFill(`${Math.max(4, Math.round((leftMs / totalMs) * 100))}%`);
      setText(posTxt, t.posLunch[minIdx % t.posLunch.length]);
    } else {
      setVideoFile('work.mp4');
      setText(headTitle, '00:00 · TimeKeeper!');
      setText(txtLunch, t.optLunchActive);
      setText(t1L, t.hudLunchStart);
      setText(t1V, st.lunchStartAt ? fmtClock(st.lunchStartAt) : '--:--');
      setText(t2L, t.hudLunchElapsed);
      setText(t2V, fmtMMSS(st.lunchEndAt - st.lunchStartAt || 3600000));
      setText(t3L, t.hudLunchEnd);
      setText(t3V, st.lunchEndAt ? fmtClock(st.lunchEndAt) : '--:--');
      setText(botL, t.hudAlertBotL);
      setText(botR, '00:00');
      setFill('100%');
      setText(posTxt, t.posAlert);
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

  if (window.__twTkStateEv) window.removeEventListener('tw-timekeeper-changed', window.__twTkStateEv);
  window.__twTkStateEv = renderUI;
  window.addEventListener('tw-timekeeper-changed', renderUI);
  document.addEventListener('astro:before-swap', () => {
    window.removeEventListener('tw-timekeeper-changed', renderUI);
    if (idleVideoTimer !== null) {
      if (typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(idleVideoTimer);
      else clearTimeout(idleVideoTimer);
      idleVideoTimer = null;
    }
  }, { once: true });

  syncSeasonBadge();
  syncSettingsUI();
  onVisibleInterval(renderUI, 1000);
}

export default { initTimekeeper };

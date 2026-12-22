// src/feature/ajustes/ajustes.js
// ⚙️ Controlador reactivo de /ajustes (100% conectado a prefs.js, voz.js, tema.js y TimeKeeper)
import { obtenerTema, aplicarTema } from '@widev/tema.js';
import { PREF_KEYS, getBool, setBool, getStr, setStr, applyVisualPrefs } from '@widev/prefs.js';
import { vozSoportada, listarVoces, getVoicePrefs, setVoicePrefs, hablar, detenerVoz } from '@widev/voz.js';
import {
  getWakeLockState, activarWakeLock, desactivarWakeLock,
  setWakeLockDuration, fmtWakeRemaining
} from '@widev/wakeLock.js';
import { escHtml } from '@widev/mensajes.js';
import { debounce } from '@widev/reloj.js';
import { syncSidebarCollapseUI, syncTemaUI } from '@layouts/principal.js';
import { getTkState, setNotifMode, setLunchDurationSec, playTkChime } from '@feature/general/lib/tituloTimekeeper.js';
import es from './idioma/es.json';
import en from './idioma/en.json';

const DICTS = { es, en };
const getT = () => DICTS[document.documentElement.lang === 'en' ? 'en' : 'es'];

export function init() {
  const root = document.getElementById('ajustesPage');
  if (!root || root.dataset.bound === 'true') return;
  root.dataset.bound = 'true';

  const $ = (id) => document.getElementById(id);
  const voiceUnsupported = $('ajVoiceUnsupported');
  const voiceControls = $('ajVoiceControls');
  const selEn = $('ajVoiceEn');
  const selEs = $('ajVoiceEs');
  const testEn = $('ajTestEn');
  const testEs = $('ajTestEs');

  const swDark = $('ajSwDark');
  const swParticles = $('ajSwParticles');
  const swMotion = $('ajSwMotion');
  const swSidebar = $('ajSwSidebar');
  const swHaptics = $('ajSwHaptics');
  const swTkSound = $('ajSwTkSound');

  const wakeCard = $('ajWakeCard');
  const swWake = $('ajSwWakeLock');
  const wlStatus = $('ajWlStatus');
  const wlStatusTxt = $('ajWlStatusTxt');

  const spellerWord = $('ajSpellerWord');
  const moneyDef = $('ajMoneyDef');
  const spellerMode = $('ajSpellerMode');

  const canSpeak = vozSoportada();
  if (voiceUnsupported) voiceUnsupported.hidden = canSpeak;
  if (voiceControls) voiceControls.hidden = !canSpeak;

  function fillVoices() {
    if (!canSpeak) return;
    const t = getT().voice;
    const prefs = getVoicePrefs();
    const fill = (sel, target, saved) => {
      if (!sel) return;
      const list = listarVoces(target);
      sel.innerHTML = `<option value="">${escHtml(t.autoOption)}</option>` +
        list.map((v) => `<option value="${escHtml(v.voiceURI)}">${escHtml(v.name)} (${escHtml(v.lang)})</option>`).join('');
      sel.value = saved && list.some((v) => v.voiceURI === saved) ? saved : '';
    };
    fill(selEn, 'en', prefs.voiceEn);
    fill(selEs, 'es', prefs.voiceEs);
  }

  function syncSeg(containerId, attr, activeVal) {
    $(containerId)?.querySelectorAll(`[${attr}]`).forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute(attr) === String(activeVal));
    });
  }

  function syncWakeUI() {
    const wl = getWakeLockState();
    const tw = getT().wakeLock;
    wakeCard?.classList.toggle('is-active', wl.status === 'active');
    if (swWake) {
      swWake.disabled = !wl.supported;
      swWake.checked = wl.enabled && wl.status !== 'blocked' && wl.supported;
    }
    if (wlStatus) wlStatus.dataset.state = wl.status;
    if (wlStatusTxt) {
      if (wl.status === 'active') {
        wlStatusTxt.textContent = wl.until > 0
          ? `${tw.statusActive} · ${fmtWakeRemaining(wl.remainingMs)}`
          : tw.statusActive;
      } else if (wl.status === 'paused') wlStatusTxt.textContent = tw.statusPaused;
      else if (wl.status === 'blocked') wlStatusTxt.textContent = tw.statusBlocked;
      else if (wl.status === 'unsupported') wlStatusTxt.textContent = tw.statusUnsupported;
      else wlStatusTxt.textContent = tw.statusIdle;
    }
    syncSeg('ajWlDur', 'data-wl-dur', wl.durSec);
  }

  function syncAll() {
    const vp = getVoicePrefs();
    const tk = getTkState();
    syncWakeUI();
    fillVoices();
    syncSeg('ajVoiceRates', 'data-rate', vp.rate);
    if (swDark) swDark.checked = (document.documentElement.dataset.theme || obtenerTema()) === 'noche';
    if (swParticles) swParticles.checked = getBool(PREF_KEYS.particles, true);
    if (swMotion) swMotion.checked = getBool(PREF_KEYS.reducedMotion, false);
    if (swSidebar) swSidebar.checked = getBool(PREF_KEYS.sidebar, false);
    if (swHaptics) swHaptics.checked = getBool(PREF_KEYS.haptics, true);
    syncSeg('ajTimeFmt', 'data-fmt', getStr(PREF_KEYS.timeFormat, '12h'));
    if (spellerWord) spellerWord.value = getStr(PREF_KEYS.spellerDefault, 'SMILE');
    if (moneyDef) moneyDef.value = getStr(PREF_KEYS.moneyDefault, '277.78');
    if (spellerMode) spellerMode.value = getStr(PREF_KEYS.spellerMode, 'general1');
    if (swTkSound) swTkSound.checked = tk.notifMode === 'pop_sound';
    syncSeg('ajTkDur', 'data-dur', tk.durSec);
  }

  // ── Screen Wake Lock (W3C oficial) ──
  swWake?.addEventListener('change', async () => {
    if (swWake.checked) {
      const ok = await activarWakeLock();
      if (!ok) swWake.checked = false;
    } else {
      await desactivarWakeLock();
    }
    syncWakeUI();
  });
  $('ajWlDur')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-wl-dur]');
    if (!btn) return;
    setWakeLockDuration(Number(btn.getAttribute('data-wl-dur')));
    syncWakeUI();
  });
  window.addEventListener('tw-wakelock-changed', syncWakeUI);
  document.addEventListener('astro:before-swap', () => {
    window.removeEventListener('tw-wakelock-changed', syncWakeUI);
  }, { once: true });

  // ── Voz Nativa ──
  const bindTest = (btn, lang) => {
    btn?.addEventListener('click', () => {
      if (!canSpeak) return;
      if (btn.classList.contains('is-speaking')) {
        detenerVoz();
        btn.classList.remove('is-speaking');
        return;
      }
      testEn?.classList.remove('is-speaking');
      testEs?.classList.remove('is-speaking');
      btn.classList.add('is-speaking');
      const txt = lang === 'es' ? getT().voice.testSampleEs : getT().voice.testSampleEn;
      hablar(txt, {
        lang,
        onEnd: () => btn.classList.remove('is-speaking'),
        onError: () => btn.classList.remove('is-speaking')
      });
    });
  };
  bindTest(testEn, 'en');
  bindTest(testEs, 'es');

  selEn?.addEventListener('change', () => setVoicePrefs({ voiceEn: selEn.value }));
  selEs?.addEventListener('change', () => setVoicePrefs({ voiceEs: selEs.value }));
  $('ajVoiceRates')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-rate]');
    if (!btn) return;
    const rate = Number(btn.getAttribute('data-rate'));
    setVoicePrefs({ rate });
    syncSeg('ajVoiceRates', 'data-rate', rate);
  });

  if (canSpeak) {
    window.speechSynthesis.addEventListener?.('voiceschanged', fillVoices);
    document.addEventListener('astro:before-swap', () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', fillVoices);
    }, { once: true });
  }

  // ── Apariencia & Movimiento ──
  swDark?.addEventListener('change', () => {
    aplicarTema(swDark.checked ? 'noche' : 'luz', true);
    syncTemaUI();
  });
  const onTemaSync = () => { if (swDark) swDark.checked = document.documentElement.dataset.theme === 'noche'; };
  window.addEventListener('witema-changed', onTemaSync);
  document.addEventListener('astro:before-swap', () => window.removeEventListener('witema-changed', onTemaSync), { once: true });

  swParticles?.addEventListener('change', () => { setBool(PREF_KEYS.particles, swParticles.checked); applyVisualPrefs(); });
  swMotion?.addEventListener('change', () => { setBool(PREF_KEYS.reducedMotion, swMotion.checked); applyVisualPrefs(); });
  swSidebar?.addEventListener('change', () => {
    try { localStorage.setItem(PREF_KEYS.sidebar, swSidebar.checked ? 'true' : 'false'); } catch {}
    syncSidebarCollapseUI();
  });
  swHaptics?.addEventListener('change', () => setBool(PREF_KEYS.haptics, swHaptics.checked));

  // ── Defaults de General & Relojes ──
  $('ajTimeFmt')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-fmt]');
    if (!btn) return;
    const fmt = btn.getAttribute('data-fmt');
    setStr(PREF_KEYS.timeFormat, fmt);
    syncSeg('ajTimeFmt', 'data-fmt', fmt);
  });

  const saveWord = debounce(() => setStr(PREF_KEYS.spellerDefault, (spellerWord?.value || '').trim() || 'SMILE'), 220);
  const saveMoney = debounce(() => setStr(PREF_KEYS.moneyDefault, (moneyDef?.value || '').trim() || '277.78'), 220);
  spellerWord?.addEventListener('input', saveWord);
  moneyDef?.addEventListener('input', saveMoney);
  spellerMode?.addEventListener('change', () => setStr(PREF_KEYS.spellerMode, spellerMode.value));

  // ── TimeKeeper ──
  swTkSound?.addEventListener('change', () => setNotifMode(swTkSound.checked ? 'pop_sound' : 'pop_only'));
  $('ajTkDur')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-dur]');
    if (!btn) return;
    const sec = Number(btn.getAttribute('data-dur'));
    setLunchDurationSec(sec);
    syncSeg('ajTkDur', 'data-dur', sec);
  });
  $('ajTestChime')?.addEventListener('click', () => {
    const prev = getTkState().notifMode;
    if (prev !== 'pop_sound') setNotifMode('pop_sound');
    playTkChime();
    if (prev !== 'pop_sound') setNotifMode(prev);
  });

  syncAll();
}

export default { init };

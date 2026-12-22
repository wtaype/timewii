// src/feature/general/lib/tituloTimekeeper.js
// 🦭 Motor Global TimeKeeper + <title> Dinámico (caché en memoria + 1 AudioContext reutilizable + 0 doble ticker)
import { app } from '@wii';
import { formatearHoraTz } from '@widev/reloj.js';
import { getPref24h } from '@widev/prefs.js';

const KEYS = {
  workStart: 'tw_tk_work_start',
  lunchStart: 'tw_tk_lunch_start',
  lunchEnd: 'tw_tk_lunch_end',
  state: 'tw_tk_state',       // 'working' | 'lunch' | 'alert'
  notif: 'tw_tk_notif',       // 'pop_sound' | 'pop_only'
  dur: 'tw_tk_dur'            // segundos (default 3600)
};
const KEY_SET = new Set(Object.values(KEYS));

let stateCache = null;
let sharedAudioCtx = null;
let lastTitleWritten = '';

export const fmtMMSS = (ms) => {
  const sec = Math.max(0, Math.ceil(ms / 1000));
  return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
};

export const fmtHHMMSS = (ms) => {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

export const fmtClock = (ts) => {
  try { return formatearHoraTz(new Date(ts), undefined, getPref24h()); }
  catch { return '--:--:--'; }
};

function readFromStorage() {
  if (typeof localStorage === 'undefined') {
    return { workStartAt: Date.now(), lunchStartAt: 0, lunchEndAt: 0, state: 'working', notifMode: 'pop_sound', durSec: 3600 };
  }
  let workStartAt = Number(localStorage.getItem(KEYS.workStart) || 0);
  if (!workStartAt) {
    workStartAt = Date.now();
    try { localStorage.setItem(KEYS.workStart, String(workStartAt)); } catch {}
  }
  return {
    workStartAt,
    lunchStartAt: Number(localStorage.getItem(KEYS.lunchStart) || 0),
    lunchEndAt: Number(localStorage.getItem(KEYS.lunchEnd) || 0),
    state: localStorage.getItem(KEYS.state) || 'working',
    notifMode: localStorage.getItem(KEYS.notif) || 'pop_sound',
    durSec: Number(localStorage.getItem(KEYS.dur) || 3600)
  };
}

export function getTkState() {
  if (!stateCache) stateCache = readFromStorage();
  return stateCache;
}

function patchState(patch, removeKeys = []) {
  const next = { ...getTkState(), ...patch };
  stateCache = next;
  try {
    removeKeys.forEach((k) => localStorage.removeItem(k));
    if ('workStartAt' in patch) localStorage.setItem(KEYS.workStart, String(next.workStartAt));
    if ('lunchStartAt' in patch) localStorage.setItem(KEYS.lunchStart, String(next.lunchStartAt));
    if ('lunchEndAt' in patch) localStorage.setItem(KEYS.lunchEnd, String(next.lunchEndAt));
    if ('state' in patch) localStorage.setItem(KEYS.state, next.state);
    if ('notifMode' in patch) localStorage.setItem(KEYS.notif, next.notifMode);
    if ('durSec' in patch) localStorage.setItem(KEYS.dur, String(next.durSec));
  } catch {}
  emitTkChange();
  return next;
}

export function setNotifMode(mode) {
  const m = mode === 'pop_only' ? 'pop_only' : 'pop_sound';
  return patchState({ notifMode: m }).notifMode;
}

export function setLunchDurationSec(sec) {
  const s = Math.max(5, Number(sec) || 3600);
  return patchState({ durSec: s }).durSec;
}

export function playTkChime() {
  if (getTkState().notifMode !== 'pop_sound' || typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
      sharedAudioCtx = new AudioCtx();
    }
    const ctx = sharedAudioCtx;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const t0 = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.08, t0 + i * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + i * 0.14 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0 + i * 0.14);
      osc.stop(t0 + i * 0.14 + 0.36);
    });
  } catch {}
}

export function startLunch(customSeconds = null) {
  const sec = customSeconds || getTkState().durSec || 3600;
  const now = Date.now();
  patchState({ lunchStartAt: now, lunchEndAt: now + sec * 1000, state: 'lunch' });
  syncTitleWithTk();
}

export function triggerAlert() {
  if (getTkState().state === 'alert') return;
  patchState({ state: 'alert' });
  playTkChime();
  syncTitleWithTk();
}

export function resetToWorking() {
  patchState(
    { lunchStartAt: 0, lunchEndAt: 0, state: 'working', workStartAt: Date.now() },
    [KEYS.lunchStart, KEYS.lunchEnd]
  );
  syncTitleWithTk();
}

function emitTkChange() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('tw-timekeeper-changed', { detail: getTkState() }));
  }
}

export function syncTitleWithTk() {
  if (typeof document === 'undefined') return false;
  const { state, lunchEndAt } = getTkState();
  const nombre = app || 'TimeWii';

  if (state === 'lunch') {
    const left = lunchEndAt - Date.now();
    if (left <= 0) {
      triggerAlert();
      return true;
    }
    const nextTitle = `🍽️ ${fmtMMSS(left)} · ${nombre}`;
    if (nextTitle !== lastTitleWritten) {
      document.title = nextTitle;
      lastTitleWritten = nextTitle;
    }
    return true;
  }

  if (state === 'alert') {
    const nextTitle = `⏰ ¡TIMEKEEPER! · ${nombre}`;
    if (nextTitle !== lastTitleWritten) {
      document.title = nextTitle;
      lastTitleWritten = nextTitle;
    }
    return true;
  }

  lastTitleWritten = '';
  return false; // tituloPro se encarga del reloj en modo working
}

// Sincroniza caché entre pestañas y valida alerta pendiente sin crear un 2º setInterval
export function startGlobalTimekeeperTicker() {
  if (typeof window === 'undefined') return;
  if (!window.__twTkStorageBound) {
    window.__twTkStorageBound = true;
    window.addEventListener('storage', (e) => {
      if (e.key && KEY_SET.has(e.key)) {
        stateCache = readFromStorage();
        syncTitleWithTk();
        emitTkChange();
      }
    });
  }
  syncTitleWithTk();
}

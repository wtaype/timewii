// src/core/widev/wakeLock.js
// 🖥️ Screen Wake Lock Oficial (W3C navigator.wakeLock) — 0 hacks, 0 simulación de teclas, SPA-persistente
import { PREF_KEYS, getBool, setBool, getStr, setStr } from './prefs.js';

export const WAKE_DURATIONS = [3600, 7200, 18000, 25200, 32400]; // 1h, 2h, 5h (default), 7h, 9h
const DEFAULT_DUR = 18000;

const state = {
  sentinel: null,
  timer: null,
  visBound: false,
  status: 'idle', // 'idle' | 'active' | 'paused' | 'blocked' | 'unsupported'
  error: ''
};

export const wakeLockSoportado = () =>
  typeof navigator !== 'undefined' && typeof navigator.wakeLock?.request === 'function';

const getDurSec = () => {
  const n = Number(getStr(PREF_KEYS.wlDur, String(DEFAULT_DUR)));
  return WAKE_DURATIONS.includes(n) ? n : DEFAULT_DUR;
};

const getUntil = () => Number(getStr(PREF_KEYS.wlUntil, '0')) || 0;

function emit() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('tw-wakelock-changed', { detail: getWakeLockState() }));
  }
}

function stopTimer() {
  if (state.timer !== null) {
    clearInterval(state.timer);
    state.timer = null;
  }
}

function startTimer() {
  stopTimer();
  const tick = () => {
    const until = getUntil();
    if (until > 0 && Date.now() >= until) {
      desactivarWakeLock();
      return;
    }
    emit();
  };
  if (getUntil() > 0) state.timer = setInterval(tick, 1000);
}

function bindVisibility() {
  if (state.visBound || typeof document === 'undefined') return;
  state.visBound = true;
  document.addEventListener('visibilitychange', () => {
    if (!getBool(PREF_KEYS.wlEnabled, false)) return;
    const until = getUntil();
    if (until > 0 && Date.now() >= until) {
      desactivarWakeLock();
      return;
    }
    if (!document.hidden && !state.sentinel) {
      requestSentinel();
    } else if (document.hidden && state.status === 'active') {
      state.status = 'paused';
      emit();
    }
  });
}

async function requestSentinel() {
  if (!wakeLockSoportado()) {
    state.status = 'unsupported';
    emit();
    return false;
  }
  if (typeof document !== 'undefined' && document.hidden) {
    state.status = 'paused';
    emit();
    return false;
  }
  try {
    const s = await navigator.wakeLock.request('screen');
    state.sentinel = s;
    state.status = 'active';
    state.error = '';
    s.addEventListener('release', () => {
      if (state.sentinel === s) state.sentinel = null;
      if (getBool(PREF_KEYS.wlEnabled, false)) {
        state.status = document.hidden ? 'paused' : 'idle';
      } else {
        state.status = 'idle';
      }
      emit();
    });
    startTimer();
    emit();
    return true;
  } catch (err) {
    state.sentinel = null;
    state.error = err?.name || 'NotAllowedError';
    state.status = document.hidden ? 'paused' : 'blocked';
    emit();
    return false;
  }
}

export function getWakeLockState() {
  const supported = wakeLockSoportado();
  const enabled = getBool(PREF_KEYS.wlEnabled, false);
  const durSec = getDurSec();
  const until = getUntil();
  const remainingMs = until > 0 ? Math.max(0, until - Date.now()) : 0;
  return {
    supported,
    enabled,
    active: state.status === 'active',
    durSec,
    until,
    remainingMs,
    status: supported ? state.status : 'unsupported',
    error: state.error
  };
}

export async function activarWakeLock(durSec = getDurSec()) {
  bindVisibility();
  const sec = WAKE_DURATIONS.includes(Number(durSec)) ? Number(durSec) : DEFAULT_DUR;
  setStr(PREF_KEYS.wlDur, String(sec));
  setStr(PREF_KEYS.wlUntil, String(Date.now() + sec * 1000));
  setBool(PREF_KEYS.wlEnabled, true);
  if (state.sentinel) {
    startTimer();
    emit();
    return true;
  }
  const ok = await requestSentinel();
  if (!ok && state.status === 'blocked') {
    setBool(PREF_KEYS.wlEnabled, false);
    setStr(PREF_KEYS.wlUntil, '0');
    emit();
  }
  return ok;
}

export async function desactivarWakeLock() {
  stopTimer();
  setBool(PREF_KEYS.wlEnabled, false);
  setStr(PREF_KEYS.wlUntil, '0');
  const s = state.sentinel;
  state.sentinel = null;
  state.status = wakeLockSoportado() ? 'idle' : 'unsupported';
  state.error = '';
  if (s) {
    try { await s.release(); } catch {}
  }
  emit();
}

export function setWakeLockDuration(durSec) {
  const sec = WAKE_DURATIONS.includes(Number(durSec)) ? Number(durSec) : DEFAULT_DUR;
  setStr(PREF_KEYS.wlDur, String(sec));
  if (getBool(PREF_KEYS.wlEnabled, false)) {
    setStr(PREF_KEYS.wlUntil, String(Date.now() + sec * 1000));
    startTimer();
  }
  emit();
}

export function rehidratarWakeLock() {
  bindVisibility();
  if (!wakeLockSoportado()) {
    state.status = 'unsupported';
    return;
  }
  if (!getBool(PREF_KEYS.wlEnabled, false)) return;
  const until = getUntil();
  if (until > 0 && Date.now() >= until) {
    desactivarWakeLock();
    return;
  }
  if (!state.sentinel && !document.hidden) requestSentinel();
}

export const fmtWakeRemaining = (ms) => {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return h > 0
    ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
    : `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

export default {
  WAKE_DURATIONS, wakeLockSoportado, getWakeLockState,
  activarWakeLock, desactivarWakeLock, setWakeLockDuration,
  rehidratarWakeLock, fmtWakeRemaining
};

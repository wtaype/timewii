// src/feature/general/lib/tituloTimekeeper.js
// 🦭 Motor Global TimeKeeper + <title> Dinámico (Working | Lunch | Alert)
// Vive en feature/general/lib/ para mantener 100% agnóstico a core/widev/
import { app } from '@wii';

const KEYS = {
  workStart: 'tw_tk_work_start',
  lunchStart: 'tw_tk_lunch_start',
  lunchEnd: 'tw_tk_lunch_end',
  state: 'tw_tk_state',       // 'working' | 'lunch' | 'alert'
  notif: 'tw_tk_notif',       // 'pop_sound' | 'pop_only'
  dur: 'tw_tk_dur'            // segundos (default 3600)
};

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
  try {
    return new Date(ts).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  } catch {
    return '--:--';
  }
};

export function getTkState() {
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

export function setNotifMode(mode) {
  const m = mode === 'pop_only' ? 'pop_only' : 'pop_sound';
  try { localStorage.setItem(KEYS.notif, m); } catch {}
  emitTkChange();
  return m;
}

export function setLunchDurationSec(sec) {
  const s = Math.max(5, Number(sec) || 3600);
  try { localStorage.setItem(KEYS.dur, String(s)); } catch {}
  emitTkChange();
  return s;
}

export function playTkChime() {
  const { notifMode } = getTkState();
  if (notifMode !== 'pop_sound' || typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.08, ctx.currentTime + i * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.14 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.14);
      osc.stop(ctx.currentTime + i * 0.14 + 0.36);
    });
  } catch {}
}

function sendDesktopNotification() {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission === 'granted') {
    const isEn = document.documentElement.lang === 'en';
    new Notification('TimeWii · TimeKeeper', {
      body: isEn ? 'Your lunch break ended. Remember to mark TimeKeeper!' : 'Tu hora de almuerzo terminó. ¡Marca TimeKeeper!',
      icon: '/favicon.ico'
    });
  }
}

export function requestNotifPermissionIfNeeded() {
  if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
    try { Notification.requestPermission().catch(() => {}); } catch {}
  }
}

export function startLunch(customSeconds = null) {
  const current = getTkState();
  const sec = customSeconds || current.durSec || 3600;
  const now = Date.now();
  try {
    localStorage.setItem(KEYS.lunchStart, String(now));
    localStorage.setItem(KEYS.lunchEnd, String(now + sec * 1000));
    localStorage.setItem(KEYS.state, 'lunch');
  } catch {}
  requestNotifPermissionIfNeeded();
  syncTitleWithTk();
  emitTkChange();
}

export function triggerAlert() {
  try { localStorage.setItem(KEYS.state, 'alert'); } catch {}
  playTkChime();
  sendDesktopNotification();
  syncTitleWithTk();
  emitTkChange();
}

export function resetToWorking() {
  const now = Date.now();
  try {
    localStorage.removeItem(KEYS.lunchStart);
    localStorage.removeItem(KEYS.lunchEnd);
    localStorage.setItem(KEYS.state, 'working');
    localStorage.setItem(KEYS.workStart, String(now));
  } catch {}
  syncTitleWithTk();
  emitTkChange();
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
    document.title = `🍽️ ${fmtMMSS(left)} · ${nombre}`;
    return true;
  }

  if (state === 'alert') {
    document.title = `⏰ ¡TIMEKEEPER! · ${nombre}`;
    return true;
  }

  return false; // tituloPro normal se encarga del reloj cuando está en working
}

// Ticker global (corre incluso si el asesor navega a /time, /metrics, /calculator, etc.)
export function startGlobalTimekeeperTicker() {
  if (typeof window === 'undefined') return;
  if (window.__twTkTicker) clearInterval(window.__twTkTicker);

  const tick = () => {
    const st = getTkState();
    if (st.state === 'lunch') {
      if (st.lunchEndAt - Date.now() <= 0) triggerAlert();
      else syncTitleWithTk();
    } else if (st.state === 'alert') {
      syncTitleWithTk();
    }
  };

  tick();
  window.__twTkTicker = setInterval(tick, 1000);
}

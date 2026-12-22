// src/core/widev/voz.js
// 🔊 Motor de Voz 100% Nativo (Web Speech API) — 0 API keys, 0 librerías, Citrix-safe
// Ranking automático de voces naturales en-US y es-MX/es-US + lectura secuencial con callback visual

const KEY_RATE = 'tw_voice_rate';
const KEY_VOICE_EN = 'tw_voice_en';
const KEY_VOICE_ES = 'tw_voice_es';
export const VOICE_RATES = [0.75, 1.0, 1.2];

let voicesCache = [];
let seqToken = 0;

export const vozSoportada = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

function scoreVoice(v, target) {
  const name = (v.name || '').toLowerCase();
  const lang = (v.lang || '').toLowerCase();
  let s = 0;
  if (target === 'es') {
    if (lang === 'es-mx' || lang === 'es-us' || lang === 'es-419') s += 40;
    else if (lang.startsWith('es-')) s += 20;
    else return -1;
    if (/dalia|jorge|paulina|sabina|salom[eé]|alonso/.test(name)) s += 15;
  } else {
    if (lang === 'en-us') s += 40;
    else if (lang.startsWith('en-')) s += 20;
    else return -1;
    if (/aria|jenny|guy|davis|andrew|ava|emma|samantha|allison/.test(name)) s += 15;
  }
  if (/natural|neural|online/.test(name)) s += 30;
  if (/google/.test(name)) s += 18;
  if (/microsoft/.test(name)) s += 10;
  return s;
}

export function listarVoces(target = 'en') {
  if (!vozSoportada()) return [];
  if (!voicesCache.length) {
    voicesCache = window.speechSynthesis.getVoices() || [];
  }
  return voicesCache
    .map((v) => ({ v, score: scoreVoice(v, target) }))
    .filter((x) => x.score >= 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.v);
}

if (vozSoportada() && !window.__twVozInit) {
  window.__twVozInit = true;
  const refresh = () => { voicesCache = window.speechSynthesis.getVoices() || []; };
  refresh();
  window.speechSynthesis.addEventListener?.('voiceschanged', refresh);
  document.addEventListener('astro:before-swap', () => detenerVoz());
}

export function getVoicePrefs() {
  try {
    const r = Number(localStorage.getItem(KEY_RATE) || 1.0);
    return {
      rate: VOICE_RATES.includes(r) ? r : 1.0,
      voiceEn: localStorage.getItem(KEY_VOICE_EN) || '',
      voiceEs: localStorage.getItem(KEY_VOICE_ES) || ''
    };
  } catch {
    return { rate: 1.0, voiceEn: '', voiceEs: '' };
  }
}

export function setVoicePrefs(patch = {}) {
  try {
    if ('rate' in patch) localStorage.setItem(KEY_RATE, String(patch.rate));
    if ('voiceEn' in patch) localStorage.setItem(KEY_VOICE_EN, patch.voiceEn || '');
    if ('voiceEs' in patch) localStorage.setItem(KEY_VOICE_ES, patch.voiceEs || '');
  } catch {}
  return getVoicePrefs();
}

export function pickVoice(target = 'en') {
  const prefs = getVoicePrefs();
  const list = listarVoces(target);
  const desired = target === 'es' ? prefs.voiceEs : prefs.voiceEn;
  return (desired && list.find((v) => v.voiceURI === desired)) || list[0] || null;
}

export function detenerVoz() {
  seqToken++;
  if (!vozSoportada()) return;
  try { window.speechSynthesis.cancel(); } catch {}
}

export function hablar(texto, { lang = 'en', rate, onEnd, onError } = {}) {
  if (!vozSoportada() || !texto) return false;
  detenerVoz();
  const token = seqToken;
  try {
    const u = new SpeechSynthesisUtterance(String(texto));
    const voice = pickVoice(lang);
    u.lang = voice?.lang || (lang === 'es' ? 'es-MX' : 'en-US');
    if (voice) u.voice = voice;
    u.rate = Number(rate ?? getVoicePrefs().rate) || 1.0;
    u.pitch = 1.0;
    u.onend = () => { if (token === seqToken) onEnd?.(); };
    u.onerror = () => { if (token === seqToken) onError?.(); };
    window.speechSynthesis.speak(u);
    return true;
  } catch {
    onError?.();
    return false;
  }
}

// Lee elementos en secuencia con pausa natural y callback de resaltado visual
export function hablarSecuencia(items = [], { pauseMs = 240, rate, onStep, onDone } = {}) {
  if (!vozSoportada() || !items.length) { onDone?.(); return false; }
  detenerVoz();
  const token = seqToken;
  let idx = 0;

  const next = () => {
    if (token !== seqToken) return;
    if (idx >= items.length) { onDone?.(); return; }
    const item = items[idx++];
    onStep?.(item.el || null, idx - 1);
    try {
      const u = new SpeechSynthesisUtterance(String(item.text));
      const voice = pickVoice(item.lang || 'en');
      u.lang = voice?.lang || (item.lang === 'es' ? 'es-MX' : 'en-US');
      if (voice) u.voice = voice;
      u.rate = Number(rate ?? getVoicePrefs().rate) || 1.0;
      u.onend = () => { if (token === seqToken) setTimeout(next, pauseMs); };
      u.onerror = () => { if (token === seqToken) setTimeout(next, pauseMs); };
      window.speechSynthesis.speak(u);
    } catch {
      onDone?.();
    }
  };

  next();
  return true;
}

export default { vozSoportada, listarVoces, getVoicePrefs, setVoicePrefs, pickVoice, hablar, hablarSecuencia, detenerVoz };

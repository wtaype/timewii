// src/core/widev/prefs.js
// ⚙️ Preferencias unificadas TimeWii (100% localStorage, 0 dependencias)
export const PREF_KEYS = {
  tema: 'wiTema',
  sidebar: 'timewii_sidebar_collapsed',
  lang: 'timewii_lang_pref',
  particles: 'tw_particles',
  reducedMotion: 'tw_reduced_motion',
  haptics: 'tw_haptics',
  spellerDefault: 'tw_speller_default',
  spellerMode: 'timewii_speller_mode',
  moneyDefault: 'tw_money_default',
  timeFormat: 'timewii_geo_format',
  voiceRate: 'tw_voice_rate',
  voiceEn: 'tw_voice_en',
  voiceEs: 'tw_voice_es',
  tkNotif: 'tw_tk_notif',
  tkDur: 'tw_tk_dur',
  wlEnabled: 'tw_wl_enabled',
  wlDur: 'tw_wl_dur',
  wlUntil: 'tw_wl_until'
};

export const getBool = (key, def = true) => {
  try {
    const v = localStorage.getItem(key);
    return v === null ? def : v === '1' || v === 'true';
  } catch { return def; }
};

export const setBool = (key, val) => {
  try { localStorage.setItem(key, val ? '1' : '0'); } catch {}
};

export const getStr = (key, def = '') => {
  try {
    const v = localStorage.getItem(key);
    return v !== null && v !== '' ? v : def;
  } catch { return def; }
};

export const setStr = (key, val) => {
  try {
    const s = String(val ?? '').trim();
    if (s) localStorage.setItem(key, s);
    else localStorage.removeItem(key);
  } catch {}
};

export const getPref24h = () => getStr(PREF_KEYS.timeFormat, '12h') === '24h';

export function applyVisualPrefs() {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.classList.toggle('tw-no-particles', !getBool(PREF_KEYS.particles, true));
  root.classList.toggle('tw-reduced-motion', getBool(PREF_KEYS.reducedMotion, false));
}

export default { PREF_KEYS, getBool, setBool, getStr, setStr, getPref24h, applyVisualPrefs };

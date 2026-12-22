// src/core/widev/reloj.js
// ⏱️ Caché compartida de Intl.DateTimeFormat + intervalos conscientes de visibilidad y ClientRouter
const fmtCache = new Map();

export function formatearHoraTz(date, timeZone, is24h = false, short = false) {
  const key = `${timeZone || 'local'}|${is24h ? 24 : 12}|${short ? 's' : 'f'}`;
  let fmt = fmtCache.get(key);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      ...(short ? {} : { second: '2-digit' }),
      hour12: !is24h,
      ...(timeZone ? { timeZone } : {})
    });
    fmtCache.set(key, fmt);
  }
  return fmt.format(date);
}

const dateCache = new Map();
export function formatearFecha(date, lang = 'es') {
  const key = lang === 'en' ? 'en-US' : 'es-ES';
  let fmt = dateCache.get(key);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat(key, { day: '2-digit', month: '2-digit', year: 'numeric' });
    dateCache.set(key, fmt);
  }
  return fmt.format(date);
}

let localTzCached = '';
export function zonaLocal() {
  if (!localTzCached) {
    try { localTzCached = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local'; }
    catch { localTzCached = 'Local'; }
  }
  return localTzCached;
}

// Ejecuta fn cada ms SOLO cuando la pestaña está visible y limpia en astro:before-swap
export function onVisibleInterval(fn, ms = 1000) {
  let id = null;
  const stop = () => { if (id !== null) { clearInterval(id); id = null; } };
  const start = () => { if (id === null && !document.hidden) id = setInterval(fn, ms); };
  const onVis = () => { if (document.hidden) stop(); else { fn(); start(); } };
  const cleanup = () => { stop(); document.removeEventListener('visibilitychange', onVis); };

  fn();
  start();
  document.addEventListener('visibilitychange', onVis);
  document.addEventListener('astro:before-swap', cleanup, { once: true });
  return cleanup;
}

export function debounce(fn, ms = 120) {
  let t = null;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
}

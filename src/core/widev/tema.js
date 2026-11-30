// src/core/widev/tema.js
// 🎨 Gestor Universal de Tema (Luz / Noche) — Agnóstico y Reactivo
const CLAVE = 'wiTema';

export const temaSistema = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches
    ? 'noche'
    : 'luz';

export function obtenerTema(defecto = 'noche') {
  if (typeof localStorage === 'undefined') return defecto;
  return localStorage.getItem(CLAVE) || temaSistema() || defecto;
}

export function aplicarTema(tema, guardar = true) {
  const t = tema === 'luz' ? 'luz' : 'noche';
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = t;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = t === 'noche' ? '#080e1a' : '#f0f2f5';
  }
  if (guardar) {
    try { localStorage.setItem(CLAVE, t); } catch {}
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('witema-changed', { detail: t }));
  }
  return t;
}

export function alternarTema() {
  return aplicarTema(obtenerTema() === 'noche' ? 'luz' : 'noche', true);
}

export function escucharTemaSistema(cb) {
  if (typeof window === 'undefined' || !window.matchMedia) return;
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  mq.addEventListener('change', () => {
    if (!localStorage.getItem(CLAVE)) {
      const t = aplicarTema(temaSistema(), false);
      cb?.(t);
    }
  });
}

export const setTema = aplicarTema;
export const wiTema = { get: obtenerTema, set: aplicarTema, toggle: alternarTema };
export const witema = wiTema;
export default wiTema;

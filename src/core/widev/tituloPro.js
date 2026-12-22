// src/core/widev/tituloPro.js
// ⏰ Único ticker del <title> del navegador (usa Intl cacheado y cede prioridad a overrideTitleFn)
import { app } from '@wii';
import { formatearHoraTz } from './reloj.js';
import { getPref24h } from './prefs.js';

let appNombreActual = app || 'App';
let activeOverrideFn = null;

function actualizarTitulo() {
  try {
    if (typeof activeOverrideFn === 'function' && activeOverrideFn()) return;
    document.title = `${formatearHoraTz(new Date(), undefined, getPref24h())} · ${appNombreActual}`;
  } catch {}
}

export function tituloPro(nombreApp = app, overrideTitleFn = activeOverrideFn) {
  if (typeof window === 'undefined') return;
  if (nombreApp) appNombreActual = nombreApp;
  if (typeof overrideTitleFn === 'function') activeOverrideFn = overrideTitleFn;

  actualizarTitulo();
  if (window.__wiTituloProTimer) return;
  window.__wiTituloProTimer = setInterval(actualizarTitulo, 1000);
}

export const iniciarRelojTitulo = tituloPro;
export const iniciarTituloPro = tituloPro;
export default tituloPro;

if (typeof document !== 'undefined' && !window.__wiTituloVisBound) {
  window.__wiTituloVisBound = true;
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && window.__wiTituloProTimer) actualizarTitulo();
  });
}

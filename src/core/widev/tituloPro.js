// src/core/widev/tituloPro.js
// ⏰ Ticker del Reloj Dinámico en el <title> del Navegador (ej: "11:16:28 PM · TimeWii")
// 100% Agnóstico: acepta callback opcional `overrideTitleFn` para ceder el título cuando hay un cronómetro externo activo
import { app } from '@wii';

let appNombreActual = app || 'App';
let activeOverrideFn = null;

export function tituloPro(nombreApp = app, overrideTitleFn = activeOverrideFn) {
  if (typeof window === 'undefined') return;
  if (nombreApp) appNombreActual = nombreApp;
  if (typeof overrideTitleFn === 'function') activeOverrideFn = overrideTitleFn;

  function actualizarTitulo() {
    try {
      if (typeof activeOverrideFn === 'function' && activeOverrideFn()) return;
      const ahora = new Date();
      const horaStr = ahora.toLocaleTimeString('en-US', {
        hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true
      });
      document.title = `${horaStr} · ${appNombreActual}`;
    } catch {}
  }

  if (window.__wiTituloProTimer || window.__wiTitleClockTimer) {
    clearInterval(window.__wiTituloProTimer || window.__wiTitleClockTimer);
    window.__wiTituloProTimer = null;
    window.__wiTitleClockTimer = null;
  }

  actualizarTitulo();
  window.__wiTituloProTimer = setInterval(actualizarTitulo, 1000);
}

export const iniciarRelojTitulo = tituloPro;
export const iniciarTituloPro = tituloPro;
export default tituloPro;

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && window.__wiTituloProTimer) {
      try {
        if (typeof activeOverrideFn === 'function' && activeOverrideFn()) return;
        const horaStr = new Date().toLocaleTimeString('en-US', {
          hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true
        });
        document.title = `${horaStr} · ${appNombreActual}`;
      } catch {}
    }
  });
}

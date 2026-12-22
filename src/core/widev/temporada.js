// src/core/widev/temporada.js
// 📅 Motor Estacional 100% Agnóstico — Recibe un timeline [{ id, desde, hasta, activo }]
// Activa data-season en <html> y renderiza partículas GPU ligeras opcionales en #wiParticles

export function resolverTemporada(timeline = [], fecha = new Date()) {
  if (!Array.isArray(timeline) || !timeline.length) return null;
  const mmdd = `${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`;

  for (const item of timeline) {
    if (!item || item.activo === false || !item.desde || !item.hasta) continue;
    const cruzaAnio = item.desde > item.hasta;
    const dentro = cruzaAnio
      ? mmdd >= item.desde || mmdd <= item.hasta
      : mmdd >= item.desde && mmdd <= item.hasta;
    if (dentro) return item;
  }
  return null;
}

export function aplicarTemporada(timeline = [], containerId = 'wiParticles', fecha = new Date()) {
  if (typeof document === 'undefined') return null;
  const activa = resolverTemporada(timeline, fecha);
  const id = activa?.id || 'normal';
  document.documentElement.dataset.season = id;

  const box = document.getElementById(containerId);
  if (box && box.dataset.season !== id) {
    box.dataset.season = id;
    box.innerHTML = '';
    if (id !== 'normal') {
      const colors = id === 'navidad'
        ? ['#ffffff', '#fca5a5', '#86efac', '#fde047']
        : ['#fde047', '#f59e0b', '#93c5fd'];
      const frag = document.createDocumentFragment();
      for (let i = 0; i < 18; i++) {
        const p = document.createElement('span');
        p.className = 'wi-flake';
        const sz = 4 + (i % 4) * 2;
        p.style.cssText = `width:${sz}px;height:${sz}px;left:${(i * 5.6 + 2) % 98}%;background:${colors[i % colors.length]};animation-duration:${6 + (i % 5) * 2}s;animation-delay:${-(i * 0.6)}s`;
        frag.appendChild(p);
      }
      box.appendChild(frag);
    }
  }

  return activa;
}

export default { resolverTemporada, aplicarTemporada };

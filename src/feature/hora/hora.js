// src/feature/hora/hora.js
// 🌐 Motor de Tiempo, Interactividad SVG y Filtros para /hora (Intl cacheado + 0 fugas SPA + 0 reflows en mousemove)
import { STATES_DATA, ZONAS_HORARIAS } from '@semillas/statesData.js';
import { formatearHoraTz, formatearFecha, zonaLocal, onVisibleInterval } from '@widev/reloj.js';
import esLocale from './idioma/es.json';
import enLocale from './idioma/en.json';

const isEnLang = () => document.documentElement.lang === 'en';
const getT = () => (isEnLang() ? enLocale : esLocale);

let use24Hours = false;
let lastDateStr = '';

// Índices O(1) en memoria (evita duplicar texto en atributos data-* del HTML)
const stateLookup = new Map();
const searchIndex = new Map();
STATES_DATA.forEach((st) => {
  const abbr = st.abbr.toUpperCase();
  stateLookup.set(abbr, st);
  searchIndex.set(abbr, `${st.abbr} ${st.name} ${st.cap} ${st.cities} ${st.zip} ${st.codes} ${st.weather} ${st.weatherEn || ''} ${st.pop} ${st.curio} ${st.curioEn || ''}`.toLowerCase());
});

const getIana = (abbr) => {
  if (abbr === 'AZ') return 'America/Phoenix';
  const st = stateLookup.get(abbr.toUpperCase());
  return (st && ZONAS_HORARIAS[st.zone]) || 'America/New_York';
};

const fmtHora = (date, tz, is24h, short = false) => {
  try { return formatearHoraTz(date, tz, is24h, short); }
  catch { return '--:--:--'; }
};

export function inicializarGeography() {
  const root = document.getElementById('clockDevice') || document.getElementById('geoRapportSection');
  if (!root) return;

  try {
    use24Hours = localStorage.getItem('timewii_geo_format') === '24h';
  } catch {}

  const elDevice = document.getElementById('clockDevice');
  const elDate = document.getElementById('geoDeviceDate');
  const elZone = document.getElementById('geoDeviceZone');
  const elLbl = document.getElementById('txtFormatLabel');
  const btn24h = document.getElementById('btnToggle24h');
  const fixedClocks = [
    ['clockPST', 'America/Los_Angeles', false],
    ['clockMST', 'America/Denver', false],
    ['clockCST', 'America/Chicago', false],
    ['clockEST', 'America/New_York', false],
    ['clockAKST', 'America/Anchorage', true],
    ['clockHST', 'Pacific/Honolulu', true],
    ['clockAST', 'America/Puerto_Rico', true],
    ['insetClockAK', 'America/Anchorage', true],
    ['insetClockHI', 'Pacific/Honolulu', true]
  ].map(([id, tz, short]) => ({ el: document.getElementById(id), tz, short })).filter((c) => c.el);

  const rowClocks = Array.from(document.querySelectorAll('.wii-row-clock[data-tz]'))
    .map((el) => ({ el, tz: el.getAttribute('data-tz') }));

  if (elZone) elZone.textContent = zonaLocal();
  const syncFmtBtn = () => { if (elLbl) elLbl.textContent = use24Hours ? '24H' : '12H'; };
  syncFmtBtn();

  function actualizarRelojes() {
    const now = new Date();
    if (elDevice) elDevice.textContent = fmtHora(now, undefined, use24Hours);
    if (elDate) {
      const dStr = formatearFecha(now, isEnLang() ? 'en' : 'es');
      if (dStr !== lastDateStr) {
        lastDateStr = dStr;
        elDate.textContent = `${getT().today}: ${dStr}`;
      }
    }
    for (let i = 0; i < fixedClocks.length; i++) {
      const c = fixedClocks[i];
      c.el.textContent = fmtHora(now, c.tz, use24Hours, c.short);
    }
    for (let i = 0; i < rowClocks.length; i++) {
      const r = rowClocks[i];
      r.el.textContent = fmtHora(now, r.tz, use24Hours);
    }
  }

  lastDateStr = '';
  onVisibleInterval(actualizarRelojes, 1000);

  if (root.dataset.bound === 'true') return;
  root.dataset.bound = 'true';

  btn24h?.addEventListener('click', () => {
    use24Hours = !use24Hours;
    try { localStorage.setItem('timewii_geo_format', use24Hours ? '24h' : '12h'); } catch {}
    syncFmtBtn();
    actualizarRelojes();
  });

  configurarBuscadorYFiltros();
  configurarEventosMapa();
}

function configurarBuscadorYFiltros() {
  const searchInput = document.getElementById('geoSearchInput');
  const clearBtn = document.getElementById('btnClearGeoSearch');
  const filterTabs = document.querySelectorAll('#geoFilterTabs .wii-filter-tab');
  const legendPills = document.querySelectorAll('.wii-leg-btn[data-zone-filter]');
  const tzCards = document.querySelectorAll('.wii-tz-card[data-zone-filter], .wii-special-chip[data-zone-filter]');
  const counter = document.getElementById('geoStateCounter');
  const emptyState = document.getElementById('geoEmptyState');
  const rows = Array.from(document.querySelectorAll('.wii-geo-row')).map((el) => ({
    el,
    zone: (el.getAttribute('data-zone') || '').toLowerCase(),
    search: searchIndex.get((el.getAttribute('data-abbr') || '').toUpperCase()) || ''
  }));

  let activeFilter = 'todos';

  function filtrarTabla() {
    const q = (searchInput?.value || '').trim().toLowerCase();
    let visibles = 0;
    if (clearBtn) clearBtn.style.display = q ? 'inline-block' : 'none';

    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      const show = (activeFilter === 'todos' || r.zone === activeFilter) && (!q || r.search.includes(q));
      r.el.style.display = show ? '' : 'none';
      if (show) visibles++;
    }

    if (counter) {
      const t = getT();
      counter.textContent = `${visibles} ${visibles === 1 ? t.stateSingular : t.statePlural}`;
    }
    if (emptyState) emptyState.style.display = visibles === 0 ? 'block' : 'none';
  }

  function activarFiltroZona(zona) {
    activeFilter = (zona || 'Todos').toLowerCase();
    filterTabs.forEach((t) => t.classList.toggle('active', (t.getAttribute('data-filter') || '').toLowerCase() === activeFilter));
    legendPills.forEach((p) => p.classList.toggle('active', (p.getAttribute('data-zone-filter') || '').toLowerCase() === activeFilter));
    tzCards.forEach((c) => c.classList.toggle('active', (c.getAttribute('data-zone-filter') || '').toLowerCase() === activeFilter));
    filtrarTabla();
  }

  searchInput?.addEventListener('input', filtrarTabla);
  clearBtn?.addEventListener('click', () => {
    if (searchInput) { searchInput.value = ''; searchInput.focus(); }
    filtrarTabla();
  });

  filterTabs.forEach((tab) => tab.addEventListener('click', () => activarFiltroZona(tab.getAttribute('data-filter'))));
  legendPills.forEach((pill) => pill.addEventListener('click', () => activarFiltroZona(pill.getAttribute('data-zone-filter'))));
  tzCards.forEach((card) => card.addEventListener('click', () => {
    activarFiltroZona(card.getAttribute('data-zone-filter'));
    document.getElementById('geoRapportSection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));

  document.getElementById('btnResetGeoFilter')?.addEventListener('click', () => {
    if (searchInput) searchInput.value = '';
    activarFiltroZona('Todos');
  });
}

function configurarEventosMapa() {
  const stage = document.getElementById('usaMapStage');
  const svg = document.getElementById('usaSvgCanvas');
  const tooltip = document.getElementById('geoTooltip');
  if (!stage || !svg || !tooltip) return;

  const tt = {
    abbr: document.getElementById('ttAbbr'),
    name: document.getElementById('ttName'),
    time: document.getElementById('ttTime'),
    cap: document.getElementById('ttCap'),
    cities: document.getElementById('ttCities'),
    pop: document.getElementById('ttPop'),
    zip: document.getElementById('ttZip'),
    curio: document.getElementById('ttCurio')
  };

  let lastAbbr = '';
  let stageRect = null;
  const refreshRect = () => { stageRect = stage.getBoundingClientRect(); };
  const resolveAbbr = (target) => {
    const p = target.closest?.('.wii-geo-state-path');
    if (p) return p.getAttribute('data-abbr') || '';
    return target.classList?.contains('wii-geo-state-label') ? (target.getAttribute('data-abbr') || '') : '';
  };

  const onResize = () => { stageRect = null; };
  window.addEventListener('resize', onResize, { passive: true });
  document.addEventListener('astro:before-swap', () => window.removeEventListener('resize', onResize), { once: true });

  svg.addEventListener('mouseenter', refreshRect);
  svg.addEventListener('mouseleave', () => { lastAbbr = ''; tooltip.style.display = 'none'; });

  svg.addEventListener('mousemove', (e) => {
    const abbr = resolveAbbr(e.target);
    const st = abbr ? stateLookup.get(abbr.toUpperCase()) : null;
    if (!st) {
      lastAbbr = '';
      tooltip.style.display = 'none';
      return;
    }
    if (!stageRect) refreshRect();

    const x = e.clientX - stageRect.left + 16;
    const y = e.clientY - stageRect.top + 16;
    tooltip.style.left = `${Math.min(x, stageRect.width - 250)}px`;
    tooltip.style.top = `${Math.max(10, Math.min(y, stageRect.height - 220))}px`;

    if (lastAbbr !== st.abbr) {
      lastAbbr = st.abbr;
      if (tt.abbr) tt.abbr.textContent = st.abbr;
      if (tt.name) tt.name.textContent = st.name;
      if (tt.cap) tt.cap.textContent = st.cap;
      if (tt.cities) tt.cities.textContent = st.cities;
      if (tt.pop) tt.pop.textContent = st.pop;
      if (tt.zip) tt.zip.textContent = st.zip;
      if (tt.curio) tt.curio.textContent = isEnLang() ? (st.curioEn || st.curio) : st.curio;
      tooltip.style.display = 'block';
    }
    if (tt.time) tt.time.textContent = `${fmtHora(new Date(), getIana(st.abbr), use24Hours)} (${st.zone})`;
  });

  svg.addEventListener('click', (e) => {
    const abbr = resolveAbbr(e.target);
    const searchInput = document.getElementById('geoSearchInput');
    if (abbr && searchInput) {
      searchInput.value = abbr;
      searchInput.dispatchEvent(new Event('input'));
      document.getElementById('geoRapportSection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
}

export const init = inicializarGeography;
export default { init, inicializarGeography };

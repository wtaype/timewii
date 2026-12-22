// src/feature/general/secciones/directorio/directorio.js
// 🗺️ Directorio de Estados USA: Búsqueda Prioritaria por SIGLA + Tickers Cacheados
import { STATES_DATA, ZONAS_HORARIAS } from '@semillas/statesData.js';
import { formatearHoraTz, onVisibleInterval, debounce } from '@widev/reloj.js';
import { getPref24h } from '@widev/prefs.js';
import { escHtml } from '@widev/mensajes.js';
import es from '../../idioma/es.json';
import en from '../../idioma/en.json';

const DICTS = { es, en };
const getLang = () => (document.documentElement.lang === 'en' ? 'en' : 'es');
const getIana = (tzName, abbr) => (abbr === 'AZ' ? 'America/Phoenix' : ZONAS_HORARIAS[tzName]);

function getLocalTime(tzName, abbr, now = new Date()) {
  const iana = getIana(tzName, abbr);
  if (!iana) return '--:--:--';
  try { return formatearHoraTz(now, iana, getPref24h()); }
  catch { return '--:--:--'; }
}

// Índice precalculado (0 toLowerCase() repetidos por cada tecla)
const INDEX = STATES_DATA.map((st) => ({
  st,
  abbr: st.abbr.toLowerCase(),
  name: st.name.toLowerCase(),
  rest: `${st.cities} ${st.cap} ${st.codes} ${st.zip} ${st.zone}`.toLowerCase()
}));

// Prioridad: 1° Sigla exacta -> 2° Sigla prefijo -> 3° Estado prefijo -> 4° Estado contiene -> 5° Resto
function rankStateMatch(item, q) {
  if (!q) return 1;
  if (item.abbr === q) return 1;
  if (item.abbr.startsWith(q)) return 2;
  if (item.name.startsWith(q)) return 3;
  if (item.name.includes(q)) return 4;
  return item.rest.includes(q) ? 5 : 0;
}

export function initDirectorio() {
  const input = document.getElementById('genStateSearchInput');
  const clearBtn = document.getElementById('genStateClearBtn');
  const tbody = document.getElementById('genStatesTableBody');
  const counter = document.getElementById('genStateCounter');
  if (!tbody) return;

  let clockNodes = [];

  function renderTable(filterQuery = '') {
    const q = filterQuery.toLowerCase().trim();
    const t = DICTS[getLang()].directorio;
    const now = new Date();

    const ranked = INDEX
      .map((item) => ({ st: item.st, rank: rankStateMatch(item, q) }))
      .filter((item) => item.rank > 0)
      .sort((a, b) => a.rank - b.rank)
      .map((item) => item.st);

    if (counter) counter.textContent = `${ranked.length} ${t.statesUnit}`;

    tbody.textContent = '';
    if (ranked.length === 0) {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td colspan="9" style="text-align:center;padding:2vh;color:var(--tx3);font-style:italic;">${escHtml(t.empty)} "${escHtml(filterQuery)}"</td>`;
      tbody.appendChild(tr);
      clockNodes = [];
      return;
    }

    const frag = document.createDocumentFragment();
    ranked.forEach((st) => {
      const tr = document.createElement('tr');
      tr.className = 'gen-state-row';
      tr.innerHTML = `
        <td><span class="gen-state-abbr">${st.abbr}</span></td>
        <td><strong class="gen-state-name">${st.name}</strong></td>
        <td><span class="gen-state-zip">${st.zip}</span></td>
        <td>${st.cities}</td>
        <td>${st.codes}</td>
        <td><span class="gen-time-ticker" data-zone="${st.zone}" data-abbr="${st.abbr}">${getLocalTime(st.zone, st.abbr, now)}</span></td>
        <td><span class="gen-badge-zone">${st.zone}</span></td>
        <td>${st.weather}</td>
        <td>${st.cap}</td>
      `;
      frag.appendChild(tr);
    });
    tbody.appendChild(frag);
    clockNodes = Array.from(tbody.querySelectorAll('.gen-time-ticker')).map((el) => ({
      el,
      zone: el.getAttribute('data-zone'),
      abbr: el.getAttribute('data-abbr')
    }));
  }

  function updateClocks() {
    if (!clockNodes.length) return;
    const now = new Date();
    for (let i = 0; i < clockNodes.length; i++) {
      const n = clockNodes[i];
      if (n.zone) n.el.textContent = getLocalTime(n.zone, n.abbr, now);
    }
  }

  if (tbody.dataset.bound !== 'true') {
    tbody.dataset.bound = 'true';
    const onInput = debounce((val) => renderTable(val), 80);
    input?.addEventListener('input', (e) => onInput(e.target.value));
    clearBtn?.addEventListener('click', () => {
      if (input) {
        input.value = '';
        renderTable('');
        input.focus();
      }
    });
  }

  renderTable(input?.value || '');
  onVisibleInterval(updateClocks, 1000);
}

export default { initDirectorio };

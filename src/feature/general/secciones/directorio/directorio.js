// src/feature/general/secciones/directorio/directorio.js
// 🗺️ Directorio de Estados USA: Búsqueda Prioritaria por SIGLA + Tickers en Vivo
import { STATES_DATA, ZONAS_HORARIAS } from '@semillas/statesData.js';
import es from '../../idioma/es.json';
import en from '../../idioma/en.json';

const DICTS = { es, en };
let clockInterval = null;

function getLang() {
  return document.documentElement.lang === 'en' ? 'en' : 'es';
}

function getLocalTime(tzName, abbr) {
  const iana = abbr === 'AZ' ? 'America/Phoenix' : ZONAS_HORARIAS[tzName];
  if (!iana) return '--:--:--';
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: iana, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true
    }).format(new Date());
  } catch {
    return '--:--:--';
  }
}

// Prioridad estricta: 1° Sigla exacta -> 2° Sigla prefijo -> 3° Estado prefijo -> 4° Estado contiene -> 5° Resto
function rankStateMatch(st, q) {
  if (!q) return 1;
  const abbr = st.abbr.toLowerCase();
  const name = st.name.toLowerCase();
  if (abbr === q) return 1;
  if (abbr.startsWith(q)) return 2;
  if (name.startsWith(q)) return 3;
  if (name.includes(q)) return 4;
  const rest = `${st.cities} ${st.cap} ${st.codes} ${st.zip} ${st.zone}`.toLowerCase();
  return rest.includes(q) ? 5 : 0;
}

export function initDirectorio() {
  const input = document.getElementById('genStateSearchInput');
  const clearBtn = document.getElementById('genStateClearBtn');
  const tbody = document.getElementById('genStatesTableBody');
  const counter = document.getElementById('genStateCounter');

  if (!tbody) return;

  function renderTable(filterQuery = '') {
    const q = filterQuery.toLowerCase().trim();
    const t = DICTS[getLang()].directorio;
    tbody.innerHTML = '';

    const ranked = STATES_DATA
      .map((st) => ({ st, rank: rankStateMatch(st, q) }))
      .filter((item) => item.rank > 0)
      .sort((a, b) => a.rank - b.rank)
      .map((item) => item.st);

    if (counter) {
      counter.textContent = `${ranked.length} ${t.statesUnit}`;
    }

    if (ranked.length === 0) {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td colspan="9" style="text-align:center;padding:2vh;color:var(--tx3);font-style:italic;">${t.empty} "${filterQuery}"</td>`;
      tbody.appendChild(tr);
      return;
    }

    ranked.forEach((st) => {
      const tr = document.createElement('tr');
      tr.className = 'gen-state-row';
      tr.innerHTML = `
        <td><span class="gen-state-abbr">${st.abbr}</span></td>
        <td><strong class="gen-state-name">${st.name}</strong></td>
        <td><span class="gen-state-zip">${st.zip}</span></td>
        <td>${st.cities}</td>
        <td>${st.codes}</td>
        <td><span class="gen-time-ticker" data-zone="${st.zone}" data-abbr="${st.abbr}">${getLocalTime(st.zone, st.abbr)}</span></td>
        <td><span class="gen-badge-zone">${st.zone}</span></td>
        <td>${st.weather}</td>
        <td>${st.cap}</td>
      `;
      tbody.appendChild(tr);
    });
  }

  function updateClocks() {
    tbody.querySelectorAll('.gen-time-ticker').forEach((node) => {
      const zone = node.getAttribute('data-zone');
      const abbr = node.getAttribute('data-abbr');
      if (zone) node.textContent = getLocalTime(zone, abbr);
    });
  }

  input?.addEventListener('input', (e) => renderTable(e.target.value));
  clearBtn?.addEventListener('click', () => {
    if (input) {
      input.value = '';
      renderTable('');
      input.focus();
    }
  });

  const handleLang = () => renderTable(input?.value || '');
  if (window.__twDirLang) window.removeEventListener('wi-lang-changed', window.__twDirLang);
  window.__twDirLang = handleLang;
  window.addEventListener('wi-lang-changed', handleLang);

  renderTable(input?.value || '');
  if (clockInterval) clearInterval(clockInterval);
  clockInterval = setInterval(updateClocks, 1000);
}

export default { initDirectorio };

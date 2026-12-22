// src/feature/calculadora/calculadora.js
// 🧮 Motor Unificado de 3 Estaciones (Pro / VIP / Ultra) — Factory DRY, 0 fugas SPA, estado persistente y XSS-safe
import { Mensaje, escHtml } from '@widev/mensajes.js';
import { wiConfirmar } from '@widev/confirmar.js';
import { formatearHoraTz } from '@widev/reloj.js';
import { numeroAIngles } from '@semillas/numbersMoneyData.js';
import esLocale from './idioma/es.json';
import enLocale from './idioma/en.json';

const getT = () => (document.documentElement.lang === 'en' ? enLocale : esLocale);

const STORAGE_KEY_HISTORY = 'timewii_calc_history_v4';
const STORAGE_KEY_TC = 'timewii_calc_tc';
const MAX_HISTORY_ITEMS = 30;
const OP_SIGN = { '*': '×', '/': '÷' };

// Estado persistente en memoria entre navegaciones SPA
const STATIONS = {
  pro: { input: '0', prev: null, op: null, waiting: false, lastExpr: '' },
  vip: { input: '0', prev: null, op: null, waiting: false, lastExpr: '' },
  ultra: { input: '0', prev: null, op: null, waiting: false, lastExpr: '' }
};
let ultimaEstacionActiva = 'pro';
let historyCache = null;

function montoHablado(num, unitSingular = 'dollar', unitPlural = 'dollars') {
  const n = Number(num);
  if (!Number.isFinite(n)) return 'Zero ' + unitPlural;
  if (n === 0) return 'Zero ' + unitPlural;
  const neg = n < 0 ? 'Minus ' : '';
  const abs = Math.abs(n);
  const intPart = Math.floor(abs);
  const cents = Math.round((abs - intPart) * 100);
  const adjInt = cents === 100 ? intPart + 1 : intPart;
  const adjCents = cents === 100 ? 0 : cents;
  const words = numeroAIngles(adjInt);
  const dWord = adjInt === 1 ? unitSingular : unitPlural;
  if (adjCents > 0) {
    const cWords = numeroAIngles(adjCents).toLowerCase();
    return `${neg}${words} ${dWord} and ${cWords} ${adjCents === 1 ? 'cent' : 'cents'}`;
  }
  return `${neg}${words} ${dWord}`;
}

function formatearNumero(val) {
  if (val === '' || val === null || val === undefined || isNaN(val)) return '0';
  const [ent, dec] = String(val).split('.');
  const fEnt = Number(ent).toLocaleString('en-US');
  return dec !== undefined ? `${fEnt}.${dec}` : fEnt;
}

const cleanFloat = (n) => parseFloat(Number(n).toFixed(7));

function calcularAritmetica(prev, curr, op) {
  if (op === '+') return prev + curr;
  if (op === '-') return prev - curr;
  if (op === '*') return prev * curr;
  if (op === '/') return curr !== 0 ? prev / curr : NaN;
  return curr;
}

function readHistory() {
  if (historyCache) return historyCache;
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY_HISTORY) || '[]');
    historyCache = Array.isArray(raw) ? raw : [];
  } catch {
    historyCache = [];
  }
  return historyCache;
}

function saveHistory(list) {
  historyCache = list;
  try { localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(list)); } catch {}
}

function obtenerUltraTC() {
  const inRate = document.getElementById('ultraExchangeRate');
  let tc = parseFloat(inRate?.value || localStorage.getItem(STORAGE_KEY_TC) || '3.45');
  if (!Number.isFinite(tc) || tc <= 0) tc = 3.45;
  return tc;
}

// =============================================================================
// FACTORY COMPARTIDA PARA PRO, VIP Y ULTRA (elimina ~350 líneas duplicadas)
// =============================================================================
function createController(id, opts = {}) {
  const st = STATIONS[id];
  const getEls = () => ({
    display: document.getElementById(`${id}Display`),
    expr: document.getElementById(`${id}Expression`),
    clearKey: opts.clearKeyId ? document.getElementById(opts.clearKeyId) : null
  });

  function updateDisplay() {
    const { display, expr, clearKey } = getEls();
    if (display) display.textContent = formatearNumero(st.input);
    if (expr) {
      if (st.prev !== null && st.op) {
        const t = getT();
        if (st.op === 'desc') {
          expr.textContent = `${formatearNumero(st.prev)}% ${t.exprDesc} ${st.waiting ? '...' : formatearNumero(st.input)}`;
        } else if (st.op === 'pct_de') {
          expr.textContent = `${formatearNumero(st.prev)}% ${t.exprOf} ${st.waiting ? '...' : formatearNumero(st.input)}`;
        } else if (st.op === 'to_pen') {
          expr.textContent = `$ ${formatearNumero(st.prev)} ${t.exprToPen}`;
        } else if (st.op === 'to_usd') {
          expr.textContent = `S/ ${formatearNumero(st.prev)} ${t.exprToUsd}`;
        } else {
          const opSign = OP_SIGN[st.op] || st.op;
          expr.textContent = (!st.waiting && st.input !== '0')
            ? `${formatearNumero(st.prev)} ${opSign} ${formatearNumero(st.input)}`
            : `${formatearNumero(st.prev)} ${opSign}`;
        }
      } else {
        expr.textContent = st.lastExpr || '';
      }
    }
    if (clearKey) {
      clearKey.textContent = (st.input !== '0' || st.prev !== null || st.lastExpr !== '') ? 'C' : 'AC';
    }
  }

  function digit(d) {
    ultimaEstacionActiva = id;
    if (st.waiting) {
      st.input = d === '.' ? '0.' : d;
      st.waiting = false;
    } else if (st.lastExpr && st.prev === null && !st.op) {
      st.input = d === '.' ? '0.' : d;
      st.lastExpr = '';
    } else if (d === '.') {
      if (!st.input.includes('.')) st.input += '.';
    } else {
      st.input = st.input === '0' ? d : st.input + d;
    }
    updateDisplay();
  }

  function operator(nextOp) {
    ultimaEstacionActiva = id;
    st.lastExpr = '';
    const val = parseFloat(st.input);
    if (st.op && st.waiting) {
      st.op = nextOp;
      updateDisplay();
      return;
    }
    if (st.prev === null && !isNaN(val)) {
      st.prev = val;
    } else if (st.op && !['desc', 'pct_de', 'to_pen', 'to_usd'].includes(st.op)) {
      const res = calcularAritmetica(st.prev, val, st.op);
      if (!Number.isFinite(res)) {
        Mensaje(document.documentElement.lang === 'en' ? 'Cannot divide by zero' : 'No se puede dividir entre cero', 'warning');
        return;
      }
      st.input = String(cleanFloat(res));
      st.prev = res;
    }
    st.waiting = true;
    st.op = nextOp;
    updateDisplay();
  }

  function equals() {
    ultimaEstacionActiva = id;
    if (st.op === null || st.prev === null) return;
    const t = getT();
    const curr = parseFloat(st.input) || 0;
    const prev = st.prev;
    const op = st.op;

    let res = 0;
    let hist = '';
    let tipo = opts.defaultType || 'ARITMÉTICA';
    let spoken = null;

    if (id === 'ultra' && ['desc', 'pct_de', 'to_pen', 'to_usd'].includes(op)) {
      const tc = obtenerUltraTC();
      if (op === 'desc') {
        const ahorro = parseFloat(((curr * prev) / 100).toFixed(2));
        const pagas = parseFloat(Math.max(0, curr - ahorro).toFixed(2));
        res = ahorro;
        hist = `${formatearNumero(prev)}% ${t.exprDesc} ${formatearNumero(curr)} ${t.histIs} ${ahorro} (${t.exprPay} ${pagas})`;
        tipo = 'DESCUENTO';
        st.lastExpr = `${formatearNumero(prev)}% ${t.exprDesc} ${formatearNumero(curr)} =`;
        Mensaje(t.msgDescResult.replace('{save}', String(ahorro)).replace('{pay}', String(pagas)), 'success');
      } else if (op === 'pct_de') {
        res = parseFloat(((prev * curr) / 100).toFixed(4));
        hist = `${formatearNumero(prev)}% ${t.exprOf} ${formatearNumero(curr)} ${t.histIs} ${res}`;
        tipo = 'PORCENTAJE';
        st.lastExpr = `${formatearNumero(prev)}% ${t.exprOf} ${formatearNumero(curr)} =`;
        Mensaje(t.msgPctResult.replace('{pct}', String(prev)).replace('{base}', String(curr)).replace('{calc}', String(res)), 'info');
      } else if (op === 'to_pen') {
        res = (prev * tc).toFixed(2);
        hist = `$ ${formatearNumero(prev)} ${t.exprToPen} ${res}`;
        spoken = montoHablado(parseFloat(res), 'sol', 'soles');
        tipo = 'DIVISAS';
        st.lastExpr = `$ ${formatearNumero(prev)} ${t.exprToPen}`;
        Mensaje(t.msgToPenResult.replace('{usd}', formatearNumero(prev)).replace('{pen}', res), 'success');
      } else {
        res = (prev / tc).toFixed(2);
        hist = `S/ ${formatearNumero(prev)} ${t.exprToUsd} ${res}`;
        tipo = 'DIVISAS';
        st.lastExpr = `S/ ${formatearNumero(prev)} ${t.exprToUsd}`;
        Mensaje(t.msgToUsdResult.replace('{pen}', formatearNumero(prev)).replace('{usd}', res), 'success');
      }
    } else {
      const raw = calcularAritmetica(prev, curr, op);
      if (!Number.isFinite(raw)) {
        Mensaje(document.documentElement.lang === 'en' ? 'Cannot divide by zero' : 'No se puede dividir entre cero', 'warning');
        return;
      }
      res = cleanFloat(raw);
      const exprStr = `${formatearNumero(prev)} ${OP_SIGN[op] || op} ${formatearNumero(curr)}`;
      hist = `${exprStr} = ${formatearNumero(res)}`;
      st.lastExpr = `${exprStr} =`;
    }

    st.input = String(res);
    st.prev = null;
    st.op = null;
    st.waiting = false;
    updateDisplay();
    guardarEnHistorial(hist, res, id, tipo, res, spoken);
  }

  function clear() {
    st.input = '0'; st.prev = null; st.op = null; st.waiting = false; st.lastExpr = '';
    updateDisplay();
  }

  function del() {
    if (st.waiting) return;
    st.input = st.input.length > 1 ? st.input.slice(0, -1) : '0';
    updateDisplay();
  }

  function percent() {
    const curr = parseFloat(st.input);
    if (isNaN(curr)) return;
    st.input = String(id === 'vip' && st.prev !== null && (st.op === '+' || st.op === '-') ? (st.prev * curr) / 100 : curr / 100);
    updateDisplay();
  }

  function negate() {
    const val = parseFloat(st.input);
    if (val !== 0 && !isNaN(val)) { st.input = String(val * -1); updateDisplay(); }
  }

  function special(accion) {
    ultimaEstacionActiva = id;
    st.lastExpr = '';
    st.prev = parseFloat(st.input) || 0;
    st.op = accion;
    st.waiting = true;
    updateDisplay();
  }

  function load(val, expr) {
    ultimaEstacionActiva = id;
    st.input = String(val);
    st.prev = null; st.op = null; st.waiting = false; st.lastExpr = expr;
    updateDisplay();
  }

  return { st, updateDisplay, digit, operator, equals, clear, del, percent, negate, special, load };
}

const CTRLS = {
  pro: createController('pro', { defaultType: 'ARITMÉTICA' }),
  vip: createController('vip', { clearKeyId: 'vipKeyAC', defaultType: 'ARITMÉTICA' }),
  ultra: createController('ultra', { clearKeyId: 'ultraKeyC', defaultType: 'ULTRA' })
};

function bindKeypad(id) {
  const keypad = document.getElementById(`${id}Keypad`);
  if (!keypad) return;
  const ctrl = CTRLS[id];
  keypad.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    if (btn.hasAttribute(`data-${id}-num`)) {
      ctrl.digit(btn.getAttribute(`data-${id}-num`));
      return;
    }
    const act = btn.getAttribute(`data-${id}-action`);
    if (act === 'op') ctrl.operator(btn.getAttribute('data-op'));
    else if (act === 'equals') ctrl.equals();
    else if (act === 'clear') ctrl.clear();
    else if (act === 'delete') ctrl.del();
    else if (act === 'percent') ctrl.percent();
    else if (act === 'negate') ctrl.negate();
    else if (act === 'focus_tc') {
      const tcEl = document.getElementById('ultraExchangeRate');
      tcEl?.focus();
      tcEl?.select?.();
    } else if (id === 'ultra' && ['pct_de', 'desc', 'to_pen', 'to_usd'].includes(act)) {
      ctrl.special(act);
    }
  });
}

function guardarEnHistorial(expresion, resultado, origen, tipo, numVal = null, customSpoken = null) {
  const list = readHistory().slice();
  const rawNum = typeof numVal === 'number' ? numVal : parseFloat(resultado);
  list.unshift({
    id: Date.now(),
    expresion: expresion || String(resultado),
    resultado: String(resultado),
    comoSeDice: customSpoken || montoHablado(rawNum),
    origen: origen || 'pro',
    tipo: tipo || 'ARITMÉTICA',
    hora: formatearHoraTz(new Date(), undefined, false, true),
    val: numVal !== null ? numVal : resultado
  });
  if (list.length > MAX_HISTORY_ITEMS) list.pop();
  saveHistory(list);
  renderizarHistorial(list);
}

const ORIGIN_META = {
  vip: { cls: 'vip', ico: 'fa-crown', label: 'VIP' },
  pro: { cls: 'pro', ico: 'fa-star', label: 'Pro' },
  ultra: { cls: 'ultra', ico: 'fa-bolt', label: 'Ultra' }
};

function renderizarHistorial(list) {
  const t = getT();
  const container = document.getElementById('calcHistoryList');
  const empty = document.getElementById('calcHistoryEmpty');
  const wrapper = document.getElementById('calcHistoryWrapper');
  const counter = document.getElementById('historyCounterBadge');
  if (!container || !empty) return;

  if (counter) counter.textContent = `${list.length} ${list.length === 1 ? t.histCountSingle : t.histCountMulti}`;
  empty.classList.toggle('wii-hidden', list.length > 0);
  wrapper?.classList.toggle('wii-hidden', list.length === 0);

  if (list.length === 0) {
    container.textContent = '';
    return;
  }

  container.innerHTML = list.map((item, idx) => {
    const om = ORIGIN_META[item.origen] || ORIGIN_META.ultra;
    const num = `#${String(list.length - idx).padStart(3, '0')}`;
    const editTitle = escHtml(t.histEditTitle.replace('{station}', (item.origen || 'pro').toUpperCase()));
    return `
      <tr class="wii-hist-row" data-id="${Number(item.id) || 0}">
        <td class="wii-td-num"><span class="wii-hist-num">${num}</span></td>
        <td class="wii-td-origin"><span class="wii-badge-origin ${om.cls}"><i class="fa-solid ${om.ico}"></i> ${om.label}</span></td>
        <td class="wii-td-time"><span class="wii-hist-time">${escHtml(item.hora)}</span></td>
        <td class="wii-td-op"><strong class="wii-hist-op-text">${escHtml(item.expresion)}</strong></td>
        <td class="wii-td-spoken"><span class="wii-hist-spoken-text">${escHtml(item.comoSeDice || '')}</span></td>
        <td class="wii-td-actions">
          <div class="wii-hist-action-btns">
            <button type="button" class="wii-btn-hist-edit" data-action="edit" title="${editTitle}"><i class="fa-solid fa-pencil"></i></button>
            <button type="button" class="wii-btn-hist-del" data-action="delete" title="${escHtml(t.histDelTitle)}"><i class="fa-solid fa-trash-can"></i></button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function manejarTecladoFisico(e) {
  const tag = document.activeElement?.tagName?.toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
  const ctrl = CTRLS[ultimaEstacionActiva] || CTRLS.pro;
  const { key } = e;

  if (/^[0-9.]$/.test(key)) { e.preventDefault(); ctrl.digit(key); }
  else if ('+-*/'.includes(key)) {
    if (ultimaEstacionActiva === 'ultra' && (key === '*' || key === '/')) return;
    e.preventDefault(); ctrl.operator(key);
  } else if (key === 'Enter' || key === '=') { e.preventDefault(); ctrl.equals(); }
  else if (key === 'Backspace') { e.preventDefault(); ctrl.del(); }
  else if (key === 'Escape') { e.preventDefault(); ctrl.clear(); }
}

export function inicializarCalculadora() {
  const container = document.getElementById('calcVipStation') || document.getElementById('calcProStation');
  if (!container) return;

  // Restaurar TC persistido
  const tcInput = document.getElementById('ultraExchangeRate');
  if (tcInput) {
    try {
      const savedTc = localStorage.getItem(STORAGE_KEY_TC);
      if (savedTc && parseFloat(savedTc) > 0) tcInput.value = savedTc;
    } catch {}
  }

  CTRLS.pro.updateDisplay();
  CTRLS.vip.updateDisplay();
  CTRLS.ultra.updateDisplay();
  renderizarHistorial(readHistory());

  if (container.dataset.bound !== 'true') {
    container.dataset.bound = 'true';
    bindKeypad('pro');
    bindKeypad('vip');
    bindKeypad('ultra');

    document.querySelectorAll('[data-pro-sci]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ultimaEstacionActiva = 'pro';
        const val = parseFloat(STATIONS.pro.input);
        if (isNaN(val)) return;
        const sci = btn.getAttribute('data-pro-sci');
        const ops = {
          sqr: [val ** 2, `(${formatearNumero(val)})²`],
          sqrt: [val >= 0 ? Math.sqrt(val) : NaN, `√(${formatearNumero(val)})`],
          inv: [val !== 0 ? 1 / val : NaN, `1/(${formatearNumero(val)})`],
          pi: [Math.PI, 'Constante π'],
          round: [Math.round(val * 100) / 100, `Redondeo .00 (${formatearNumero(val)})`]
        };
        const [raw, label] = ops[sci] || [val, ''];
        if (!Number.isFinite(raw)) {
          Mensaje(document.documentElement.lang === 'en' ? 'Invalid operation' : 'Operación no válida', 'warning');
          return;
        }
        const res = parseFloat(raw.toFixed(6));
        CTRLS.pro.load(res, `${label} =`);
        guardarEnHistorial(`${label} = ${res}`, res, 'pro', 'CIENTÍFICA', res);
      });
    });

    document.querySelectorAll('[data-ultra-quick-desc]').forEach((chip) => {
      chip.addEventListener('click', () => {
        ultimaEstacionActiva = 'ultra';
        const pct = parseFloat(chip.getAttribute('data-ultra-quick-desc') || '10');
        const val = parseFloat(STATIONS.ultra.input) || 0;
        if (val === 0 && STATIONS.ultra.prev === null) { Mensaje(getT().msgNeedPrice, 'warning'); return; }
        if (STATIONS.ultra.prev === null) STATIONS.ultra.prev = val;
        STATIONS.ultra.op = 'desc';
        STATIONS.ultra.input = String(pct);
        STATIONS.ultra.waiting = false;
        CTRLS.ultra.updateDisplay();
        Mensaje(getT().msgDescSelected.replace('{pct}', String(pct)), 'info');
      });
    });

    tcInput?.addEventListener('change', () => {
      const tc = obtenerUltraTC();
      try { localStorage.setItem(STORAGE_KEY_TC, tc.toFixed(2)); } catch {}
      Mensaje(getT().msgTcSet.replace('{tc}', tc.toFixed(2)), 'info');
    });

    document.getElementById('calcHistoryList')?.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-action]');
      const row = btn?.closest('tr.wii-hist-row');
      if (!btn || !row) return;
      const id = Number(row.getAttribute('data-id') || 0);
      const list = readHistory();
      const item = list.find((it) => it.id === id);
      if (!item) return;
      const tt = getT();
      if (btn.getAttribute('data-action') === 'delete') {
        const next = list.filter((it) => it.id !== id);
        saveHistory(next);
        renderizarHistorial(next);
        Mensaje(tt.msgHistDeleted, 'info');
      } else if (btn.getAttribute('data-action') === 'edit') {
        const orig = ORIGIN_META[item.origen] ? item.origen : 'pro';
        CTRLS[orig].load(item.val, item.expresion);
        Mensaje(tt.msgHistLoaded.replace('{station}', ORIGIN_META[orig].label).replace('{val}', String(item.val)), 'success');
      }
    });

    document.getElementById('btnClearHistory')?.addEventListener('click', async () => {
      const t = getT();
      if (!readHistory().length) { Mensaje(t.msgHistAlreadyEmpty, 'info'); return; }
      const ok = await wiConfirmar(t.confirmClearHistMsg, {
        titulo: t.confirmClearHistTitle,
        tipo: 'danger',
        siTexto: t.confirmClearHistYes,
        noTexto: t.confirmClearHistNo
      });
      if (ok) {
        saveHistory([]);
        renderizarHistorial([]);
        Mensaje(t.msgHistCleared, 'info');
      }
    });
  }

  document.removeEventListener('keydown', manejarTecladoFisico);
  document.addEventListener('keydown', manejarTecladoFisico);
  document.addEventListener('astro:before-swap', () => {
    document.removeEventListener('keydown', manejarTecladoFisico);
  }, { once: true });
}

export const init = inicializarCalculadora;
export default { init, inicializarCalculadora };

// src/feature/usa/usa.js
// 🇺🇸 vs 🇵🇪 Lógica del Calendario Anual 6x6 Perpetuo y Dinámico, Tooltip Flotante y Filtros Laborales (ES + EN)
import esLocale from './idioma/es.json';
import enLocale from './idioma/en.json';

const isEnLang = () => document.documentElement.lang === 'en';
const getT = () => (isEnLang() ? enLocale : esLocale);

function pad2(n) {
  return String(n).padStart(2, '0');
}

function getNthDayOfMonth(year, month, dayOfWeek, n) {
  const date = new Date(year, month - 1, 1);
  let count = 0;
  while (date.getMonth() === month - 1) {
    if (date.getDay() === dayOfWeek) {
      count++;
      if (count === n) return date.getDate();
    }
    date.setDate(date.getDate() + 1);
  }
  return 1;
}

function getLastDayOfWeekOfMonth(year, month, dayOfWeek) {
  const date = new Date(year, month, 0);
  while (date.getDay() !== dayOfWeek) {
    date.setDate(date.getDate() - 1);
  }
  return date.getDate();
}

function calcularSemanaSanta(year) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31);
  const dia = ((h + l - 7 * m + 114) % 31) + 1;

  const domingoPascua = new Date(year, mes - 1, dia);
  const juevesSanto = new Date(domingoPascua);
  juevesSanto.setDate(domingoPascua.getDate() - 3);
  const viernesSanto = new Date(domingoPascua);
  viernesSanto.setDate(domingoPascua.getDate() - 2);

  return {
    jueves: { mes: juevesSanto.getMonth() + 1, dia: juevesSanto.getDate() },
    viernes: { mes: viernesSanto.getMonth() + 1, dia: viernesSanto.getDate() }
  };
}

function formatearFecha(year, mes, dia, t, en) {
  const fecha = new Date(year, mes - 1, dia);
  const nombreDia = t.daysOfWeek[fecha.getDay()];
  const nombreMes = t.months[mes];
  return en ? `${nombreDia}, ${nombreMes} ${dia}, ${year}` : `${nombreDia}, ${dia} de ${nombreMes} de ${year}`;
}

function generarDetallesFeriados(year) {
  const en = isEnLang();
  const t = getT();
  const feriados = {};

  const labels = en
    ? { usa: 'United States (USA)', peru: 'Peru', both: 'Both Countries (USA & Peru)',
        workPeru: '🔴 Working Shift for USA',
        offBoth: '🟢 Full Day Off (Both)',
        offUsa: '🔵 US Campaign Day Off',
        lowUsa: '🔵 Day Off / Low US Traffic',
        festive: '⚪ Regular Shift · Festive Vibe',
        retail: '⚪ High Traffic in US Campaigns' }
    : { usa: 'Estados Unidos (EE.UU.)', peru: 'Perú', both: 'Ambos Países (EE.UU. y Perú)',
        workPeru: '🔴 SÍ se trabaja para EE.UU.',
        offBoth: '🟢 Descanso Total General',
        offUsa: '🔵 Día Libre Campaña USA',
        lowUsa: '🔵 Día Libre / Bajo Flujo USA',
        festive: '⚪ Jornada Regular con Alta Vibra',
        retail: '⚪ Alto Flujo en Campañas USA' };

  const flags = { usa: '🇺🇸', peru: '🇵🇪', both: '🇺🇸 ⟷ 🇵🇪' };

  function add(mes, dia, country, workImpact, es, enData) {
    const key = `${pad2(mes)}-${pad2(dia)}`;
    const pick = en ? enData : es;
    feriados[key] = {
      dateDisplay: formatearFecha(year, mes, dia, t, en),
      country,
      countryLabel: labels[country],
      countryFlag: flags[country],
      workImpact,
      title: pick[0],
      why: pick[1],
      workDetail: pick[2]
    };
  }

  // Fijos anuales
  add(1, 1, 'both', labels.offBoth,
    ['New Year’s Day / Año Nuevo', 'Celebración universal del inicio del nuevo año calendario con resoluciones y familia.', 'Líneas cerradas en EE.UU. y feriado en Perú. Descanso total para todos.'],
    ['New Year’s Day / Año Nuevo', 'Universal New Year celebration with family gatherings and resolutions.', 'US support lines closed and Peru national holiday. Universal day off.']
  );
  add(5, 1, 'peru', labels.workPeru,
    ['Día Internacional de los Trabajadores', 'Conmemoración mundial laboral (en EE.UU. se celebra en septiembre).', 'EE.UU. no observa feriado el 1 de mayo. Se labora con recargo legal de feriado.'],
    ['International Workers’ Day (Peru)', 'Global workers commemoration (US Labor Day is in September).', 'US operates normally on May 1st; Peru agents work with holiday pay rate.']
  );
  add(6, 7, 'peru', labels.workPeru,
    ['Día de la Bandera y Batalla de Arica', 'Homenaje patriótico al heroísmo de Francisco Bolognesi y Alfonso Ugarte (1880).', 'Feriado nacional en Perú. Turnos hacia campañas de EE.UU. operan con pago de ley.'],
    ['Flag Day & Battle of Arica (Peru)', 'Patriotic tribute to national heroes Bolognesi and Ugarte (1880).', 'National holiday in Peru; US-facing remote shifts remain active with holiday pay.']
  );
  add(6, 19, 'usa', labels.offUsa,
    ['Juneteenth National Independence Day', 'Celebración de la emancipación en Texas (1865). Feriado federal de libertad.', 'Feriado federal en EE.UU. Bancos y líneas de atención cerradas o tráfico mínimo.'],
    ['Juneteenth National Independence Day', 'Commemorates emancipation in Texas (1865); US federal holiday celebrating freedom.', 'Federal holiday in the US. Banks closed and support queues off or minimal.']
  );
  add(6, 29, 'peru', labels.workPeru,
    ['Día de San Pedro y San Pablo', 'Festividad patronal y día del pescador en Perú con procesión marítima.', 'En EE.UU. es día regular. Asesor en Perú trabaja con beneficio salarial de feriado.'],
    ['Saint Peter & Saint Paul (Peru)', 'Patron feast and Fisherman’s Day along Peru’s coast.', 'Normal business day in the US; agents in Peru receive statutory holiday pay.']
  );
  add(7, 4, 'usa', labels.offUsa,
    ['Independence Day (4th of July)', 'Máxima fiesta nacional de EE.UU. con parrilladas y fuegos artificiales.', 'Cierre total de operaciones en EE.UU. Sin servicio telefónico en campañas americanas.'],
    ['Independence Day (4th of July)', 'Major US national holiday celebrating the 1776 Declaration of Independence.', 'Full shutdown of US operations and support phone lines.']
  );
  add(7, 23, 'peru', labels.workPeru,
    ['Día de la Fuerza Aérea del Perú (FAP)', 'Homenaje al héroe nacional José Abelardo Quiñones (1941).', 'Feriado en Perú, jornada hábil completa en EE.UU. Tráfico estándar.'],
    ['Peruvian Air Force Day', 'Honors national aviation hero José Abelardo Quiñones (1941).', 'Peru public holiday; standard full business day across the US.']
  );
  add(7, 28, 'peru', labels.workPeru,
    ['Fiestas Patrias del Perú (Independencia)', 'Celebración de la Independencia proclamada en 1821.', 'En EE.UU. es día laboral normal; campañas activas con pago de feriado.'],
    ['Peru Independence Day', 'Celebrates Peru’s 1821 declaration of independence.', 'Normal workday in the US; remote teams work with holiday compensation.']
  );
  add(7, 29, 'peru', labels.workPeru,
    ['Fiestas Patrias (Gran Parada Militar)', 'Segundo día patrio con desfile cívico-militar en Lima.', 'Jornada comercial estándar en EE.UU. Operación activa con pago de feriado.'],
    ['Peru Independence (Military Parade)', 'Second day of Peruvian national celebrations with military parade.', 'Regular US business hours; Peru shifts stay active under holiday pay.']
  );
  add(8, 6, 'peru', labels.workPeru,
    ['Batalla de Junín', 'Conmemoración del triunfo patriota de 1824 en la sierra central.', 'Feriado en Perú; en EE.UU. día regular de atención.'],
    ['Battle of Junín (Peru)', 'Commemorates the 1824 patriotic victory in the Peruvian Andes.', 'Holiday in Peru; regular customer service day in the US.']
  );
  add(8, 30, 'peru', labels.workPeru,
    ['Santa Rosa de Lima', 'Festividad de la primera santa de América y el Pozo de los Deseos.', 'Feriado en Perú; turnos hacia EE.UU. operan con normalidad.'],
    ['Saint Rose of Lima (Peru)', 'Feast of the first Catholic saint born in the Americas.', 'Religious holiday in Peru; US campaigns run on normal schedule.']
  );
  add(10, 8, 'peru', labels.workPeru,
    ['Combate de Angamos', 'Homenaje al Almirante Miguel Grau y el monitor Huáscar (1879).', 'En EE.UU. es día laboral regular. Asesor atiende con compensación de feriado.'],
    ['Battle of Angamos (Peru)', 'Tribute to Admiral Miguel Grau and the monitor Huáscar (1879).', 'Regular US workday; Peru agents work with statutory holiday pay.']
  );
  add(10, 31, 'both', labels.festive,
    ['Halloween / Día de la Canción Criolla', 'Disfraces y dulces en EE.UU. combinados con música criolla en Perú.', 'Día laborable en ambos países, con ambiente festivo por la noche.'],
    ['Halloween / Creole Music Day', 'Trick-or-treating and costumes in the US paired with Creole music in Peru.', 'Regular workday in both countries with lively evening festivities.']
  );
  add(11, 1, 'peru', labels.workPeru,
    ['Día de Todos los Santos', 'Tradición familiar en Perú visitando cementerios y compartiendo tantawawas.', 'En EE.UU. banca y comercio operan normal. Pago de feriado en Perú.'],
    ['All Saints’ Day (Peru)', 'Peruvian family tradition honoring loved ones with tantawawa bread.', 'US banks and businesses stay open; holiday pay applies in Peru.']
  );
  add(11, 11, 'usa', labels.lowUsa,
    ['Veterans Day', 'Homenaje solemne a los veteranos de las Fuerzas Armadas de EE.UU.', 'Feriado federal en EE.UU. Bancos cerrados y volumen reducido de llamadas.'],
    ['Veterans Day', 'Honors US military veterans with parades and ceremonies.', 'US federal holiday; banks closed and lower call traffic.']
  );
  add(12, 8, 'peru', labels.workPeru,
    ['Inmaculada Concepción', 'Festividad religiosa tradicional en el Perú.', 'En EE.UU. es temporada alta navideña. Asesor atiende con pago de feriado.'],
    ['Immaculate Conception (Peru)', 'Traditional Catholic public holiday across Peru.', 'Peak holiday retail season in the US; Peru shifts run with holiday pay.']
  );
  add(12, 9, 'peru', labels.workPeru,
    ['Batalla de Ayacucho', 'Conmemoración de la victoria libertaria en la Pampa de la Quinua (1824).', 'Feriado oficial en Perú; EE.UU. opera en jornada estándar.'],
    ['Battle of Ayacucho (Peru)', 'Commemorates the historic 1824 independence victory at Ayacucho.', 'Official holiday in Peru; full US operating hours.']
  );
  add(12, 25, 'both', labels.offBoth,
    ['Christmas Day / Navidad', 'Celebración universal navideña y unión familiar en ambos países.', 'Cierre total de operaciones en EE.UU. y feriado no laborable en Perú.'],
    ['Christmas Day / Navidad', 'Universal Christmas holiday celebrating with family and gifts.', 'Complete shutdown in both the US and Peru. Universal day off.']
  );

  // Móviles anuales
  const diaMlk = getNthDayOfMonth(year, 1, 1, 3);
  add(1, diaMlk, 'usa', labels.offUsa,
    ['Martin Luther King Jr. Day', 'Homenaje al líder histórico de los derechos civiles en EE.UU.', 'Feriado federal en EE.UU. Bancos cerrados y líneas con mínimo o nulo tráfico.'],
    ['Martin Luther King Jr. Day', 'Honors US civil rights leader Dr. Martin Luther King Jr.', 'US federal holiday; banks and most campaigns closed.']
  );

  const diaPres = getNthDayOfMonth(year, 2, 1, 3);
  add(2, diaPres, 'usa', labels.lowUsa,
    ['Presidents’ Day (Washington’s Birthday)', 'Conmemoración de los presidentes históricos de EE.UU.', 'Feriado federal; operación comercial con personal mínimo o descanso.'],
    ['Presidents’ Day', 'Honors US presidents George Washington and Abraham Lincoln.', 'Federal holiday; banks closed and reduced call queues.']
  );

  const { jueves, viernes } = calcularSemanaSanta(year);
  add(jueves.mes, jueves.dia, 'peru', labels.workPeru,
    ['Jueves Santo', 'Conmemoración de Semana Santa en Perú.', 'En EE.UU. es día hábil regular; asesor labora con pago de feriado.'],
    ['Maundy Thursday (Peru)', 'Holy Week public holiday across Peru.', 'Regular business day in the US; Peru shifts run with holiday pay.']
  );
  add(viernes.mes, viernes.dia, 'peru', labels.workPeru,
    ['Viernes Santo', 'Viernes de Semana Santa tradicional en Perú.', 'Campañas de EE.UU. activas al 100%; remuneración de feriado en Perú.'],
    ['Good Friday (Peru)', 'Good Friday public holiday across Peru.', 'US campaigns operate normally; holiday pay rate applies in Peru.']
  );

  const diaMem = getLastDayOfWeekOfMonth(year, 5, 1);
  add(5, diaMem, 'usa', labels.offUsa,
    ['Memorial Day', 'Homenaje a los caídos e inicio no oficial del verano americano.', 'Cierre total de operaciones en casi todas las campañas de soporte y ventas.'],
    ['Memorial Day', 'Honors fallen US service members and marks summer kickoff.', 'Most US support and sales campaigns closed.']
  );

  const diaLabor = getNthDayOfMonth(year, 9, 1, 1);
  add(9, diaLabor, 'usa', labels.offUsa,
    ['Labor Day (EE.UU.)', 'Reconocimiento nacional a la fuerza laboral de EE.UU.', 'Cierre total de atención telefónica y operaciones en EE.UU.'],
    ['Labor Day (USA)', 'Celebrates American workers and marks the end of summer.', 'Full US support shutdown for federal Labor Day.']
  );

  const diaCol = getNthDayOfMonth(year, 10, 1, 2);
  add(10, diaCol, 'usa', labels.lowUsa,
    ['Columbus Day / Indigenous Peoples’ Day', 'Feriado federal en EE.UU. que honra la historia y los pueblos originarios.', 'Cierre bancario federal; flujo bajo o descanso según campaña.'],
    ['Columbus Day / Indigenous Peoples’ Day', 'US federal holiday recognizing heritage and Indigenous peoples.', 'Banks closed; low traffic or campaign day off.']
  );

  const diaThx = getNthDayOfMonth(year, 11, 4, 4);
  add(11, diaThx, 'usa', labels.offUsa,
    ['Thanksgiving Day', 'La gran fiesta familiar de EE.UU. con pavo, gratitud y NFL.', 'Cierre absoluto de operaciones en EE.UU.; día libre total.'],
    ['Thanksgiving Day', 'Major US family holiday with turkey dinner, gratitude, and NFL.', 'Complete shutdown of US operations across all accounts.']
  );

  add(11, diaThx + 1, 'usa', labels.retail,
    ['Black Friday', 'Día de descuentos masivos e inicio de compras navideñas en EE.UU.', 'Máxima demanda en cuentas de retail, envíos y pagos en EE.UU.'],
    ['Black Friday', 'Biggest US shopping and holiday discount day of the year.', 'Peak volume on US retail, shipping, and payment queues.']
  );

  return feriados;
}

let anioActivo = new Date().getFullYear();
let feriadosActivos = {};

function findNextHoliday(country) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const y0 = today.getFullYear();
  for (const yr of [y0, y0 + 1]) {
    const map = yr === anioActivo ? feriadosActivos : generarDetallesFeriados(yr);
    const keys = Object.keys(map).sort();
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      const item = map[k];
      if (item.country !== country && item.country !== 'both') continue;
      const [m, d] = k.split('-').map(Number);
      const dt = new Date(yr, m - 1, d);
      const diff = Math.round((dt - today) / 86400000);
      if (diff >= 0) return { year: yr, month: m, day: d, diff, item };
    }
  }
  return null;
}

export function inicializarEeuu() {
  const container = document.getElementById('eeuuContainer');
  if (!container) return;

  feriadosActivos = generarDetallesFeriados(anioActivo);

  if (container.dataset.bound === 'true') return;
  container.dataset.bound = 'true';

  configurarTabsCategorias();
  configurarCalendarioAnual();
  configurarFiltroFeriados();
  configurarBuscadorModismos();
}

function configurarTabsCategorias() {
  const tabs = document.querySelectorAll('#eeuuTabSelector .wii-eeuu-tab-btn');
  const cards = {
    holidays: document.querySelector('.wii-card-holidays'),
    etiquette: document.querySelector('.wii-card-etiquette'),
    idioms: document.querySelector('.wii-card-idioms'),
    regions: document.querySelector('.wii-card-regions')
  };

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const cat = tab.getAttribute('data-category');
      Object.keys(cards).forEach(key => {
        const card = cards[key];
        if (card) card.style.display = (cat === 'all' || cat === key) ? '' : 'none';
      });
    });
  });
}

function configurarCalendarioAnual() {
  const calBox = document.getElementById('annualCalendarBox') || document.querySelector('.wii-annual-calendar-box');
  const grid = document.getElementById('annualCalendarGrid');
  const tooltip = document.getElementById('holidayHoverTooltip');
  if (!calBox || !grid || !tooltip) return;

  const titleYear = document.getElementById('calTitleYear');
  const lblYear = document.getElementById('lblCalCurrentYear');
  const btnPrev = document.getElementById('btnCalPrevYear');
  const btnNext = document.getElementById('btnCalNextYear');
  const quickChips = document.querySelectorAll('.wii-year-chip[data-year]');
  const btnNextUsa = document.getElementById('btnNextUsa');
  const btnNextPeru = document.getElementById('btnNextPeru');
  const nextUsaTxt = document.getElementById('nextUsaTxt');
  const nextPeruTxt = document.getElementById('nextPeruTxt');
  const btnJumpToday = document.getElementById('btnJumpToday');

  const countryPill = document.getElementById('httCountryPill');
  const flagEl = document.getElementById('httCountryFlag');
  const tagEl = document.getElementById('httCountryTag');
  const dateEl = document.getElementById('httDateDisplay');
  const badgeEl = document.getElementById('httWorkBadge');
  const titleEl = document.getElementById('httHolidayTitle');
  const whyEl = document.getElementById('httHolidayWhy');
  const detailEl = document.getElementById('httWorkDetail');

  let lastHolidayKey = '';
  let calBoxRect = null;
  const refreshRect = () => { calBoxRect = calBox.getBoundingClientRect(); };
  const resetRect = () => { calBoxRect = null; };
  const ocultarTooltip = () => { lastHolidayKey = ''; tooltip.style.display = 'none'; };

  window.addEventListener('resize', resetRect, { passive: true });
  document.addEventListener('astro:before-swap', () => window.removeEventListener('resize', resetRect), { once: true });

  function updateNextHolidayBar() {
    const t = getT();
    const fmtDiff = (d) => (d === 0 ? t.todayLabel : d === 1 ? t.tomorrowLabel : `${t.inDaysPrefix} ${d} ${t.daysWord}`);
    const apply = (country, btn, txtEl, prefix) => {
      const next = findNextHoliday(country);
      if (!next || !txtEl) return;
      txtEl.textContent = `${prefix}: ${next.item.title} · ${fmtDiff(next.diff)}`;
      if (btn) {
        btn.dataset.targetYear = String(next.year);
        btn.dataset.targetMonth = String(next.month);
      }
    };
    apply('usa', btnNextUsa, nextUsaTxt, t.nextUsaLabel);
    apply('peru', btnNextPeru, nextPeruTxt, t.nextPeruLabel);
  }

  function jumpToHoliday(btn) {
    const yr = Number(btn?.dataset.targetYear || 0);
    const mo = Number(btn?.dataset.targetMonth || 0);
    if (!yr || !mo) return;
    if (yr !== anioActivo) renderizarCuadriculaAnual(yr);
    const card = grid.querySelector(`.wii-month-mini-card[data-month-num="${mo}"]`);
    if (card) {
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      card.classList.remove('is-flash');
      void card.offsetWidth;
      card.classList.add('is-flash');
    }
  }

  function renderizarCuadriculaAnual(year) {
    const t = getT();
    const now = new Date();
    const todayY = now.getFullYear();
    const todayM = now.getMonth() + 1;
    const todayD = now.getDate();

    anioActivo = year;
    feriadosActivos = generarDetallesFeriados(year);

    if (titleYear) titleYear.textContent = year;
    if (lblYear) lblYear.textContent = year;

    quickChips.forEach(chip => {
      chip.classList.toggle('active', Number(chip.getAttribute('data-year')) === year);
    });

    let html = '';
    for (let m = 1; m <= 12; m++) {
      const mesPad = pad2(m);
      const nombreMes = t.months[m];
      const totalDias = new Date(year, m, 0).getDate();
      const diaSemana1 = new Date(year, m - 1, 1).getDay();
      const offset = (diaSemana1 + 6) % 7;
      const totalFeriados = Object.keys(feriadosActivos).filter(k => k.startsWith(mesPad)).length;
      const isCurMonth = year === todayY && m === todayM;

      html += `
        <div class="wii-month-mini-card${isCurMonth ? ' is-current-month' : ''}" data-month-num="${m}">
          <div class="wii-mm-header">
            <span class="wii-mm-name">${nombreMes}</span>
            ${totalFeriados > 0 ? `<span class="wii-mm-badge">${totalFeriados} ${totalFeriados === 1 ? t.holidaySingular : t.holidayPlural}</span>` : ''}
          </div>
          <div class="wii-mm-weekdays">
            ${t.weekdays.map((wd) => `<span>${wd}</span>`).join('')}
          </div>
          <div class="wii-mm-days">
      `;

      for (let o = 0; o < offset; o++) html += `<div class="wii-mm-day is-empty"></div>`;

      for (let d = 1; d <= totalDias; d++) {
        const diaPad = pad2(d);
        const key = `${mesPad}-${diaPad}`;
        const feriado = feriadosActivos[key];
        const todayCls = isCurMonth && d === todayD ? ' is-today' : '';

        if (feriado) {
          html += `
            <button type="button" class="wii-mm-day has-holiday holiday-${feriado.country}${todayCls}"
              data-date="${year}-${key}" data-month="${m}" data-day="${d}"
              data-holiday-key="${key}" aria-label="${nombreMes} ${d}: ${feriado.title}">
              <span class="wii-day-num">${d}</span>
              <span class="wii-cal-dot dot-${feriado.country}"></span>
            </button>
          `;
        } else {
          html += `
            <button type="button" class="wii-mm-day${todayCls}" data-date="${year}-${key}" data-month="${m}" data-day="${d}" aria-label="${nombreMes} ${d}">
              <span class="wii-day-num">${d}</span>
            </button>
          `;
        }
      }
      html += `</div></div>`;
    }
    grid.innerHTML = html;
    calBoxRect = null;
    updateNextHolidayBar();
  }

  btnPrev?.addEventListener('click', () => renderizarCuadriculaAnual(anioActivo - 1));
  btnNext?.addEventListener('click', () => renderizarCuadriculaAnual(anioActivo + 1));
  btnNextUsa?.addEventListener('click', () => jumpToHoliday(btnNextUsa));
  btnNextPeru?.addEventListener('click', () => jumpToHoliday(btnNextPeru));
  btnJumpToday?.addEventListener('click', () => {
    const now = new Date();
    const yr = now.getFullYear();
    const mo = now.getMonth() + 1;
    if (yr !== anioActivo) renderizarCuadriculaAnual(yr);
    const card = grid.querySelector(`.wii-month-mini-card[data-month-num="${mo}"]`);
    if (card) {
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      card.classList.remove('is-flash');
      void card.offsetWidth;
      card.classList.add('is-flash');
    }
  });

  quickChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const targetYear = Number(chip.getAttribute('data-year'));
      if (targetYear && targetYear !== anioActivo) renderizarCuadriculaAnual(targetYear);
    });
  });

  grid.addEventListener('mouseenter', refreshRect);
  grid.addEventListener('mousemove', (e) => {
    const dayBtn = e.target.closest('.wii-mm-day.has-holiday, .wii-mm-day[data-holiday-key]');
    if (!dayBtn) { ocultarTooltip(); return; }
    const key = dayBtn.getAttribute('data-holiday-key') || '';
    const data = feriadosActivos[key];
    if (!data) { ocultarTooltip(); return; }

    if (lastHolidayKey !== key) {
      lastHolidayKey = key;
      if (flagEl) flagEl.textContent = data.countryFlag;
      if (tagEl) tagEl.textContent = data.countryLabel;
      if (countryPill) countryPill.className = `wii-htt-country-pill pill-${data.country}`;
      if (badgeEl) {
        badgeEl.textContent = data.workImpact;
        badgeEl.className = `wii-htt-badge badge-${data.country}`;
      }
      if (titleEl) titleEl.textContent = data.title;
      if (dateEl) dateEl.textContent = data.dateDisplay;
      if (whyEl) whyEl.textContent = data.why;
      if (detailEl) detailEl.textContent = data.workDetail;
      tooltip.style.display = 'flex';
    }

    if (!calBoxRect) refreshRect();
    const ttWidth = 320;
    const ttHeight = 160;
    let x = e.clientX - calBoxRect.left + 14;
    let y = e.clientY - calBoxRect.top + 14;
    if (x + ttWidth > calBoxRect.width) x = e.clientX - calBoxRect.left - ttWidth - 12;
    if (y + ttHeight > calBoxRect.height) y = e.clientY - calBoxRect.top - ttHeight - 12;
    tooltip.style.left = `${Math.max(8, x)}px`;
    tooltip.style.top = `${Math.max(8, y)}px`;
  });

  grid.addEventListener('mouseleave', ocultarTooltip);
  calBox.addEventListener('mouseleave', ocultarTooltip);

  renderizarCuadriculaAnual(anioActivo);
}

function configurarFiltroFeriados() {
  const chips = document.querySelectorAll('#holidaysFilterChips .wii-chip-btn');
  const rows = document.querySelectorAll('#tbodyFeriados tr');

  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      chips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      const filter = chip.getAttribute('data-filter');
      rows.forEach(row => {
        const workType = row.getAttribute('data-work-type');
        const rowMonth = row.getAttribute('data-month');
        const match = filter === 'all'
          || (filter === 'mes_actual' ? rowMonth === String(new Date().getMonth()) : workType === filter);
        row.style.display = match ? '' : 'none';
      });
    });
  });
}

function configurarBuscadorModismos() {
  const input = document.getElementById('idiomSearchInput');
  const clearBtn = document.getElementById('btnClearIdiomSearch');
  const countBadge = document.getElementById('idiomCountBadge');
  const rows = document.querySelectorAll('#tbodyModismos .wii-idiom-row');
  if (!input || !rows.length) return;

  function filtrarModismos() {
    const t = getT();
    const query = input.value.trim().toLowerCase();
    let visibles = 0;

    if (clearBtn) clearBtn.style.display = query ? 'flex' : 'none';

    rows.forEach(row => {
      const searchData = row.getAttribute('data-search') || '';
      if (!query || searchData.includes(query)) {
        row.style.display = '';
        visibles++;
      } else {
        row.style.display = 'none';
      }
    });

    if (countBadge) {
      countBadge.textContent = query
        ? `${visibles} ${visibles === 1 ? t.resultSingular : t.resultPlural}`
        : `${rows.length} ${t.idiomsBadgePlural}`;
    }
  }

  input.addEventListener('input', filtrarModismos);
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      input.value = '';
      filtrarModismos();
      input.focus();
    });
  }
}

export const init = inicializarEeuu;
export default { init, inicializarEeuu };

// src/core/layouts/principal.js
// ⚡ Orquestador SPA Global de TimeWii (Tema + Temporada + Idioma + Sidebar + AboutModal + Gestos + Título)
import { navigate } from 'astro:transitions/client';
import { configurar } from '@semillas';
import { esRutaActiva } from '@core/rutas.js';
import { getIdioma, getCoreLang, buildRuta, resolverRutaIdioma, getNextIdioma } from '@idioma';
import { obtenerTema, alternarTema, escucharTemaSistema } from '@widev/tema.js';
import { aplicarTemporada } from '@widev/temporada.js';
import { iniciarGestosSwipe } from '@widev/gestos.js';
import { tituloPro } from '@widev/tituloPro.js';
import { PREF_KEYS, getBool, applyVisualPrefs } from '@widev/prefs.js';
import { rehidratarWakeLock } from '@widev/wakeLock.js';
import { syncTitleWithTk, startGlobalTimekeeperTicker } from '@feature/general/lib/tituloTimekeeper.js';

const KEY_SB = configurar.storageKeys?.sidebar || 'timewii_sidebar_collapsed';
const KEY_LANG = 'timewii_lang_pref';

function getActiveLang() {
  return getIdioma(window.location.pathname);
}

export function syncTemaUI() {
  const tema = document.documentElement.dataset.theme || obtenerTema();
  const esNoche = tema === 'noche';
  const t = getCoreLang(getActiveLang());
  const icoCls = esNoche ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
  const lblTxt = esNoche ? (t.util?.temaNoche || 'Modo Luz') : (t.util?.temaLuz || 'Tema Noche');

  document.querySelectorAll('[data-tema-ico]').forEach((el) => { el.className = icoCls; });
  document.querySelectorAll('[data-tema-lbl]').forEach((el) => { el.textContent = lblTxt; });
}

export function syncSidebarCollapseUI() {
  let pref = false;
  try { pref = localStorage.getItem(KEY_SB) === 'true'; } catch {}
  const w = window.innerWidth;
  const shouldCollapse = (w >= 501 && w <= 900) || (w >= 901 && pref);
  const sb = document.getElementById('wiiSidebar');
  const ma = document.querySelector('.wii-main-area');
  document.documentElement.classList.toggle('wii-sidebar-is-collapsed', shouldCollapse);
  sb?.classList.toggle('collapsed', shouldCollapse);
  ma?.classList.toggle('collapsed', shouldCollapse);
}

export function syncIdiomaUI() {
  const lang = getActiveLang();
  const t = getCoreLang(lang);
  document.documentElement.lang = lang;

  document.querySelectorAll('[data-nav-link][data-base-href]').forEach((el) => {
    const base = el.getAttribute('data-base-href') || '/';
    el.setAttribute('href', buildRuta(base, lang));
  });

  document.querySelectorAll('[data-i18n-nav]').forEach((el) => {
    const id = el.getAttribute('data-i18n-nav');
    if (id && t.nav?.[id]?.label) el.textContent = t.nav[id].label;
  });

  document.querySelectorAll('[data-i18n-nav-sub]').forEach((el) => {
    const id = el.getAttribute('data-i18n-nav-sub');
    if (id && t.nav?.[id]?.sub) el.textContent = t.nav[id].sub;
  });

  document.querySelectorAll('[data-i18n-short]').forEach((el) => {
    const id = el.getAttribute('data-i18n-short');
    if (id && t.nav?.[id]?.short) el.textContent = t.nav[id].short;
  });

  document.querySelectorAll('[data-i18n-util]').forEach((el) => {
    const key = el.getAttribute('data-i18n-util');
    if (key && t.util?.[key]) el.textContent = t.util[key];
  });

  // Sincronizar AboutModal dinámicamente en ES o EN
  document.querySelectorAll('[data-i18n-about]').forEach((el) => {
    const key = el.getAttribute('data-i18n-about');
    if (key && t.about?.[key]) el.textContent = t.about[key];
  });
}

export function syncRutaActiva() {
  const path = window.location.pathname;
  document.querySelectorAll('[data-nav-link]').forEach((el) => {
    const base = el.getAttribute('data-base-href') || el.getAttribute('href') || '/';
    el.classList.toggle('active', esRutaActiva(base, path));
  });
}

function setModalAbout(abierto) {
  const modal = document.getElementById('modalAboutBackdrop');
  if (!modal) return;
  modal.style.display = abierto ? 'flex' : 'none';
  document.documentElement.classList.toggle('wii-modal-open', abierto);
  document.body.classList.toggle('wii-modal-open', abierto);
}

function toggleIdioma() {
  const current = getActiveLang();
  const next = getNextIdioma(current);
  try { localStorage.setItem(KEY_LANG, next); } catch {}
  navigate(resolverRutaIdioma(window.location.pathname, next));
}

if (typeof window !== 'undefined' && !window.__wiAppDelegated) {
  window.__wiAppDelegated = true;

  escucharTemaSistema(() => syncTemaUI());
  window.addEventListener('witema-changed', syncTemaUI);
  ['(max-width: 900px)', '(max-width: 500px)'].forEach((q) => {
    window.matchMedia?.(q).addEventListener?.('change', syncSidebarCollapseUI);
  });

  document.addEventListener('click', (e) => {
    const target = e.target;
    const actionBtn = target.closest?.('[data-action]');
    if (actionBtn) {
      const action = actionBtn.getAttribute('data-action');
      if (action === 'toggle-tema') {
        e.preventDefault();
        alternarTema();
        syncTemaUI();
        return;
      }
      if (action === 'toggle-idioma') {
        e.preventDefault();
        toggleIdioma();
        return;
      }
      if (action === 'toggle-sidebar') {
        e.preventDefault();
        const collapsed = localStorage.getItem(KEY_SB) === 'true';
        localStorage.setItem(KEY_SB, collapsed ? 'false' : 'true');
        syncSidebarCollapseUI();
        return;
      }
      if (action === 'open-about') {
        e.preventDefault();
        syncIdiomaUI();
        setModalAbout(true);
        return;
      }
      if (action === 'close-about') {
        e.preventDefault();
        setModalAbout(false);
        return;
      }
    }

    if (target && target.id === 'modalAboutBackdrop') {
      setModalAbout(false);
      return;
    }

    const navBtn = target.closest?.('.wii-nav-dock-btn, .wii-nav-item');
    if (navBtn && getBool(PREF_KEYS.haptics, true) && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(8);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.altKey && (e.key === 'c' || e.key === 'C')) {
      e.preventDefault();
      const collapsed = localStorage.getItem(KEY_SB) === 'true';
      localStorage.setItem(KEY_SB, collapsed ? 'false' : 'true');
      syncSidebarCollapseUI();
    } else if (e.altKey && (e.key === 'l' || e.key === 'L')) {
      e.preventDefault();
      alternarTema();
      syncTemaUI();
    } else if (e.key === 'Escape') {
      const modal = document.getElementById('modalAboutBackdrop');
      if (modal && modal.style.display !== 'none') setModalAbout(false);
    }
  });
}

function initShell() {
  applyVisualPrefs();
  rehidratarWakeLock();
  aplicarTemporada(configurar.timeline, 'wiParticles');
  syncIdiomaUI();
  syncTemaUI();
  syncSidebarCollapseUI();
  syncRutaActiva();
  iniciarGestosSwipe();
  startGlobalTimekeeperTicker();
  tituloPro(undefined, syncTitleWithTk);
}

let shellLoadedOnce = false;
document.addEventListener('astro:page-load', () => {
  shellLoadedOnce = true;
  initShell();
});
if (document.readyState === 'complete' && !shellLoadedOnce) initShell();

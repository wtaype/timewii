// src/semillas/configurar.js
// 🛠️ Tablero Maestro de Configuración — TimeWii
import wii from '../wii.js';
import appConfig from './app.json';
import timeline from './timeline.json';

export const configurar = {
  id: wii.id,
  app: wii.app,
  slogan: wii.slogan,
  title: `${wii.app} • ${wii.slogan}`,
  by: wii.by,
  version: wii.version,
  versionNum: wii.version,
  linkweb: wii.linkweb,
  nombre: wii.app,
  descripcion: wii.slogan,
  anio: '2026',

  temaDefecto: appConfig.tema?.defecto || 'noche',
  tema: appConfig.tema || { defecto: 'noche', colorLuz: '#f0f2f5', colorNoche: '#080e1a' },
  storageKeys: {
    tema: 'wiTema',
    sidebar: 'timewii_sidebar_collapsed'
  },

  // Rutas actuales mientras migramos las 5 features en Fase 3
  navegacion: appConfig.navegacion || [],
  accionesFooter: appConfig.accionesFooter || [],
  timeline
};

export const configurarSistema = configurar;
export default configurar;

// src/semillas/foneticaLugaresEEUU.js — 26/26 lugares reales de EE.UU. (con alt cine/series opcional)
import { crearDiccionario } from './foneticaBase.js';

export const FONETICA_LUGARES_EEUU = crearDiccionario({
  A: 'Atlanta',   B: 'Boston',     C: 'California', D: 'Dallas',       E: 'El Paso',
  F: 'Florida',   G: 'Georgia',    H: 'Houston',    I: 'Indiana',      J: 'Jacksonville',
  K: 'Kansas',    L: 'Las Vegas',  M: 'Miami',      N: 'New York',     O: 'Ohio',
  P: 'Phoenix',   Q: 'Queens',     R: 'Richmond',   S: 'Seattle',      T: 'Texas',
  U: 'Utah',      V: 'Virginia',   W: 'Washington', X: ['Xenia', 'X-Men'],
  Y: 'Yellowstone', Z: ['Zion', 'Zorro']
});

export default FONETICA_LUGARES_EEUU;

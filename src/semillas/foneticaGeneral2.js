// src/semillas/foneticaGeneral2.js — General 2 (alternativa 100% distinta a General 1: G→Good, K→Key)
import { crearDiccionario } from './foneticaBase.js';

export const FONETICA_GENERAL_2 = crearDiccionario({
  A: 'Air',   B: 'Book',  C: 'Car',   D: 'Day',   E: 'Egg',
  F: 'Fish',  G: 'Good',  H: 'Hat',   I: 'Ink',   J: 'Job',
  K: 'Key',   L: 'Lake',  M: 'Map',   N: 'Net',   O: 'One',
  P: 'Pen',   Q: 'Queen', R: 'Rain',  S: 'Star',  T: 'Top',
  U: 'Use',   V: 'Van',   W: 'Win',   X: 'X-Box', Y: 'You',
  Z: 'Zero'
});

export default FONETICA_GENERAL_2;

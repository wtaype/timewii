// src/semillas/foneticaGeneral1.js — General 1 (palabras claras de llamada real: K→King, G→Golf)
import { crearDiccionario } from './foneticaBase.js';

export const FONETICA_GENERAL_1 = crearDiccionario({
  A: 'Apple', B: 'Boy',   C: 'California',   D: 'Dog',   E: 'Elephant',
  F: 'Frank',  G: 'Golf',  H: 'House', I: 'Indiana',   J: 'Jack',
  K: 'King',  L: 'Love',  M: 'Money', N: 'Nancy',  O: 'Ohio',
  P: 'Payment',   Q: 'Queen', R: 'Robert',   S: 'Sam',   T: 'Time',
  U: 'Utah',    V: 'Virginia',  W: 'Washington', X: 'X-ray', Y: 'Yes',
  Z: 'Zebra'
});

export default FONETICA_GENERAL_1;

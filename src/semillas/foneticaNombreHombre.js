// src/semillas/foneticaNombreHombre.js — Nombres de hombre (alternativa de NOMBRES · color índigo)
import { crearDiccionario } from './foneticaBase.js';

export const FONETICA_NOMBRE_HOMBRE = crearDiccionario({
  A: 'Adam',    B: 'Bob',     C: 'Charles', D: 'David',   E: 'Edward',
  F: 'Frank',   G: 'George',  H: 'Henry',   I: 'Ivan',    J: 'John',
  K: 'Kevin',   L: 'Lucas',   M: 'Mark',    N: 'Nathan',  O: 'Oscar',
  P: 'Peter',   Q: 'Quentin', R: 'Robert',  S: 'Sam',     T: 'Thomas',
  U: 'Ulysses', V: 'Victor',  W: 'William', X: 'Xavier',  Y: 'Yair',
  Z: 'Zack'
});

export default FONETICA_NOMBRE_HOMBRE;

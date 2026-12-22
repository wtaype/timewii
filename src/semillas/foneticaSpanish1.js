// src/semillas/foneticaSpanish1.js — Español 1: palabras cotidianas mexicanas/latinas (con tildes reales)
import { crearDiccionario } from './foneticaBase.js';

export const FONETICA_SPANISH_1 = crearDiccionario({
  A: 'Águila',  B: 'Bueno',   C: 'Casa',   D: 'Dedo',   E: 'Elefante',
  F: 'Familia', G: 'Gato',    H: 'Hola',   I: 'Iglesia', J: 'Jugo',
  K: 'Kilo',    L: 'Luna',    M: 'México', N: 'Nube',   'Ñ': 'Ñandú',
  O: 'Oso',     P: 'Papá',    Q: 'Queso',  R: 'Rosa',   S: 'Sol',
  T: 'Taco',    U: 'Uva',     V: 'Vaca',   W: 'Waffle', X: 'Xochimilco',
  Y: 'Yoyo',    Z: 'Zapato'
}, { lang: 'es' });

export default FONETICA_SPANISH_1;

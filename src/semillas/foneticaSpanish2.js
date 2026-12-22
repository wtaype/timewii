// src/semillas/foneticaSpanish2.js — Español 2: nombres latinos claros (E→Ernesto, con tildes reales)
import { crearDiccionario } from './foneticaBase.js';

export const FONETICA_SPANISH_2 = crearDiccionario({
  A: 'Antonio', B: 'Benito',  C: 'Carlos', D: 'Diego',  E: 'Ernesto',
  F: 'Francisco', G: 'Gabriel', H: 'Héctor', I: 'Isabel', J: 'José',
  K: 'Karla',   L: 'Luis',    M: 'María',  N: 'Nancy',  'Ñ': 'Ñoño',
  O: 'Óscar',   P: 'Pedro',   Q: 'Quique', R: 'Ramón',  S: 'Sofía',
  T: 'Tomás',   U: 'Ulises',  V: 'Víctor', W: 'Walter', X: 'Ximena',
  Y: 'Yolanda', Z: 'Zulema'
}, { lang: 'es' });

export default FONETICA_SPANISH_2;

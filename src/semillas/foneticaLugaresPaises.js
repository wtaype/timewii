// src/semillas/foneticaLugaresPaises.js — Países y ciudades del mundo (con alt cine/series opcional)
import { crearDiccionario } from './foneticaBase.js';

export const FONETICA_LUGARES_PAISES = crearDiccionario({
  A: 'Argentina', B: 'Brazil',  C: 'Canada',  D: 'Denmark', E: 'Egypt',
  F: 'France',    G: 'Germany', H: 'Hawaii',  I: 'Italy',   J: 'Japan',
  K: 'Kenya',     L: 'London',  M: 'Mexico',  N: 'Norway',  O: 'Oslo',
  P: 'Peru',      Q: 'Qatar',   R: 'Rome',    S: 'Spain',   T: 'Tokyo',
  U: 'Uruguay',   V: 'Venice',  W: 'Warsaw',  X: ['Xiamen', 'X-Men'],
  Y: 'Yokohama',  Z: ['Zurich', 'Zorro']
});

export default FONETICA_LUGARES_PAISES;

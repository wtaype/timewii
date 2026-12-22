// src/semillas/foneticaBase.js
// 🔤 Base DRY compartida para los 9 diccionarios fonéticos (0 duplicación)
// Regla: nombres de archivo sin tildes/ñ; contenido español con tildes reales para pronunciación natural.

const SONIDOS_EN = {
  A: 'ei', B: 'bi', C: 'si', D: 'di', E: 'i', F: 'ef', G: 'yi', H: 'eich',
  I: 'ai', J: 'yei', K: 'kei', L: 'el', M: 'em', N: 'en', O: 'ou', P: 'pi',
  Q: 'kiu', R: 'ar', S: 'es', T: 'ti', U: 'yu', V: 'vi', W: 'dabliu', X: 'ex',
  Y: 'uai', Z: 'zi'
};

const SONIDOS_ES = {
  A: 'a', B: 'be', C: 'ce', D: 'de', E: 'e', F: 'efe', G: 'ge', H: 'hache',
  I: 'i', J: 'jota', K: 'ka', L: 'ele', M: 'eme', N: 'ene', 'Ñ': 'eñe',
  O: 'o', P: 'pe', Q: 'cu', R: 'erre', S: 'ese', T: 'te', U: 'u', V: 'uve',
  W: 'doble u', X: 'equis', Y: 'ye', Z: 'zeta'
};

export const FONETICA_NUMEROS = {
  '0': { word: 'Zero',  sound: 'siro',  example: '(siro / ou) as Zero' },
  '1': { word: 'One',   sound: 'uan',   example: '(uan) as One' },
  '2': { word: 'Two',   sound: 'tu',    example: '(tu) as Two' },
  '3': { word: 'Three', sound: 'zri',   example: '(zri) as Three' },
  '4': { word: 'Four',  sound: 'for',   example: '(for) as Four' },
  '5': { word: 'Five',  sound: 'faiv',  example: '(faiv) as Five' },
  '6': { word: 'Six',   sound: 'six',   example: '(six) as Six' },
  '7': { word: 'Seven', sound: 'seven', example: '(seven) as Seven' },
  '8': { word: 'Eight', sound: 'eit',   example: '(eit) as Eight' },
  '9': { word: 'Nine',  sound: 'nain',  example: '(nain) as Nine' }
};

export const FONETICA_NUMEROS_ES = {
  '0': { word: 'Cero',   sound: 'cero',   example: 'número cero' },
  '1': { word: 'Uno',    sound: 'uno',    example: 'número uno' },
  '2': { word: 'Dos',    sound: 'dos',    example: 'número dos' },
  '3': { word: 'Tres',   sound: 'tres',   example: 'número tres' },
  '4': { word: 'Cuatro', sound: 'cuatro', example: 'número cuatro' },
  '5': { word: 'Cinco',  sound: 'cinco',  example: 'número cinco' },
  '6': { word: 'Seis',   sound: 'seis',   example: 'número seis' },
  '7': { word: 'Siete',  sound: 'siete',  example: 'número siete' },
  '8': { word: 'Ocho',   sound: 'ocho',   example: 'número ocho' },
  '9': { word: 'Nueve',  sound: 'nueve',  example: 'número nueve' }
};

export const FONETICA_SIMBOLOS = {
  '@': { word: 'At',          sound: 'at',          example: '(at)' },
  '.': { word: 'Dot',         sound: 'dot',         example: '(dot)' },
  '-': { word: 'Dash',        sound: 'dash',        example: '(dash)' },
  '_': { word: 'Underscore',  sound: 'anderskor',   example: '(anderskor)' },
  '/': { word: 'Slash',       sound: 'slach',       example: '(slach)' },
  '\\': { word: 'Backslash',  sound: 'bakslach',    example: '(bakslach)' },
  '+': { word: 'Plus',        sound: 'plas',        example: '(plas)' },
  '#': { word: 'Pound',       sound: 'paund',       example: '(paund)' },
  '$': { word: 'Dollar',      sound: 'dolar',       example: '(dolar)' },
  '%': { word: 'Percent',     sound: 'persent',     example: '(persent)' },
  '&': { word: 'And',         sound: 'and',         example: '(and)' },
  '*': { word: 'Star',        sound: 'star',        example: '(star)' },
  '!': { word: 'Exclamation', sound: 'exklameishon', example: '(exklameishon)' },
  '?': { word: 'Question',    sound: 'kueschon',    example: '(kueschon)' },
  ':': { word: 'Colon',       sound: 'kolon',       example: '(kolon)' },
  ';': { word: 'Semicolon',   sound: 'semikolon',   example: '(semikolon)' },
  ',': { word: 'Comma',       sound: 'koma',        example: '(koma)' },
  '(': { word: 'Open Paren',  sound: 'oupen paren', example: '(oupen paren)' },
  ')': { word: 'Close Paren', sound: 'klous paren', example: '(klous paren)' }
};

const TILDES_MAP = { 'Á': 'A', 'É': 'E', 'Í': 'I', 'Ó': 'O', 'Ú': 'U', 'Ü': 'U' };
export const normalizarClave = (char) => TILDES_MAP[char] || char;

// Convierte un mapa compacto { A: 'Apple' | ['Xenia', 'X-Men'] } en diccionario completo
export function crearDiccionario(palabras, { lang = 'en' } = {}) {
  const es = lang === 'es';
  const sonidos = es ? SONIDOS_ES : SONIDOS_EN;
  const prep = es ? 'de' : 'as';
  const dict = { ...(es ? FONETICA_NUMEROS_ES : FONETICA_NUMEROS), ...FONETICA_SIMBOLOS };

  for (const [letra, val] of Object.entries(palabras)) {
    const [word, alt] = Array.isArray(val) ? val : [val, ''];
    const sound = sonidos[letra] || letra.toLowerCase();
    dict[letra] = {
      word,
      sound,
      example: `(${sound}) ${prep} ${word}`,
      ...(alt ? { alt } : {})
    };
  }
  return dict;
}

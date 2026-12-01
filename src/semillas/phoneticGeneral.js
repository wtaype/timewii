// src/semillas/phoneticGeneral.js
// 🔤 Alfabeto Fonético General Pro + Números 0-9 + Símbolos de Correo y Puntuación
// Palabras claras, comunes y fáciles de pronunciar en llamada

export const PHONETIC_SYMBOLS = {
  '@': { word: 'At',          sound: 'at',          example: '(at)' },
  '.': { word: 'Dot',         sound: 'dot',         example: '(dot)' },
  '-': { word: 'Dash',        sound: 'dash',        example: '(dash)' },
  '_': { word: 'Underscore',  sound: 'ánderskor',   example: '(ánderskor)' },
  '/': { word: 'Slash',       sound: 'slach',       example: '(slach)' },
  '\\': { word: 'Backslash',  sound: 'bakslach',    example: '(bakslach)' },
  '+': { word: 'Plus',        sound: 'plas',        example: '(plas)' },
  '#': { word: 'Pound',       sound: 'paund',       example: '(paund)' },
  '$': { word: 'Dollar',      sound: 'dólar',       example: '(dólar)' },
  '%': { word: 'Percent',     sound: 'persént',     example: '(persént)' },
  '&': { word: 'And',         sound: 'and',         example: '(and)' },
  '*': { word: 'Star',        sound: 'star',        example: '(star)' },
  '!': { word: 'Exclamation', sound: 'exklaméishon', example: '(exklaméishon)' },
  '?': { word: 'Question',    sound: 'kuéschon',    example: '(kuéschon)' },
  ':': { word: 'Colon',       sound: 'kólon',       example: '(kólon)' },
  ';': { word: 'Semicolon',   sound: 'semikólon',   example: '(semikólon)' },
  ',': { word: 'Comma',       sound: 'kóma',        example: '(kóma)' },
  '(': { word: 'Open Paren',  sound: 'óupen paren', example: '(óupen paren)' },
  ')': { word: 'Close Paren', sound: 'klous paren', example: '(klous paren)' }
};

export const PHONETIC_GENERAL = {
  'A': { word: 'Apple',      sound: 'ei',       example: '(ei) as Apple' },
  'B': { word: 'Boy',        sound: 'bi',       example: '(bi) as Boy' },
  'C': { word: 'California', sound: 'si',       example: '(si) as California' },
  'D': { word: 'Dallas',     sound: 'di',       example: '(di) as Dallas' },
  'E': { word: 'Elephant',   sound: 'i',        example: '(i) as Elephant' },
  'F': { word: 'Florida',    sound: 'ef',       example: '(ef) as Florida' },
  'G': { word: 'George',     sound: 'yi',       example: '(yi) as George' },
  'H': { word: 'House',      sound: 'eich',     example: '(eich) as House' },
  'I': { word: 'Indiana',    sound: 'ai',       example: '(ai) as Indiana' },
  'J': { word: 'Jack',       sound: 'yei',      example: '(yei) as Jack' },
  'K': { word: 'Kevin',      sound: 'kei',      example: '(kei) as Kevin' },
  'L': { word: 'Lima',       sound: 'el',       example: '(el) as Lima' },
  'M': { word: 'Mary',       sound: 'em',       example: '(em) as Mary' },
  'N': { word: 'Nancy',      sound: 'en',       example: '(en) as Nancy' },
  'O': { word: 'Ohio',       sound: 'ou',       example: '(ou) as Ohio' },
  'P': { word: 'Payment',    sound: 'pi',       example: '(pi) as Payment' },
  'Q': { word: 'Queen',      sound: 'kiu',      example: '(kiu) as Queen' },
  'R': { word: 'Rose',       sound: 'ar',       example: '(ar) as Rose' },
  'S': { word: 'Sam',        sound: 'es',       example: '(es) as Sam' },
  'T': { word: 'Texas',      sound: 'ti',       example: '(ti) as Texas' },
  'U': { word: 'Utah',       sound: 'yu',       example: '(yu) as Utah' },
  'V': { word: 'Virginia',   sound: 'vi',       example: '(vi) as Virginia' },
  'W': { word: 'Washington', sound: 'dabliu',   example: '(dabliu) as Washington' },
  'X': { word: 'X-Men',      sound: 'ex',       example: '(ex) as X-Men' },
  'Y': { word: 'Yes',        sound: 'uai',      example: '(uai) as Yes' },
  'Z': { word: 'Zebra',      sound: 'zi',       example: '(zi) as Zebra' },
  '0': { word: 'Zero',       sound: 'siro',     example: '(siro / ou) as Zero' },
  '1': { word: 'One',        sound: 'uan',      example: '(uan) as One' },
  '2': { word: 'Two',        sound: 'tu',       example: '(tu) as Two' },
  '3': { word: 'Three',      sound: 'zri',      example: '(zri) as Three' },
  '4': { word: 'Four',       sound: 'for',      example: '(for) as Four' },
  '5': { word: 'Five',       sound: 'faiv',     example: '(faiv) as Five' },
  '6': { word: 'Six',        sound: 'six',      example: '(six) as Six' },
  '7': { word: 'Seven',      sound: 'seven',    example: '(seven) as Seven' },
  '8': { word: 'Eight',      sound: 'eit',      example: '(eit) as Eight' },
  '9': { word: 'Nine',       sound: 'nain',     example: '(nain) as Nine' },
  ...PHONETIC_SYMBOLS
};

export default PHONETIC_GENERAL;

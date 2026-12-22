// src/semillas/vozBanco.js
// 🎙️ Banco amigable de palabras y frases para practicar pronunciación (uso general y educativo)
export const VOZ_BANCO = [
  {
    id: 'sounds',
    lang: 'en',
    labelEs: 'Sonidos difíciles EN',
    labelEn: 'Tricky EN Sounds',
    items: [
      { text: 'Schedule', guide: 'SKE-dyul' },
      { text: 'Recipe', guide: 'RE-si-pi' },
      { text: 'Thorough', guide: 'ZER-ou' },
      { text: 'Comfortable', guide: 'KUMF-ter-bul' },
      { text: 'Thought', guide: 'ZOT' },
      { text: 'Subtle', guide: 'SA-tul' },
      { text: 'Wednesday', guide: 'WENZ-dei' },
      { text: 'Queue', guide: 'KYUU' },
      { text: 'Laughter', guide: 'LAF-ter' },
      { text: 'Whether', guide: 'WE-der' },
      { text: 'Island', guide: 'AI-land' },
      { text: 'Throughout', guide: 'thru-AUT' }
    ]
  },
  {
    id: 'kindness',
    lang: 'en',
    labelEs: 'Amabilidad & Empatía',
    labelEn: 'Kindness & Empathy',
    items: [
      { text: 'How are you doing today?', guide: 'Jau ar yu DU-ing tu-DEI?' },
      { text: 'I am really glad to talk with you.', guide: 'Ai am RI-li glad tu tok wid yu' },
      { text: 'Take your time, there is no rush.', guide: 'Teik yor taim, der iz nou rash' },
      { text: 'That sounds like a wonderful idea!', guide: 'Dat saundz laik a WAN-der-ful ai-DI-a' },
      { text: 'Thank you for being so kind.', guide: 'Zenk yu for BI-ing sou kaind' },
      { text: 'I hope you have a peaceful day.', guide: 'Ai joup yu jav a PIIS-ful dei' }
    ]
  },
  {
    id: 'places',
    lang: 'en',
    labelEs: 'Ciudades & Lugares',
    labelEn: 'Cities & Places',
    items: [
      { text: 'Massachusetts', guide: 'ma-sa-CHU-sets' },
      { text: 'Connecticut', guide: 'ko-NE-ti-kut' },
      { text: 'Phoenix, Arizona', guide: 'FII-niks, a-ri-ZOU-na' },
      { text: 'Raleigh, North Carolina', guide: 'RO-li, norz ke-ro-LAI-na' },
      { text: 'Albuquerque', guide: 'AL-bu-ker-ki' },
      { text: 'Worcester', guide: 'WUS-ter' },
      { text: 'Tucson', guide: 'TUU-son' },
      { text: 'Seattle, Washington', guide: 'si-A-tul, WO-shing-ton' }
    ]
  },
  {
    id: 'spanish',
    lang: 'es',
    labelEs: 'Español claro',
    labelEn: 'Clear Spanish',
    items: [
      { text: 'Qué alegría saludarte hoy', guide: 'Entonación cálida y natural' },
      { text: 'Con mucho gusto te escucho', guide: 'Pausa suave entre palabras' },
      { text: 'Año, niño, mañana y español', guide: 'Sonido limpio de la ñ' },
      { text: 'Perro, ferrocarril y carretera', guide: 'Vibración firme de rr' },
      { text: 'Gracias por tu tiempo y cariño', guide: 'Ritmo sereno y amable' },
      { text: 'Cuídate mucho, te mando un abrazo', guide: 'Tilde clara y cercanía' }
    ]
  }
];

export const VOZ_SAMPLE_EN =
  'Hello, my friend. God loves you; be strong and courageous. Have a merry Christmas and a happy New Year.';

export const VOZ_SAMPLE_ES =
  'Hola, amigo mío. Dios te ama; sé fuerte y valiente. Que tengas una feliz Navidad y un próspero Año Nuevo.';

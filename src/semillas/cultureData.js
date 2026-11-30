// src/semillas/cultureData.js
// 🇵🇪 vs 🇺🇸 Cultura, Feriados y Calendario Laboral Comparativo (EE.UU. vs Perú · ES + EN)

export const HOLIDAYS_COMPARISON_DATA = [
  {
    mesNum: 1, mesNombre: 'Enero', dia: 1,
    fechaDisplay: '01 Ene', fechaDisplayEn: 'Jan 01',
    feriadoUsa: 'New Year’s Day',
    feriadoPeru: 'Año Nuevo', feriadoPeruEn: 'New Year’s Day',
    seTrabaja: 'ambos_descanso',
    estadoLaboral: '🔴 Descanso Total',
    impactoDetalle: 'Líneas cerradas en EE.UU. y feriado en Perú. Día libre general.',
    impactoDetalleEn: 'US lines closed and Peru national holiday. Universal day off.',
    notaTurista: 'Concierto de año nuevo y resoluciones vs uvas y ropa amarilla.',
    notaTuristaEn: 'Times Square ball drop & resolutions vs 12 lucky grapes & yellow outfits.'
  },
  {
    mesNum: 1, mesNombre: 'Enero', dia: 19,
    fechaDisplay: '19 Ene (3er Lun)', fechaDisplayEn: '3rd Mon of Jan',
    feriadoUsa: 'Martin Luther King Jr. Day',
    feriadoPeru: 'Día laborable normal', feriadoPeruEn: 'Regular workday',
    seTrabaja: 'usa_libre',
    estadoLaboral: '🟢 Día Libre USA',
    impactoDetalle: 'Líneas en EE.UU. cerradas o volumen mínimo por feriado federal.',
    impactoDetalleEn: 'US lines closed or minimal call volume due to federal holiday.',
    notaTurista: 'Homenaje a los derechos civiles y voluntariado nacional en EE.UU.',
    notaTuristaEn: 'Honors civil rights heritage with a national day of service.'
  },
  {
    mesNum: 2, mesNombre: 'Febrero', dia: 16,
    fechaDisplay: '16 Feb (3er Lun)', fechaDisplayEn: '3rd Mon of Feb',
    feriadoUsa: 'Presidents’ Day',
    feriadoPeru: 'Día laborable normal', feriadoPeruEn: 'Regular workday',
    seTrabaja: 'usa_libre',
    estadoLaboral: '🟢 Día Libre / Bajo Flujo',
    impactoDetalle: 'Bancos y entes federales en EE.UU. cierran; llamadas muy bajas.',
    impactoDetalleEn: 'US banks and federal offices close; very low call traffic.',
    notaTurista: 'Fin de semana largo con ofertas de compras de invierno.',
    notaTuristaEn: 'Long weekend known for major retail winter sales.'
  },
  {
    mesNum: 4, mesNombre: 'Abril', dia: 2,
    fechaDisplay: '02-03 Abr', fechaDisplayEn: 'Holy Thu & Fri',
    feriadoUsa: 'Días laborables normales', feriadoUsaEn: 'Regular workdays',
    feriadoPeru: 'Jueves y Viernes Santo', feriadoPeruEn: 'Maundy Thursday & Good Friday',
    seTrabaja: 'peru_trabaja',
    estadoLaboral: '🟡 SÍ se trabaja para EE.UU.',
    impactoDetalle: 'EE.UU. opera con normalidad total. Asesor en Perú labora (pago feriado).',
    impactoDetalleEn: 'US operates normally. Peru agents work their shift (holiday pay rate).',
    notaTurista: 'En Perú viajan a Ayacucho o comen pescado; en EE.UU. es día regular.',
    notaTuristaEn: 'Peru honors Holy Week traditions; regular business days in the US.'
  },
  {
    mesNum: 5, mesNombre: 'Mayo', dia: 1,
    fechaDisplay: '01 May', fechaDisplayEn: 'May 01',
    feriadoUsa: 'Día laborable normal', feriadoUsaEn: 'Regular workday',
    feriadoPeru: 'Día del Trabajo', feriadoPeruEn: 'International Workers’ Day',
    seTrabaja: 'peru_trabaja',
    estadoLaboral: '🟡 SÍ se trabaja para EE.UU.',
    impactoDetalle: 'En EE.UU. el día del trabajo es en septiembre. Turno habitual.',
    impactoDetalleEn: 'US Labor Day is in September. Normal US shift.',
    notaTurista: 'EE.UU. no celebra el 1 de mayo; jornada productiva estándar.',
    notaTuristaEn: 'The US does not observe May 1st; standard workday.'
  },
  {
    mesNum: 5, mesNombre: 'Mayo', dia: 25,
    fechaDisplay: '25 May (Últ Lun)', fechaDisplayEn: 'Last Mon of May',
    feriadoUsa: 'Memorial Day',
    feriadoPeru: 'Día laborable normal', feriadoPeruEn: 'Regular workday',
    seTrabaja: 'usa_libre',
    estadoLaboral: '🟢 Día Libre USA',
    impactoDetalle: 'Inicio no oficial del verano en EE.UU.; la mayoría de campañas descansan.',
    impactoDetalleEn: 'Unofficial start of US summer; most campaigns are off.',
    notaTurista: 'Parrilladas ("cookouts") familiares y apertura de piscinas.',
    notaTuristaEn: 'Family cookouts, parades, and pool season kickoff.'
  },
  {
    mesNum: 6, mesNombre: 'Junio', dia: 7,
    fechaDisplay: '07 Jun', fechaDisplayEn: 'Jun 07',
    feriadoUsa: 'Día laborable normal', feriadoUsaEn: 'Regular workday',
    feriadoPeru: 'Día de la Bandera', feriadoPeruEn: 'Flag Day (Peru)',
    seTrabaja: 'peru_trabaja',
    estadoLaboral: '🟡 SÍ se trabaja para EE.UU.',
    impactoDetalle: 'Feriado nacional en Perú. Operaciones hacia EE.UU. activas.',
    impactoDetalleEn: 'Peru national holiday. US-facing operations remain active.',
    notaTurista: 'Ceremonia de juramento a la bandera en Perú; en EE.UU. día común.',
    notaTuristaEn: 'Flag oath ceremony in Peru; regular business day in the US.'
  },
  {
    mesNum: 6, mesNombre: 'Junio', dia: 19,
    fechaDisplay: '19 Jun', fechaDisplayEn: 'Jun 19',
    feriadoUsa: 'Juneteenth',
    feriadoPeru: 'Día laborable normal', feriadoPeruEn: 'Regular workday',
    seTrabaja: 'usa_libre',
    estadoLaboral: '🟢 Día Libre USA',
    impactoDetalle: 'Feriado federal por la emancipación. Cierre bancario e institucional.',
    impactoDetalleEn: 'US federal emancipation holiday. Banks and offices closed.',
    notaTurista: 'Festivales comunitarios de música, cultura y libertad en EE.UU.',
    notaTuristaEn: 'Community music, heritage, and freedom festivals across the US.'
  },
  {
    mesNum: 6, mesNombre: 'Junio', dia: 29,
    fechaDisplay: '29 Jun', fechaDisplayEn: 'Jun 29',
    feriadoUsa: 'Día laborable normal', feriadoUsaEn: 'Regular workday',
    feriadoPeru: 'San Pedro y San Pablo', feriadoPeruEn: 'Saint Peter & Saint Paul',
    seTrabaja: 'peru_trabaja',
    estadoLaboral: '🟡 SÍ se trabaja para EE.UU.',
    impactoDetalle: 'Feriado costero en Perú; EE.UU. tiene jornada laboral regular.',
    impactoDetalleEn: 'Coastal holiday in Peru; regular business day in the US.',
    notaTurista: 'Procesión marítima de pescadores en Chorrillos / Callao.',
    notaTuristaEn: 'Traditional fishermen boat processions in Lima & Callao.'
  },
  {
    mesNum: 7, mesNombre: 'Julio', dia: 4,
    fechaDisplay: '04 Jul', fechaDisplayEn: 'Jul 04',
    feriadoUsa: 'Independence Day (4th of July)',
    feriadoPeru: 'Día laborable normal', feriadoPeruEn: 'Regular workday',
    seTrabaja: 'usa_libre',
    estadoLaboral: '🟢 Día Libre USA',
    impactoDetalle: 'Máxima fiesta nacional en EE.UU.; operaciones remotas cerradas.',
    impactoDetalleEn: 'Major US national holiday; remote campaigns closed.',
    notaTurista: 'Fuegos artificiales espectaculares, picnics al aire libre y desfiles.',
    notaTuristaEn: 'Big fireworks, backyard BBQs, and Independence parades.'
  },
  {
    mesNum: 7, mesNombre: 'Julio', dia: 23,
    fechaDisplay: '23 Jul', fechaDisplayEn: 'Jul 23',
    feriadoUsa: 'Día laborable normal', feriadoUsaEn: 'Regular workday',
    feriadoPeru: 'Día de la FAP (Quiñones)', feriadoPeruEn: 'Peruvian Air Force Day',
    seTrabaja: 'peru_trabaja',
    estadoLaboral: '🟡 SÍ se trabaja para EE.UU.',
    impactoDetalle: 'Feriado en Perú; clientes en EE.UU. llaman con normalidad.',
    impactoDetalleEn: 'Holiday in Peru; regular US customer call volume.',
    notaTurista: 'Homenaje al héroe José Abelardo Quiñones en Perú.',
    notaTuristaEn: 'Tribute to aviation hero José Abelardo Quiñones in Peru.'
  },
  {
    mesNum: 7, mesNombre: 'Julio', dia: 28,
    fechaDisplay: '28-29 Jul', fechaDisplayEn: 'Jul 28-29',
    feriadoUsa: 'Días laborables normales', feriadoUsaEn: 'Regular workdays',
    feriadoPeru: 'Fiestas Patrias de Perú', feriadoPeruEn: 'Peru Independence Days',
    seTrabaja: 'peru_trabaja',
    estadoLaboral: '🟡 SÍ se trabaja para EE.UU.',
    impactoDetalle: 'Días cumbre en Perú. Se trabaja en campañas americanas con pago de feriado.',
    impactoDetalleEn: 'Peru’s main national celebration. US shifts stay active (holiday pay).',
    notaTurista: 'Mensaje a la nación, parada militar y comida criolla en Perú.',
    notaTuristaEn: 'Presidential address, military parade, and traditional Peruvian dishes.'
  },
  {
    mesNum: 8, mesNombre: 'Agosto', dia: 6,
    fechaDisplay: '06 Ago', fechaDisplayEn: 'Aug 06',
    feriadoUsa: 'Día laborable normal', feriadoUsaEn: 'Regular workday',
    feriadoPeru: 'Batalla de Junín', feriadoPeruEn: 'Battle of Junín',
    seTrabaja: 'peru_trabaja',
    estadoLaboral: '🟡 SÍ se trabaja para EE.UU.',
    impactoDetalle: 'Feriado oficial en Perú. Clientes de EE.UU. con flujo normal.',
    impactoDetalleEn: 'Official holiday in Peru; regular US call volume.',
    notaTurista: 'Conmemoración patriótica de la gesta libertaria de 1824.',
    notaTuristaEn: 'Commemorating the historic 1824 independence victory.'
  },
  {
    mesNum: 8, mesNombre: 'Agosto', dia: 30,
    fechaDisplay: '30 Ago', fechaDisplayEn: 'Aug 30',
    feriadoUsa: 'Día laborable normal', feriadoUsaEn: 'Regular workday',
    feriadoPeru: 'Santa Rosa de Lima', feriadoPeruEn: 'Saint Rose of Lima',
    seTrabaja: 'peru_trabaja',
    estadoLaboral: '🟡 SÍ se trabaja para EE.UU.',
    impactoDetalle: 'Feriado religioso en Perú; EE.UU. opera en jornada estándar.',
    impactoDetalleEn: 'Religious holiday in Peru; standard workday in the US.',
    notaTurista: 'Cartas en el Pozo de los Deseos en el centro de Lima.',
    notaTuristaEn: 'Letters dropped at the Wishing Well sanctuary in historic Lima.'
  },
  {
    mesNum: 9, mesNombre: 'Septiembre', dia: 7,
    fechaDisplay: '07 Sep (1er Lun)', fechaDisplayEn: '1st Mon of Sep',
    feriadoUsa: 'Labor Day',
    feriadoPeru: 'Día laborable normal', feriadoPeruEn: 'Regular workday',
    seTrabaja: 'usa_libre',
    estadoLaboral: '🟢 Día Libre USA',
    impactoDetalle: 'Día del Trabajo oficial en EE.UU. Líneas cerradas.',
    impactoDetalleEn: 'Official US Labor Day. Support lines closed.',
    notaTurista: 'Último viaje de verano antes del año escolar americano.',
    notaTuristaEn: 'Last summer getaway before the US school year ramps up.'
  },
  {
    mesNum: 10, mesNombre: 'Octubre', dia: 8,
    fechaDisplay: '08 Oct', fechaDisplayEn: 'Oct 08',
    feriadoUsa: 'Día laborable normal', feriadoUsaEn: 'Regular workday',
    feriadoPeru: 'Combate de Angamos', feriadoPeruEn: 'Battle of Angamos',
    seTrabaja: 'peru_trabaja',
    estadoLaboral: '🟡 SÍ se trabaja para EE.UU.',
    impactoDetalle: 'Feriado en Perú en honor a Miguel Grau. EE.UU. atiende normalmente.',
    impactoDetalleEn: 'Peru holiday honoring Admiral Miguel Grau; US operates normally.',
    notaTurista: 'Homenaje al Caballero de los Mares en la costa peruana.',
    notaTuristaEn: 'Honoring the "Knight of the Seas" along the Peruvian coast.'
  },
  {
    mesNum: 10, mesNombre: 'Octubre', dia: 12,
    fechaDisplay: '12 Oct (2do Lun)', fechaDisplayEn: '2nd Mon of Oct',
    feriadoUsa: 'Columbus Day / Indigenous Day',
    feriadoPeru: 'Día laborable normal', feriadoPeruEn: 'Regular workday',
    seTrabaja: 'usa_libre',
    estadoLaboral: '🟢 Día Libre / Bajo Flujo',
    impactoDetalle: 'Feriado bancario federal en EE.UU.; llamadas reducidas.',
    impactoDetalleEn: 'US federal banking holiday; reduced call volume.',
    notaTurista: 'Reconocimiento cultural y fin de semana de compras en EE.UU.',
    notaTuristaEn: 'Cultural recognition and long weekend sales in the US.'
  },
  {
    mesNum: 10, mesNombre: 'Octubre', dia: 31,
    fechaDisplay: '31 Oct', fechaDisplayEn: 'Oct 31',
    feriadoUsa: 'Halloween (Festivo)', feriadoUsaEn: 'Halloween (Festive)',
    feriadoPeru: 'Canción Criolla (Festivo)', feriadoPeruEn: 'Creole Music Day (Festive)',
    seTrabaja: 'peru_trabaja',
    estadoLaboral: '⚪ Se trabaja en Ambos',
    impactoDetalle: 'Día laborable en ambos países, pero con ambiente festivo en la noche.',
    impactoDetalleEn: 'Workday in both countries with lively evening celebrations.',
    notaTurista: 'Dulces y disfraces ("Trick or Treat") vs peñas criollas con cajón y guitarra.',
    notaTuristaEn: 'Costumes & trick-or-treating vs traditional Peruvian peñas with cajón.'
  },
  {
    mesNum: 11, mesNombre: 'Noviembre', dia: 1,
    fechaDisplay: '01 Nov', fechaDisplayEn: 'Nov 01',
    feriadoUsa: 'Día laborable normal', feriadoUsaEn: 'Regular workday',
    feriadoPeru: 'Día de Todos los Santos', feriadoPeruEn: 'All Saints’ Day',
    seTrabaja: 'peru_trabaja',
    estadoLaboral: '🟡 SÍ se trabaja para EE.UU.',
    impactoDetalle: 'Feriado tradicional en Perú. En EE.UU. es día hábil común.',
    impactoDetalleEn: 'Traditional holiday in Peru; regular business day in the US.',
    notaTurista: 'Visitas a cementerios y pan wawa en Perú.',
    notaTuristaEn: 'Family cemetery visits and traditional tantawawa bread in Peru.'
  },
  {
    mesNum: 11, mesNombre: 'Noviembre', dia: 11,
    fechaDisplay: '11 Nov', fechaDisplayEn: 'Nov 11',
    feriadoUsa: 'Veterans Day',
    feriadoPeru: 'Día laborable normal', feriadoPeruEn: 'Regular workday',
    seTrabaja: 'usa_libre',
    estadoLaboral: '🟢 Día Libre / Flujo Bajo',
    impactoDetalle: 'Feriado federal para honrar a los veteranos militares en EE.UU.',
    impactoDetalleEn: 'US federal holiday honoring military veterans.',
    notaTurista: 'Desfiles y minutos de silencio solemnes a las 11:00 AM.',
    notaTuristaEn: 'Parades and solemn moments of silence at 11:00 AM.'
  },
  {
    mesNum: 11, mesNombre: 'Noviembre', dia: 26,
    fechaDisplay: '26 Nov (4to Jue)', fechaDisplayEn: '4th Thu of Nov',
    feriadoUsa: 'Thanksgiving Day',
    feriadoPeru: 'Día laborable normal', feriadoPeruEn: 'Regular workday',
    seTrabaja: 'usa_libre',
    estadoLaboral: '🟢 Día Libre Total USA',
    impactoDetalle: 'La fiesta más grande de EE.UU. Cierre absoluto de operaciones.',
    impactoDetalleEn: 'Biggest family holiday in the US. Full closure of US operations.',
    notaTurista: 'Cena familiar con pavo relleno, pastel de calabaza y fútbol americano.',
    notaTuristaEn: 'Roast turkey dinner, pumpkin pie, and NFL football games.'
  },
  {
    mesNum: 11, mesNombre: 'Noviembre', dia: 27,
    fechaDisplay: '27 Nov', fechaDisplayEn: 'Day after Thanksgiving',
    feriadoUsa: 'Black Friday',
    feriadoPeru: 'Día laborable normal', feriadoPeruEn: 'Regular workday',
    seTrabaja: 'peru_trabaja',
    estadoLaboral: '⚪ Súper Flujo en EE.UU.',
    impactoDetalle: 'Día de ventas comerciales masivas en EE.UU. Alto flujo de consultas.',
    impactoDetalleEn: 'Massive US retail shopping day; heavy support call volume.',
    notaTurista: 'Colas en tiendas desde la madrugada y compras online.',
    notaTuristaEn: 'Early-morning store lines and huge online shopping deals.'
  },
  {
    mesNum: 12, mesNombre: 'Diciembre', dia: 8,
    fechaDisplay: '08 Dic', fechaDisplayEn: 'Dec 08',
    feriadoUsa: 'Día laborable normal', feriadoUsaEn: 'Regular workday',
    feriadoPeru: 'Inmaculada Concepción', feriadoPeruEn: 'Immaculate Conception',
    seTrabaja: 'peru_trabaja',
    estadoLaboral: '🟡 SÍ se trabaja para EE.UU.',
    impactoDetalle: 'Feriado religioso en Perú. En EE.UU. continúan compras navideñas.',
    impactoDetalleEn: 'Religious holiday in Peru; US holiday shopping stays busy.',
    notaTurista: 'Primera comunión en Perú; en EE.UU. temporada alta de envíos.',
    notaTuristaEn: 'First communions in Peru; peak holiday shipping season in the US.'
  },
  {
    mesNum: 12, mesNombre: 'Diciembre', dia: 9,
    fechaDisplay: '09 Dic', fechaDisplayEn: 'Dec 09',
    feriadoUsa: 'Día laborable normal', feriadoUsaEn: 'Regular workday',
    feriadoPeru: 'Batalla de Ayacucho', feriadoPeruEn: 'Battle of Ayacucho',
    seTrabaja: 'peru_trabaja',
    estadoLaboral: '🟡 SÍ se trabaja para EE.UU.',
    impactoDetalle: 'Feriado nacional peruano; EE.UU. opera en jornada completa.',
    impactoDetalleEn: 'Peru national holiday; full US operating hours.',
    notaTurista: 'Homenaje en la Pampa de la Quinua en Ayacucho.',
    notaTuristaEn: 'Commemoration at Pampa de la Quinua in Ayacucho.'
  },
  {
    mesNum: 12, mesNombre: 'Diciembre', dia: 25,
    fechaDisplay: '25 Dic', fechaDisplayEn: 'Dec 25',
    feriadoUsa: 'Christmas Day',
    feriadoPeru: 'Navidad', feriadoPeruEn: 'Christmas Day',
    seTrabaja: 'ambos_descanso',
    estadoLaboral: '🔴 Descanso Total',
    impactoDetalle: 'Cierre total en ambos países. Día libre universal.',
    impactoDetalleEn: 'Complete closure in both countries. Universal day off.',
    notaTurista: 'Regalos bajo el árbol en la mañana vs cena y panetón a medianoche.',
    notaTuristaEn: 'Morning presents under the tree vs midnight dinner and panettone.'
  }
];

export const CULTURE_COMPARISON_DATA = [
  {
    aspecto: 'Propinas (Tipping)', aspectoEn: 'Tipping Culture',
    icon: 'fa-receipt',
    usa: '18% a 20% habitual en mesa. Casi obligatorio en servicios personales.',
    usaEn: '18% to 20% standard at sit-down dining and personal services.',
    peru: '10% voluntario en restaurantes; no se acostumbra en taxis ni cafeterías.',
    peruEn: 'Optional 10% at restaurants; uncommon in taxis or coffee shops.',
    diferencia: 'En EE.UU. los meseros dependen de la propina como sueldo base.',
    diferenciaEn: 'In the US, servers rely heavily on tips as part of base wages.'
  },
  {
    aspecto: 'Puntualidad', aspectoEn: 'Punctuality',
    icon: 'fa-stopwatch',
    usa: 'Llegar 5 min antes es puntual ("On time is 5 minutes early").',
    usaEn: '"On time is 5 minutes early" — strict adherence to schedules.',
    peru: 'La famosa "hora peruana": margen de 15 a 30 minutos de tolerancia social.',
    peruEn: 'Casual social buffer of 15–30 minutes ("hora peruana").',
    diferencia: 'En EE.UU. "Time is money"; llegar 1 minuto tarde se siente como falta de respeto.',
    diferenciaEn: 'In US culture, "time is money"; even 1–2 min late feels disrespectful.'
  },
  {
    aspecto: 'Formato de Fechas', aspectoEn: 'Date Formatting',
    icon: 'fa-calendar-days',
    usa: 'Mes / Día / Año (ej. 07/04/2026 es 4 de julio).',
    usaEn: 'Month / Day / Year (e.g. 07/04/2026 is July 4th).',
    peru: 'Día / Mes / Año (ej. 04/07/2026).',
    peruEn: 'Day / Month / Year (e.g. 04/07/2026 is July 4th).',
    diferencia: '¡Cuidado con los primeros 12 días del mes! 03/05 en USA es 5 de marzo.',
    diferenciaEn: 'Watch the first 12 days of any month: 03/05 in the US means March 5.'
  },
  {
    aspecto: 'Unidades de Medida', aspectoEn: 'Measurement Units',
    icon: 'fa-ruler-combined',
    usa: 'Millas (distancia), Libras (peso), Fahrenheit (clima), Galones (gasolina).',
    usaEn: 'Miles, Pounds (lbs), Fahrenheit (°F), and Gallons (Imperial/US).',
    peru: 'Kilómetros, Kilogramos, Celsius, Litros (Sistema Métrico).',
    peruEn: 'Kilometers, Kilograms, Celsius (°C), and Liters (Metric system).',
    diferencia: '75°F es un día templado agradable (~24°C), no calor extremo.',
    diferenciaEn: '75°F feels like a pleasant warm day (~24°C), not extreme heat.'
  },
  {
    aspecto: 'Voltaje y Enchufes', aspectoEn: 'Voltage & Plugs',
    icon: 'fa-plug',
    usa: '110V - 120V con dos clavijas planas paralelas (Tipo A/B).',
    usaEn: '110V–120V with two flat parallel prongs (Type A/B).',
    peru: '220V que acepta espigas planas y redondas (Tipo A/B/C).',
    peruEn: '220V accepting both flat and round prongs (Type A/B/C).',
    diferencia: 'Conectar un artefacto de 110V a 220V de Perú sin transformador lo quema.',
    diferenciaEn: 'Plugging a 110V-only device into 220V without a converter burns it.'
  },
  {
    aspecto: 'Espacio Personal', aspectoEn: 'Personal Space',
    icon: 'fa-people-arrows',
    usa: 'Burbuja de 1 metro. Si te acercas dicen "Excuse me". Saludo con la mano.',
    usaEn: '~3 ft personal bubble. "Excuse me" if close; handshakes or waves.',
    peru: 'Mayor cercanía física. Saludo común con beso en la mejilla o abrazo.',
    peruEn: 'Warmer physical proximity; cheek kiss or hug greetings among peers.',
    diferencia: 'En EE.UU. valoran mucho su espacio físico y la privacidad corporal.',
    diferenciaEn: 'Personal physical space and boundaries are strongly valued in the US.'
  },
  {
    aspecto: 'Forma de Pago', aspectoEn: 'Payment Methods',
    icon: 'fa-credit-card',
    usa: 'Tarjeta de crédito o Apple Pay para todo (incluso $1 en un chicle).',
    usaEn: 'Credit/debit cards & Apple Pay everywhere—even for a $1 snack.',
    peru: 'Efectivo en bodegas y transporte; Yape / Plin muy populares.',
    peruEn: 'Cash at small shops/transit plus widespread QR wallets (Yape/Plin).',
    diferencia: 'Muchos locales en EE.UU. son "Cashless" (no reciben billetes en efectivo).',
    diferenciaEn: 'Many US venues are completely cashless and card-only.'
  },
  {
    aspecto: 'Impuestos en Compras', aspectoEn: 'Sales Tax on Purchases',
    icon: 'fa-percent',
    usa: 'El precio en etiqueta NO incluye impuestos; el Sales Tax se añade en caja.',
    usaEn: 'Shelf tags exclude tax; state Sales Tax is added at checkout.',
    peru: 'El precio en vitrina siempre incluye el IGV (18%).',
    peruEn: 'Displayed prices always include the 18% VAT (IGV).',
    diferencia: 'Si ves un café a $4.00, al cobrarte pagarás $4.35 según el estado.',
    diferenciaEn: 'A $4.00 coffee on the menu rings up around ~$4.35 at the register.'
  },
  {
    aspecto: 'Café y Comida Rápida', aspectoEn: 'Coffee & Quick Meals',
    icon: 'fa-mug-hot',
    usa: 'Vaso gigante de café para llevar (Takeout) y ordenar desde el carro (Drive-thru).',
    usaEn: 'Large takeout coffees, drive-thrus, and meals eaten on the go.',
    peru: 'Café sentado en la mesa; el tradicional "menú del día" con sopa y segundo.',
    peruEn: 'Sit-down meals and the classic "menú del día" with soup & main.',
    diferencia: 'Los americanos comen mientras caminan o manejan; en Perú se hace sobremesa.',
    diferenciaEn: 'On-the-go dining is common in the US vs unhurried table conversation.'
  }
];

export const IDIOMS_PERU_DATA = [
  {
    slangUsa: 'Piece of cake',
    fonetica: '(pis of keik)',
    jergaPeru: '¡Papayita! / Al toque',
    significado: 'Algo muy fácil de hacer', significadoEn: 'Very easy to do',
    contextoTurista: 'Cuando una tarea o trámite no requiere esfuerzo.',
    contextoTuristaEn: 'When a task or process takes almost zero effort.'
  },
  {
    slangUsa: 'Under the weather',
    fonetica: '(ánder de uéder)',
    jergaPeru: 'Achantado / Apitufado',
    significado: 'Sentirse mal o resfriado', significadoEn: 'Feeling sick or unwell',
    contextoTurista: 'Estar desganado por inicio de gripe o malestar corporal.',
    contextoTuristaEn: 'Feeling low energy due to a mild cold or illness.'
  },
  {
    slangUsa: 'Hit the ground running',
    fonetica: '(jit de graund raning)',
    jergaPeru: 'Arrancar con todo / Estar pilas',
    significado: 'Empezar con máxima energía', significadoEn: 'Start fast at full speed',
    contextoTurista: 'Llegar a un trabajo o proyecto y avanzar de inmediato.',
    contextoTuristaEn: 'Starting a shift or project and making immediate progress.'
  },
  {
    slangUsa: 'Call it a day',
    fonetica: '(kol it ei dei)',
    jergaPeru: 'Chapa tus cosas / Chau turno',
    significado: 'Terminar la jornada laboral', significadoEn: 'Wrap up work for the day',
    contextoTurista: 'Hora de apagar la computadora e irse a descansar.',
    contextoTuristaEn: 'Time to log off and rest after a productive shift.'
  },
  {
    slangUsa: 'Bite the bullet',
    fonetica: '(bait de búlet)',
    jergaPeru: 'Apechugar / Poner el pecho',
    significado: 'Afrontar una situación difícil', significadoEn: 'Face something tough bravely',
    contextoTurista: 'Tomar valor para hacer algo incómodo pero necesario.',
    contextoTuristaEn: 'Mustering courage to tackle an unpleasant but necessary task.'
  },
  {
    slangUsa: 'Rain check',
    fonetica: '(rein chek)',
    jergaPeru: 'Para la próxima / Te la debo',
    significado: 'Posponer una invitación', significadoEn: 'Reschedule for later',
    contextoTurista: 'Aceptar la salida pero para otra ocasión más conveniente.',
    contextoTuristaEn: 'Politely postponing plans to another day.'
  },
  {
    slangUsa: 'Break a leg',
    fonetica: '(breik ei leg)',
    jergaPeru: '¡Rómpela! / Buena suerte',
    significado: 'Deseo de éxito en un reto', significadoEn: 'Good luck wish',
    contextoTurista: 'Superstición teatral americana: desear buena suerte diciendo lo contrario.',
    contextoTuristaEn: 'Classic theater idiom to wish someone great success.'
  },
  {
    slangUsa: 'Spill the beans',
    fonetica: '(spil de bins)',
    jergaPeru: 'Soltar la sopa / Cantar todo',
    significado: 'Revelar un secreto', significadoEn: 'Reveal a secret',
    contextoTurista: 'Contar lo que todos estaban esperando saber.',
    contextoTuristaEn: 'Letting out information everyone was eager to hear.'
  },
  {
    slangUsa: 'Back to square one',
    fonetica: '(bak tu skwer wan)',
    jergaPeru: 'Volver a fojas cero',
    significado: 'Empezar de nuevo desde cero', significadoEn: 'Start all over again',
    contextoTurista: 'Cuando un plan falló y toca reiniciar el proceso.',
    contextoTuristaEn: 'When an approach fails and you restart from the beginning.'
  },
  {
    slangUsa: 'Cost an arm and a leg',
    fonetica: '(kost an arm and a leg)',
    jergaPeru: 'Cuesta un ojo de la cara',
    significado: 'Extremadamente caro', significadoEn: 'Extremely expensive',
    contextoTurista: 'Precios inflados en zonas turísticas o productos de lujo.',
    contextoTuristaEn: 'Steep prices in tourist hotspots or luxury purchases.'
  },
  {
    slangUsa: 'Cut corners',
    fonetica: '(kat córners)',
    jergaPeru: 'Hacerlo a la champa',
    significado: 'Hacer las cosas a medias', significadoEn: 'Take shortcuts / rush quality',
    contextoTurista: 'Tomar atajos que terminan perjudicando la calidad.',
    contextoTuristaEn: 'Skipping steps in a way that hurts final quality.'
  },
  {
    slangUsa: 'On the same page',
    fonetica: '(on de seim peich)',
    jergaPeru: 'En la misma sintonía',
    significado: 'Estar de mutuo acuerdo', significadoEn: 'Completely aligned',
    contextoTurista: 'Sincronizados en una idea sin malentendidos.',
    contextoTuristaEn: 'Sharing the exact same understanding without confusion.'
  }
];

export const REGIONS_PERU_DATA = [
  {
    regionUsa: 'Noreste (Costa Este)', regionUsaEn: 'Northeast (East Coast)',
    estados: 'NY, NJ, MA, PA, CT, Boston, Filadelfia', estadosEn: 'NY, NJ, MA, PA, CT, Boston, Philadelphia',
    estiloVida: 'Rápido, ejecutivo, directo y acelerado. Caminan rápido y van al grano.',
    estiloVidaEn: 'Fast-paced, direct, corporate hustle. Quick walkers who get straight to the point.',
    equivalentePeru: 'Lima Ejecutiva (San Isidro / Miraflores / Centro Financiero)',
    equivalentePeruEn: 'Corporate Lima (San Isidro / Miraflores financial district)',
    detalleTurista: 'Gente siempre con prisa, café grande en mano y cero rodeos en la conversación.',
    detalleTuristaEn: 'Always on the move, large coffee in hand, brisk and direct small talk.'
  },
  {
    regionUsa: 'El Sur (The South)', regionUsaEn: 'The American South',
    estados: 'TX, FL, GA, NC, SC, TN, Miami, Atlanta, Dallas',
    estiloVida: 'Cálido, hospitalario ("Southern Hospitality"), parrilladas BBQ y trato muy educado.',
    estiloVidaEn: 'Warm, polite ("Southern Hospitality"), BBQ cookouts, and friendly conversation.',
    equivalentePeru: 'Norte Peruano (Piura / Chiclayo / Trujillo: cálidos, alegres y hospitalarios)',
    equivalentePeruEn: 'Northern Peru (Piura / Chiclayo / Trujillo: warm and welcoming)',
    detalleTurista: 'Uso tradicional de "Sir" y "Ma’am"; comen abundante y aprecian la charla amable.',
    detalleTuristaEn: 'Traditional use of "Sir" & "Ma’am", generous portions, and unhurried warmth.'
  },
  {
    regionUsa: 'Medio Oeste (Midwest)', regionUsaEn: 'The Midwest',
    estados: 'IL, OH, MI, IN, WI, MN, Chicago, Cleveland',
    estiloVida: 'Gente pacífica, servicial ("Midwest Nice"), campos de maíz, lagos y nieve.',
    estiloVidaEn: 'Calm, helpful ("Midwest Nice"), prairies, Great Lakes, and snowy winters.',
    equivalentePeru: 'Sierra Central / Arequipa (amables, trabajadores, tono calmado y acogedor)',
    equivalentePeruEn: 'Central Andes / Arequipa (hardworking, calm, polite, hospitable)',
    detalleTurista: 'Te saludan en la calle sin conocerte; clima frío en invierno pero gente muy hogareña.',
    detalleTuristaEn: 'Strangers greet you warmly; brisk winters balanced by cozy hospitality.'
  },
  {
    regionUsa: 'Costa Oeste (West Coast)', regionUsaEn: 'The West Coast',
    estados: 'CA, WA, OR, NV, Los Angeles, San Francisco, Seattle',
    estiloVida: 'Relajado, innovador, amante del café, playa, vida fitness y tecnología.',
    estiloVidaEn: 'Laid-back, tech-driven, coffee culture, beaches, and active outdoor living.',
    equivalentePeru: 'Barranco Bohemio / Costa Verde / Tarapoto relajado y natural',
    equivalentePeruEn: 'Bohemian Barranco / Costa Verde / laid-back outdoor lifestyle',
    detalleTurista: 'Visten casual incluso para trabajar (jeans y zapatillas); muy ecologistas y open-minded.',
    detalleTuristaEn: 'Casual work attire, eco-conscious mindset, and relaxed open attitude.'
  }
];

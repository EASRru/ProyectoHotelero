import { PrismaClient } from '@prisma/client'
import { hashPassword } from '../src/lib/password.js'

const prisma = new PrismaClient()

/**
 * Fotografías reales de La Paz y Bolivia (Wikimedia Commons).
 * Se usan versiones de 1920 px para que el catálogo cargue con buena calidad.
 */
const photo = {
  islaDelSolHikers:
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e1/Hikers_on_Isla_de_Sol%2C_Lake_Titicaca.jpg/1920px-Hikers_on_Isla_de_Sol%2C_Lake_Titicaca.jpg',
  islaDelSol:
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8a/Isla_del_Sol%2C_Bolivia_%2836581007830%29.jpg/1920px-Isla_del_Sol%2C_Bolivia_%2836581007830%29.jpg',
  copacabanaVista:
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/24/Bolivia_-_View_of_Copacabana_and_Lake_Titicaca.jpg/1920px-Bolivia_-_View_of_Copacabana_and_Lake_Titicaca.jpg',
  copacabanaLago:
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/76/Copacabana_lago_titicaca_Bolivia_%2840052%29.jpg/1920px-Copacabana_lago_titicaca_Bolivia_%2840052%29.jpg',
  islaDelSolTerrazas:
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a3/Terraced_fields_and_homes_on_Isla_Del_Sol%2C_Lake_Titicaca.jpg/1920px-Terraced_fields_and_homes_on_Isla_Del_Sol%2C_Lake_Titicaca.jpg',
  tiwanakuPuertaDelSol:
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/03/Bolivia_-_Gate_of_the_Sun_detail_-_Tiwanaku_or_Tiahuanaco_01.jpg/1920px-Bolivia_-_Gate_of_the_Sun_detail_-_Tiwanaku_or_Tiahuanaco_01.jpg',
  tiwanakuRuinas:
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2a/Tiwanaku%2C_Bolivia_%2836765794772%29.jpg/1920px-Tiwanaku%2C_Bolivia_%2836765794772%29.jpg',
  tiwanakuMonolito:
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/87/Tiwanaku_-_Ruins_of_monumental_gate.jpg/1920px-Tiwanaku_-_Ruins_of_monumental_gate.jpg',
  valleDeLaLuna:
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e2/03-Valle_de_la_Luna_%28La_Paz%29-14.jpg/1920px-03-Valle_de_la_Luna_%28La_Paz%29-14.jpg',
  valleDeLaLunaFormaciones:
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9b/03-Valle_de_la_Luna_%28La_Paz%29-16.jpg/1920px-03-Valle_de_la_Luna_%28La_Paz%29-16.jpg',
  muelaDelDiablo:
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a2/Muela_del_diablo_01.jpg/1920px-Muela_del_diablo_01.jpg',
  caminoDeLaMuerte:
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/09/Amanecer_en_el_camino_de_la_muerte_20240702_063849.jpg/1920px-Amanecer_en_el_camino_de_la_muerte_20240702_063849.jpg',
  coroicoNubes:
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ee/Coroico_nubes_y_monta%C3%B1as.jpg/1920px-Coroico_nubes_y_monta%C3%B1as.jpg',
  coroicoVista:
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/47/Coroico_vista_parcial_%28La_Paz_-_Bolivia%29.jpg/1920px-Coroico_vista_parcial_%28La_Paz_-_Bolivia%29.jpg',
  caminoPongo:
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2b/Carretera_de_camino_a_Pongo_%28La_Paz%2C_Bolivia%29.jpg/1920px-Carretera_de_camino_a_Pongo_%28La_Paz%2C_Bolivia%29.jpg',
  huaynaPotosi:
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7c/Huayna_Potosi_07.jpg/1920px-Huayna_Potosi_07.jpg',
  huaynaPotosiDesdeChacaltaya:
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/21/Huayna_Potosi_desde_Chacaltaya_-_panoramio_%281%29.jpg/1920px-Huayna_Potosi_desde_Chacaltaya_-_panoramio_%281%29.jpg',
  chacaltaya:
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/19/Chacaltaya_summit_Oct_2012.jpg/1920px-Chacaltaya_summit_Oct_2012.jpg',
  madidi:
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/63/Acantilados_del_r%C3%ADo_Madidi_-_Parque_Nacional_Madidi_-_La_Paz_-_Bolivia.jpg/1920px-Acantilados_del_r%C3%ADo_Madidi_-_Parque_Nacional_Madidi_-_La_Paz_-_Bolivia.jpg',
  rioBeni:
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cd/Beni_River%2C_Rurrenabaque%2C_Bolivia.jpg/1920px-Beni_River%2C_Rurrenabaque%2C_Bolivia.jpg',
  rurrenabaqueMirador:
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0d/Vista_desde_mirador_en_Rurrenabaque%2C_Bolivia.jpg/1920px-Vista_desde_mirador_en_Rurrenabaque%2C_Bolivia.jpg',
  telefericoLineaRoja:
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/91/Linea_Roja_de_Mi_Teleferico%2C_La_Paz.jpg/1920px-Linea_Roja_de_Mi_Teleferico%2C_La_Paz.jpg',
  telefericoNoche:
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/ff/La_Paz_de_noche_vista_desde_el_Teleferico.jpg/1920px-La_Paz_de_noche_vista_desde_el_Teleferico.jpg',
  killiKilliVista:
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/35/La_Paz_desde_el_mirador_Killi-Killi_%284%29.JPG/1920px-La_Paz_desde_el_mirador_Killi-Killi_%284%29.JPG',
  killiKilli:
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/31/Mirador_Killi_Killi%2C_La_Paz.jpg/1920px-Mirador_Killi_Killi%2C_La_Paz.jpg',
  sanFrancisco:
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/aa/Basilica_de_San_Francisco_La_Paz_%28cropped%29.jpg/1920px-Basilica_de_San_Francisco_La_Paz_%28cropped%29.jpg',
  mercadoBrujas:
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/34/05-Mercado_de_las_Brujas_%28La_Paz%29-2.jpg/1920px-05-Mercado_de_las_Brujas_%28La_Paz%29-2.jpg',
  plazaSanFrancisco:
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0b/Plaza_San_Francisco_-_La_Paz_1.jpg/1920px-Plaza_San_Francisco_-_La_Paz_1.jpg',
  sorata:
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/42/Sorata_Bolivia_pano.jpg/1920px-Sorata_Bolivia_pano.jpg',
  illampu:
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/07/Illampu-evening-sun.JPG/1920px-Illampu-evening-sun.JPG',
  mercadoRodriguez:
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9d/Mercado_Rodriguez_-_La_Paz%2C_Bolivia.jpg/1920px-Mercado_Rodriguez_-_La_Paz%2C_Bolivia.jpg',
  saltena:
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ec/Salte%C3%B1a_interior.jpg/1920px-Salte%C3%B1a_interior.jpg',
  sopaDeMani:
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/91/Sopa_de_Man%C3%AD_de_Bolivia.jpg/1920px-Sopa_de_Man%C3%AD_de_Bolivia.jpg',
  laPazAerea:
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/75/La_Paz_aerial_view-Bolivia.jpg/1920px-La_Paz_aerial_view-Bolivia.jpg',
  laPazAerea2:
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ac/La_Paz_-_aerial_view.jpg/1920px-La_Paz_-_aerial_view.jpg',
}

function dateFromToday(days: number): Date {
  const date = new Date()
  date.setUTCHours(0, 0, 0, 0)
  date.setUTCDate(date.getUTCDate() + days)
  return date
}

const categories = [
  { slug: 'lago', name: 'Lago y altiplano', icon: 'Waves' },
  { slug: 'montana', name: 'Montaña', icon: 'Mountain' },
  { slug: 'ciudad', name: 'Ciudad', icon: 'Building2' },
  { slug: 'cultura', name: 'Cultura', icon: 'Landmark' },
  { slug: 'aventura', name: 'Aventura', icon: 'Compass' },
  { slug: 'naturaleza', name: 'Naturaleza', icon: 'Leaf' },
  { slug: 'gastronomia', name: 'Gastronomía', icon: 'UtensilsCrossed' },
  { slug: 'bienestar', name: 'Bienestar', icon: 'Sparkles' },
]

const destinations = [
  {
    slug: 'isla-del-sol-copacabana',
    title: 'Isla del Sol y Copacabana, el Titicaca sagrado',
    category: 'lago',
    city: 'Copacabana',
    country: 'Bolivia',
    address: 'Isla del Sol, Lago Titicaca, La Paz',
    latitude: -16.0209,
    longitude: -69.1713,
    priceAmount: 420,
    priceUnit: 'PER_NIGHT' as const,
    durationDays: 3,
    maxGroupSize: 8,
    dailyCapacity: 16,
    description:
      'A poco más de tres horas de la ciudad de La Paz, el lago navegable más alto del mundo guarda la isla donde la tradición andina sitúa el nacimiento del Sol. Subir la escalinata de Yumani al amanecer, caminar entre terrazas de cultivo y mirar el horizonte desde la roca sagrada es una de las experiencias más serenas de Bolivia.\n\nLa propuesta incluye transporte desde La Paz, navegación desde Copacabana, dos noches en alojamiento familiar con vista al lago, caminatas guiadas por la ruta norte y una tarde libre para conversar con las comunidades que cuidan la isla. Grupos pequeños y ritmo lento para respetar el lugar.',
    cover: photo.islaDelSolHikers,
    images: [photo.islaDelSol, photo.copacabanaLago, photo.islaDelSolTerrazas],
    reviews: [
      {
        user: 'lucia',
        rating: 5,
        comment:
          'Amanecer en Yumani con el Titicaca en calma fue lo más especial del viaje. El alojamiento era sencillo y auténtico.',
      },
      {
        user: 'viajero',
        rating: 5,
        comment:
          'La navegación desde Copacabana y la caminata por la isla están muy bien organizadas. Se siente el altiplano de verdad.',
      },
    ],
  },
  {
    slug: 'tiwanaku-cuna-andina',
    title: 'Tiwanaku, la ciudad sagrada del altiplano',
    category: 'cultura',
    city: 'Tiwanaku',
    country: 'Bolivia',
    address: 'Complejo Arqueológico de Tiwanaku, La Paz',
    latitude: -16.5544,
    longitude: -68.6733,
    priceAmount: 320,
    priceUnit: 'PER_TRIP' as const,
    durationDays: 1,
    maxGroupSize: 12,
    dailyCapacity: 30,
    description:
      'A 72 kilómetros de La Paz, Tiwanaku sigue mirando al cielo desde hace más de dos mil años. La Puerta del Sol, los monolitos y el templo de Kalasasaya cuentan la historia de una civilización que dominó el altiplano antes que los incas y que todavía desconcierta a los arqueólogos.\n\nLa jornada incluye transporte desde la ciudad, guía local especializado, entradas al complejo y una visita al museo con piezas originales. Terminamos con un almuerzo andino en el pueblo y una parada breve en las chullpas de Achaca. Una excursión ideal para entender de dónde viene la identidad paceña.',
    cover: photo.tiwanakuPuertaDelSol,
    images: [photo.tiwanakuRuinas, photo.tiwanakuMonolito],
    reviews: [
      {
        user: 'viajero',
        rating: 5,
        comment:
          'El guía conocía la historia de Tiwanaku al detalle y nos ayudó a leer los símbolos de la Puerta del Sol. Muy recomendable.',
      },
      {
        user: 'lucia',
        rating: 4,
        comment:
          'Día completo y bien aprovechado. Llevad protección solar: el altiplano pega fuerte aunque haga frío.',
      },
    ],
  },
  {
    slug: 'valle-de-la-luna-muela-del-diablo',
    title: 'Valle de la Luna y Muela del Diablo',
    category: 'naturaleza',
    city: 'La Paz',
    country: 'Bolivia',
    address: 'Valle de la Luna, Mallasa, La Paz',
    latitude: -16.5674,
    longitude: -68.0926,
    priceAmount: 280,
    priceUnit: 'PER_TRIP' as const,
    durationDays: 1,
    maxGroupSize: 10,
    dailyCapacity: 24,
    description:
      'Al sur de La Paz, el Valle de la Luna parece un paisaje de otro planeta: formaciones de arcilla y arena esculpidas por el viento, senderos estrechos y miradores que se asoman a la Cordillera. A pocos minutos, la Muela del Diablo corona el horizonte con su silueta inconfundible.\n\nCaminamos por los circuitos del valle con un guía que explica su geología, subimos hasta los miradores de la Muela y cerramos con un almuerzo en Mallasa. Incluye transporte desde el centro, entradas y agua. Una escapada corta para bajar el ritmo sin salir de la ciudad.',
    cover: photo.valleDeLaLuna,
    images: [photo.valleDeLaLunaFormaciones, photo.muelaDelDiablo],
    reviews: [
      {
        user: 'lucia',
        rating: 5,
        comment:
          'Pensé que era solo un mirador y resultó ser un paseo precioso. La luz del atardecer sobre las formaciones es increíble.',
      },
      {
        user: 'viajero',
        rating: 4,
        comment:
          'Muy fácil de hacer en medio día. La subida a la Muela del Diablo merece el esfuerzo por las vistas.',
      },
    ],
  },
  {
    slug: 'camino-de-la-muerte-coroico',
    title: 'Camino de la Muerte y Coroico, descenso a los Yungas',
    category: 'aventura',
    city: 'Coroico',
    country: 'Bolivia',
    address: 'Ruta de los Yungas, Nor Yungas, La Paz',
    latitude: -16.1886,
    longitude: -67.7249,
    priceAmount: 650,
    priceUnit: 'PER_TRIP' as const,
    durationDays: 2,
    maxGroupSize: 8,
    dailyCapacity: 16,
    description:
      'El descenso desde la cumbre de La Cumbre hasta los Yungas es un cambio de mundo en pocas horas: del frío de los 4.600 metros al verde húmedo de Coroico. La ruta conocida como Camino de la Muerte es hoy un clásico del ciclismo de montaña, con curvas, cascadas y precipicios que se admiran desde la seguridad de una bici preparada.\n\nIncluye transporte, bicicleta y equipo de protección, guía certificado, desayuno y almuerzo, y una noche en Coroico para descansar y conocer sus cafetales. No hace falta experiencia previa, pero sí ganas de pedalear y respetar las indicaciones del guía.',
    cover: photo.caminoDeLaMuerte,
    images: [photo.coroicoNubes, photo.coroicoVista, photo.caminoPongo],
    reviews: [
      {
        user: 'viajero',
        rating: 5,
        comment:
          'La adrenalina del descenso y luego el silencio de Coroico. Guías muy profesionales y equipo impecable.',
      },
      {
        user: 'lucia',
        rating: 5,
        comment:
          'Tenía miedo y terminé disfrutando cada curva. Dormir en Coroico y despertar entre montañas fue un regalo.',
      },
    ],
  },
  {
    slug: 'huayna-potosi-cumbre',
    title: 'Huayna Potosí, cumbre a 6.088 metros',
    category: 'montana',
    city: 'La Paz',
    country: 'Bolivia',
    address: 'Cordillera Real, valle de Zongo, La Paz',
    latitude: -16.2621,
    longitude: -68.1488,
    priceAmount: 1450,
    priceUnit: 'PER_TRIP' as const,
    durationDays: 3,
    maxGroupSize: 6,
    dailyCapacity: 12,
    description:
      'El Huayna Potosí es la montaña emblemática de La Paz: una cumbre de 6.088 metros que se ve desde la ciudad y que, con la preparación adecuada, está al alcance de montañistas con buena condición física. La ascensión combina glaciar, aristas y un amanecer sobre el altiplano que compensa cada paso.\n\nEl programa de tres días incluye traslado al refugio, aclimatación, instrucción técnica, crampones y piolet, comida caliente y guía de montaña certificado. Se duerme en refugio y en campamento de altura. La dificultad es real: pedimos experiencia básica en trekking y una buena adaptación a la altitud.',
    cover: photo.huaynaPotosi,
    images: [photo.huaynaPotosiDesdeChacaltaya, photo.chacaltaya],
    reviews: [
      {
        user: 'viajero',
        rating: 5,
        comment:
          'Duro, pero el amanecer desde la cumbre no se olvida. El guía cuidó cada detalle y la seguridad fue prioridad.',
      },
      {
        user: 'lucia',
        rating: 5,
        comment:
          'La aclimatación en el refugio marcó la diferencia. Llegué a la cumbre con fuerzas y con ganas de volver.',
      },
    ],
  },
  {
    slug: 'chacaltaya-valle-zongo',
    title: 'Chacaltaya y valle de Zongo, hielo y selva',
    category: 'montana',
    city: 'La Paz',
    country: 'Bolivia',
    address: 'Chacaltaya, Cordillera Real, La Paz',
    latitude: -16.3536,
    longitude: -68.1271,
    priceAmount: 380,
    priceUnit: 'PER_TRIP' as const,
    durationDays: 1,
    maxGroupSize: 10,
    dailyCapacity: 20,
    description:
      'Chacaltaya fue durante décadas la pista de esquí más alta del mundo. Hoy su glaciar retrocede, pero la subida a 5.421 metros sigue regalando una vista brutal de la Cordillera Real y del lago Titicaca en el horizonte. El descenso hacia el valle de Zongo cambia el paisaje del hielo a la selva nubosa en una sola jornada.\n\nIncluye transporte 4x4 desde La Paz, guía de alta montaña, oxígeno de seguridad y almuerzo en el valle. Hacemos paradas para aclimatar y explicamos el impacto del cambio climático en los glaciares bolivianos. Lleva ropa de abrigo, protector solar y calzado cómodo.',
    cover: photo.chacaltaya,
    images: [photo.huaynaPotosiDesdeChacaltaya, photo.laPazAerea2],
    reviews: [
      {
        user: 'lucia',
        rating: 5,
        comment:
          'La vista desde Chacaltaya es sobrecogedora. Me gustó que explicaran el retroceso del glaciar con honestidad.',
      },
      {
        user: 'viajero',
        rating: 4,
        comment:
          'Jornada larga pero muy completa. El descenso a Zongo y el almuerzo en el valle fueron una sorpresa.',
      },
    ],
  },
  {
    slug: 'madidi-rurrenabaque',
    title: 'Parque Nacional Madidi y Rurrenabaque',
    category: 'naturaleza',
    city: 'Rurrenabaque',
    country: 'Bolivia',
    address: 'Río Beni, Parque Nacional Madidi, La Paz',
    latitude: -14.4412,
    longitude: -67.5288,
    priceAmount: 1650,
    priceUnit: 'PER_TRIP' as const,
    durationDays: 4,
    maxGroupSize: 8,
    dailyCapacity: 16,
    description:
      'El Madidi es uno de los parques nacionales con mayor biodiversidad del planeta. Desde Rurrenabaque, un viaje en bote por el río Beni abre la puerta a la Amazonía boliviana: selva alta, lagunas, caimanes, monos y cientos de aves que se escuchan antes de verse.\n\nLa experiencia de cuatro días incluye vuelo o bus desde La Paz según temporada, traslado fluvial, alojamiento en un lodge de selva, comidas, guías locales y caminatas diurnas y nocturnas. Se duerme con mosquitero y sin lujos, pero con la comodidad justa para disfrutar del entorno. Una inmersión real en la Amazonía, con grupos pequeños y proveedores locales.',
    cover: photo.madidi,
    images: [photo.rioBeni, photo.rurrenabaqueMirador],
    reviews: [
      {
        user: 'viajero',
        rating: 5,
        comment:
          'Ver el río Beni al amanecer y escuchar la selva despertar fue impresionante. El lodge y los guías, de diez.',
      },
      {
        user: 'lucia',
        rating: 5,
        comment:
          'Cuatro días que se pasan volando. Llevad linterna, repelente y muchas ganas de caminar.',
      },
    ],
  },
  {
    slug: 'teleferico-miradores-la-paz',
    title: 'Teleférico y miradores de La Paz',
    category: 'ciudad',
    city: 'La Paz',
    country: 'Bolivia',
    address: 'Estación Línea Roja, La Paz',
    latitude: -16.4897,
    longitude: -68.1193,
    priceAmount: 180,
    priceUnit: 'PER_TRIP' as const,
    durationDays: 1,
    maxGroupSize: 12,
    dailyCapacity: 40,
    description:
      'La Paz se entiende mejor desde el aire. El teleférico, el sistema de transporte por cable más extenso del mundo, conecta la ciudad con El Alto y regala vistas que cambian con cada línea. Subimos en la Línea Roja, cruzamos a la Línea Celeste y bajamos hacia los miradores del centro.\n\nEl recorrido incluye tarjetas del teleférico, guía local, paradas en miradores estratégicos y una introducción a la historia de la ciudad y de El Alto. Cerramos con una merienda paceña y recomendaciones para seguir explorando por tu cuenta. Ideal para el primer día en la ciudad.',
    cover: photo.telefericoLineaRoja,
    images: [photo.telefericoNoche, photo.laPazAerea],
    reviews: [
      {
        user: 'lucia',
        rating: 5,
        comment:
          'El teleférico es la mejor forma de entender La Paz. Las vistas desde la Línea Roja son una locura.',
      },
      {
        user: 'viajero',
        rating: 4,
        comment:
          'Muy buen recorrido para aclimatarse y ubicarse. El guía nos dio un montón de recomendaciones locales.',
      },
    ],
  },
  {
    slug: 'killi-killi-centro-historico',
    title: 'Mirador Killi Killi y centro histórico',
    category: 'ciudad',
    city: 'La Paz',
    country: 'Bolivia',
    address: 'Mirador Killi Killi, Villa de San Antonio, La Paz',
    latitude: -16.4939,
    longitude: -68.1308,
    priceAmount: 150,
    priceUnit: 'PER_TRIP' as const,
    durationDays: 1,
    maxGroupSize: 12,
    dailyCapacity: 30,
    description:
      'Pocos lugares resumen La Paz como el mirador Killi Killi: la ciudad se despliega a tus pies, entre el Illimani, las laderas y el movimiento constante del centro. Desde allí bajamos caminando por calles históricas hasta la Plaza Murillo, la Basílica de San Francisco y la calle Jaén.\n\nEl paseo combina historia, arquitectura y relatos de barrio. Incluye guía local, entradas a los museos de la calle Jaén y una pausa para tomar un api con pastel. Una forma tranquila de conocer el corazón de la ciudad sin prisas y con contexto.',
    cover: photo.killiKilli,
    images: [photo.killiKilliVista, photo.laPazAerea2],
    reviews: [
      {
        user: 'viajero',
        rating: 5,
        comment:
          'La vista desde Killi Killi al atardecer es imprescindible. Después, bajar al centro con el guía fue muy interesante.',
      },
      {
        user: 'lucia',
        rating: 4,
        comment:
          'Me encantó la calle Jaén y las historias de la ciudad. Un paseo corto, bien pensado y sin agobios.',
      },
    ],
  },
  {
    slug: 'mercado-brujas-san-francisco',
    title: 'Mercado de las Brujas y San Francisco',
    category: 'cultura',
    city: 'La Paz',
    country: 'Bolivia',
    address: 'Calle Sagárnaga, Mercado de las Brujas, La Paz',
    latitude: -16.4956,
    longitude: -68.1353,
    priceAmount: 220,
    priceUnit: 'PER_TRIP' as const,
    durationDays: 1,
    maxGroupSize: 10,
    dailyCapacity: 25,
    description:
      'El Mercado de las Brujas es un laberinto de hierbas, amuletos, textiles y objetos rituales que resumen la mezcla de tradiciones andinas y católicas de La Paz. Recorremos sus puestos con una guía que explica el significado de las ofrendas y el papel de las yatiris en la vida cotidiana.\n\nDespués visitamos la Basílica de San Francisco, su plaza y los talleres artesanales de la calle Sagárnaga. Incluye degustación de coca y mates tradicionales, una charla sobre medicina andina y tiempo libre para comprar sin presión. Una experiencia cultural para mirar más allá del souvenir.',
    cover: photo.sanFrancisco,
    images: [photo.mercadoBrujas, photo.plazaSanFrancisco],
    reviews: [
      {
        user: 'lucia',
        rating: 5,
        comment:
          'Entender qué hay detrás de cada amuleto cambió por completo la visita al mercado. La guía era una enciclopedia.',
      },
      {
        user: 'viajero',
        rating: 4,
        comment:
          'Muy interesante y bien contado. La basílica de San Francisco es una joya que casi me salto.',
      },
    ],
  },
  {
    slug: 'sorata-illampu',
    title: 'Sorata e Illampu, descanso entre montañas',
    category: 'bienestar',
    city: 'Sorata',
    country: 'Bolivia',
    address: 'Sorata, provincia Larecaja, La Paz',
    latitude: -15.7733,
    longitude: -68.6497,
    priceAmount: 760,
    priceUnit: 'PER_NIGHT' as const,
    durationDays: 2,
    maxGroupSize: 8,
    dailyCapacity: 16,
    description:
      'Sorata es el pueblo donde La Paz baja el ritmo. Rodeado de valles verdes y con el Illampu como telón de fondo, ofrece caminatas suaves, cafetales, aguas termales cercanas y una hospitalidad que se toma su tiempo. Es el lugar perfecto para descansar después de días de altura.\n\nLa estancia incluye alojamiento en una hostería familiar, desayuno con productos locales, una caminata guiada por los alrededores y una tarde de termas. También hay espacio para leer, conversar y no hacer nada. Dos noches mínimas para que el cuerpo entienda que está de vacaciones.',
    cover: photo.sorata,
    images: [photo.illampu],
    reviews: [
      {
        user: 'lucia',
        rating: 5,
        comment:
          'Sorata es puro descanso. El Illampu al amanecer desde la hostería es una imagen que no se me va.',
      },
      {
        user: 'viajero',
        rating: 4,
        comment:
          'Ideal para desconectar después de la montaña. Las termas y la comida casera, lo mejor.',
      },
    ],
  },
  {
    slug: 'sabores-pacenos',
    title: 'Sabores paceños, ruta gastronómica',
    category: 'gastronomia',
    city: 'La Paz',
    country: 'Bolivia',
    address: 'Mercado Rodríguez, San Pedro, La Paz',
    latitude: -16.5069,
    longitude: -68.1375,
    priceAmount: 260,
    priceUnit: 'PER_TRIP' as const,
    durationDays: 1,
    maxGroupSize: 8,
    dailyCapacity: 20,
    description:
      'La cocina paceña se come en los mercados, en las pensiones de barrio y en las manos de cocineras que llevan décadas perfeccionando una receta. Empezamos con una salteña recién horneada, seguimos con sopa de maní y plato paceño, y cerramos con api y buñuelos.\n\nEl recorrido incluye cinco paradas en el Mercado Rodríguez y alrededores de San Pedro, explicaciones sobre ingredientes andinos y conversaciones con las cocineras. Se adapta a vegetarianos con aviso previo. Una mañana para entender La Paz a través del sabor, sin restaurantes turísticos ni prisas.',
    cover: photo.saltena,
    images: [photo.sopaDeMani, photo.mercadoRodriguez],
    reviews: [
      {
        user: 'viajero',
        rating: 5,
        comment:
          'La mejor forma de conocer la ciudad. Las salteñas del Mercado Rodríguez no tienen comparación.',
      },
      {
        user: 'lucia',
        rating: 5,
        comment:
          'Comimos muchísimo y aprendimos aún más. La sopa de maní se convirtió en mi plato favorito.',
      },
    ],
  },
]

async function main() {
  console.log('🌱 Sembrando base de datos de La Paz, Bolivia...')

  const [adminPassword, travelerPassword, luciaPassword] = await Promise.all([
    hashPassword('Admin12345!'),
    hashPassword('Viajero123!'),
    hashPassword('Lucia12345!'),
  ])

  const admin = await prisma.user.upsert({
    where: { email: 'admin@silvaindustrias.app' },
    update: { passwordHash: adminPassword, fullName: 'Ana Quispe', role: 'ADMIN', isActive: true },
    create: {
      email: 'admin@silvaindustrias.app',
      fullName: 'Ana Quispe',
      passwordHash: adminPassword,
      role: 'ADMIN',
      emailVerified: true,
    },
  })

  const traveler = await prisma.user.upsert({
    where: { email: 'viajero@silvaindustrias.app' },
    update: { passwordHash: travelerPassword, fullName: 'Diego Mamani', isActive: true },
    create: {
      email: 'viajero@silvaindustrias.app',
      fullName: 'Diego Mamani',
      passwordHash: travelerPassword,
      role: 'USER',
      emailVerified: true,
    },
  })

  const lucia = await prisma.user.upsert({
    where: { email: 'lucia@silvaindustrias.app' },
    update: { passwordHash: luciaPassword, fullName: 'Lucía Choque', isActive: true },
    create: {
      email: 'lucia@silvaindustrias.app',
      fullName: 'Lucía Choque',
      passwordHash: luciaPassword,
      role: 'USER',
      emailVerified: true,
    },
  })

  // Limpia destinos de versiones anteriores del catálogo junto con sus
  // reservas y reseñas, para no dejar datos mezclados.
  const activeSlugs = destinations.map((item) => item.slug)
  const obsolete = await prisma.destination.findMany({
    where: { slug: { notIn: activeSlugs } },
    select: { id: true },
  })

  if (obsolete.length) {
    const obsoleteIds = obsolete.map((item) => item.id)
    await prisma.review.deleteMany({ where: { destinationId: { in: obsoleteIds } } })
    await prisma.booking.deleteMany({ where: { destinationId: { in: obsoleteIds } } })
    await prisma.destination.deleteMany({ where: { id: { in: obsoleteIds } } })
    console.log(`🧹 Eliminados ${obsolete.length} destinos antiguos`)
  }

  await prisma.category.deleteMany({
    where: { slug: { notIn: categories.map((category) => category.slug) } },
  })

  const categoryIds = new Map<string, string>()
  for (const category of categories) {
    const record = await prisma.category.upsert({
      where: { slug: category.slug },
      update: { name: category.name, icon: category.icon },
      create: category,
    })
    categoryIds.set(category.slug, record.id)
  }

  const destinationIds = new Map<string, string>()

  for (const item of destinations) {
    const categoryId = categoryIds.get(item.category)
    if (!categoryId) throw new Error(`Categoría desconocida: ${item.category}`)

    const destination = await prisma.destination.upsert({
      where: { slug: item.slug },
      update: {
        title: item.title,
        description: item.description,
        categoryId,
        city: item.city,
        country: item.country,
        address: item.address,
        latitude: item.latitude,
        longitude: item.longitude,
        priceAmount: item.priceAmount,
        priceUnit: item.priceUnit,
        currency: 'BOB',
        durationDays: item.durationDays,
        maxGroupSize: item.maxGroupSize,
        dailyCapacity: item.dailyCapacity,
        coverImageUrl: item.cover,
        isActive: true,
        createdBy: admin.id,
        images: {
          deleteMany: {},
          create: item.images.map((url, index) => ({
            url,
            alt: `${item.title} — imagen ${index + 2}`,
            sortOrder: index,
          })),
        },
      },
      create: {
        slug: item.slug,
        title: item.title,
        description: item.description,
        categoryId,
        city: item.city,
        country: item.country,
        address: item.address,
        latitude: item.latitude,
        longitude: item.longitude,
        priceAmount: item.priceAmount,
        priceUnit: item.priceUnit,
        currency: 'BOB',
        durationDays: item.durationDays,
        maxGroupSize: item.maxGroupSize,
        dailyCapacity: item.dailyCapacity,
        coverImageUrl: item.cover,
        createdBy: admin.id,
        images: {
          create: item.images.map((url, index) => ({
            url,
            alt: `${item.title} — imagen ${index + 2}`,
            sortOrder: index,
          })),
        },
      },
    })
    destinationIds.set(item.slug, destination.id)
  }

  const users = { viajero: traveler.id, lucia: lucia.id }

  for (const item of destinations) {
    const destinationId = destinationIds.get(item.slug)
    if (!destinationId) continue
    for (const review of item.reviews) {
      const userId = users[review.user as keyof typeof users]
      if (!userId) continue
      await prisma.review.upsert({
        where: { userId_destinationId: { userId, destinationId } },
        update: { rating: review.rating, comment: review.comment },
        create: { userId, destinationId, rating: review.rating, comment: review.comment },
      })
    }
  }

  const islaDelSolId = destinationIds.get('isla-del-sol-copacabana')!
  const huaynaPotosiId = destinationIds.get('huayna-potosi-cumbre')!
  const saboresPacenosId = destinationIds.get('sabores-pacenos')!

  const demoBookings = [
    {
      reference: 'TRV-DEMO01',
      userId: traveler.id,
      destinationId: islaDelSolId,
      startDate: dateFromToday(-40),
      endDate: dateFromToday(-37),
      guests: 2,
      nights: 3,
      unitPrice: 420,
      subtotal: 2520,
      taxAmount: 327.6,
      totalAmount: 2847.6,
      currency: 'BOB',
      status: 'COMPLETED' as const,
    },
    {
      reference: 'TRV-DEMO02',
      userId: traveler.id,
      destinationId: huaynaPotosiId,
      startDate: dateFromToday(20),
      endDate: dateFromToday(23),
      guests: 2,
      nights: 3,
      unitPrice: 1450,
      subtotal: 2900,
      taxAmount: 377,
      totalAmount: 3277,
      currency: 'BOB',
      status: 'CONFIRMED' as const,
    },
    {
      reference: 'TRV-DEMO03',
      userId: lucia.id,
      destinationId: saboresPacenosId,
      startDate: dateFromToday(-70),
      endDate: dateFromToday(-69),
      guests: 1,
      nights: 1,
      unitPrice: 260,
      subtotal: 260,
      taxAmount: 33.8,
      totalAmount: 293.8,
      currency: 'BOB',
      status: 'COMPLETED' as const,
    },
  ]

  for (const booking of demoBookings) {
    const { reference, ...data } = booking
    await prisma.booking.upsert({
      where: { reference },
      update: data,
      create: { reference, ...data },
    })
  }

  for (const destinationId of destinationIds.values()) {
    const aggregate = await prisma.review.aggregate({
      where: { destinationId },
      _avg: { rating: true },
      _count: { _all: true },
    })
    await prisma.destination.update({
      where: { id: destinationId },
      data: {
        ratingAvg: aggregate._avg.rating ?? 0,
        reviewCount: aggregate._count._all,
      },
    })
  }

  console.log('✅ Seed completado: La Paz, Bolivia')
  console.log('   12 destinos, 8 categorías y precios en bolivianos (Bs).')
  console.log('   Admin:    admin@silvaindustrias.app / Admin12345!')
  console.log('   Viajero:  viajero@silvaindustrias.app / Viajero123!')
  console.log('   Viajera:  lucia@silvaindustrias.app / Lucia12345!')
}

main()
  .catch((error) => {
    console.error('❌ Error en el seed:', error)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())

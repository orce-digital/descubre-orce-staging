/**
 * Generador Estático SEO para Descubre Orce (https://descubreorce.es)
 * -------------------------------------------------------------------
 * Sin dependencias externas (solo Node.js nativo: fs y path).
 *
 * Qué hace automáticamente en cada publicación:
 * 1. Copia tu aplicación actual (index.html, fotos/, manifest.json, sw.js,
 *    iconos, CNAME y archivos de verificación de Google) a la carpeta dist/.
 * 2. Genera 5 páginas de sección reales (sin #):
 *    /monumentos/, /actividades/, /fiestas/, /gastronomia/, /info/
 * 3. Genera 21 páginas individuales posicionables (monumentos, prehistoria,
 *    Fuencaliente, mirador, rutas, fiestas y restaurantes) con HTML completo,
 *    Schema.org, migas de pan y enlazado interno.
 * 4. Genera sitemap.xml y robots.txt actualizados con todas las URLs.
 */

import fs from 'node:fs';
import path from 'node:path';

const SITE_URL = 'https://descubreorce.es';
const DIST_DIR = path.resolve('dist');
const TODAY = new Date().toISOString().slice(0, 10);

// ============================================================================
// 1. CATÁLOGO SEO CENTRALIZADO (EDITABLE EN UN SOLO SITIO)
// ============================================================================

const SECTIONS = [
  {
    slug: 'monumentos',
    navLabel: 'Monumentos',
    title: 'Monumentos y Prehistoria de Orce · Qué ver en el Geoparque de Granada',
    description: 'Descubre qué ver en Orce: Alcazaba de las Siete Torres, Palacio de los Segura, Iglesia de Santa María, Fuente de los Cuatro Caños, Centro José Gibert y los yacimientos prehistóricos de Fuente Nueva, Venta Micena y Cerro de la Virgen.',
    h1: 'Monumentos y Prehistoria de Orce',
    intro: 'Orce reúne en un mismo recorrido fortalezas nazaríes, arquitectura señorial del Altiplano y algunos de los yacimientos paleontológicos y arqueológicos más importantes de Europa.',
    heroImage: '/fotos/alcazaba.jpeg',
    appHash: '#monumentos'
  },
  {
    slug: 'actividades',
    navLabel: 'Actividades',
    title: 'Qué hacer en Orce · Fuencaliente, Rutas de Senderismo y Agenda',
    description: 'Planes y qué hacer en Orce (Granada): baño en el Manantial de Fuencaliente, Mirador de la Cruz de Rapamonteras, rutas de senderismo señalizadas y calendario cultural.',
    h1: 'Qué hacer en Orce · Naturaleza y Rutas',
    intro: 'Disfruta del Manantial de Fuencaliente con aguas templadas todo el año, sube al Mirador de la Cruz de Rapamonteras y recorre los senderos del Altiplano y el Geoparque de Granada.',
    heroImage: '/fotos/fuencaliente.jpg',
    appHash: '#actividades'
  },
  {
    slug: 'fiestas',
    navLabel: 'Fiestas',
    title: 'Fiestas y Tradiciones de Orce · San Antón, Mercado Medieval y Verano',
    description: 'Calendario de fiestas populares de Orce (Granada): Fiestas de San Antón y San Sebastián, Mercado Medieval, Jueves Lardero, Romería, Fiestas de Agosto, Ánimas Benditas e Inocentes.',
    h1: 'Fiestas y Tradiciones de Orce',
    intro: 'Las celebraciones de Orce mezclan fuego, pólvora, música ancestral y convivencia vecinal a lo largo de todo el año.',
    heroImage: '/fotos/san-anton.jpg',
    appHash: '#tradiciones'
  },
  {
    slug: 'gastronomia',
    navLabel: 'Gastronomía',
    title: 'Dónde comer en Orce · Restaurantes, Tapas y Gastronomía del Altiplano',
    description: 'Guía de restaurantes y bares donde comer en Orce (Granada): El Rincón del Salero, Bar Restaurante Maricruz, La Alcazaba, Cervecería Bar La Plaza y Chiringuito Cañizo.',
    h1: 'Dónde comer en Orce · Gastronomía',
    intro: 'Saborea el cordero segureño, las tapas caseras y la cocina tradicional del Altiplano de Granada en los bares y restaurantes de Orce.',
    heroImage: '/fotos/restaurantes/salero-1.jpg',
    appHash: '#gastronomia'
  },
  {
    slug: 'info',
    navLabel: 'Info',
    title: 'Info y Servicios en Orce · Oficina de Turismo, Comercios y Teléfonos',
    description: 'Información práctica para tu visita a Orce: Oficina de Turismo, cafeterías, supermercados, carnicerías, farmacia, centro de salud, bancos, gasolinera y emergencias.',
    h1: 'Info, Turismo y Servicios en Orce',
    intro: 'Todos los datos prácticos para organizar tu estancia en Orce: atención al visitante en el Palacio de los Segura, comercios locales y teléfonos útiles.',
    heroImage: '/fotos/palacio-segura.jpeg',
    appHash: '#info'
  }
];

const PAGES = [
  // ---- MONUMENTOS Y PREHISTORIA ----
  {
    section: 'monumentos',
    slug: 'alcazaba-siete-torres',
    schemaType: 'TouristAttraction',
    title: 'Alcazaba de las Siete Torres de Orce · Historia y Visita',
    description: 'Visita la Alcazaba de las Siete Torres en Orce (Granada): fortaleza almohade y nazarí, Torre del Homenaje, historia fronteriza y cómo llegar.',
    h1: 'Alcazaba de las Siete Torres',
    badge: 'Monumento Histórico · BIC',
    image: '/fotos/alcazaba.jpeg',
    appHash: '#alcazaba',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Alcazaba+de+las+Siete+Torres+Orce',
    summary: 'Fortaleza de origen islámico (siglos XII–XIII) que preside el casco histórico de Orce y fue enclave defensivo clave en la frontera nazarí.',
    body: [
      'Levantada en época almohade y reforzada bajo el Reino Nazarí de Granada, la Alcazaba de las Siete Torres formó parte de una red visual conectada con las atalayas de la Umbría y del Salar para transmitir avisos mediante señales de humo y fuego.',
      'Destaca su imponente Torre del Homenaje y el contraste constructivo entre el tapial original de tierra prensada en la base y las reformas posteriores en piedra tras la conquista de 1489.'
    ],
    related: ['/monumentos/palacio-de-los-segura/', '/monumentos/atalayas-umbria-salar/', '/gastronomia/']
  },
  {
    section: 'monumentos',
    slug: 'palacio-de-los-segura',
    schemaType: 'TouristAttraction',
    title: 'Palacio de los Segura en Orce · Historia, Patio y Leyenda',
    description: 'Conoce el Palacio de los Segura en Orce: casa señorial renacentista, sede de la Oficina de Turismo y la historia de Andrés Segura.',
    h1: 'Palacio de los Segura',
    badge: 'Arquitectura Señorial · Siglos XVI–XVII',
    image: '/fotos/palacio-segura.jpeg',
    appHash: '#palacio-segura',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Palacio+de+los+Segura+Orce',
    summary: 'Casa solariega renacentista en Plaza Nueva con patio interior porticado y actual sede de la Oficina de Turismo de Orce.',
    body: [
      'Construido entre los siglos XVI y XVII por la familia Segura, uno de los linajes más influyentes tras la repoblación cristiana, el palacio se articula en torno a un luminoso patio interior con columnas y galería de madera.',
      'Entre las curiosidades más comentadas del edificio figura el episodio histórico de su antiguo propietario, Andrés Segura, investigado por la Inquisición por el asesinato de un bebé para practicar ritos de magia negra, origen de la leyenda popular sobre presencias en el palacio.'
    ],
    related: ['/monumentos/alcazaba-siete-torres/', '/info/', '/monumentos/iglesia-santa-maria/']
  },
  {
    section: 'monumentos',
    slug: 'iglesia-santa-maria',
    schemaType: 'TouristAttraction',
    title: 'Iglesia Parroquial de Santa María de Orce · Qué ver',
    description: 'Historia y arquitectura de la Iglesia de Santa María en Orce (Granada), levantada sobre la antigua mezquita mayor en el centro histórico.',
    h1: 'Iglesia de Santa María',
    badge: 'Patrimonio Religioso · Siglos XVI–XVIII',
    image: '/fotos/iglesia-santa-maria.jpeg',
    appHash: '#iglesia-santa-maria',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Iglesia+Santa+Maria+Orce',
    summary: 'Templo parroquial histórico erigido sobre el solar de la antigua mezquita mayor en el corazón del casco antiguo de Orce.',
    body: [
      'Sus orígenes se remontan al siglo XVI tras la incorporación de Orce a la Corona de Castilla, con importantes ampliaciones durante los siglos XVII y XVIII.',
      'Su sólida torre campanario dialoga en el horizonte con la silueta de la Alcazaba de las Siete Torres y marca el centro espiritual del municipio.'
    ],
    related: ['/monumentos/alcazaba-siete-torres/', '/monumentos/fuente-cuatro-canos/', '/gastronomia/']
  },
  {
    section: 'monumentos',
    slug: 'fuente-cuatro-canos',
    schemaType: 'TouristAttraction',
    title: 'Fuente de los Cuatro Caños de Orce · Patrimonio Popular',
    description: 'Descubre la Fuente de los Cuatro Caños en Orce, uno de los rincones más tradicionales y fotografiados del casco urbano.',
    h1: 'Fuente de los Cuatro Caños',
    badge: 'Patrimonio del Agua',
    image: '/fotos/cuatro-canos.jpeg',
    appHash: '#fuente-cuatro-canos',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Fuente+de+los+Cuatro+Canos+Orce',
    summary: 'Fuente tradicional de piedra muy querida en Orce y punto de encuentro histórico en la vida cotidiana del pueblo.',
    body: [
      'Testigo de generaciones de vecinos, la Fuente de los Cuatro Caños forma parte esencial del paseo por el casco histórico y de la cultura tradicional del agua en el Altiplano de Granada.'
    ],
    related: ['/actividades/fuencaliente/', '/monumentos/iglesia-santa-maria/', '/monumentos/']
  },
  {
    section: 'monumentos',
    slug: 'atalayas-umbria-salar',
    schemaType: 'TouristAttraction',
    title: 'Atalayas de la Umbría y del Salar en Orce · Torres Vigía',
    description: 'Conoce las antiguas torres atalaya defensivas de la Umbría y del Salar en Orce, conectadas visualmente con la Alcazaba.',
    h1: 'Atalayas de la Umbría y del Salar',
    badge: 'Arquitectura Defensiva Nazarí',
    image: '/fotos/atalayas.jpg',
    appHash: '#atalayas',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Torre+Atalaya+Orce',
    summary: 'Antiguas torres vigía medievales que protegían los accesos al territorio de Orce y se comunicaban visualmente con la Alcazaba.',
    body: [
      'Situadas en puntos estratégicos elevados del entorno, estas torres formaban parte del sistema de vigilancia de la frontera oriental del Reino Nazarí de Granada.',
      'La Torre Atalaya El Salar puede visitarse además siguiendo una de las rutas de senderismo más recomendables del municipio.'
    ],
    related: ['/actividades/ruta-atalaya-el-salar/', '/monumentos/alcazaba-siete-torres/', '/actividades/']
  },
  {
    section: 'monumentos',
    slug: 'centro-jose-gibert',
    schemaType: 'TouristAttraction',
    title: 'Centro de Interpretación José Gibert · Primeros Pobladores de Europa',
    description: 'Visita el Centro José Gibert en Orce (Granada): museo dedicado a la Prehistoria, fauna del Pleistoceno y los primeros pobladores de Europa.',
    h1: 'Centro José Gibert',
    badge: 'Prehistoria · Geoparque de Granada',
    image: '/fotos/centro-gibert.jpg',
    appHash: '#centro-gibert',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Centro+de+Interpretacion+Jose+Gibert+Orce',
    summary: 'Espacio museístico fundamental para comprender los yacimientos de Orce y la presencia humana más antigua de Europa Occidental.',
    body: [
      'El Centro de Interpretación Primeros Pobladores de Europa José Gibert explica de forma divulgativa los hallazgos de Fuente Nueva 3, Barranco León y Venta Micena.',
      'Es la visita imprescindible antes o después de acercarse al entorno de los yacimientos paleontológicos de la cuenca de Guadix-Baza.'
    ],
    related: ['/monumentos/fuente-nueva-venta-micena/', '/monumentos/cerro-de-la-virgen/', '/info/']
  },
  {
    section: 'monumentos',
    slug: 'fuente-nueva-venta-micena',
    schemaType: 'TouristAttraction',
    title: 'Yacimientos de Fuente Nueva y Venta Micena en Orce · Prehistoria',
    description: 'Descubre Fuente Nueva 3 y Venta Micena en Orce (Granada), yacimientos paleontológicos clave en el estudio de los primeros pobladores de Europa.',
    h1: 'Fuente Nueva y Venta Micena',
    badge: 'Yacimientos Paleontológicos',
    image: '/fotos/fuente-nueva-venta-micena.jpg',
    appHash: '#yacimientos',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Fuente+Nueva+3+Orce',
    summary: 'Enclaves paleontológicos y arqueológicos de referencia internacional para estudiar la fauna del Pleistoceno y la presencia humana primitiva en Europa.',
    body: [
      'Los yacimientos de Orce conservan un registro excepcional de hace más de un millón de años, con restos de megafauna como mamuts, tigres dientes de sable, hipopótamos e industria lítica.',
      'Para sacar el máximo partido a la visita se recomienda pasar primero por el Centro de Interpretación José Gibert y consultar visitas guiadas en la Oficina de Turismo.'
    ],
    related: ['/monumentos/centro-jose-gibert/', '/monumentos/cerro-de-la-virgen/', '/info/']
  },
  {
    section: 'monumentos',
    slug: 'cerro-de-la-virgen',
    schemaType: 'TouristAttraction',
    title: 'Cerro de la Virgen de Orce · Yacimiento de la Edad del Cobre',
    description: 'Explora el Cerro de la Virgen en Orce: poblado fortificado calcolítico y argárico con vistas panorámicas y ruta de senderismo.',
    h1: 'Cerro de la Virgen',
    badge: 'Edad del Cobre · Arqueología',
    image: '/fotos/cerro-virgen.jpg',
    appHash: '#cerro-virgen',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Cerro+de+la+Virgen+Orce',
    summary: 'Poblado fortificado prehistórico de la Edad del Cobre y el Bronce situado en un cerro con espectaculares vistas sobre el Altiplano.',
    body: [
      'Considerado uno de los yacimientos arqueológicos más relevantes del sureste peninsular, destaca por sus sistemas defensivos y su relación con las primeras acequias prehistóricas de Europa.',
      'Puedes descubrir su entorno a pie mediante la ruta circular señalizada del Cerro de la Virgen.'
    ],
    related: ['/actividades/ruta-cerro-de-la-virgen/', '/monumentos/centro-jose-gibert/', '/monumentos/']
  },

  // ---- NATURALEZA Y RUTAS ----
  {
    section: 'actividades',
    slug: 'fuencaliente',
    schemaType: 'TouristAttraction',
    title: 'Manantial y Piscina Natural de Fuencaliente en Orce · Horarios y Consejos',
    description: 'Todo sobre el Manantial de Fuencaliente en Orce (Granada): aguas termales a 20–22 °C todo el año, entrada libre, servicios, Chiringuito Cañizo y consejos.',
    h1: 'Manantial y Piscina de Fuencaliente',
    badge: 'Manantial Natural · Entrada Libre',
    image: '/fotos/fuencaliente.jpg',
    appHash: '#actividades',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Fuencaliente+Orce+Granada',
    summary: 'Piscina natural alimentada por un manantial de aguas templadas (20–22 °C) durante todo el año a pocos minutos del casco urbano de Orce.',
    body: [
      'El Manantial de Fuencaliente es uno de los grandes atractivos naturales del Altiplano de Granada. Su fondo de grava y piedra natural, unido a la renovación continua del agua, ofrece una transparencia espectacular.',
      'Cuenta con zona de descanso, paseos, merenderos cercanos y servicio de chiringuito en verano (Chiringuito Cañizo).',
      'Consejo de seguridad: extrema la precaución en las escaleras de acceso al agua, especialmente fuera de temporada, ya que la humedad acumula moho y pueden resbalar. Se recomienda llevar escarpines.'
    ],
    related: ['/gastronomia/chiringuito-canizo/', '/actividades/mirador-cruz-rapamonteras/', '/gastronomia/']
  },
  {
    section: 'actividades',
    slug: 'mirador-cruz-rapamonteras',
    schemaType: 'TouristAttraction',
    title: 'Mirador de la Cruz de Rapamonteras en Orce · Paseo Panorámico',
    description: 'Sube al Mirador de la Cruz de Rapamonteras en Orce: paseo sencillo a pie dentro del pueblo con vistas panorámicas a la Alcazaba y el Altiplano.',
    h1: 'Mirador de la Cruz de Rapamonteras',
    badge: 'Mirador Urbano · Paseo Fácil',
    image: '/fotos/cruz-rapamonteras.jpg',
    appHash: '#actividades',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Mirador+Cruz+de+Rapamonteras+Orce',
    summary: 'Paseo corto y accesible dentro del casco urbano para disfrutar de las mejores vistas panorámicas de Orce y su entorno.',
    body: [
      'Ideal para realizar al atardecer o tras recorrer el centro histórico, ofrece una perspectiva privilegiada del caserío, la Alcazaba de las Siete Torres y las sierras del Geoparque de Granada.'
    ],
    related: ['/monumentos/alcazaba-siete-torres/', '/actividades/fuencaliente/', '/actividades/']
  },
  {
    section: 'actividades',
    slug: 'ruta-atalaya-el-salar',
    schemaType: 'TouristAttraction',
    title: 'Ruta de Senderismo Torre Atalaya El Salar (Orce) · 8,5 km Circular',
    description: 'Ficha de la ruta circular Torre Atalaya El Salar en Orce: 8,5 km, +180 m de desnivel, dificultad moderada, tiempo estimado y enlace a Wikiloc.',
    h1: 'Ruta Torre Atalaya El Salar',
    badge: 'Senderismo · Circular · 8,5 km',
    image: '/fotos/atalayas.jpg',
    appHash: '#actividades',
    mapsUrl: 'https://es.wikiloc.com/rutas/senderismo/espana/andalucia/orce',
    summary: 'Recorrido circular de 8,5 km (+180 m, aprox. 2 h 30) hacia la antigua atalaya defensiva con amplias vistas del Altiplano.',
    body: [
      'Ruta de dificultad moderada que combina patrimonio histórico y paisajes característicos del Geoparque de Granada.',
      'Recomendaciones: llevar calzado de senderismo, agua suficiente y evitar las horas centrales en verano. Desde la app interactiva puedes descargar la ficha PDF y abrir el track en Wikiloc.'
    ],
    related: ['/monumentos/atalayas-umbria-salar/', '/actividades/ruta-cerro-de-la-virgen/', '/actividades/']
  },
  {
    section: 'actividades',
    slug: 'ruta-cerro-de-la-virgen',
    schemaType: 'TouristAttraction',
    title: 'Ruta de Senderismo Cerro de la Virgen (Orce) · 6,2 km Circular',
    description: 'Ruta fácil circular al Cerro de la Virgen en Orce: 6,2 km, +140 m de desnivel, 1 h 50 aprox. y entorno arqueológico.',
    h1: 'Ruta Cerro de la Virgen',
    badge: 'Senderismo · Circular · 6,2 km',
    image: '/fotos/cerro-virgen.jpg',
    appHash: '#actividades',
    mapsUrl: 'https://es.wikiloc.com/rutas/senderismo/espana/andalucia/orce',
    summary: 'Paseo circular accesible de 6,2 km (+140 m, aprox. 1 h 50) por el entorno arqueológico del Cerro de la Virgen.',
    body: [
      'Una excelente opción familiar o de media mañana para conocer el paisaje que rodea el poblado prehistórico de la Edad del Cobre.',
      'Respeta siempre el entorno del yacimiento arqueológico y lleva protección solar y agua.'
    ],
    related: ['/monumentos/cerro-de-la-virgen/', '/actividades/fuencaliente/', '/actividades/']
  },
  {
    section: 'actividades',
    slug: 'ruta-mimbrera-don-bruno',
    schemaType: 'TouristAttraction',
    title: 'Ruta Mimbrera · Cortijo Cueva Don Bruno (Orce) · 9 km',
    description: 'Senderismo rural en Orce: ruta lineal Mimbrera – Cortijo Cueva Don Bruno de 9 km, dificultad fácil y paisajes del Altiplano.',
    h1: 'Ruta Mimbrera · Cortijo Cueva Don Bruno',
    badge: 'Senderismo · Lineal · 9,0 km',
    image: '/fotos/fuencaliente.jpg',
    appHash: '#actividades',
    mapsUrl: 'https://es.wikiloc.com/rutas/senderismo/espana/andalucia/orce',
    summary: 'Paseo rural de dificultad fácil (9 km, +160 m, aprox. 2 h 40) entre caminos tradicionales y arquitectura de cuevas.',
    body: [
      'Ideal para caminar sin grandes exigencias técnicas mientras se descubren los paisajes abiertos del Altiplano de Granada.',
      'Extrema la precaución en el tramo de cruce de carretera y lleva agua suficiente.'
    ],
    related: ['/actividades/ruta-cerro-de-la-virgen/', '/actividades/ruta-atalaya-el-salar/', '/gastronomia/']
  },

  // ---- FIESTAS PRINCIPALES ----
  {
    section: 'fiestas',
    slug: 'san-anton-san-sebastian',
    schemaType: 'Event',
    title: 'Fiestas de San Antón y San Sebastián en Orce · Enero',
    description: 'Descubre las Fiestas de San Antón y San Sebastián en Orce (Granada): hogueras, pólvora, música y tradiciones de invierno.',
    h1: 'Fiestas de San Antón y San Sebastián',
    badge: 'Enero · Fiestas Mayores de Invierno',
    image: '/fotos/san-anton.jpg',
    appHash: '#san-anton',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Orce+Granada',
    summary: 'Las grandes fiestas de invierno de Orce, donde el fuego de las hogueras, la pólvora, la música y la devoción llenan las calles en enero.',
    body: [
      'Son una de las celebraciones más emblemáticas del Altiplano granadino, manteniendo vivas costumbres transmitidas durante siglos.',
      'Reúnen cada enero a vecinos y visitantes en torno a los actos tradicionales, las hogueras nocturnas y la convivencia popular.'
    ],
    related: ['/fiestas/mercado-medieval/', '/fiestas/fiestas-de-agosto/', '/gastronomia/']
  },
  {
    section: 'fiestas',
    slug: 'mercado-medieval',
    schemaType: 'Event',
    title: 'Mercado Medieval de Orce · Primer Domingo de Agosto',
    description: 'Mercado Medieval de Orce junto a la Alcazaba de las Siete Torres: puestos artesanales, espectáculos de zancudos, música y gastronomía.',
    h1: 'Mercado Medieval de Orce',
    badge: 'Primer domingo de agosto',
    image: '/fotos/mercado-medieval.jpg',
    appHash: '#mercado-medieval',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Alcazaba+de+las+Siete+Torres+Orce',
    summary: 'Jornada festiva cada primer domingo de agosto con artesanía, zancudos, música en directo y gastronomía junto a la Alcazaba.',
    body: [
      'El casco histórico de Orce se transforma durante un día en un mercado medieval al aire libre con puestos de artesanía, pasacalles, espectáculos de animación y comida tradicional.'
    ],
    related: ['/monumentos/alcazaba-siete-torres/', '/fiestas/fiestas-de-agosto/', '/gastronomia/']
  },
  {
    section: 'fiestas',
    slug: 'fiestas-de-agosto',
    schemaType: 'Event',
    title: 'Fiestas de Agosto en Orce · Verano, Verbenas y Actividades',
    description: 'Vive las Fiestas de Agosto en Orce: verbenas, conciertos, actividades culturales y ambiente veraniego en el Altiplano de Granada.',
    h1: 'Fiestas de Agosto en Orce',
    badge: 'Agosto · Fiestas de Verano',
    image: '/fotos/fiestas-agosto.JPG',
    appHash: '#fiestas-agosto',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Orce+Granada',
    summary: 'El gran punto de encuentro veraniego de vecinos, emigrantes y visitantes con música, verbenas y actividades para todas las edades.',
    body: [
      'Durante el mes de agosto, Orce multiplica su vida cultural y festiva, combinando las celebraciones nocturnas con el baño diurno en Fuencaliente y las terrazas del centro.'
    ],
    related: ['/actividades/fuencaliente/', '/fiestas/mercado-medieval/', '/gastronomia/']
  },

  // ---- RESTAURANTES ----
  {
    section: 'gastronomia',
    slug: 'el-rincon-del-salero',
    schemaType: 'Restaurant',
    title: 'El Rincón del Salero en Orce · Carta, Teléfono y Reservas',
    description: 'El Rincón del Salero en Orce (Granada): cocina tradicional, cordero segureño, tapas caseras, carta digital, teléfono 628 68 58 32 y WhatsApp.',
    h1: 'El Rincón del Salero',
    badge: 'Restaurante en Orce',
    image: '/fotos/restaurantes/salero-1.jpg',
    appHash: '#carta-salero',
    tel: '628685832',
    telDisplay: '628 68 58 32',
    whatsapp: '34628685832',
    specialty: 'Cordero segureño y tapas caseras',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=El+Rincon+del+Salero+Orce+Granada',
    summary: 'Cocina tradicional, tapas y raciones en el centro de Orce.',
    body: [
      'Especializado en cordero segureño y tapas caseras, El Rincón del Salero es una parada ideal para reponer fuerzas tras visitar la Alcazaba o el Palacio de los Segura.'
    ],
    related: ['/gastronomia/', '/monumentos/alcazaba-siete-torres/', '/gastronomia/bar-restaurante-maricruz/']
  },
  {
    section: 'gastronomia',
    slug: 'bar-restaurante-maricruz',
    schemaType: 'Restaurant',
    title: 'Bar Restaurante Maricruz en Orce · Carta, Teléfono y Reservas',
    description: 'Bar Restaurante Maricruz en Orce (Granada): cocina casera del Altiplano, tapas variadas, teléfono 695 38 95 79 y reservas por WhatsApp.',
    h1: 'Bar Restaurante Maricruz',
    badge: 'Bar Restaurante en Orce',
    image: '/fotos/restaurantes/maricruz-1.jpg',
    appHash: '#carta-maricruz',
    tel: '695389579',
    telDisplay: '695 38 95 79',
    whatsapp: '34695389579',
    specialty: 'Cocina casera del Altiplano',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Bar+Restaurante+Maricruz+Orce+Granada',
    summary: 'Tapas variadas y platos caseros con sabor tradicional del Altiplano.',
    body: [
      'Un clásico local para disfrutar de tapas variadas y cocina casera en ambiente cercano. Puedes consultar su carta digital o reservar directamente por teléfono y WhatsApp.'
    ],
    related: ['/gastronomia/', '/gastronomia/el-rincon-del-salero/', '/monumentos/']
  },
  {
    section: 'gastronomia',
    slug: 'restaurante-la-alcazaba',
    schemaType: 'Restaurant',
    title: 'Restaurante La Alcazaba en Orce · Carta, Teléfono y Reservas',
    description: 'Restaurante La Alcazaba en Orce (Granada): tapas tradicionales y carnes junto al centro histórico. Teléfono 666 08 89 17 y WhatsApp.',
    h1: 'Restaurante La Alcazaba',
    badge: 'Restaurante en Orce',
    image: '/fotos/restaurantes/alcazaba-1.jpg',
    appHash: '#carta-alcazaba',
    tel: '666088917',
    telDisplay: '666 08 89 17',
    whatsapp: '34666088917',
    specialty: 'Tapas tradicionales y carnes',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Restaurante+La+Alcazaba+Orce+Granada',
    summary: 'Ambiente local, tapas tradicionales y carnes junto al centro histórico de Orce.',
    body: [
      'Situado a pocos pasos de los principales monumentos, ofrece tapas tradicionales y carnes en un ambiente acogedor.'
    ],
    related: ['/gastronomia/', '/monumentos/alcazaba-siete-torres/', '/gastronomia/cerveceria-bar-la-plaza/']
  },
  {
    section: 'gastronomia',
    slug: 'cerveceria-bar-la-plaza',
    schemaType: 'Restaurant',
    title: 'Cervecería Bar La Plaza en Orce · Terraza en Plaza Nueva',
    description: 'Cervecería Bar La Plaza en Plaza Nueva de Orce: terraza, tapas y ambiente local. Teléfono 618 77 11 48 y WhatsApp.',
    h1: 'Cervecería Bar La Plaza',
    badge: 'Cervecería y Terraza · Plaza Nueva',
    image: '/fotos/restaurantes/la-plaza-1.jpg',
    appHash: '#carta-la-plaza',
    tel: '618771148',
    telDisplay: '618 77 11 48',
    whatsapp: '34618771148',
    specialty: 'Terraza en la plaza y tapas',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Cerveceria+Bar+La+Plaza+Orce+Granada',
    summary: 'Terraza y tapas en el corazón de la Plaza Nueva de Orce.',
    body: [
      'Ubicada junto al Palacio de los Segura y la Oficina de Turismo, es un punto perfecto para tomar unas tapas al sol en la Plaza Nueva.'
    ],
    related: ['/gastronomia/', '/monumentos/palacio-de-los-segura/', '/info/']
  },
  {
    section: 'gastronomia',
    slug: 'chiringuito-canizo',
    schemaType: 'Restaurant',
    title: 'Chiringuito Cañizo en Orce · Fuencaliente (Temporada de Verano)',
    description: 'Chiringuito Cañizo junto al Manantial de Fuencaliente en Orce: terraza y raciones en temporada de verano. Teléfono 669 03 38 64.',
    h1: 'Chiringuito Cañizo',
    badge: 'Solo Temporada de Verano · Fuencaliente',
    image: '/fotos/restaurantes/canizo-1.jpg',
    appHash: '#carta-canizo',
    tel: '669033864',
    telDisplay: '669 03 38 64',
    whatsapp: '34669033864',
    specialty: 'Raciones de verano y terraza',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Chiringuito+Canizo+Orce+Granada',
    summary: 'Terraza y raciones de verano junto al manantial y piscina natural de Fuencaliente.',
    body: [
      'Abierto durante la temporada estival, el Chiringuito Cañizo es el complemento perfecto para una jornada de baño y descanso en Fuencaliente.'
    ],
    related: ['/actividades/fuencaliente/', '/gastronomia/', '/fiestas/fiestas-de-agosto/']
  }
];

// ============================================================================
// 2. UTILIDADES DE ARCHIVOS Y ESCAPADO HTML
// ============================================================================

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function copyRecursive(src, dest) {
  if (!fs.existsSync(src)) return;
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    ensureDir(dest);
    for (const entry of fs.readdirSync(src)) {
      copyRecursive(path.join(src, entry), path.join(dest, entry));
    }
  } else {
    ensureDir(path.dirname(dest));
    fs.copyFileSync(src, dest);
  }
}

function writePage(relPath, html) {
  const fullPath = path.join(DIST_DIR, relPath);
  ensureDir(path.dirname(fullPath));
  fs.writeFileSync(fullPath, html, 'utf8');
}

// ============================================================================
// 3. PLANTILLA HTML SEO (MISMA IDENTIDAD VISUAL QUE DESCUBRE ORCE)
// ============================================================================

function renderLayout({ urlPath, title, description, image, schemaObjects, activeSection, contentHtml }) {
  const canonical = `${SITE_URL}${urlPath}`;
  const ogImage = image.startsWith('http') ? image : `${SITE_URL}${image}`;

  const navHtml = SECTIONS.map(sec => {
    const isActive = activeSection === sec.slug;
    return `<a href="/${sec.slug}/" class="px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition ${
      isActive ? 'bg-white text-[#B85D3B] shadow-xs' : 'text-stone-600 hover:text-stone-900'
    }">${escapeHtml(sec.navLabel)}</a>`;
  }).join('');

  const schemaScripts = schemaObjects
    .map(obj => `<script type="application/ld+json">${JSON.stringify(obj)}</script>`)
    .join('\n  ');

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}" />
  <meta name="robots" content="index, follow" />
  <link rel="canonical" href="${canonical}" />

  <meta property="og:type" content="website" />
  <meta property="og:locale" content="es_ES" />
  <meta property="og:site_name" content="Descubre Orce" />
  <meta property="og:title" content="${escapeHtml(title)}" />
  <meta property="og:description" content="${escapeHtml(description)}" />
  <meta property="og:url" content="${canonical}" />
  <meta property="og:image" content="${ogImage}" />

  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(title)}" />
  <meta name="twitter:description" content="${escapeHtml(description)}" />
  <meta name="twitter:image" content="${ogImage}" />

  <meta name="theme-color" content="#B85D3B" />
  <link rel="icon" type="image/png" sizes="192x192" href="${SITE_URL}/icon-192.png" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:wght@600;700&display=swap" rel="stylesheet" />
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    body { font-family: 'Inter', system-ui, sans-serif; background-color: #F7F5F0; color: #262926; }
    .font-serif { font-family: 'Playfair Display', Georgia, serif; }
  </style>
  ${schemaScripts}
</head>
<body class="min-h-screen flex flex-col">
  <header class="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-stone-200/80 px-4 py-3">
    <div class="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
      <a href="/" class="flex items-center gap-2.5">
        <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-[#B85D3B] to-amber-700 flex items-center justify-center text-white font-serif font-bold text-sm">DO</div>
        <div>
          <span class="font-serif font-bold text-base text-[#262926] block leading-tight">Descubre Orce</span>
          <span class="text-[10px] font-medium text-stone-500 uppercase tracking-wide">Altiplano · Geoparque de Granada</span>
        </div>
      </a>
      <nav aria-label="Secciones principales" class="flex flex-wrap items-center gap-1 bg-stone-100 p-1 rounded-2xl border border-stone-200/80">
        ${navHtml}
      </nav>
    </div>
  </header>

  <main class="flex-1 max-w-5xl w-full mx-auto px-4 py-6 sm:py-8 space-y-6">
    ${contentHtml}
  </main>

  <footer class="border-t border-stone-200/80 bg-white/70 px-4 py-6 text-center text-xs text-stone-500 space-y-2">
    <p><strong class="text-stone-700">Descubre Orce</strong> · Guía turística de Orce en el Altiplano y Geoparque de Granada.</p>
    <div class="flex flex-wrap justify-center gap-3 font-semibold">
      <a href="/" class="hover:text-[#B85D3B]">App interactiva</a>
      <a href="/monumentos/" class="hover:text-[#B85D3B]">Monumentos</a>
      <a href="/actividades/" class="hover:text-[#B85D3B]">Actividades</a>
      <a href="/fiestas/" class="hover:text-[#B85D3B]">Fiestas</a>
      <a href="/gastronomia/" class="hover:text-[#B85D3B]">Gastronomía</a>
      <a href="/info/" class="hover:text-[#B85D3B]">Info</a>
    </div>
  </footer>
</body>
</html>`;
}

// ============================================================================
// 4. GENERACIÓN DE SECCIONES (NIVEL 2) Y PÁGINAS INDIVIDUALES (NIVEL 3)
// ============================================================================

function buildSectionPages() {
  const urls = [];

  for (const sec of SECTIONS) {
    const urlPath = `/${sec.slug}/`;
    const childPages = PAGES.filter(p => p.section === sec.slug);

    const cardsHtml = childPages.map(p => `
      <article class="bg-white rounded-3xl overflow-hidden border border-stone-200/80 shadow-xs flex flex-col">
        <a href="/${p.section}/${p.slug}/" class="block h-44 bg-stone-200 overflow-hidden">
          <img src="${p.image}" alt="${escapeHtml(p.h1)} en Orce" loading="lazy" class="w-full h-full object-cover hover:scale-105 transition duration-300" />
        </a>
        <div class="p-4 flex-1 flex flex-col justify-between space-y-3">
          <div class="space-y-1.5">
            <span class="inline-block text-[10px] font-bold uppercase tracking-wider text-[#B85D3B] bg-amber-50 px-2.5 py-0.5 rounded-full">${escapeHtml(p.badge)}</span>
            <h2 class="font-serif font-bold text-lg text-[#262926] leading-snug">
              <a href="/${p.section}/${p.slug}/" class="hover:text-[#B85D3B] transition">${escapeHtml(p.h1)}</a>
            </h2>
            <p class="text-xs sm:text-sm text-stone-600 leading-relaxed">${escapeHtml(p.summary)}</p>
          </div>
          <a href="/${p.section}/${p.slug}/" class="inline-flex items-center justify-center py-2.5 px-4 rounded-xl bg-[#B85D3B] hover:bg-[#a14f31] text-white text-xs font-semibold transition">
            Ver guía completa →
          </a>
        </div>
      </article>
    `).join('');

    const schemas = [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: sec.h1,
        description: sec.description,
        url: `${SITE_URL}${urlPath}`
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Inicio', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: sec.navLabel, item: `${SITE_URL}${urlPath}` }
        ]
      }
    ];

    const contentHtml = `
      <nav aria-label="Migas de pan" class="text-xs text-stone-500 flex items-center gap-1.5">
        <a href="/" class="hover:text-[#B85D3B]">Inicio</a>
        <span>›</span>
        <span class="font-semibold text-stone-700">${escapeHtml(sec.navLabel)}</span>
      </nav>

      <section class="bg-white rounded-3xl p-5 sm:p-7 border border-stone-200/80 space-y-3">
        <h1 class="font-serif font-bold text-2xl sm:text-3xl text-[#262926]">${escapeHtml(sec.h1)}</h1>
        <p class="text-sm sm:text-base text-stone-600 leading-relaxed max-w-3xl">${escapeHtml(sec.intro)}</p>
        <div class="pt-1">
          <a href="/${sec.appHash}" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#4A5D4E] hover:bg-[#3e4e41] text-white text-xs sm:text-sm font-semibold transition">
            📱 Abrir en la app interactiva (mapa GPS, 3 idiomas y modo offline)
          </a>
        </div>
      </section>

      ${childPages.length ? `<section class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">${cardsHtml}</section>` : ''}
    `;

    const html = renderLayout({
      urlPath,
      title: sec.title,
      description: sec.description,
      image: sec.heroImage,
      schemaObjects: schemas,
      activeSection: sec.slug,
      contentHtml
    });

    writePage(path.join(sec.slug, 'index.html'), html);
    urls.push({ loc: `${SITE_URL}${urlPath}`, priority: '0.9' });
  }

  return urls;
}

function buildDetailPages() {
  const urls = [];
  const labelByUrl = new Map();
  for (const s of SECTIONS) labelByUrl.set(`/${s.slug}/`, s.h1);
  for (const p of PAGES) labelByUrl.set(`/${p.section}/${p.slug}/`, p.h1);

  for (const p of PAGES) {
    const sec = SECTIONS.find(s => s.slug === p.section);
    const urlPath = `/${p.section}/${p.slug}/`;
    const waMsg = encodeURIComponent(`Hola, me gustaría consultar disponibilidad / hacer una reserva en ${p.h1}.`);

    const schemaEntity = {
      '@context': 'https://schema.org',
      '@type': p.schemaType,
      name: p.h1,
      description: p.description,
      image: `${SITE_URL}${p.image}`,
      url: `${SITE_URL}${urlPath}`,
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Orce',
        addressRegion: 'Granada',
        addressCountry: 'ES'
      }
    };
    if (p.telDisplay) schemaEntity.telephone = `+34 ${p.telDisplay}`;

    const breadcrumbSchema = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: sec.navLabel, item: `${SITE_URL}/${sec.slug}/` },
        { '@type': 'ListItem', position: 3, name: p.h1, item: `${SITE_URL}${urlPath}` }
      ]
    };

    const actionsHtml = `
      <div class="flex flex-wrap gap-2.5 pt-2">
        <a href="/${p.appHash}" class="px-4 py-3 rounded-2xl bg-[#B85D3B] hover:bg-[#a14f31] text-white text-xs sm:text-sm font-bold transition">
          ${p.schemaType === 'Restaurant' ? '🍽️ Ver carta digital en la app' : '📱 Ver en la app interactiva'}
        </a>
        ${p.whatsapp ? `<a href="https://api.whatsapp.com/send?phone=${p.whatsapp}&text=${waMsg}" target="_blank" rel="noopener" class="px-4 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold transition">💬 WhatsApp</a>` : ''}
        ${p.tel ? `<a href="tel:${p.tel}" class="px-4 py-3 rounded-2xl bg-[#4A5D4E] hover:bg-[#3e4e41] text-white text-xs sm:text-sm font-bold transition">📞 ${escapeHtml(p.telDisplay)}</a>` : ''}
        ${p.mapsUrl ? `<a href="${p.mapsUrl}" target="_blank" rel="noopener" class="px-4 py-3 rounded-2xl bg-stone-100 hover:bg-stone-200 text-[#262926] text-xs sm:text-sm font-semibold transition">📍 Ver en Google Maps</a>` : ''}
      </div>
    `;

    const relatedHtml = p.related && p.related.length ? `
      <section class="bg-white rounded-3xl p-5 border border-stone-200/80 space-y-3">
        <h2 class="font-serif font-bold text-lg text-[#262926]">También te puede interesar en Orce</h2>
        <div class="flex flex-wrap gap-2">
          ${p.related.map(href => `
            <a href="${href}" class="px-3.5 py-2 rounded-xl bg-[#F7F5F0] hover:bg-amber-50 border border-stone-200 text-xs sm:text-sm font-semibold text-[#262926] hover:text-[#B85D3B] transition">
              ${escapeHtml(labelByUrl.get(href) || href)} →
            </a>
          `).join('')}
        </div>
      </section>
    ` : '';

    const contentHtml = `
      <nav aria-label="Migas de pan" class="text-xs text-stone-500 flex flex-wrap items-center gap-1.5">
        <a href="/" class="hover:text-[#B85D3B]">Inicio</a>
        <span>›</span>
        <a href="/${sec.slug}/" class="hover:text-[#B85D3B]">${escapeHtml(sec.navLabel)}</a>
        <span>›</span>
        <span class="font-semibold text-stone-700">${escapeHtml(p.h1)}</span>
      </nav>

      <article class="bg-white rounded-3xl overflow-hidden border border-stone-200/80 shadow-xs">
        <div class="relative h-56 sm:h-72 bg-stone-200">
          <img src="${p.image}" alt="${escapeHtml(p.h1)} en Orce (Granada)" class="w-full h-full object-cover" />
          <div class="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent"></div>
          <div class="absolute bottom-4 left-5 right-5 text-white space-y-1">
            <span class="inline-block text-[11px] font-bold bg-[#B85D3B]/90 px-3 py-0.5 rounded-full">${escapeHtml(p.badge)}</span>
            <h1 class="font-serif font-bold text-2xl sm:text-3xl leading-tight">${escapeHtml(p.h1)}</h1>
          </div>
        </div>

        <div class="p-5 sm:p-7 space-y-4">
          <p class="text-sm sm:text-base font-medium text-[#262926] leading-relaxed">${escapeHtml(p.summary)}</p>
          ${p.specialty ? `<p class="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-amber-900 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-xl">⭐ Especialidad: ${escapeHtml(p.specialty)}</p>` : ''}
          ${p.body.map(par => `<p class="text-sm sm:text-base text-stone-700 leading-relaxed">${escapeHtml(par)}</p>`).join('')}
          ${actionsHtml}
        </div>
      </article>

      ${relatedHtml}
    `;

    const html = renderLayout({
      urlPath,
      title: p.title,
      description: p.description,
      image: p.image,
      schemaObjects: [schemaEntity, breadcrumbSchema],
      activeSection: p.section,
      contentHtml
    });

    writePage(path.join(p.section, p.slug, 'index.html'), html);
    urls.push({ loc: `${SITE_URL}${urlPath}`, priority: '0.8' });
  }

  return urls;
}

// ============================================================================
// 5. SITEMAP.XML, ROBOTS.TXT Y EJECUCIÓN PRINCIPAL
// ============================================================================

function buildSitemapAndRobots(allUrls) {
  const xmlItems = allUrls.map(u => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${u.priority}</priority>
  </url>`).join('\n');

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${xmlItems}
</urlset>
`;

  const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;

  writePage('sitemap.xml', sitemapXml);
  writePage('robots.txt', robotsTxt);
}

function main() {
  if (fs.existsSync(DIST_DIR)) {
    fs.rmSync(DIST_DIR, { recursive: true, force: true });
  }
  ensureDir(DIST_DIR);

  // Copiar la aplicación principal y recursos estáticos existentes
  const rootFiles = ['index.html', 'manifest.json', 'sw.js', 'CNAME', 'icon-192.png', 'icon-512.png', 'favicon.ico'];
  for (const file of rootFiles) {
    if (fs.existsSync(file)) copyRecursive(file, path.join(DIST_DIR, file));
  }

  // Conservar archivos de verificación de Google Search Console (google*.html)
  for (const entry of fs.readdirSync('.')) {
    if (/^google[a-z0-9]+\.html$/i.test(entry)) {
      copyRecursive(entry, path.join(DIST_DIR, entry));
    }
  }

  // Copiar carpeta de fotografías
  if (fs.existsSync('fotos')) {
    copyRecursive('fotos', path.join(DIST_DIR, 'fotos'));
  }

  // Generar páginas SEO reales (Nivel 2 + Nivel 3)
  const sectionUrls = buildSectionPages();
  const detailUrls = buildDetailPages();
  const allUrls = [
    { loc: `${SITE_URL}/`, priority: '1.0' },
    ...sectionUrls,
    ...detailUrls
  ];

  buildSitemapAndRobots(allUrls);
  console.log(`✅ SEO generado correctamente en dist/ (${allUrls.length} URLs en sitemap.xml)`);
}

main();
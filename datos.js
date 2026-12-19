// =============================================================================
// DATOS DE DESCUBRE ORCE (OPCIÓN C: index.html + datos.js + Google Sheets)
// =============================================================================
// Este archivo guarda los textos fijos, monumentos, fiestas, rutas, recetas,
// el diccionario base (132 palabras) y el directorio con sus teléfonos reales.
// Si solo cambias diseño o botones, NO tienes que tocar este archivo.
// =============================================================================

const ORCE_CONFIG = {
  // 1. Pestaña "Eventos" de Google Sheets (ya conectada y funcionando)
  eventosCsvUrl: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRQsgRk0O34OeDoI3yzsmzrpYjg9e_x0PMp7JsXP_nI4FX1KQmoMmxzNFGSYemj_mbYxCNpzCxfzFgn/pub?output=csv',

  // 2. Pestaña "Diccionario" de Google Sheets (opcional)
  // Pega aquí el enlace CSV al publicar la pestaña "Diccionario".
  // Mientras esté vacío '', se muestran las 132 palabras base de este archivo.
  diccionarioCsvUrl: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRQsgRk0O34OeDoI3yzsmzrpYjg9e_x0PMp7JsXP_nI4FX1KQmoMmxzNFGSYemj_mbYxCNpzCxfzFgn/pub?gid=1619617174&single=true&output=csv',

  // 3. Pestañas individuales de "Cartas" en Google Sheets (1 pestaña por restaurante)
  // Pega aquí el enlace CSV de cada pestaña publicada ("Archivo -> Compartir -> Publicar en la web -> CSV").
  // Mientras un restaurante esté vacío '', muestra el aviso para consultar por teléfono o WhatsApp.
  cartasCsvUrls: {
    'salero': 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRQsgRk0O34OeDoI3yzsmzrpYjg9e_x0PMp7JsXP_nI4FX1KQmoMmxzNFGSYemj_mbYxCNpzCxfzFgn/pub?gid=136835259&single=true&output=csv',     // Pestaña: Carta Salero (El Rincón del Salero)
    'maricruz': 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRQsgRk0O34OeDoI3yzsmzrpYjg9e_x0PMp7JsXP_nI4FX1KQmoMmxzNFGSYemj_mbYxCNpzCxfzFgn/pub?gid=1070135749&single=true&output=csv',   // Pestaña: Carta Maricruz (Bar Restaurante Maricruz)
    'alcazaba': 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRQsgRk0O34OeDoI3yzsmzrpYjg9e_x0PMp7JsXP_nI4FX1KQmoMmxzNFGSYemj_mbYxCNpzCxfzFgn/pub?gid=163112796&single=true&output=csv',   // Pestaña: Carta Alcazaba (Restaurante La Alcazaba)
    'la-plaza': 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRQsgRk0O34OeDoI3yzsmzrpYjg9e_x0PMp7JsXP_nI4FX1KQmoMmxzNFGSYemj_mbYxCNpzCxfzFgn/pub?gid=861492557&single=true&output=csv',   // Pestaña: Carta La Plaza (Cervecería Bar La Plaza)
    'canizo': 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRQsgRk0O34OeDoI3yzsmzrpYjg9e_x0PMp7JsXP_nI4FX1KQmoMmxzNFGSYemj_mbYxCNpzCxfzFgn/pub?gid=482846829&single=true&output=csv'      // Pestaña: Carta Cañizo (Chiringuito Cañizo)
  },

  // (Opcional) Solo si algún día prefieres una única pestaña compartida con columna "restaurante".
  // Si usas cartasCsvUrls arriba, deja esto vacío ''.
  cartasCsvUrl: '',

  // Coordenadas de Plaza Nueva (punto de partida orientativo si no hay señal GPS)
  orceCenterCoords: [37.7219, -2.4792],

  // Dominio oficial para enlaces canónicos
  canonicalOrigin: 'https://descubreorce.es'
};

// =============================================================================
// TEXTOS DE INTERFAZ (ES / FR / EN)
// =============================================================================
const UI_TEXTS = {
  es: {
    navMonumentos: 'Monumentos',
    navActividades: 'Actividades',
    navTradiciones: 'Fiestas',
    navGastronomia: 'Gastronomía',
    navInfo: 'Info',
    pwaTitle: 'Instala la app en tu móvil',
    pwaSubtitle: 'Accede más rápido, sin internet y sin ocupar espacio',
    pwaBtn: 'Añadir a inicio',
    pwaInstalledToast: '¡Descubre Orce instalada en tu pantalla de inicio!',
    pwaIosTitle: 'Añadir a pantalla de inicio',
    pwaIosIntro: 'Instala Descubre Orce como aplicación en tu iPhone o iPad en dos sencillos pasos:',
    pwaIosStep1: 'Pulsa el botón Compartir (el cuadrado con la flecha hacia arriba) en la barra de Safari.',
    pwaIosStep2: 'Desliza hacia abajo y selecciona «Añadir a pantalla de inicio».',
    pwaIosDoneBtn: 'Ya la he añadido',
    pwaIgAndroidIntro: 'El navegador interno de Instagram no permite instalar apps directamente. Ábrela en Chrome en dos pasos:',
    pwaIgAndroidStep1: 'Pulsa el icono de los tres puntos (⋮) en la esquina superior derecha de Instagram.',
    pwaIgAndroidStep2: 'Elige «Abrir en Chrome» (o «Abrir en el navegador») y pulsa «Añadir a inicio».',
    pwaCloseLabel: 'Cerrar aviso de instalación',
    monTitle: 'Patrimonio y Prehistoria',
    monSubtitle: 'Monumentos históricos y yacimientos de referencia internacional',
    filterAll: 'Todos',
    filterMon: 'Monumentos',
    filterPre: 'Prehistoria',
    readMore: 'Ver historia y detalles',
    curiosityLabel: '¿Sabías que...?',
    howToGet: 'Cómo llegar',
    routeKicker: 'Mapa y ruta en Orce',
    routeWalk: 'A pie',
    routeDrive: 'Coche',
    routeSatellite: 'Satélite',
    routeMap: 'Mapa',
    routeRecenter: 'Centrar',
    routeLocating: 'Localizando tu posición GPS...',
    routeReadyWalk: 'Ruta a pie calculada desde tu ubicación actual',
    routeReadyDrive: 'Ruta en coche calculada desde tu ubicación actual',
    routeGpsOffline: 'GPS por satélite activo · Cobertura débil o sin datos (mostrando mapa guardado)',
    routeFallbackPlazaWalk: 'Sin acceso al GPS · Mostrando ruta a pie orientativa desde Plaza Nueva (centro de Orce)',
    routeFallbackPlazaDrive: 'Sin acceso al GPS · Mostrando ruta en coche orientativa desde Plaza Nueva (centro de Orce)',
    routeDistance: 'Distancia',
    routeDurationWalk: 'Tiempo estimado a pie',
    routeDurationDrive: 'Tiempo estimado en coche',
    routeExternalMaps: 'Abrir en Google Maps',
    actTitle: 'Actividades y Naturaleza',
    actSubtitle: 'Agenda cultural, baños termales, miradores y senderismo',
    calTitle: 'Calendario',
    calLive: 'En vivo',
    calLocal: 'Agenda base',
    calSelectHint: 'Pulsa en un día destacado para ver los detalles de la actividad.',
    calNoEventsDay: 'No hay actividades programadas para este día.',
    calViewPoster: 'Toca para ampliar cartel',
    upcomingToday: 'Qué hacer hoy',
    upcomingTomorrow: 'Mañana en Orce',
    upcomingSoon: 'Próximo evento',
    upcomingCta: 'Ver agenda',
    routesTitle: 'Rutas de Senderismo',
    routesSubtitle: 'Trazados detallados con enlace oficial a Wikiloc y ficha PDF descargable',
    statDist: 'Distancia',
    statElev: 'Desnivel',
    statTime: 'Tiempo',
    btnWikiloc: 'Ver en Wikiloc',
    btnPdf: 'Descargar PDF con mapa',
    servicesLabel: 'Servicios:',
    tradicionesTitle: 'Fiestas y Cultura Viva',
    tradicionesSubtitle: 'Fiestas populares y el vocabulario propio de Orce',
    subFiestas: 'Fiestas',
    subDiccionario: 'Diccionario Orcerino',
    wordOfTheDay: 'Palabra del día',
    shareWhatsapp: 'WhatsApp',
    shareIgStory: 'Instagram',
    shareOther: 'Compartir',
    shareStoryReadyToast: 'Imagen guardada · Abriendo Historias de Instagram...',
    shareCopiedToast: 'Palabra del día copiada para compartir',
    shareLinkBtn: 'Compartir',
    shareLinkCopiedToast: 'Enlace copiado para compartir',
    dictSearchPlaceholder: 'Buscar palabra o significado...',
    dictAllLetters: 'Todas',
    dictWordsCount: 'palabras registradas',
    dictLiveBadge: 'En vivo',
    dictEmptySearch: 'No hay palabras que coincidan con tu búsqueda o letra seleccionada.',
    traditionLabel: 'Tradición y Simbología',
    keyMomentsLabel: 'Elementos y momentos clave',
    gastroTitle: 'Gastronomía de Orce',
    gastroSubtitle: 'Dónde comer en Orce, contacto directo y recetas tradicionales del Altiplano',
    subRestaurantes: 'Restaurantes',
    subRecetas: 'Recetas',
    gastroOrderNote: 'El orden de los restaurantes cambia aleatoriamente en cada visita para dar la misma visibilidad a todos.',
    btnMenu: 'Ver carta',
    carouselPrev: 'Foto anterior',
    carouselNext: 'Foto siguiente',
    menuTitle: 'Carta digital',
    menuLiveBadge: 'Actualizada',
    menuNotice: 'Estamos incorporando los platos y precios actualizados de este establecimiento. Mientras tanto, consulta los platos y sugerencias del día directamente por teléfono o WhatsApp.',
    menuEmptyCat: 'Todavía no hay platos publicados en esta categoría.',
    menuCategories: {
      tapas: 'Tapas',
      raciones: 'Raciones',
      carnes: 'Carnes y Brasas',
      postres: 'Postres',
      bebidas: 'Bebidas'
    },
    recipesComingSoonBadge: 'Próximamente',
    recipesComingSoonTitle: 'Próximamente: videorrecetas y nuevas recetas locales',
    recipesComingSoonDesc: 'Estamos preparando vídeos paso a paso y nuevas recetas tradicionales de Orce. Mientras tanto, puedes consultar aquí las 6 recetas por escrito.',
    gastroProductsTitle: 'Sabores del Altiplano',
    gastroProductsText: 'La cocina tradicional de Orce combina productos humildes de huerta, cereal y matanza con la gran estrella de la comarca: el cordero segureño y los embutidos caseros.',
    recetasSeeBtn: 'Ver ingredientes y elaboración',
    recetasIngredients: 'Ingredientes tradicionales',
    recetasSteps: 'Elaboración paso a paso',
    recetasTip: 'Nota tradicional',
    infoTitle: 'Info Práctica de Orce',
    infoSubtitle: 'Alojamientos, Oficina de Turismo, cafeterías, compras, servicios y teléfonos útiles',
    infoGastroBannerTitle: '¿Buscas dónde comer o recetas locales?',
    infoGastroBannerDesc: 'Consulta los 5 restaurantes de Orce con llamada, WhatsApp y mapa en la nueva sección Gastronomía.',
    infoGastroBannerBtn: 'Ir a Gastronomía →',
    oficinaTitle: 'Oficina de Turismo de Orce',
    oficinaDesc: 'Horarios de apertura y reserva de visitas guiadas (Fuente Nueva, Cerro de la Virgen, Alcazaba y Palacio de los Segura).',
    alojamientoTitle: 'Alojamiento Local',
    alojamientoText: 'Para pernoctar, Orce ofrece alojamientos rurales y tradicionales casas cueva excavadas en la tierra, que mantienen una temperatura constante y muy confortable durante todo el año.',
    dirTitle: 'Cafeterías, Compras y Servicios',
    tabCafeterias: 'Cafeterías',
    tabComida: 'Comida y Súper',
    tabServicios: 'Otros Servicios',
    btnCall: 'Llamar',
    btnMap: 'Mapa',
    btnWhatsapp: 'WhatsApp',
    consejosTitle: 'Consejos Prácticos',
    consejosList: [
      'Clima continental seco (~900 m altitud): en verano haz las rutas a primera hora; en otoño e invierno lleva abrigo aunque haga sol al mediodía.',
      'El casco histórico se recorre a pie en 15–20 minutos; para Fuente Nueva o Venta Micena es necesario vehículo.'
    ],
    emergenciasTitle: 'Emergencias y Servicios',
    emergenciasText: 'Teléfono único de emergencias (Sanidad, Guardia Civil, Bomberos): 112. Orce dispone de Centro de Salud, farmacia, cajeros, tiendas de alimentación y bares en el casco urbano.',
    emergenciasCallBtn: 'Llamar al 112'
  },
  fr: {
    navMonumentos: 'Monuments',
    navActividades: 'Activités',
    navTradiciones: 'Fêtes',
    navGastronomia: 'Gastronomie',
    navInfo: 'Info',
    pwaTitle: 'Installez l’appli sur votre mobile',
    pwaSubtitle: 'Accès rapide, hors ligne et sans occuper d’espace',
    pwaBtn: 'Ajouter à l’accueil',
    pwaInstalledToast: 'Descubre Orce installée sur votre écran d’accueil !',
    pwaIosTitle: 'Ajouter à l’écran d’accueil',
    pwaIosIntro: 'Installez Descubre Orce comme application sur votre iPhone ou iPad en deux étapes :',
    pwaIosStep1: 'Appuyez sur le bouton Partager (le carré avec la flèche vers le haut) dans Safari.',
    pwaIosStep2: 'Faites défiler vers le bas et sélectionnez « Sur l’écran d’accueil ».',
    pwaIosDoneBtn: 'C’est fait',
    pwaIgAndroidIntro: 'Le navigateur intégré d’Instagram ne permet pas d’installer l’appli directement. Ouvrez-la dans Chrome en deux étapes :',
    pwaIgAndroidStep1: 'Appuyez sur les trois points (⋮) en haut à droite dans Instagram.',
    pwaIgAndroidStep2: 'Sélectionnez « Ouvrir dans Chrome » (ou « Ouvrir dans le navigateur ») puis « Ajouter à l’écran d’accueil ».',
    pwaCloseLabel: 'Fermer l’avis d’installation',
    monTitle: 'Patrimoine et Préhistoire',
    monSubtitle: 'Monuments historiques et sites archéologiques de renommée internationale',
    filterAll: 'Tous',
    filterMon: 'Monuments',
    filterPre: 'Préhistoire',
    readMore: 'Voir l’histoire et les détails',
    curiosityLabel: 'Le saviez-vous ?',
    howToGet: 'Itinéraire',
    routeKicker: 'Carte et itinéraire à Orce',
    routeWalk: 'À pied',
    routeDrive: 'Voiture',
    routeSatellite: 'Satellite',
    routeMap: 'Carte',
    routeRecenter: 'Centrer',
    routeLocating: 'Localisation de votre position GPS...',
    routeReadyWalk: 'Itinéraire à pied calculé depuis votre position actuelle',
    routeReadyDrive: 'Itinéraire en voiture calculé depuis votre position actuelle',
    routeGpsOffline: 'GPS satellite actif · Signal faible ou hors ligne (carte en cache affichée)',
    routeFallbackPlazaWalk: 'Sans accès GPS · Itinéraire à pied indicatif depuis la Plaza Nueva (centre d’Orce)',
    routeFallbackPlazaDrive: 'Sans accès GPS · Itinéraire en voiture indicatif depuis la Plaza Nueva (centre d’Orce)',
    routeDistance: 'Distance',
    routeDurationWalk: 'Temps estimé à pied',
    routeDurationDrive: 'Temps estimé en voiture',
    routeExternalMaps: 'Ouvrir dans Google Maps',
    actTitle: 'Activités et Nature',
    actSubtitle: 'Agenda culturel, bains thermaux, belvédères et randonnée',
    calTitle: 'Calendrier',
    calLive: 'En direct',
    calLocal: 'Agenda de base',
    calSelectHint: 'Appuyez sur un jour surligné pour voir les détails de l’activité.',
    calNoEventsDay: 'Aucune activité programmée pour ce jour.',
    calViewPoster: 'Appuyer pour agrandir l’affiche',
    upcomingToday: 'À faire aujourd’hui',
    upcomingTomorrow: 'Demain à Orce',
    upcomingSoon: 'Prochain événement',
    upcomingCta: 'Agenda',
    routesTitle: 'Itinéraires de Randonnée',
    routesSubtitle: 'Tracés détaillés avec lien officiel Wikiloc et fiche PDF téléchargeable',
    statDist: 'Distance',
    statElev: 'Dénivelé',
    statTime: 'Durée',
    btnWikiloc: 'Voir sur Wikiloc',
    btnPdf: 'Télécharger PDF avec carte',
    servicesLabel: 'Services :',
    tradicionesTitle: 'Fêtes et Culture Vivante',
    tradicionesSubtitle: 'Fêtes populaires et vocabulaire typique d’Orce',
    subFiestas: 'Fêtes',
    subDiccionario: 'Dictionnaire Orcerino',
    wordOfTheDay: 'Mot du jour',
    shareWhatsapp: 'WhatsApp',
    shareIgStory: 'Instagram',
    shareOther: 'Partager',
    shareStoryReadyToast: 'Image enregistrée · Ouverture des Stories Instagram...',
    shareCopiedToast: 'Mot du jour copié dans le presse-papiers',
    shareLinkBtn: 'Partager',
    shareLinkCopiedToast: 'Lien copié dans le presse-papiers',
    dictSearchPlaceholder: 'Rechercher un mot ou sa définition...',
    dictAllLetters: 'Toutes',
    dictWordsCount: 'mots enregistrés',
    dictLiveBadge: 'En direct',
    dictEmptySearch: 'Aucun mot ne correspond à votre recherche ou à la lettre choisie.',
    traditionLabel: 'Tradition et Symbolique',
    keyMomentsLabel: 'Éléments et moments clés',
    gastroTitle: 'Gastronomie d’Orce',
    gastroSubtitle: 'Où manger à Orce, contact direct et recettes traditionnelles de l’Altiplano',
    subRestaurantes: 'Restaurants',
    subRecetas: 'Recettes',
    gastroOrderNote: 'L’ordre des restaurants change aléatoirement à chaque visite afin de leur offrir la même visibilité.',
    btnMenu: 'Voir la carte',
    carouselPrev: 'Photo précédente',
    carouselNext: 'Photo suivante',
    menuTitle: 'Carte numérique',
    menuLiveBadge: 'À jour',
    menuNotice: 'Nous ajoutons actuellement les plats et tarifs mis à jour de cet établissement. En attendant, consultez les suggestions du jour par téléphone ou WhatsApp.',
    menuEmptyCat: 'Aucun plat n’est encore publié dans cette catégorie.',
    menuCategories: {
      tapas: 'Tapas',
      raciones: 'Plats à partager',
      carnes: 'Viandes et grillades',
      postres: 'Desserts',
      bebidas: 'Boissons'
    },
    recipesComingSoonBadge: 'Bientôt',
    recipesComingSoonTitle: 'Bientôt : recettes vidéo et nouvelles recettes locales',
    recipesComingSoonDesc: 'Nous préparons des vidéos pas à pas et de nouvelles recettes traditionnelles d’Orce. En attendant, retrouvez ici les 6 recettes par écrit.',
    gastroProductsTitle: 'Saveurs de l’Altiplano',
    gastroProductsText: 'La cuisine traditionnelle d’Orce marie les produits du potager, les céréales et la charcuterie artisanale avec la spécialité de la région : l’agneau segureño.',
    recetasSeeBtn: 'Voir ingrédients et préparation',
    recetasIngredients: 'Ingrédients traditionnels',
    recetasSteps: 'Préparation étape par étape',
    recetasTip: 'Note traditionnelle',
    infoTitle: 'Infos Pratiques d’Orce',
    infoSubtitle: 'Hébergements, Office de Tourisme, cafés, commerces, services et numéros utiles',
    infoGastroBannerTitle: 'Vous cherchez où manger ou des recettes locales ?',
    infoGastroBannerDesc: 'Retrouvez les 5 restaurants d’Orce avec appel, WhatsApp et carte dans la section Gastronomie.',
    infoGastroBannerBtn: 'Aller à Gastronomie →',
    oficinaTitle: 'Office de Tourisme d’Orce',
    oficinaDesc: 'Horaires d’ouverture et réservation de visites guidées (Fuente Nueva, Cerro de la Virgen, Alcazaba et Palacio de los Segura).',
    alojamientoTitle: 'Hébergement Local',
    alojamientoText: 'Pour dormir, le village propose des gîtes ruraux et des maisons troglodytes traditionnelles conservant une température constante toute l’année.',
    dirTitle: 'Cafés, Commerces et Services',
    tabCafeterias: 'Cafés',
    tabComida: 'Alimentation',
    tabServicios: 'Autres Services',
    btnCall: 'Appeler',
    btnMap: 'Carte',
    btnWhatsapp: 'WhatsApp',
    consejosTitle: 'Conseils Pratiques',
    consejosList: [
      'Climat continental sec (~900 m d’altitude) : en été, partez randonner tôt le matin ; en automne et en hiver, prévoyez des vêtements chauds.',
      'Le centre historique se visite à pied en 15–20 minutes ; un véhicule est nécessaire pour rejoindre Fuente Nueva ou Venta Micena.'
    ],
    emergenciasTitle: 'Urgences et Services',
    emergenciasText: 'Numéro unique d’urgence (Santé, Guardia Civil, Pompiers) : 112. Orce dispose d’un centre de santé, d’une pharmacie, de distributeurs et de commerces.',
    emergenciasCallBtn: 'Appeler le 112'
  },
  en: {
    navMonumentos: 'Monuments',
    navActividades: 'Activities',
    navTradiciones: 'Festivals',
    navGastronomia: 'Gastronomy',
    navInfo: 'Info',
    pwaTitle: 'Install the app on your phone',
    pwaSubtitle: 'Faster access, offline support and almost zero storage',
    pwaBtn: 'Add to Home Screen',
    pwaInstalledToast: 'Descubre Orce installed on your home screen!',
    pwaIosTitle: 'Add to Home Screen',
    pwaIosIntro: 'Install Descubre Orce as an app on your iPhone or iPad in two easy steps:',
    pwaIosStep1: 'Tap the Share button (the square with an upward arrow) in Safari’s toolbar.',
    pwaIosStep2: 'Scroll down and tap “Add to Home Screen”.',
    pwaIosDoneBtn: 'I’ve added it',
    pwaIgAndroidIntro: 'Instagram’s built-in browser does not allow direct app installation. Open it in Chrome in two steps:',
    pwaIgAndroidStep1: 'Tap the three dots (⋮) in the top-right corner of Instagram.',
    pwaIgAndroidStep2: 'Select “Open in Chrome” (or “Open in browser”) and tap “Add to Home Screen”.',
    pwaCloseLabel: 'Dismiss install prompt',
    monTitle: 'Heritage & Prehistory',
    monSubtitle: 'Historical monuments and internationally renowned archaeological sites',
    filterAll: 'All',
    filterMon: 'Monuments',
    filterPre: 'Prehistory',
    readMore: 'View history & details',
    curiosityLabel: 'Did you know...?',
    howToGet: 'Directions',
    routeKicker: 'Map & directions in Orce',
    routeWalk: 'On foot',
    routeDrive: 'By car',
    routeSatellite: 'Satellite',
    routeMap: 'Map',
    routeRecenter: 'Recentre',
    routeLocating: 'Finding your GPS location...',
    routeReadyWalk: 'Walking route calculated from your current location',
    routeReadyDrive: 'Driving route calculated from your current location',
    routeGpsOffline: 'Satellite GPS active · Weak or offline signal (showing cached map)',
    routeFallbackPlazaWalk: 'No GPS access · Showing indicative walking route from Plaza Nueva (Orce centre)',
    routeFallbackPlazaDrive: 'No GPS access · Showing indicative driving route from Plaza Nueva (Orce centre)',
    routeDistance: 'Distance',
    routeDurationWalk: 'Est. walking time',
    routeDurationDrive: 'Est. driving time',
    routeExternalMaps: 'Open in Google Maps',
    actTitle: 'Activities & Nature',
    actSubtitle: 'Cultural calendar, thermal spring, viewpoints and hiking trails',
    calTitle: 'Calendar',
    calLive: 'Live',
    calLocal: 'Base schedule',
    calSelectHint: 'Tap a highlighted day to see the activity details.',
    calNoEventsDay: 'No activities scheduled for this day.',
    calViewPoster: 'Tap to enlarge poster',
    upcomingToday: 'What’s on today',
    upcomingTomorrow: 'Tomorrow in Orce',
    upcomingSoon: 'Upcoming event',
    upcomingCta: 'Calendar',
    routesTitle: 'Hiking Trails',
    routesSubtitle: 'Detailed routes with official Wikiloc link and downloadable PDF map',
    statDist: 'Distance',
    statElev: 'Elevation',
    statTime: 'Duration',
    btnWikiloc: 'View on Wikiloc',
    btnPdf: 'Download PDF with map',
    servicesLabel: 'Facilities:',
    tradicionesTitle: 'Festivals & Living Culture',
    tradicionesSubtitle: 'Local festivals and Orce’s own traditional vocabulary',
    subFiestas: 'Festivals',
    subDiccionario: 'Orcerino Dictionary',
    wordOfTheDay: 'Word of the day',
    shareWhatsapp: 'WhatsApp',
    shareIgStory: 'Instagram',
    shareOther: 'Share',
    shareStoryReadyToast: 'Image saved · Opening Instagram Stories...',
    shareCopiedToast: 'Word of the day copied to clipboard',
    shareLinkBtn: 'Share',
    shareLinkCopiedToast: 'Link copied to clipboard',
    dictSearchPlaceholder: 'Search word or meaning...',
    dictAllLetters: 'All',
    dictWordsCount: 'recorded words',
    dictLiveBadge: 'Live',
    dictEmptySearch: 'No words match your search or selected letter.',
    traditionLabel: 'Tradition & Symbolism',
    keyMomentsLabel: 'Key elements and moments',
    gastroTitle: 'Orce Gastronomy',
    gastroSubtitle: 'Where to eat in Orce, direct contact and traditional Altiplano recipes',
    subRestaurantes: 'Restaurants',
    subRecetas: 'Recipes',
    gastroOrderNote: 'Restaurants are shown in random order on every visit so all venues get equal visibility.',
    btnMenu: 'View menu',
    carouselPrev: 'Previous photo',
    carouselNext: 'Next photo',
    menuTitle: 'Digital menu',
    menuLiveBadge: 'Updated',
    menuNotice: 'We are currently adding this venue’s updated dishes and prices. In the meantime, ask about today’s specials directly by phone or WhatsApp.',
    menuEmptyCat: 'No dishes have been published in this category yet.',
    menuCategories: {
      tapas: 'Tapas',
      raciones: 'Sharing plates',
      carnes: 'Grilled meats',
      postres: 'Desserts',
      bebidas: 'Drinks'
    },
    recipesComingSoonBadge: 'Coming soon',
    recipesComingSoonTitle: 'Coming soon: video recipes & new local dishes',
    recipesComingSoonDesc: 'We are preparing step-by-step videos and more traditional Orce recipes. In the meantime, explore the 6 written recipes below.',
    gastroProductsTitle: 'Altiplano Flavours',
    gastroProductsText: 'Orce’s traditional cuisine blends garden produce, grains and homemade cured meats with the region’s star delicacy: Segureño lamb.',
    recetasSeeBtn: 'View ingredients & method',
    recetasIngredients: 'Traditional ingredients',
    recetasSteps: 'Step-by-step preparation',
    recetasTip: 'Local note',
    infoTitle: 'Practical Info · Orce',
    infoSubtitle: 'Stays, Tourist Office, cafés, local shops, services and useful phone numbers',
    infoGastroBannerTitle: 'Looking for where to eat or local recipes?',
    infoGastroBannerDesc: 'Browse Orce’s 5 restaurants with direct call, WhatsApp and map links in the Gastronomy tab.',
    infoGastroBannerBtn: 'Go to Gastronomy →',
    oficinaTitle: 'Orce Tourist Office',
    oficinaDesc: 'Opening hours and guided tour bookings (Fuente Nueva, Cerro de la Virgen, Alcazaba and Palacio de los Segura).',
    alojamientoTitle: 'Local Stays',
    alojamientoText: 'For overnight stays, Orce offers rural guesthouses and traditional cave houses dug into the earth, keeping a steady, comfortable temperature year-round.',
    dirTitle: 'Cafés, Shops & Services',
    tabCafeterias: 'Cafés',
    tabComida: 'Groceries & Food',
    tabServicios: 'Other Services',
    btnCall: 'Call',
    btnMap: 'Map',
    btnWhatsapp: 'WhatsApp',
    consejosTitle: 'Practical Tips',
    consejosList: [
      'Dry continental climate (~900 m altitude): hike early in the morning during summer; bring warm clothes in autumn and winter even on sunny days.',
      'The historic centre is easily walkable in 15–20 minutes; a car is needed to visit Fuente Nueva or Venta Micena.'
    ],
    emergenciasTitle: 'Emergencies & Services',
    emergenciasText: 'Single emergency number (Medical, Police, Fire): 112. Orce has a Health Centre, pharmacy, ATMs, grocery stores and bars in town.',
    emergenciasCallBtn: 'Call 112'
  }
};

// =============================================================================
// MONUMENTOS Y PREHISTORIA (ES / FR / EN)
// =============================================================================
const MONUMENTOS_DATA = [
  {
    id: 'mon-1',
    slug: 'alcazaba-de-las-siete-torres',
    categoria: 'monumentos',
    defaultMode: 'walking',
    foto: 'fotos/alcazaba.jpeg',
    coords: [37.7219, -2.4789],
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Alcazaba+de+las+Siete+Torres+Orce+Granada',
    es: {
      nombre: 'Alcazaba de las Siete Torres',
      epoca: 'Siglos XI – XVI (Origen islámico, etapa nazarí y señorío castellano · BIC)',
      acceso: 'Consultar horarios y visitas guiadas en la Oficina de Turismo',
      resumen: 'Fortaleza medieval en el centro de Orce declarada Bien de Interés Cultural, presidida por su Torre del Homenaje y un recinto amurallado con aljibe.',
      historia: 'De origen islámico (siglo XI) y reforzada bajo el Reino Nazarí de Granada como bastión clave de la frontera norte, fue tomada temporalmente a mediados del siglo XV por Don Rodrigo Manrique (padre del poeta Jorge Manrique) y recuperada diez años después por el rey nazarí Muhammad X. Entregada a los Reyes Católicos en 1488, pasó al señorío de Don Enrique Enríquez, quien en el siglo XVI levantó la gran Torre del Homenaje de sillería y tapial como residencia señorial sobre el recinto de siete torres y su aljibe subterráneo.',
      curiosidad: 'Durante siglos tuvo viviendas particulares construidas directamente sobre sus muros —que paradójicamente ayudaron a conservar la estructura hasta su restauración en los años 80— e incluso llegó a albergar una fábrica de conserva de champiñón y la primera sede del Museo de Prehistoria antes de su ubicación actual.'
    },
    fr: {
      nombre: 'Alcazaba de las Siete Torres',
      epoca: 'XIe – XVIe siècles (Origine islamique, époque nasride et seigneurie castillane · BIC)',
      acceso: 'Consulter les horaires et visites guidées à l’Office de Tourisme',
      resumen: 'Forteresse médiévale au cœur d’Orce classée Bien d’Intérêt Culturel, dominée par son donjon et son enceinte dotée d’une citerne.',
      historia: 'D’origine islamique (XIe siècle) et renforcée sous le Royaume nasride de Grenade comme bastion clé de la frontière nord, elle fut prise au milieu du XVe siècle par Don Rodrigo Manrique puis reprise dix ans plus tard par le roi nasride Muhammad X. Remise aux Rois Catholiques en 1488, elle passa sous la seigneurie de Don Enrique Enríquez, qui fit édifier au XVIe siècle l’imposant donjon en pierre de taille et pisé sur l’enceinte aux sept tours.',
      curiosidad: 'Pendant des siècles, des maisons furent adossées directement à ses remparts — ce qui contribua paradoxalement à préserver la structure jusqu’à sa restauration dans les années 1980 — et ses galeries abritèrent même une conserverie de champignons ainsi que le premier musée de Préhistoire.'
    },
    en: {
      nombre: 'Alcazaba de las Siete Torres',
      epoca: '11th – 16th Centuries (Islamic origin, Nasrid frontier & Castilian lordship · BIC)',
      acceso: 'Check opening hours and guided tours at the Tourist Office',
      resumen: 'Medieval fortress in central Orce listed as a Site of Cultural Interest, crowned by its Keep Tower and walled courtyard with a historic cistern.',
      historia: 'Of Islamic origin (11th century) and reinforced under the Nasrid Kingdom of Granada as a key northern frontier stronghold, it was seized in the mid-15th century by Don Rodrigo Manrique and recaptured ten years later by Nasrid ruler Muhammad X. Surrendered to the Catholic Monarchs in 1488, it passed to the lordship of Don Enrique Enríquez, who built the grand ashlar-and-rammed-earth Keep Tower in the 16th century within the seven-tower enclosure.',
      curiosidad: 'For centuries, private houses were built directly onto its walls—which paradoxically helped preserve the original structure until its 1980s restoration—and its cool galleries even housed a mushroom canning factory and the first Prehistory Museum.'
    }
  },
  {
    id: 'mon-2',
    slug: 'palacio-de-los-segura',
    categoria: 'monumentos',
    defaultMode: 'walking',
    foto: 'fotos/palacio-segura.jpeg',
    coords: [37.7212, -2.4795],
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Palacio+de+los+Segura+Orce+Granada',
    es: {
      nombre: 'Palacio de los Segura',
      epoca: 'Siglos XVI – XVII (Arquitectura señorial)',
      acceso: 'Exterior libre; patio y Oficina de Turismo según horario',
      resumen: 'Antigua casa solariega de uno de los linajes más influyentes de Orce tras la repoblación cristiana, articulada en torno a un patio porticado.',
      historia: 'Tras el fin de la frontera medieval, el poder local descendió de las murallas de la Alcazaba a las casas principales del centro urbano. El Palacio de los Segura refleja el esplendor agrícola y señorial de la Edad Moderna en el Altiplano, combinando la sobriedad de su fachada encalada y portada de piedra con un elegante patio interior que hoy acoge la Oficina de Turismo y espacios culturales.',
      curiosidad: 'Tras sus muros tranquilos se esconde una de las leyendas negras más conocidas de Orce: su antiguo propietario, Andrés Segura, fue investigado por la Inquisición acusado del asesinato de un bebé para realizar ritos de magia negra. Desde entonces, la tradición popular asegura que un fantasma o presencias habitan el palacio, escuchándose pasos y ruidos inexplicables en las estancias superiores cuando el edificio queda en silencio.'
    },
    fr: {
      nombre: 'Palacio de los Segura',
      epoca: 'XVIe – XVIIe siècles (Architecture seigneuriale)',
      acceso: 'Extérieur libre ; patio et Office de Tourisme selon horaires',
      resumen: 'Ancienne demeure seigneuriale de l’une des familles les plus influentes d’Orce après le repeuplement chrétien, organisée autour d’un patio à arcades.',
      historia: 'Après la fin de la frontière médiévale, le pouvoir local est descendu des remparts de l’Alcazaba vers les demeures du centre-ville. Le Palacio de los Segura reflète l’essor agricole et seigneurial de l’époque moderne dans l’Altiplano, alliant une façade blanchie à la chaux sobre à un élégant patio intérieur qui abrite aujourd’hui l’Office de Tourisme et des espaces culturels.',
      curiosidad: 'Derrière ses murs paisibles se cache l’une des légendes noires les plus célèbres d’Orce : son ancien propriétaire, Andrés Segura, fit l’objet d’une enquête de l’Inquisition, accusé du meurtre d’un bébé pour pratiquer la magie noire. Depuis lors, la tradition populaire raconte qu’un fantôme ou des présences hantent le palais, et que l’on entend parfois des pas et des bruits inexplicables à l’étage lorsque le bâtiment est silencieux.'
    },
    en: {
      nombre: 'Palacio de los Segura',
      epoca: '16th – 17th Centuries (Manorial architecture)',
      acceso: 'Free exterior; courtyard & Tourist Office during opening hours',
      resumen: 'Former manor house of one of Orce’s most influential families after the Christian repopulation, built around a colonnaded courtyard.',
      historia: 'Once the medieval frontier disappeared, local authority moved down from the Alcazaba walls to the grand townhouses of the centre. The Palacio de los Segura reflects the agricultural and noble prosperity of the Early Modern period, combining a whitewashed façade and stone portal with an airy central courtyard that now houses the Tourist Office and cultural spaces.',
      curiosidad: 'Behind its quiet walls lies one of Orce’s darkest legends: its former owner, Andrés Segura, was investigated by the Inquisition on charges of murdering a baby to perform black magic rituals. Ever since, local lore holds that a ghost or presences inhabit the palace, with unexplained footsteps and noises reportedly heard in the upper rooms when the building falls silent.'
    }
  },
  {
    id: 'mon-3',
    slug: 'iglesia-de-santa-maria',
    categoria: 'monumentos',
    defaultMode: 'walking',
    foto: 'fotos/iglesia-santa-maria.jpeg',
    coords: [37.7215, -2.4783],
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Iglesia+de+Santa+Maria+Orce+Granada',
    es: {
      nombre: 'Iglesia de Santa María de la Anunciación',
      epoca: 'Siglo XVI-XVIII (Neoclásico)',
      acceso: 'Horario de culto y visitas concertadas',
      resumen: 'Templo parroquial neoclásico de planta de cruz latina y tres naves, levantado sobre el solar de la antigua mezquita mayor.',
      historia: 'Sus orígenes se remontan al siglo XVI, pero la mayor parte del edificio actual fue construido entre 1749 y 1780 en estilo neoclásico sustituyendo a la primitiva iglesia mudéjar erigida tras la conquista cristiana sobre la mezquita mayor. Presenta tres naves separadas por pilares compuestos de orden jónico, bóveda de medio cañón con lunetos, bóvedas de arista en las laterales, cúpula de media naranja sobre pechinas y portada principal en piedra diseñada por Gaspar Cayón en 1762.',
      curiosidad: 'En el coro alto se conserva la caja tallada del órgano barroco realizado en 1769 por Francisco Martínez Morales; sus tubos metálicos fueron desmontados y fundidos durante la Guerra Civil para fabricar munición.'
    },
    fr: {
      nombre: 'Iglesia de Santa María de la Anunciación',
      epoca: 'XVI-XVIIIe siècle (Néoclassique)',
      acceso: 'Heures de culte et visites sur rendez-vous',
      resumen: 'Église paroissiale néoclassique en croix latine à trois nefs, édifiée à l’emplacement de l’ancienne grande mosquée.',
      historia: 'L’édifice actuel a été bâti entre 1749 et 1780 dans un style néoclassique, remplaçant l’église primitive élevée après la conquête chrétienne sur l’ancienne mosquée. Elle présente trois nefs séparées par des piliers ioniques, une voûte en berceau à lunettes, une coupole sur pendentifs et un portail principal en pierre dessiné par Gaspar Cayón en 1762.',
      curiosidad: 'Dans la tribune haute est conservé le buffet sculpté de l’orgue baroque réalisé en 1769 par Francisco Martínez Morales ; ses tuyaux métalliques furent démontés et fondus pendant la Guerre civile pour fabriquer des munitions.'
    },
    en: {
      nombre: 'Iglesia de Santa María de la Anunciación',
      epoca: '18th Century (1749 – 1780, Neoclassical)',
      acceso: 'Worship hours and arranged visits',
      resumen: 'Neoclassical parish church with a Latin-cross plan and three naves, built on the site of the former main mosque.',
      historia: 'The present church was built between 1749 and 1780 in the Neoclassical style, replacing the earlier temple erected after the Christian conquest over the main mosque. It features three naves separated by Ionic pillars, a barrel vault with lunettes, a dome on pendentives and a stone main portal designed by Gaspar Cayón in 1762.',
      curiosidad: 'In the upper choir loft stands the carved wooden case of the Baroque organ built in 1769 by Francisco Martínez Morales; its metal pipes were dismantled and melted down during the Spanish Civil War to make ammunition.'
    }
  },
  {
    id: 'mon-4',
    slug: 'atalayas-umbria-y-salar',
    categoria: 'monumentos',
    defaultMode: 'driving',
    foto: 'fotos/atalayas.jpg',
    coords: [37.7528, -2.4361],
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Torre+del+Salar+Orce+Granada',
    es: {
      nombre: 'Atalayas de la Umbría y del Salar',
      epoca: 'Siglos XIII – XIV (Época nazarí)',
      acceso: 'Exterior libre (acceso por caminos rurales)',
      resumen: 'Torres vigía cilíndricas de mampostería que blindaban las vías de comunicación del territorio nazarí en conexión visual con la Alcazaba.',
      historia: 'Durante los siglos XIII y XIV, el Reino Nazarí diseñó un eficaz cinturón defensivo de torres ópticas en los puntos elevados de Orce. La Atalaya de la Umbría controlaba los pasos hacia la sierra y Huéscar, mientras que la Torre del Salar vigilaba los llanos orientales.',
      curiosidad: 'Ambas torres eran macizas en su tercio inferior para impedir que los atacantes pudieran derribar la base; los vigías accedían a la cámara superior mediante escalas de cuerda que retiraban al entrar.'
    },
    fr: {
      nombre: 'Atalayas de la Umbría y del Salar',
      epoca: 'XIIIe – XIVe siècles (Época nasride)',
      acceso: 'Extérieur libre (accès par chemins ruraux)',
      resumen: 'Tours de guet cylindriques en maçonnerie protégeant les voies du territoire nasride en liaison visuelle directe avec l’Alcazaba.',
      historia: 'Aux XIIIe et XIVe siècles, le Royaume nasride a mis en place une ceinture défensive de tours optiques sur les hauteurs d’Orce. L’Atalaya de la Umbría surveillait les cols vers la sierra et Huéscar, tandis que la Torre del Salar contrôlait les plaines orientales.',
      curiosidad: 'Les deux tours étaient pleines dans leur tiers inférieur afin d’empêcher toute sape ; les guetteurs montaient à la chambre supérieure à l’aide d’échelles de corde qu’ils retiraient ensuite.'
    },
    en: {
      nombre: 'Atalayas de la Umbría y del Salar',
      epoca: '13th – 14th Centuries (Nasrid period)',
      acceso: 'Free exterior (access via rural tracks)',
      resumen: 'Cylindrical masonry watchtowers guarding the Nasrid frontier routes in direct visual contact with the Alcazaba.',
      historia: 'During the 13th and 14th centuries, the Nasrid Kingdom built an optical warning network across the heights of Orce. The Umbría watchtower controlled mountain passes toward Huéscar, while the Salar tower guarded the eastern plains.',
      curiosidad: 'Both towers were built solid in their lower third to prevent attackers from undermining the base; lookouts climbed to the upper chamber using rope ladders pulled up inside.'
    }
  },
  {
    id: 'mon-5',
    slug: 'fuente-de-los-cuatro-canos',
    categoria: 'monumentos',
    defaultMode: 'walking',
    foto: 'fotos/cuatro-canos.jpeg',
    coords: [37.7217, -2.4793],
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Fuente+de+los+Cuatro+Canos+Orce+Granada',
    es: {
      nombre: 'Fuente de los Cuatro Caños',
      epoca: 'Arquitectura tradicional del agua',
      acceso: 'Libre (centro urbano, junto a Plaza Nueva)',
      resumen: 'Emblemática fuente histórica en el corazón de Orce, símbolo de la riqueza hídrica de sus manantiales y punto de encuentro vecinal.',
      historia: 'Situada en pleno centro histórico junto a la Plaza Nueva, la Fuente de los Cuatro Caños ha abastecido durante generaciones de agua fresca y cristalina a los hogares del casco antiguo, canalizando los nacimientos naturales que hacen de Orce un auténtico oasis en el Altiplano.',
      curiosidad: 'Además de su función esencial para el abastecimiento doméstico y el abrevar de caballerías, su entorno fue históricamente el mentidero y punto de reunión cotidiano donde vecinos y visitantes se detenían a conversar.'
    },
    fr: {
      nombre: 'Fuente de los Cuatro Caños',
      epoca: 'Architecture traditionnelle de l’eau',
      acceso: 'Libre (centre-ville, près de la Plaza Nueva)',
      resumen: 'Fontaine historique emblématique au cœur d’Orce, symbole de la richesse de ses sources et lieu de rencontre des habitants.',
      historia: 'Située en plein centre historique près de la Plaza Nueva, la Fuente de los Cuatro Caños a alimenté pendant des générations les foyers du vieux quartier en eau fraîche et pure, canalisant les sources naturelles qui font d’Orce une véritable oasis dans l’Altiplano.',
      curiosidad: 'Au-delà de son rôle essentiel pour l’eau potable et l’abreuvement des bêtes, ses abords constituaient le lieu de rencontre quotidien où habitants et voyageurs s’arrêtaient discuter.'
    },
    en: {
      nombre: 'Fuente de los Cuatro Caños',
      epoca: 'Traditional water architecture',
      acceso: 'Free access (town centre, next to Plaza Nueva)',
      resumen: 'Iconic historic four-spout fountain in the heart of Orce, symbol of its natural springs and a traditional meeting spot.',
      historia: 'Located right in the historic centre next to Plaza Nueva, the Fuente de los Cuatro Caños supplied fresh spring water to old-town households for generations, channelling the natural aquifers that make Orce a true oasis in the Altiplano.',
      curiosidad: 'Beyond providing essential household water and watering pack animals, the fountain served as the town’s daily social hub where neighbours and travellers gathered to chat.'
    }
  },
  {
    id: 'mon-6',
    slug: 'centro-primeros-pobladores-jose-gibert',
    categoria: 'prehistoria',
    defaultMode: 'walking',
    foto: 'fotos/centro-gibert.jpg',
    coords: [37.7212, -2.4796],
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Museo+Primeros+Pobladores+Jose+Gibert+Orce+Granada',
    es: {
      nombre: 'Centro de Interpretación Primeros Pobladores «José Gibert»',
      epoca: 'Pleistoceno Inferior (más de 1,4 millones de años)',
      acceso: 'Consultar horarios y entradas en la Oficina de Turismo',
      resumen: 'Espacio museístico dedicado a los hallazgos paleontológicos y arqueológicos que convierten a Orce en el «Olduvai de Europa».',
      historia: 'Hace más de 1,4 millones de años, la cuenca de Orce estaba ocupada por un gran lago rodeado de sabana donde convivieron mamuts, hipopótamos, tigres dientes de sable, hienas gigantes y los primeros homínidos que llegaron a Europa. Este centro rinde homenaje al paleontólogo Josep Gibert y muestra piezas originales y reconstrucciones científicas.',
      curiosidad: 'En sus vitrinas se explica cómo la ciencia reconstruye aquel ecosistema prehistórico a partir de huellas microscópicas: desde las marcas de corte de herramientas de piedra sobre huesos hasta coprolitos (excrementos fosilizados) de hiena gigante.'
    },
    fr: {
      nombre: 'Centro de Interpretación Primeros Pobladores «José Gibert»',
      epoca: 'Pléistocène inférieur (plus de 1,4 million d’années)',
      acceso: 'Consulter horaires et tarifs à l’Office de Tourisme',
      resumen: 'Espace muséographique dédié aux découvertes paléontologiques qui font d’Orce l’« Olduvai de l’Europe ».',
      historia: 'Il y a plus de 1,4 million d’années, le bassin d’Orce abritait un grand lac entouré de savane où cohabitaient mammouths, hippopotames, tigres à dents de sable, hyènes géantes et les premiers hominidés d’Europe. Ce centre rend hommage au paléontologue Josep Gibert.',
      curiosidad: 'Ses vitrines montrent comment les chercheurs reconstituent cet écosystème grâce à de minuscules indices : traces de découpe d’outils en pierre sur les os et coprolithes (excréments fossilisés) de hyène géante.'
    },
    en: {
      nombre: 'Centro de Interpretación Primeros Pobladores «José Gibert»',
      epoca: 'Lower Pleistocene (over 1.4 million years ago)',
      acceso: 'Check hours and tickets at the Tourist Office',
      resumen: 'Museum dedicated to the palaeontological and archaeological finds that make Orce the “Olduvai of Europe”.',
      historia: 'Over 1.4 million years ago, the Orce basin held a vast lake surrounded by savannah where mammoths, hippos, sabre-toothed cats, giant hyenas and the earliest hominins in Europe lived side by side. The centre honours palaeontologist Josep Gibert.',
      curiosidad: 'Its displays show how scientists reconstruct that prehistoric ecosystem from tiny clues: stone-tool cut marks on animal bones and fossilised giant-hyena droppings (coprolites).'
    }
  },
  {
    id: 'mon-7',
    slug: 'fuente-nueva-y-venta-micena',
    categoria: 'prehistoria',
    defaultMode: 'driving',
    foto: 'fotos/fuente-nueva-venta-micena.jpg',
    coords: [37.7351, -2.4488],
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Yacimiento+Fuente+Nueva+Orce+Granada',
    es: {
      nombre: 'Yacimientos de Fuente Nueva y Venta Micena',
      epoca: '1,4 – 1,6 millones de años (Pleistoceno Inferior)',
      acceso: 'Visitas guiadas a Fuente Nueva concertadas en Oficina de Turismo',
      resumen: 'Enclaves científicos de referencia mundial donde se conservan las evidencias más antiguas de presencia humana en Europa Occidental.',
      historia: 'Situados a pocos kilómetros del casco urbano, Venta Micena, Barranco León y Fuente Nueva-3 conforman uno de los conjuntos paleontológicos más importantes del planeta. El yacimiento de Fuente Nueva está acondicionado con pasarelas y cubierta protectora para recibir visitas guiadas durante casi todo el año.',
      curiosidad: 'El descubrimiento de Venta Micena comenzó gracias a Tomás, un pastor local que observaba en el campo unas «piedras» que se asemejaban muchísimo a huesos y que, al enterarse de que el profesor Gibert investigaba en la zona, acudió a enseñárselas.'
    },
    fr: {
      nombre: 'Yacimientos de Fuente Nueva y Venta Micena',
      epoca: '1,4 – 1,6 million d’années (Pléistocène inférieur)',
      acceso: 'Visites guidées de Fuente Nueva sur réservation à l’Office de Tourisme',
      resumen: 'Sites scientifiques de référence mondiale conservant les plus anciennes traces de présence humaine en Europe occidentale.',
      historia: 'Situés à quelques kilomètres du village, Venta Micena, Barranco León et Fuente Nueva-3 forment l’un des ensembles paléontologiques les plus importants au monde. Le site de Fuente Nueva est aménagé avec des passerelles pour des visites guidées presque toute l’année.',
      curiosidad: 'La découverte de Venta Micena a commencé grâce à Tomás, un berger local qui remarquait dans les champs des « pierres » ressemblant étrangement à des os et qui est allé en informer le professeur Gibert lorsqu’il a su qu’il travaillait dans la région.'
    },
    en: {
      nombre: 'Yacimientos de Fuente Nueva y Venta Micena',
      epoca: '1.4 – 1.6 million years ago (Lower Pleistocene)',
      acceso: 'Guided tours to Fuente Nueva arranged via Tourist Office',
      resumen: 'World-renowned scientific sites preserving the oldest evidence of human presence in Western Europe.',
      historia: 'Located a few kilometres outside town, Venta Micena, Barranco León and Fuente Nueva-3 form one of the world’s richest palaeontological complexes. Fuente Nueva is equipped with walkways and a protective shelter for guided tours almost year-round.',
      curiosidad: 'The discovery of Venta Micena began thanks to Tomás, a local shepherd who noticed “stones” in the fields that looked remarkably like bones and went to tell Professor Gibert when he heard he was researching nearby.'
    }
  },
  {
    id: 'mon-8',
    slug: 'cerro-de-la-virgen-y-ermita',
    categoria: 'prehistoria',
    defaultMode: 'driving',
    foto: 'fotos/cerro-virgen.jpg',
    coords: [37.7089, -2.5186],
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Cerro+de+la+Virgen+Orce+Granada',
    es: {
      nombre: 'Cerro de la Virgen y Ermita',
      epoca: 'Edad del Cobre / Calcolítico (hace más de 4.000 años)',
      acceso: 'Exterior libre; visitas al interior concertadas en Oficina de Turismo',
      resumen: 'Poblado fortificado prehistórico junto al río Orce, coronado por la ermita donde se celebra la tradicional romería de mayo.',
      historia: 'Este promontorio estratégico sobre la vega albergó hace más de cuatro mil años un importante poblado de la Edad del Cobre (Cultura de Los Millares y Argar), con murallas de piedra, cabañas circulares y sistemas de acequias prehistóricas únicas en la Península Ibérica.',
      curiosidad: 'En lo alto del cerro se alza la Ermita de la Virgen de la Cabeza: cada último domingo de mayo los vecinos acuden en peregrinación desde el pueblo y pasan el día comiendo en familia alrededor de la ermita.'
    },
    fr: {
      nombre: 'Cerro de la Virgen y Ermita',
      epoca: 'Âge du Cuivre / Chalcolithique (il y a plus de 4 000 ans)',
      acceso: 'Extérieur libre ; visites intérieures via l’Office de Tourisme',
      resumen: 'Village préhistorique fortifié surplombant la vallée d’Orce, couronné par l’ermitage du pèlerinage traditionnel de mai.',
      historia: 'Ce promontoire stratégique a abrité il y a plus de quatre mille ans un important village de l’Âge du Cuivre doté de remparts en pierre, de cabanes circulaires et de canaux d’irrigation préhistoriques uniques dans la péninsule Ibérique.',
      curiosidad: 'Au sommet se dresse l’Ermita de la Virgen de la Cabeza : chaque dernier dimanche de mai, les habitants s’y rendent en pèlerinage depuis le village et partagent un repas champêtre autour de l’ermitage.'
    },
    en: {
      nombre: 'Cerro de la Virgen y Ermita',
      epoca: 'Copper Age / Chalcolithic (over 4,000 years ago)',
      acceso: 'Free exterior; interior tours arranged via Tourist Office',
      resumen: 'Fortified prehistoric settlement above the Orce valley, crowned by the chapel of the traditional May pilgrimage.',
      historia: 'Over four thousand years ago, this strategic hilltop held a major Copper Age settlement with stone defensive walls, round huts and prehistoric irrigation channels unique in the Iberian Peninsula.',
      curiosidad: 'Atop the hill stands the Ermita de la Virgen de la Cabeza: every last Sunday of May, locals walk in pilgrimage from town and spend the day picnicking around the chapel.'
    }
  }
];

// =============================================================================
// ACTIVIDADES DESTACADAS Y RUTAS (ES / FR / EN)
// =============================================================================
const FUENCALIENTE_DATA = {
  foto: 'fotos/fuencaliente.jpg',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Manantial+y+Piscina+de+Fuencaliente+Orce+Granada',
  es: {
    badge: 'Baño Termal Natural · Entrada Libre',
    titulo: 'Manantial y Piscina de Fuencaliente',
    subtitulo: 'Aguas minero-medicinales a temperatura constante (20–22 °C) todo el año',
    descripcion: 'A pocos minutos del casco urbano brota uno de los tesoros naturales más singulares del Altiplano: un manantial de aguas cristalinas que mantiene una temperatura templada constante durante todo el año, con fondo natural de grava y piedra que renueva el agua de forma continua.',
    servicios: 'Zona de césped y sombra, merendero, aparcamiento cercano y chiringuito en temporada estival.',
    aviso: 'Precaución en los accesos: extremar el cuidado al bajar y subir por las escaleras de acceso al agua, especialmente fuera de temporada, ya que la humedad constante favorece el moho y los peldaños resultan muy resbaladizos.'
  },
  fr: {
    badge: 'Baignade Thermale Naturelle · Entrée Libre',
    titulo: 'Manantial y Piscina de Fuencaliente',
    subtitulo: 'Eaux minéro-médicinales à température constante (20–22 °C) toute l’année',
    descripcion: 'À quelques minutes du centre-ville jaillit l’un des joyaux naturels de l’Altiplano : une source d’eau cristalline qui conserve une température douce constante toute l’année, avec un fond naturel de gravier et de pierre renouvelant l’eau en continu.',
    servicios: 'Pelouse ombragée, aire de pique-nique, parking à proximité et buvette en été.',
    aviso: 'Prudence aux accès : redoublez de vigilance sur les escaliers d’accès à l’eau, surtout hors saison, car l’humidité constante favorise la mousse et rend les marches très glissantes.'
  },
  en: {
    badge: 'Natural Thermal Spring · Free Entry',
    titulo: 'Manantial y Piscina de Fuencaliente',
    subtitulo: 'Mineral-medicinal spring water at a steady 20–22 °C year-round',
    descripcion: 'Just minutes from the town centre lies one of the Altiplano’s finest natural gems: a crystal-clear thermal spring maintaining a mild, constant temperature all year round, with a natural gravel and stone bed that continuously refreshes the pool.',
    servicios: 'Shaded lawns, picnic area, nearby parking and seasonal summer snack bar.',
    aviso: 'Caution on steps: take extra care when entering or exiting via the pool steps, especially off-season, as constant moisture encourages algae and makes the steps very slippery.'
  }
};

const RAPAMONTERAS_DATA = {
  foto: 'fotos/cruz-rapamonteras.jpg',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Cruz+de+Rapamonteras+Orce+Granada',
  es: {
    badge: 'Paseo Urbano · Vistas 360º',
    titulo: 'Subida al Mirador de la Cruz de Rapamonteras',
    subtitulo: 'Paseo corto y sencillo a pie dentro del propio casco urbano de Orce',
    descripcion: 'Un agradable paseo andando por las calles altas del pueblo hasta este balcón natural privilegiado. Es el lugar ideal para contemplar la puesta de sol sobre las fachadas encaladas y los tejados de teja de Orce, la silueta de la Alcazaba de las Siete Torres, la vega y las formaciones del Geoparque de Granada.'
  },
  fr: {
    badge: 'Balade Urbaine · Panorama 360º',
    titulo: 'Subida al Mirador de la Cruz de Rapamonteras',
    subtitulo: 'Promenade courte et facile à pied au cœur même du village d’Orce',
    descripcion: 'Une agréable promenade à pied à travers les ruelles hautes du village jusqu’à ce balcon naturel privilégié. L’endroit idéal pour admirer le coucher du soleil sur les façades blanchies à la chaux et les toits de tuiles d’Orce, la silhouette de l’Alcazaba, la vallée et les reliefs du Géoparc de Grenade.'
  },
  en: {
    badge: 'Town Walk · 360º Views',
    titulo: 'Subida al Mirador de la Cruz de Rapamonteras',
    subtitulo: 'Short, easy walk inside the town of Orce itself',
    descripcion: 'A pleasant stroll on foot up through the upper streets of town to this privileged natural balcony. It is the ideal spot to watch the sunset over Orce’s whitewashed façades and tiled roofs, the silhouette of the Alcazaba, the fertile valley and the landscapes of the Granada Geopark.'
  }
};

const RUTAS_DATA = [
  {
    id: 'ruta-salar',
    pdfFilename: 'ruta-torre-atalaya-el-salar-orce.pdf',
    wikilocUrl: 'https://es.wikiloc.com/rutas-senderismo/torre-atalaya-el-salar-orce-granada-183987953',
    distancia: '12,43 km',
    desnivelPos: '+125 m',
    desnivelNeg: '-125 m',
    altMax: '973 m',
    altMin: '895 m',
    es: {
      nombre: 'Torre Atalaya El Salar (Orce)',
      tipo: 'Circular',
      dificultad: 'Fácil',
      tiempo: '3 h – 3 h 30',
      descripcion: 'Recorrido circular por caminos rurales y paisaje estepario del Altiplano —una zona donde abunda el yeso espejuelo—, culminando en la emblemática atalaya cilíndrica nazarí del Salar (siglos XIII–XIV).',
      aviso: 'Muy importante: estar muy pendiente de las indicaciones y del trazado en Wikiloc durante el trayecto, ya que existen tramos donde no hay camino definido o el sendero se desdibuja.'
    },
    fr: {
      nombre: 'Torre Atalaya El Salar (Orce)',
      tipo: 'Boucle',
      dificultad: 'Facile',
      tiempo: '3 h – 3 h 30',
      descripcion: 'Parcours en boucle à travers les chemins ruraux et les steppes de l’Altiplano — une zone riche en gypse spéculaire (yeso espejuelo) —, jusqu’à l’emblématique tour de guet nasride du Salar (XIIIe–XIVe siècles).',
      aviso: 'Très important : suivez attentivement le tracé sur Wikiloc tout au long du parcours, car certains tronçons ne présentent pas de sentier bien défini.'
    },
    en: {
      nombre: 'Torre Atalaya El Salar (Orce)',
      tipo: 'Loop',
      dificultad: 'Easy',
      tiempo: '3 h – 3 h 30',
      descripcion: 'Circular trail across rural tracks and Altiplano steppe landscapes —an area rich in selenite gypsum (yeso espejuelo)—, reaching the iconic Nasrid cylindrical watchtower of El Salar (13th–14th centuries).',
      aviso: 'Very important: pay close attention to the Wikiloc track and directions along the route, as there are sections with no clearly defined path.'
    },
    pdfData: {
      coordsInicio: '37.7214° N, 2.4792° O (Orce · 895 m)',
      coordsDestino: '37.7528° N, 2.4361° O (Torre del Salar · 973 m)',
      mapPoints: [
        { x: 0.15, y: 0.72, label: '1. Salida Orce' },
        { x: 0.42, y: 0.65, label: '2. Llanos y yeso espejuelo' },
        { x: 0.78, y: 0.25, label: '3. Torre del Salar' },
        { x: 0.55, y: 0.82, label: '4. Regreso circular' }
      ],
      isLoop: true,
      hitos: [
        'Km 0,0 - Salida desde el casco urbano de Orce (895 m) tomando pistas agrícolas en dirección noreste.',
        'Km 3,8 - Travesía por el entorno estepario y terrenos ricos en yeso espejuelo.',
        'Km 6,2 - Llegada a la Torre Atalaya del Salar (973 m), punto panorámico sobre el Altiplano y la Alcazaba.',
        'Km 12,43 - Regreso circular suave hasta el punto de partida en Orce.'
      ],
      consejos: [
        'Seguir atentamente el track GPS / Wikiloc: hay zonas abiertas sin senda marcada.',
        'Llevar al menos 1,5 L de agua por persona (no hay fuentes en el recorrido).',
        'En verano salir a primera hora de la mañana por la escasez de sombra.'
      ]
    }
  },
  {
    id: 'ruta-virgen',
    pdfFilename: 'ruta-cerro-virgen-de-la-cabeza-orce.pdf',
    wikilocUrl: 'https://es.wikiloc.com/rutas-senderismo/ruta-11-desde-orce-hasta-centro-de-interpretacion-cerro-de-la-virgen-de-la-cabeza-orce-47196591',
    distancia: '4,15 km',
    desnivelPos: '+22 m',
    desnivelNeg: '-44 m',
    altMax: '940 m',
    altMin: '889 m',
    es: {
      nombre: 'Desde Orce hasta el Centro de Interpretación Cerro de la Virgen de la Cabeza',
      tipo: 'Solo ida',
      dificultad: 'Fácil',
      tiempo: '1 h – 1 h 15',
      descripcion: 'Paseo muy cómodo y llano por el camino tradicional de la vega hasta el poblado calcolítico del Cerro de la Virgen (más de 4.000 años) y la Ermita de la Virgen de la Cabeza.',
      aviso: 'Nota: trazado de solo ida (4,15 km). Si regresas a pie por el mismo camino completarás 8,3 km en total (~2 h 15 min). Visitas al interior concertadas en la Oficina de Turismo.'
    },
    fr: {
      nombre: 'Desde Orce hasta el Centro de Interpretación Cerro de la Virgen de la Cabeza',
      tipo: 'Aller simple',
      dificultad: 'Facile',
      tiempo: '1 h – 1 h 15',
      descripcion: 'Promenade très agréable et plate le long de la vallée jusqu’au village chalcolithique du Cerro de la Virgen (plus de 4 000 ans) et l’Ermitage de la Virgen de la Cabeza.',
      aviso: 'Note : tracé aller simple (4,15 km). L’aller-retour à pied représente 8,3 km (~2 h 15). Visites intérieures sur réservation à l’Office de Tourisme.'
    },
    en: {
      nombre: 'Desde Orce hasta el Centro de Interpretación Cerro de la Virgen de la Cabeza',
      tipo: 'One way',
      dificultad: 'Easy',
      tiempo: '1 h – 1 h 15',
      descripcion: 'Easy, flat walk along the traditional fertile valley path to the Chalcolithic settlement of Cerro de la Virgen (over 4,000 years old) and the Chapel of Virgen de la Cabeza.',
      aviso: 'Note: one-way track (4.15 km). Returning on foot makes 8.3 km round-trip (~2 h 15 min). Guided interior visits arranged via the Tourist Office.'
    },
    pdfData: {
      coordsInicio: '37.7214° N, 2.4792° O (Orce · 940 m)',
      coordsDestino: '37.7089° N, 2.5186° O (Cerro de la Virgen · 889 m)',
      mapPoints: [
        { x: 0.82, y: 0.30, label: '1. Salida Orce' },
        { x: 0.50, y: 0.52, label: '2. Camino de la Vega' },
        { x: 0.18, y: 0.72, label: '3. Cerro de la Virgen y Ermita' }
      ],
      isLoop: false,
      hitos: [
        'Km 0,0 - Inicio desde el casco urbano de Orce (940 m) tomando el camino rural hacia la vega.',
        'Km 2,1 - Tramo llano entre huertas tradicionales y vistas a las cárcavas del Geoparque.',
        'Km 4,15 - Llegada al Cerro de la Virgen de la Cabeza (889 m), yacimiento calcolítico y ermita.'
      ],
      consejos: [
        'Recorrido apto para todos los públicos y familias.',
        'Consultar horarios de visita guiada al yacimiento en la Oficina de Turismo.',
        'Llevar agua y protección solar.'
      ]
    }
  },
  {
    id: 'ruta-mimbrera',
    pdfFilename: 'ruta-mimbrera-cueva-don-bruno-orce.pdf',
    wikilocUrl: 'https://es.wikiloc.com/rutas-senderismo/mimbrera-fuencaliente-cueva-d-bruno-cementerio-y-mimbrera-142211521',
    distancia: '7,53 km',
    desnivelPos: '+59 m',
    desnivelNeg: '-59 m',
    altMax: '930 m',
    altMin: '872 m',
    es: {
      nombre: 'Mimbrera · Cortijo Cueva Don Bruno',
      tipo: 'Circular',
      dificultad: 'Fácil',
      tiempo: '1 h 45 – 2 h',
      descripcion: 'Itinerario circular llano y muy agradable que parte del entorno de La Mimbrera y recorre la vega y la arquitectura rural del Cortijo Cueva Don Bruno.',
      aviso: 'Seguridad vial: durante el itinerario existe un tramo donde es necesario cruzar la carretera; extrema las precauciones y asegúrate de tener buena visibilidad.'
    },
    fr: {
      nombre: 'Mimbrera · Cortijo Cueva Don Bruno',
      tipo: 'Boucle',
      dificultad: 'Facile',
      tiempo: '1 h 45 – 2 h',
      descripcion: 'Itinéraire circulaire plat et très agréable partant des abords de La Mimbrera à travers la vallée et l’architecture rurale du Cortijo Cueva Don Bruno.',
      aviso: 'Sécurité routière : le parcours nécessite de traverser la route sur un tronçon ; redoublez de prudence et vérifiez la visibilité.'
    },
    en: {
      nombre: 'Mimbrera · Cortijo Cueva Don Bruno',
      tipo: 'Loop',
      dificultad: 'Easy',
      tiempo: '1 h 45 – 2 h',
      descripcion: 'Flat, pleasant circular walk starting around La Mimbrera and winding through the valley and traditional cave architecture of Cortijo Cueva Don Bruno.',
      aviso: 'Road safety: along the route you must cross the road at one section; take extra care and check visibility before crossing.'
    },
    pdfData: {
      coordsInicio: '37.7185° N, 2.4730° O (La Mimbrera · 872 m)',
      coordsDestino: '37.7310° N, 2.4590° O (Cortijo Cueva Don Bruno · 930 m)',
      mapPoints: [
        { x: 0.22, y: 0.75, label: '1. La Mimbrera' },
        { x: 0.45, y: 0.35, label: '2. Cruce carretera' },
        { x: 0.78, y: 0.32, label: '3. Cueva Don Bruno' },
        { x: 0.65, y: 0.78, label: '4. Regreso circular' }
      ],
      isLoop: true,
      hitos: [
        'Km 0,0 - Salida desde el entorno de La Mimbrera (872 m).',
        'Km 2,8 - Paso por caminos de vega y cruce de carretera (extremar precaución).',
        'Km 4,4 - Entorno del Cortijo Cueva Don Bruno (930 m), arquitectura tradicional integrada en el terreno.',
        'Km 7,53 - Regreso circular hacia La Mimbrera.'
      ],
      consejos: [
        'Extremar la precaución al cruzar la carretera, especialmente si se va con niños.',
        'Calzado cómodo de paseo o senderismo y agua suficiente.'
      ]
    }
  }
];

// =============================================================================
// FIESTAS Y TRADICIÓN (8 CELEBRACIONES - ES / FR / EN)
// =============================================================================
const FIESTAS_DATA = [
  {
    id: 'fie-1',
    slug: 'san-anton-y-san-sebastian',
    foto: 'fotos/san-anton.jpg',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Ermita+de+San+Anton+Orce+Granada',
    es: {
      nombre: 'Fiestas de San Antón y San Sebastián',
      fecha: 'Mediados de enero',
      resumen: 'Celebradas de forma conjunta cada enero en honor a ambos patrones, entrelazando devoción popular, soldadescas y teatro simbólico desde 1639.',
      historia: 'Celebradas de forma conjunta cada mes de enero en honor a San Antón y San Sebastián, estas fiestas entrelazan la devoción popular con la tradición de las antiguas milicias, las soldadescas y figuras como el paje, los danzantes y el cascaborra. Dando lugar a un teatro simbólico que recorre las calles de Orce desde generaciones atrás.',
      elementosClave: [
        'El Cascaborras: personaje central que simboliza principalmente al demonio, acompañando y dinamizando la comitiva por las calles del pueblo.',
        'Los Danzantes de San Antón: representan las tentaciones que San Antón sufrió en el desierto, ejecutando bailes rituales al son de la música tradicional.',
        'El Paje: figura infantil que simboliza la inocencia de las fiestas dentro del ceremonial de la soldadesca.',
        'Soldadesca y representación (víspera de San Sebastián, 19 de enero): desfile con Soldados, Alférez y mandos junto al asalto simbólico y recuperación tradicional.'
      ],
      curiosidad: 'El Día de la Zorra se recitan vítores en el Salón Cultural haciendo rimas ingeniosas sobre los eventos o hechos que han ocurrido a lo largo del año en el pueblo, finalizando cada vítor con un redoble de tambor.'
    },
    fr: {
      nombre: 'Fiestas de San Antón y San Sebastián',
      fecha: 'Mi-janvier',
      resumen: 'Célébrées conjointement chaque mois de janvier en l’honneur des deux saints patrons, mêlant dévotion populaire, soldatesques et théâtre symbolique depuis 1639.',
      historia: 'Célébrées conjointement chaque mois de janvier en l’honneur de San Antón et San Sebastián, ces fêtes entrelacent la dévotion populaire avec la tradition des anciennes milices communales, des soldatesques et du théâtre symbolique transmis de génération en génération depuis au moins 1639.',
      elementosClave: [
        'El Cascaborras : personnage central qui symbolise principalement le démon, accompagnant et animant le cortège dans les rues du village.',
        'Los Danzantes de San Antón : ils représentent les tentations que Saint Antoine subit dans le désert, exécutant des figures et danses rituelles au son de la musique traditionnelle.',
        'El Paje : figure enfantine qui symbolise l’innocence des fêtes au sein du cérémonial de la soldatesque.',
        'Soldatesque et représentation (veille de San Sebastián, 19 janvier) : défilé avec Soldados, Alférez et chefs accompagné de l’assaut symbolique et de la reprise traditionnelle.'
      ],
      curiosidad: 'Lors du Día de la Zorra, on récite des « vítores » au Salón Cultural sous forme de rimes sur les événements ou faits marquants survenus au cours de l’année, chaque vítor se terminant par un roulement de tambour.'
    },
    en: {
      nombre: 'Fiestas de San Antón y San Sebastián',
      fecha: 'Mid-January',
      resumen: 'Celebrated jointly each January in honour of both patron saints, weaving together popular devotion, traditional soldiery and symbolic theatre since 1639.',
      historia: 'Celebrated jointly each January in honour of San Antón and San Sebastián, these festivities weave together popular devotion with the tradition of old town militias, festive soldiery and symbolic folk theatre passed down from generation to generation since at least 1639.',
      elementosClave: [
        'El Cascaborras: central character primarily symbolising the devil, accompanying and enlivening the procession through the town’s streets.',
        'Los Danzantes de San Antón: they represent the temptations Saint Anthony endured in the desert, performing ritual steps and dances to traditional music.',
        'El Paje: child figure who symbolises the innocence of the festivities within the soldiery ceremonial.',
        'Soldiery and re-enactment (Eve of San Sebastián, January 19): parade with Soldados, Alférez and officers alongside the symbolic assault and traditional recovery.'
      ],
      curiosidad: 'On the Día de la Zorra, “vítores” (rhymed verses) are recited at the Salón Cultural poking fun at the events and happenings of the past year, with every vítor ending in a drumroll.'
    }
  },
  {
    id: 'fie-2',
    slug: 'mercado-medieval',
    foto: 'fotos/mercado-medieval.jpg',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Alcazaba+de+las+Siete+Torres+Orce+Granada',
    es: {
      nombre: 'Mercado Medieval de Orce',
      fecha: 'Primer domingo de agosto',
      resumen: 'Viaje al pasado histórico de Orce con puestos artesanales, pasacalles de zancudos, música en vivo y gastronomía.',
      historia: 'Cada primer domingo de agosto, el entorno monumental de Orce se transforma para evocar su pasado fronterizo entre al-Ándalus y Castilla. Vecinos y visitantes disfrutan de una jornada festiva llena de color y animación callejera.',
      simbologia: 'A lo largo del día se instalan puestos de artesanía y productos tradicionales acompañados de espectáculos de zancudos, malabares, música folk y tabernas gastronómicas.'
    },
    fr: {
      nombre: 'Mercado Medieval de Orce',
      fecha: 'Premier dimanche d’août',
      resumen: 'Voyage dans le passé historique d’Orce avec étals artisanaux, spectacles d’échassiers, musique live et gastronomie.',
      historia: 'Chaque premier dimanche d’août, le cadre monumental d’Orce se transforme pour évoquer son passé de frontière entre al-Andalus et la Castille, offrant une journée festive haute en couleur.',
      simbologia: 'Tout au long de la journée, des artisans exposent leurs créations au rythme des spectacles d’échassiers, de jongleurs, de musique et de spécialités culinaires.'
    },
    en: {
      nombre: 'Mercado Medieval de Orce',
      fecha: 'First Sunday of August',
      resumen: 'A journey back into Orce’s historic past with craft stalls, stilt-walker shows, live music and street food.',
      historia: 'Every first Sunday of August, Orce’s monumental quarter transforms to evoke its medieval frontier history between Al-Andalus and Castile, offering a vibrant day of street entertainment.',
      simbologia: 'Throughout the day, artisan stalls line the streets alongside stilt-walker performances, live folk music and traditional food taverns.'
    }
  },
  {
    id: 'fie-3',
    slug: 'animas-benditas',
    foto: 'fotos/animas.jpeg',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Plaza+Nueva+Orce+Granada',
    es: {
      nombre: 'Ánimas Benditas',
      fecha: '26 y 27 de diciembre',
      resumen: 'Rondalla tradicional que recorre el pueblo pidiendo aguinaldo casa por casa con rezos, coplas, mantecados y mistela.',
      historia: 'Una de las tradiciones navideñas más genuinas del Altiplano: durante los días 26 y 27 de diciembre, una agrupación de música popular tipo rondalla recorre todas las viviendas del pueblo llamando a las puertas al grito de «¡Ánimas Benditas!».',
      elementosClave: [
        'Rezo o copla popular: cada familia elige si desea un rezo por las ánimas o que la rondalla le cante una copla tradicional.',
        'Donativo solidario y hermandad: los vecinos entregan un donativo destinado a la iglesia y a una cena de hermandad entre los participantes.',
        'Hospitalidad navideña: las casas reciben a los músicos con mantecados, roscos de vino y licores típicos como la mistela o el licor café.'
      ],
      curiosidad: 'Mantiene intacto el espíritu comunitario de la Navidad tradicional, abriendo literalmente las puertas de las casas de Orce a vecinos y visitantes durante dos jornadas seguidas.'
    },
    fr: {
      nombre: 'Ánimas Benditas',
      fecha: '26 et 27 décembre',
      resumen: 'Rondalla traditionnelle parcourant le village de maison en maison avec prières, couplets populaires, mantecados et mistela.',
      historia: 'L’une des traditions de Noël les plus authentiques de l’Altiplano : les 26 et 27 décembre, un groupe de musique populaire de type rondalla parcourt toutes les maisons du village en frappant aux portes au cri de « ¡Ánimas Benditas! ».',
      elementosClave: [
        'Prière ou couplet populaire : chaque famille choisit entre une prière pour les âmes ou un chant traditionnel interprété par la rondalla.',
        'Don solidaire et fraternité : les habitants remettent un don destiné à l’église ainsi qu’à un dîner convivial entre les participants.',
        'Hospitalité de Noël : les foyers accueillent les musiciens avec des mantecados, des roscos de vino et des liqueurs typiques comme la mistela ou la liqueur de café.'
      ],
      curiosidad: 'Elle préserve intact l’esprit communautaire du Noël traditionnel, ouvrant littéralement les portes des maisons d’Orce aux habitants et aux visiteurs pendant deux jours d’affilée.'
    },
    en: {
      nombre: 'Ánimas Benditas',
      fecha: 'December 26 – 27',
      resumen: 'Traditional folk rondalla walking door to door through town with prayers, folk verses, mantecados and mistela.',
      historia: 'One of the most genuine Christmas traditions in the Altiplano: on December 26 and 27, a traditional string-and-folk group (rondalla) visits every home in town knocking on doors with the call “¡Ánimas Benditas!”.',
      elementosClave: [
        'Prayer or traditional verse: each family chooses whether they want a prayer for departed souls or a traditional folk song sung by the rondalla.',
        'Community donation and fellowship: neighbours give a donation for the church and a fellowship supper shared among the participants.',
        'Christmas hospitality: households welcome the musicians with mantecados, wine ring biscuits (roscos de vino) and traditional liqueurs such as mistela or coffee liqueur.'
      ],
      curiosidad: 'It keeps the communal spirit of traditional Christmas alive, literally opening the doors of Orce’s homes to neighbours and visitors for two days in a row.'
    }
  },
  {
    id: 'fie-4',
    slug: 'santos-inocentes',
    foto: 'fotos/inocentes.jpeg',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Plaza+Nueva+Orce+Granada',
    es: {
      nombre: 'Santos Inocentes',
      fecha: '28 de diciembre',
      resumen: 'Jornada de sátira y humor popular en la que los «Inocentes» asumen simbólicamente la autoridad local y multan por cualquier excusa.',
      historia: 'El 28 de diciembre el humor y la sátira callejera toman el relevo en Orce. Los llamados «Inocentes» asumen simbólicamente la autoridad local durante toda la jornada.',
      elementosClave: [
        'Multas por cualquier motivo ingenioso: los Inocentes imponen multas simbólicas a vecinos y visitantes por las excusas más ocurrentes.',
        'Calabozo festivo: quien se resiste a pagar la multa es conducido simbólicamente al calabozo entre risas y música hasta que abona su sanción.'
      ],
      curiosidad: 'Es una fiesta espontánea y muy participativa en la que nadie se libra de las «sanciones» de los Inocentes, convirtiendo las plazas en un teatro al aire libre.'
    },
    fr: {
      nombre: 'Santos Inocentes',
      fecha: '28 décembre',
      resumen: 'Journée de satire et d’humour populaire où les « Inocentes » prennent symboliquement le pouvoir local et distribuent des amendes.',
      historia: 'Le 28 décembre, l’humour et la satire de rue prennent le relais à Orce. Ceux que l’on appelle les « Inocentes » assument symboliquement l’autorité locale tout au long de la journée.',
      elementosClave: [
        'Amendes pour tout prétexte ingénieux : les Inocentes infligent des amendes symboliques aux habitants et visiteurs sous les prétextes les plus cocasses.',
        'Cachot festif : quiconque refuse de payer l’amende est conduit symboliquement au cachot au milieu des rires et de la musique jusqu’au règlement de sa sanction.'
      ],
      curiosidad: 'C’est une fête spontanée et très participative où personne n’échappe aux « sanctions » des Inocentes, transformant les places en un théâtre à ciel ouvert.'
    },
    en: {
      nombre: 'Santos Inocentes',
      fecha: 'December 28',
      resumen: 'Day of street humour and satire when the “Inocentes” symbolically take over local authority and hand out playful fines.',
      historia: 'On December 28, street humour and satire take over in Orce. The so-called “Inocentes” symbolically assume local authority for the entire day.',
      elementosClave: [
        'Fines for any witty excuse: the Inocentes hand out symbolic fines to locals and visitors for the most inventive reasons.',
        'Festive lock-up: anyone who refuses to pay the fine is symbolically escorted to the lock-up amid laughter and music until they settle their penalty.'
      ],
      curiosidad: 'It is a spontaneous, highly participatory celebration where nobody escapes the Inocentes’ “penalties”, turning the town squares into an open-air theatre.'
    }
  },
  {
    id: 'fie-5',
    slug: 'jueves-lardero',
    foto: 'fotos/jueves-lardero.jpg',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Zona+de+Picnic+El+Bosque+Orce+Granada',
    es: {
      nombre: 'Jueves Lardero',
      fecha: 'Jueves anterior al Miércoles de Ceniza',
      resumen: 'Día de convivencia en el campo y merienda tradicional para dar la bienvenida al Carnaval.',
      historia: 'Siguiendo la costumbre ancestral del Altiplano, familias, amigos y escolares salen al campo (al bosque, Fuencaliente o cortijos) a pasar el día al aire libre antes del inicio de la Cuaresma.',
      simbologia: 'No puede faltar el hornazo tradicional (bollo con huevo duro en el centro) acompañado de embutidos caseros de la matanza.'
    },
    fr: {
      nombre: 'Jueves Lardero',
      fecha: 'Jeudi précédant le Mercredi des Cendres',
      resumen: 'Journée champêtre conviviale et goûter traditionnel annonçant le Carnaval.',
      historia: 'Selon la coutume de l’Altiplano, familles et amis sortent pique-niquer dans la nature (au bois ou à Fuencaliente) avant le début du Carême.',
      simbologia: 'La journée est indissociable du « hornazo » traditionnel (brioche garnie d’un œuf dur) accompagné de charcuterie artisanale.'
    },
    en: {
      nombre: 'Jueves Lardero',
      fecha: 'Thursday before Ash Wednesday',
      resumen: 'Countryside picnic day and traditional afternoon snack welcoming Carnival.',
      historia: 'Following age-old Altiplano custom, families, friends and schoolchildren head out into the countryside (the pine woods or Fuencaliente) for a day outdoors before Lent.',
      simbologia: 'The centrepiece is the traditional “hornazo” (a bread roll baked with a whole boiled egg) paired with homemade cured meats.'
    }
  },
  {
    id: 'fie-6',
    slug: 'romeria-virgen-de-la-cabeza',
    foto: 'fotos/romeria-virgen.jpg',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Cerro+de+la+Virgen+Orce+Granada',
    es: {
      nombre: 'Romería de la Virgen de la Cabeza',
      fecha: 'Último domingo de mayo',
      resumen: 'Peregrinación festiva desde el pueblo hasta la ermita situada en el yacimiento del Cerro de la Virgen.',
      historia: 'Cada último domingo de mayo, los orcenses acompañan en romería a la Virgen de la Cabeza desde la iglesia parroquial hasta su ermita en lo alto del Cerro de la Virgen.',
      simbologia: 'Tras los actos religiosos, familias y peñas pasan toda la jornada comiendo alrededor de la ermita en un ambiente de hermanamiento campestre.'
    },
    fr: {
      nombre: 'Romería de la Virgen de la Cabeza',
      fecha: 'Dernier dimanche de mai',
      resumen: 'Pèlerinage festif depuis le village jusqu’à l’ermitage situé sur le site du Cerro de la Virgen.',
      historia: 'Chaque dernier dimanche de mai, les habitants accompagnent en procession la Virgen de la Cabeza depuis l’église paroissiale jusqu’à son ermitage au sommet du Cerro de la Virgen.',
      simbologia: 'Après la célébration, familles et groupes d’amis passent toute la journée à déjeuner autour de l’ermitage dans une ambiance champêtre.'
    },
    en: {
      nombre: 'Romería de la Virgen de la Cabeza',
      fecha: 'Last Sunday of May',
      resumen: 'Festive pilgrimage from town up to the chapel atop the Cerro de la Virgen archaeological hill.',
      historia: 'Every last Sunday of May, locals accompany the Virgen de la Cabeza in procession from the parish church to her hilltop chapel at Cerro de la Virgen.',
      simbologia: 'Following the service, families and groups of friends spend the whole day picnicking around the chapel in a warm countryside gathering.'
    }
  },
  {
    id: 'fie-7',
    slug: 'fiestas-patronales-de-agosto',
    foto: 'fotos/fiestas-agosto.JPG',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Plaza+Nueva+Orce+Granada',
    es: {
      nombre: 'Fiestas Patronales de Agosto',
      fecha: 'Mediados de agosto (Virgen de los Dolores)',
      resumen: 'La semana grande del verano en Orce en honor a la Virgen de los Dolores, punto de reencuentro con coches locos, música y comida popular.',
      historia: 'En honor a la Virgen de los Dolores, patrona del municipio, agosto reúne tanto a los vecinos de Orce como a cientos de orcenses que regresan por vacaciones (trasladadas desde septiembre para facilitar el reencuentro estival).',
      simbologia: 'El programa combina la procesión en honor a la Virgen de los Dolores, música en directo y verbenas en la Plaza Nueva, comidas populares de convivencia y eventos culturales y festivos tan esperados como la carrera de coches locos.'
    },
    fr: {
      nombre: 'Fiestas Patronales de Agosto',
      fecha: 'Mi-août (Virgen de los Dolores)',
      resumen: 'La grande semaine estivale d’Orce en l’honneur de la Virgen de los Dolores, avec course de caisses à savon, musique et repas populaires.',
      historia: 'En l’honneur de la Virgen de los Dolores, le mois d’août réunit habitants et originaires du village revenus pour l’été.',
      simbologia: 'Le programme mêle la procession de la Virgen de los Dolores, musique live et bals sur la Plaza Nueva, repas conviviaux et animations festives comme la course de caisses à savon (coches locos).'
    },
    en: {
      nombre: 'Fiestas Patronales de Agosto',
      fecha: 'Mid-August (Virgen de los Dolores)',
      resumen: 'Orce’s main summer week honouring the Virgen de los Dolores, featuring wacky-car races, live music and community meals.',
      historia: 'Honouring the town’s patroness, the Virgen de los Dolores, mid-August brings together local residents and hundreds of Orce natives returning for summer.',
      simbologia: 'The programme combines the procession for the Virgen de los Dolores, live music and open-air dances in Plaza Nueva, community meals and cultural-festive highlights such as the wacky-car race (coches locos).'
    }
  },
  {
    id: 'fie-8',
    slug: 'feria-ecologica-y-feria-chica',
    foto: 'fotos/feria-ecologica.JPG',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Plaza+Nueva+Orce+Granada',
    es: {
      nombre: 'Feria Ecológica y Feria Chica',
      fecha: 'Octubre',
      resumen: 'Muestra dedicada a la agricultura y ganadería ecológica del Altiplano, cordero segureño y productos de la tierra.',
      historia: 'En otoño Orce celebra su Feria Chica junto a un encuentro centrado en la sostenibilidad, el mundo rural y los productores locales de la comarca.',
      simbologia: 'Incluye expositores agroalimentarios, degustaciones de gastronomía tradicional, charlas técnicas y actividades para toda la familia.'
    },
    fr: {
      nombre: 'Feria Ecológica y Feria Chica',
      fecha: 'Octobre',
      resumen: 'Salon dédié à l’agriculture et l’élevage biologiques de l’Altiplano, à l’agneau segureño et aux produits du terroir.',
      historia: 'À l’automne, Orce célèbre sa Feria Chica associée à une rencontre consacrée à l’agriculture durable et aux producteurs locaux.',
      simbologia: 'Stands agroalimentaires, dégustations de spécialités traditionnelles, conférences et animations familiales rythment l’événement.'
    },
    en: {
      nombre: 'Feria Ecológica y Feria Chica',
      fecha: 'October',
      resumen: 'Fair showcasing organic farming and livestock of the Altiplano, Segureño lamb and local produce.',
      historia: 'Each autumn Orce holds its Feria Chica alongside an event dedicated to sustainable rural farming and local producers.',
      simbologia: 'Features local food stalls, tastings of traditional dishes, talks and family-friendly activities.'
    }
  }
];

// =============================================================================
// DICCIONARIO ORCERINO BASE (132 PALABRAS CONFIRMADAS DE ORCE)
// Si conectas la pestaña "Diccionario" en ORCE_CONFIG, las palabras nuevas
// o editadas en Google Sheets se fusionan automáticamente encima de esta lista.
// =============================================================================
const DICCIONARIO_DATA = [
  { palabra: 'A casico hecho', es: { significado: 'A propósito, adrede o con toda la intención.' } },
  { palabra: 'A escape', es: { significado: 'A toda velocidad, rápidamente.' } },
  { palabra: 'A media tea', es: { significado: 'A medio hacer, a medias o sin terminar.' } },
  { palabra: 'A mi chana chana', es: { significado: 'Poco a poco, despacio, a mi ritmo.' } },
  { palabra: 'A remate', es: { significado: 'Al final, por último.' } },
  { palabra: 'Abercoque', es: { significado: 'Albaricoque.' } },
  { palabra: 'Abercoquero', es: { significado: 'Albaricoquero (árbol del albaricoque).' } },
  { palabra: 'Abuja', es: { significado: 'Aguja.' } },
  { palabra: 'Achaparrao', es: { significado: 'Bajo de estatura, rechoncho o pegado al suelo.' } },
  { palabra: 'Anda y calla', es: { significado: 'Expresión de incredulidad, sorpresa o resignación.' } },
  { palabra: 'Ande paras?', es: { significado: '¿Dónde estás?, ¿por dónde andas?' } },
  { palabra: 'Arrumacos', es: { significado: 'Carantoñas, mimos, gestos de cariño.' } },
  { palabra: 'Atontorrinao', es: { significado: 'Atontado, medio dormido o aturdido.' } },
  { palabra: 'Autedia', es: { significado: 'Autobús.' } },
  { palabra: 'Ayer mañana', es: { significado: 'Ayer por la mañana.' } },
  { palabra: 'Basura', es: { significado: 'Estiércol.' } },
  { palabra: 'Berreando', es: { significado: 'Llorando o gritando a pleno pulmón. Algo muy caliente.' } },
  { palabra: 'Borrego', es: { significado: 'Cría de la oveja.' } },
  { palabra: 'Buja', es: { significado: 'Aguja.' } },
  { palabra: 'Bujero', es: { significado: 'Agujero.' } },
  { palabra: 'Caer de mocho', es: { significado: 'Caer de cabeza o de bruces.' } },
  { palabra: 'Cafre', es: { significado: 'Que no tiene apaño, bruto o desastroso.' } },
  { palabra: 'Calentura', es: { significado: 'Fiebre.' } },
  { palabra: 'Calostros', es: { significado: 'Primera leche que producen las ovejas (u otros mamíferos) después de parir.' } },
  { palabra: 'Cardenal', es: { significado: 'Moratón o hematoma en la piel.' } },
  { palabra: 'Catear', es: { significado: 'Suspender un examen.' } },
  { palabra: 'Cebollazo', es: { significado: 'Golpe muy fuerte.' } },
  { palabra: 'Chambi', es: { significado: 'Helado (especialmente el de cucurucho, corte o polo tradicional).' }, fr: { significado: 'Glace ou cornet glacé (terme traditionnel utilisé à Orce pour désigner une glace).' }, en: { significado: 'Ice cream or ice lolly (traditional local term used in Orce).' } },
  { palabra: 'Chino', es: { significado: 'Cerdo.' } },
  { palabra: 'Choto', es: { significado: 'Cría de la cabra.' } },
  { palabra: 'Chuminá', es: { significado: 'Tontería, cosa sin importancia.' } },
  { palabra: 'Coche correo', es: { significado: 'Autobús.' } },
  { palabra: 'Como piojos en costura', es: { significado: 'Muy apretados, apiñados.' } },
  { palabra: 'Coscoletas', es: { significado: 'Llevar a alguien a hombros o a caballito.' } },
  { palabra: 'Crespillos', es: { significado: 'Pan tostado tradicional de Orce hecho de una masa con aceite y cañamones.' } },
  { palabra: 'Cuartos', es: { significado: 'Dinero.' } },
  { palabra: 'Cuchitril', es: { significado: 'Lugar muy pequeño, feo y sucio.' } },
  { palabra: 'Cuclillas (En cuclillas)', es: { significado: 'Sentado o agachado sobre los talones.' } },
  { palabra: 'Cuevero', es: { significado: 'Habitante o natural de casas cueva.' } },
  { palabra: 'Cumplío', es: { significado: 'Caducado o pasado de fecha.' } },
  { palabra: 'Dar careo', es: { significado: 'Se refiere a soltar algo, darle rienda suelta a algo. Ej.: «Darle careo al perro».' } },
  { palabra: 'Dar un aire a', es: { significado: 'Parecerse a alguien.' } },
  { palabra: 'Empanzocao', es: { significado: 'Empachado, lleno de comida o con pesadez.' } },
  { palabra: 'Emperifollao', es: { significado: 'Muy arreglado, vestido con exceso de adornos.' } },
  { palabra: 'Enchiquerarse', es: { significado: 'Encerrarse o quedarse metido en un sitio.' } },
  { palabra: 'Enjaretar', es: { significado: 'Intentar trasladar a una persona algo, normalmente malo o negativo. Ej.: «Este me quiere enjaretar el fregao a mí».' } },
  { palabra: 'Enmayao', es: { significado: 'Muerto de hambre, desfallecido.' } },
  { palabra: 'Ennortao', es: { significado: 'Estar en las nubes, distraído o pensando en otra cosa.' } },
  { palabra: 'Esnuclar', es: { significado: 'Pegarse un golpe muy fuerte, normalmente por la nuca o el cuello.' } },
  { palabra: 'Esollar', es: { significado: 'Desollar.' } },
  { palabra: 'Esollarse', es: { significado: 'Despellejar o hacerse una rozadura/herida en la piel.' } },
  { palabra: 'Esparteñazo', es: { significado: 'Golpe dado con una alpargata o esparteña.' } },
  { palabra: 'Espigao', es: { significado: 'Cuando alguien o algo ha crecido mucho en altura («el zagal se ha espigado»).' } },
  { palabra: 'Estar bien apargatao', es: { significado: 'Estar muy cómodo.' } },
  { palabra: 'Flores', es: { significado: 'Palomitas de maíz.' } },
  { palabra: 'Francachelas', es: { significado: 'Fiesta, juerga o comilona animada.' } },
  { palabra: 'Gallinaza', es: { significado: 'Excrementos de gallina, especialmente cuando se acumula.' } },
  { palabra: 'Golismear', es: { significado: 'Curiosear, cotillear o fisgonear.' } },
  { palabra: 'Golorínes', es: { significado: 'Jilgueros (NO colorines).' } },
  { palabra: 'Gorriatos', es: { significado: 'Gorriones.' } },
  { palabra: 'Graja', es: { significado: 'Urraca.' } },
  { palabra: 'Guita', es: { significado: 'Dinero.' } },
  { palabra: 'Hacer de vientre', es: { significado: 'Defecar.' } },
  { palabra: 'Haces muchísimo bien', es: { significado: 'Haces muy bien.' } },
  { palabra: 'Hecho mistos', es: { significado: 'Hecho polvo, destrozado o muy cansado.' } },
  { palabra: 'Huesitos', es: { significado: 'Se dice de los arqueólogos que vienen a Orce a las excavaciones.' } },
  { palabra: 'Ir bien aviao', es: { significado: 'Ir bien preparado o provisto (también usado con ironía: ir mal parado).' } },
  { palabra: 'Ir curioso', es: { significado: 'Ir bien vestido, aseado y arreglado.' } },
  { palabra: 'Ir entonao', es: { significado: 'Ir contento, medio borracho.' } },
  { palabra: 'Ir hecho un diciomo', es: { significado: 'Ir poco arreglado o desaliñado.' } },
  { palabra: 'Ir moles', es: { significado: 'Ir borracho o muy bebido.' } },
  { palabra: 'Jarana', es: { significado: 'Juerga o fiesta.' } },
  { palabra: 'Jarmazo', es: { significado: 'Golpe fuerte.' } },
  { palabra: 'Jeringoncias', es: { significado: 'Tonterías o bobadas.' } },
  { palabra: 'Justillo', es: { significado: 'Sujetador grande.' } },
  { palabra: 'Lapo', es: { significado: 'Escupitajo.' } },
  { palabra: 'Lingotazo', es: { significado: 'Trago grande de bebida alcohólica.' } },
  { palabra: 'Linternear', es: { significado: 'Alumbrar con una linterna.' } },
  { palabra: 'Marañas', es: { significado: 'Trampas, enredos o engaños.' } },
  { palabra: 'Marañoso/a', es: { significado: 'Persona que hace trampas.' } },
  { palabra: 'Marrano', es: { significado: 'Cerdo.' } },
  { palabra: 'Más helao que un chuzo', es: { significado: 'Muy frío.' } },
  { palabra: 'Más negro que el humo', es: { significado: 'Muy negro u oscuro.' } },
  { palabra: 'Más perro que una manta', es: { significado: 'Muy vago o perezoso.' } },
  { palabra: 'Más raro que un chino meando', es: { significado: 'Algo muy raro o extraño.' } },
  { palabra: 'Más sinvergüenza que soplaores', es: { significado: 'Muy caradura o descarado.' } },
  { palabra: 'Más tonto que un cerrojo', es: { significado: 'Muy tonto.' } },
  { palabra: 'Matarife', es: { significado: 'Persona encargada de sacrificar el cerdo en la matanza.' } },
  { palabra: 'Miiiiso', es: { significado: 'Voz para llamar al gato.' } },
  { palabra: 'Mistos', es: { significado: 'Cerillas.' } },
  { palabra: 'Muda', es: { significado: 'Ropa para cambiarse.' } },
  { palabra: 'Negro como un zerote', es: { significado: 'Algo muy negro.' } },
  { palabra: 'No te apures', es: { significado: 'No te preocupes, no tengas prisa.' } },
  { palabra: 'Orearse', es: { significado: 'Airearse, tomar el aire o ventilarse.' } },
  { palabra: 'Palomina', es: { significado: 'Excrementos de paloma, especialmente cuando están amontonados.' } },
  { palabra: 'Panizo', es: { significado: 'Maíz.' } },
  { palabra: 'Panzá', es: { significado: 'Gran cantidad de algo (de comer, de trabajar, etc.).' } },
  { palabra: 'Parecerse igual que un huevo y un martillo', es: { significado: 'No parecerse en nada.' } },
  { palabra: 'Parirse', es: { significado: 'Romperse, rajarse o agrietarse.' } },
  { palabra: 'Pelliza', es: { significado: 'Chaqueta o abrigo grueso.' } },
  { palabra: 'Penar más que un gato con ceguera', es: { significado: 'Sufrir o pasar muchas penurias.' } },
  { palabra: 'Perras', es: { significado: 'Dinero.' } },
  { palabra: 'Piazos', es: { significado: 'Pedazos de tierra, bancales.' } },
  { palabra: 'Pillar un peo / unos celestiales', es: { significado: 'Coger una borrachera.' } },
  { palabra: 'Pisparse', es: { significado: 'Enterarse o darse cuenta de algo.' } },
  { palabra: 'Pitraque', es: { significado: 'Bebida, normalmente alcohólica.' } },
  { palabra: 'Plimplarse', es: { significado: 'Beberse algo rápido y de un trago.' } },
  { palabra: 'Poner de vuelta y media', es: { significado: 'Criticar o regañar duramente a alguien.' } },
  { palabra: 'Ponerse perdío', es: { significado: 'Ensuciarse mucho.' } },
  { palabra: 'Puva', es: { significado: 'Púa.' } },
  { palabra: 'Qué giro', es: { significado: 'Se suele usar como «¿Qué tal?», «¿Cómo vas?». Pero es una expresión que escapa de toda definición posible.' } },
  { palabra: '...Que se caga la perra', es: { significado: 'Expresión coloquial para enfatizar que algo es extraordinario o exagerado.' } },
  { palabra: 'Rebeca', es: { significado: 'Chaqueta de punto abotonada por delante.' } },
  { palabra: 'Regar a manta', es: { significado: 'Regar inundando todo el bancal por completo.' } },
  { palabra: 'Relente', es: { significado: 'Humedad y frío que caen por la noche.' } },
  { palabra: 'Rescordina', es: { significado: 'Resaca (no tiene que ser de alcohol; puede ser pesadez de comida).' } },
  { palabra: 'Sape', es: { significado: 'Voz para espantar a los gatos.' } },
  { palabra: 'Sarrazo', es: { significado: 'Tener la boca seca, provocado comúnmente por comidas muy saladas.' } },
  { palabra: 'Ser un elemento', es: { significado: 'Ser un trasto, un pillo o alguien de cuidado.' } },
  { palabra: 'Ser un pieza', es: { significado: 'Ser un trasto, un pillo o alguien de cuidado.' } },
  { palabra: 'Soplar', es: { significado: 'Pagar una cuenta o gastar dinero.' } },
  { palabra: 'Taleguillo', es: { significado: 'Bolso o saco de tela pequeño para guardar el dinero.' } },
  { palabra: 'Taponera', es: { significado: 'Planta de las alcaparras.' } },
  { palabra: 'Tener lugar', es: { significado: 'Tener tiempo para hacer algo.' } },
  { palabra: 'Testarazo', es: { significado: 'Cantidad grande de bebida.' } },
  { palabra: 'Un balaperdía', es: { significado: 'Persona irresponsable, que no tiene apaño.' } },
  { palabra: 'Una suerte', es: { significado: 'Un pedazo de tierra o bancal.' } },
  { palabra: 'Ven acá pacá', es: { significado: 'Ven aquí.' } },
  { palabra: 'Venacaquí', es: { significado: 'Ven aquí.' } },
  { palabra: 'Zagal', es: { significado: 'Niño, muchacho joven o chiquillo.' }, fr: { significado: 'Enfant, garçon ou jeune garçon.' }, en: { significado: 'Child, kid or young boy.' } },
  { palabra: 'Zapatiesta', es: { significado: 'Jaleo, lío, alboroto o pelea.' } },
  { palabra: 'Zorrera', es: { significado: 'Humareda densa.' } }
];

// =============================================================================
// RECETAS TRADICIONALES DE ORCE Y EL ALTIPLANO (ES / FR / EN)
// =============================================================================
const RECETAS_DATA = [
  {
    id: 'rec-migas',
    slug: 'migas-del-altiplano',
    emoji: '🍳',
    gradFrom: '#B85D3B',
    gradTo: '#7C2D12',
    es: {
      nombre: 'Migas del Altiplano',
      etiqueta: 'Tradición de lluvia e invierno',
      resumen: 'Plato emblemático elaborado con pan asentado o harina de sémola, aceite de oliva y ajos, servido con acompañamientos salados y dulces.',
      ingredientes: [
        'Pan asentado cortado en trozos pequeños (o harina de sémola de trigo)',
        'Aceite de oliva virgen extra y una cabeza de ajos',
        'Agua y sal',
        'Acompañamientos típicos: pimientos secos fritos, panceta, chorizo, morcilla, sardinas, uvas o melón'
      ],
      pasos: [
        'Se humedece ligeramente el pan (o se prepara la masa suelta si son de harina) la noche antes o unas horas antes.',
        'En una sartén amplia se doran los ajos enteros sin pelar junto con los embutidos y pimientos; se reservan.',
        'Se añaden las migas y se trabajan pacientemente a fuego medio-bajo, desmenuzándolas hasta que queden sueltas y doradas.',
        'Se sirven bien calientes en el centro de la mesa rodeadas de sus acompañamientos.'
      ],
      nota: 'En el Altiplano es tradición reunirse en familia o con amigos para hacer migas los días fríos o de lluvia.'
    },
    fr: {
      nombre: 'Migas de l’Altiplano',
      etiqueta: 'Plat d’hiver et de pluie',
      resumen: 'Recette emblématique à base de pain rassis ou de semoule, d’huile d’olive et d’ail, servie avec des garnitures salées et sucrées.',
      ingredientes: [
        'Pain rassis coupé en petits dés (ou semoule de blé)',
        'Huile d’olive vierge extra et une tête d’ail',
        'Eau et sel',
        'Accompagnements typiques : poivrons séchés frits, lard, chorizo, boudin, sardines, raisins ou melon'
      ],
      pasos: [
        'Humidifier légèrement le pain quelques heures à l’avance.',
        'Faire dorer l’ail entier et la charcuterie dans une grande poêle, puis réserver.',
        'Ajouter le pain émietté et remuer patiemment à feu doux jusqu’à obtenir des miettes légères et dorées.',
        'Servir très chaud au centre de la table avec les accompagnements.'
      ],
      nota: 'Dans l’Altiplano, il est de tradition de préparer les migas en famille ou entre amis les jours de pluie ou de froid.'
    },
    en: {
      nombre: 'Altiplano Migas',
      etiqueta: 'Winter & rainy-day classic',
      resumen: 'Iconic dish made from day-old bread or wheat semolina, olive oil and garlic, served with savoury and sweet sides.',
      ingredientes: [
        'Day-old bread cut into small cubes (or fine wheat semolina)',
        'Extra-virgin olive oil and a whole head of garlic',
        'Water and salt',
        'Traditional sides: fried dried peppers, pork belly, chorizo, black pudding, sardines, grapes or melon'
      ],
      pasos: [
        'Lightly dampen the bread a few hours beforehand so it softens evenly.',
        'Fry whole unpeeled garlic cloves, dried peppers and cured meats in a wide pan, then set aside.',
        'Add the bread and stir patiently over gentle heat until golden, fluffy and separated.',
        'Serve piping hot in the centre of the table surrounded by the sides.'
      ],
      nota: 'Across the Altiplano, making migas is a social tradition reserved for cool or rainy days.'
    }
  },
  {
    id: 'rec-gurullos',
    slug: 'gurullos-con-conejo',
    emoji: '🍲',
    gradFrom: '#4A5D4E',
    gradTo: '#262926',
    es: {
      nombre: 'Gurullos con conejo o liebre',
      etiqueta: 'Guiso de cuchara',
      resumen: 'Guiso sustancioso típico del norte de Granada protagonizado por pequeña pasta artesanal amasada a mano en forma de grano de arroz.',
      ingredientes: [
        'Gurullos caseros (masa de harina, agua, un chorrito de aceite y sal)',
        'Conejo o liebre troceado (también se preparan con perdiz o costillas)',
        'Pimiento rojo y verde, tomate maduro, cebolla y ajo',
        'Laurel, azafrán, pimienta en grano, aceite de oliva y caldo o agua'
      ],
      pasos: [
        'Se rehoga la carne en aceite de oliva con ajo y laurel hasta que tome color.',
        'Se prepara un buen sofrito con cebolla, pimientos y tomate maduro.',
        'Se cubre con agua o caldo, se añade el azafrán y se deja cocer hasta que la carne esté tierna.',
        'Se incorporan los gurullos en los últimos 15–20 minutos para que espesen el caldo sin deshacerse.'
      ],
      nota: 'Los gurullos más apreciados se moldean pellizcando bolitas minúsculas con los dedos y dejándolas orear sobre un paño limpio.'
    },
    fr: {
      nombre: 'Gurullos au lapin ou au lièvre',
      etiqueta: 'Mijoté traditionnel',
      resumen: 'Ragoût généreux typique du nord de Grenade avec de petites pâtes artisanales façonnées à la main en grains allongés.',
      ingredientes: [
        'Gurullos maison (farine, eau, filet d’huile d’olive et sel)',
        'Lapin ou lièvre coupé en morceaux',
        'Poivrons rouge et vert, tomate mûre, oignon et ail',
        'Laurier, safran, poivre en grains, huile d’olive et bouillon ou eau'
      ],
      pasos: [
        'Faire revenir la viande dans l’huile d’olive avec l’ail et le laurier.',
        'Ajouter l’oignon, les poivrons et la tomate pour réaliser un sofrito parfumé.',
        'Couvrir de bouillon, ajouter le safran et laisser mijoter jusqu’à ce que la viande soit tendre.',
        'Incorporer les gurullos pendant les 15–20 dernières minutes pour lier la sauce.'
      ],
      nota: 'Les gurullos les plus authentiques sont façonnés un par un du bout des doigts puis séchés sur un linge propre.'
    },
    en: {
      nombre: 'Gurullos with Rabbit or Hare',
      etiqueta: 'Hearty spoon stew',
      resumen: 'Traditional northern Granada stew built around tiny hand-rolled pasta grains simmered in a rich aromatic broth.',
      ingredientes: [
        'Homemade gurullos (flour, water, a splash of olive oil and salt)',
        'Jointed rabbit or hare (also made with partridge or pork ribs)',
        'Red and green peppers, ripe tomato, onion and garlic',
        'Bay leaf, saffron, black peppercorns, olive oil and stock or water'
      ],
      pasos: [
        'Brown the meat in olive oil with garlic and bay leaf.',
        'Build a fragrant sofrito with onion, peppers and ripe tomato.',
        'Cover with water or stock, add saffron and simmer until tender.',
        'Stir in the gurullos for the final 15–20 minutes until the broth thickens naturally.'
      ],
      nota: 'The best gurullos are pinched one by one by hand and left to air-dry on a clean linen cloth.'
    }
  },
  {
    id: 'rec-andrajos',
    slug: 'andrajos',
    emoji: '🥘',
    gradFrom: '#9A3412',
    gradTo: '#B85D3B',
    es: {
      nombre: 'Andrajos',
      etiqueta: 'Cocina de antaño',
      resumen: 'Guiso caldoso tradicional elaborado con tortas finas de harina partidas con las manos, acompañadas de bacalao o carne y hierbabuena.',
      ingredientes: [
        'Tortas finas de masa de harina, agua y sal (partidas en tiras irregulares)',
        'Bacalao desalado, pollo o liebre (según temporada)',
        'Tomate, pimiento, cebolla, ajo y pimentón dulce',
        'Unas hojas de hierbabuena fresca y aceite de oliva'
      ],
      pasos: [
        'Se prepara un sofrito tradicional de verduras con pimentón y se rehoga el ingrediente principal.',
        'Se añade agua y se lleva a ebullición suave.',
        'Se van echando los trozos irregulares de torta («andrajos») poco a poco para que no se peguen.',
        'Al final se añade la hierbabuena fresca y se deja reposar unos minutos antes de servir.'
      ],
      nota: 'En Cuaresma y Semana Santa es habitual prepararlos en versión de vigilia con bacalao.'
    },
    fr: {
      nombre: 'Andrajos',
      etiqueta: 'Cuisine d’antan',
      resumen: 'Ragoût traditionnel préparé avec de fines galettes de pâte déchirées à la main, mijotées avec de la morue ou de la viande et de la menthe.',
      ingredientes: [
        'Fines galettes de farine, eau et sel (déchirées en morceaux)',
        'Morue dessalée, poulet ou lièvre',
        'Tomate, poivron, oignon, ail et paprika doux',
        'Quelques feuilles de menthe fraîche et huile d’olive'
      ],
      pasos: [
        'Préparer un sofrito de légumes au paprika et faire revenir la garniture.',
        'Ajouter de l’eau et porter à doux frémissement.',
        'Incorporer les morceaux de pâte progressivement pour éviter qu’ils ne collent.',
        'Parfumer avec la menthe fraîche et laisser reposer avant de servir.'
      ],
      nota: 'Pendant le Carême, la version traditionnelle se cuisine avec de la morue.'
    },
    en: {
      nombre: 'Andrajos',
      etiqueta: 'Old-school country stew',
      resumen: 'Warm stew made with thin sheets of flour dough torn by hand and simmered with salt cod or game meat and fresh mint.',
      ingredientes: [
        'Thin sheets of dough (flour, water and salt), torn into irregular strips',
        'Desalted cod, chicken or hare',
        'Tomato, pepper, onion, garlic and sweet paprika',
        'Fresh mint sprigs and extra-virgin olive oil'
      ],
      pasos: [
        'Cook a vegetable sofrito with paprika and briefly sauté the main protein.',
        'Pour in water and bring to a gentle simmer.',
        'Add the torn dough pieces one by one so they do not stick together.',
        'Finish with fresh mint leaves and rest a few minutes before serving.'
      ],
      nota: 'During Lent and Easter week, a classic meatless salt-cod version is widely enjoyed.'
    }
  },
  {
    id: 'rec-remojon',
    slug: 'remojon-granadino',
    emoji: '🍊',
    gradFrom: '#D97706',
    gradTo: '#B85D3B',
    es: {
      nombre: 'Remojón granadino',
      etiqueta: 'Ensalada de invierno',
      resumen: 'Contraste fresco y muy característico de Granada que une naranja en gajos, bacalao desalado, cebolleta, huevo duro y aceitunas negras.',
      ingredientes: [
        'Naranjas dulces peladas y cortadas en gajos o rodajas',
        'Bacalao desalado y desmigado (ligeramente asado o crudo)',
        'Cebolleta fresca, huevo cocido y aceitunas negras',
        'Aceite de oliva virgen extra y una pizca de sal'
      ],
      pasos: [
        'Se disponen los gajos de naranja en una fuente amplia.',
        'Se reparten por encima el bacalao desmigado, la cebolleta picada fina, el huevo cocido y las aceitunas.',
        'Se aliña generosamente con buen aceite de oliva virgen extra y se sirve ligeramente fresco.'
      ],
      nota: 'Ideal como entrante ligero antes de un buen plato de cuchara o unas carnes a la brasa.'
    },
    fr: {
      nombre: 'Remojón de Grenade',
      etiqueta: 'Salade d’hiver',
      resumen: 'Contraste frais typique de Grenade réunissant orange fraîche, morue dessalée, oignon nouveau, œuf dur et olives noires.',
      ingredientes: [
        'Oranges douces pelées et coupées en quartiers',
        'Morue dessalée émiettée',
        'Oignon nouveau, œuf dur et olives noires',
        'Huile d’olive vierge extra et sel'
      ],
      pasos: [
        'Disposer les quartiers d’orange dans un grand plat.',
        'Parsemer de morue, d’oignon nouveau émincé, d’œuf dur et d’olives noires.',
        'Arroser généreusement d’huile d’olive vierge extra et servir frais.'
      ],
      nota: 'Idéal en entrée légère avant un plat chaud traditionnel.'
    },
    en: {
      nombre: 'Remojón Salad',
      etiqueta: 'Winter citrus salad',
      resumen: 'Signature sweet-and-savoury Granada salad pairing fresh orange slices with flaked salt cod, spring onion, boiled egg and black olives.',
      ingredientes: [
        'Sweet oranges, peeled and sliced',
        'Flaked desalted cod (raw or lightly charred)',
        'Spring onion, hard-boiled egg and black olives',
        'Extra-virgin olive oil and a pinch of salt'
      ],
      pasos: [
        'Arrange the orange slices on a wide serving platter.',
        'Top with flaked cod, finely sliced spring onion, boiled egg and black olives.',
        'Drizzle generously with extra-virgin olive oil and serve lightly chilled.'
      ],
      nota: 'A classic refreshing starter ahead of hearty stews or grilled meats.'
    }
  },
  {
    id: 'rec-cordero',
    slug: 'cordero-segureno',
    emoji: '🔥',
    gradFrom: '#57534E',
    gradTo: '#262926',
    es: {
      nombre: 'Cordero segureño a la brasa o al ajillo',
      etiqueta: 'Producto estrella del Altiplano',
      resumen: 'El cordero segureño (con IGP) destaca por su carne tierna y suave, preparada habitualmente a la brasa de leña o frita con abundante ajo.',
      ingredientes: [
        'Chuletas o trozos de cordero segureño',
        'Dientes de ajo sin pelar, romero o tomillo de la sierra',
        'Aceite de oliva virgen extra y sal gorda'
      ],
      pasos: [
        'A la brasa: se asa despacio sobre brasas de leña de encina o almendro y se remata con sal gorda.',
        'Al ajillo: se fríe el cordero en aceite de oliva junto con los ajos enteros machacados hasta que quede dorado por fuera y jugoso por dentro.'
      ],
      nota: 'En Orce puedes encargarlo directamente en CORDERORCE o en carnicerías locales (consulta la pestaña Info → Comida y Súper).'
    },
    fr: {
      nombre: 'Agneau segureño grillé ou à l’ail',
      etiqueta: 'Produit phare de l’Altiplano',
      resumen: 'L’agneau segureño (IGP) séduit par sa viande tendre et délicate, cuite à la braise ou revenue avec de l’ail.',
      ingredientes: [
        'Côtelettes ou morceaux d’agneau segureño',
        'Gousses d’ail non pelées, romarin ou thym',
        'Huile d’olive vierge extra et gros sel'
      ],
      pasos: [
        'À la braise : griller lentement sur des braises de bois et saler au gros sel.',
        'À l’ail : saisir l’agneau à l’huile d’olive avec l’ail écrasé jusqu’à obtenir une belle coloration dorée.'
      ],
      nota: 'À Orce, vous pouvez le commander directement auprès de CORDERORCE ou des boucheries locales (onglet Info).'
    },
    en: {
      nombre: 'Segureño Lamb (Grilled or Garlic-Fried)',
      etiqueta: 'Star local product',
      resumen: 'PGI Segureño lamb is prized for its tender, mild meat, best enjoyed over wood embers or fried gently with plenty of garlic.',
      ingredientes: [
        'Segureño lamb chops or shoulder pieces',
        'Whole unpeeled garlic cloves, rosemary or wild thyme',
        'Extra-virgin olive oil and flaky sea salt'
      ],
      pasos: [
        'Over embers: grill slowly over oak or almond wood coals and finish with sea salt.',
        'Garlic style: fry gently in olive oil with crushed whole garlic cloves until crisp outside and juicy inside.'
      ],
      nota: 'You can order Segureño lamb directly in Orce via CORDERORCE or local butchers (see Info → Groceries & Food).'
    }
  },
  {
    id: 'rec-crespillos',
    slug: 'crespillos-de-orce',
    emoji: '🥖',
    gradFrom: '#D99B52',
    gradTo: '#92400E',
    es: {
      nombre: 'Crespillos de Orce',
      etiqueta: 'Horno y tradición',
      resumen: 'Pan tostado y crujiente muy tradicional en Orce, elaborado con masa fina, aceite de oliva y cañamones.',
      ingredientes: [
        'Harina de trigo, agua, aceite de oliva virgen extra y sal',
        'Cañamones (semillas de cáñamo) tostados',
        'Levadura de panadería (en la versión clásica ligeramente esponjada) o sin ella si se prefiere muy fina'
      ],
      pasos: [
        'Se amasan la harina, el agua, el aceite y la sal incorporando los cañamones bien repartidos.',
        'Se estira la masa dejándola muy fina sobre la bandeja de horno.',
        'Se hornea hasta que quede dorada, seca y crujiente, dejándola enfriar por completo antes de partirla en trozos.'
      ],
      nota: 'También aparece recogido en el Diccionario Orcerino dentro de la pestaña Fiestas.'
    },
    fr: {
      nombre: 'Crespillos d’Orce',
      etiqueta: 'Four et tradition',
      resumen: 'Pain plat grillé et croquant typique d’Orce, préparé à partir d’une pâte fine à l’huile d’olive et aux graines de chanvre (cañamones).',
      ingredientes: [
        'Farine de blé, eau, huile d’olive vierge extra et sel',
        'Graines de chanvre (cañamones)',
        'Levure boulangère (facultative selon l’épaisseur souhaitée)'
      ],
      pasos: [
        'Pétrir la farine, l’eau, l’huile et le sel en incorporant les graines de chanvre.',
        'Étaler très finement sur une plaque de cuisson.',
        'Enfourner jusqu’à obtenir une galette bien dorée et croquante, puis casser en morceaux après refroidissement.'
      ],
      nota: 'Ce terme figure également dans le Dictionnaire Orcerino (onglet Fêtes).'
    },
    en: {
      nombre: 'Orce Crespillos',
      etiqueta: 'Traditional flatbread',
      resumen: 'Crisp, golden toasted flatbread traditional to Orce, made with olive oil dough and hemp seeds (cañamones).',
      ingredientes: [
        'Wheat flour, water, extra-virgin olive oil and salt',
        'Toasted hemp seeds (cañamones)',
        'A pinch of baker’s yeast (optional depending on desired crispness)'
      ],
      pasos: [
        'Knead flour, water, oil and salt with the hemp seeds evenly distributed.',
        'Roll the dough out very thinly onto a baking tray.',
        'Bake until deeply golden, dry and crisp; cool completely before snapping into pieces.'
      ],
      nota: 'Also featured in our Orcerino Dictionary under the Festivals tab.'
    }
  }
];

// =============================================================================
// DIRECTORIO DE RESTAURANTES, CAFETERÍAS, COMIDA Y SERVICIOS (DATOS REALES)
// - Cartas: se cargan desde Google Sheets (ORCE_CONFIG.cartasCsvUrls) mostrando
//   solo las categorías que tengan algún plato disponible.
// - Fotos del carrusel: súbelas a la carpeta "fotos/restaurantes/" con estos
//   nombres exactos (si alguna aún no existe, se oculta sola sin error).
// =============================================================================
const DIRECTORIO_DATA = {
  restaurantes: [
    {
      id: 'salero',
      slug: 'el-rincon-del-salero',
      nombre: 'El Rincón del Salero',
      tel: '628685832',
      telDisplay: '628 68 58 32',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=El+Rincon+del+Salero+Orce+Granada',
      fotos: [
        'fotos/restaurantes/salero-1.jpg',
        'fotos/restaurantes/salero-2.jpg',
        'fotos/restaurantes/salero-3.jpg'
      ],
      es: 'C/ Fuente Nueva · Restaurante y tapas.',
      fr: 'C/ Fuente Nueva · Restaurant et tapas.',
      en: 'C/ Fuente Nueva · Restaurant and tapas.',
      carta: {}
    },
    {
      id: 'maricruz',
      slug: 'bar-restaurante-maricruz',
      nombre: 'Bar Restaurante Maricruz',
      tel: '695389579',
      telDisplay: '695 38 95 79',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Bar+Restaurante+Maricruz+Orce+Granada',
      fotos: [
        'fotos/restaurantes/maricruz-1.jpg',
        'fotos/restaurantes/maricruz-2.jpg',
        'fotos/restaurantes/maricruz-3.jpg'
      ],
      es: 'C/ Chorreadero · Restaurante y bar.',
      fr: 'C/ Chorreadero · Restaurant et bar.',
      en: 'C/ Chorreadero · Restaurant and bar.',
      carta: {}
    },
    {
      id: 'alcazaba',
      slug: 'restaurante-la-alcazaba',
      nombre: 'Restaurante La Alcazaba',
      tel: '666088917',
      telDisplay: '666 08 89 17',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Restaurante+La+Alcazaba+Orce+Granada',
      fotos: [
        'fotos/restaurantes/alcazaba-1.jpg',
        'fotos/restaurantes/alcazaba-2.jpg',
        'fotos/restaurantes/alcazaba-3.jpg'
      ],
      es: 'C/ San Antón · Restaurante.',
      fr: 'C/ San Antón · Restaurant.',
      en: 'C/ San Antón · Restaurant.',
      carta: {}
    },
    {
      id: 'la-plaza',
      slug: 'cerveceria-bar-la-plaza',
      nombre: 'Cervecería Bar La Plaza',
      tel: '618771148',
      telDisplay: '618 77 11 48',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Cerveceria+Bar+La+Plaza+Orce+Granada',
      fotos: [
        'fotos/restaurantes/la-plaza-1.jpg',
        'fotos/restaurantes/la-plaza-2.jpg',
        'fotos/restaurantes/la-plaza-3.jpg'
      ],
      es: 'Plaza Nueva · Cervecería y tapas.',
      fr: 'Plaza Nueva · Brasserie et tapas.',
      en: 'Plaza Nueva · Tapas bar and terrace.',
      carta: {}
    },
    {
      id: 'canizo',
      slug: 'chiringuito-canizo',
      nombre: 'Chiringuito Cañizo',
      tel: '669033864',
      telDisplay: '669 03 38 64',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Manantial+y+Piscina+de+Fuencaliente+Orce+Granada',
      fotos: [
        'fotos/restaurantes/canizo-1.jpg',
        'fotos/restaurantes/canizo-2.jpg',
        'fotos/restaurantes/canizo-3.jpg'
      ],
      es: 'Paraje de Fuencaliente · Solo temporada de verano.',
      fr: 'Paraje de Fuencaliente · Uniquement en été.',
      en: 'Paraje de Fuencaliente · Summer season only.',
      carta: {}
    }
  ],
  cafeterias: [
    {
      nombre: 'Cafetería y Terraza Algaida',
      tel: '',
      telDisplay: '',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Cafeteria+Algaida+Orce+Granada',
      es: 'Avda. de la Constitución · Cafetería.',
      fr: 'Avda. de la Constitución · Café.',
      en: 'Avda. de la Constitución · Café.'
    },
    {
      nombre: 'Cafetería Maricruz',
      tel: '',
      telDisplay: '',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Cafeteria+Maricruz+Orce+Granada',
      es: 'C/ Chorreadero · Cafetería.',
      fr: 'C/ Chorreadero · Café.',
      en: 'C/ Chorreadero · Café.'
    },
    {
      nombre: 'Cafetería La Morata',
      tel: '',
      telDisplay: '',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Cafeteria+La+Morata+Orce+Granada',
      es: 'C/ Tiendas · Cafetería.',
      fr: 'C/ Tiendas · Café.',
      en: 'C/ Tiendas · Café.'
    }
  ],
  comida: [
    {
      nombre: 'CORDERORCE',
      tel: '958746339',
      telDisplay: '958 74 63 39',
      mapsUrl: '',
      es: 'Venta directa y encargos de cordero segureño.',
      fr: 'Vente directe et commandes d’agneau segureño.',
      en: 'Direct sales and orders of Segureño lamb.'
    },
    {
      nombre: 'El Altiplano · Carnes y Embutidos',
      tel: '614301780',
      telDisplay: '614 30 17 80',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=El+Altiplano+Carnes+y+Embutidos+Orce+Granada',
      es: 'Carnicería y embutidos caseros de Orce.',
      fr: 'Boucherie et charcuterie artisanale d’Orce.',
      en: 'Butcher and homemade cured meats from Orce.'
    },
    {
      nombre: 'El Rincón de Alba',
      tel: '',
      telDisplay: '',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=El+Rincon+de+Alba+Orce+Granada',
      es: 'Alimentación, panadería y productos locales.',
      fr: 'Alimentation, boulangerie et produits locaux.',
      en: 'Groceries, bakery and local products.'
    },
    {
      nombre: 'Supermercado Covirán',
      tel: '',
      telDisplay: '',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Supermercado+Coviran+Orce+Granada',
      es: 'Supermercado y alimentación general.',
      fr: 'Supermarché et alimentation générale.',
      en: 'Supermarket and general groceries.'
    },
    {
      nombre: 'Supermercado Spar',
      tel: '',
      telDisplay: '',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Supermercado+Spar+Orce+Granada',
      es: 'Supermercado de proximidad.',
      fr: 'Supérette de proximité.',
      en: 'Local neighbourhood supermarket.'
    },
    {
      nombre: 'Supermercado Rozalay',
      tel: '',
      telDisplay: '',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Supermercado+Rozalay+Orce+Granada',
      es: 'Supermercado y alimentación.',
      fr: 'Supermarché et alimentation.',
      en: 'Supermarket and groceries.'
    },
    {
      nombre: 'Comestibles Juanjo',
      tel: '',
      telDisplay: '',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Comestibles+Juanjo+Orce+Granada',
      es: 'Tienda tradicional de alimentación.',
      fr: 'Épicerie traditionnelle.',
      en: 'Traditional grocery shop.'
    },
    {
      nombre: 'Pescadería Paqui',
      tel: '',
      telDisplay: '',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Pescaderia+Paqui+Orce+Granada',
      es: 'Pescado y marisco fresco.',
      fr: 'Poissons et fruits de mer frais.',
      en: 'Fresh fish and seafood.'
    },
    {
      nombre: 'Pescadería Molina',
      tel: '',
      telDisplay: '',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Pescaderia+Molina+Orce+Granada',
      es: 'Pescado y marisco fresco.',
      fr: 'Poissons et fruits de mer frais.',
      en: 'Fresh fish and seafood.'
    }
  ],
  servicios: [
    {
      nombre: 'Gasolinera Suministros San Antón',
      tel: '',
      telDisplay: '',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Suministros+San+Anton+Orce+Granada',
      es: 'Estación de servicio y combustible.',
      fr: 'Station-service et carburant.',
      en: 'Petrol station and fuel.'
    },
    {
      nombre: 'Multiprecios Ramón (y Servicio de Taxi)',
      tel: '619426512',
      telDisplay: '619 42 65 12',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Multiprecios+Ramon+Orce+Granada',
      es: 'Bazar, ferretería básica y servicio de taxi.',
      fr: 'Bazar, quincaillerie et service de taxi.',
      en: 'General store, hardware and taxi service.'
    },
    {
      nombre: 'Farmacia Orce',
      tel: '958746018',
      telDisplay: '958 74 60 18',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Farmacia+Orce+Granada',
      es: 'Farmacia en el centro del municipio.',
      fr: 'Pharmacie au centre du village.',
      en: 'Pharmacy in the town centre.'
    },
    {
      nombre: 'Centro de Salud de Orce',
      tel: '958031650',
      telDisplay: '958 03 16 50',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Centro+de+Salud+Orce+Granada',
      es: 'Atención primaria y urgencias locales.',
      fr: 'Soins primaires et urgences locales.',
      en: 'Primary healthcare and local emergencies.'
    },
    {
      nombre: 'Ayuntamiento de Orce',
      tel: '958746002',
      telDisplay: '958 74 60 02',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Ayuntamiento+de+Orce+Granada',
      es: 'Plaza Nueva · Atención ciudadana.',
      fr: 'Plaza Nueva · Mairie d’Orce.',
      en: 'Plaza Nueva · Town Hall.'
    },
    {
      nombre: 'Estanco de Orce',
      tel: '',
      telDisplay: '',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Estanco+Orce+Granada',
      es: 'Expendeduría, prensa y papelería.',
      fr: 'Bureau de tabac, presse et papeterie.',
      en: 'Tobacconist, press and stationery.'
    },
    {
      nombre: 'Caja Rural de Granada',
      tel: '',
      telDisplay: '',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Caja+Rural+de+Granada+Orce',
      es: 'Oficina bancaria y cajero 24 h.',
      fr: 'Agence bancaire et distributeur 24 h/24.',
      en: 'Bank branch and 24-hour ATM.'
    },
    {
      nombre: 'CaixaBank',
      tel: '',
      telDisplay: '',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=CaixaBank+Orce+Granada',
      es: 'Oficina bancaria y cajero automático.',
      fr: 'Agence bancaire et distributeur automatique.',
      en: 'Bank branch and ATM.'
    }
  ]
};

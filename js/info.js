// =============================================================================
// DESCUBRE ORCE · MÓDULO INFO (js/info.js)
// Oficina de Turismo, Alojamientos, Cafeterías, Comida y Súper, y Servicios.
// =============================================================================

let currentInfoFilter = 'todos';

function setInfoFilter(filter) {
  currentInfoFilter = filter || 'todos';
  renderInfo();
}

// =============================================================================
// OBTENCIÓN SEGURA DE DATOS (COMPATIBLE CON DIRECTORIO_DATA Y RESPALDOS EXACTOS)
// =============================================================================

function getInfoOficinaTurismo() {
  if (typeof DIRECTORIO_DATA !== 'undefined' && DIRECTORIO_DATA) {
    if (DIRECTORIO_DATA.oficinaTurismo) return DIRECTORIO_DATA.oficinaTurismo;
    if (DIRECTORIO_DATA.turismo) return DIRECTORIO_DATA.turismo;
  }
  if (typeof OFICINA_TURISMO_DATA !== 'undefined' && OFICINA_TURISMO_DATA) {
    return OFICINA_TURISMO_DATA;
  }
  return {
    nombre: 'Oficina de Turismo de Orce',
    direccion: 'Palacio de los Segura · Plaza Nueva, Orce',
    telefonos: ['676 74 80 13', '676 34 09 31', '958 74 61 71'],
    email: 'oficinadeturismoorce@gmail.com',
    coords: [37.7212, -2.4795],
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Oficina+de+Turismo+Palacio+de+los+Segura+Orce+Granada',
    es: 'Información turística, visitas guiadas al patrimonio, Alcazaba y yacimientos prehistóricos.',
    fr: 'Informations touristiques, visites guidées du patrimoine, de l’Alcazaba et des sites préhistoriques.',
    en: 'Tourist information, guided heritage tours, Alcazaba castle and prehistoric sites.'
  };
}

function getInfoAlojamientos() {
  if (Array.isArray(shuffledAlojamientos) && shuffledAlojamientos.length > 0) {
    return shuffledAlojamientos;
  }
  if (typeof DIRECTORIO_DATA !== 'undefined' && Array.isArray(DIRECTORIO_DATA.alojamientos)) {
    shuffledAlojamientos = shuffleArray(DIRECTORIO_DATA.alojamientos);
    return shuffledAlojamientos;
  }
  if (typeof ALOJAMIENTOS_DATA !== 'undefined' && Array.isArray(ALOJAMIENTOS_DATA)) {
    shuffledAlojamientos = shuffleArray(ALOJAMIENTOS_DATA);
    return shuffledAlojamientos;
  }
  return [];
}

function getInfoCafeterias() {
  if (Array.isArray(shuffledCafeterias) && shuffledCafeterias.length > 0) {
    return shuffledCafeterias;
  }
  if (typeof DIRECTORIO_DATA !== 'undefined' && Array.isArray(DIRECTORIO_DATA.cafeterias)) {
    shuffledCafeterias = shuffleArray(DIRECTORIO_DATA.cafeterias);
    return shuffledCafeterias;
  }
  if (typeof CAFETERIAS_DATA !== 'undefined' && Array.isArray(CAFETERIAS_DATA)) {
    shuffledCafeterias = shuffleArray(CAFETERIAS_DATA);
    return shuffledCafeterias;
  }
  return [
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
  ];
}

function getInfoComercios() {
  if (typeof DIRECTORIO_DATA !== 'undefined' && DIRECTORIO_DATA) {
    if (Array.isArray(DIRECTORIO_DATA.comida)) return DIRECTORIO_DATA.comida;
    if (Array.isArray(DIRECTORIO_DATA.comercios)) return DIRECTORIO_DATA.comercios;
    if (Array.isArray(DIRECTORIO_DATA.comidaSuper)) return DIRECTORIO_DATA.comidaSuper;
    if (Array.isArray(DIRECTORIO_DATA.tiendas)) return DIRECTORIO_DATA.tiendas;
  }
  if (typeof COMERCIOS_DATA !== 'undefined' && Array.isArray(COMERCIOS_DATA)) return COMERCIOS_DATA;
  return [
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
  ];
}

function getInfoServicios() {
  if (typeof DIRECTORIO_DATA !== 'undefined' && DIRECTORIO_DATA) {
    if (Array.isArray(DIRECTORIO_DATA.servicios)) return DIRECTORIO_DATA.servicios;
    if (Array.isArray(DIRECTORIO_DATA.otrosServicios)) return DIRECTORIO_DATA.otrosServicios;
  }
  if (typeof SERVICIOS_DATA !== 'undefined' && Array.isArray(SERVICIOS_DATA)) return SERVICIOS_DATA;
  return [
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
  ];
}

// =============================================================================
// UTILIDADES DE EXTRACCIÓN DE TEXTO Y BOTONES
// =============================================================================

function getLocalizedItemDesc(item) {
  if (!item) return '';
  if (typeof item[currentLang] === 'string') return item[currentLang];
  if (item[currentLang] && typeof item[currentLang] === 'object') {
    return item[currentLang].descripcion || item[currentLang].resumen || '';
  }
  if (typeof item.es === 'string') return item.es;
  if (item.es && typeof item.es === 'object') return item.es.descripcion || item.es.resumen || '';
  return item.descripcion || item.tipo || '';
}

function getNormalizedWaNumber(item) {
  const rawWa = String(item.whatsapp || '').replace(/\D+/g, '');
  if (!rawWa) return '';
  return rawWa.startsWith('34') && rawWa.length > 9 ? rawWa : `34${rawWa}`;
}

function buildInfoMapActionHtml(item, labelMap) {
  if (item.sinMapa || item.noMap || item.mapsUrl === '') return '';
  const mapHref = item.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${item.nombre} Orce Granada`)}`;

  if (Array.isArray(item.coords) && item.coords.length === 2) {
    const safeTitle = escapeAttr(item.nombre || 'Orce');
    const safeUrl = escapeAttr(mapHref);
    return `
      <button type="button" onclick="openRouteMapModal({ titulo: '${safeTitle}', coords: [${item.coords[0]}, ${item.coords[1]}], mapsUrl: '${safeUrl}' })" class="w-full h-10 px-3 rounded-xl bg-olivo/10 hover:bg-olivo/15 text-olivo border border-olivo/20 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] whitespace-nowrap">
        <span>📍</span>
        <span class="truncate">${escapeHtml(labelMap)}</span>
      </button>
    `;
  }

  return `
    <a href="${escapeAttr(mapHref)}" target="_blank" rel="noopener" class="w-full h-10 px-3 rounded-xl bg-olivo/10 hover:bg-olivo/15 text-olivo border border-olivo/20 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] whitespace-nowrap">
      <span>📍</span>
      <span class="truncate">${escapeHtml(labelMap)}</span>
    </a>
  `;
}

function buildInfoCallActionHtml(item) {
  const rawTel = String(item.tel || item.telefono || '').trim();
  if (!rawTel) return '';
  const cleanTel = rawTel.replace(/\s+/g, '');
  const displayTel = item.telDisplay || rawTel;

  return `
    <a href="tel:${escapeAttr(cleanTel)}" class="w-full h-10 px-3 rounded-xl bg-piedra hover:bg-stone-200/70 text-pizarra border border-stone-200/90 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] whitespace-nowrap">
      <svg class="w-3.5 h-3.5 text-stone-600 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
        <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
      </svg>
      <span class="tabular-nums truncate">${escapeHtml(displayTel)}</span>
    </a>
  `;
}

/**
 * Organiza una lista de botones en una cuadrícula simétrica sin huecos raros
 * (1 columna si hay 1 acción, 2 columnas si hay 2 o 4, y el 3.º centrado a ancho completo si hay 3).
 */
function buildSymmetricActionsGrid(actionsList) {
  const valid = (actionsList || []).filter(Boolean);
  if (valid.length === 0) return '';
  if (valid.length === 1) {
    return `<div class="mt-auto pt-2.5 border-t border-stone-100 grid grid-cols-1 gap-2">${valid[0]}</div>`;
  }
  return `
    <div class="mt-auto pt-2.5 border-t border-stone-100 grid grid-cols-2 gap-2">
      ${valid.map((html, idx) => {
        const spanFull = valid.length === 3 && idx === 2 ? 'col-span-2' : '';
        return spanFull ? `<div class="${spanFull}">${html}</div>` : html;
      }).join('')}
    </div>
  `;
}

// =============================================================================
// RENDERIZADO PRINCIPAL DE LA PESTAÑA INFO
// =============================================================================

function renderInfo() {
  const container = document.getElementById('tab-info');
  if (!container) return;

  const t = getUiTexts();
  const turismo = getInfoOficinaTurismo();
  const alojamientos = getInfoAlojamientos();
  const cafeterias = getInfoCafeterias();
  const comercios = getInfoComercios();
  const servicios = getInfoServicios();

  const showTurismo = currentInfoFilter === 'todos';
  const showAloj = currentInfoFilter === 'todos' || currentInfoFilter === 'alojamientos';
  const showCafe = currentInfoFilter === 'todos' || currentInfoFilter === 'cafeterias';
  const showComercios = currentInfoFilter === 'todos' || currentInfoFilter === 'comercios';
  const showServicios = currentInfoFilter === 'todos' || currentInfoFilter === 'servicios';

  const title = t.infoTitle || (currentLang === 'fr' ? 'Infos pratiques & Services' : (currentLang === 'en' ? 'Practical Info & Services' : 'Información y Servicios'));
  const subtitle = t.infoSubtitle || (currentLang === 'fr'
    ? 'Office de Tourisme, hébergements, cafés, commerces et services locaux.'
    : (currentLang === 'en'
      ? 'Tourist Office, accommodation, cafés, shops and local services.'
      : 'Oficina de Turismo, alojamientos, cafeterías, alimentación y servicios de Orce.'));

  const lblAll = currentLang === 'fr' ? 'Tout voir' : (currentLang === 'en' ? 'All' : 'Todo');
  const lblAloj = t.subAlojamientos || (currentLang === 'fr' ? 'Hébergements' : (currentLang === 'en' ? 'Accommodation' : 'Alojamientos'));
  const lblCafe = t.subCafeterias || (currentLang === 'fr' ? 'Cafés' : (currentLang === 'en' ? 'Cafés' : 'Cafeterías'));
  const lblComercios = t.subComercios || (currentLang === 'fr' ? 'Alimentation' : (currentLang === 'en' ? 'Food & Shops' : 'Comida y Súper'));
  const lblServicios = t.subServicios || (currentLang === 'fr' ? 'Autres services' : (currentLang === 'en' ? 'Other services' : 'Otros servicios'));
  const lblMap = t.btnMap || (currentLang === 'fr' ? 'Carte' : (currentLang === 'en' ? 'Map' : 'Mapa'));
  const lblWeb = t.btnWeb || 'Web';
  const lblEmerg = currentLang === 'fr' ? 'Urgences 112' : (currentLang === 'en' ? 'Emergency 112' : 'Emergencias 112');

  // 1. Tarjeta destacada de la Oficina de Turismo (diseño ordenado sin huecos)
  const turismoDesc = getLocalizedItemDesc(turismo);
  const turismoPhones = Array.isArray(turismo.telefonos) && turismo.telefonos.length > 0
    ? turismo.telefonos
    : (turismo.tel ? [turismo.tel] : []);
  const lblPhones = currentLang === 'fr' ? 'Téléphones' : (currentLang === 'en' ? 'Phone numbers' : 'Teléfonos de atención');
  const lblEmail = currentLang === 'fr' ? 'Envoyer un e-mail' : (currentLang === 'en' ? 'Send email' : 'Enviar correo');
  const lblHowToGet = currentLang === 'fr' ? 'Comment y aller' : (currentLang === 'en' ? 'Directions' : 'Cómo llegar');

  const turismoPhonesGridClass = turismoPhones.length === 1
    ? 'grid-cols-1'
    : (turismoPhones.length === 2 ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3');

  const turismoSecondaryActions = [
    turismo.email ? `
      <a href="mailto:${escapeAttr(turismo.email)}" title="${escapeAttr(turismo.email)}" class="h-10 px-3 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] whitespace-nowrap">
        <span>✉️</span>
        <span class="truncate">${escapeHtml(lblEmail)}</span>
      </a>
    ` : '',
    turismo.mapsUrl ? `
      <a href="${escapeAttr(turismo.mapsUrl)}" target="_blank" rel="noopener" class="h-10 px-3 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] whitespace-nowrap">
        <span>📍</span>
        <span class="truncate">${escapeHtml(lblHowToGet)}</span>
      </a>
    ` : ''
  ].filter(Boolean);

  const turismoHtml = showTurismo ? `
    <div class="bg-gradient-to-br from-terracota to-amber-800 text-white rounded-3xl p-5 shadow-md space-y-4">
      <div class="flex items-start justify-between gap-3">
        <div class="space-y-1 min-w-0 flex-1">
          <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/15 text-[10px] font-bold uppercase tracking-wider">
            🏛️ ${currentLang === 'fr' ? 'Accueil visiteurs' : (currentLang === 'en' ? 'Visitor centre' : 'Atención al visitante')}
          </span>
          <h3 class="font-serif font-bold text-xl leading-snug">${escapeHtml(turismo.nombre || 'Oficina de Turismo de Orce')}</h3>
          ${turismo.direccion ? `<p class="text-xs text-stone-100/90">📍 ${escapeHtml(turismo.direccion)}</p>` : ''}
          ${turismo.email ? `<p class="text-xs text-stone-100/85 truncate">✉️ ${escapeHtml(turismo.email)}</p>` : ''}
        </div>
        <a href="tel:112" class="px-3 py-1.5 rounded-xl bg-red-600/90 hover:bg-red-600 text-white text-[11px] font-bold whitespace-nowrap shadow-xs transition shrink-0">
          🚨 ${escapeHtml(lblEmerg)}
        </a>
      </div>

      ${turismoDesc ? `<p class="text-xs sm:text-sm text-stone-50/95 leading-relaxed">${escapeHtml(turismoDesc)}</p>` : ''}

      <div class="space-y-2.5 pt-1 border-t border-white/15">
        ${turismoPhones.length > 0 ? `
          <div class="space-y-1.5">
            <p class="text-[10px] font-bold uppercase tracking-wider text-stone-100/80">${escapeHtml(lblPhones)}</p>
            <div class="grid ${turismoPhonesGridClass} gap-2">
              ${turismoPhones.map((phone, idx) => {
                const spanLastMobile = (turismoPhones.length === 3 && idx === 2) ? 'col-span-2 sm:col-span-1' : '';
                return `
                  <a href="tel:${escapeAttr(String(phone).replace(/\s+/g, ''))}" class="${spanLastMobile} h-10 px-3 rounded-xl bg-white text-terracota hover:bg-piedra text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-xs transition active:scale-[0.98] whitespace-nowrap">
                    <span>📞</span>
                    <span class="tabular-nums">${escapeHtml(phone)}</span>
                  </a>
                `;
              }).join('')}
            </div>
          </div>
        ` : ''}

        ${turismoSecondaryActions.length > 0 ? `
          <div class="grid ${turismoSecondaryActions.length === 2 ? 'grid-cols-2' : 'grid-cols-1'} gap-2">
            ${turismoSecondaryActions.join('')}
          </div>
        ` : ''}
      </div>
    </div>
  ` : '';

  // 2. Alojamientos (orden aleatorio en cada carga)
  const alojamientosHtml = (showAloj && alojamientos.length > 0) ? `
    <section class="space-y-3">
      <div class="flex items-center justify-between gap-2">
        <h3 class="font-serif font-bold text-xl text-pizarra">🏡 ${escapeHtml(lblAloj)}</h3>
        <span class="text-xs font-semibold text-stone-400">${alojamientos.length}</span>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        ${alojamientos.map(item => {
          const desc = getLocalizedItemDesc(item);
          const waNum = getNormalizedWaNumber(item);
          const actions = [
            buildInfoCallActionHtml(item),
            waNum ? `
              <a href="https://wa.me/${escapeAttr(waNum)}" target="_blank" rel="noopener" class="w-full h-10 px-3 rounded-xl bg-emerald-50/90 hover:bg-emerald-100/80 text-emerald-800 border border-emerald-200/80 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] whitespace-nowrap">
                <span>💬</span>
                <span>WhatsApp</span>
              </a>
            ` : '',
            item.web ? `
              <a href="${escapeAttr(item.web)}" target="_blank" rel="noopener" class="w-full h-10 px-3 rounded-xl bg-terracota/10 hover:bg-terracota/15 text-terracota border border-terracota/20 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] whitespace-nowrap">
                <span>🌐</span>
                <span>${escapeHtml(lblWeb)}</span>
              </a>
            ` : '',
            buildInfoMapActionHtml(item, lblMap)
          ];
          return `
            <article class="bg-white border border-stone-200/80 rounded-2xl p-4 shadow-xs flex flex-col gap-3 h-full">
              <div class="space-y-1">
                <h4 class="font-serif font-bold text-base text-pizarra leading-snug">${escapeHtml(item.nombre)}</h4>
                ${item.direccion ? `<p class="text-[11px] font-medium text-stone-400">📍 ${escapeHtml(item.direccion)}</p>` : ''}
                ${desc ? `<p class="text-xs text-stone-600 leading-relaxed">${escapeHtml(desc)}</p>` : ''}
              </div>
              ${buildSymmetricActionsGrid(actions)}
            </article>
          `;
        }).join('')}
      </div>
    </section>
  ` : '';

  // 3. Cafeterías (solo dirección física corta y botón Mapa, sin llamada)
  const cafeteriasHtml = (showCafe && cafeterias.length > 0) ? `
    <section class="space-y-3">
      <div class="flex items-center justify-between gap-2">
        <h3 class="font-serif font-bold text-xl text-pizarra">☕ ${escapeHtml(lblCafe)}</h3>
        <span class="text-xs font-semibold text-stone-400">${cafeterias.length}</span>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
        ${cafeterias.map(item => {
          const locText = item.direccion || getLocalizedItemDesc(item);
          return `
            <article class="bg-white border border-stone-200/80 rounded-2xl p-4 shadow-xs flex items-center justify-between gap-3">
              <div class="min-w-0 flex-1 space-y-0.5">
                <h4 class="font-serif font-bold text-sm sm:text-base text-pizarra leading-snug">${escapeHtml(item.nombre)}</h4>
                ${locText ? `<p class="text-[11px] text-stone-500 truncate">📍 ${escapeHtml(locText)}</p>` : ''}
              </div>
              <div class="shrink-0">
                ${buildInfoMapActionHtml(item, lblMap)}
              </div>
            </article>
          `;
        }).join('')}
      </div>
    </section>
  ` : '';

  // 4. Comida y Súper
  const comerciosHtml = (showComercios && comercios.length > 0) ? `
    <section class="space-y-3">
      <div class="flex items-center justify-between gap-2">
        <h3 class="font-serif font-bold text-xl text-pizarra">🛒 ${escapeHtml(lblComercios)}</h3>
        <span class="text-xs font-semibold text-stone-400">${comercios.length}</span>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
        ${comercios.map(item => {
          const desc = getLocalizedItemDesc(item);
          const actions = [
            buildInfoCallActionHtml(item),
            buildInfoMapActionHtml(item, lblMap)
          ];
          return `
            <article class="bg-white border border-stone-200/80 rounded-2xl p-4 shadow-xs flex flex-col gap-2.5 h-full">
              <div class="space-y-0.5">
                <h4 class="font-serif font-bold text-sm sm:text-base text-pizarra leading-snug">${escapeHtml(item.nombre)}</h4>
                ${item.direccion ? `<p class="text-[11px] text-stone-400">📍 ${escapeHtml(item.direccion)}</p>` : ''}
                ${desc ? `<p class="text-xs text-stone-600 leading-relaxed">${escapeHtml(desc)}</p>` : ''}
              </div>
              ${buildSymmetricActionsGrid(actions)}
            </article>
          `;
        }).join('')}
      </div>
    </section>
  ` : '';

  // 5. Otros servicios
  const serviciosHtml = (showServicios && servicios.length > 0) ? `
    <section class="space-y-3">
      <div class="flex items-center justify-between gap-2">
        <h3 class="font-serif font-bold text-xl text-pizarra">ℹ️ ${escapeHtml(lblServicios)}</h3>
        <span class="text-xs font-semibold text-stone-400">${servicios.length}</span>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
        ${servicios.map(item => {
          const desc = getLocalizedItemDesc(item);
          const actions = [
            buildInfoCallActionHtml(item),
            buildInfoMapActionHtml(item, lblMap)
          ];
          return `
            <article class="bg-white border border-stone-200/80 rounded-2xl p-4 shadow-xs flex flex-col gap-2.5 h-full">
              <div class="space-y-0.5">
                <h4 class="font-serif font-bold text-sm sm:text-base text-pizarra leading-snug">
                  ${item.icono ? `<span class="mr-1">${escapeHtml(item.icono)}</span>` : ''}${escapeHtml(item.nombre)}
                </h4>
                ${item.direccion ? `<p class="text-[11px] text-stone-400 truncate">📍 ${escapeHtml(item.direccion)}</p>` : ''}
                ${desc ? `<p class="text-xs text-stone-600 leading-relaxed">${escapeHtml(desc)}</p>` : ''}
              </div>
              ${buildSymmetricActionsGrid(actions)}
            </article>
          `;
        }).join('')}
      </div>
    </section>
  ` : '';

  const filterBtnCls = (key) => currentInfoFilter === key
    ? 'px-3.5 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition bg-terracota text-white shadow-xs'
    : 'px-3.5 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition bg-white text-stone-600 border border-stone-200 hover:bg-stone-50';

  container.innerHTML = `
    <section class="space-y-5">
      <div class="space-y-1">
        <h2 class="font-serif font-bold text-2xl sm:text-3xl text-pizarra tracking-tight">${escapeHtml(title)}</h2>
        <p class="text-xs sm:text-sm text-stone-500 leading-relaxed">${escapeHtml(subtitle)}</p>
      </div>

      <!-- Filtros rápidos de Info -->
      <div class="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
        <button type="button" onclick="setInfoFilter('todos')" class="${filterBtnCls('todos')}">${escapeHtml(lblAll)}</button>
        ${alojamientos.length > 0 ? `<button type="button" onclick="setInfoFilter('alojamientos')" class="${filterBtnCls('alojamientos')}">🏡 ${escapeHtml(lblAloj)}</button>` : ''}
        <button type="button" onclick="setInfoFilter('cafeterias')" class="${filterBtnCls('cafeterias')}">☕ ${escapeHtml(lblCafe)}</button>
        <button type="button" onclick="setInfoFilter('comercios')" class="${filterBtnCls('comercios')}">🛒 ${escapeHtml(lblComercios)}</button>
        <button type="button" onclick="setInfoFilter('servicios')" class="${filterBtnCls('servicios')}">ℹ️ ${escapeHtml(lblServicios)}</button>
      </div>

      ${turismoHtml}
      ${alojamientosHtml}
      ${cafeteriasHtml}
      ${comerciosHtml}
      ${serviciosHtml}
    </section>
  `;
}
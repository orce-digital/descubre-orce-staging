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
// OBTENCIÓN SEGURA DE DATOS (COMPATIBLE CON DIRECTORIO_DATA Y RESPALDOS)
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
    tel: '958 74 60 02',
    email: 'turismo@orce.es',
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
      direccion: 'Orce',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Cafeteria+Terraza+Algaida+Orce+Granada'
    },
    {
      nombre: 'Cafetería Maricruz',
      direccion: 'Av. de la Constitución, Orce',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Cafeteria+Maricruz+Orce+Granada'
    },
    {
      nombre: 'Cafetería La Morata',
      direccion: 'Orce',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Cafeteria+La+Morata+Orce+Granada'
    }
  ];
}

function getInfoComercios() {
  if (typeof DIRECTORIO_DATA !== 'undefined' && DIRECTORIO_DATA) {
    if (Array.isArray(DIRECTORIO_DATA.comercios)) return DIRECTORIO_DATA.comercios;
    if (Array.isArray(DIRECTORIO_DATA.comidaSuper)) return DIRECTORIO_DATA.comidaSuper;
    if (Array.isArray(DIRECTORIO_DATA.tiendas)) return DIRECTORIO_DATA.tiendas;
  }
  if (typeof COMERCIOS_DATA !== 'undefined' && Array.isArray(COMERCIOS_DATA)) return COMERCIOS_DATA;
  return [
    {
      nombre: 'Supermercado La Huerta',
      es: 'Alimentación y productos frescos.',
      fr: 'Épicerie et produits frais.',
      en: 'Groceries and fresh produce.',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Supermercado+La+Huerta+Orce+Granada'
    },
    {
      nombre: 'Panadería - Pastelería Hnas. Molina y Serrano',
      es: 'Pan artesano, crespillos y repostería tradicional.',
      fr: 'Pain artisanal, crespillos et pâtisserie traditionnelle.',
      en: 'Artisan bread, crespillos and traditional pastries.',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Panaderia+Molina+y+Serrano+Orce+Granada'
    },
    {
      nombre: 'Supermercado Spar',
      es: 'Supermercado general en el municipio.',
      fr: 'Supermarché général dans le village.',
      en: 'General supermarket in town.',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Supermercado+Spar+Orce+Granada'
    },
    {
      nombre: 'El Altiplano · Carnes y Embutidos',
      tel: '614 30 17 80',
      es: 'Carnicería y embutidos tradicionales del Altiplano.',
      fr: 'Boucherie et charcuterie traditionnelle de l’Altiplano.',
      en: 'Traditional butcher and local cured meats.',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Carniceria+El+Altiplano+Orce+Granada'
    },
    {
      nombre: 'CORDERORCE',
      tel: '958 74 63 39',
      sinMapa: true,
      es: 'Cordero segureño de Orce · Pedidos e información por teléfono.',
      fr: 'Agneau Segureño d’Orce · Commandes par téléphone.',
      en: 'Orce Segureño lamb · Telephone orders and enquiries.'
    },
    {
      nombre: 'El Rincón de Alba',
      es: 'Tienda local de alimentación y productos de proximidad.',
      fr: 'Boutique locale d’alimentation.',
      en: 'Local food shop and regional produce.',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=El+Rincon+de+Alba+Orce+Granada'
    },
    {
      nombre: 'Supermercado Rozalay',
      es: 'Supermercado y productos diarios.',
      fr: 'Supermarché et produits du quotidien.',
      en: 'Supermarket and daily essentials.',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Supermercado+Rozalay+Orce+Granada'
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
      nombre: 'Ayuntamiento de Orce',
      icono: '🏛️',
      direccion: 'Plaza Nueva, Orce',
      tel: '958 74 60 02',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Ayuntamiento+de+Orce+Granada'
    },
    {
      nombre: 'Centro de Salud',
      icono: '🏥',
      direccion: 'Orce',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Centro+de+Salud+Orce+Granada'
    },
    {
      nombre: 'Farmacia',
      icono: '💊',
      direccion: 'Orce',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Farmacia+Orce+Granada'
    },
    {
      nombre: 'Bancos / Cajeros',
      icono: '🏧',
      direccion: 'Centro de Orce',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Cajero+Banco+Orce+Granada'
    },
    {
      nombre: 'Punto Vuela',
      icono: '💻',
      direccion: 'Orce',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Punto+Vuela+Orce+Granada'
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
  if (item.sinMapa || item.noMap) return '';
  const mapHref = item.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${item.nombre} Orce Granada`)}`;

  if (Array.isArray(item.coords) && item.coords.length === 2) {
    const safeTitle = escapeAttr(item.nombre || 'Orce');
    const safeUrl = escapeAttr(mapHref);
    return `
      <button type="button" onclick="openRouteMapModal({ titulo: '${safeTitle}', coords: [${item.coords[0]}, ${item.coords[1]}], mapsUrl: '${safeUrl}' })" class="h-9 px-3 rounded-xl bg-olivo/10 hover:bg-olivo/15 text-olivo border border-olivo/20 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] whitespace-nowrap">
        <span>📍</span>
        <span>${escapeHtml(labelMap)}</span>
      </button>
    `;
  }

  return `
    <a href="${escapeAttr(mapHref)}" target="_blank" rel="noopener" class="h-9 px-3 rounded-xl bg-olivo/10 hover:bg-olivo/15 text-olivo border border-olivo/20 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] whitespace-nowrap">
      <span>📍</span>
      <span>${escapeHtml(labelMap)}</span>
    </a>
  `;
}

function buildInfoCallActionHtml(item) {
  const rawTel = String(item.tel || item.telefono || '').trim();
  if (!rawTel) return '';
  const cleanTel = rawTel.replace(/\s+/g, '');
  const displayTel = item.telDisplay || rawTel;

  return `
    <a href="tel:${escapeAttr(cleanTel)}" class="h-9 px-3 rounded-xl bg-piedra hover:bg-stone-200/70 text-pizarra border border-stone-200/90 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] whitespace-nowrap">
      <svg class="w-3.5 h-3.5 text-stone-600 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
        <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
      </svg>
      <span class="tabular-nums">${escapeHtml(displayTel)}</span>
    </a>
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

  const title = t.infoTitle || (currentLang === 'fr' ? 'Infos pratiques & Hébergements' : (currentLang === 'en' ? 'Practical Info & Stays' : 'Info práctica y Alojamientos'));
  const subtitle = t.infoSubtitle || (currentLang === 'fr'
    ? 'Office de Tourisme, hébergements, cafés, commerces et services utiles à Orce.'
    : (currentLang === 'en'
      ? 'Tourist Office, accommodation, cafés, local shops and useful services in Orce.'
      : 'Oficina de Turismo, alojamientos, cafeterías, comercios y servicios útiles en Orce.'));

  const lblAll = currentLang === 'fr' ? 'Tout' : (currentLang === 'en' ? 'All' : 'Todo');
  const lblAloj = currentLang === 'fr' ? 'Hébergements' : (currentLang === 'en' ? 'Stays' : 'Alojamientos');
  const lblCafe = currentLang === 'fr' ? 'Cafés' : (currentLang === 'en' ? 'Cafés' : 'Cafeterías');
  const lblComercios = currentLang === 'fr' ? 'Commerces' : (currentLang === 'en' ? 'Shops' : 'Comida y Súper');
  const lblServicios = currentLang === 'fr' ? 'Services' : (currentLang === 'en' ? 'Services' : 'Servicios');
  const lblMap = t.btnMap || (currentLang === 'fr' ? 'Carte' : (currentLang === 'en' ? 'Map' : 'Mapa'));
  const lblWeb = currentLang === 'fr' ? 'Site web' : (currentLang === 'en' ? 'Website' : 'Web');
  const lblEmerg = currentLang === 'fr' ? 'Urgences · 112' : (currentLang === 'en' ? 'Emergencies · 112' : 'Emergencias · 112');

  const showTurismo = currentInfoFilter === 'todos' || currentInfoFilter === 'servicios';
  const showAloj = currentInfoFilter === 'todos' || currentInfoFilter === 'alojamientos';
  const showCafe = currentInfoFilter === 'todos' || currentInfoFilter === 'cafeterias';
  const showComercios = currentInfoFilter === 'todos' || currentInfoFilter === 'comercios';
  const showServicios = currentInfoFilter === 'todos' || currentInfoFilter === 'servicios';

  // 1. Tarjeta destacada de la Oficina de Turismo
  const turismoDesc = getLocalizedItemDesc(turismo);
  const turismoHtml = showTurismo ? `
    <div class="bg-gradient-to-br from-terracota to-amber-800 text-white rounded-3xl p-5 shadow-md space-y-3">
      <div class="flex items-start justify-between gap-3">
        <div class="space-y-1">
          <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/15 text-[10px] font-bold uppercase tracking-wider">
            🏛️ ${currentLang === 'fr' ? 'Accueil visiteurs' : (currentLang === 'en' ? 'Visitor centre' : 'Atención al visitante')}
          </span>
          <h3 class="font-serif font-bold text-xl leading-snug">${escapeHtml(turismo.nombre || 'Oficina de Turismo de Orce')}</h3>
          ${turismo.direccion ? `<p class="text-xs text-amber-100">📍 ${escapeHtml(turismo.direccion)}</p>` : ''}
        </div>
        <a href="tel:112" class="px-3 py-1.5 rounded-xl bg-red-600/90 hover:bg-red-600 text-white text-[11px] font-bold whitespace-nowrap shadow-xs transition shrink-0">
          🚨 ${escapeHtml(lblEmerg)}
        </a>
      </div>

      ${turismoDesc ? `<p class="text-xs sm:text-sm text-amber-50/95 leading-relaxed">${escapeHtml(turismoDesc)}</p>` : ''}

      <div class="flex flex-wrap items-center gap-2 pt-1">
        ${turismo.tel ? `
          <a href="tel:${escapeAttr(String(turismo.tel).replace(/\s+/g, ''))}" class="h-10 px-3.5 rounded-xl bg-white text-terracota hover:bg-amber-50 text-xs font-bold inline-flex items-center gap-1.5 shadow-xs transition">
            <span>📞</span>
            <span class="tabular-nums">${escapeHtml(turismo.tel)}</span>
          </a>
        ` : ''}
        ${turismo.email ? `
          <a href="mailto:${escapeAttr(turismo.email)}" class="h-10 px-3.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition">
            <span>✉️</span>
            <span>${escapeHtml(turismo.email)}</span>
          </a>
        ` : ''}
        ${turismo.mapsUrl ? `
          <a href="${escapeAttr(turismo.mapsUrl)}" target="_blank" rel="noopener" class="h-10 px-3.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition">
            <span>📍</span>
            <span>${escapeHtml(lblMap)}</span>
          </a>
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
          return `
            <article class="bg-white border border-stone-200/80 rounded-2xl p-4 shadow-xs flex flex-col gap-3 h-full">
              <div class="space-y-1">
                <h4 class="font-serif font-bold text-base text-pizarra leading-snug">${escapeHtml(item.nombre)}</h4>
                ${item.direccion ? `<p class="text-[11px] font-medium text-stone-400">📍 ${escapeHtml(item.direccion)}</p>` : ''}
                ${desc ? `<p class="text-xs text-stone-600 leading-relaxed">${escapeHtml(desc)}</p>` : ''}
              </div>
              <div class="mt-auto pt-2 border-t border-stone-100 flex flex-wrap items-center gap-2">
                ${buildInfoCallActionHtml(item)}
                ${waNum ? `
                  <a href="https://wa.me/${escapeAttr(waNum)}" target="_blank" rel="noopener" class="h-9 px-3 rounded-xl bg-emerald-50/90 hover:bg-emerald-100/80 text-emerald-800 border border-emerald-200/80 text-xs font-semibold inline-flex items-center gap-1.5 transition">
                    <span>💬</span>
                    <span>WhatsApp</span>
                  </a>
                ` : ''}
                ${item.web ? `
                  <a href="${escapeAttr(item.web)}" target="_blank" rel="noopener" class="h-9 px-3 rounded-xl bg-terracota/10 hover:bg-terracota/15 text-terracota border border-terracota/20 text-xs font-bold inline-flex items-center gap-1.5 transition">
                    <span>🌐</span>
                    <span>${escapeHtml(lblWeb)}</span>
                  </a>
                ` : ''}
                ${buildInfoMapActionHtml(item, lblMap)}
              </div>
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
        ${cafeterias.map(item => `
          <article class="bg-white border border-stone-200/80 rounded-2xl p-4 shadow-xs flex items-center justify-between gap-3">
            <div class="min-w-0 flex-1 space-y-0.5">
              <h4 class="font-serif font-bold text-sm sm:text-base text-pizarra leading-snug">${escapeHtml(item.nombre)}</h4>
              ${item.direccion ? `<p class="text-[11px] text-stone-500 truncate">📍 ${escapeHtml(item.direccion)}</p>` : ''}
            </div>
            <div class="shrink-0">
              ${buildInfoMapActionHtml(item, lblMap)}
            </div>
          </article>
        `).join('')}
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
          return `
            <article class="bg-white border border-stone-200/80 rounded-2xl p-4 shadow-xs flex flex-col gap-2.5 h-full">
              <div class="space-y-0.5">
                <h4 class="font-serif font-bold text-sm sm:text-base text-pizarra leading-snug">${escapeHtml(item.nombre)}</h4>
                ${item.direccion ? `<p class="text-[11px] text-stone-400">📍 ${escapeHtml(item.direccion)}</p>` : ''}
                ${desc ? `<p class="text-xs text-stone-600 leading-relaxed">${escapeHtml(desc)}</p>` : ''}
              </div>
              <div class="mt-auto pt-2 border-t border-stone-100 flex flex-wrap items-center gap-2">
                ${buildInfoCallActionHtml(item)}
                ${buildInfoMapActionHtml(item, lblMap)}
              </div>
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
          return `
            <article class="bg-white border border-stone-200/80 rounded-2xl p-4 shadow-xs flex items-center justify-between gap-3">
              <div class="min-w-0 flex-1 space-y-0.5">
                <h4 class="font-serif font-bold text-sm sm:text-base text-pizarra leading-snug">
                  ${item.icono ? `<span class="mr-1">${escapeHtml(item.icono)}</span>` : ''}${escapeHtml(item.nombre)}
                </h4>
                ${item.direccion ? `<p class="text-[11px] text-stone-400 truncate">📍 ${escapeHtml(item.direccion)}</p>` : ''}
                ${desc ? `<p class="text-xs text-stone-600 leading-relaxed">${escapeHtml(desc)}</p>` : ''}
              </div>
              <div class="flex flex-wrap items-center justify-end gap-1.5 shrink-0">
                ${buildInfoCallActionHtml(item)}
                ${buildInfoMapActionHtml(item, lblMap)}
              </div>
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
        <button type="button" onclick="setInfoFilter('alojamientos')" class="${filterBtnCls('alojamientos')}">🏡 ${escapeHtml(lblAloj)}</button>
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
// =============================================================================
// DESCUBRE ORCE · MÓDULO MONUMENTOS Y RUTA GPS (js/monumentos.js)
// Renderiza Monumentos, Prehistoria, fichas detalladas y la Ruta guiada por Orce.
// =============================================================================

const TOUR_VISITED_KEY = 'orce_tour_visited_v1';

const tourState = {
  map: null,
  tileLayer: null,
  style: 'street', // 'street' | 'satellite'
  activeIndex: 0,
  visitedIds: new Set(),
  markers: [],
  routeLine: null,
  userCoords: null,
  userMarker: null,
  watchId: null,
  audioEl: null,
  isPlayingAudio: false
};

// =============================================================================
// FILTRO Y RENDERIZADO DE LA PESTAÑA MONUMENTOS
// =============================================================================

function setMonumentFilter(filter) {
  currentMonumentFilter = filter || 'todos';
  renderMonumentos();
}

/**
 * Normaliza la categoría de un monumento para filtrar entre patrimonio y prehistoria.
 */
function isPrehistoriaItem(item) {
  const cat = normalizeText(item.categoria || item.tipo || '');
  return cat.includes('prehistoria') || cat.includes('yacimiento') || cat.includes('museo') || item.esPrehistoria === true;
}

function renderMonumentos() {
  const container = document.getElementById('tab-monumentos');
  if (!container) return;

  const t = getUiTexts();
  const list = (typeof MONUMENTOS_DATA !== 'undefined' && Array.isArray(MONUMENTOS_DATA))
    ? MONUMENTOS_DATA
    : [];

  const filtered = list.filter(item => {
    if (currentMonumentFilter === 'todos') return true;
    if (currentMonumentFilter === 'prehistoria') return isPrehistoriaItem(item);
    return !isPrehistoriaItem(item);
  });

  const lblAll = t.filterTodos || (currentLang === 'fr' ? 'Tout voir' : (currentLang === 'en' ? 'All' : 'Todos'));
  const lblMon = t.filterMonumentos || (currentLang === 'fr' ? 'Monuments' : (currentLang === 'en' ? 'Monuments' : 'Monumentos'));
  const lblPre = t.filterPrehistoria || (currentLang === 'fr' ? 'Préhistoire' : (currentLang === 'en' ? 'Prehistory' : 'Prehistoria'));
  const lblVerFicha = t.btnVerMas || (currentLang === 'fr' ? 'Voir détails' : (currentLang === 'en' ? 'Read more' : 'Ver ficha'));
  const lblMapa = t.btnMap || (currentLang === 'fr' ? 'Itinéraire' : (currentLang === 'en' ? 'Directions' : 'Cómo llegar'));

  const rutaCardHtml = buildOrceTourCardHtml();

  const cardsHtml = filtered.map(item => {
    const loc = item[currentLang] || item.es || {};
    const titulo = loc.titulo || loc.nombre || item.nombre || item.titulo || '';
    const epoca = loc.epoca || loc.subtitulo || item.epoca || item.subtitulo || '';
    const resumen = loc.resumen || loc.descripcion || loc.intro || loc.texto || item.resumen || '';
    const fotoUrl = resolvePhotoPath(item.foto || item.imagen);
    const isPre = isPrehistoriaItem(item);

    return `
      <article class="bg-white rounded-3xl border border-stone-200/80 shadow-xs overflow-hidden flex flex-col h-full transition hover:shadow-md">
        <div class="relative h-48 sm:h-52 bg-gradient-to-br from-terracota/80 to-olivo overflow-hidden cursor-pointer group" onclick="openMonumentModal('${escapeAttr(item.id)}')">
          ${fotoUrl ? `
            <img src="${escapeAttr(fotoUrl)}" alt="${escapeAttr(titulo)}" loading="lazy" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" onerror="this.style.display='none'" />
          ` : ''}
          <div class="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent"></div>
          <span class="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider backdrop-blur-xs shadow-xs ${isPre ? 'bg-pizarra/85 text-piedra border border-white/15' : 'bg-white/90 text-terracota'}">
            ${isPre ? (currentLang === 'fr' ? '🦴 Préhistoire' : (currentLang === 'en' ? '🦴 Prehistory' : '🦴 Prehistoria')) : (currentLang === 'fr' ? '🏰 Patrimoine' : (currentLang === 'en' ? '🏰 Heritage' : '🏰 Patrimonio'))}
          </span>
          <div class="absolute bottom-3 left-3.5 right-3.5 text-white space-y-0.5">
            ${epoca ? `<p class="text-[11px] font-semibold tracking-wide photo-subtitle-soft truncate">${escapeHtml(epoca)}</p>` : ''}
            <h3 class="font-serif font-bold text-lg leading-snug photo-title-outline">${escapeHtml(titulo)}</h3>
          </div>
        </div>

        <div class="p-4 flex flex-col flex-1 gap-3">
          <p class="text-xs sm:text-sm text-stone-600 leading-relaxed line-clamp-3">${escapeHtml(resumen)}</p>

          <div class="mt-auto pt-3 border-t border-stone-100 grid grid-cols-2 gap-2">
            <button type="button" onclick="openMonumentModal('${escapeAttr(item.id)}')" class="h-10 px-3 rounded-xl bg-terracota hover:bg-amber-800 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98]">
              <span>📖</span>
              <span class="truncate">${escapeHtml(lblVerFicha)}</span>
            </button>
            <button type="button" onclick="openMonumentRoute('${escapeAttr(item.id)}')" class="h-10 px-3 rounded-xl bg-olivo/10 hover:bg-olivo/15 text-olivo border border-olivo/20 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98]">
              <span>📍</span>
              <span class="truncate">${escapeHtml(lblMapa)}</span>
            </button>
          </div>
        </div>
      </article>
    `;
  }).join('');

  const headingTitle = t.monumentosTitle || (currentLang === 'fr' ? 'Monuments & Préhistoire' : (currentLang === 'en' ? 'Monuments & Prehistory' : 'Monumentos y Prehistoria'));
  const headingSub = t.monumentosSubtitle || (currentLang === 'fr'
    ? 'De la préhistoire européenne aux forteresses nasrides du Geoparque de Granada.'
    : (currentLang === 'en'
      ? 'From Europe’s earliest hominins to Nasrid fortresses in the Granada Geopark.'
      : 'Desde los primeros pobladores de Europa hasta las fortalezas nazaríes del Geoparque de Granada.'));

  container.innerHTML = `
    <section class="space-y-4">
      <div class="space-y-1">
        <h2 class="font-serif font-bold text-2xl sm:text-3xl text-pizarra tracking-tight">${escapeHtml(headingTitle)}</h2>
        <p class="text-xs sm:text-sm text-stone-500 leading-relaxed">${escapeHtml(headingSub)}</p>
      </div>

      <!-- Filtros rápidos -->
      <div class="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
        <button type="button" onclick="setMonumentFilter('todos')" class="px-3.5 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition ${currentMonumentFilter === 'todos' ? 'bg-terracota text-white shadow-xs' : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-50'}">
          ${escapeHtml(lblAll)} (${list.length})
        </button>
        <button type="button" onclick="setMonumentFilter('monumentos')" class="px-3.5 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition ${currentMonumentFilter === 'monumentos' ? 'bg-terracota text-white shadow-xs' : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-50'}">
          🏰 ${escapeHtml(lblMon)}
        </button>
        <button type="button" onclick="setMonumentFilter('prehistoria')" class="px-3.5 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition ${currentMonumentFilter === 'prehistoria' ? 'bg-terracota text-white shadow-xs' : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-50'}">
          🦴 ${escapeHtml(lblPre)}
        </button>
      </div>

      <!-- Tarjeta destacada: Ruta guiada por Orce con GPS -->
      ${rutaCardHtml}

      <!-- Cuadrícula de monumentos -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        ${cardsHtml}
      </div>
    </section>
  `;
}

/**
 * Construye la tarjeta destacada de la Ruta por Orce (GPS + Audioguía).
 */
function buildOrceTourCardHtml() {
  if (typeof RUTA_ORCE_DATA === 'undefined' || !RUTA_ORCE_DATA) return '';
  const loc = RUTA_ORCE_DATA[currentLang] || RUTA_ORCE_DATA.es || {};
  const stopsCount = Array.isArray(RUTA_ORCE_DATA.paradas) ? RUTA_ORCE_DATA.paradas.length : 0;
  const fotoUrl = resolvePhotoPath(RUTA_ORCE_DATA.foto);
  const startBtn = currentLang === 'fr'
    ? 'Démarrer le parcours GPS'
    : (currentLang === 'en' ? 'Start GPS walking tour' : 'Iniciar ruta guiada GPS');

  return `
    <div class="bg-gradient-to-br from-olivo via-[#3E5042] to-pizarra text-white rounded-3xl overflow-hidden shadow-md border border-olivo/40">
      <div class="grid grid-cols-1 md:grid-cols-12">
        <div class="relative md:col-span-5 h-44 md:h-auto min-h-[175px] bg-stone-800 overflow-hidden">
          ${fotoUrl ? `<img src="${escapeAttr(fotoUrl)}" alt="${escapeAttr(loc.titulo || 'Ruta por Orce')}" loading="lazy" class="w-full h-full object-cover opacity-90" onerror="this.style.display='none'" />` : ''}
          <div class="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
          <span class="absolute top-3 left-3 bg-piedra/95 text-pizarra text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-xs">
            🎧 ${escapeHtml(loc.badge || 'Ruta Urbana · GPS')}
          </span>
        </div>

        <div class="p-4 sm:p-5 md:col-span-7 flex flex-col justify-between gap-3">
          <div class="space-y-1.5">
            <h3 class="font-serif font-bold text-xl sm:text-2xl leading-tight">${escapeHtml(loc.titulo || 'Ruta por Orce')}</h3>
            <p class="text-xs sm:text-sm text-stone-200 leading-relaxed">${escapeHtml(loc.descripcion || loc.subtitulo || '')}</p>
          </div>

          <div class="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-stone-200">
            <span class="px-2.5 py-1 rounded-xl bg-white/10">📍 ${stopsCount} ${currentLang === 'fr' ? 'étapes' : (currentLang === 'en' ? 'stops' : 'paradas')}</span>
            ${RUTA_ORCE_DATA.distancia ? `<span class="px-2.5 py-1 rounded-xl bg-white/10">📏 ${escapeHtml(RUTA_ORCE_DATA.distancia)}</span>` : ''}
            ${loc.duracion ? `<span class="px-2.5 py-1 rounded-xl bg-white/10">⏱️ ${escapeHtml(loc.duracion)}</span>` : ''}
            ${loc.dificultad ? `<span class="px-2.5 py-1 rounded-xl bg-white/10">🥾 ${escapeHtml(loc.dificultad)}</span>` : ''}
          </div>

      <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent pointer-events-none"></div>
      <button type="button" onclick="closeDetailModal()" aria-label="Cerrar" class="absolute top-3 right-3 w-10 h-10 rounded-full bg-black/50 hover:bg-black/70 text-white flex items-center justify-center backdrop-blur-xs transition">
        ✕
      </button>
      <div class="absolute bottom-4 left-4 right-4 text-white pointer-events-none space-y-0.5">
        ${epoca ? `<p class="text-xs font-semibold uppercase tracking-wide photo-subtitle-soft">${escapeHtml(epoca)}</p>` : ''}
        <h3 class="font-serif font-bold text-xl sm:text-2xl leading-tight photo-title-outline">${escapeHtml(titulo)}</h3>
      </div>
    </div>
  `;
}

// =============================================================================
// MODAL DETALLE DE MONUMENTO Y RUTA DIRECTA
// =============================================================================

function findMonumentById(id) {
  if (typeof MONUMENTOS_DATA === 'undefined' || !Array.isArray(MONUMENTOS_DATA)) return null;
  return MONUMENTOS_DATA.find(m => m.id === id) || null;
}

function openMonumentRoute(id) {
  const item = findMonumentById(id);
  if (!item) return;
  const loc = item[currentLang] || item.es || {};
  openRouteMapModal({
    titulo: loc.titulo || loc.nombre || item.nombre || item.titulo || 'Orce',
    coords: item.coords,
    mapsUrl: item.mapsUrl
  });
}

function openMonumentModal(id) {
  const item = findMonumentById(id);
  if (!item) return;

  const loc = item[currentLang] || item.es || {};
  const titulo = loc.titulo || loc.nombre || item.nombre || item.titulo || '';
  const epoca = loc.epoca || loc.subtitulo || item.epoca || item.subtitulo || '';
  const historia = loc.historia || loc.detalle || loc.texto || loc.descripcion || loc.resumen || '';
  const curiosidad = loc.curiosidad || loc.sabiasQue || loc.detalleClave || '';
  const acceso = loc.acceso || loc.horario || '';
  const fotoUrl = resolvePhotoPath(item.foto || item.imagen);

  const lblMap = currentLang === 'fr' ? 'Comment y aller' : (currentLang === 'en' ? 'How to get there' : 'Cómo llegar');
  const lblShare = currentLang === 'fr' ? 'Partager' : (currentLang === 'en' ? 'Share' : 'Compartir');
  const lblCuriosidad = currentLang === 'fr' ? 'À savoir' : (currentLang === 'en' ? 'Did you know?' : 'Detalle clave / Curiosidad');
  const lblAcceso = currentLang === 'fr' ? 'Accès et visite' : (currentLang === 'en' ? 'Access & visit' : 'Acceso y visita');

  const html = `
    <div class="relative h-56 sm:h-64 bg-stone-900 shrink-0 overflow-hidden">
      ${fotoUrl ? `
        <img src="${escapeAttr(fotoUrl)}" alt="${escapeAttr(titulo)}" onclick="openPosterLightbox('${escapeAttr(fotoUrl)}', '${escapeAttr(titulo)}')" class="w-full h-full object-cover cursor-zoom-in" onerror="this.style.display='none'" />
      ` : ''}
      <div class="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent pointer-events-none"></div>
      <button type="button" onclick="closeDetailModal()" aria-label="Cerrar" class="absolute top-3 right-3 w-10 h-10 rounded-full bg-black/50 hover:bg-black/70 text-white flex items-center justify-center backdrop-blur-xs transition">
        ✕
      </button>
      <div class="absolute bottom-4 left-4 right-4 text-white pointer-events-none">
        ${epoca ? `<p class="text-xs font-semibold text-amber-200 uppercase tracking-wide">${escapeHtml(epoca)}</p>` : ''}
        <h3 class="font-serif font-bold text-xl sm:text-2xl leading-tight mt-0.5">${escapeHtml(titulo)}</h3>
      </div>
    </div>

    <div class="p-5 overflow-y-auto flex-1 space-y-4">
      <p class="text-sm text-stone-700 leading-relaxed whitespace-pre-line">${escapeHtml(historia)}</p>

      ${curiosidad ? `
        <div class="bg-amber-50/80 border border-amber-200/80 rounded-2xl p-3.5 space-y-1">
          <p class="text-[11px] font-bold uppercase tracking-wider text-terracota">✨ ${escapeHtml(lblCuriosidad)}</p>
          <p class="text-xs sm:text-sm text-stone-700 leading-relaxed">${escapeHtml(curiosidad)}</p>
        </div>
      ` : ''}

      ${acceso ? `
        <div class="bg-piedra border border-stone-200/80 rounded-2xl p-3.5 space-y-1">
          <p class="text-[11px] font-bold uppercase tracking-wider text-olivo">🕒 ${escapeHtml(lblAcceso)}</p>
          <p class="text-xs sm:text-sm text-stone-700 leading-relaxed">${escapeHtml(acceso)}</p>
        </div>
      ` : ''}
    </div>

    <div class="p-4 border-t border-stone-200/80 bg-white grid grid-cols-2 gap-2.5 shrink-0 safe-bottom">
      <button type="button" onclick="closeDetailModal(); openMonumentRoute('${escapeAttr(item.id)}')" class="h-11 px-4 rounded-2xl bg-terracota hover:bg-amber-800 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition">
        <span>📍</span>
        <span>${escapeHtml(lblMap)}</span>
      </button>
      <button type="button" onclick="shareDirectLink('#${escapeAttr(item.id)}', '${escapeAttr(titulo)} · Descubre Orce', '${escapeAttr(titulo)}')" class="h-11 px-4 rounded-2xl bg-stone-100 hover:bg-stone-200 text-pizarra text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition">
        <span>🔗</span>
        <span>${escapeHtml(lblShare)}</span>
      </button>
    </div>
  `;

  openDetailModal(html);
}

// =============================================================================
// MODAL RUTA POR ORCE (MAPA GPS EN VIVO + AUDIOGUÍA)
// =============================================================================

function loadTourVisited() {
  try {
    const raw = localStorage.getItem(TOUR_VISITED_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    tourState.visitedIds = new Set(Array.isArray(parsed) ? parsed : []);
  } catch (e) {
    tourState.visitedIds = new Set();
  }
}

function saveTourVisited() {
  try {
    localStorage.setItem(TOUR_VISITED_KEY, JSON.stringify(Array.from(tourState.visitedIds)));
  } catch (e) {}
}

function openOrceTourModal(startIndex = 0) {
  if (typeof RUTA_ORCE_DATA === 'undefined' || !Array.isArray(RUTA_ORCE_DATA.paradas)) return;
  loadTourVisited();

  const modal = document.getElementById('tour-modal');
  const titleEl = document.getElementById('tour-modal-title');
  const distPill = document.getElementById('tour-total-dist-pill');
  if (!modal) return;

  const loc = RUTA_ORCE_DATA[currentLang] || RUTA_ORCE_DATA.es || {};
  if (titleEl) titleEl.textContent = loc.titulo || 'Ruta por Orce';
  if (distPill) distPill.textContent = RUTA_ORCE_DATA.distancia || '~0,7 km';

  tourState.activeIndex = Math.max(0, Math.min(startIndex, RUTA_ORCE_DATA.paradas.length - 1));
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  document.body.style.overflow = 'hidden';

  initTourMap();
  updateTourProgressPill();
  renderTourStopPanel();
  startTourGpsWatch();
}

function closeOrceTourModal(event) {
  if (event && event.target && event.currentTarget && event.target !== event.currentTarget) return;
  const modal = document.getElementById('tour-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
  stopTourAudio();
  if (tourState.watchId !== null && navigator.geolocation) {
    navigator.geolocation.clearWatch(tourState.watchId);
    tourState.watchId = null;
  }
  document.body.style.overflow = '';
}

function applyTourTileLayer() {
  if (!tourState.map || typeof L === 'undefined') return;
  if (tourState.tileLayer) tourState.map.removeLayer(tourState.tileLayer);

  const isSat = tourState.style === 'satellite';
  const url = isSat
    ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
    : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
  tourState.tileLayer = L.tileLayer(url, { maxZoom: 19, attribution: isSat ? '© Esri' : '© OpenStreetMap' }).addTo(tourState.map);

  const btn = document.getElementById('tour-style-btn');
  if (btn) btn.textContent = isSat ? '🗺️ Mapa' : '🛰️ Satélite';
}

function toggleTourMapStyle() {
  tourState.style = tourState.style === 'satellite' ? 'street' : 'satellite';
  applyTourTileLayer();
}

function initTourMap() {
  if (typeof L === 'undefined' || typeof RUTA_ORCE_DATA === 'undefined') return;
  const mapEl = document.getElementById('tour-map');
  if (!mapEl) return;

  const paradas = RUTA_ORCE_DATA.paradas;
  if (!tourState.map) {
    tourState.map = L.map(mapEl, { zoomControl: true }).setView(paradas[0].coords || ORCE_CENTER, 17);
    applyTourTileLayer();
  }

  // Limpiar marcadores y línea previos
  tourState.markers.forEach(m => tourState.map.removeLayer(m));
  tourState.markers = [];
  if (tourState.routeLine) {
    tourState.map.removeLayer(tourState.routeLine);
    tourState.routeLine = null;
  }

  const coordsList = paradas.map(p => p.coords).filter(Array.isArray);
  if (coordsList.length > 1) {
    tourState.routeLine = L.polyline(coordsList, {
      color: '#4A5D4E',
      weight: 4,
      dashArray: '6, 8',
      opacity: 0.85
    }).addTo(tourState.map);
  }

  paradas.forEach((stop, idx) => {
    const marker = L.marker(stop.coords, {
      icon: buildTourPinIcon(stop, idx)
    }).addTo(tourState.map);
    marker.on('click', () => selectTourStop(idx));
    tourState.markers.push(marker);
  });

  setTimeout(() => {
    if (tourState.map) {
      tourState.map.invalidateSize();
      fitTourFullRoute();
    }
  }, 150);
}

function buildTourPinIcon(stop, idx) {
  const isActive = idx === tourState.activeIndex;
  const isVisited = tourState.visitedIds.has(stop.id);
  const cls = `tour-pin ${isActive ? 'is-active' : (isVisited ? 'is-visited' : '')}`;
  const size = isActive ? 36 : 30;
  return L.divIcon({
    className: '',
    html: `<div class="${cls}">${stop.orden || idx + 1}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2]
  });
}

function refreshTourMarkers() {
  if (typeof RUTA_ORCE_DATA === 'undefined') return;
  RUTA_ORCE_DATA.paradas.forEach((stop, idx) => {
    if (tourState.markers[idx]) {
      tourState.markers[idx].setIcon(buildTourPinIcon(stop, idx));
    }
  });
}

function selectTourStop(idx) {
  if (typeof RUTA_ORCE_DATA === 'undefined') return;
  const paradas = RUTA_ORCE_DATA.paradas;
  if (idx < 0 || idx >= paradas.length) return;

  stopTourAudio();
  tourState.activeIndex = idx;
  refreshTourMarkers();
  renderTourStopPanel();

  if (tourState.map && paradas[idx].coords) {
    tourState.map.panTo(paradas[idx].coords, { animate: true });
  }
}

function toggleTourStopVisited(stopId) {
  if (tourState.visitedIds.has(stopId)) {
    tourState.visitedIds.delete(stopId);
  } else {
    tourState.visitedIds.add(stopId);
  }
  saveTourVisited();
  updateTourProgressPill();
  refreshTourMarkers();
  renderTourStopPanel();
}

function updateTourProgressPill() {
  const pill = document.getElementById('tour-progress-pill');
  if (!pill || typeof RUTA_ORCE_DATA === 'undefined') return;
  const total = RUTA_ORCE_DATA.paradas.length;
  const done = RUTA_ORCE_DATA.paradas.filter(p => tourState.visitedIds.has(p.id)).length;
  const label = currentLang === 'fr' ? 'visitées' : (currentLang === 'en' ? 'visited' : 'visitadas');
  pill.textContent = `${done}/${total} ${label}`;
}

function fitTourFullRoute() {
  if (!tourState.map || !tourState.routeLine) return;
  tourState.map.fitBounds(tourState.routeLine.getBounds(), { padding: [36, 36] });
}

function centerTourOnUser() {
  if (!tourState.map) return;
  if (tourState.userCoords) {
    tourState.map.setView(tourState.userCoords, 18, { animate: true });
  } else {
    showToast(currentLang === 'fr'
      ? 'Recherche de votre position GPS…'
      : (currentLang === 'en' ? 'Searching for GPS signal…' : 'Buscando tu ubicación GPS…'));
    startTourGpsWatch();
  }
}

function startTourGpsWatch() {
  const gpsText = document.getElementById('tour-gps-text');
  const nearPill = document.getElementById('tour-near-pill');
  if (!navigator.geolocation) {
    if (gpsText) gpsText.textContent = 'GPS no disponible';
    return;
  }

  if (gpsText) {
    gpsText.textContent = currentLang === 'fr' ? 'GPS actif…' : (currentLang === 'en' ? 'GPS active…' : 'GPS activo…');
  }

  if (tourState.watchId !== null) {
    navigator.geolocation.clearWatch(tourState.watchId);
  }

  tourState.watchId = navigator.geolocation.watchPosition(
    pos => {
      tourState.userCoords = [pos.coords.latitude, pos.coords.longitude];
      if (tourState.map && typeof L !== 'undefined') {
        if (tourState.userMarker) {
          tourState.userMarker.setLatLng(tourState.userCoords);
        } else {
          const icon = L.divIcon({
            className: '',
            html: '<div class="user-pulse-dot"></div>',
            iconSize: [16, 16],
            iconAnchor: [8, 8]
          });
          tourState.userMarker = L.marker(tourState.userCoords, { icon }).addTo(tourState.map);
        }
      }

      // Calcular parada más cercana
      const paradas = RUTA_ORCE_DATA.paradas;
      let nearestIdx = -1;
      let minDist = Infinity;
      paradas.forEach((p, idx) => {
        const d = getDistanceMeters(tourState.userCoords[0], tourState.userCoords[1], p.coords[0], p.coords[1]);
        if (d < minDist) {
          minDist = d;
          nearestIdx = idx;
        }
      });

      const activeStop = paradas[tourState.activeIndex];
      const distToActive = activeStop
        ? getDistanceMeters(tourState.userCoords[0], tourState.userCoords[1], activeStop.coords[0], activeStop.coords[1])
        : null;

      if (gpsText && distToActive !== null) {
        gpsText.textContent = `📍 ${formatDistance(distToActive)} · Parada ${tourState.activeIndex + 1}`;
      }

      if (nearPill && nearestIdx >= 0 && minDist <= 45) {
        const nearStop = paradas[nearestIdx];
        const nearLoc = nearStop[currentLang] || nearStop.es || {};
        nearPill.textContent = `✨ Estás junto a: ${nearLoc.titulo || ''}`;
        nearPill.classList.remove('hidden');
      } else if (nearPill) {
        nearPill.classList.add('hidden');
      }
    },
    () => {
      if (gpsText) gpsText.textContent = 'Activa el GPS para seguir tu posición';
    },
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 5000 }
  );
}

function stopTourAudio() {
  if (tourState.audioEl) {
    tourState.audioEl.pause();
    tourState.audioEl.currentTime = 0;
  }
  tourState.isPlayingAudio = false;
}

function toggleTourAudio(audioUrl) {
  if (!audioUrl) {
    showToast(currentLang === 'fr'
      ? 'Audioguide bientôt disponible'
      : (currentLang === 'en' ? 'Audio guide coming soon' : 'Audioguía disponible próximamente'));
    return;
  }
  if (tourState.isPlayingAudio && tourState.audioEl) {
    stopTourAudio();
    renderTourStopPanel();
    return;
  }
  stopTourAudio();
  tourState.audioEl = new Audio(audioUrl);
  tourState.audioEl.onended = () => {
    tourState.isPlayingAudio = false;
    renderTourStopPanel();
  };
  tourState.audioEl.play().then(() => {
    tourState.isPlayingAudio = true;
    renderTourStopPanel();
  }).catch(() => {
    showToast('No se pudo reproducir el audio');
  });
}

function renderTourStopPanel() {
  const panel = document.getElementById('tour-stop-panel');
  if (!panel || typeof RUTA_ORCE_DATA === 'undefined') return;

  const paradas = RUTA_ORCE_DATA.paradas;
  const idx = tourState.activeIndex;
  const stop = paradas[idx];
  if (!stop) return;

  const loc = stop[currentLang] || stop.es || {};
  const isVisited = tourState.visitedIds.has(stop.id);
  const fotoUrl = resolvePhotoPath(stop.foto);
  const audioUrl = (stop.audio && (stop.audio[currentLang] || stop.audio.es)) || '';

  const pillsHtml = paradas.map((p, i) => `
    <button type="button" onclick="selectTourStop(${i})" class="w-8 h-8 rounded-full text-xs font-bold shrink-0 transition ${i === idx ? 'bg-terracota text-white shadow-xs scale-105' : (tourState.visitedIds.has(p.id) ? 'bg-olivo text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200')}">
      ${p.orden || i + 1}
    </button>
  `).join('');

  panel.innerHTML = `
    <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
      ${pillsHtml}
    </div>

    <div class="flex items-start gap-3">
      ${fotoUrl ? `
        <img src="${escapeAttr(fotoUrl)}" alt="${escapeAttr(loc.titulo || '')}" class="w-20 h-20 rounded-2xl object-cover shrink-0 bg-stone-100 border border-stone-200/70" onerror="this.style.display='none'" />
      ` : ''}
      <div class="min-w-0 flex-1 space-y-1">
        <span class="text-[10px] font-bold uppercase tracking-wider text-terracota">Parada ${stop.orden || idx + 1} de ${paradas.length}</span>
        <h4 class="font-serif font-bold text-base sm:text-lg text-pizarra leading-snug">${escapeHtml(loc.titulo || '')}</h4>
        <p class="text-xs sm:text-sm text-stone-600 leading-relaxed">${escapeHtml(loc.intro || '')}</p>
      </div>
    </div>

    <div class="grid grid-cols-2 gap-2 pt-1">
      <button type="button" onclick="toggleTourStopVisited('${escapeAttr(stop.id)}')" class="h-10 px-3 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition ${isVisited ? 'bg-olivo text-white' : 'bg-piedra border border-stone-200 text-pizarra hover:bg-stone-100'}">
        <span>${isVisited ? '✅ Visitada' : '☑️ Marcar visitada'}</span>
      </button>

      ${stop.monumentoId ? `
        <button type="button" onclick="closeOrceTourModal(); openMonumentModal('${escapeAttr(stop.monumentoId)}')" class="h-10 px-3 rounded-xl bg-terracota/10 text-terracota border border-terracota/25 text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:bg-terracota/15 transition">
          <span>📖 Ver ficha</span>
        </button>
      ` : `
        <a href="${escapeAttr(stop.mapsUrl || '#')}" target="_blank" rel="noopener" class="h-10 px-3 rounded-xl bg-olivo/10 text-olivo border border-olivo/20 text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:bg-olivo/15 transition">
          <span>🧭 Google Maps</span>
        </a>
      `}
    </div>

    ${audioUrl ? `
      <button type="button" onclick="toggleTourAudio('${escapeAttr(audioUrl)}')" class="w-full h-10 px-4 rounded-xl bg-pizarra text-white text-xs font-bold inline-flex items-center justify-center gap-2 hover:bg-stone-800 transition">
        <span>${tourState.isPlayingAudio ? '⏹️ Detener audioguía' : '🎧 Escuchar audioguía'}</span>
      </button>
    ` : ''}

    <div class="flex items-center justify-between gap-2 pt-1 border-t border-stone-100">
      <button type="button" onclick="selectTourStop(${idx - 1})" ${idx === 0 ? 'disabled' : ''} class="px-3.5 py-2 rounded-xl text-xs font-bold border border-stone-200 ${idx === 0 ? 'text-stone-300 cursor-not-allowed' : 'text-pizarra hover:bg-stone-50'}">
        ← Anterior
      </button>
      <button type="button" onclick="selectTourStop(${idx + 1})" ${idx >= paradas.length - 1 ? 'disabled' : ''} class="px-3.5 py-2 rounded-xl text-xs font-bold ${idx >= paradas.length - 1 ? 'bg-stone-100 text-stone-300 cursor-not-allowed' : 'bg-terracota text-white hover:bg-amber-800'}">
        Siguiente →
      </button>
    </div>
  `;
}
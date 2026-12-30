// =============================================================================
// DESCUBRE ORCE · MÓDULO GASTRONOMÍA (js/gastronomia.js)
// Restaurantes con carrusel táctil, cuadrícula simétrica 2×2, Cartas QR y Recetas.
// =============================================================================

let currentGastroSubtab = 'restaurantes';
const cartaCsvCache = {};
let activeCartaRestId = null;
let activeCartaCategory = 'TODAS';
let activeRecetaCategory = 'TODAS';

function setGastroFilter(subtab) {
  currentGastroSubtab = subtab === 'recetas' ? 'recetas' : 'restaurantes';
  renderGastronomia();
}

function setRecetaCategory(catKey) {
  activeRecetaCategory = catKey || 'TODAS';
  renderGastronomia();
}

/**
 * Obtiene la lista de recetas (prioriza Google Sheets y usa RECETAS_DATA como respaldo).
 */
function getRecetasList() {
  if (Array.isArray(recetasItems) && recetasItems.length > 0) return recetasItems;
  if (typeof RECETAS_DATA !== 'undefined' && Array.isArray(RECETAS_DATA)) return RECETAS_DATA;
  return [];
}

/**
 * Construye el carrusel táctil de fotos de un restaurante con ampliación al pulsar.
 */
function buildRestaurantCarouselHtml(item) {
  const rawFotos = Array.isArray(item.fotos) && item.fotos.length > 0
    ? item.fotos
    : (item.foto ? [item.foto] : []);
  const fotos = rawFotos.map(resolvePhotoPath).filter(Boolean);
  const seasonBadge = item.temporada
    ? (typeof item.temporada === 'object' ? (item.temporada[currentLang] || item.temporada.es || '') : item.temporada)
    : '';

  if (fotos.length === 0) {
    return `
      <div class="relative h-36 bg-gradient-to-br from-terracota/85 via-[#8B5941] to-olivo flex items-end p-4">
        <div class="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent"></div>
        ${seasonBadge ? `<span class="absolute top-3 left-3 bg-white/95 text-terracota text-[10px] font-bold px-2.5 py-1 rounded-full shadow-xs">☀️ ${escapeHtml(seasonBadge)}</span>` : ''}
        <span class="relative text-white/90 text-xs font-semibold">🍽️ Orce</span>
      </div>
    `;
  }

  return `
    <div class="relative h-44 bg-stone-900 overflow-hidden group">
      <div class="rest-carousel-track h-full no-scrollbar" onscroll="updateCarouselCounter(this, '${escapeAttr(item.id)}')">
        ${fotos.map((src, idx) => `
          <div class="rest-carousel-slide h-full relative">
            <img
              src="${escapeAttr(src)}"
              alt="${escapeAttr(item.nombre)} · foto ${idx + 1}"
              loading="lazy"
              onclick="openPhotoLightbox(this)"
              class="w-full h-full object-cover cursor-zoom-in"
              onerror="this.style.display='none'"
            />
          </div>
        `).join('')}
      </div>
      <div class="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent pointer-events-none"></div>
      ${seasonBadge ? `<span class="absolute top-3 left-3 bg-white/95 text-terracota text-[10px] font-bold px-2.5 py-1 rounded-full shadow-xs pointer-events-none">☀️ ${escapeHtml(seasonBadge)}</span>` : ''}
      ${fotos.length > 1 ? `
        <span id="carousel-count-${escapeAttr(item.id)}" class="absolute top-3 right-3 bg-black/55 text-white text-[10px] font-semibold px-2 py-0.5 rounded-full backdrop-blur-xs pointer-events-none">
          1 / ${fotos.length}
        </span>
      ` : ''}
    </div>
  `;
}

function updateCarouselCounter(trackEl, restId) {
  const badge = document.getElementById(`carousel-count-${restId}`);
  if (!badge || !trackEl) return;
  const total = trackEl.children.length;
  if (total <= 1) return;
  const width = trackEl.clientWidth || 1;
  const idx = Math.min(total, Math.max(1, Math.round(trackEl.scrollLeft / width) + 1));
  badge.textContent = `${idx} / ${total}`;
}

// =============================================================================
// RENDERIZADO PRINCIPAL DE LA PESTAÑA GASTRONOMÍA
// =============================================================================

function renderGastronomia() {
  const container = document.getElementById('tab-gastronomia');
  if (!container) return;

  const t = getUiTexts();
  const list = getRestaurantesList();
  const isRest = currentGastroSubtab === 'restaurantes';

  const title = t.gastronomiaTitle || (currentLang === 'fr' ? 'Gastronomie' : (currentLang === 'en' ? 'Gastronomy' : 'Gastronomía'));
  const subtitle = t.gastronomiaSubtitle || (currentLang === 'fr'
    ? 'Où manger à Orce, cartes digitales et saveurs traditionnelles.'
    : (currentLang === 'en'
      ? 'Where to eat in Orce, digital menus and traditional flavours.'
      : 'Dónde comer en Orce, cartas digitales y sabores tradicionales del Altiplano.'));

  const lblRest = t.subRestaurantes || (currentLang === 'fr' ? 'Restaurants' : (currentLang === 'en' ? 'Restaurants' : 'Restaurantes'));
  const lblRecetas = t.subRecetas || (currentLang === 'fr' ? 'Recettes' : (currentLang === 'en' ? 'Recipes' : 'Recetas'));
  const labelMenu = t.btnMenu || (currentLang === 'fr' ? 'Voir carte' : (currentLang === 'en' ? 'View menu' : 'Ver carta'));
  const labelMap = t.btnMap || (currentLang === 'fr' ? 'Itinéraire' : (currentLang === 'en' ? 'Directions' : 'Cómo llegar'));
  const labelCall = t.btnCall || (currentLang === 'fr' ? 'Appeler' : (currentLang === 'en' ? 'Call' : 'Llamar'));
  const labelWa = t.btnWhatsapp || 'WhatsApp';

  const restaurantesHtml = list.map(item => {
    const isHighlighted = highlightedRestaurantId === item.id;
    const cleanTel = String(item.tel || item.telefono || '').replace(/\s+/g, '');
    const cleanDigits = cleanTel.replace(/\D+/g, '');
    const rawWa = String(item.whatsapp || '').replace(/\D+/g, '');

    // Normaliza el número para wa.me (admite item.whatsapp o item.tel con prefijo 34)
    const waSource = rawWa || cleanDigits;
    const waNumber = waSource
      ? (waSource.startsWith('34') && waSource.length > 9 ? waSource : `34${waSource}`)
      : '';

    const hasTel = Boolean(cleanTel);
    const hasWa = Boolean(waNumber);
    const mapHref = item.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${item.nombre} Orce Granada`)}`;
    const telLabel = item.telDisplay || item.tel || item.telefono || labelCall;
    const desc = typeof item[currentLang] === 'string'
      ? item[currentLang]
      : (item[currentLang]?.descripcion || item.es?.descripcion || item.es || item.especialidad || '');

    return `
      <article id="restaurante-${escapeAttr(item.id)}" class="bg-white border ${isHighlighted ? 'border-terracota qr-highlight' : 'border-stone-200/80'} rounded-3xl overflow-hidden shadow-xs flex flex-col h-full transition">
        ${buildRestaurantCarouselHtml(item)}

        <div class="p-4 flex-1 flex flex-col gap-3">
          <div class="space-y-1">
            <h3 class="font-serif font-bold text-base sm:text-lg text-pizarra leading-snug">${escapeHtml(item.nombre)}</h3>
            ${item.direccion ? `<p class="text-[11px] font-medium text-stone-400">📍 ${escapeHtml(item.direccion)}</p>` : ''}
            ${desc ? `<p class="text-xs sm:text-sm text-stone-600 leading-relaxed">${escapeHtml(desc)}</p>` : ''}
          </div>

          <!-- Cuadrícula simétrica 2x2: Ver carta, Cómo llegar, Teléfono y WhatsApp -->
          <div class="mt-auto pt-3 border-t border-stone-100">
            <div class="grid grid-cols-2 gap-2">
              <!-- 1. Ver carta -->
              <a href="${escapeAttr(getCartaPageHref(item.id))}" onclick="event.preventDefault(); openCartaModal('${escapeAttr(item.id)}')" class="h-10 px-3 rounded-xl bg-terracota hover:bg-[#9E4D2F] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-xs transition active:scale-[0.98] whitespace-nowrap">
                <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
                </svg>
                <span class="truncate">${escapeHtml(labelMenu)}</span>
              </a>

              <!-- 2. Cómo llegar -->
              <a href="${escapeAttr(mapHref)}" target="_blank" rel="noopener" class="h-10 px-3 rounded-xl bg-olivo/10 hover:bg-olivo/15 text-olivo border border-olivo/20 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] whitespace-nowrap">
                <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                </svg>
                <span class="truncate">${escapeHtml(labelMap)}</span>
              </a>

              <!-- 3. Llamada -->
              ${hasTel ? `
                <a href="tel:${escapeAttr(cleanTel)}" class="h-10 px-3 rounded-xl bg-piedra hover:bg-stone-200/70 text-pizarra border border-stone-200/90 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] whitespace-nowrap">
                  <svg class="w-3.5 h-3.5 text-stone-600 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
                  </svg>
                  <span class="tabular-nums truncate">${escapeHtml(telLabel)}</span>
                </a>
              ` : `
                <span class="h-10 px-3 rounded-xl bg-stone-100 text-stone-400 border border-stone-200/70 text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-not-allowed">
                  <svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
                  </svg>
                  <span class="truncate">${escapeHtml(labelCall)}</span>
                </span>
              `}

              <!-- 4. WhatsApp -->
              ${hasWa ? `
                <a href="https://wa.me/${escapeAttr(waNumber)}" target="_blank" rel="noopener" class="h-10 px-3 rounded-xl bg-emerald-50/90 hover:bg-emerald-100/80 text-emerald-800 border border-emerald-200/80 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] whitespace-nowrap">
                  <svg class="w-4 h-4 text-emerald-700 shrink-0" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M20.52 3.48A11.86 11.86 0 0012.06 0C5.49 0 .14 5.35.14 11.92c0 2.1.55 4.15 1.6 5.96L0 24l6.29-1.65a11.87 11.87 0 005.77 1.47h.01c6.57 0 11.92-5.35 11.92-11.92 0-3.18-1.24-6.17-3.47-8.42zm-8.46 18.33h-.01a9.88 9.88 0 01-5.04-1.38l-.36-.21-3.73.98 1-3.64-.24-.37a9.87 9.87 0 01-1.52-5.27c0-5.46 4.44-9.9 9.9-9.9 2.64 0 5.13 1.03 7 2.9a9.84 9.84 0 012.9 7c0 5.46-4.44 9.9-9.9 9.9zm5.43-7.42c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.21 5.08 4.5.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35z"/>
                  </svg>
                  <span class="truncate">${escapeHtml(labelWa)}</span>
                </a>
              ` : `
                <span class="h-10 px-3 rounded-xl bg-stone-100 text-stone-400 border border-stone-200/70 text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-not-allowed">
                  <svg class="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M20.52 3.48A11.86 11.86 0 0012.06 0C5.49 0 .14 5.35.14 11.92c0 2.1.55 4.15 1.6 5.96L0 24l6.29-1.65a11.87 11.87 0 005.77 1.47h.01c6.57 0 11.92-5.35 11.92-11.92 0-3.18-1.24-6.17-3.47-8.42z"/>
                  </svg>
                  <span class="truncate">${escapeHtml(labelWa)}</span>
                </span>
              `}
            </div>
          </div>
        </div>
      </article>
    `;
  }).join('');

  const recetasHtml = buildRecetasSectionHtml();
  const recetasCount = getRecetasList().length;

  container.innerHTML = `
    <section class="space-y-4">
      <div class="space-y-1">
        <h2 class="font-serif font-bold text-2xl sm:text-3xl text-pizarra tracking-tight">${escapeHtml(title)}</h2>
        <p class="text-xs sm:text-sm text-stone-500 leading-relaxed">${escapeHtml(subtitle)}</p>
      </div>

      <!-- Selector Restaurantes / Recetas -->
      <div class="flex items-center gap-2">
        <button type="button" onclick="setGastroFilter('restaurantes')" class="px-3.5 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all ${isRest ? 'bg-terracota text-white shadow-xs' : 'bg-white text-stone-600 border border-stone-200'}">
          🍽️ ${escapeHtml(lblRest)} (${list.length})
        </button>
        <button type="button" onclick="setGastroFilter('recetas')" class="px-3.5 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all ${!isRest ? 'bg-terracota text-white shadow-xs' : 'bg-white text-stone-600 border border-stone-200'}">
          🍲 ${escapeHtml(lblRecetas)}${recetasCount > 0 ? ` (${recetasCount})` : ''}
        </button>
      </div>

      <!-- Subsección Restaurantes -->
      <div class="${isRest ? '' : 'hidden'}">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          ${restaurantesHtml}
        </div>
      </div>

      <!-- Subsección Recetas -->
      <div class="${!isRest ? '' : 'hidden'}">
        ${recetasHtml}
      </div>
    </section>
  `;
}

/**
 * Reemplaza la miniatura ligera por el reproductor real de YouTube con reproducción inmediata.
 */
function playRecipeVideoInline(containerId, youtubeId, title) {
  const box = document.getElementById(containerId);
  if (!box || !youtubeId) return;
  const safeId = encodeURIComponent(youtubeId);
  const safeTitle = escapeAttr(title || 'Videorreceta de Orce');

  box.innerHTML = `
    <iframe
      class="w-full h-full border-0"
      src="https://www.youtube-nocookie.com/embed/${safeId}?autoplay=1&rel=0&modestbranding=1&playsinline=1"
      title="${safeTitle}"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      referrerpolicy="strict-origin-when-cross-origin"
      allowfullscreen
    ></iframe>
  `;
}

/**
 * Devuelve la URL de miniatura de una receta (foto propia o miniatura automática de YouTube).
 */
function getRecetaThumbUrl(rec) {
  const rawFoto = (Array.isArray(rec.fotos) && rec.fotos[0]) || rec.foto || rec.imagen || '';
  if (rawFoto) return resolvePhotoPath(rawFoto);
  const ytId = rec.youtubeId || (typeof extractYouTubeId === 'function' ? extractYouTubeId(rec.youtubeUrl || rec.youtube) : '');
  if (ytId) return `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`;
  return '';
}

/**
 * Renderiza la subsección de Recetas tradicionales de Orce (Google Sheets + YouTube + PDF).
 */
function buildRecetasSectionHtml() {
  const recetas = getRecetasList();

  if (recetas.length === 0) {
    const title = currentLang === 'fr'
      ? 'Recettes traditionnelles d’Orce'
      : (currentLang === 'en' ? 'Traditional Orce Recipes' : 'Recetas tradicionales de Orce');
    const desc = currentLang === 'fr'
      ? 'Bientôt disponible : les recettes familiales du village en vidéo et PDF (cordero segureño, migas, andrajos, crespillos…).'
      : (currentLang === 'en'
        ? 'Coming soon: traditional local video & PDF recipes from Orce (Segureño lamb, migas, andrajos, crespillos…).'
        : 'Próximamente: videorrecetas y fichas en PDF de las cocinas de Orce (cordero segureño, migas, andrajos, gurullos, crespillos…).');

    return `
      <div class="bg-white border border-stone-200/80 rounded-3xl p-6 text-center space-y-2 shadow-xs">
        <span class="inline-flex w-12 h-12 rounded-2xl bg-terracota/10 text-terracota items-center justify-center text-2xl mx-auto">🍲</span>
        <h3 class="font-serif font-bold text-lg text-pizarra">${escapeHtml(title)}</h3>
        <p class="text-xs sm:text-sm text-stone-500 max-w-md mx-auto leading-relaxed">${escapeHtml(desc)}</p>
      </div>
    `;
  }

  // Categorías dinámicas a partir de las recetas cargadas
  const categories = [];
  const seenCats = new Set();
  recetas.forEach(rec => {
    const cat = String(rec.categoria || '').trim();
    if (!cat) return;
    const key = normalizeText(cat);
    if (!seenCats.has(key)) {
      seenCats.add(key);
      categories.push({ key, label: cat });
    }
  });

  if (activeRecetaCategory !== 'TODAS' && !seenCats.has(activeRecetaCategory)) {
    activeRecetaCategory = 'TODAS';
  }

  const visibleRecetas = activeRecetaCategory === 'TODAS'
    ? recetas
    : recetas.filter(r => normalizeText(r.categoria || '') === activeRecetaCategory);

  const lblAll = currentLang === 'fr' ? 'Toutes' : (currentLang === 'en' ? 'All' : 'Todas');
  const lblPdf = currentLang === 'fr' ? 'Recette PDF' : (currentLang === 'en' ? 'Recipe PDF' : 'Receta PDF');
  const lblVer = currentLang === 'fr' ? 'Voir recette' : (currentLang === 'en' ? 'View recipe' : 'Ver receta');
  const lblShare = currentLang === 'fr' ? 'Partager' : (currentLang === 'en' ? 'Share' : 'Compartir');
  const lblPlayVideo = currentLang === 'fr' ? 'Lire la vidéo' : (currentLang === 'en' ? 'Play video' : 'Reproducir vídeo');

  const pillsHtml = categories.length > 1 ? `
    <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
      <button type="button" onclick="setRecetaCategory('TODAS')" class="px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${activeRecetaCategory === 'TODAS' ? 'bg-terracota text-white shadow-xs' : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-50'}">
        ${escapeHtml(lblAll)} (${recetas.length})
      </button>
      ${categories.map(c => `
        <button type="button" onclick="setRecetaCategory('${escapeAttr(c.key)}')" class="px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${activeRecetaCategory === c.key ? 'bg-terracota text-white shadow-xs' : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-50'}">
          ${escapeHtml(c.label)}
        </button>
      `).join('')}
    </div>
  ` : '';

  const cardsHtml = visibleRecetas.map((rec, idx) => {
    const loc = rec[currentLang] || rec.es || {};
    const titulo = loc.titulo || rec.titulo || '';
    const resumen = loc.descripcion || loc.resumen || rec.descripcion || '';
    const ytId = rec.youtubeId || (typeof extractYouTubeId === 'function' ? extractYouTubeId(rec.youtubeUrl || rec.youtube) : '');
    const thumbUrl = getRecetaThumbUrl(rec);
    const pdfUrl = rec.pdfUrl || (rec.pdf ? resolvePdfUrl(rec.pdf) : '');
    const hasDetails = (Array.isArray(rec.ingredientes) && rec.ingredientes.length > 0) || (Array.isArray(rec.pasos) && rec.pasos.length > 0);
    const playerId = `receta-player-${rec.id || idx}`;

    // Cabecera visual: fachada de vídeo YouTube clicable o fotografía
    let mediaHtml = '';
    if (ytId) {
      mediaHtml = `
        <div id="${escapeAttr(playerId)}" class="relative aspect-video w-full bg-stone-900 overflow-hidden">
          <button
            type="button"
            onclick="playRecipeVideoInline('${escapeAttr(playerId)}', '${escapeAttr(ytId)}', '${escapeAttr(titulo)}')"
            aria-label="${escapeAttr(lblPlayVideo)}: ${escapeAttr(titulo)}"
            class="group relative w-full h-full block text-left"
          >
            ${thumbUrl ? `<img src="${escapeAttr(thumbUrl)}" alt="${escapeAttr(titulo)}" loading="lazy" class="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-500" onerror="this.style.display='none'" />` : ''}
            <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-black/10"></div>
            ${rec.categoria ? `<span class="absolute top-3 left-3 bg-white/95 text-terracota text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-xs">${escapeHtml(rec.categoria)}</span>` : ''}
            <span class="absolute top-3 right-3 bg-red-600/95 text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow-xs inline-flex items-center gap-1">
              <span>▶</span>
              <span>YouTube</span>
            </span>
            <span class="absolute inset-0 flex items-center justify-center">
              <span class="w-14 h-14 rounded-full bg-terracota/95 group-hover:bg-terracota text-white shadow-xl flex items-center justify-center ring-4 ring-white/30 group-hover:scale-110 transition-transform">
                <svg class="w-6 h-6 ml-0.5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M8 5v14l11-7z"/>
                </svg>
              </span>
            </span>
          </button>
        </div>
      `;
    } else if (thumbUrl) {
      mediaHtml = `
        <div class="relative aspect-video w-full bg-stone-100 overflow-hidden">
          <img src="${escapeAttr(thumbUrl)}" alt="${escapeAttr(titulo)}" loading="lazy" onclick="openPhotoLightbox(this)" class="w-full h-full object-cover cursor-zoom-in" onerror="this.style.display='none'" />
          ${rec.categoria ? `<span class="absolute top-3 left-3 bg-white/95 text-terracota text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-xs pointer-events-none">${escapeHtml(rec.categoria)}</span>` : ''}
        </div>
      `;
    } else {
      mediaHtml = `
        <div class="relative h-32 w-full bg-gradient-to-br from-terracota/85 via-[#8B5941] to-olivo flex items-end p-4">
          ${rec.categoria ? `<span class="absolute top-3 left-3 bg-white/95 text-terracota text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-xs">${escapeHtml(rec.categoria)}</span>` : ''}
          <span class="text-white/90 text-xs font-semibold">🍲 Cocina tradicional de Orce</span>
        </div>
      `;
    }

    // Botón PDF: enlace directo al PDF subido o generación automática con jsPDF si hay ingredientes/pasos
    let pdfBtnHtml = '';
    if (pdfUrl) {
      pdfBtnHtml = `
        <a href="${escapeAttr(pdfUrl)}" target="_blank" rel="noopener" class="h-10 px-3 rounded-xl bg-terracota hover:bg-[#9E4D2F] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-xs transition active:scale-[0.98] whitespace-nowrap">
          <span>📄</span>
          <span class="truncate">${escapeHtml(lblPdf)}</span>
        </a>
      `;
    } else if (hasDetails) {
      pdfBtnHtml = `
        <button type="button" onclick="downloadRecetaPdf('${escapeAttr(rec.id)}')" class="h-10 px-3 rounded-xl bg-terracota hover:bg-[#9E4D2F] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-xs transition active:scale-[0.98] whitespace-nowrap">
          <span>📄</span>
          <span class="truncate">${escapeHtml(lblPdf)}</span>
        </button>
      `;
    }

    const secondaryBtnHtml = hasDetails
      ? `
        <button type="button" onclick="openRecetaModal('${escapeAttr(rec.id)}')" class="h-10 px-3 rounded-xl bg-olivo/10 hover:bg-olivo/15 text-olivo border border-olivo/20 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] whitespace-nowrap">
          <span>📖</span>
          <span class="truncate">${escapeHtml(lblVer)}</span>
        </button>
      `
      : `
        <button type="button" onclick="shareDirectLink('#receta-${escapeAttr(rec.id)}', '${escapeAttr(titulo)} · Descubre Orce', '${escapeAttr(titulo)}')" class="h-10 px-3 rounded-xl bg-piedra hover:bg-stone-200/70 text-pizarra border border-stone-200/90 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] whitespace-nowrap">
          <span>🔗</span>
          <span class="truncate">${escapeHtml(lblShare)}</span>
        </button>
      `;

    const metaBadges = [
      rec.tiempo ? `⏱️ ${rec.tiempo}` : '',
      rec.raciones ? `👥 ${rec.raciones}` : '',
      rec.dificultad ? `🔥 ${rec.dificultad}` : ''
    ].filter(Boolean);

    return `
      <article id="receta-${escapeAttr(rec.id)}" class="bg-white border border-stone-200/80 rounded-3xl overflow-hidden shadow-xs flex flex-col h-full transition hover:shadow-md">
        ${mediaHtml}
        <div class="p-4 flex flex-col flex-1 gap-3">
          <div class="space-y-1.5">
            <h3 class="font-serif font-bold text-lg text-pizarra leading-snug">${escapeHtml(titulo)}</h3>
            ${rec.autor ? `<p class="text-[11px] font-semibold text-olivo">👩‍🍳 ${escapeHtml(rec.autor)}</p>` : ''}
            ${metaBadges.length > 0 ? `
              <div class="flex flex-wrap items-center gap-1.5 pt-0.5">
                ${metaBadges.map(b => `<span class="px-2 py-0.5 rounded-full bg-piedra border border-stone-200/80 text-[10px] font-semibold text-stone-600">${escapeHtml(b)}</span>`).join('')}
              </div>
            ` : ''}
            ${resumen ? `<p class="text-xs sm:text-sm text-stone-600 leading-relaxed pt-0.5">${escapeHtml(resumen)}</p>` : ''}
          </div>

          <div class="mt-auto pt-3 border-t border-stone-100 grid ${pdfBtnHtml ? 'grid-cols-2' : 'grid-cols-1'} gap-2">
            ${pdfBtnHtml}
            ${secondaryBtnHtml}
          </div>
        </div>
      </article>
    `;
  }).join('');

  return `
    <div class="space-y-4">
      ${pillsHtml}
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        ${cardsHtml}
      </div>
    </div>
  `;
}

/**
 * Abre el modal detallado de una receta (vídeo YouTube, ingredientes, pasos, PDF y compartir).
 */
function openRecetaModal(recetaId) {
  const rec = getRecetasList().find(r => r.id === recetaId);
  if (!rec) return;

  const loc = rec[currentLang] || rec.es || {};
  const titulo = loc.titulo || rec.titulo || '';
  const resumen = loc.descripcion || loc.resumen || rec.descripcion || '';
  const ytId = rec.youtubeId || (typeof extractYouTubeId === 'function' ? extractYouTubeId(rec.youtubeUrl || rec.youtube) : '');
  const pdfUrl = rec.pdfUrl || (rec.pdf ? resolvePdfUrl(rec.pdf) : '');
  const ingredientes = Array.isArray(rec.ingredientes) ? rec.ingredientes : [];
  const pasos = Array.isArray(rec.pasos) ? rec.pasos : [];
  const modalPlayerId = `modal-receta-player-${rec.id}`;
  const thumbUrl = getRecetaThumbUrl(rec);

  const lblIngr = currentLang === 'fr' ? 'Ingrédients' : (currentLang === 'en' ? 'Ingredients' : 'Ingredientes');
  const lblPasos = currentLang === 'fr' ? 'Préparation' : (currentLang === 'en' ? 'Preparation' : 'Elaboración paso a paso');
  const lblPdf = currentLang === 'fr' ? 'Recette PDF' : (currentLang === 'en' ? 'Recipe PDF' : 'Receta PDF');
  const lblShare = currentLang === 'fr' ? 'Partager' : (currentLang === 'en' ? 'Share' : 'Compartir');

  const pdfActionHtml = pdfUrl
    ? `<a href="${escapeAttr(pdfUrl)}" target="_blank" rel="noopener" class="h-11 px-4 rounded-2xl bg-terracota hover:bg-amber-800 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition"><span>📄</span><span>${escapeHtml(lblPdf)}</span></a>`
    : `<button type="button" onclick="downloadRecetaPdf('${escapeAttr(rec.id)}')" class="h-11 px-4 rounded-2xl bg-terracota hover:bg-amber-800 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition"><span>📄</span><span>${escapeHtml(lblPdf)}</span></button>`;

  const html = `
    <div class="px-5 py-4 border-b border-stone-200/80 flex items-center justify-between gap-2 bg-white shrink-0">
      <div class="min-w-0 flex-1">
        <p class="text-[10px] font-bold uppercase tracking-wider text-terracota">🍲 ${escapeHtml(rec.categoria || 'Receta de Orce')}</p>
        <h3 class="font-serif font-bold text-lg text-pizarra truncate">${escapeHtml(titulo)}</h3>
      </div>
      <button type="button" onclick="closeDetailModal()" aria-label="Cerrar" class="w-10 h-10 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 flex items-center justify-center shrink-0 transition">
        ✕
      </button>
    </div>

    <div class="p-5 overflow-y-auto flex-1 space-y-4">
      ${ytId ? `
        <div id="${escapeAttr(modalPlayerId)}" class="relative aspect-video w-full rounded-2xl overflow-hidden bg-stone-900 shadow-xs">
          <button type="button" onclick="playRecipeVideoInline('${escapeAttr(modalPlayerId)}', '${escapeAttr(ytId)}', '${escapeAttr(titulo)}')" class="group relative w-full h-full block">
            ${thumbUrl ? `<img src="${escapeAttr(thumbUrl)}" alt="${escapeAttr(titulo)}" class="w-full h-full object-cover opacity-90" />` : ''}
            <div class="absolute inset-0 bg-black/30 flex items-center justify-center">
              <span class="w-14 h-14 rounded-full bg-terracota text-white shadow-xl flex items-center justify-center ring-4 ring-white/30 group-hover:scale-110 transition-transform">
                <svg class="w-6 h-6 ml-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
              </span>
            </div>
          </button>
        </div>
      ` : ''}

      ${rec.autor ? `<p class="text-xs font-semibold text-olivo">👩‍🍳 ${escapeHtml(rec.autor)}</p>` : ''}
      ${resumen ? `<p class="text-sm text-stone-700 leading-relaxed">${escapeHtml(resumen)}</p>` : ''}

      ${ingredientes.length > 0 ? `
        <div class="bg-piedra border border-stone-200/80 rounded-2xl p-4 space-y-2">
          <h4 class="text-xs font-bold uppercase tracking-wider text-terracota">🧺 ${escapeHtml(lblIngr)}</h4>
          <ul class="space-y-1.5 text-xs sm:text-sm text-stone-700">
            ${ingredientes.map(ing => `<li class="flex items-start gap-2"><span class="text-terracota font-bold">•</span><span>${escapeHtml(ing)}</span></li>`).join('')}
          </ul>
        </div>
      ` : ''}

      ${pasos.length > 0 ? `
        <div class="space-y-2.5">
          <h4 class="text-xs font-bold uppercase tracking-wider text-olivo">👨‍🍳 ${escapeHtml(lblPasos)}</h4>
          <ol class="space-y-2.5 text-xs sm:text-sm text-stone-700">
            ${pasos.map((paso, i) => `
              <li class="flex items-start gap-2.5">
                <span class="w-6 h-6 rounded-full bg-olivo/10 text-olivo font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">${i + 1}</span>
                <span class="leading-relaxed">${escapeHtml(paso)}</span>
              </li>
            `).join('')}
          </ol>
        </div>
      ` : ''}
    </div>

    <div class="p-4 border-t border-stone-200/80 bg-white grid grid-cols-2 gap-2.5 shrink-0 safe-bottom">
      ${pdfActionHtml}
      <button type="button" onclick="shareDirectLink('#receta-${escapeAttr(rec.id)}', '${escapeAttr(titulo)} · Descubre Orce', '${escapeAttr(titulo)}')" class="h-11 px-4 rounded-2xl bg-stone-100 hover:bg-stone-200 text-pizarra text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition">
        <span>🔗</span>
        <span>${escapeHtml(lblShare)}</span>
      </button>
    </div>
  `;

  openDetailModal(html);
}

/**
 * Genera y descarga automáticamente un PDF con el diseño de Descubre Orce si no se ha subido un PDF externo.
 */
function downloadRecetaPdf(recetaId) {
  const rec = getRecetasList().find(r => r.id === recetaId);
  if (!rec) return;
  if (!window.jspdf || !window.jspdf.jsPDF) {
    showToast('Librería PDF no disponible sin conexión');
    return;
  }

  try {
    const loc = rec.es || rec[currentLang] || {};
    const titulo = String(loc.titulo || rec.titulo || 'Receta tradicional de Orce');
    const desc = String(loc.descripcion || loc.resumen || rec.descripcion || '');
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });

    doc.setFillColor(184, 93, 59);
    doc.rect(0, 0, 210, 34, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('DESCUBRE ORCE · RECETARIO TRADICIONAL', 16, 13);
    doc.setFontSize(18);
    doc.text(titulo, 16, 24);

    let y = 45;
    doc.setTextColor(38, 41, 38);
    const meta = [
      rec.autor ? `Cocina: ${rec.autor}` : '',
      rec.tiempo ? `Tiempo: ${rec.tiempo}` : '',
      rec.raciones ? `Raciones: ${rec.raciones}` : '',
      rec.dificultad ? `Dificultad: ${rec.dificultad}` : ''
    ].filter(Boolean).join('   |   ');

    if (meta) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.text(meta, 16, y);
      y += 9;
    }

    if (desc) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      const descLines = doc.splitTextToSize(desc, 178);
      doc.text(descLines, 16, y);
      y += descLines.length * 6 + 6;
    }

    if (Array.isArray(rec.ingredientes) && rec.ingredientes.length > 0) {
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(184, 93, 59);
      doc.text('Ingredientes:', 16, y);
      y += 7;
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(38, 41, 38);
      rec.ingredientes.forEach(ing => {
        const lines = doc.splitTextToSize(`• ${ing}`, 174);
        doc.text(lines, 18, y);
        y += lines.length * 5.5 + 1;
      });
      y += 5;
    }

    if (Array.isArray(rec.pasos) && rec.pasos.length > 0) {
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(74, 93, 78);
      doc.text('Elaboración:', 16, y);
      y += 7;
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(38, 41, 38);
      rec.pasos.forEach((paso, idx) => {
        const lines = doc.splitTextToSize(`${idx + 1}. ${paso}`, 174);
        if (y + lines.length * 5.5 > 272) {
          doc.addPage();
          y = 20;
        }
        doc.text(lines, 18, y);
        y += lines.length * 5.5 + 2.5;
      });
    }

    doc.setFontSize(9);
    doc.setTextColor(120, 113, 108);
    doc.text('Descubre Orce · https://descubreorce.es/recetas/', 16, 284);

    const safeName = normalizeText(titulo).replace(/[^a-z0-9]+/g, '-');
    doc.save(`receta-orce-${safeName}.pdf`);
    showToast('Receta PDF descargada');
  } catch (err) {
    showToast('No se pudo generar el PDF');
  }
}

// =============================================================================
// MODAL DE CARTA DIGITAL (GOOGLE SHEETS CSV + CATEGORÍAS DINÁMICAS + QR)
// =============================================================================

const CARTA_CATEGORY_I18N = {
  entrantes: { fr: 'Entrées', en: 'Starters' },
  tapas: { fr: 'Tapas', en: 'Tapas' },
  raciones: { fr: 'Portions à partager', en: 'Sharing plates' },
  ensaladas: { fr: 'Salades', en: 'Salads' },
  carnes: { fr: 'Viandes', en: 'Meats' },
  pescados: { fr: 'Poissons', en: 'Fish & Seafood' },
  pizzas: { fr: 'Pizzas', en: 'Pizzas' },
  hamburguesas: { fr: 'Burgers', en: 'Burgers' },
  bocadillos: { fr: 'Sandwichs', en: 'Sandwiches' },
  arroces: { fr: 'Riz', en: 'Rice dishes' },
  postres: { fr: 'Desserts', en: 'Desserts' },
  bebidas: { fr: 'Boissons', en: 'Drinks' },
  vinos: { fr: 'Vins', en: 'Wines' },
  menus: { fr: 'Menus', en: 'Set menus' }
};

function translateCartaCategory(catName) {
  const clean = String(catName || '').trim();
  if (!clean || currentLang === 'es') return clean;
  const key = normalizeText(clean);
  const match = CARTA_CATEGORY_I18N[key];
  if (match && match[currentLang]) return match[currentLang];
  return clean;
}

/**
 * Formatea precios de Excel/Google Sheets (ej. 6,5 -> 6,50 €; 10 -> 10 €).
 */
function formatCartaPrice(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  const cleaned = s.replace(/€/g, '').trim();
  if (/^\d+(?:[.,]\d+)?$/.test(cleaned)) {
    const num = Number(cleaned.replace(',', '.'));
    if (Number.isFinite(num)) {
      return Number.isInteger(num)
        ? `${num} €`
        : `${num.toFixed(2).replace('.', ',')} €`;
    }
  }
  return s.includes('€') ? s : s;
}

/**
 * Busca la URL CSV de Google Sheets de un restaurante en su objeto o en ORCE_CONFIG.
 */
function getRestaurantCartaCsvUrl(rest) {
  if (!rest) return '';
  const directKeys = [
    'cartaCsvUrl', 'cartaCsv', 'csvUrl', 'sheetCsvUrl',
    'cartaSheetUrl', 'cartaUrl', 'menuCsvUrl', 'sheetsUrl', 'googleSheetUrl'
  ];
  for (const k of directKeys) {
    const val = rest[k];
    if (typeof val === 'string' && /^https?:\/\//i.test(val.trim())) return val.trim();
  }
  if (typeof rest.carta === 'string' && /docs\.google\.com\/spreadsheets|output=csv|\.csv(?:\?|$)/i.test(rest.carta)) {
    return rest.carta.trim();
  }
  // Búsqueda flexible en cualquier campo del restaurante con enlace de Google Sheets / CSV
  for (const [k, val] of Object.entries(rest)) {
    if (/carta|csv|sheet|menu/i.test(k) && typeof val === 'string' && /^https?:\/\//i.test(val.trim())) {
      if (/spreadsheets|csv/i.test(val)) return val.trim();
    }
  }
  // Búsqueda en ORCE_CONFIG o mapas globales
  const maps = [
    typeof ORCE_CONFIG !== 'undefined' && ORCE_CONFIG ? ORCE_CONFIG.cartas : null,
    typeof ORCE_CONFIG !== 'undefined' && ORCE_CONFIG ? ORCE_CONFIG.cartasCsv : null,
    typeof ORCE_CONFIG !== 'undefined' && ORCE_CONFIG ? ORCE_CONFIG.cartasUrls : null,
    typeof ORCE_CONFIG !== 'undefined' && ORCE_CONFIG ? ORCE_CONFIG.cartasCsvUrls : null,
    typeof ORCE_CONFIG !== 'undefined' && ORCE_CONFIG && ORCE_CONFIG.sheets ? ORCE_CONFIG.sheets.cartas : null,
    typeof CARTAS_CSV_URLS !== 'undefined' ? CARTAS_CSV_URLS : null
  ];
  for (const map of maps) {
    if (map && typeof map === 'object') {
      const val = map[rest.id] || (rest.slug ? map[rest.slug] : '');
      if (typeof val === 'string' && /^https?:\/\//i.test(val.trim())) return val.trim();
    }
  }
  return '';
}

/**
 * Devuelve la ruta propia de la página de la carta (/carta/<id>/) para enlaces directos y QR.
 */
function getCartaPageHref(restId) {
  const safeId = encodeURIComponent(String(restId || '').trim());
  if (!safeId) return '#';
  const base = APP_BASE_PATH || '';
  if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
    return `${base}/carta/${safeId}/`;
  }
  return `#carta-${safeId}`;
}

/**
 * Construye una franja compacta de ubicación y contacto rápido dentro de la carta a pantalla completa.
 */
function buildCartaQuickInfoHtml(rest) {
  if (!rest) return '';
  const cleanTel = String(rest.tel || rest.telefono || '').replace(/\s+/g, '');
  const cleanDigits = cleanTel.replace(/\D+/g, '');
  const rawWa = String(rest.whatsapp || '').replace(/\D+/g, '');
  const waSource = rawWa || cleanDigits;
  const waNumber = waSource
    ? (waSource.startsWith('34') && waSource.length > 9 ? waSource : `34${waSource}`)
    : '';
  const mapHref = rest.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${rest.nombre} Orce Granada`)}`;
  const desc = typeof rest[currentLang] === 'string'
    ? rest[currentLang]
    : (rest[currentLang]?.descripcion || rest.es?.descripcion || rest.es || rest.especialidad || '');

  const lblCall = rest.telDisplay || rest.tel || rest.telefono || (getUiTexts().btnCall || 'Llamar');
  const lblMap = getUiTexts().btnMap || (currentLang === 'fr' ? 'Itinéraire' : (currentLang === 'en' ? 'Directions' : 'Cómo llegar'));

  const actions = [
    cleanTel ? `
      <a href="tel:${escapeAttr(cleanTel)}" class="h-9 px-3 rounded-xl bg-piedra hover:bg-stone-200/70 text-pizarra border border-stone-200/90 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition whitespace-nowrap">
        <span>📞</span>
        <span class="tabular-nums">${escapeHtml(lblCall)}</span>
      </a>
    ` : '',
    waNumber ? `
      <a href="https://wa.me/${escapeAttr(waNumber)}" target="_blank" rel="noopener" class="h-9 px-3 rounded-xl bg-emerald-50/90 hover:bg-emerald-100/80 text-emerald-800 border border-emerald-200/80 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition whitespace-nowrap">
        <span>💬</span>
        <span>WhatsApp</span>
      </a>
    ` : '',
    `
      <a href="${escapeAttr(mapHref)}" target="_blank" rel="noopener" class="h-9 px-3 rounded-xl bg-olivo/10 hover:bg-olivo/15 text-olivo border border-olivo/20 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition whitespace-nowrap">
        <span>📍</span>
        <span>${escapeHtml(lblMap)}</span>
      </a>
    `
  ].filter(Boolean);

  return `
    <div class="bg-white border border-stone-200/80 rounded-2xl p-3.5 sm:p-4 shadow-xs space-y-2.5">
      ${rest.direccion || desc ? `
        <div class="space-y-0.5">
          ${rest.direccion ? `<p class="text-[11px] font-semibold text-olivo">📍 ${escapeHtml(rest.direccion)}</p>` : ''}
          ${desc ? `<p class="text-xs text-stone-600 leading-relaxed">${escapeHtml(desc)}</p>` : ''}
        </div>
      ` : ''}
      ${actions.length > 0 ? `<div class="flex flex-wrap items-center gap-2">${actions.join('')}</div>` : ''}
    </div>
  `;
}

/**
 * Construye la barra fija de categorías para navegar rápido por la carta completa.
 */
function buildCartaCategoryPillsHtml(sections) {
  if (!Array.isArray(sections) || sections.length <= 1) return '';
  const lblAll = currentLang === 'fr' ? 'Tout' : (currentLang === 'en' ? 'All' : 'Todo');

  return `
    <div class="border-t border-stone-100 bg-white">
      <div class="max-w-3xl mx-auto px-3.5 sm:px-6 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        <button
          type="button"
          data-carta-pill-active="${activeCartaCategory === 'TODAS' ? 'true' : 'false'}"
          onclick="selectCartaCategory('TODAS')"
          class="px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition shrink-0 ${activeCartaCategory === 'TODAS' ? 'bg-terracota text-white shadow-xs' : 'bg-piedra text-stone-600 border border-stone-200/90 hover:bg-stone-100'}"
        >
          ${escapeHtml(lblAll)}
        </button>
        ${sections.map(sec => {
          const key = sec.key || normalizeText(sec.categoria || sec.titulo);
          const label = translateCartaCategory(sec.categoria || sec.titulo || '');
          const isActive = activeCartaCategory === key;
          return `
            <button
              type="button"
              data-carta-pill-active="${isActive ? 'true' : 'false'}"
              onclick="selectCartaCategory('${escapeAttr(key)}')"
              class="px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition shrink-0 ${isActive ? 'bg-terracota text-white shadow-xs' : 'bg-piedra text-stone-600 border border-stone-200/90 hover:bg-stone-100'}"
            >
              ${escapeHtml(label)}
            </button>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

function selectCartaCategory(catKey) {
  activeCartaCategory = catKey || 'TODAS';
  if (!activeCartaRestId) return;
  const list = getRestaurantesList();
  const rest = list.find(r => r.id === activeCartaRestId);
  const sections = cartaCsvCache[activeCartaRestId];
  if (rest && Array.isArray(sections)) {
    const csvUrl = getRestaurantCartaCsvUrl(rest);
    renderCartaModalShell(rest, buildCartaSectionsHtml(sections), { sections, csvUrl });
    const bodyEl = document.getElementById('carta-scroll-body');
    if (bodyEl) bodyEl.scrollTop = 0;
  }
}

function buildCartaSectionsHtml(sections) {
  if (!Array.isArray(sections) || sections.length === 0) {
    const emptyMsg = currentLang === 'fr'
      ? 'Aucun plat disponible pour le moment.'
      : (currentLang === 'en' ? 'No available dishes right now.' : 'No hay platos disponibles en este momento.');
    return `
      <div class="bg-white border border-stone-200/80 rounded-3xl p-6 text-center text-xs sm:text-sm text-stone-500 shadow-xs">
        ${escapeHtml(emptyMsg)}
      </div>
    `;
  }

  const visibleSections = activeCartaCategory === 'TODAS'
    ? sections
    : sections.filter(s => (s.key || normalizeText(s.categoria || s.titulo)) === activeCartaCategory);

  const listHtml = visibleSections.map(sec => {
    const catTitle = translateCartaCategory(sec.categoria || sec.titulo || '');
    const platos = sec.platos || sec.items || [];
    return `
      <section class="bg-white border border-stone-200/80 rounded-3xl p-4 sm:p-5 shadow-xs space-y-2.5">
        <h4 class="font-serif font-bold text-lg text-terracota border-b border-stone-200/80 pb-2 flex items-center justify-between gap-2">
          <span>${escapeHtml(catTitle)}</span>
          <span class="font-sans text-[11px] font-semibold px-2 py-0.5 rounded-full bg-piedra text-stone-500 border border-stone-200/70">${platos.length}</span>
        </h4>
        <div class="divide-y divide-stone-100">
          ${platos.map(plato => {
            const pName = (currentLang === 'fr' && plato.nombre_fr)
              ? plato.nombre_fr
              : ((currentLang === 'en' && plato.nombre_en) ? plato.nombre_en : (plato.nombre || ''));
            const pDesc = (currentLang === 'fr' && plato.descripcion_fr)
              ? plato.descripcion_fr
              : ((currentLang === 'en' && plato.descripcion_en) ? plato.descripcion_en : (plato.descripcion || ''));
            return `
              <div class="py-2.5 first:pt-1 last:pb-0.5 flex items-start justify-between gap-3 sm:gap-4 text-sm">
                <div class="min-w-0 flex-1">
                  <p class="font-semibold text-pizarra leading-snug">${escapeHtml(pName)}</p>
                  ${pDesc ? `<p class="text-xs sm:text-[13px] text-stone-500 leading-relaxed mt-0.5">${escapeHtml(pDesc)}</p>` : ''}
                </div>
                ${plato.precio ? `<span class="font-bold text-olivo whitespace-nowrap tabular-nums text-sm sm:text-base pt-0.5">${escapeHtml(plato.precio)}</span>` : ''}
              </div>
            `;
          }).join('')}
        </div>
      </section>
    `;
  }).join('');

  return `<div class="space-y-4">${listHtml}</div>`;
}

/**
 * Cierra la vista a pantalla completa de la carta y restaura la URL de la guía de forma segura.
 */
function closeCartaModal() {
  const wasStandalone = isStandaloneCartaPage;
  const wasPushed = cartaHistoryPushed;
  activeCartaRestId = null;
  isStandaloneCartaPage = false;
  cartaHistoryPushed = false;
  closeDetailModal();

  if (wasPushed && (window.location.protocol === 'http:' || window.location.protocol === 'https:')) {
    window.history.back();
    return;
  }

  if (wasStandalone) {
    switchTab('gastronomia', false);
    updateBrowserUrl(getRoutePath('gastronomia'), getTabPageTitle('gastronomia'));
  }
}

function renderCartaModalShell(rest, bodyHtml, options = {}) {
  const sections = Array.isArray(options.sections) ? options.sections : [];
  const csvUrl = options.csvUrl || '';
  const safeId = encodeURIComponent(String(rest.id || '').trim());
  const shareRoute = `/carta/${safeId}/`;

  const lblKicker = currentLang === 'fr' ? 'Carte digitale' : (currentLang === 'en' ? 'Digital menu' : 'Carta digital');
  const lblShareQr = currentLang === 'fr' ? 'Partager la carte' : (currentLang === 'en' ? 'Share menu' : 'Compartir carta');
  const lblBack = currentLang === 'fr' ? 'Retour' : (currentLang === 'en' ? 'Back' : 'Volver');
  const lblRefresh = currentLang === 'fr' ? 'Actualiser la carte' : (currentLang === 'en' ? 'Refresh menu' : 'Actualizar carta');
  const lblSecondary = isStandaloneCartaPage
    ? (currentLang === 'fr' ? 'Guide d’Orce' : (currentLang === 'en' ? 'Explore Orce' : 'Explorar Orce'))
    : (currentLang === 'fr' ? 'Fermer' : (currentLang === 'en' ? 'Close' : 'Cerrar'));

  const pillsBarHtml = buildCartaCategoryPillsHtml(sections);
  const quickInfoHtml = buildCartaQuickInfoHtml(rest);

  const html = `
    <!-- Cabecera fija a ancho completo -->
    <header class="bg-white border-b border-stone-200/80 shrink-0 safe-top shadow-xs z-10">
      <div class="max-w-3xl mx-auto px-3.5 sm:px-6 py-3 flex items-center justify-between gap-2.5">
        <button type="button" onclick="closeCartaModal()" aria-label="${escapeAttr(lblBack)}" class="h-10 px-3 rounded-xl bg-piedra hover:bg-stone-200/70 text-pizarra border border-stone-200/80 text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0 transition active:scale-95">
          <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
          <span class="hidden sm:inline">${escapeHtml(lblBack)}</span>
        </button>

        <div class="min-w-0 flex-1 text-center sm:text-left">
          <p class="text-[10px] font-bold uppercase tracking-wider text-terracota">📖 ${escapeHtml(lblKicker)}</p>
          <h2 class="font-serif font-bold text-base sm:text-xl text-pizarra leading-tight truncate">${escapeHtml(rest.nombre)}</h2>
        </div>

        ${csvUrl ? `
          <button type="button" onclick="openCartaModal('${escapeAttr(rest.id)}', true, { updateUrl: false, standalone: ${isStandaloneCartaPage ? 'true' : 'false'} })" aria-label="${escapeAttr(lblRefresh)}" title="${escapeAttr(lblRefresh)}" class="w-10 h-10 rounded-xl bg-piedra hover:bg-stone-200/70 text-stone-600 border border-stone-200/80 flex items-center justify-center shrink-0 transition active:scale-95">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
            </svg>
          </button>
        ` : '<span class="w-10 shrink-0 sm:hidden" aria-hidden="true"></span>'}
      </div>

      ${pillsBarHtml}
    </header>

    <!-- Contenido desplazable ocupando toda la pantalla restante -->
    <div id="carta-scroll-body" class="bg-piedra flex-1 overflow-y-auto">
      <div class="max-w-3xl mx-auto px-3.5 sm:px-6 py-4 sm:py-6 space-y-4">
        ${quickInfoHtml}
        ${bodyHtml}
        <p class="text-center text-[11px] text-stone-400 pt-2">
          Descubre Orce · <span class="font-medium">descubreorce.es</span>
        </p>
      </div>
    </div>

    <!-- Barra inferior fija -->
    <footer class="bg-white border-t border-stone-200/80 shrink-0 safe-bottom shadow-[0_-4px_16px_rgba(0,0,0,0.04)] z-10">
      <div class="max-w-3xl mx-auto px-3.5 sm:px-6 py-3 grid grid-cols-2 gap-2.5">
        <button type="button" onclick="shareDirectLink('${escapeAttr(shareRoute)}', 'Carta · ${escapeAttr(rest.nombre)}', 'Carta digital de ${escapeAttr(rest.nombre)} en Descubre Orce')" class="h-11 px-4 rounded-2xl bg-terracota hover:bg-[#9E4D2F] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 shadow-xs transition active:scale-[0.98]">
          <span>🔗</span>
          <span class="truncate">${escapeHtml(lblShareQr)}</span>
        </button>
        <button type="button" onclick="closeCartaModal()" class="h-11 px-4 rounded-2xl bg-stone-100 hover:bg-stone-200 text-pizarra text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98]">
          <span class="truncate">${escapeHtml(lblSecondary)}</span>
        </button>
      </div>
    </footer>
  `;

  openDetailModal(html, { fullscreen: true });

  // Centrar horizontalmente la pestaña de categoría activa en pantallas estrechas
  const activePill = document.querySelector('[data-carta-pill-active="true"]');
  if (activePill && typeof activePill.scrollIntoView === 'function') {
    activePill.scrollIntoView({ inline: 'center', block: 'nearest' });
  }
}

/**
 * Convierte el texto CSV de una hoja de Google Sheets de restaurante en
 * secciones agrupadas por categoría listas para pintar la carta digital.
 */
function parseCartaCsv(csvText) {
  if (!csvText || /^\s*<!doctype html|^\s*<html/i.test(csvText)) return [];
  const rows = typeof parseCsvRows === 'function' ? parseCsvRows(csvText) : [];
  if (rows.length < 2) return [];

  const headers = rows[0].map(h => normalizeText(h));
  const findCol = (exactList, partialList = []) => {
    const exact = headers.findIndex(h => exactList.includes(h));
    if (exact >= 0) return exact;
    return headers.findIndex(h => partialList.some(p => h.includes(p)));
  };

  const iCat = findCol(['categoria', 'seccion', 'apartado', 'tipo', 'category'], ['categ', 'secc', 'apart']);
  const iNombre = findCol(['nombre', 'plato', 'producto', 'item', 'titulo'], ['nombre', 'plato', 'product']);
  const iDesc = findCol(['descripcion', 'detalle', 'ingredientes', 'desc'], ['descrip', 'detalle', 'ingred']);
  const iPrecio = findCol(['precio', 'pvp', 'price', 'importe'], ['precio', 'price']);
  const iDisp = findCol(['disponible', 'activo', 'visible', 'stock'], ['dispon', 'activ', 'visib']);
  const iNombreFr = findCol(['nombre_fr', 'plato_fr', 'titulo_fr']);
  const iNombreEn = findCol(['nombre_en', 'plato_en', 'titulo_en']);
  const iDescFr = findCol(['descripcion_fr', 'desc_fr']);
  const iDescEn = findCol(['descripcion_en', 'desc_en']);

  const sectionsMap = new Map();
  const sections = [];

  for (let r = 1; r < rows.length; r++) {
    const cols = rows[r];
    const nombre = ((iNombre >= 0 ? cols[iNombre] : cols[1]) || '').trim();
    if (!nombre) continue;

    // Omitir platos marcados como agotados u ocultos en la hoja
    if (iDisp >= 0) {
      const dispVal = normalizeText(cols[iDisp] || '');
      if (['no', 'false', '0', 'agotado', 'agotada', 'oculto', 'oculta', 'off', 'x'].includes(dispVal)) {
        continue;
      }
    }

    const rawCat = ((iCat >= 0 ? cols[iCat] : cols[0]) || '').trim() || 'Carta';
    const catKey = normalizeText(rawCat) || 'carta';
    const rawDesc = iDesc >= 0 ? (cols[iDesc] || '').trim() : '';
    const rawPrice = iPrecio >= 0 ? (cols[iPrecio] || '').trim() : '';

    if (!sectionsMap.has(catKey)) {
      const sectionObj = { key: catKey, categoria: rawCat, platos: [] };
      sectionsMap.set(catKey, sectionObj);
      sections.push(sectionObj);
    }

    sectionsMap.get(catKey).platos.push({
      nombre,
      descripcion: rawDesc,
      precio: formatCartaPrice(rawPrice),
      nombre_fr: iNombreFr >= 0 ? (cols[iNombreFr] || '').trim() : '',
      nombre_en: iNombreEn >= 0 ? (cols[iNombreEn] || '').trim() : '',
      descripcion_fr: iDescFr >= 0 ? (cols[iDescFr] || '').trim() : '',
      descripcion_en: iDescEn >= 0 ? (cols[iDescEn] || '').trim() : ''
    });
  }

  return sections;
}

async function openCartaModal(restId, forceRefresh = false, options = {}) {
  const list = getRestaurantesList();
  const rest = list.find(r => r.id === restId);
  if (!rest) {
    if (options.standalone) {
      isStandaloneCartaPage = false;
      updateBrowserUrl(getRoutePath('gastronomia'), getTabPageTitle('gastronomia'));
    }
    showToast(currentLang === 'fr'
      ? 'Carte introuvable'
      : (currentLang === 'en' ? 'Menu not found' : 'No se encontró la carta solicitada'));
    return;
  }

  const shouldUpdateUrl = options.updateUrl !== false;
  const isStandalone = options.standalone === true;
  activeCartaRestId = restId;
  activeCartaCategory = 'TODAS';

  if (!forceRefresh) {
    isStandaloneCartaPage = isStandalone;
  }

  const pageTitle = `Carta · ${rest.nombre} · Descubre Orce`;
  const cartaRoute = `/carta/${encodeURIComponent(String(rest.id).trim())}/`;

  if (shouldUpdateUrl) {
    const alreadyThere = window.location.pathname.toLowerCase().includes(cartaRoute.toLowerCase());
    if (!alreadyThere) {
      cartaHistoryPushed = true;
      updateBrowserUrl(cartaRoute, pageTitle);
    }
  } else {
    document.title = pageTitle;
  }

  const csvUrl = getRestaurantCartaCsvUrl(rest);

  // 1. Si el restaurante tiene hoja de Google Sheets (CSV), la cargamos en vivo
  if (csvUrl) {
    if (!forceRefresh && Array.isArray(cartaCsvCache[restId])) {
      renderCartaModalShell(rest, buildCartaSectionsHtml(cartaCsvCache[restId]), {
        sections: cartaCsvCache[restId],
        csvUrl
      });
      return;
    }

    const loadingText = currentLang === 'fr'
      ? 'Chargement de la carte…'
      : (currentLang === 'en' ? 'Loading menu…' : 'Cargando carta actualizada…');

    renderCartaModalShell(rest, `
      <div class="bg-white border border-stone-200/80 rounded-3xl py-14 px-6 text-center space-y-3 text-stone-500 shadow-xs">
        <div class="w-9 h-9 border-2 border-terracota border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p class="text-xs sm:text-sm font-medium">${escapeHtml(loadingText)}</p>
      </div>
    `, { sections: [], csvUrl });

    try {
      const response = await fetch(csvUrl, { cache: 'no-cache' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const csvText = await response.text();
      const sections = parseCartaCsv(csvText);
      cartaCsvCache[restId] = sections;

      // Solo actualizamos la pantalla si el usuario sigue viendo este mismo restaurante
      if (activeCartaRestId === restId) {
        renderCartaModalShell(rest, buildCartaSectionsHtml(sections), { sections, csvUrl });
      }
    } catch (err) {
      const errMsg = currentLang === 'fr'
        ? 'Impossible de charger la carte depuis Google Sheets.'
        : (currentLang === 'en' ? 'Could not load the menu from Google Sheets.' : 'No se pudo cargar la carta desde Google Sheets.');
      const retryLbl = currentLang === 'fr' ? 'Réessayer' : (currentLang === 'en' ? 'Retry' : 'Reintentar');

      if (activeCartaRestId === restId) {
        renderCartaModalShell(rest, `
          <div class="bg-white border border-stone-200/80 rounded-3xl p-8 text-center space-y-3 shadow-xs">
            <p class="text-3xl">⚠️</p>
            <p class="text-xs sm:text-sm text-stone-600">${escapeHtml(errMsg)}</p>
            <button type="button" onclick="openCartaModal('${escapeAttr(restId)}', true, { updateUrl: false, standalone: ${isStandaloneCartaPage ? 'true' : 'false'} })" class="px-5 py-2.5 rounded-xl bg-terracota text-white text-xs font-bold hover:bg-[#9E4D2F] transition">
              🔄 ${escapeHtml(retryLbl)}
            </button>
          </div>
        `, { sections: [], csvUrl });
      }
    }
    return;
  }

  // 2. Respaldo si la carta está definida como array local o imagen en datos.js
  const cartaData = rest.carta || (typeof CARTAS_DATA !== 'undefined' ? CARTAS_DATA[restId] : null);
  let bodyHtml = '';
  let sections = [];

  if (Array.isArray(cartaData) && cartaData.length > 0) {
    cartaCsvCache[restId] = cartaData;
    sections = cartaData;
    bodyHtml = buildCartaSectionsHtml(cartaData);
  } else if (typeof cartaData === 'string' && cartaData.trim()) {
    const src = resolvePhotoPath(cartaData);
    bodyHtml = `
      <div class="bg-white border border-stone-200/80 rounded-3xl p-3 sm:p-4 shadow-xs space-y-3 text-center">
        <img src="${escapeAttr(src)}" alt="Carta de ${escapeAttr(rest.nombre)}" onclick="openPhotoLightbox(this)" class="w-full rounded-2xl border border-stone-200 cursor-zoom-in" />
        <p class="text-[11px] text-stone-400">Pulsa la imagen para ampliarla</p>
      </div>
    `;
  } else {
    const emptyText = currentLang === 'fr'
      ? 'La carte digitale de cet établissement sera bientôt disponible ici.'
      : (currentLang === 'en'
        ? 'The digital menu for this restaurant will be available here soon.'
        : 'La carta digital de este establecimiento estará disponible aquí próximamente.');
    bodyHtml = `
      <div class="bg-white border border-stone-200/80 rounded-3xl p-8 text-center space-y-2 shadow-xs">
        <p class="text-3xl">📖</p>
        <p class="text-sm font-semibold text-pizarra">${escapeHtml(rest.nombre)}</p>
        <p class="text-xs sm:text-sm text-stone-500 leading-relaxed">${escapeHtml(emptyText)}</p>
      </div>
    `;
  }

  renderCartaModalShell(rest, bodyHtml, { sections, csvUrl: '' });
}
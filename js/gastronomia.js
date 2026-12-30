// =============================================================================
// DESCUBRE ORCE · MÓDULO GASTRONOMÍA, CARTAS QR Y RECETAS (js/gastronomia.js)
// Renderiza la vista híbrida de Gastronomía (Restaurantes + Recetas), carrusel
// táctil de fotos, cuadrícula simétrica 2x2 de botones, cartas digitales a
// pantalla completa desde Google Sheets y recetario con YouTube y PDF.
// =============================================================================

// Estado propio de la sección Gastronomía (sincronizado con js/core.js)
let currentGastroSubtab = 'todos'; // 'todos' | 'restaurantes' | 'recetas'
let currentRecetaCategory = 'TODAS';

// Estado de las cartas digitales a pantalla completa
let activeCartaRestId = null;
let activeCartaCategory = 'TODAS';
let activeCartaSearch = '';
const cartaCache = {}; // { [restId]: { loaded, loading, error, items, hasCsv } }

// Estado de los carruseles de fotos de cada restaurante
const carouselSlideIndex = {};
const carouselTouchStartX = {};

// Estado del visor PDF integrado de recetas
let activeRecetaPdfReturnId = null;
let recetaPdfLoaderTimer = null;

// Extensiones habituales a comprobar si una foto local falla por diferencia de extensión/mayúsculas
const REST_PHOTO_EXT_VARIANTS = ['.jpg', '.jpeg', '.JPG', '.JPEG', '.webp', '.png'];

// =============================================================================
// UTILIDADES INTERNAS DEL MÓDULO
// =============================================================================

/**
 * Escapa una cadena para usarla con seguridad dentro de un argumento JavaScript
 * en comillas simples dentro de un atributo HTML (ej. onclick="fn('...')").
 */
function escapeJsAttr(str) {
  return escapeAttr(
    String(str == null ? '' : str)
      .replace(/\\/g, '\\\\')
      .replace(/'/g, "\\'")
      .replace(/\r?\n/g, ' ')
  );
}

/**
 * Detecta la ruta base real de la aplicación (compatible con producción en raíz,
 * staging en subcarpeta /descubre-orce-staging/ y rutas limpias /gastronomia/,
 * /recetas/ o /carta/<id>/).
 */
function detectGastroBasePath() {
  if (typeof window !== 'undefined' && typeof window.ORCE_BASE_PATH === 'string') {
    return window.ORCE_BASE_PATH.replace(/\/+$/, '');
  }
  const path = (typeof window !== 'undefined' && window.location && window.location.pathname)
    ? window.location.pathname
    : '/';
  const match = path.match(/^(.*?)\/(?:monumentos|prehistoria|actividades|fiestas|tradiciones|diccionario|gastronomia|restaurantes|recetas|carta|info|guia)(?:\/|$)/i);
  if (match) return match[1].replace(/\/+$/, '');
  if (/\.html?$/i.test(path)) return path.replace(/\/[^/]*$/, '');
  return path.replace(/\/+$/, '');
}

/**
 * Resuelve la URL final de una foto local de restaurante evitando errores 404
 * en subrutas (/gastronomia/, /recetas/, /carta/<id>/) y en staging.
 */
function resolveRestPhotoUrl(rawPath) {
  const clean = String(rawPath || '').trim();
  if (!clean) return '';
  if (/^(?:https?:|data:|blob:)/i.test(clean)) return clean;

  const rel = clean.replace(/^\.?\//, '');
  const proto = (typeof window !== 'undefined' && window.location) ? window.location.protocol : '';
  const hasHttp = (proto === 'http:' || proto === 'https:') && Boolean(window.location.hostname);

  if (!hasHttp) {
    return typeof resolvePhotoPath === 'function' ? (resolvePhotoPath(clean) || rel) : rel;
  }

  const base = detectGastroBasePath();
  if (/^fotos\//i.test(rel)) {
    return `${base}/${rel}`;
  }

  if (typeof resolvePhotoPath === 'function') {
    const resolved = String(resolvePhotoPath(clean) || '').trim();
    if (resolved && /^(?:https?:|data:|blob:)/i.test(resolved)) return resolved;
    if (resolved && resolved.startsWith('/') && (!base || resolved.startsWith(`${base}/`))) {
      return resolved;
    }
  }

  return `${base}/${rel}`;
}

/**
 * Obtiene el texto localizado de un restaurante respetando cadenas planas u objetos.
 */
function getRestDescription(item) {
  if (!item) return '';
  const val = item[currentLang];
  if (typeof val === 'string' && val.trim()) return val.trim();
  if (val && typeof val === 'object') {
    const nested = val.descripcion || val.resumen || val.especialidad || '';
    if (String(nested).trim()) return String(nested).trim();
  }
  if (typeof item.es === 'string' && item.es.trim()) return item.es.trim();
  if (item.es && typeof item.es === 'object') {
    return String(item.es.descripcion || item.es.resumen || item.es.especialidad || '').trim();
  }
  return String(item.descripcion || item.especialidad || '').trim();
}

/**
 * Normaliza un número de WhatsApp para enlaces https://wa.me/ (añade prefijo 34 si falta).
 */
function getRestWhatsappNumber(item) {
  if (!item) return '';
  const rawWa = String(item.whatsapp || '').replace(/\D+/g, '');
  const rawTel = String(item.tel || item.telefono || '').replace(/\D+/g, '');
  const source = rawWa || rawTel;
  if (!source) return '';
  return source.startsWith('34') && source.length > 9 ? source : `34${source}`;
}

/**
 * Devuelve la lista limpia de URLs de fotos de un restaurante.
 * También recupera las fotos desde DIRECTORIO_DATA si algún helper de core.js
 * hubiera clonado el objeto sin la propiedad "fotos".
 */
function getRestaurantPhotos(item) {
  if (!item) return [];

  let rawFotos = Array.isArray(item.fotos) ? item.fotos : [];
  let single = item.foto || item.imagen || '';

  if (rawFotos.length === 0 && !single && typeof DIRECTORIO_DATA !== 'undefined' && Array.isArray(DIRECTORIO_DATA.restaurantes)) {
    const orig = DIRECTORIO_DATA.restaurantes.find(r => r && r.id === item.id);
    if (orig) {
      if (Array.isArray(orig.fotos)) rawFotos = orig.fotos;
      single = orig.foto || orig.imagen || '';
    }
  }

  if (rawFotos.length > 0) {
    return rawFotos.map(p => resolveRestPhotoUrl(p)).filter(Boolean);
  }
  const resolved = resolveRestPhotoUrl(single);
  return resolved ? [resolved] : [];
}

/**
 * Construye el enlace público canónico de una carta digital (/carta/<id>/).
 */
function buildCartaShareUrl(restId) {
  const origin = (window.location.protocol === 'http:' || window.location.protocol === 'https:')
    ? window.location.origin
    : (typeof SITE_ORIGIN !== 'undefined' ? SITE_ORIGIN : 'https://descubreorce.es');
  const basePath = typeof APP_BASE_PATH !== 'undefined' ? APP_BASE_PATH : detectGastroBasePath();
  return `${origin}${basePath}/carta/${encodeURIComponent(String(restId || '').trim())}/`;
}

/**
 * Busca un restaurante por su ID en la lista global disponible.
 */
function findRestauranteById(restId) {
  const list = getRestaurantesList();
  return list.find(r => r && r.id === restId) || null;
}

/**
 * Obtiene la URL CSV de la carta digital de un restaurante (desde datos.js u ORCE_CONFIG).
 */
function getRestaurantCartaCsvUrl(item) {
  if (!item) return '';
  const direct = item.cartaCsvUrl
    || item.cartaUrl
    || item.menuCsvUrl
    || item.cartaSheetUrl
    || item.sheetCsvUrl
    || item.csvUrl
    || '';
  if (typeof direct === 'string' && /^https?:\/\//i.test(direct.trim())) {
    return direct.trim();
  }
  if (typeof ORCE_CONFIG !== 'undefined' && ORCE_CONFIG && typeof ORCE_CONFIG === 'object') {
    const map = ORCE_CONFIG.cartasCsvUrls || ORCE_CONFIG.cartas || null;
    if (map && typeof map === 'object' && typeof map[item.id] === 'string' && /^https?:\/\//i.test(map[item.id].trim())) {
      return map[item.id].trim();
    }
  }
  return '';
}

/**
 * Formatea precios de carta respetando valores numéricos, decimales con coma o texto libre.
 */
function formatCartaPrice(rawPrice) {
  const s = String(rawPrice == null ? '' : rawPrice).trim();
  if (!s) return '';
  if (s.includes('€')) return s;
  const normalized = s.replace(',', '.');
  if (/^\d+(?:\.\d{1,2})?$/.test(normalized)) {
    const num = Number(normalized);
    if (Number.isFinite(num)) {
      return `${num.toFixed(num % 1 === 0 ? 0 : 2).replace('.', ',')} €`;
    }
  }
  return s;
}

/**
 * Divide una lista de ingredientes o pasos tanto si viene como array como si es texto.
 */
function parseRecetaList(rawValue) {
  if (typeof splitSheetList === 'function') {
    return splitSheetList(rawValue);
  }
  if (Array.isArray(rawValue)) {
    return rawValue.map(v => String(v || '').trim()).filter(Boolean);
  }
  const s = String(rawValue || '').trim();
  if (!s) return [];
  const sep = s.includes('|') ? '|' : /\r?\n/;
  return s.split(sep).map(item => item.trim()).filter(Boolean);
}

/**
 * Extrae el ID de archivo de cualquier enlace habitual de Google Drive
 * (/file/d/ID, /file/u/0/d/ID, /open?id=ID, /uc?id=ID o docs.google.com/file/d/ID).
 */
function extractGoogleDriveFileId(rawUrl) {
  const s = String(rawUrl || '').trim();
  if (!s) return '';

  // Formato antiguo de archivo en docs.google.com/file/d/ID
  const legacyDocsFile = s.match(/^https?:\/\/docs\.google\.com\/file\/(?:u\/\d+\/)?d\/([a-zA-Z0-9_-]{10,})/i);
  if (legacyDocsFile) return legacyDocsFile[1];

  // Cualquier enlace de drive.google.com o drive.usercontent.google.com (excluye carpetas)
  if (!/^https?:\/\/(?:www\.)?drive\.(?:google\.com|usercontent\.google\.com)/i.test(s)) {
    return '';
  }

  const pathMatch = s.match(/\/(?:file\/(?:u\/\d+\/)?)?d\/([a-zA-Z0-9_-]{10,})/);
  if (pathMatch) return pathMatch[1];

  const queryMatch = s.match(/[?&]id=([a-zA-Z0-9_-]{10,})/);
  if (queryMatch) return queryMatch[1];

  return '';
}

/**
 * Construye las URLs óptimas para ver un PDF dentro de la propia web
 * (sin enviar al usuario a Google Drive), descargarlo o abrirlo fuera como respaldo.
 */
function getRecetaPdfUrls(rawUrl, resolvedUrl) {
  const source = String(rawUrl || resolvedUrl || '').trim();
  const fallback = String(resolvedUrl || rawUrl || '').trim();
  if (!source && !fallback) {
    return { embedUrl: '', downloadUrl: '', externalUrl: '', isGoogleHosted: false };
  }

  // 1. Archivo alojado en Google Drive: usar /preview para permitir el iframe integrado
  const driveId = extractGoogleDriveFileId(source) || extractGoogleDriveFileId(fallback);
  if (driveId) {
    const safeId = encodeURIComponent(driveId);
    return {
      embedUrl: `https://drive.google.com/file/d/${safeId}/preview`,
      downloadUrl: `https://drive.google.com/uc?export=download&id=${safeId}`,
      externalUrl: `https://drive.google.com/file/d/${safeId}/view`,
      isGoogleHosted: true
    };
  }

  // 2. Documento de Google Docs / Sheets / Presentations
  const docsMatch = source.match(
    /^https?:\/\/docs\.google\.com\/(document|spreadsheets|presentation)\/d\/([a-zA-Z0-9_-]{10,})/i
  );
  if (docsMatch) {
    const docType = docsMatch[1].toLowerCase();
    const safeId = encodeURIComponent(docsMatch[2]);
    const exportMap = {
      document: `https://docs.google.com/document/d/${safeId}/export?format=pdf`,
      spreadsheets: `https://docs.google.com/spreadsheets/d/${safeId}/export?format=pdf`,
      presentation: `https://docs.google.com/presentation/d/${safeId}/export/pdf`
    };
    return {
      embedUrl: `https://docs.google.com/${docType}/d/${safeId}/preview`,
      downloadUrl: exportMap[docType] || fallback,
      externalUrl: source,
      isGoogleHosted: true
    };
  }

  // 3. PDF directo (local en el repositorio o URL externa)
  let absUrl = fallback;
  if (absUrl && !/^(?:https?:|data:|blob:)/i.test(absUrl)) {
    try {
      absUrl = new URL(absUrl, window.location.href).href;
    } catch (err) {
      absUrl = fallback;
    }
  }

  if (!/^(?:https?:|blob:)/i.test(absUrl)) {
    return { embedUrl: '', downloadUrl: '', externalUrl: '', isGoogleHosted: false };
  }

  // En móviles, los iframes nativos a PDF suelen mostrar solo la primera página o fallar;
  // si la URL es pública y hay conexión, se incrusta con el visor de Google Docs.
  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
  const isPublicHttps = /^https:\/\//i.test(absUrl)
    && !/^https:\/\/(?:localhost|127\.0\.0\.1|\d+\.\d+\.\d+\.\d+)/i.test(absUrl);
  const isOnline = typeof navigator.onLine === 'boolean' ? navigator.onLine : true;

  const embedUrl = (isMobile && isPublicHttps && isOnline)
    ? `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(absUrl)}`
    : `${absUrl}${absUrl.includes('#') ? '' : '#view=FitH'}`;

  return {
    embedUrl,
    downloadUrl: absUrl,
    externalUrl: absUrl,
    isGoogleHosted: false
  };
}

/**
 * Devuelve la lista combinada y normalizada de recetas (Google Sheets o respaldo local).
 */
function getRecetasList() {
  const raw = (typeof recetasItems !== 'undefined' && Array.isArray(recetasItems) && recetasItems.length > 0)
    ? recetasItems
    : ((typeof RECETAS_DATA !== 'undefined' && Array.isArray(RECETAS_DATA)) ? RECETAS_DATA : []);

  return raw.map((item, idx) => {
    if (!item || typeof item !== 'object') return null;
    const esObj = (item.es && typeof item.es === 'object') ? item.es : {};
    const frObj = (item.fr && typeof item.fr === 'object') ? item.fr : {};
    const enObj = (item.en && typeof item.en === 'object') ? item.en : {};

    const tituloEs = String(esObj.titulo || esObj.nombre || item.titulo || item.nombre || '').trim();
    if (!tituloEs) return null;

    const descEs = String(esObj.descripcion || esObj.resumen || item.descripcion || item.resumen || '').trim();
    const youtubeRaw = String(item.youtubeUrl || item.youtube || item.video || '').trim();
    const youtubeId = String(item.youtubeId || (typeof extractYouTubeId === 'function' ? extractYouTubeId(youtubeRaw) : '')).trim();
    const pdfRaw = String(item.pdfUrl || item.pdf || '').trim();
    const pdfUrl = pdfRaw ? (typeof resolvePdfUrl === 'function' ? resolvePdfUrl(pdfRaw) : resolveRestPhotoUrl(pdfRaw)) : '';
    const fotoRaw = String(item.foto || item.imagen || '').trim();
    const fotoUrl = fotoRaw
      ? resolveRestPhotoUrl(fotoRaw)
      : (youtubeId ? `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg` : '');

    const rawId = String(item.id || '').trim();
    const safeId = rawId || normalizeText(tituloEs).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `receta-${idx + 1}`;

    return {
      id: safeId,
      es: {
        titulo: tituloEs,
        descripcion: descEs
      },
      fr: {
        titulo: String(frObj.titulo || frObj.nombre || tituloEs).trim(),
        descripcion: String(frObj.descripcion || frObj.resumen || descEs).trim()
      },
      en: {
        titulo: String(enObj.titulo || enObj.nombre || tituloEs).trim(),
        descripcion: String(enObj.descripcion || enObj.resumen || descEs).trim()
      },
      youtubeUrl: youtubeRaw || (youtubeId ? `https://www.youtube.com/watch?v=${youtubeId}` : ''),
      youtubeId,
      pdfRaw,
      pdfUrl,
      fotoUrl,
      categoria: String(item.categoria || '').trim(),
      autor: String(item.autor || '').trim(),
      tiempo: String(item.tiempo || '').trim(),
      raciones: String(item.raciones || '').trim(),
      dificultad: String(item.dificultad || '').trim(),
      ingredientes: parseRecetaList(item.ingredientes),
      pasos: parseRecetaList(item.pasos || item.elaboracion || item.preparacion)
    };
  }).filter(Boolean);
}

// =============================================================================
// NAVEGACIÓN INTERNA DE SUBSECCIONES (VISTA HÍBRIDA)
// =============================================================================

/**
 * Cambia entre la vista completa ('todos'), solo 'restaurantes' o solo 'recetas'.
 * Actualiza también la barra de direcciones (/gastronomia/ ↔ /recetas/).
 */
function setGastroFilter(filter, updateUrl = false) {
  const valid = ['todos', 'restaurantes', 'recetas'];
  currentGastroSubtab = valid.includes(filter) ? filter : 'todos';

  renderGastronomia();

  if (updateUrl && typeof updateBrowserUrl === 'function') {
    const route = currentGastroSubtab === 'recetas'
      ? getRoutePath('recetas')
      : getRoutePath('gastronomia');
    updateBrowserUrl(route, getTabPageTitle('gastronomia'));
  }

  if (updateUrl) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

/**
 * Permite pulsar una tarjeta de acceso rápido para entrar o volver a 'todos'.
 */
function toggleGastroAccessCard(target) {
  const next = currentGastroSubtab === target ? 'todos' : target;
  setGastroFilter(next, true);
}

/**
 * Filtra las recetas por categoría dentro del panel del recetario.
 */
function setRecetaCategory(cat) {
  currentRecetaCategory = cat || 'TODAS';
  renderGastronomia();
}

// =============================================================================
// CARRUSEL TÁCTIL DE FOTOS DE RESTAURANTES
// =============================================================================

/**
 * Cabecera visual limpia cuando un restaurante aún no tiene fotos válidas.
 */
function buildRestaurantFallbackHeaderHtml(item, temporadaBadge) {
  return `
    <div id="carousel-wrap-${escapeAttr(item.id)}" class="relative h-44 shrink-0 bg-gradient-to-br from-terracota/90 via-[#8B5941] to-olivo flex items-end p-4 overflow-hidden">
      <div class="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent"></div>
      ${temporadaBadge}
      <div class="relative text-white min-w-0">
        <p class="font-serif font-bold text-lg leading-tight truncate">${escapeHtml(item.nombre)}</p>
        ${item.direccion ? `<p class="text-[11px] text-white/90 truncate mt-0.5">📍 ${escapeHtml(item.direccion)}</p>` : ''}
      </div>
    </div>
  `;
}

/**
 * Actualiza flechas, contador y puntitos del carrusel según las diapositivas reales.
 */
function updateCarouselControls(restId) {
  const track = document.getElementById(`carousel-track-${restId}`);
  const counter = document.getElementById(`carousel-counter-${restId}`);
  const dotsWrap = document.getElementById(`carousel-dots-${restId}`);
  const prevBtn = document.getElementById(`carousel-prev-${restId}`);
  const nextBtn = document.getElementById(`carousel-next-${restId}`);
  if (!track) return;

  const total = track.children.length;
  const safeIndex = total > 0 ? Math.min(Math.max(carouselSlideIndex[restId] || 0, 0), total - 1) : 0;
  carouselSlideIndex[restId] = safeIndex;
  track.style.transform = `translateX(-${safeIndex * 100}%)`;

  if (total <= 1) {
    if (counter) counter.classList.add('hidden');
    if (dotsWrap) dotsWrap.classList.add('hidden');
    if (prevBtn) prevBtn.classList.add('hidden');
    if (nextBtn) nextBtn.classList.add('hidden');
    return;
  }

  if (counter) {
    counter.classList.remove('hidden');
    counter.textContent = `${safeIndex + 1} / ${total}`;
  }
  if (prevBtn) prevBtn.classList.remove('hidden');
  if (nextBtn) nextBtn.classList.remove('hidden');
  if (dotsWrap) {
    dotsWrap.classList.remove('hidden');
    dotsWrap.innerHTML = Array.from({ length: total }, (_, idx) => `
      <button
        type="button"
        aria-label="Ver foto ${idx + 1}"
        onclick="event.stopPropagation(); setRestaurantSlide('${escapeJsAttr(restId)}', ${idx})"
        class="${idx === safeIndex ? 'w-4 h-1.5 rounded-full bg-white transition-all' : 'w-1.5 h-1.5 rounded-full bg-white/55 hover:bg-white/80 transition-all'}"
      ></button>
    `).join('');
  }
}

/**
 * Si una imagen del carrusel devuelve error 404:
 * 1) Prueba extensiones habituales (.jpg, .jpeg, .JPG, .JPEG, .webp, .png) en fotos/.
 * 2) Si ninguna existe, retira esa diapositiva y reajusta el carrusel o muestra la cabecera limpia.
 */
function handleRestPhotoError(imgEl, restId) {
  if (!imgEl || !imgEl.isConnected) return;

  const currentSrc = imgEl.getAttribute('src') || '';
  const isLocalFotos = /(?:^|\/)fotos\//i.test(currentSrc);

  if (isLocalFotos && !imgEl.dataset.exhaustedExts) {
    const parts = currentSrc.split(/([?#].*)$/);
    const pathOnly = parts[0];
    const suffix = parts[1] || '';
    const match = pathOnly.match(/\.(jpe?g|png|webp)$/i);

    if (match) {
      if (!imgEl.dataset.basePhotoPath) {
        imgEl.dataset.basePhotoPath = pathOnly.slice(0, -match[0].length);
      }
      const tried = imgEl.dataset.triedExts ? imgEl.dataset.triedExts.split(',') : [];
      const currentExt = match[0];
      if (!tried.includes(currentExt)) tried.push(currentExt);

      const nextExt = REST_PHOTO_EXT_VARIANTS.find(ext => !tried.includes(ext));
      if (nextExt) {
        tried.push(nextExt);
        imgEl.dataset.triedExts = tried.join(',');
        imgEl.src = `${imgEl.dataset.basePhotoPath}${nextExt}${suffix}`;
        return;
      }
    }
    imgEl.dataset.exhaustedExts = '1';
  }

  // Ninguna variante funcionó: evitar bucles y retirar la diapositiva rota
  imgEl.onerror = null;
  const slide = imgEl.parentElement;
  const track = document.getElementById(`carousel-track-${restId}`);
  if (slide && track && slide.parentElement === track) {
    slide.remove();
  }

  if (!track || track.children.length === 0) {
    const wrap = document.getElementById(`carousel-wrap-${restId}`);
    const item = findRestauranteById(restId);
    if (wrap && item) {
      const temporada = String(item.temporada || '').trim();
      const temporadaBadge = temporada ? `
        <span class="absolute top-3 left-3 z-10 bg-white/95 text-terracota text-[10px] font-bold px-2.5 py-1 rounded-full shadow-xs pointer-events-none">
          ☀️ ${escapeHtml(temporada)}
        </span>
      ` : '';
      wrap.outerHTML = buildRestaurantFallbackHeaderHtml(item, temporadaBadge);
    }
    return;
  }

  updateCarouselControls(restId);
}

function setRestaurantSlide(restId, nextIndex) {
  const track = document.getElementById(`carousel-track-${restId}`);
  if (!track) return;

  const total = track.children.length;
  if (total <= 1) return;

  const safeIndex = ((nextIndex % total) + total) % total;
  carouselSlideIndex[restId] = safeIndex;

  const counter = document.getElementById(`carousel-counter-${restId}`);
  const dotsWrap = document.getElementById(`carousel-dots-${restId}`);

  track.style.transform = `translateX(-${safeIndex * 100}%)`;
  if (counter) {
    counter.textContent = `${safeIndex + 1} / ${total}`;
  }
  if (dotsWrap) {
    Array.from(dotsWrap.children).forEach((dot, idx) => {
      dot.className = idx === safeIndex
        ? 'w-4 h-1.5 rounded-full bg-white transition-all'
        : 'w-1.5 h-1.5 rounded-full bg-white/55 hover:bg-white/80 transition-all';
    });
  }
}

function stepRestaurantSlide(restId, delta) {
  const current = carouselSlideIndex[restId] || 0;
  setRestaurantSlide(restId, current + delta);
}

function onCarouselTouchStart(restId, event) {
  if (!event || !event.touches || !event.touches[0]) return;
  carouselTouchStartX[restId] = event.touches[0].clientX;
}

function onCarouselTouchEnd(restId, event) {
  const startX = carouselTouchStartX[restId];
  delete carouselTouchStartX[restId];
  if (!Number.isFinite(startX) || !event || !event.changedTouches || !event.changedTouches[0]) return;

  const diff = event.changedTouches[0].clientX - startX;
  if (Math.abs(diff) > 38) {
    stepRestaurantSlide(restId, diff < 0 ? 1 : -1);
  }
}

function buildRestaurantCarouselHtml(item) {
  const photos = getRestaurantPhotos(item);
  const currentIdx = Math.min(carouselSlideIndex[item.id] || 0, Math.max(0, photos.length - 1));
  carouselSlideIndex[item.id] = currentIdx;

  const temporada = String(item.temporada || '').trim();
  const temporadaBadge = temporada ? `
    <span class="absolute top-3 left-3 z-10 bg-white/95 text-terracota text-[10px] font-bold px-2.5 py-1 rounded-full shadow-xs pointer-events-none">
      ☀️ ${escapeHtml(temporada)}
    </span>
  ` : '';

  if (photos.length === 0) {
    return buildRestaurantFallbackHeaderHtml(item, temporadaBadge);
  }

  const safeName = escapeJsAttr(item.nombre || 'Restaurante');
  const safeId = escapeJsAttr(item.id);
  const slidesHtml = photos.map(url => `
    <div class="w-full min-w-full h-full shrink-0">
      <img
        src="${escapeAttr(url)}"
        alt="${escapeAttr(item.nombre || 'Restaurante')}"
        loading="eager"
        decoding="async"
        onclick="openPosterLightbox(this.currentSrc || this.src, '${safeName}')"
        onerror="handleRestPhotoError(this, '${safeId}')"
        class="w-full h-full object-cover cursor-zoom-in select-none"
      />
    </div>
  `).join('');

  const hasMultiple = photos.length > 1;
  const controlsHtml = hasMultiple ? `
    <span id="carousel-counter-${escapeAttr(item.id)}" class="absolute top-3 right-3 z-10 bg-black/50 text-white text-[10px] font-semibold px-2 py-0.5 rounded-full backdrop-blur-xs pointer-events-none">
      ${currentIdx + 1} / ${photos.length}
    </span>
    <button
      id="carousel-prev-${escapeAttr(item.id)}"
      type="button"
      aria-label="Foto anterior"
      onclick="event.stopPropagation(); stepRestaurantSlide('${safeId}', -1)"
      class="absolute left-2 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-black/45 hover:bg-black/65 text-white flex items-center justify-center backdrop-blur-xs transition"
    >
      ‹
    </button>
    <button
      id="carousel-next-${escapeAttr(item.id)}"
      type="button"
      aria-label="Siguiente foto"
      onclick="event.stopPropagation(); stepRestaurantSlide('${safeId}', 1)"
      class="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-black/45 hover:bg-black/65 text-white flex items-center justify-center backdrop-blur-xs transition"
    >
      ›
    </button>
    <div id="carousel-dots-${escapeAttr(item.id)}" class="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5">
      ${photos.map((_, idx) => `
        <button
          type="button"
          aria-label="Ver foto ${idx + 1}"
          onclick="event.stopPropagation(); setRestaurantSlide('${safeId}', ${idx})"
          class="${idx === currentIdx ? 'w-4 h-1.5 rounded-full bg-white transition-all' : 'w-1.5 h-1.5 rounded-full bg-white/55 hover:bg-white/80 transition-all'}"
        ></button>
      `).join('')}
    </div>
  ` : '';

  return `
    <div
      id="carousel-wrap-${escapeAttr(item.id)}"
      class="relative h-48 shrink-0 bg-gradient-to-br from-terracota/80 to-olivo overflow-hidden"
      ontouchstart="onCarouselTouchStart('${safeId}', event)"
      ontouchend="onCarouselTouchEnd('${safeId}', event)"
    >
      <div
        id="carousel-track-${escapeAttr(item.id)}"
        class="flex w-full h-full transition-transform duration-300 ease-out"
        style="transform: translateX(-${currentIdx * 100}%);"
      >
        ${slidesHtml}
      </div>
      <div class="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/15 pointer-events-none"></div>
      ${temporadaBadge}
      ${controlsHtml}
    </div>
  `;
}

// =============================================================================
// TARJETAS DE RESTAURANTES (CUADRÍCULA SIMÉTRICA 2×2)
// =============================================================================

function buildRestaurantCardHtml(item, t) {
  const isHighlighted = highlightedRestaurantId === item.id;
  const desc = getRestDescription(item);
  const labelMenu = t.btnMenu || (currentLang === 'fr' ? 'Voir la carte' : (currentLang === 'en' ? 'View menu' : 'Ver carta'));
  const labelMap = t.btnMap || (currentLang === 'fr' ? 'Itinéraire' : (currentLang === 'en' ? 'Directions' : 'Cómo llegar'));
  const labelCall = t.btnCall || (currentLang === 'fr' ? 'Appeler' : (currentLang === 'en' ? 'Call' : 'Llamar'));
  const labelWa = t.btnWhatsapp || 'WhatsApp';

  const rawTel = String(item.tel || item.telefono || '').trim();
  const cleanTel = rawTel.replace(/\s+/g, '');
  const telLabel = item.telDisplay || rawTel || labelCall;
  const hasTel = Boolean(cleanTel);

  const waNumber = getRestWhatsappNumber(item);
  const hasWa = Boolean(waNumber);

  const mapHref = item.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${item.nombre} Orce Granada`)}`;
  const hasCoords = Array.isArray(item.coords) && item.coords.length === 2;

  const mapButtonHtml = hasCoords
    ? `
      <button type="button" onclick="openRouteMapModal({ titulo: '${escapeJsAttr(item.nombre || 'Orce')}', coords: [${item.coords[0]}, ${item.coords[1]}], mapsUrl: '${escapeJsAttr(mapHref)}' })" class="h-10 px-3 rounded-xl bg-olivo/10 hover:bg-olivo/15 text-olivo border border-olivo/20 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] whitespace-nowrap">
        <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
          <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
        </svg>
        <span class="truncate">${escapeHtml(labelMap)}</span>
      </button>
    `
    : `
      <a href="${escapeAttr(mapHref)}" target="_blank" rel="noopener" class="h-10 px-3 rounded-xl bg-olivo/10 hover:bg-olivo/15 text-olivo border border-olivo/20 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] whitespace-nowrap">
        <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
          <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
        </svg>
        <span class="truncate">${escapeHtml(labelMap)}</span>
      </a>
    `;

  const carouselHtml = buildRestaurantCarouselHtml(item);

  return `
    <article id="restaurante-${escapeAttr(item.id)}" class="bg-white border ${isHighlighted ? 'border-terracota ring-2 ring-terracota/25 qr-highlight' : 'border-stone-200/80'} rounded-3xl overflow-hidden shadow-xs flex flex-col h-full transition hover:shadow-md">
      ${carouselHtml}
      <div class="p-4 flex-1 flex flex-col gap-3">
        <div class="space-y-1">
          <h3 class="font-serif font-bold text-base sm:text-lg text-pizarra leading-snug">${escapeHtml(item.nombre)}</h3>
          ${item.direccion ? `<p class="text-[11px] font-medium text-stone-400">📍 ${escapeHtml(item.direccion)}</p>` : ''}
          ${desc ? `<p class="text-xs sm:text-sm text-stone-500 leading-relaxed">${escapeHtml(desc)}</p>` : ''}
        </div>

        <!-- Cuadrícula simétrica 2x2: Carta, Cómo llegar, Llamada y WhatsApp -->
        <div class="mt-auto pt-3 border-t border-stone-100">
          <div class="grid grid-cols-2 gap-2">
            <!-- 1. Ver carta -->
            <button type="button" onclick="openCartaModal('${escapeJsAttr(item.id)}')" class="h-10 px-3 rounded-xl bg-terracota hover:bg-[#9E4D2F] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-xs transition active:scale-[0.98] whitespace-nowrap">
              <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
              </svg>
              <span class="truncate">${escapeHtml(labelMenu)}</span>
            </button>

            <!-- 2. Cómo llegar -->
            ${mapButtonHtml}

            <!-- 3. Teléfono / Llamada -->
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
}

// =============================================================================
// TARJETAS DE RECETAS TRADICIONALES (TEASER Y LISTADO COMPLETO)
// =============================================================================

function buildRecetaCardHtml(receta) {
  const loc = receta[currentLang] || receta.es;
  const lblVer = currentLang === 'fr'
    ? 'Voir la recette'
    : (currentLang === 'en' ? 'View recipe' : 'Ver receta');
  const lblPdf = currentLang === 'fr' ? 'PDF' : 'PDF';
  const hasPdfAction = Boolean(receta.pdfUrl || receta.ingredientes.length > 0 || receta.pasos.length > 0);

  return `
    <article id="receta-${escapeAttr(receta.id)}" class="bg-white rounded-3xl border border-stone-200/80 shadow-xs overflow-hidden flex flex-col h-full transition hover:shadow-md">
      <div
        class="relative h-44 bg-gradient-to-br from-olivo via-[#3E5042] to-pizarra overflow-hidden cursor-pointer group"
        onclick="openRecetaModal('${escapeJsAttr(receta.id)}')"
      >
        ${receta.fotoUrl ? `
          <img
            src="${escapeAttr(receta.fotoUrl)}"
            alt="${escapeAttr(loc.titulo)}"
            loading="lazy"
            onerror="this.style.display='none'"
            class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ` : ''}
        <div class="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent"></div>
        ${receta.categoria ? `
          <span class="absolute top-3 left-3 bg-white/95 text-olivo text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-xs">
            ${escapeHtml(receta.categoria)}
          </span>
        ` : ''}
        ${receta.youtubeId ? `
          <span class="absolute top-3 right-3 bg-red-600/95 text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow-xs inline-flex items-center gap-1">
            ▶ Vídeo
          </span>
        ` : ''}
        <div class="absolute bottom-3 left-3.5 right-3.5 text-white space-y-0.5">
          ${receta.autor ? `<p class="text-[11px] font-medium text-stone-200 truncate">👩‍🍳 ${escapeHtml(receta.autor)}</p>` : ''}
          <h3 class="font-serif font-bold text-base sm:text-lg leading-snug photo-title-outline">${escapeHtml(loc.titulo)}</h3>
        </div>
      </div>

      <div class="p-4 flex-1 flex flex-col gap-3">
        ${loc.descripcion ? `<p class="text-xs sm:text-sm text-stone-600 leading-relaxed line-clamp-3">${escapeHtml(loc.descripcion)}</p>` : ''}

        ${(receta.tiempo || receta.raciones || receta.dificultad) ? `
          <div class="flex flex-wrap items-center gap-1.5 text-[10px] font-bold text-stone-600">
            ${receta.tiempo ? `<span class="px-2 py-0.5 rounded-full bg-piedra border border-stone-200/80">⏱️ ${escapeHtml(receta.tiempo)}</span>` : ''}
            ${receta.raciones ? `<span class="px-2 py-0.5 rounded-full bg-piedra border border-stone-200/80">🍽️ ${escapeHtml(receta.raciones)}</span>` : ''}
            ${receta.dificultad ? `<span class="px-2 py-0.5 rounded-full bg-terracota/10 text-terracota">${escapeHtml(receta.dificultad)}</span>` : ''}
          </div>
        ` : ''}

        <div class="mt-auto pt-3 border-t border-stone-100 grid ${hasPdfAction ? 'grid-cols-2' : 'grid-cols-1'} gap-2">
          <button type="button" onclick="openRecetaModal('${escapeJsAttr(receta.id)}')" class="h-10 px-3 rounded-xl bg-terracota hover:bg-[#9E4D2F] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98]">
            <span>${receta.youtubeId ? '▶' : '🍲'}</span>
            <span class="truncate">${escapeHtml(lblVer)}</span>
          </button>

          ${receta.pdfUrl ? `
            <button type="button" onclick="openRecetaPdfModal('${escapeJsAttr(receta.id)}', false)" class="h-10 px-3 rounded-xl bg-olivo/10 hover:bg-olivo/15 text-olivo border border-olivo/20 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98]">
              <span>📄</span>
              <span>${escapeHtml(lblPdf)}</span>
            </button>
          ` : (hasPdfAction ? `
            <button type="button" onclick="downloadRecetaPdf('${escapeJsAttr(receta.id)}')" class="h-10 px-3 rounded-xl bg-olivo/10 hover:bg-olivo/15 text-olivo border border-olivo/20 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98]">
              <span>📄</span>
              <span>${escapeHtml(lblPdf)}</span>
            </button>
          ` : '')}
        </div>
      </div>
    </article>
  `;
}

// =============================================================================
// RENDERIZADO PRINCIPAL DE LA PESTAÑA GASTRONOMÍA (VISTA HÍBRIDA)
// =============================================================================

function renderGastronomia() {
  const container = document.getElementById('tab-gastronomia');
  if (!container) return;

  const t = getUiTexts();
  const restaurantes = getRestaurantesList();
  const recetas = getRecetasList();
  const recetasCount = recetas.length;

  const title = t.gastronomiaTitle || (currentLang === 'fr' ? 'Gastronomie' : (currentLang === 'en' ? 'Gastronomy' : 'Gastronomía'));
  const subtitle = t.gastronomiaSubtitle || (currentLang === 'fr'
    ? 'Restaurants avec cartes numériques, tapas et recettes traditionnelles d’Orce.'
    : (currentLang === 'en'
      ? 'Restaurants with digital menus, tapas and traditional recipes from Orce.'
      : 'Dónde comer con cartas digitales actualizadas y recetario tradicional de Orce.'));

  const lblCardRestTitle = currentLang === 'fr' ? 'Restaurants' : (currentLang === 'en' ? 'Where to eat' : 'Dónde comer');
  const lblCardRestSub = currentLang === 'fr'
    ? 'Cartes et plan'
    : (currentLang === 'en' ? 'Menus & map' : 'Cartas y mapa');

  const lblCardRecTitle = currentLang === 'fr' ? 'Recettes' : (currentLang === 'en' ? 'Recipes' : 'Recetas');
  const lblCardRecSub = currentLang === 'fr'
    ? 'Vidéo et fiches PDF'
    : (currentLang === 'en' ? 'Video & PDF guides' : 'Vídeo y fichas en PDF');

  const lblBackAll = currentLang === 'fr'
    ? '← Tout afficher (Restaurants et Recettes)'
    : (currentLang === 'en' ? '← Show all (Restaurants & Recipes)' : '← Ver todo (Restaurantes y Recetas)');

  const lblWhereToEat = currentLang === 'fr'
    ? 'Où manger à Orce'
    : (currentLang === 'en' ? 'Where to eat in Orce' : 'Dónde comer en Orce');

  const lblRecipesHeading = currentLang === 'fr'
    ? 'Saveurs traditionnelles · Recettes'
    : (currentLang === 'en' ? 'Traditional flavours · Recipes' : 'Sabores de siempre · Recetas de Orce');

  const lblTeaserCta = currentLang === 'fr'
    ? 'Explorer tout le recueil →'
    : (currentLang === 'en' ? 'Explore all recipes →' : 'Explorar recetario completo →');

  const showRestSection = currentGastroSubtab === 'todos' || currentGastroSubtab === 'restaurantes';
  const showRecetasTeaser = currentGastroSubtab === 'todos' && recetasCount > 0;
  const showRecetasFull = currentGastroSubtab === 'recetas';

  // Tarjetas compactas de acceso rápido (Opción C: vista híbrida)
  const isRestActive = currentGastroSubtab === 'restaurantes';
  const isRecActive = currentGastroSubtab === 'recetas';

  const accessHubHtml = `
    <div class="space-y-2.5">
      <div class="grid grid-cols-2 gap-2.5 sm:gap-3">
        <button
          type="button"
          onclick="toggleGastroAccessCard('restaurantes')"
          class="text-left p-3.5 sm:p-4 rounded-2xl border transition flex items-center gap-3 active:scale-[0.98] ${isRestActive ? 'bg-terracota text-white border-terracota shadow-sm' : 'bg-white text-pizarra border-stone-200/90 hover:border-terracota/40 shadow-xs'}"
        >
          <span class="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 ${isRestActive ? 'bg-white/20' : 'bg-terracota/10'}">🍽️</span>
          <span class="min-w-0 flex-1">
            <span class="block font-serif font-bold text-sm sm:text-base leading-tight truncate">${escapeHtml(lblCardRestTitle)}</span>
            <span class="block text-[11px] truncate mt-0.5 ${isRestActive ? 'text-white/85' : 'text-stone-500'}">${escapeHtml(lblCardRestSub)}</span>
          </span>
        </button>

        <button
          type="button"
          onclick="toggleGastroAccessCard('recetas')"
          class="text-left p-3.5 sm:p-4 rounded-2xl border transition flex items-center gap-3 active:scale-[0.98] ${isRecActive ? 'bg-olivo text-white border-olivo shadow-sm' : 'bg-white text-pizarra border-stone-200/90 hover:border-olivo/40 shadow-xs'}"
        >
          <span class="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 ${isRecActive ? 'bg-white/20' : 'bg-olivo/10'}">🍲</span>
          <span class="min-w-0 flex-1">
            <span class="block font-serif font-bold text-sm sm:text-base leading-tight truncate">${escapeHtml(lblCardRecTitle)}</span>
            <span class="block text-[11px] truncate mt-0.5 ${isRecActive ? 'text-white/85' : 'text-stone-500'}">${escapeHtml(lblCardRecSub)}</span>
          </span>
        </button>
      </div>

      ${currentGastroSubtab !== 'todos' ? `
        <button
          type="button"
          onclick="setGastroFilter('todos', true)"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-stone-200/90 hover:bg-stone-50 text-xs font-semibold text-stone-600 transition"
        >
          ${escapeHtml(lblBackAll)}
        </button>
      ` : ''}
    </div>
  `;

  // Sección de Restaurantes (el orden aleatorio se mantiene en getRestaurantesList(), sin mostrar aviso)
  const restaurantesSectionHtml = showRestSection ? `
    <section class="space-y-3">
      <div class="flex flex-wrap items-baseline justify-between gap-2">
        <h3 class="font-serif font-bold text-xl text-pizarra">🍽️ ${escapeHtml(lblWhereToEat)}</h3>
      </div>

      ${restaurantes.length > 0 ? `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          ${restaurantes.map(item => buildRestaurantCardHtml(item, t)).join('')}
        </div>
      ` : `
        <div class="bg-white border border-stone-200/80 rounded-2xl p-6 text-center text-xs sm:text-sm text-stone-500">
          No hay restaurantes disponibles todavía.
        </div>
      `}
    </section>
  ` : '';

  // Avance destacado de Recetas al final de la vista 'todos'
  const recetasTeaserHtml = showRecetasTeaser ? `
    <section class="space-y-3 pt-2 border-t border-stone-200/70">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h3 class="font-serif font-bold text-xl text-pizarra">🍲 ${escapeHtml(lblRecipesHeading)}</h3>
        <button type="button" onclick="setGastroFilter('recetas', true)" class="text-xs font-bold text-terracota hover:underline whitespace-nowrap">
          ${escapeHtml(lblTeaserCta)}
        </button>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        ${recetas.slice(0, 2).map(receta => buildRecetaCardHtml(receta)).join('')}
      </div>

      <div class="pt-1">
        <button type="button" onclick="setGastroFilter('recetas', true)" class="w-full sm:w-auto h-10 px-5 rounded-xl bg-olivo hover:bg-[#3a4a3e] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-xs transition active:scale-[0.98]">
          <span>🍲</span>
          <span>${escapeHtml(lblTeaserCta)}</span>
        </button>
      </div>
    </section>
  ` : '';

  // Panel completo de Recetas (cuando se selecciona la subpestaña 'recetas' o /recetas/)
  let recetasFullHtml = '';
  if (showRecetasFull) {
    const categories = Array.from(new Set(recetas.map(r => r.categoria).filter(Boolean)));
    if (currentRecetaCategory !== 'TODAS' && !categories.includes(currentRecetaCategory)) {
      currentRecetaCategory = 'TODAS';
    }
    const filteredRecetas = currentRecetaCategory === 'TODAS'
      ? recetas
      : recetas.filter(r => r.categoria === currentRecetaCategory);

    const lblAllCats = currentLang === 'fr' ? 'Toutes' : (currentLang === 'en' ? 'All' : 'Todas');
    const categoryBarHtml = categories.length >= 2 ? `
      <div class="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
        <button type="button" onclick="setRecetaCategory('TODAS')" class="px-3.5 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition ${currentRecetaCategory === 'TODAS' ? 'bg-olivo text-white shadow-xs' : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-50'}">
          ${escapeHtml(lblAllCats)}
        </button>
        ${categories.map(cat => `
          <button type="button" onclick="setRecetaCategory('${escapeJsAttr(cat)}')" class="px-3.5 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition ${currentRecetaCategory === cat ? 'bg-olivo text-white shadow-xs' : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-50'}">
            ${escapeHtml(cat)}
          </button>
        `).join('')}
      </div>
    ` : '';

    const emptyRecipesMsg = (typeof recetasLoaded !== 'undefined' && !recetasLoaded)
      ? (currentLang === 'fr' ? 'Chargement des recettes…' : (currentLang === 'en' ? 'Loading recipes…' : 'Cargando recetas tradicionales…'))
      : (currentLang === 'fr'
        ? 'Les premières recettes traditionnelles seront bientôt disponibles.'
        : (currentLang === 'en'
          ? 'The first traditional recipes will be available soon.'
          : 'Muy pronto publicaremos aquí las primeras videorrecetas tradicionales de Orce.'));

    recetasFullHtml = `
      <section class="space-y-4">
        <div class="space-y-1">
          <h3 class="font-serif font-bold text-xl sm:text-2xl text-pizarra">🍲 ${escapeHtml(lblRecipesHeading)}</h3>
          <p class="text-xs sm:text-sm text-stone-500">
            ${currentLang === 'fr'
              ? 'Cuisine maison transmise de génération en génération dans le Geoparque de Granada.'
              : (currentLang === 'en'
                ? 'Home cooking passed down through generations in the Granada Geopark.'
                : 'Cocina casera del Altiplano transmitida de generación en generación, con vídeos y fichas en PDF.')}
          </p>
        </div>

        ${categoryBarHtml}

        ${filteredRecetas.length > 0 ? `
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            ${filteredRecetas.map(receta => buildRecetaCardHtml(receta)).join('')}
          </div>
        ` : `
          <div class="bg-white border border-dashed border-stone-300 rounded-3xl p-8 text-center space-y-2">
            <p class="text-2xl">🍲</p>
            <p class="text-xs sm:text-sm text-stone-600 font-medium">${escapeHtml(emptyRecipesMsg)}</p>
          </div>
        `}
      </section>
    `;
  }

  container.innerHTML = `
    <section class="space-y-5">
      <div class="space-y-1">
        <h2 class="font-serif font-bold text-2xl sm:text-3xl text-pizarra tracking-tight">${escapeHtml(title)}</h2>
        <p class="text-xs sm:text-sm text-stone-500 leading-relaxed">${escapeHtml(subtitle)}</p>
      </div>

      ${accessHubHtml}
      ${restaurantesSectionHtml}
      ${recetasTeaserHtml}
      ${recetasFullHtml}
    </section>
  `;
}

// =============================================================================
// MODAL DETALLE DE RECETA (VÍDEO YOUTUBE, INGREDIENTES, PASOS Y PDF)
// =============================================================================

function openRecetaModal(recetaId) {
  const recetas = getRecetasList();
  const receta = recetas.find(r => r.id === recetaId);
  if (!receta) return;

  // Limpiar cualquier visor PDF previo que usara el modal compartido
  clearRecetaPdfLoaderTimer();
  activeRecetaPdfReturnId = null;

  const loc = receta[currentLang] || receta.es;
  const lblIng = currentLang === 'fr' ? 'Ingrédients' : (currentLang === 'en' ? 'Ingredients' : 'Ingredientes');
  const lblPasos = currentLang === 'fr' ? 'Préparation' : (currentLang === 'en' ? 'Method' : 'Elaboración paso a paso');
  const lblShare = currentLang === 'fr' ? 'Partager' : (currentLang === 'en' ? 'Share' : 'Compartir');
  const lblPdf = currentLang === 'fr' ? 'Fiche PDF' : (currentLang === 'en' ? 'PDF guide' : 'Ficha en PDF');
  const lblWatchYt = currentLang === 'fr' ? 'Ouvrir sur YouTube' : (currentLang === 'en' ? 'Open on YouTube' : 'Ver en YouTube');
  const lblClose = currentLang === 'fr' ? 'Fermer' : (currentLang === 'en' ? 'Close' : 'Cerrar');

  const mediaHtml = receta.youtubeId ? `
    <div class="relative w-full aspect-video bg-black rounded-2xl overflow-hidden shadow-xs">
      <iframe
        src="https://www.youtube-nocookie.com/embed/${escapeAttr(receta.youtubeId)}?rel=0"
        title="${escapeAttr(loc.titulo)}"
        class="w-full h-full border-0"
        loading="lazy"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowfullscreen
      ></iframe>
    </div>
  ` : (receta.fotoUrl ? `
    <div class="relative w-full h-52 sm:h-60 rounded-2xl overflow-hidden bg-stone-100">
      <img
        src="${escapeAttr(receta.fotoUrl)}"
        alt="${escapeAttr(loc.titulo)}"
        onclick="openPosterLightbox('${escapeJsAttr(receta.fotoUrl)}', '${escapeJsAttr(loc.titulo)}')"
        class="w-full h-full object-cover cursor-zoom-in"
      />
    </div>
  ` : '');

  const metaPills = [
    receta.autor ? `👩‍🍳 ${receta.autor}` : '',
    receta.tiempo ? `⏱️ ${receta.tiempo}` : '',
    receta.raciones ? `🍽️ ${receta.raciones}` : '',
    receta.dificultad ? `📊 ${receta.dificultad}` : ''
  ].filter(Boolean);

  const ingredientesHtml = receta.ingredientes.length > 0 ? `
    <div class="bg-piedra border border-stone-200/80 rounded-2xl p-4 space-y-2.5">
      <h4 class="text-xs font-bold uppercase tracking-wider text-olivo">🧺 ${escapeHtml(lblIng)}</h4>
      <ul class="space-y-2">
        ${receta.ingredientes.map(ing => `
          <li class="flex items-start gap-2.5 text-xs sm:text-sm text-stone-700 leading-relaxed">
            <input type="checkbox" class="mt-1 w-4 h-4 rounded accent-[#4A5D4E] shrink-0" />
            <span>${escapeHtml(ing)}</span>
          </li>
        `).join('')}
      </ul>
    </div>
  ` : '';

  const pasosHtml = receta.pasos.length > 0 ? `
    <div class="space-y-2.5">
      <h4 class="text-xs font-bold uppercase tracking-wider text-terracota">👨‍🍳 ${escapeHtml(lblPasos)}</h4>
      <ol class="space-y-2.5">
        ${receta.pasos.map((paso, idx) => `
          <li class="flex items-start gap-3 text-xs sm:text-sm text-stone-700 leading-relaxed bg-white border border-stone-200/70 rounded-2xl p-3">
            <span class="w-6 h-6 rounded-full bg-terracota text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">${idx + 1}</span>
            <span class="flex-1">${escapeHtml(paso)}</span>
          </li>
        `).join('')}
      </ol>
    </div>
  ` : '';

  const canGeneratePdf = Boolean(receta.ingredientes.length > 0 || receta.pasos.length > 0);
  const pdfBtnHtml = receta.pdfUrl
    ? `
      <button type="button" onclick="openRecetaPdfModal('${escapeJsAttr(receta.id)}', true)" class="h-11 px-4 rounded-2xl bg-olivo hover:bg-[#3a4a3e] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition">
        <span>📄</span>
        <span>${escapeHtml(lblPdf)}</span>
      </button>
    `
    : (canGeneratePdf ? `
      <button type="button" onclick="downloadRecetaPdf('${escapeJsAttr(receta.id)}')" class="h-11 px-4 rounded-2xl bg-olivo hover:bg-[#3a4a3e] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition">
        <span>📄</span>
        <span>${escapeHtml(lblPdf)}</span>
      </button>
    ` : '');

  const html = `
    <div class="px-4 py-3 border-b border-stone-200/80 flex items-center justify-between gap-2 shrink-0 bg-white">
      <div class="min-w-0 flex-1">
        ${receta.categoria ? `<p class="text-[10px] font-bold uppercase tracking-wider text-olivo truncate">${escapeHtml(receta.categoria)}</p>` : ''}
        <h3 class="font-serif font-bold text-lg sm:text-xl text-pizarra leading-snug truncate">${escapeHtml(loc.titulo)}</h3>
      </div>
      <button type="button" onclick="closeDetailModal()" aria-label="${escapeAttr(lblClose)}" class="w-10 h-10 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 flex items-center justify-center shrink-0 transition">
        ✕
      </button>
    </div>

    <div class="p-4 sm:p-5 overflow-y-auto flex-1 space-y-4">
      ${mediaHtml}

      ${receta.youtubeUrl ? `
        <a href="${escapeAttr(receta.youtubeUrl)}" target="_blank" rel="noopener" class="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 hover:underline">
          <span>▶</span>
          <span>${escapeHtml(lblWatchYt)}</span>
        </a>
      ` : ''}

      ${metaPills.length > 0 ? `
        <div class="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-stone-700">
          ${metaPills.map(p => `<span class="px-2.5 py-1 rounded-full bg-piedra border border-stone-200/80">${escapeHtml(p)}</span>`).join('')}
        </div>
      ` : ''}

      ${loc.descripcion ? `<p class="text-sm text-stone-700 leading-relaxed whitespace-pre-line">${escapeHtml(loc.descripcion)}</p>` : ''}

      ${ingredientesHtml}
      ${pasosHtml}
    </div>

    <div class="p-4 border-t border-stone-200/80 bg-white grid ${pdfBtnHtml ? 'grid-cols-2' : 'grid-cols-1'} gap-2.5 shrink-0 safe-bottom">
      ${pdfBtnHtml}
      <button type="button" onclick="shareDirectLink('#receta-${escapeJsAttr(receta.id)}', '${escapeJsAttr(loc.titulo)} · Descubre Orce', '${escapeJsAttr(loc.titulo)}')" class="h-11 px-4 rounded-2xl bg-terracota hover:bg-[#9E4D2F] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition">
        <span>🔗</span>
        <span>${escapeHtml(lblShare)}</span>
      </button>
    </div>
  `;

  openDetailModal(html);
}

/**
 * Cancela el temporizador de respaldo del indicador de carga del visor PDF.
 */
function clearRecetaPdfLoaderTimer() {
  if (recetaPdfLoaderTimer) {
    clearTimeout(recetaPdfLoaderTimer);
    recetaPdfLoaderTimer = null;
  }
}

/**
 * Oculta el indicador de carga cuando el documento PDF embebido termina de cargar.
 */
function onRecetaPdfFrameLoad() {
  clearRecetaPdfLoaderTimer();
  const loader = document.getElementById('receta-pdf-loader');
  if (!loader) return;
  loader.style.opacity = '0';
  loader.style.pointerEvents = 'none';
  setTimeout(() => {
    if (loader && loader.isConnected) loader.classList.add('hidden');
  }, 300);
}

/**
 * Abre la ficha PDF de una receta a pantalla completa dentro de la propia web
 * sin redirigir al usuario fuera hacia Google Drive.
 */
function openRecetaPdfModal(recetaId, returnToReceta = false) {
  const receta = getRecetasList().find(r => r.id === recetaId);
  if (!receta) return;

  const pdfLinks = getRecetaPdfUrls(receta.pdfRaw, receta.pdfUrl);
  if (!pdfLinks.embedUrl) {
    showToast(currentLang === 'fr'
      ? 'Aucun fichier PDF disponible pour cette recette'
      : (currentLang === 'en' ? 'No PDF file available for this recipe' : 'No hay un archivo PDF disponible para esta receta'));
    return;
  }

  activeRecetaPdfReturnId = returnToReceta ? receta.id : null;

  const loc = receta[currentLang] || receta.es;
  const lblBack = currentLang === 'fr' ? 'Retour' : (currentLang === 'en' ? 'Back' : 'Volver');
  const lblClose = currentLang === 'fr' ? 'Fermer' : (currentLang === 'en' ? 'Close' : 'Cerrar');
  const lblShare = currentLang === 'fr' ? 'Partager' : (currentLang === 'en' ? 'Share' : 'Compartir');
  const lblKicker = currentLang === 'fr' ? 'Fiche PDF' : (currentLang === 'en' ? 'PDF guide' : 'Ficha en PDF');
  const lblLoading = currentLang === 'fr'
    ? 'Chargement de la fiche PDF…'
    : (currentLang === 'en' ? 'Loading PDF guide…' : 'Cargando ficha PDF…');
  const lblDownload = currentLang === 'fr' ? 'Télécharger PDF' : (currentLang === 'en' ? 'Download PDF' : 'Descargar PDF');
  const lblExternal = currentLang === 'fr' ? 'Ouvrir à part' : (currentLang === 'en' ? 'Open separately' : 'Abrir aparte');

  const html = `
    <div class="bg-white border-b border-stone-200/90 px-3.5 sm:px-5 py-3 safe-top shrink-0 shadow-xs">
      <div class="max-w-3xl mx-auto flex items-center justify-between gap-2.5">
        <button type="button" onclick="closeRecetaPdfModal(false)" aria-label="${escapeAttr(lblBack)}" class="h-10 px-3 rounded-xl bg-piedra hover:bg-stone-200/70 border border-stone-200 text-pizarra text-xs font-bold inline-flex items-center gap-1 shrink-0 transition">
          <span>←</span>
          <span class="hidden sm:inline">${escapeHtml(lblBack)}</span>
        </button>

        <div class="min-w-0 flex-1 text-center">
          <p class="text-[10px] font-bold uppercase tracking-wider text-olivo truncate">📄 ${escapeHtml(lblKicker)}</p>
          <h3 class="font-serif font-bold text-base sm:text-lg text-pizarra leading-tight truncate">${escapeHtml(loc.titulo)}</h3>
        </div>

        ${returnToReceta ? `
          <button type="button" onclick="closeRecetaPdfModal(true)" aria-label="${escapeAttr(lblClose)}" title="${escapeAttr(lblClose)}" class="w-10 h-10 rounded-xl bg-stone-100 hover:bg-stone-200 border border-stone-200 text-stone-700 flex items-center justify-center shrink-0 transition">
            ✕
          </button>
        ` : `
          <button type="button" onclick="shareDirectLink('#receta-${escapeJsAttr(receta.id)}', '${escapeJsAttr(loc.titulo)} · Descubre Orce', '${escapeJsAttr(loc.titulo)}')" aria-label="${escapeAttr(lblShare)}" title="${escapeAttr(lblShare)}" class="w-10 h-10 rounded-xl bg-terracota/10 hover:bg-terracota/20 border border-terracota/20 text-terracota flex items-center justify-center shrink-0 transition">
            🔗
          </button>
        `}
      </div>
    </div>

    <!-- Visor PDF integrado dentro de la propia web -->
    <div class="relative flex-1 bg-piedra overflow-hidden" style="min-height:0;">
      <div id="receta-pdf-loader" class="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center bg-piedra pointer-events-none z-10" style="transition: opacity 300ms ease;">
        <div class="w-8 h-8 rounded-full border-2 border-terracota border-t-transparent animate-spin"></div>
        <p class="text-xs sm:text-sm text-stone-600 font-medium">${escapeHtml(lblLoading)}</p>
      </div>
      <iframe
        id="receta-pdf-frame"
        src="${escapeAttr(pdfLinks.embedUrl)}"
        title="${escapeAttr(loc.titulo)} · PDF"
        loading="eager"
        allow="fullscreen"
        onload="onRecetaPdfFrameLoad()"
        class="w-full h-full border-0 bg-white block"
        style="width:100%; height:100%; min-height:0;"
      ></iframe>
    </div>

    <!-- Pie fijo con opciones de descarga y apertura externa de respaldo -->
    <div class="bg-white border-t border-stone-200/90 px-3.5 sm:px-5 py-2.5 safe-bottom shrink-0 shadow-[0_-4px_12px_rgba(0,0,0,0.04)]">
      <div class="max-w-3xl mx-auto grid grid-cols-2 gap-2">
        <a href="${escapeAttr(pdfLinks.downloadUrl)}" target="_blank" rel="noopener" ${pdfLinks.isGoogleHosted ? '' : 'download'} class="h-10 px-3 rounded-xl bg-olivo hover:bg-[#3a4a3e] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition whitespace-nowrap">
          <span>⬇</span>
          <span class="truncate">${escapeHtml(lblDownload)}</span>
        </a>
        <a href="${escapeAttr(pdfLinks.externalUrl)}" target="_blank" rel="noopener" class="h-10 px-3 rounded-xl bg-piedra hover:bg-stone-200/70 text-pizarra border border-stone-200 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition whitespace-nowrap">
          <span>↗</span>
          <span class="truncate">${escapeHtml(lblExternal)}</span>
        </a>
      </div>
    </div>
  `;

  openDetailModal(html, { fullscreen: true });

  // Respaldo: ocultar el spinner si algún navegador no dispara onload en el iframe
  clearRecetaPdfLoaderTimer();
  recetaPdfLoaderTimer = setTimeout(onRecetaPdfFrameLoad, 7000);
}

/**
 * Cierra el visor PDF integrado: si se abrió desde el modal de la receta,
 * regresa a esa ficha; en caso contrario cierra el modal directamente.
 */
function closeRecetaPdfModal(forceClose = false) {
  clearRecetaPdfLoaderTimer();
  const returnId = activeRecetaPdfReturnId;
  activeRecetaPdfReturnId = null;

  if (!forceClose && returnId) {
    openRecetaModal(returnId);
    return;
  }
  closeDetailModal();
}

/**
 * Genera una ficha imprimible en PDF de una receta en español usando jsPDF
 * cuando la hoja de Google Sheets no incluye un enlace PDF externo.
 */
function downloadRecetaPdf(recetaId) {
  const receta = getRecetasList().find(r => r.id === recetaId);
  if (!receta) return;
  if (!window.jspdf || !window.jspdf.jsPDF) {
    showToast('Librería PDF no disponible sin conexión');
    return;
  }

  try {
    const loc = receta.es;
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const pageBottom = 274;

    const ensureSpace = (needed, currentY) => {
      if (currentY + needed > pageBottom) {
        doc.addPage();
        return 20;
      }
      return currentY;
    };

    // Cabecera terracota
    doc.setFillColor(184, 93, 59);
    doc.rect(0, 0, 210, 34, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('DESCUBRE ORCE · RECETARIO TRADICIONAL', 16, 13);
    doc.setFontSize(17);
    doc.text(doc.splitTextToSize(loc.titulo, 178).slice(0, 1), 16, 24);

    let y = 46;
    const meta = [
      receta.autor ? `Receta de: ${receta.autor}` : '',
      receta.tiempo ? `Tiempo: ${receta.tiempo}` : '',
      receta.raciones ? `Raciones: ${receta.raciones}` : '',
      receta.dificultad ? `Dificultad: ${receta.dificultad}` : ''
    ].filter(Boolean).join('   |   ');

    if (meta) {
      doc.setTextColor(74, 93, 78);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      const metaLines = doc.splitTextToSize(meta, 178);
      doc.text(metaLines, 16, y);
      y += metaLines.length * 5.5 + 5;
    }

    if (loc.descripcion) {
      doc.setTextColor(38, 41, 38);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      const descLines = doc.splitTextToSize(loc.descripcion, 178);
      doc.text(descLines, 16, y);
      y += descLines.length * 6 + 6;
    }

    if (receta.ingredientes.length > 0) {
      y = ensureSpace(16, y);
      doc.setTextColor(74, 93, 78);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.text('Ingredientes', 16, y);
      y += 7;
      doc.setTextColor(38, 41, 38);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10.5);
      receta.ingredientes.forEach(ing => {
        const lines = doc.splitTextToSize(`• ${ing}`, 174);
        y = ensureSpace(lines.length * 5.5 + 2, y);
        doc.text(lines, 18, y);
        y += lines.length * 5.5 + 1.5;
      });
      y += 5;
    }

    if (receta.pasos.length > 0) {
      y = ensureSpace(16, y);
      doc.setTextColor(184, 93, 59);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.text('Elaboración paso a paso', 16, y);
      y += 7;
      doc.setTextColor(38, 41, 38);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10.5);
      receta.pasos.forEach((paso, idx) => {
        const lines = doc.splitTextToSize(`${idx + 1}. ${paso}`, 174);
        y = ensureSpace(lines.length * 5.8 + 3, y);
        doc.text(lines, 18, y);
        y += lines.length * 5.8 + 2.5;
      });
    }

    if (receta.youtubeUrl) {
      y = ensureSpace(12, y + 4);
      doc.setFontSize(9.5);
      doc.setTextColor(120, 113, 108);
      doc.text(`Vídeo en YouTube: ${receta.youtubeUrl}`, 16, y);
    }

    doc.setFontSize(9);
    doc.setTextColor(120, 113, 108);
    doc.text('Descubre Orce · Guía digital oficial: https://descubreorce.es/recetas/', 16, 285);

    const safeFile = normalizeText(loc.titulo).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'receta-orce';
    doc.save(`receta-${safeFile}.pdf`);
    showToast('Ficha PDF de la receta descargada');
  } catch (err) {
    showToast('No se pudo generar el PDF de la receta');
  }
}

// =============================================================================
// CARTAS DIGITALES QR A PANTALLA COMPLETA (GOOGLE SHEETS + RESPALDO LOCAL)
// =============================================================================

/**
 * Convierte filas locales de item.carta (si existieran en datos.js) al formato estándar.
 */
function parseLocalCartaItems(rawCarta) {
  if (!rawCarta) return [];
  const items = [];

  if (Array.isArray(rawCarta)) {
    rawCarta.forEach(entry => {
      if (!entry || typeof entry !== 'object') return;
      // Caso A: array de categorías [{ categoria, platos: [...] }]
      if (Array.isArray(entry.platos || entry.items)) {
        const catName = String(entry.categoria || entry.nombre || entry.titulo || 'Carta').trim();
        (entry.platos || entry.items).forEach(p => {
          if (!p || !p.nombre) return;
          items.push({
            categoria: catName,
            categoria_fr: String(entry.categoria_fr || catName).trim(),
            categoria_en: String(entry.categoria_en || catName).trim(),
            nombre: String(p.nombre || p.plato || '').trim(),
            nombre_fr: String(p.nombre_fr || p.nombre || p.plato || '').trim(),
            nombre_en: String(p.nombre_en || p.nombre || p.plato || '').trim(),
            descripcion: String(p.descripcion || p.detalle || '').trim(),
            descripcion_fr: String(p.descripcion_fr || p.descripcion || '').trim(),
            descripcion_en: String(p.descripcion_en || p.descripcion || '').trim(),
            precio: formatCartaPrice(p.precio),
            precioMedia: formatCartaPrice(p.precioMedia || p.media),
            precioRacion: formatCartaPrice(p.precioRacion || p.racion),
            alergenos: String(p.alergenos || '').trim(),
            destacado: Boolean(p.destacado),
            agotado: Boolean(p.agotado)
          });
        });
      } else {
        // Caso B: lista plana de platos
        const dishName = String(entry.nombre || entry.plato || entry.titulo || '').trim();
        if (!dishName) return;
        const catName = String(entry.categoria || 'Carta').trim();
        items.push({
          categoria: catName,
          categoria_fr: String(entry.categoria_fr || catName).trim(),
          categoria_en: String(entry.categoria_en || catName).trim(),
          nombre: dishName,
          nombre_fr: String(entry.nombre_fr || dishName).trim(),
          nombre_en: String(entry.nombre_en || dishName).trim(),
          descripcion: String(entry.descripcion || entry.detalle || '').trim(),
          descripcion_fr: String(entry.descripcion_fr || entry.descripcion || '').trim(),
          descripcion_en: String(entry.descripcion_en || entry.descripcion || '').trim(),
          precio: formatCartaPrice(entry.precio),
          precioMedia: formatCartaPrice(entry.precioMedia || entry.media),
          precioRacion: formatCartaPrice(entry.precioRacion || entry.racion),
          alergenos: String(entry.alergenos || '').trim(),
          destacado: Boolean(entry.destacado),
          agotado: Boolean(entry.agotado)
        });
      }
    });
  } else if (typeof rawCarta === 'object') {
    // Caso C: objeto { 'Tapas': [...], 'Raciones': [...] }
    Object.entries(rawCarta).forEach(([catName, dishes]) => {
      if (!Array.isArray(dishes)) return;
      dishes.forEach(p => {
        if (!p || !(p.nombre || p.plato)) return;
        const dishName = String(p.nombre || p.plato).trim();
        items.push({
          categoria: String(catName).trim(),
          categoria_fr: String(catName).trim(),
          categoria_en: String(catName).trim(),
          nombre: dishName,
          nombre_fr: String(p.nombre_fr || dishName).trim(),
          nombre_en: String(p.nombre_en || dishName).trim(),
          descripcion: String(p.descripcion || '').trim(),
          descripcion_fr: String(p.descripcion_fr || p.descripcion || '').trim(),
          descripcion_en: String(p.descripcion_en || p.descripcion || '').trim(),
          precio: formatCartaPrice(p.precio),
          precioMedia: formatCartaPrice(p.precioMedia || p.media),
          precioRacion: formatCartaPrice(p.precioRacion || p.racion),
          alergenos: String(p.alergenos || '').trim(),
          destacado: Boolean(p.destacado),
          agotado: Boolean(p.agotado)
        });
      });
    });
  }

  return items;
}

/**
 * Descarga y analiza la carta digital de un restaurante desde su Google Sheet publicado en CSV.
 */
async function loadCartaForRestaurant(rest, forceReload = false) {
  if (!rest || !rest.id) return { loaded: true, error: true, items: [], hasCsv: false };
  const csvUrl = getRestaurantCartaCsvUrl(rest);
  const existing = cartaCache[rest.id];

  if (!forceReload && existing && existing.loaded) {
    return existing;
  }

  if (!csvUrl) {
    const localItems = parseLocalCartaItems(rest.carta);
    const state = { loaded: true, loading: false, error: false, items: localItems, hasCsv: false };
    cartaCache[rest.id] = state;
    return state;
  }

  cartaCache[rest.id] = { loaded: false, loading: true, error: false, items: existing ? existing.items : [], hasCsv: true };

  try {
    const response = await fetch(csvUrl, { cache: 'no-cache' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const csv = await response.text();
    if (/^\s*<!doctype html|^\s*<html/i.test(csv)) throw new Error('HTML en lugar de CSV');

    const rows = parseCsvRows(csv);
    if (rows.length < 2) {
      const state = { loaded: true, loading: false, error: false, items: [], hasCsv: true };
      cartaCache[rest.id] = state;
      return state;
    }

    const headers = rows[0].map(h => normalizeText(h));
    const findCol = (exactList, partialList = []) => {
      const exact = headers.findIndex(h => exactList.includes(h));
      if (exact >= 0) return exact;
      return headers.findIndex(h => partialList.some(p => h.includes(p)));
    };

    const iCat = findCol(['categoria', 'seccion', 'tipo', 'category'], ['categ', 'secc']);
    const iCatFr = findCol(['categoria_fr', 'category_fr']);
    const iCatEn = findCol(['categoria_en', 'category_en']);
    const iNombre = findCol(['plato', 'nombre', 'titulo', 'producto', 'item', 'name'], ['plato', 'nombre', 'product']);
    const iNombreFr = findCol(['plato_fr', 'nombre_fr', 'name_fr']);
    const iNombreEn = findCol(['plato_en', 'nombre_en', 'name_en']);
    const iDesc = findCol(['descripcion', 'detalle', 'ingredientes', 'desc', 'description'], ['descrip', 'detall', 'ingred']);
    const iDescFr = findCol(['descripcion_fr', 'desc_fr']);
    const iDescEn = findCol(['descripcion_en', 'desc_en']);
    const iPrecio = findCol(['precio', 'pvp', 'price', 'precio_tapa', 'tapa'], ['precio']);
    const iMedia = findCol(['media', 'precio_media', 'media_racion']);
    const iRacion = findCol(['racion', 'precio_racion']);
    const iAlergenos = findCol(['alergenos', 'allergens', 'nota', 'notas'], ['alerg']);
    const iDisp = findCol(['disponible', 'visible', 'activo', 'stock'], ['dispon', 'visib', 'stock']);
    const iDestacado = findCol(['destacado', 'especialidad', 'recomendado'], ['destac', 'recomen']);

    const items = [];
    for (let r = 1; r < rows.length; r++) {
      const cols = rows[r];
      const nombre = String((iNombre >= 0 ? cols[iNombre] : cols[1]) || '').trim();
      if (!nombre) continue;

      let agotado = false;
      if (iDisp >= 0) {
        const disp = normalizeText(cols[iDisp] || '');
        if (['no', 'false', '0', 'oculto', 'oculta', 'borrador', 'off', 'x'].includes(disp)) {
          continue;
        }
        if (['agotado', 'agotada', 'sin stock', 'no disponible'].includes(disp)) {
          agotado = true;
        }
      }

      const catEs = String((iCat >= 0 ? cols[iCat] : cols[0]) || 'Carta').trim() || 'Carta';
      const descEs = String((iDesc >= 0 ? cols[iDesc] : '') || '').trim();
      const rawDest = iDestacado >= 0 ? normalizeText(cols[iDestacado] || '') : '';
      const destacado = ['si', 'sí', 'true', '1', 'x', 'estrella', 'star'].includes(rawDest);

      items.push({
        categoria: catEs,
        categoria_fr: iCatFr >= 0 && cols[iCatFr] ? cols[iCatFr].trim() : catEs,
        categoria_en: iCatEn >= 0 && cols[iCatEn] ? cols[iCatEn].trim() : catEs,
        nombre,
        nombre_fr: iNombreFr >= 0 && cols[iNombreFr] ? cols[iNombreFr].trim() : nombre,
        nombre_en: iNombreEn >= 0 && cols[iNombreEn] ? cols[iNombreEn].trim() : nombre,
        descripcion: descEs,
        descripcion_fr: iDescFr >= 0 && cols[iDescFr] ? cols[iDescFr].trim() : descEs,
        descripcion_en: iDescEn >= 0 && cols[iDescEn] ? cols[iDescEn].trim() : descEs,
        precio: iPrecio >= 0 ? formatCartaPrice(cols[iPrecio]) : '',
        precioMedia: iMedia >= 0 ? formatCartaPrice(cols[iMedia]) : '',
        precioRacion: iRacion >= 0 ? formatCartaPrice(cols[iRacion]) : '',
        alergenos: iAlergenos >= 0 ? String(cols[iAlergenos] || '').trim() : '',
        destacado,
        agotado
      });
    }

    const state = { loaded: true, loading: false, error: false, items, hasCsv: true };
    cartaCache[rest.id] = state;
    return state;
  } catch (err) {
    const localItems = parseLocalCartaItems(rest.carta);
    const state = { loaded: true, loading: false, error: localItems.length === 0, items: localItems, hasCsv: true };
    cartaCache[rest.id] = state;
    return state;
  }
}

function getCartaLocalizedField(dish, baseField) {
  if (currentLang === 'fr' && dish[`${baseField}_fr`]) return dish[`${baseField}_fr`];
  if (currentLang === 'en' && dish[`${baseField}_en`]) return dish[`${baseField}_en`];
  return dish[baseField] || '';
}

function setCartaCategory(cat) {
  activeCartaCategory = cat || 'TODAS';
  if (activeCartaRestId) {
    renderActiveCartaBody(findRestauranteById(activeCartaRestId));
  }
}

function updateCartaSearch(val) {
  activeCartaSearch = String(val || '');
  if (activeCartaRestId) {
    renderActiveCartaListOnly(findRestauranteById(activeCartaRestId));
  }
}

function refreshActiveCarta() {
  if (!activeCartaRestId) return;
  const rest = findRestauranteById(activeCartaRestId);
  if (!rest) return;
  showToast(currentLang === 'fr' ? 'Mise à jour de la carte…' : (currentLang === 'en' ? 'Refreshing menu…' : 'Actualizando carta…'));
  loadCartaForRestaurant(rest, true).then(() => {
    if (activeCartaRestId === rest.id) {
      renderActiveCartaBody(rest);
    }
  });
}

function shareCartaLink(restId) {
  const rest = findRestauranteById(restId);
  if (!rest) return;
  const url = buildCartaShareUrl(rest.id);
  const title = `Carta · ${rest.nombre} · Descubre Orce`;

  if (navigator.share) {
    navigator.share({ title, text: title, url }).catch(e => {
      if (e && e.name === 'AbortError') return;
      copyTextFallback(url, 'Enlace de la carta copiado');
    });
    return;
  }
  copyTextFallback(url, 'Enlace de la carta copiado');
}

/**
 * Abre la carta digital a pantalla completa (compatible con enlaces directos /carta/<id>/ y QR).
 */
function openCartaModal(restId, forceReload = false, options = {}) {
  const rest = findRestauranteById(restId);
  if (!rest) {
    showToast('No se encontró la carta de este restaurante');
    return;
  }

  const updateUrl = options.updateUrl !== false;
  const standalone = Boolean(options.standalone);

  clearRecetaPdfLoaderTimer();
  activeRecetaPdfReturnId = null;

  activeCartaRestId = rest.id;
  activeCartaCategory = 'TODAS';
  activeCartaSearch = '';
  isStandaloneCartaPage = standalone;

  const rawTel = String(rest.tel || rest.telefono || '').trim();
  const cleanTel = rawTel.replace(/\s+/g, '');
  const waNum = getRestWhatsappNumber(rest);
  const mapHref = rest.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${rest.nombre} Orce Granada`)}`;
  const hasCsv = Boolean(getRestaurantCartaCsvUrl(rest));

  const lblBack = currentLang === 'fr' ? 'Retour' : (currentLang === 'en' ? 'Back' : 'Volver');
  const lblTitle = currentLang === 'fr' ? 'Carte numérique' : (currentLang === 'en' ? 'Digital menu' : 'Carta digital');
  const lblCall = rest.telDisplay || rawTel || (currentLang === 'fr' ? 'Appeler' : (currentLang === 'en' ? 'Call' : 'Llamar'));
  const lblMap = currentLang === 'fr' ? 'Carte' : (currentLang === 'en' ? 'Map' : 'Cómo llegar');
  const lblShare = currentLang === 'fr' ? 'Partager' : (currentLang === 'en' ? 'Share' : 'Compartir');

  const html = `
    <div class="bg-white border-b border-stone-200/90 px-3.5 sm:px-5 py-3 safe-top shrink-0 shadow-xs">
      <div class="max-w-3xl mx-auto flex items-center justify-between gap-2.5">
        <button type="button" onclick="closeCartaModal()" aria-label="${escapeAttr(lblBack)}" class="h-10 px-3 rounded-xl bg-piedra hover:bg-stone-200/70 border border-stone-200 text-pizarra text-xs font-bold inline-flex items-center gap-1 shrink-0 transition">
          <span>←</span>
          <span class="hidden sm:inline">${escapeHtml(lblBack)}</span>
        </button>

        <div class="min-w-0 flex-1 text-center">
          <p class="text-[10px] font-bold uppercase tracking-wider text-terracota truncate">${escapeHtml(lblTitle)}${rest.temporada ? ` · ${escapeHtml(rest.temporada)}` : ''}</p>
          <h3 class="font-serif font-bold text-base sm:text-lg text-pizarra leading-tight truncate">${escapeHtml(rest.nombre)}</h3>
        </div>

        <div class="flex items-center gap-1.5 shrink-0">
          ${hasCsv ? `
            <button type="button" onclick="refreshActiveCarta()" aria-label="Actualizar carta" title="Actualizar carta" class="w-10 h-10 rounded-xl bg-piedra hover:bg-stone-200/70 border border-stone-200 text-pizarra flex items-center justify-center transition">
              🔄
            </button>
          ` : ''}
          <button type="button" onclick="shareCartaLink('${escapeJsAttr(rest.id)}')" aria-label="${escapeAttr(lblShare)}" title="${escapeAttr(lblShare)}" class="w-10 h-10 rounded-xl bg-terracota/10 hover:bg-terracota/20 border border-terracota/20 text-terracota flex items-center justify-center transition">
            🔗
          </button>
        </div>
      </div>
    </div>

    <!-- Cuerpo desplazable de la carta -->
    <div id="active-carta-body" class="flex-1 overflow-y-auto bg-piedra px-3.5 sm:px-5 py-4">
      <div class="max-w-3xl mx-auto"></div>
    </div>

    <!-- Pie fijo con accesos directos del restaurante -->
    <div class="bg-white border-t border-stone-200/90 px-3.5 sm:px-5 py-2.5 safe-bottom shrink-0 shadow-[0_-4px_12px_rgba(0,0,0,0.04)]">
      <div class="max-w-3xl mx-auto grid ${cleanTel && waNum ? 'grid-cols-3' : (cleanTel || waNum ? 'grid-cols-2' : 'grid-cols-1')} gap-2">
        ${cleanTel ? `
          <a href="tel:${escapeAttr(cleanTel)}" class="h-10 px-2.5 rounded-xl bg-piedra hover:bg-stone-200/70 text-pizarra border border-stone-200 text-xs font-bold inline-flex items-center justify-center gap-1 whitespace-nowrap">
            <span>📞</span>
            <span class="truncate tabular-nums">${escapeHtml(lblCall)}</span>
          </a>
        ` : ''}
        ${waNum ? `
          <a href="https://wa.me/${escapeAttr(waNum)}" target="_blank" rel="noopener" class="h-10 px-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold inline-flex items-center justify-center gap-1 whitespace-nowrap">
            <span>💬</span>
            <span>WhatsApp</span>
          </a>
        ` : ''}
        <a href="${escapeAttr(mapHref)}" target="_blank" rel="noopener" class="h-10 px-2.5 rounded-xl bg-olivo/10 hover:bg-olivo/15 text-olivo border border-olivo/20 text-xs font-bold inline-flex items-center justify-center gap-1 whitespace-nowrap">
          <span>📍</span>
          <span class="truncate">${escapeHtml(lblMap)}</span>
        </a>
      </div>
    </div>
  `;

  openDetailModal(html, { fullscreen: true });

  // Actualizar la barra de direcciones a /carta/<id>/ para que sea fácil de compartir
  if (updateUrl && (window.location.protocol === 'http:' || window.location.protocol === 'https:')) {
    try {
      const basePath = typeof APP_BASE_PATH !== 'undefined' ? APP_BASE_PATH : detectGastroBasePath();
      const target = `${basePath}/carta/${encodeURIComponent(rest.id)}/`;
      if (window.location.pathname !== target) {
        window.history.pushState({ tab: 'gastronomia', carta: rest.id }, '', target);
        cartaHistoryPushed = true;
      }
      document.title = `Carta · ${rest.nombre} · Descubre Orce`;
    } catch (e) {
      cartaHistoryPushed = false;
    }
  }

  // Pintar estado inicial (cargando o desde caché) y lanzar fetch si procede
  renderActiveCartaBody(rest);
  loadCartaForRestaurant(rest, forceReload).then(() => {
    if (activeCartaRestId === rest.id) {
      renderActiveCartaBody(rest);
    }
  });
}

/**
 * Cierra la carta digital restaurando la URL de /gastronomia/ de forma limpia.
 */
function closeCartaModal() {
  if (cartaHistoryPushed && (window.location.protocol === 'http:' || window.location.protocol === 'https:')) {
    cartaHistoryPushed = false;
    window.history.back();
    return;
  }

  const wasStandalone = isStandaloneCartaPage;
  isStandaloneCartaPage = false;
  activeCartaRestId = null;
  closeDetailModal();

  if (wasStandalone && typeof updateBrowserUrl === 'function') {
    updateBrowserUrl(getRoutePath('gastronomia'), getTabPageTitle('gastronomia'));
  }
}

function renderActiveCartaBody(rest) {
  const body = document.getElementById('active-carta-body');
  if (!body || !rest) return;

  const state = cartaCache[rest.id];
  const innerWrap = body.firstElementChild || body;

  // Cargando por primera vez
  if (!state || state.loading) {
    innerWrap.innerHTML = `
      <div class="bg-white rounded-3xl border border-stone-200/80 p-8 text-center space-y-3 shadow-xs">
        <div class="w-8 h-8 rounded-full border-2 border-terracota border-t-transparent animate-spin mx-auto"></div>
        <p class="text-xs sm:text-sm text-stone-500 font-medium">
          ${currentLang === 'fr' ? 'Chargement de la carte…' : (currentLang === 'en' ? 'Loading menu…' : 'Cargando carta actualizada…')}
        </p>
      </div>
    `;
    return;
  }

  // PDF directo de la carta si el establecimiento lo aporta
  const cartaPdfUrl = rest.cartaPdfUrl || rest.cartaPdf
    ? (typeof resolvePdfUrl === 'function' ? resolvePdfUrl(rest.cartaPdfUrl || rest.cartaPdf) : resolvePhotoPath(rest.cartaPdfUrl || rest.cartaPdf))
    : '';

  if (state.items.length === 0) {
    const emptyMsg = state.error
      ? (currentLang === 'fr'
        ? 'Impossible de charger la carte en ce moment. Vérifiez votre connexion ou appelez le restaurant.'
        : (currentLang === 'en'
          ? 'Could not load the menu right now. Please check your connection or call the restaurant.'
          : 'No se pudo conectar con la carta ahora mismo. Comprueba tu conexión o contacta directamente con el local.'))
      : (currentLang === 'fr'
        ? `La carte numérique de ${rest.nombre} sera bientôt disponible ici.`
        : (currentLang === 'en'
          ? `The digital menu for ${rest.nombre} will be available here soon.`
          : `La carta digital de ${rest.nombre} estará disponible muy pronto aquí.`));

    innerWrap.innerHTML = `
      <div class="bg-white rounded-3xl border border-stone-200/80 p-7 text-center space-y-3 shadow-xs">
        <p class="text-3xl">🍽️</p>
        <h4 class="font-serif font-bold text-lg text-pizarra">${escapeHtml(rest.nombre)}</h4>
        <p class="text-xs sm:text-sm text-stone-500 max-w-md mx-auto leading-relaxed">${escapeHtml(emptyMsg)}</p>
        ${cartaPdfUrl ? `
          <a href="${escapeAttr(cartaPdfUrl)}" target="_blank" rel="noopener" class="inline-flex h-10 px-5 rounded-xl bg-terracota text-white text-xs font-bold items-center gap-1.5 shadow-xs">
            <span>📄</span>
            <span>Ver carta en PDF</span>
          </a>
        ` : ''}
      </div>
    `;
    return;
  }

  // Obtener categorías respetando el orden original de la hoja de cálculo
  const categories = [];
  const seenCats = new Set();
  state.items.forEach(d => {
    const label = getCartaLocalizedField(d, 'categoria') || 'Carta';
    if (!seenCats.has(label)) {
      seenCats.add(label);
      categories.push(label);
    }
  });

  if (activeCartaCategory !== 'TODAS' && !categories.includes(activeCartaCategory)) {
    activeCartaCategory = 'TODAS';
  }

  const lblSearch = currentLang === 'fr'
    ? 'Rechercher un plat ou une boisson…'
    : (currentLang === 'en' ? 'Search a dish or drink…' : 'Buscar plato, tapa o bebida…');
  const lblAll = currentLang === 'fr' ? 'Tout' : (currentLang === 'en' ? 'All' : 'Todo');

  innerWrap.innerHTML = `
    <div class="space-y-4">
      ${cartaPdfUrl ? `
        <a href="${escapeAttr(cartaPdfUrl)}" target="_blank" rel="noopener" class="w-full h-10 px-4 rounded-2xl bg-white border border-stone-200 hover:bg-stone-50 text-terracota text-xs font-bold flex items-center justify-center gap-2 shadow-xs transition">
          <span>📄</span>
          <span>Descargar / ver carta en PDF</span>
        </a>
      ` : ''}

      <!-- Buscador dentro de la carta -->
      <div class="relative">
        <input
          type="search"
          value="${escapeAttr(activeCartaSearch)}"
          oninput="updateCartaSearch(this.value)"
          placeholder="${escapeAttr(lblSearch)}"
          class="w-full h-11 pl-10 pr-4 rounded-2xl bg-white border border-stone-200 text-sm text-pizarra placeholder:text-stone-400 focus:outline-none focus:border-terracota shadow-xs"
        />
        <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400 pointer-events-none">🔍</span>
      </div>

      <!-- Filtros por categoría -->
      ${categories.length >= 2 ? `
        <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onclick="setCartaCategory('TODAS')"
            class="px-3.5 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition ${activeCartaCategory === 'TODAS' ? 'bg-terracota text-white shadow-xs' : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-50'}"
          >
            ${escapeHtml(lblAll)}
          </button>
          ${categories.map(cat => `
            <button
              type="button"
              onclick="setCartaCategory('${escapeJsAttr(cat)}')"
              class="px-3.5 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition ${activeCartaCategory === cat ? 'bg-terracota text-white shadow-xs' : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-50'}"
            >
              ${escapeHtml(cat)}
            </button>
          `).join('')}
        </div>
      ` : ''}

      <!-- Listado agrupado de platos -->
      <div id="active-carta-list" class="space-y-5"></div>
    </div>
  `;

  renderActiveCartaListOnly(rest);
}

function renderActiveCartaListOnly(rest) {
  const listEl = document.getElementById('active-carta-list');
  if (!listEl || !rest) return;

  const state = cartaCache[rest.id];
  if (!state) return;

  const q = normalizeText(activeCartaSearch);
  const filtered = state.items.filter(d => {
    const cat = getCartaLocalizedField(d, 'categoria') || 'Carta';
    const name = getCartaLocalizedField(d, 'nombre');
    const desc = getCartaLocalizedField(d, 'descripcion');
    const matchesCat = activeCartaCategory === 'TODAS' || cat === activeCartaCategory;
    const matchesQuery = !q
      || normalizeText(name).includes(q)
      || normalizeText(desc).includes(q)
      || normalizeText(cat).includes(q);
    return matchesCat && matchesQuery;
  });

  if (filtered.length === 0) {
    listEl.innerHTML = `
      <div class="bg-white rounded-2xl border border-stone-200/80 p-6 text-center text-xs sm:text-sm text-stone-500">
        ${currentLang === 'fr' ? 'Aucun plat trouvé.' : (currentLang === 'en' ? 'No dishes found.' : 'No se encontraron platos con ese filtro.')}
      </div>
    `;
    return;
  }

  // Agrupar manteniendo orden de aparición
  const grouped = new Map();
  filtered.forEach(dish => {
    const cat = getCartaLocalizedField(dish, 'categoria') || 'Carta';
    if (!grouped.has(cat)) grouped.set(cat, []);
    grouped.get(cat).push(dish);
  });

  const lblAgotado = currentLang === 'fr' ? 'Épuisé' : (currentLang === 'en' ? 'Sold out' : 'Agotado');
  const lblRecomendado = currentLang === 'fr' ? 'Recommandé' : (currentLang === 'en' ? 'Recommended' : 'Recomendado');

  listEl.innerHTML = Array.from(grouped.entries()).map(([catName, dishes]) => `
    <section class="space-y-2.5">
      <h4 class="font-serif font-bold text-lg text-pizarra px-1 border-b border-stone-200/80 pb-1.5 flex items-center justify-between">
        <span>${escapeHtml(catName)}</span>
        <span class="font-sans text-[11px] font-semibold text-stone-400">${dishes.length}</span>
      </h4>

      <div class="space-y-2">
        ${dishes.map(dish => {
          const name = getCartaLocalizedField(dish, 'nombre');
          const desc = getCartaLocalizedField(dish, 'descripcion');

          const priceTags = [];
          if (dish.precio) {
            priceTags.push(`<span class="font-bold text-terracota tabular-nums whitespace-nowrap">${escapeHtml(dish.precio)}</span>`);
          }
          if (dish.precioMedia) {
            priceTags.push(`<span class="text-[11px] font-semibold text-stone-600 tabular-nums whitespace-nowrap">½ ${escapeHtml(dish.precioMedia)}</span>`);
          }
          if (dish.precioRacion) {
            priceTags.push(`<span class="text-[11px] font-semibold text-olivo tabular-nums whitespace-nowrap">Rac. ${escapeHtml(dish.precioRacion)}</span>`);
          }

          return `
            <article class="bg-white rounded-2xl border border-stone-200/80 p-3.5 shadow-xs ${dish.agotado ? 'opacity-60' : ''}">
              <div class="flex items-start justify-between gap-3">
                <div class="min-w-0 flex-1 space-y-1">
                  <div class="flex flex-wrap items-center gap-1.5">
                    <h5 class="font-semibold text-sm text-pizarra leading-snug ${dish.agotado ? 'line-through' : ''}">${escapeHtml(name)}</h5>
                    ${dish.destacado && !dish.agotado ? `<span class="px-1.5 py-0.5 rounded-full bg-ocre/20 text-[#8A5A1E] text-[10px] font-bold">★ ${escapeHtml(lblRecomendado)}</span>` : ''}
                    ${dish.agotado ? `<span class="px-1.5 py-0.5 rounded-full bg-stone-200 text-stone-600 text-[10px] font-bold">${escapeHtml(lblAgotado)}</span>` : ''}
                  </div>
                  ${desc ? `<p class="text-xs text-stone-500 leading-relaxed">${escapeHtml(desc)}</p>` : ''}
                  ${dish.alergenos ? `<p class="text-[10px] font-medium text-stone-400">ℹ️ ${escapeHtml(dish.alergenos)}</p>` : ''}
                </div>

                ${priceTags.length > 0 ? `
                  <div class="flex flex-col items-end gap-0.5 shrink-0 text-sm">
                    ${priceTags.join('')}
                  </div>
                ` : ''}
              </div>
            </article>
          `;
        }).join('')}
      </div>
    </section>
  `).join('');
}
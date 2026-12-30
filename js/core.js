// =============================================================================
// DESCUBRE ORCE · MÓDULO CORE (js/core.js)
// Estado global, utilidades, navegación, idiomas, Google Sheets, mapas y PWA.
// =============================================================================

const ORCE_CENTER = [37.7219, -2.4792];
const SITE_ORIGIN = 'https://descubreorce.es';

/**
 * Detecta automáticamente la ruta base del repositorio
 * (funciona igual en descubreorce.es, descubre-orce y descubre-orce-staging).
 */
function detectAppBasePath() {
  if (typeof window.ORCE_BASE_PATH === 'string') {
    return window.ORCE_BASE_PATH.replace(/\/+$/, '');
  }
  const path = window.location.pathname || '/';
  const match = path.match(/^(.*?)\/(?:monumentos|prehistoria|actividades|fiestas|tradiciones|diccionario|gastronomia|restaurantes|recetas|carta|cartas|info|guia)(?:\/|$)/i);
  if (match) return match[1].replace(/\/+$/, '');
  if (/\.html?$/i.test(path)) return path.replace(/\/[^/]*$/, '');
  return path.replace(/\/+$/, '');
}

const APP_BASE_PATH = detectAppBasePath();

/**
 * Resuelve la ruta de cualquier fotografía local o externa respetando la ruta base.
 */
function resolvePhotoPath(path) {
  const clean = String(path || '').trim();
  if (!clean) return '';
  if (/^(?:https?:|data:|blob:)/i.test(clean)) return clean;
  const rel = clean.replace(/^\.?\//, '');
  if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
    const base = APP_BASE_PATH ? APP_BASE_PATH.replace(/\/+$/, '') : '';
    return `${base}/${rel}`;
  }
  return rel;
}

// Estado global compartido entre los 5 módulos de secciones
let currentLang = 'es';
let currentTab = 'monumentos';
let currentMonumentFilter = 'todos';
let currentTradicionFilter = 'fiestas';
let currentDictLetter = 'TODAS';
let currentDictSearch = '';
let highlightedRestaurantId = null;
let isStandaloneCartaPage = false;
let cartaHistoryPushed = false;

// Datos dinámicos (Google Sheets + listas barajadas para orden justo)
let agendaEvents = [];
let agendaLoaded = false;
let agendaError = false;
let diccionarioItems = [];
let recetasItems = [];
let recetasLoaded = false;
let shuffledRestaurantes = [];
let shuffledAlojamientos = [];
let shuffledCafeterias = [];

// Estado PWA
let deferredInstallPrompt = null;
const PWA_DISMISSED_KEY = 'orce_pwa_banner_dismissed_v1';
const PWA_INSTALLED_KEY = 'orce_pwa_installed_v1';

// Estado del modal de mapa integrado ("Cómo llegar")
const routeMapState = {
  map: null,
  tileLayer: null,
  style: 'street', // 'street' | 'satellite'
  mode: 'walking', // 'walking' | 'driving'
  dest: null,
  userCoords: null,
  destMarker: null,
  userMarker: null,
  routeLayer: null,
  watchId: null
};

// =============================================================================
// UTILIDADES GENERALES
// =============================================================================

/**
 * Devuelve el diccionario de textos de interfaz en el idioma activo con respaldo en español.
 */
function getUiTexts() {
  if (typeof UI_TEXTS === 'undefined') return {};
  return UI_TEXTS[currentLang] || UI_TEXTS.es || {};
}

function getRestaurantesList() {
  if (Array.isArray(shuffledRestaurantes) && shuffledRestaurantes.length > 0) {
    return shuffledRestaurantes;
  }
  if (typeof RESTAURANTES_DATA !== 'undefined' && Array.isArray(RESTAURANTES_DATA)) {
    shuffledRestaurantes = shuffleArray(RESTAURANTES_DATA);
    return shuffledRestaurantes;
  }
  if (typeof DIRECTORIO_DATA !== 'undefined' && Array.isArray(DIRECTORIO_DATA.restaurantes)) {
    shuffledRestaurantes = shuffleArray(DIRECTORIO_DATA.restaurantes);
    return shuffledRestaurantes;
  }
  return [];
}

function escapeHtml(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeAttr(str) {
  return escapeHtml(str).replace(/`/g, '&#96;');
}

function normalizeText(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function getInitialLetter(word) {
  const clean = normalizeText(word).replace(/^[^a-zñ]+/i, '');
  if (!clean) return '#';
  const ch = clean.charAt(0).toUpperCase();
  return /[A-Z]/.test(ch) ? ch : '#';
}

function shuffleArray(list) {
  const arr = Array.isArray(list) ? list.slice() : [];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

let toastTimeout = null;
function showToast(message) {
  const box = document.getElementById('toast-box');
  const msg = document.getElementById('toast-msg');
  if (!box || !msg) return;
  msg.textContent = message;
  box.classList.remove('opacity-0', '-translate-y-2');
  box.classList.add('opacity-100', 'translate-y-0');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    box.classList.add('opacity-0', '-translate-y-2');
    box.classList.remove('opacity-100', 'translate-y-0');
  }, 2600);
}

function copyTextFallback(text, successMsg) {
  const msg = successMsg || getUiTexts().copiedToast || 'Enlace copiado';
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      showToast(msg);
    }).catch(() => {
      legacyCopy(text, msg);
    });
  } else {
    legacyCopy(text, msg);
  }
}

function legacyCopy(text, msg) {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    showToast(msg);
  } catch (e) {
    showToast(text);
  }
}

function getBaseOrigin() {
  if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
    return window.location.origin;
  }
  return SITE_ORIGIN;
}

function getShareUrl(routeOrHash) {
  const origin = getBaseOrigin();
  const basePath = APP_BASE_PATH || '';
  if (!routeOrHash) return `${origin}${basePath}/`;
  if (routeOrHash.startsWith('#')) return `${origin}${basePath}/${routeOrHash}`;
  const clean = routeOrHash.startsWith('/') ? routeOrHash : `/${routeOrHash}`;
  return `${origin}${basePath}${clean}`;
}

async function shareDirectLink(routeOrHash, title, text) {
  const url = getShareUrl(routeOrHash);
  const t = getUiTexts();
  const shareTitle = title || 'Descubre Orce';
  const shareText = text || shareTitle;

  if (navigator.share) {
    try {
      await navigator.share({ title: shareTitle, text: shareText, url });
      return;
    } catch (e) {
      if (e && e.name === 'AbortError') return;
    }
  }
  copyTextFallback(url, t.shareCopiedToast || 'Enlace copiado al portapapeles');
}

function getRoutePath(key) {
  const map = {
    monumentos: '/monumentos/',
    actividades: '/actividades/',
    tradiciones: '/fiestas/',
    fiestas: '/fiestas/',
    diccionario: '/diccionario/',
    gastronomia: '/gastronomia/',
    recetas: '/recetas/',
    info: '/info/'
  };
  return map[key] || '/';
}

function getTabPageTitle(tab) {
  const titles = {
    monumentos: 'Monumentos y Prehistoria · Descubre Orce',
    actividades: 'Qué hacer en Orce · Fuencaliente y Rutas · Descubre Orce',
    tradiciones: currentTradicionFilter === 'diccionario'
      ? 'Diccionario Orcerino · Descubre Orce'
      : 'Fiestas y Tradiciones de Orce · Descubre Orce',
    gastronomia: (typeof currentGastroSubtab !== 'undefined' && currentGastroSubtab === 'recetas')
      ? 'Recetas tradicionales de Orce · Descubre Orce'
      : 'Gastronomía y Dónde Comer en Orce · Descubre Orce',
    info: 'Alojamientos, Turismo y Servicios · Descubre Orce'
  };
  return titles[tab] || 'Descubre Orce · Guía Turística y Geoparque de Granada';
}

function updateBrowserUrl(routePath, pageTitle) {
  if (pageTitle) document.title = pageTitle;
  const canonical = document.getElementById('canonical-link');
  const fullCanonical = `${SITE_ORIGIN}${routePath || '/'}`;
  if (canonical) canonical.setAttribute('href', fullCanonical);

  // En GitHub Pages / servidor web actualizamos la barra de direcciones sin recargar
  if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
    try {
      const basePath = APP_BASE_PATH || '';
      const target = routePath && routePath.startsWith('#')
        ? `${basePath}/${routePath}`
        : `${basePath}${routePath || '/'}`;
      if (window.location.pathname + window.location.hash !== target) {
        window.history.pushState({ tab: currentTab, trad: currentTradicionFilter }, '', target);
      }
    } catch (e) {
      // Ignorar si el navegador restringe pushState (ej. entornos embebidos)
    }
  }
}

// =============================================================================
// MODALES COMPARTIDOS Y LIGHTBOX DE FOTOS / CARTELES
// =============================================================================

const DETAIL_MODAL_BASE_CLASS = 'fixed inset-0 bg-black/65 backdrop-blur-xs z-50 flex sm:items-center justify-center p-0 sm:p-4';
const DETAIL_CARD_COMMON_CLASS = 'bg-white w-full max-w-none sm:max-w-lg md:max-w-xl lg:max-w-2xl sm:h-auto sm:max-h-[88dvh] sm:rounded-3xl overflow-hidden flex flex-col shadow-2xl';
const DETAIL_MODAL_FULLSCREEN_CLASS = 'fixed inset-0 bg-piedra z-50 flex flex-col items-stretch justify-stretch p-0';
const DETAIL_CARD_FULLSCREEN_CLASS = 'bg-piedra carta-fullscreen-shell w-full h-[100dvh] max-h-[100dvh] max-w-none rounded-none overflow-hidden flex flex-col shadow-none';
let detailModalFullscreen = false;

/**
 * Adapta el modal en móvil según la altura real del contenido:
 * - Modo pantalla completa (cartas digitales): ocupa toda la pantalla en cualquier dispositivo.
 * - Fichas largas (con scroll o >= 80 % de la pantalla): pantalla completa sin hueco superior.
 * - Fichas cortas: hoja inferior adaptable pegada al contenido.
 */
function applyDetailModalSizing() {
  const modal = document.getElementById('detail-modal');
  const card = document.getElementById('detail-modal-card');
  if (!modal || !card || modal.classList.contains('hidden')) return;

  // 1. Modo pantalla completa forzado (cartas digitales de restaurantes)
  if (detailModalFullscreen) {
    modal.className = DETAIL_MODAL_FULLSCREEN_CLASS;
    card.className = DETAIL_CARD_FULLSCREEN_CLASS;
    return;
  }

  // 2. Pantallas tablet / ordenador: siempre modal centrado
  if (window.innerWidth >= 640) {
    modal.className = `${DETAIL_MODAL_BASE_CLASS} items-center`;
    card.className = `${DETAIL_CARD_COMMON_CLASS} h-auto max-h-[88dvh] rounded-3xl`;
    return;
  }

  // 3. Móvil: medir primero como hoja inferior adaptable
  modal.className = `${DETAIL_MODAL_BASE_CLASS} items-end`;
  card.className = `${DETAIL_CARD_COMMON_CLASS} h-auto max-h-[92dvh] rounded-t-3xl`;

  // Comprobar si la ficha tiene scroll interno o supera el 80 % de la altura visible
  const scrollArea = card.querySelector('.overflow-y-auto');
  const hasInternalScroll = Boolean(scrollArea && scrollArea.scrollHeight > scrollArea.clientHeight + 8);
  const isTallCard = card.getBoundingClientRect().height >= window.innerHeight * 0.8;

  if (hasInternalScroll || isTallCard) {
    modal.className = `${DETAIL_MODAL_BASE_CLASS} items-stretch`;
    card.className = `${DETAIL_CARD_COMMON_CLASS} carta-fullscreen-shell h-[100dvh] max-h-[100dvh] rounded-none`;
  }
}

/**
 * Abre el modal compartido con el contenido HTML indicado.
 * Con { fullscreen: true } se muestra a pantalla completa (ideal para cartas QR).
 */
function openDetailModal(htmlContent, options = {}) {
  const modal = document.getElementById('detail-modal');
  const card = document.getElementById('detail-modal-card');
  if (!modal || !card) return;
  detailModalFullscreen = Boolean(options && options.fullscreen);
  card.innerHTML = htmlContent;
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  document.body.style.overflow = 'hidden';
  applyDetailModalSizing();
}

/**
 * Cierra el modal compartido y restablece sus clases y el scroll de la página.
 */
function closeDetailModal(event) {
  if (event && event.target && event.currentTarget && event.target !== event.currentTarget) return;
  const modal = document.getElementById('detail-modal');
  const card = document.getElementById('detail-modal-card');
  const wasFullscreen = detailModalFullscreen;
  detailModalFullscreen = false;
  if (modal) {
    modal.className = 'fixed inset-0 bg-black/65 backdrop-blur-xs z-50 hidden items-end sm:items-center justify-center p-0 sm:p-4';
  }
  if (card) {
    card.className = `${DETAIL_CARD_COMMON_CLASS} h-auto max-h-[92dvh] rounded-t-3xl`;
    card.innerHTML = '';
  }
  document.body.style.overflow = '';
  if (wasFullscreen && typeof activeCartaRestId !== 'undefined' && activeCartaRestId) {
    activeCartaRestId = null;
  }
}

function openPosterLightbox(src, caption = '') {
  const lightbox = document.getElementById('poster-lightbox');
  const img = document.getElementById('poster-lightbox-img');
  const cap = document.getElementById('poster-lightbox-caption');
  const err = document.getElementById('poster-lightbox-error');
  if (!lightbox || !img || !src) return;

  img.classList.remove('hidden');
  if (err) err.classList.add('hidden');
  img.onerror = () => {
    img.classList.add('hidden');
    if (err) {
      err.textContent = 'No se pudo cargar la imagen ampliada.';
      err.classList.remove('hidden');
    }
  };
  img.src = src;
  img.alt = caption || 'Imagen ampliada';

  if (cap) {
    if (caption) {
      cap.textContent = caption;
      cap.classList.remove('hidden');
    } else {
      cap.textContent = '';
      cap.classList.add('hidden');
    }
  }

  lightbox.classList.remove('hidden');
  lightbox.classList.add('flex');
}

function openPhotoLightbox(imgEl) {
  if (!imgEl || !imgEl.src) return;
  openPosterLightbox(imgEl.src, imgEl.alt || '');
}

function closePosterLightbox() {
  const lightbox = document.getElementById('poster-lightbox');
  const img = document.getElementById('poster-lightbox-img');
  if (lightbox) {
    lightbox.classList.add('hidden');
    lightbox.classList.remove('flex');
  }
  if (img) img.src = '';
}

// =============================================================================
// NAVEGACIÓN DE PESTAÑAS E IDIOMA
// =============================================================================

function switchTab(tab, updateUrl = false) {
  const validTabs = ['monumentos', 'actividades', 'tradiciones', 'gastronomia', 'info'];
  if (!validTabs.includes(tab)) tab = 'monumentos';
  currentTab = tab;

  validTabs.forEach(t => {
    const panel = document.getElementById(`tab-${t}`);
    const mobBtn = document.getElementById(`nav-${t}`);
    const deskBtn = document.getElementById(`nav-desk-${t}`);
    const isActive = t === tab;

    if (panel) panel.classList.toggle('hidden', !isActive);

    if (mobBtn) {
      mobBtn.classList.toggle('text-terracota', isActive);
      mobBtn.classList.toggle('text-stone-400', !isActive);
      const lbl = mobBtn.querySelector('span');
      if (lbl) {
        lbl.classList.toggle('font-semibold', isActive);
        lbl.classList.toggle('font-medium', !isActive);
      }
    }

    if (deskBtn) {
      deskBtn.classList.toggle('is-active', isActive);
    }
  });

  if (updateUrl) {
    const route = tab === 'tradiciones'
      ? getRoutePath(currentTradicionFilter)
      : ((tab === 'gastronomia' && typeof currentGastroSubtab !== 'undefined' && currentGastroSubtab === 'recetas')
        ? getRoutePath('recetas')
        : getRoutePath(tab));
    updateBrowserUrl(route, getTabPageTitle(tab));
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateNavLabels() {
  const t = getUiTexts();
  const labels = {
    monumentos: t.navMonumentos || 'Monumentos',
    actividades: t.navActividades || 'Actividades',
    tradiciones: t.navTradiciones || 'Tradiciones',
    gastronomia: t.navGastronomia || 'Gastronomía',
    info: t.navInfo || 'Info'
  };

  Object.keys(labels).forEach(key => {
    const mob = document.getElementById(`nav-label-${key}`);
    const desk = document.getElementById(`nav-desk-label-${key}`);
    if (mob) mob.textContent = labels[key];
    if (desk) desk.textContent = labels[key];
  });
}

function setLanguage(lang) {
  if (!['es', 'fr', 'en'].includes(lang)) lang = 'es';
  currentLang = lang;
  document.documentElement.lang = lang;

  try {
    localStorage.setItem('orce_lang', lang);
  } catch (e) {}

  ['es', 'fr', 'en'].forEach(code => {
    const btn = document.getElementById(`lang-${code}`);
    if (!btn) return;
    if (code === lang) {
      btn.className = 'px-2 sm:px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all bg-white text-terracota shadow-xs';
    } else {
      btn.className = 'px-2 sm:px-2.5 py-1.5 rounded-lg text-xs font-semibold text-stone-500 hover:text-stone-800 transition-all';
    }
  });

  updateNavLabels();
  renderPwaBanner();
  renderUpcomingBanner();
  renderAllTabs();
}

function renderAllTabs() {
  if (typeof renderMonumentos === 'function') renderMonumentos();
  if (typeof renderActividades === 'function') renderActividades();
  if (typeof renderTradiciones === 'function') renderTradiciones();
  if (typeof renderGastronomia === 'function') renderGastronomia();
  if (typeof renderInfo === 'function') renderInfo();
}

// =============================================================================
// ENRUTAMIENTO INICIAL (RUTAS LIMPIAS + ENLACES DIRECTOS / QR)
// =============================================================================

function handleRouteFromLocation() {
  // Recuperar ruta si el usuario llegó redirigido desde 404.html (?r=/gastronomia/... o ?r=/carta/...)
  try {
    const params = new URLSearchParams(window.location.search);
    const redirected = params.get('r');
    if (redirected && redirected.startsWith('/')) {
      const basePath = APP_BASE_PATH || '';
      window.history.replaceState(null, '', `${basePath}${redirected}`);
    }
  } catch (e) {}

  const path = (window.location.pathname || '/').toLowerCase();
  const hash = (window.location.hash || '').replace(/^#/, '').trim();

  // Cerrar la carta a pantalla completa si el usuario pulsó "Atrás" en el navegador
  const isCartaRoute = /\/carta\/[^/?#]+/i.test(path) || hash.startsWith('carta-');
  if (!isCartaRoute && detailModalFullscreen) {
    isStandaloneCartaPage = false;
    cartaHistoryPushed = false;
    if (typeof activeCartaRestId !== 'undefined') activeCartaRestId = null;
    closeDetailModal();
  }

  // 0. Página dedicada propia de cada carta (/carta/<id>/) ideal para códigos QR y WhatsApp
  const cartaPathMatch = path.match(/\/carta\/([^/?#]+)/i);
  if (cartaPathMatch && cartaPathMatch[1]) {
    const restId = decodeURIComponent(cartaPathMatch[1]).replace(/\/+$/, '');
    highlightedRestaurantId = restId;
    switchTab('gastronomia', false);
    if (typeof renderGastronomia === 'function') renderGastronomia();
    if (typeof openCartaModal === 'function') {
      openCartaModal(restId, false, { updateUrl: false, standalone: true });
    }
    return;
  }

  // 1. Enlaces directos por hash (#mon-1, #fie-2, #carta-salero, #diccionario, #restaurante-maricruz...)
  if (hash) {
    if (hash === 'diccionario') {
      currentTradicionFilter = 'diccionario';
      switchTab('tradiciones', false);
      if (typeof setTradicionFilter === 'function') setTradicionFilter('diccionario', false);
      return;
    }
    if (hash === 'fiestas' || hash === 'tradiciones') {
      currentTradicionFilter = 'fiestas';
      switchTab('tradiciones', false);
      if (typeof setTradicionFilter === 'function') setTradicionFilter('fiestas', false);
      return;
    }
    if (['monumentos', 'actividades', 'gastronomia', 'info'].includes(hash)) {
      switchTab(hash, false);
      return;
    }
    if (hash.startsWith('mon-')) {
      switchTab('monumentos', false);
      setTimeout(() => {
        if (typeof openMonumentModal === 'function') openMonumentModal(hash);
      }, 80);
      return;
    }
    if (hash.startsWith('fie-')) {
      currentTradicionFilter = 'fiestas';
      switchTab('tradiciones', false);
      setTimeout(() => {
        if (typeof openFiestaModal === 'function') openFiestaModal(hash);
      }, 80);
      return;
    }
    if (hash.startsWith('carta-')) {
      const restId = hash.replace(/^carta-/, '');
      highlightedRestaurantId = restId;
      switchTab('gastronomia', false);
      if (typeof renderGastronomia === 'function') renderGastronomia();
      if (typeof openCartaModal === 'function') {
        openCartaModal(restId, false, { updateUrl: false, standalone: true });
      }
      return;
    }
    if (hash.startsWith('restaurante-')) {
      const restId = hash.replace(/^restaurante-/, '');
      highlightedRestaurantId = restId;
      switchTab('gastronomia', false);
      if (typeof setGastroFilter === 'function') setGastroFilter('todos', false);
      else if (typeof renderGastronomia === 'function') renderGastronomia();
      setTimeout(() => {
        const el = document.getElementById(`restaurante-${restId}`);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 150);
      return;
    }
    if (hash === 'recetas') {
      switchTab('gastronomia', false);
      if (typeof setGastroFilter === 'function') setGastroFilter('recetas', false);
      return;
    }
    if (hash.startsWith('receta-')) {
      const recetaId = hash.replace(/^receta-/, '');
      switchTab('gastronomia', false);
      if (typeof setGastroFilter === 'function') setGastroFilter('recetas', false);
      setTimeout(() => {
        if (typeof openRecetaModal === 'function') {
          openRecetaModal(recetaId);
        } else {
          const el = document.getElementById(`receta-${recetaId}`);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 150);
      return;
    }
  }

  // 2. Rutas limpias (/actividades/, /diccionario/, /fiestas/, /gastronomia/, /info/)
  if (path.includes('/actividades')) {
    switchTab('actividades', false);
  } else if (path.includes('/diccionario')) {
    currentTradicionFilter = 'diccionario';
    switchTab('tradiciones', false);
    if (typeof setTradicionFilter === 'function') setTradicionFilter('diccionario', false);
  } else if (path.includes('/fiestas') || path.includes('/tradiciones')) {
    currentTradicionFilter = 'fiestas';
    switchTab('tradiciones', false);
    if (typeof setTradicionFilter === 'function') setTradicionFilter('fiestas', false);
  } else if (path.includes('/recetas')) {
    switchTab('gastronomia', false);
    if (typeof setGastroFilter === 'function') setGastroFilter('recetas', false);
  } else if (path.includes('/gastronomia') || /\/carta\/?$/i.test(path)) {
    switchTab('gastronomia', false);
    if (typeof setGastroFilter === 'function') setGastroFilter('todos', false);
  } else if (path.includes('/info') || path.includes('/guia')) {
    switchTab('info', false);
  } else {
    switchTab('monumentos', false);
  }
}

// =============================================================================
// PARSER CSV Y CARGA EN VIVO DESDE GOOGLE SHEETS (AGENDA + DICCIONARIO + RECETAS)
// =============================================================================

function parseCsvRows(text) {
  const rows = [];
  if (!text) return rows;
  const cleanText = text.replace(/^\uFEFF/, '');
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < cleanText.length; i++) {
    const ch = cleanText[i];
    const next = cleanText[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(field.trim());
        field = '';
      } else if (ch === '\r' && next === '\n') {
        row.push(field.trim());
        rows.push(row);
        row = [];
        field = '';
        i++;
      } else if (ch === '\n' || ch === '\r') {
        row.push(field.trim());
        rows.push(row);
        row = [];
        field = '';
      } else {
        field += ch;
      }
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    rows.push(row);
  }
  return rows.filter(r => r.some(cell => cell !== ''));
}

function parseEventDate(rawDate) {
  const s = String(rawDate || '').trim();
  if (!s) return null;

  // YYYY-MM-DD (con o sin hora al final)
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));

  // DD/MM/YYYY o DD-MM-YYYY
  m = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})/);
  if (m) {
    const year = m[3].length === 2 ? 2000 + Number(m[3]) : Number(m[3]);
    return new Date(year, Number(m[2]) - 1, Number(m[1]));
  }

  const parsed = new Date(s);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
}

function getEventField(ev, field) {
  if (!ev) return '';
  if (currentLang === 'fr' && ev[`${field}_fr`]) return ev[`${field}_fr`];
  if (currentLang === 'en' && ev[`${field}_en`]) return ev[`${field}_en`];
  return ev[field] || '';
}

function formatEventDateShort(dateObj) {
  if (!dateObj) return '';
  const locale = currentLang === 'fr' ? 'fr-FR' : (currentLang === 'en' ? 'en-GB' : 'es-ES');
  return dateObj.toLocaleDateString(locale, { day: 'numeric', month: 'short' });
}

function resolveEventPosterUrl(rawUrl) {
  const u = String(rawUrl || '').trim();
  if (!u) return '';
  // Convierte enlaces de Google Drive /file/d/ID/view en enlace directo de imagen
  const driveMatch = u.match(/drive\.google\.com\/file\/d\/([^\/?#]+)/i) || u.match(/[?&]id=([^&]+)/i);
  if (driveMatch && driveMatch[1]) {
    return `https://lh3.googleusercontent.com/d/${driveMatch[1]}=w1200`;
  }
  return u;
}

/**
 * Busca una URL CSV de Google Sheets dentro de ORCE_CONFIG (por claves exactas o patrón).
 */
function findUrlInOrceConfig(exactKeys, keyPattern) {
  if (typeof ORCE_CONFIG === 'undefined' || !ORCE_CONFIG || typeof ORCE_CONFIG !== 'object') return '';
  for (const k of exactKeys) {
    const val = ORCE_CONFIG[k];
    if (typeof val === 'string' && /^https?:\/\//i.test(val.trim())) return val.trim();
  }
  if (ORCE_CONFIG.sheets && typeof ORCE_CONFIG.sheets === 'object') {
    for (const k of exactKeys) {
      const val = ORCE_CONFIG.sheets[k];
      if (typeof val === 'string' && /^https?:\/\//i.test(val.trim())) return val.trim();
    }
  }
  if (keyPattern) {
    for (const [k, val] of Object.entries(ORCE_CONFIG)) {
      if (keyPattern.test(k) && typeof val === 'string' && /^https?:\/\//i.test(val.trim())) {
        return val.trim();
      }
    }
  }
  return '';
}

/**
 * Normaliza una entrada del diccionario para asegurar que siempre tenga es/fr/en.
 */
function normalizeDictEntry(item) {
  if (!item || !item.palabra) return null;
  const defEs = (item.es && item.es.significado) || item.definicion || item.significado || '';
  if (!defEs) return null;
  const defFr = (item.fr && item.fr.significado) || item.definicion_fr || item.fr_def || defEs;
  const defEn = (item.en && item.en.significado) || item.definicion_en || item.en_def || defEs;
  return {
    palabra: String(item.palabra).trim(),
    es: { significado: String(defEs).trim() },
    fr: { significado: String(defFr).trim() },
    en: { significado: String(defEn).trim() }
  };
}

async function loadAgendaFromSheets() {
  const DEFAULT_AGENDA_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRQsgRk0O34OeDoI3yzsmzrpYjg9e_x0PMp7JsXP_nI4FX1KQmoMmxzNFGSYemj_mbYxCNpzCxfzFgn/pub?output=csv';
  const url = findUrlInOrceConfig(
    ['agendaCsvUrl', 'agendaUrl', 'AGENDA_CSV_URL', 'sheetCsvUrl', 'eventsCsvUrl', 'calendarioCsvUrl'],
    /agenda|event|calend/i
  )
    || (typeof AGENDA_CSV_URL !== 'undefined' && AGENDA_CSV_URL)
    || (typeof SHEET_CSV_URL !== 'undefined' && SHEET_CSV_URL)
    || (typeof GOOGLE_SHEET_CSV_URL !== 'undefined' && GOOGLE_SHEET_CSV_URL)
    || (typeof GOOGLE_SHEETS_CSV_URL !== 'undefined' && GOOGLE_SHEETS_CSV_URL)
    || (typeof EVENTS_CSV_URL !== 'undefined' && EVENTS_CSV_URL)
    || DEFAULT_AGENDA_CSV_URL;

  try {
    const response = await fetch(url, { cache: 'no-cache' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const csv = await response.text();
    if (/^\s*<!doctype html|^\s*<html/i.test(csv)) throw new Error('HTML response');
    const rows = parseCsvRows(csv);
    if (rows.length < 2) {
      agendaEvents = [];
      agendaLoaded = true;
      renderUpcomingBanner();
      if (typeof renderActividades === 'function') renderActividades();
      return;
    }

    const headers = rows[0].map(h => normalizeText(h));
    const idxExactOrIncludes = (exactNames, partialNames) => {
      const exact = headers.findIndex(h => exactNames.includes(h));
      if (exact >= 0) return exact;
      return headers.findIndex(h => partialNames.some(n => h.includes(n)));
    };

    const iFecha = idxExactOrIncludes(['fecha', 'date', 'dia'], ['fecha', 'date', 'dia']);
    const iHora = idxExactOrIncludes(['hora', 'time'], ['hora', 'time']);
    const iTitulo = idxExactOrIncludes(['titulo', 'evento', 'nombre', 'title'], ['titulo', 'evento', 'title']);
    const iLugar = idxExactOrIncludes(['lugar', 'ubicacion', 'sitio', 'place'], ['lugar', 'ubicacion', 'place']);
    const iDesc = idxExactOrIncludes(['descripcion', 'detalle', 'desc', 'info'], ['descripcion', 'detalle']);
    const iCartel = idxExactOrIncludes(['cartel', 'imagen', 'foto', 'poster', 'url'], ['cartel', 'imagen', 'poster']);
    const iCat = idxExactOrIncludes(['categoria', 'tipo', 'category'], ['categoria', 'tipo', 'category']);
    const iTituloFr = headers.findIndex(h => h === 'titulo_fr' || h === 'title_fr');
    const iTituloEn = headers.findIndex(h => h === 'titulo_en' || h === 'title_en');
    const iDescFr = headers.findIndex(h => h === 'descripcion_fr' || h === 'desc_fr');
    const iDescEn = headers.findIndex(h => h === 'descripcion_en' || h === 'desc_en');

    const parsed = [];
    for (let r = 1; r < rows.length; r++) {
      const cols = rows[r];
      const titulo = iTitulo >= 0 ? cols[iTitulo] : cols[1];
      const rawFecha = iFecha >= 0 ? cols[iFecha] : cols[0];
      if (!titulo && !rawFecha) continue;

      const dateObj = parseEventDate(rawFecha);
      parsed.push({
        id: `ev-${r}`,
        fechaRaw: rawFecha || '',
        dateObj,
        hora: iHora >= 0 ? (cols[iHora] || '') : '',
        titulo: titulo || '',
        titulo_fr: iTituloFr >= 0 ? (cols[iTituloFr] || '') : '',
        titulo_en: iTituloEn >= 0 ? (cols[iTituloEn] || '') : '',
        lugar: iLugar >= 0 ? (cols[iLugar] || '') : '',
        descripcion: iDesc >= 0 ? (cols[iDesc] || '') : '',
        descripcion_fr: iDescFr >= 0 ? (cols[iDescFr] || '') : '',
        descripcion_en: iDescEn >= 0 ? (cols[iDescEn] || '') : '',
        cartel: iCartel >= 0 ? resolveEventPosterUrl(cols[iCartel]) : '',
        categoria: iCat >= 0 ? (cols[iCat] || '') : ''
      });
    }

    // Ordenar cronológicamente (por fecha y hora si coinciden en el mismo día)
    parsed.sort((a, b) => {
      if (a.dateObj && b.dateObj) {
        const diff = a.dateObj.getTime() - b.dateObj.getTime();
        if (diff !== 0) return diff;
        return String(a.hora || '').localeCompare(String(b.hora || ''), 'es');
      }
      if (a.dateObj) return -1;
      if (b.dateObj) return 1;
      return 0;
    });

    agendaEvents = parsed;
    agendaLoaded = true;
    agendaError = false;
  } catch (err) {
    agendaError = true;
    agendaLoaded = true;
  }

  renderUpcomingBanner();
  if (typeof renderActividades === 'function') renderActividades();
}

function openUpcomingEventInCalendar(dateKey) {
  switchTab('actividades', true);
  setTimeout(() => {
    if (typeof focusCalendarDate === 'function') {
      focusCalendarDate(dateKey);
    } else {
      const el = document.getElementById('agenda-section');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  }, 120);
}

function renderUpcomingBanner() {
  const container = document.getElementById('upcoming-banner');
  if (!container) return;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcomingEvents = agendaEvents.filter(ev => ev.dateObj && ev.dateObj.getTime() >= today.getTime());
  if (upcomingEvents.length === 0) {
    container.classList.add('hidden');
    container.innerHTML = '';
    return;
  }

  const firstEvent = upcomingEvents[0];
  const targetTime = firstEvent.dateObj.getTime();
  const sameDayEvents = upcomingEvents.filter(ev => ev.dateObj.getTime() === targetTime);
  const extraCount = sameDayEvents.length - 1;
  const diffDays = Math.round((targetTime - today.getTime()) / 86400000);

  const y = firstEvent.dateObj.getFullYear();
  const m = String(firstEvent.dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(firstEvent.dateObj.getDate()).padStart(2, '0');
  const targetDateKey = `${y}-${m}-${d}`;

  const badgeText = diffDays === 0
    ? (currentLang === 'fr' ? 'Aujourd’hui à Orce' : (currentLang === 'en' ? 'Today in Orce' : 'Qué hacer hoy en Orce'))
    : (diffDays === 1
      ? (currentLang === 'fr' ? 'Demain à Orce' : (currentLang === 'en' ? 'Tomorrow in Orce' : 'Mañana en Orce'))
      : (currentLang === 'fr' ? 'Prochain événement' : (currentLang === 'en' ? 'Next event' : 'Próximo evento')));

  const btnText = currentLang === 'fr' ? 'Voir agenda' : (currentLang === 'en' ? 'View agenda' : 'Ver agenda');
  const eventTitle = getEventField(firstEvent, 'titulo');

  container.classList.remove('hidden');
  container.innerHTML = `
    <div onclick="openUpcomingEventInCalendar('${targetDateKey}')" role="button" tabindex="0" class="cursor-pointer bg-gradient-to-r from-terracota via-[#9A583E] to-olivo text-white rounded-2xl px-4 py-3 shadow-sm border border-white/15 flex items-center justify-between gap-3 transition hover:brightness-105 active:scale-[0.99]">
      <div class="min-w-0 flex-1">
        <div class="flex flex-wrap items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-100">
          <span>✨ ${badgeText}</span>
          <span>·</span>
          <span>${formatEventDateShort(firstEvent.dateObj)}${firstEvent.hora ? ` · ${escapeHtml(firstEvent.hora)}` : ''}</span>
        </div>
        <p class="font-serif font-bold text-sm sm:text-base leading-snug truncate mt-0.5">
          ${escapeHtml(eventTitle)}${extraCount > 0 ? ` <span class="font-sans text-xs font-bold text-amber-200">(+${extraCount})</span>` : ''}
        </p>
      </div>
      <span class="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold shrink-0 transition">
        ${btnText}
      </span>
    </div>
  `;
}

async function loadDiccionarioFromSheets() {
  const url = findUrlInOrceConfig(
    ['diccionarioCsvUrl', 'diccionarioUrl', 'DICCIONARIO_CSV_URL', 'dictCsvUrl', 'diccionarioSheetUrl', 'diccionario'],
    /dicc|dict|vocab/i
  )
    || (typeof DICCIONARIO_CSV_URL !== 'undefined' && DICCIONARIO_CSV_URL)
    || (typeof DICCIONARIO_SHEET_URL !== 'undefined' && DICCIONARIO_SHEET_URL)
    || (typeof DICT_CSV_URL !== 'undefined' && DICT_CSV_URL)
    || '';

  if (!url) return;

  try {
    const response = await fetch(url, { cache: 'no-cache' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const csv = await response.text();
    if (/^\s*<!doctype html|^\s*<html/i.test(csv)) return;

    const rows = parseCsvRows(csv);
    if (rows.length < 2) return;

    const headers = rows[0].map(h => normalizeText(h));
    const iPalabra = headers.findIndex(h => h.includes('palabra') || h.includes('expresion') || h.includes('termino') || h.includes('word'));
    const iDef = headers.findIndex(h => h === 'definicion' || h === 'significado' || h.includes('definicion') || h.includes('significado') || h.includes('meaning'));
    const iFr = headers.findIndex(h => h === 'fr' || h === 'definicion_fr' || h === 'significado_fr' || h.includes('frances'));
    const iEn = headers.findIndex(h => h === 'en' || h === 'definicion_en' || h === 'significado_en' || h.includes('ingles'));

    const loaded = [];
    for (let r = 1; r < rows.length; r++) {
      const cols = rows[r];
      const palabra = (iPalabra >= 0 ? cols[iPalabra] : cols[0]) || '';
      const defEs = (iDef >= 0 ? cols[iDef] : cols[1]) || '';
      if (!palabra || !defEs) continue;

      const defFr = iFr >= 0 && cols[iFr] ? cols[iFr] : defEs;
      const defEn = iEn >= 0 && cols[iEn] ? cols[iEn] : defEs;
      loaded.push({
        palabra: palabra.trim(),
        es: { significado: defEs.trim() },
        fr: { significado: defFr.trim() },
        en: { significado: defEn.trim() }
      });
    }

    if (loaded.length > 0) {
      loaded.sort((a, b) => a.palabra.localeCompare(b.palabra, 'es', { sensitivity: 'base' }));
      diccionarioItems = loaded;
      if (typeof renderTradiciones === 'function') renderTradiciones();
    }
  } catch (e) {
    // Mantiene el respaldo local de DICCIONARIO_DATA sin errores
  }
}

/**
 * Extrae el ID de vídeo de cualquier enlace de YouTube (watch, youtu.be, shorts, embed o ID directo).
 */
function extractYouTubeId(rawUrl) {
  const s = String(rawUrl || '').trim();
  if (!s) return '';
  if (/^[a-zA-Z0-9_-]{11}$/.test(s)) return s;
  const patterns = [
    /(?:youtube\.com\/watch\?.*v=)([a-zA-Z0-9_-]{11})/i,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/i,
    /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/i,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/i
  ];
  for (const rx of patterns) {
    const m = s.match(rx);
    if (m && m[1]) return m[1];
  }
  return '';
}

/**
 * Resuelve enlaces de PDF (rutas locales en pdfs/, URLs directas o enlaces de Google Drive).
 */
function resolvePdfUrl(rawUrl) {
  const s = String(rawUrl || '').trim();
  if (!s) return '';
  const driveMatch = s.match(/drive\.google\.com\/file\/d\/([^\/?#]+)/i) || s.match(/drive\.google\.com\/open\?id=([^&]+)/i);
  if (driveMatch && driveMatch[1]) {
    return `https://drive.google.com/file/d/${driveMatch[1]}/view`;
  }
  return resolvePhotoPath(s);
}

/**
 * Divide una celda de lista (ingredientes o pasos) separada por "|" o saltos de línea.
 */
function splitSheetList(rawValue) {
  if (Array.isArray(rawValue)) return rawValue.map(v => String(v || '').trim()).filter(Boolean);
  const s = String(rawValue || '').trim();
  if (!s) return [];
  const sep = s.includes('|') ? '|' : /\r?\n/;
  return s.split(sep).map(item => item.trim()).filter(Boolean);
}

/**
 * Carga las recetas tradicionales en vivo desde Google Sheets (sin tocar código al añadir nuevas).
 */
async function loadRecetasFromSheets() {
  const DEFAULT_RECETAS_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRQsgRk0O34OeDoI3yzsmzrpYjg9e_x0PMp7JsXP_nI4FX1KQmoMmxzNFGSYemj_mbYxCNpzCxfzFgn/pub?gid=276328568&single=true&output=csv';
  const url = findUrlInOrceConfig(
    ['recetasCsvUrl', 'recetasUrl', 'RECETAS_CSV_URL', 'recetasSheetUrl', 'recetas'],
    /recet/i
  )
    || (typeof RECETAS_CSV_URL !== 'undefined' && RECETAS_CSV_URL)
    || (typeof RECETAS_SHEET_URL !== 'undefined' && RECETAS_SHEET_URL)
    || DEFAULT_RECETAS_CSV_URL;

  if (!url) {
    recetasLoaded = true;
    return;
  }

  try {
    const response = await fetch(url, { cache: 'no-cache' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const csv = await response.text();
    if (/^\s*<!doctype html|^\s*<html/i.test(csv)) return;

    const rows = parseCsvRows(csv);
    if (rows.length < 2) {
      recetasLoaded = true;
      return;
    }

    const headers = rows[0].map(h => normalizeText(h));
    const findCol = (exactList, partialList = []) => {
      const exact = headers.findIndex(h => exactList.includes(h));
      if (exact >= 0) return exact;
      return headers.findIndex(h => partialList.some(p => h.includes(p)));
    };

    const iId = findCol(['id', 'slug']);
    const iNombre = findCol(['nombre', 'titulo', 'receta'], ['nombre', 'titulo', 'receta']);
    const iDesc = findCol(['descripcion', 'resumen', 'intro'], ['descripcion', 'resumen']);
    const iYoutube = findCol(['youtube', 'video', 'youtube_url', 'enlace_youtube'], ['youtube', 'video']);
    const iPdf = findCol(['pdf', 'pdf_url', 'enlace_pdf', 'ficha_pdf'], ['pdf']);
    const iFoto = findCol(['foto', 'imagen', 'miniatura'], ['foto', 'imagen']);
    const iCat = findCol(['categoria', 'tipo'], ['categ', 'tipo']);
    const iAutor = findCol(['autor', 'cocinero', 'cocinera', 'quien'], ['autor', 'cocin']);
    const iTiempo = findCol(['tiempo', 'duracion'], ['tiempo', 'durac']);
    const iRaciones = findCol(['raciones', 'personas', 'comensales'], ['racion', 'person']);
    const iDificultad = findCol(['dificultad', 'nivel'], ['dificult']);
    const iIngredientes = findCol(['ingredientes'], ['ingred']);
    const iPasos = findCol(['pasos', 'elaboracion', 'preparacion'], ['pasos', 'elabora', 'prepara']);
    const iDisp = findCol(['disponible', 'publicado', 'visible', 'activo'], ['dispon', 'public', 'visib']);
    const iNombreFr = findCol(['nombre_fr', 'titulo_fr']);
    const iNombreEn = findCol(['nombre_en', 'titulo_en']);
    const iDescFr = findCol(['descripcion_fr', 'resumen_fr']);
    const iDescEn = findCol(['descripcion_en', 'resumen_en']);

    const loaded = [];
    for (let r = 1; r < rows.length; r++) {
      const cols = rows[r];
      const nombre = ((iNombre >= 0 ? cols[iNombre] : cols[0]) || '').trim();
      if (!nombre) continue;

      if (iDisp >= 0) {
        const disp = normalizeText(cols[iDisp] || '');
        if (['no', 'false', '0', 'oculto', 'oculta', 'borrador', 'off', 'x'].includes(disp)) {
          continue;
        }
      }

      const rawId = iId >= 0 ? (cols[iId] || '').trim() : '';
      const slug = rawId || normalizeText(nombre).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `receta-${r}`;
      const descEs = ((iDesc >= 0 ? cols[iDesc] : cols[1]) || '').trim();
      const youtubeRaw = iYoutube >= 0 ? (cols[iYoutube] || '').trim() : '';
      const youtubeId = extractYouTubeId(youtubeRaw);
      const pdfRaw = iPdf >= 0 ? (cols[iPdf] || '').trim() : '';
      const fotoRaw = iFoto >= 0 ? (cols[iFoto] || '').trim() : '';

      loaded.push({
        id: slug,
        titulo: nombre,
        es: {
          titulo: nombre,
          descripcion: descEs
        },
        fr: {
          titulo: (iNombreFr >= 0 && cols[iNombreFr]) ? cols[iNombreFr].trim() : nombre,
          descripcion: (iDescFr >= 0 && cols[iDescFr]) ? cols[iDescFr].trim() : descEs
        },
        en: {
          titulo: (iNombreEn >= 0 && cols[iNombreEn]) ? cols[iNombreEn].trim() : nombre,
          descripcion: (iDescEn >= 0 && cols[iDescEn]) ? cols[iDescEn].trim() : descEs
        },
        youtubeUrl: youtubeRaw,
        youtubeId,
        pdfUrl: resolvePdfUrl(pdfRaw),
        foto: fotoRaw,
        categoria: iCat >= 0 ? (cols[iCat] || '').trim() : '',
        autor: iAutor >= 0 ? (cols[iAutor] || '').trim() : '',
        tiempo: iTiempo >= 0 ? (cols[iTiempo] || '').trim() : '',
        raciones: iRaciones >= 0 ? (cols[iRaciones] || '').trim() : '',
        dificultad: iDificultad >= 0 ? (cols[iDificultad] || '').trim() : '',
        ingredientes: iIngredientes >= 0 ? splitSheetList(cols[iIngredientes]) : [],
        pasos: iPasos >= 0 ? splitSheetList(cols[iPasos]) : []
      });
    }

    if (loaded.length > 0) {
      recetasItems = loaded;
    }
    recetasLoaded = true;
    if (typeof renderGastronomia === 'function') renderGastronomia();
  } catch (e) {
    recetasLoaded = true;
  }
}

// =============================================================================
// MODAL DE MAPA INTERACTIVO INTEGRADO ("CÓMO LLEGAR")
// =============================================================================

function getDistanceMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const toRad = d => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2
    + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatDistance(meters) {
  if (!Number.isFinite(meters)) return '';
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(1).replace('.', ',')} km`;
}

function openRouteMapModal(dest) {
  if (!dest || !Array.isArray(dest.coords)) {
    if (dest && dest.mapsUrl) window.open(dest.mapsUrl, '_blank', 'noopener');
    return;
  }

  const modal = document.getElementById('route-map-modal');
  const titleEl = document.getElementById('route-map-title');
  const kickerEl = document.getElementById('route-map-kicker');
  if (!modal) return;

  routeMapState.dest = dest;
  routeMapState.mode = 'walking';
  if (titleEl) titleEl.textContent = dest.titulo || dest.nombre || 'Orce';
  if (kickerEl) {
    kickerEl.textContent = currentLang === 'fr'
      ? 'Carte et itinéraire à Orce'
      : (currentLang === 'en' ? 'Map & route in Orce' : 'Mapa y ruta en Orce');
  }

  modal.classList.remove('hidden');
  modal.classList.add('flex');
  document.body.style.overflow = 'hidden';

  updateRouteModeButtons();
  initOrUpdateEmbeddedMap();
  requestUserLocationForRoute();
}

function closeRouteMapModal(event) {
  if (event && event.target && event.currentTarget && event.target !== event.currentTarget) return;
  const modal = document.getElementById('route-map-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
  if (routeMapState.watchId !== null && navigator.geolocation) {
    navigator.geolocation.clearWatch(routeMapState.watchId);
    routeMapState.watchId = null;
  }
  document.body.style.overflow = '';
}

function updateRouteModeButtons() {
  const walkBtn = document.getElementById('route-mode-walk');
  const driveBtn = document.getElementById('route-mode-drive');
  if (!walkBtn || !driveBtn) return;

  const isWalk = routeMapState.mode === 'walking';
  walkBtn.className = isWalk
    ? 'px-2.5 py-1.5 rounded-lg bg-olivo text-white text-xs font-bold inline-flex items-center gap-1 transition'
    : 'px-2.5 py-1.5 rounded-lg text-stone-600 hover:text-pizarra text-xs font-semibold inline-flex items-center gap-1 transition';
  driveBtn.className = !isWalk
    ? 'px-2.5 py-1.5 rounded-lg bg-olivo text-white text-xs font-bold inline-flex items-center gap-1 transition'
    : 'px-2.5 py-1.5 rounded-lg text-stone-600 hover:text-pizarra text-xs font-semibold inline-flex items-center gap-1 transition';
}

function setRouteMode(mode) {
  routeMapState.mode = mode === 'driving' ? 'driving' : 'walking';
  updateRouteModeButtons();
  drawEmbeddedRoute();
}

function applyRouteTileLayer() {
  if (!routeMapState.map || typeof L === 'undefined') return;
  if (routeMapState.tileLayer) {
    routeMapState.map.removeLayer(routeMapState.tileLayer);
  }
  const isSat = routeMapState.style === 'satellite';
  const tileUrl = isSat
    ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
    : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
  const attribution = isSat ? '© Esri' : '© OpenStreetMap';

  routeMapState.tileLayer = L.tileLayer(tileUrl, { maxZoom: 19, attribution }).addTo(routeMapState.map);
  const styleBtn = document.getElementById('route-style-btn');
  if (styleBtn) {
    styleBtn.textContent = isSat ? '🗺️ Mapa' : '🛰️ Satélite';
  }
}

function toggleRouteMapStyle() {
  routeMapState.style = routeMapState.style === 'satellite' ? 'street' : 'satellite';
  applyRouteTileLayer();
}

function initOrUpdateEmbeddedMap() {
  if (typeof L === 'undefined' || !routeMapState.dest) return;
  const mapEl = document.getElementById('embedded-route-map');
  if (!mapEl) return;

  const coords = routeMapState.dest.coords;

  if (!routeMapState.map) {
    routeMapState.map = L.map(mapEl, { zoomControl: true }).setView(coords, 16);
    applyRouteTileLayer();
  } else {
    routeMapState.map.setView(coords, 16);
  }

  if (routeMapState.destMarker) {
    routeMapState.map.removeLayer(routeMapState.destMarker);
  }

  const destIcon = L.divIcon({
    className: '',
    html: '<div class="dest-pin-badge">📍</div>',
    iconSize: [32, 32],
    iconAnchor: [16, 16]
  });
  routeMapState.destMarker = L.marker(coords, { icon: destIcon }).addTo(routeMapState.map);

  setTimeout(() => {
    if (routeMapState.map) routeMapState.map.invalidateSize();
  }, 120);

  renderRouteMapFooter(null);
}

function requestUserLocationForRoute() {
  const badgeWrap = document.getElementById('route-signal-badge');
  const badgeText = badgeWrap ? badgeWrap.querySelector('span') : null;

  if (!navigator.geolocation) {
    renderRouteMapFooter(null);
    return;
  }

  if (badgeWrap && badgeText) {
    badgeWrap.classList.remove('hidden');
    badgeText.textContent = currentLang === 'fr'
      ? 'Localisation GPS…'
      : (currentLang === 'en' ? 'Locating GPS…' : 'Buscando tu ubicación…');
  }

  navigator.geolocation.getCurrentPosition(
    pos => {
      routeMapState.userCoords = [pos.coords.latitude, pos.coords.longitude];
      if (badgeWrap) badgeWrap.classList.add('hidden');
      updateUserMarkerOnRouteMap();
      drawEmbeddedRoute();
    },
    () => {
      if (badgeWrap && badgeText) {
        badgeText.textContent = currentLang === 'fr'
          ? 'GPS désactivé · Vue destination'
          : (currentLang === 'en' ? 'GPS unavailable · Destination view' : 'Sin GPS · Mostrando destino');
      }
      renderRouteMapFooter(null);
    },
    { enableHighAccuracy: true, timeout: 8000, maximumAge: 15000 }
  );
}

function updateUserMarkerOnRouteMap() {
  if (!routeMapState.map || !routeMapState.userCoords || typeof L === 'undefined') return;
  if (routeMapState.userMarker) {
    routeMapState.userMarker.setLatLng(routeMapState.userCoords);
  } else {
    const userIcon = L.divIcon({
      className: '',
      html: '<div class="user-pulse-dot"></div>',
      iconSize: [16, 16],
      iconAnchor: [8, 8]
    });
    routeMapState.userMarker = L.marker(routeMapState.userCoords, { icon: userIcon }).addTo(routeMapState.map);
  }
}

async function drawEmbeddedRoute() {
  if (!routeMapState.map || !routeMapState.dest || !routeMapState.userCoords) return;

  if (routeMapState.routeLayer) {
    routeMapState.map.removeLayer(routeMapState.routeLayer);
    routeMapState.routeLayer = null;
  }

  const [uLat, uLng] = routeMapState.userCoords;
  const [dLat, dLng] = routeMapState.dest.coords;
  const profile = routeMapState.mode === 'driving' ? 'driving' : 'foot';

  try {
    const osrmUrl = `https://router.project-osrm.org/route/v1/${profile}/${uLng},${uLat};${dLng},${dLat}?overview=full&geometries=geojson`;
    const res = await fetch(osrmUrl);
    if (!res.ok) throw new Error('OSRM error');
    const data = await res.json();
    const route = data.routes && data.routes[0];
    if (!route) throw new Error('No route');

    const latLngs = route.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
    routeMapState.routeLayer = L.polyline(latLngs, {
      color: '#B85D3B',
      weight: 5,
      opacity: 0.9
    }).addTo(routeMapState.map);

    routeMapState.map.fitBounds(routeMapState.routeLayer.getBounds(), { padding: [36, 36] });
    renderRouteMapFooter({ distance: route.distance, duration: route.duration });
  } catch (e) {
    // Respaldo offline o sin OSRM: línea discontinua directa
    routeMapState.routeLayer = L.polyline([routeMapState.userCoords, routeMapState.dest.coords], {
      color: '#B85D3B',
      weight: 4,
      dashArray: '8, 8',
      opacity: 0.85
    }).addTo(routeMapState.map);

    const straightDist = getDistanceMeters(uLat, uLng, dLat, dLng);
    routeMapState.map.fitBounds(routeMapState.routeLayer.getBounds(), { padding: [36, 36] });
    renderRouteMapFooter({ distance: straightDist, duration: null });
  }
}

function recenterEmbeddedRoute() {
  if (!routeMapState.map || !routeMapState.dest) return;
  if (routeMapState.routeLayer) {
    routeMapState.map.fitBounds(routeMapState.routeLayer.getBounds(), { padding: [36, 36] });
  } else {
    routeMapState.map.setView(routeMapState.dest.coords, 16);
  }
}

function renderRouteMapFooter(routeInfo) {
  const footer = document.getElementById('route-map-footer');
  if (!footer || !routeMapState.dest) return;

  const dest = routeMapState.dest;
  const gmapsUrl = dest.mapsUrl
    || `https://www.google.com/maps/dir/?api=1&destination=${dest.coords[0]},${dest.coords[1]}&travelmode=${routeMapState.mode}`;

  let summaryHtml = '';
  if (routeInfo && Number.isFinite(routeInfo.distance)) {
    const distLabel = formatDistance(routeInfo.distance);
    const minLabel = routeInfo.duration ? ` · ~${Math.max(1, Math.round(routeInfo.duration / 60))} min` : '';
    summaryHtml = `
      <div class="flex items-center justify-between bg-piedra rounded-2xl px-3.5 py-2.5 border border-stone-200/80 text-xs">
        <span class="font-semibold text-stone-600">${routeMapState.mode === 'driving' ? '🚗' : '🚶'} ${escapeHtml(dest.titulo || dest.nombre || '')}</span>
        <span class="font-bold text-terracota whitespace-nowrap">${distLabel}${minLabel}</span>
      </div>
    `;
  }

  const openGmapsLabel = currentLang === 'fr'
    ? 'Ouvrir dans Google Maps'
    : (currentLang === 'en' ? 'Open in Google Maps' : 'Abrir en Google Maps');

  footer.innerHTML = `
    ${summaryHtml}
    <a href="${escapeAttr(gmapsUrl)}" target="_blank" rel="noopener" class="w-full py-3 px-4 rounded-2xl bg-terracota hover:bg-amber-800 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-xs transition">
      <span>🧭</span>
      <span>${openGmapsLabel}</span>
    </a>
  `;
}

// =============================================================================
// PWA: INSTALACIÓN, BANNER MÓVIL Y SERVICE WORKER
// =============================================================================

function isStandaloneMode() {
  return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

function isIosDevice() {
  return /iphone|ipad|ipod/i.test(window.navigator.userAgent || '');
}

function isInAppBrowser() {
  return /instagram|fban|fbav|whatsapp/i.test(window.navigator.userAgent || '');
}

function renderPwaBanner() {
  const box = document.getElementById('pwa-install-banner');
  if (!box) return;

  if (isStandaloneMode()) {
    try { localStorage.setItem(PWA_INSTALLED_KEY, '1'); } catch (e) {}
    box.classList.add('hidden');
    box.innerHTML = '';
    return;
  }

  const dismissed = (() => {
    try { return localStorage.getItem(PWA_DISMISSED_KEY) === '1'; } catch (e) { return false; }
  })();
  const installed = (() => {
    try { return localStorage.getItem(PWA_INSTALLED_KEY) === '1'; } catch (e) { return false; }
  })();

  const canShow = !dismissed && !installed && (Boolean(deferredInstallPrompt) || isIosDevice());
  if (!canShow) {
    box.classList.add('hidden');
    box.innerHTML = '';
    return;
  }

  const title = currentLang === 'fr'
    ? 'Installez Descubre Orce'
    : (currentLang === 'en' ? 'Install Descubre Orce' : 'Instala Descubre Orce');
  const subtitle = currentLang === 'fr'
    ? 'Fonctionne même hors connexion'
    : (currentLang === 'en' ? 'Works even offline' : 'Funciona incluso sin cobertura');
  const btnLabel = currentLang === 'fr'
    ? 'Installer'
    : (currentLang === 'en' ? 'Install' : 'Añadir a inicio');

  box.classList.remove('hidden');
  box.innerHTML = `
    <div class="bg-white border border-stone-200/90 rounded-2xl px-3.5 py-2.5 shadow-xs flex items-center justify-between gap-2.5">
      <div class="min-w-0 flex-1">
        <p class="text-xs font-bold text-pizarra truncate">📲 ${title}</p>
        <p class="text-[11px] text-stone-500 truncate">${subtitle}</p>
      </div>
      <div class="flex items-center gap-1.5 shrink-0">
        <button type="button" onclick="triggerPwaInstall()" class="px-3 py-1.5 rounded-xl bg-terracota text-white text-xs font-bold hover:bg-amber-800 transition">
          ${btnLabel}
        </button>
        <button type="button" onclick="dismissPwaBanner()" aria-label="Cerrar" class="w-7 h-7 rounded-lg text-stone-400 hover:bg-stone-100 hover:text-stone-700 flex items-center justify-center transition">
          ✕
        </button>
      </div>
    </div>
  `;
}

async function triggerPwaInstall() {
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    const { outcome } = await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    if (outcome === 'accepted') {
      try { localStorage.setItem(PWA_INSTALLED_KEY, '1'); } catch (e) {}
    }
    renderPwaBanner();
    return;
  }
  openIosInstallModal();
}

function dismissPwaBanner() {
  try { localStorage.setItem(PWA_DISMISSED_KEY, '1'); } catch (e) {}
  const box = document.getElementById('pwa-install-banner');
  if (box) {
    box.classList.add('hidden');
    box.innerHTML = '';
  }
}

function openIosInstallModal() {
  const modal = document.getElementById('ios-install-modal');
  const card = document.getElementById('ios-install-card');
  if (!modal || !card) return;

  const isInApp = isInAppBrowser();
  card.innerHTML = `
    <div class="flex items-center justify-between gap-2">
      <h3 class="font-serif font-bold text-lg text-pizarra">📲 Añadir a pantalla de inicio</h3>
      <button type="button" onclick="closeIosInstallModal()" class="w-9 h-9 rounded-full bg-stone-100 text-stone-600 flex items-center justify-center">✕</button>
    </div>
    ${isInApp ? `
      <p class="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-3">
        Si estás abriendo la guía desde Instagram o WhatsApp, pulsa primero los tres puntos (⋯) y elige <strong>Abrir en Safari / Chrome</strong>.
      </p>
    ` : ''}
    <ol class="space-y-2.5 text-sm text-stone-700">
      <li class="flex items-start gap-2.5">
        <span class="w-6 h-6 rounded-full bg-terracota/10 text-terracota font-bold text-xs flex items-center justify-center shrink-0">1</span>
        <span>Pulsa el botón <strong>Compartir</strong> (cuadrado con flecha hacia arriba) en la barra inferior de Safari.</span>
      </li>
      <li class="flex items-start gap-2.5">
        <span class="w-6 h-6 rounded-full bg-terracota/10 text-terracota font-bold text-xs flex items-center justify-center shrink-0">2</span>
        <span>Desliza y selecciona <strong>«Añadir a pantalla de inicio»</strong> y pulsa <strong>Añadir</strong>.</span>
      </li>
    </ol>
    <button type="button" onclick="closeIosInstallModal()" class="w-full py-3 rounded-2xl bg-terracota text-white text-sm font-bold">Entendido</button>
  `;

  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeIosInstallModal(event) {
  if (event && event.target && event.currentTarget && event.target !== event.currentTarget) return;
  const modal = document.getElementById('ios-install-modal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function registerServiceWorker() {
  if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === 'localhost')) {
    const swUrl = APP_BASE_PATH ? `${APP_BASE_PATH}/sw.js` : '/sw.js';
    navigator.serviceWorker.register(swUrl).catch(() => {});
  }
}

// =============================================================================
// ARRANQUE DE LA APLICACIÓN
// =============================================================================

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  try { localStorage.removeItem(PWA_INSTALLED_KEY); } catch (err) {}
  renderPwaBanner();
});

window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  try { localStorage.setItem(PWA_INSTALLED_KEY, '1'); } catch (err) {}
  renderPwaBanner();
});

window.addEventListener('popstate', handleRouteFromLocation);
window.addEventListener('hashchange', handleRouteFromLocation);
window.addEventListener('resize', applyDetailModalSizing);

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const lightbox = document.getElementById('poster-lightbox');
    if (lightbox && !lightbox.classList.contains('hidden')) {
      closePosterLightbox();
      return;
    }
    if (typeof activeCartaRestId !== 'undefined' && activeCartaRestId && typeof closeCartaModal === 'function') {
      closeCartaModal();
      return;
    }
    closeDetailModal();
    closeRouteMapModal();
    closePosterLightbox();
    closeIosInstallModal();
    if (typeof closeOrceTourModal === 'function') closeOrceTourModal();
  }
});

function initApp() {
  // Comprobación de seguridad por si falta datos.js
  if (typeof UI_TEXTS === 'undefined') {
    const alertBox = document.getElementById('missing-data-alert');
    if (alertBox) alertBox.classList.remove('hidden');
    return;
  }

  // Inicializar diccionario local y listas barajadas (orden rotatorio justo)
  if (typeof DICCIONARIO_DATA !== 'undefined' && Array.isArray(DICCIONARIO_DATA)) {
    diccionarioItems = DICCIONARIO_DATA
      .map(normalizeDictEntry)
      .filter(Boolean)
      .sort((a, b) => a.palabra.localeCompare(b.palabra, 'es', { sensitivity: 'base' }));
  }
  if (typeof RESTAURANTES_DATA !== 'undefined') shuffledRestaurantes = shuffleArray(RESTAURANTES_DATA);
  if (typeof ALOJAMIENTOS_DATA !== 'undefined') shuffledAlojamientos = shuffleArray(ALOJAMIENTOS_DATA);
  if (typeof CAFETERIAS_DATA !== 'undefined') shuffledCafeterias = shuffleArray(CAFETERIAS_DATA);
  if (typeof RECETAS_DATA !== 'undefined' && Array.isArray(RECETAS_DATA)) recetasItems = RECETAS_DATA.slice();

  // Recuperar idioma guardado
  try {
    const savedLang = localStorage.getItem('orce_lang');
    if (savedLang && ['es', 'fr', 'en'].includes(savedLang)) currentLang = savedLang;
  } catch (e) {}

  // Aplicar idioma, renderizar las 5 secciones y resolver ruta/hash inicial
  setLanguage(currentLang);
  handleRouteFromLocation();

  // Cargar datos en vivo de Google Sheets en segundo plano y registrar Service Worker
  loadAgendaFromSheets();
  loadDiccionarioFromSheets();
  loadRecetasFromSheets();
  registerServiceWorker();
}

document.addEventListener('DOMContentLoaded', initApp);
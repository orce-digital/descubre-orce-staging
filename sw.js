// =============================================================================
// DESCUBRE ORCE · SERVICE WORKER MODULAR (sw.js)
// Caché offline compatible con la estructura modular (styles.css + js/*.js),
// tanto en descubreorce.es como en repositorios de pruebas (staging).
// =============================================================================

// Sube este número (v1 -> v2, v3...) cada vez que quieras forzar refresco total
const CACHE_NAME = 'descubre-orce-modular-v4';

// Archivos esenciales del esqueleto y módulos JS (rutas relativas para funcionar en raíz y subcarpetas)
const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './datos.js',
  './manifest.json',
  './js/core.js',
  './js/monumentos.js',
  './js/actividades.js',
  './js/tradiciones.js',
  './js/gastronomia.js',
  './js/info.js'
];

// Recursos opcionales (si alguno no existe en staging, no bloquea la instalación del SW)
const OPTIONAL_ASSETS = [
  './icon-192.png',
  './icon-512.png'
];

// =============================================================================
// 1. INSTALACIÓN: PRECACHÉ DE ARCHIVOS MODULARES
// =============================================================================
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      // Cachear archivos esenciales
      await cache.addAll(CORE_ASSETS);
      // Cachear recursos opcionales sin fallar si falta alguno
      await Promise.allSettled(
        OPTIONAL_ASSETS.map((url) => cache.add(url))
      );
    }).then(() => self.skipWaiting())
  );
});

// =============================================================================
// 2. ACTIVACIÓN: LIMPIEZA DE CACHÉS ANTIGUAS (ANTERIORES A LA MODULARIZACIÓN)
// =============================================================================
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) =>
      Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME)
          .map((oldName) => caches.delete(oldName))
      )
    ).then(() => self.clients.claim())
  );
});

// =============================================================================
// 3. INTERCEPTACIÓN DE PETICIONES (ESTRATEGIAS SEGÚN TIPO DE RECURSO)
// =============================================================================
self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Solo gestionamos peticiones GET
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  const isSameOrigin = url.origin === self.location.origin;

  // A) Google Sheets (Agenda y Diccionario en vivo): Red primero, caché si estás sin cobertura
  if (url.hostname.includes('docs.google.com') || url.hostname.includes('googleusercontent.com')) {
    event.respondWith(networkFirstStrategy(request));
    return;
  }

  // B) Navegación entre páginas / rutas limpias (/monumentos/, /gastronomia/, etc.)
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.ok) {
            const clone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return networkResponse;
        })
        .catch(async () => {
          const cachedExact = await caches.match(request);
          if (cachedExact) return cachedExact;
          return caches.match('./index.html');
        })
    );
    return;
  }

  // C) Archivos propios del proyecto (JS, CSS, HTML, JSON, fotos/)
  if (isSameOrigin) {
    const isCodeOrData = /\.(?:js|css|html|json)$/i.test(url.pathname);

    if (isCodeOrData) {
      // Red primero para que tus cambios en GitHub se vean al instante; caché si no hay señal
      event.respondWith(networkFirstStrategy(request));
    } else {
      // Fotos e iconos: Caché primero (carga instantánea) con actualización en segundo plano
      event.respondWith(cacheFirstWithRefresh(request));
    }
  }
});

/**
 * Estrategia Network-First: intenta descargar la versión más reciente
 * y la guarda en caché; si no hay conexión, devuelve la copia guardada.
 */
async function networkFirstStrategy(request) {
  try {
    const networkResponse = await fetch(request);
    if (networkResponse && networkResponse.ok) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  } catch (err) {
    const cached = await caches.match(request);
    if (cached) return cached;
    return new Response('', { status: 503, statusText: 'Sin conexión' });
  }
}

/**
 * Estrategia Cache-First con guardado automático: ideal para fotos locales.
 */
async function cacheFirstWithRefresh(request) {
  const cached = await caches.match(request);
  if (cached) {
    // Refresca en segundo plano sin bloquear la pantalla
    fetch(request)
      .then((res) => {
        if (res && res.ok) {
          caches.open(CACHE_NAME).then((cache) => cache.put(request, res.clone()));
        }
      })
      .catch(() => {});
    return cached;
  }

  try {
    const networkResponse = await fetch(request);
    if (networkResponse && networkResponse.ok) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  } catch (err) {
    return new Response('', { status: 404, statusText: 'No disponible offline' });
  }
}
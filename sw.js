// =============================================================================
// SERVICE WORKER · DESCUBRE ORCE (OPCIÓN C)
// =============================================================================
// Estrategia:
//  - index.html, datos.js y Google Sheets: RED PRIMERO (ves los cambios de
//    GitHub o Sheets al instante con cobertura) y caché si estás en modo avión.
//  - fotos/ locales: CACHÉ PRIMERO (ahorra datos y abre rápido sin señal).
//  - Librerías externas (Tailwind, Leaflet, jsPDF, fuentes): sirve rápido de
//    caché y actualiza en segundo plano cuando hay internet.
// =============================================================================

const APP_CACHE = 'descubre-orce-app-v2';
const IMG_CACHE = 'descubre-orce-img-v2';
const CDN_CACHE = 'descubre-orce-cdn-v2';
const ACTIVE_CACHES = [APP_CACHE, IMG_CACHE, CDN_CACHE];

const BASE_URL = new URL('./', self.registration.scope).href;
const BASE_PATH = new URL(BASE_URL).pathname.replace(/\/+$/, '');

const CORE_ASSETS = [
  new URL('./', BASE_URL).href,
  new URL('index.html', BASE_URL).href,
  new URL('datos.js', BASE_URL).href,
  new URL('manifest.json', BASE_URL).href,
  new URL('icon-192.png', BASE_URL).href,
  new URL('icon-512.png', BASE_URL).href
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(APP_CACHE);
    await Promise.allSettled(
      CORE_ASSETS.map(async url => {
        try {
          const res = await fetch(url, { cache: 'no-store' });
          if (res && res.ok) await cache.put(url, res);
        } catch (e) {}
      })
    );
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter(k => !ACTIVE_CACHES.includes(k))
        .map(k => caches.delete(k))
    );
    await self.clients.claim();
  })());
});

async function networkFirst(request, cacheName, fallbackUrl, bypassHttpCache) {
  const cache = await caches.open(cacheName);
  try {
    const fetchOpts = bypassHttpCache ? { cache: 'no-store' } : undefined;
    const networkRes = await fetch(request, fetchOpts);
    if (networkRes && networkRes.ok) {
      cache.put(fallbackUrl || request, networkRes.clone()).catch(() => {});
    }
    return networkRes;
  } catch (e) {
    const directMatch = await cache.match(request);
    if (directMatch) return directMatch;
    if (fallbackUrl) {
      const fbMatch = await cache.match(fallbackUrl);
      if (fbMatch) return fbMatch;
    }
    throw e;
  }
}

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;
  const networkRes = await fetch(request);
  if (networkRes && (networkRes.ok || networkRes.type === 'opaque')) {
    cache.put(request, networkRes.clone()).catch(() => {});
  }
  return networkRes;
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  const networkPromise = fetch(request)
    .then(res => {
      if (res && (res.ok || res.type === 'opaque')) {
        cache.put(request, res.clone()).catch(() => {});
      }
      return res;
    })
    .catch(() => cached);
  return cached || networkPromise;
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try {
    url = new URL(req.url);
  } catch (e) {
    return;
  }

  // No interceptar cálculos de ruta GPS en tiempo real
  if (url.hostname.includes('project-osrm.org')) return;

  const isSameOrigin = url.origin === self.location.origin;

  // Nunca cachear el propio sw.js
  if (isSameOrigin && url.pathname.endsWith('/sw.js')) return;

  // Datos vivos de Google Sheets: siempre primero red, caché si no hay cobertura
  if (url.hostname.includes('docs.google.com') || url.hostname.includes('googleusercontent.com')) {
    event.respondWith(
      networkFirst(req, APP_CACHE, null, true).catch(() => caches.match(req))
    );
    return;
  }

  // Navegación entre páginas/rutas limpias: primero red, si falla usa index.html guardado
  if (req.mode === 'navigate') {
    const indexKey = new URL('index.html', BASE_URL).href;
    event.respondWith(
      networkFirst(req, APP_CACHE, indexKey, true).catch(async () => {
        const cache = await caches.open(APP_CACHE);
        return (await cache.match(indexKey)) || (await cache.match(BASE_URL));
      })
    );
    return;
  }

  // Archivos locales de la app
  if (isSameOrigin) {
    const path = url.pathname;

    // index.html y datos.js: siempre primero red (si recargas en subruta offline, sirve datos.js raíz)
    if (path.endsWith('/index.html') || path === `${BASE_PATH}/` || path === BASE_PATH) {
      const indexKey = new URL('index.html', BASE_URL).href;
      event.respondWith(networkFirst(req, APP_CACHE, indexKey, true));
      return;
    }

    if (path.endsWith('/datos.js')) {
      const datosKey = new URL('datos.js', BASE_URL).href;
      event.respondWith(networkFirst(datosKey, APP_CACHE, datosKey, true));
      return;
    }

    if (path.endsWith('/manifest.json')) {
      const manifestKey = new URL('manifest.json', BASE_URL).href;
      event.respondWith(staleWhileRevalidate(manifestKey, APP_CACHE));
      return;
    }

    // Imágenes locales de fotos/ e iconos: caché primero para ir rápido y ahorrar datos
    if (path.includes('/fotos/') || /\.(?:jpe?g|png|webp|gif|svg|ico)$/i.test(path)) {
      event.respondWith(cacheFirst(req, IMG_CACHE));
      return;
    }

    event.respondWith(networkFirst(req, APP_CACHE, null, false));
    return;
  }

  // Teselas de mapa OpenStreetMap / Esri: caché primero para seguir viendo mapas en zonas sin señal
  if (url.hostname.includes('tile.openstreetmap.org') || url.hostname.includes('arcgisonline.com')) {
    event.respondWith(cacheFirst(req, IMG_CACHE));
    return;
  }

  // Librerías externas (Tailwind, Leaflet, jsPDF, Google Fonts)
  event.respondWith(staleWhileRevalidate(req, CDN_CACHE));
});
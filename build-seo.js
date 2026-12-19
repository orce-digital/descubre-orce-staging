/**
 * build-seo.mjs — Generador SEO automático para Descubre Orce (GitHub Pages)
 * -------------------------------------------------------------------------
 * Sin dependencias externas (solo módulos nativos de Node.js).
 * Lee `index.html` como fuente única de verdad y genera en `./dist/`:
 *   - Todas las rutas limpias con HTTP 200 (sin #), incluyendo:
 *       /
 *       /monumentos/  (+ 8 páginas individuales)
 *       /actividades/
 *       /fiestas/     (+ 8 páginas individuales)
 *       /diccionario/
 *       /gastronomia/ (+ 5 páginas individuales de carta/restaurante)
 *       /recetas/     (+ 6 páginas individuales)
 *       /info/
 *   - Metadatos únicos (<title>, description, canonical, Open Graph, Twitter)
 *   - Schema.org JSON-LD específico + BreadcrumbList en cada página
 *   - HTML inicial indexable para Googlebot + hidratación instantánea de la app real
 *   - sitemap.xml y robots.txt actualizados automáticamente
 */

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT_DIR = process.cwd();
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const INDEX_PATH = path.join(ROOT_DIR, 'index.html');

// Detección automática de dominio y subruta (producción vs staging)
const ghRepo = process.env.GITHUB_REPOSITORY || '';
const isStagingRepo = ghRepo.toLowerCase().endsWith('/descubre-orce-staging');
const DEFAULT_SITE_URL = isStagingRepo
  ? 'https://orce-digital.github.io/descubre-orce-staging'
  : 'https://descubreorce.es';
const DEFAULT_BASE_PATH = isStagingRepo ? '/descubre-orce-staging' : '';

const SITE_URL = (process.env.SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, '');
const BASE_PATH = (process.env.BASE_PATH !== undefined ? process.env.BASE_PATH : DEFAULT_BASE_PATH).replace(/\/+$/, '');
const TODAY_ISO = new Date().toISOString().slice(0, 10);

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Extrae una declaración literal (`const NAME = ...;`) respetando strings,
 * templates, escapes y comentarios, para no depender de regex frágiles.
 */
function extractJsConstLiteral(source, constName) {
  const marker = `const ${constName} =`;
  const startIdx = source.indexOf(marker);
  if (startIdx === -1) {
    throw new Error(`No se encontró "${marker}" en index.html`);
  }
  let i = source.indexOf('=', startIdx) + 1;
  while (i < source.length && /\s/.test(source[i])) i++;

  const opener = source[i];
  const closer = opener === '[' ? ']' : (opener === '{' ? '}' : '');
  if (!closer) {
    throw new Error(`El valor de ${constName} no empieza por [ ni {`);
  }

  let depth = 0;
  let inSingle = false;
  let inDouble = false;
  let inTemplate = false;
  let inLineComment = false;
  let inBlockComment = false;

  for (let j = i; j < source.length; j++) {
    const ch = source[j];
    const next = source[j + 1];
    const prev = source[j - 1];

    if (inLineComment) {
      if (ch === '\n') inLineComment = false;
      continue;
    }
    if (inBlockComment) {
      if (ch === '*' && next === '/') {
        inBlockComment = false;
        j++;
      }
      continue;
    }
    if (inSingle) {
      if (ch === "'" && prev !== '\\') inSingle = false;
      continue;
    }
    if (inDouble) {
      if (ch === '"' && prev !== '\\') inDouble = false;
      continue;
    }
    if (inTemplate) {
      if (ch === '`' && prev !== '\\') inTemplate = false;
      continue;
    }

    if (ch === '/' && next === '/') {
      inLineComment = true;
      j++;
      continue;
    }
    if (ch === '/' && next === '*') {
      inBlockComment = true;
      j++;
      continue;
    }
    if (ch === "'") {
      inSingle = true;
      continue;
    }
    if (ch === '"') {
      inDouble = true;
      continue;
    }
    if (ch === '`') {
      inTemplate = true;
      continue;
    }

    if (ch === opener) depth++;
    else if (ch === closer) {
      depth--;
      if (depth === 0) {
        return source.slice(i, j + 1);
      }
    }
  }
  throw new Error(`No se encontró el cierre de ${constName} en index.html`);
}

function loadAppData(htmlSource) {
  const names = [
    'MONUMENTOS_DATA',
    'FIESTAS_DATA',
    'RECETAS_DATA',
    'DIRECTORIO_DATA',
    'RUTAS_DATA',
    'DICCIONARIO_DATA'
  ];
  const sandbox = {};
  vm.createContext(sandbox);
  for (const name of names) {
    const literal = extractJsConstLiteral(htmlSource, name);
    vm.runInContext(`this.${name} = ${literal};`, sandbox);
  }
  return sandbox;
}

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function copyIfExists(srcName, destName = srcName) {
  const src = path.join(ROOT_DIR, srcName);
  const dest = path.join(DIST_DIR, destName);
  if (fs.existsSync(src)) {
    fs.cpSync(src, dest, { recursive: true });
  }
}

function absoluteAssetUrl(relPath) {
  const clean = String(relPath || '').replace(/^\/+/, '');
  return `${SITE_URL}/${clean || 'fotos/alcazaba.jpeg'}`;
}

function renderBreadcrumbJsonLd(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`
    }))
  };
}

/**
 * Inyecta metadatos únicos, base path, ruta inicial y un bloque semántico
 * pre-renderizado legible por Googlebot antes de que JavaScript arranque.
 */
function buildPageHtml(templateHtml, page) {
  const canonicalUrl = `${SITE_URL}${page.route}`;
  const ogImage = page.image ? absoluteAssetUrl(page.image) : `${SITE_URL}/fotos/alcazaba.jpeg`;
  const baseHref = `${BASE_PATH}/`;
  const jsonLdObj = {
    '@context': 'https://schema.org',
    '@graph': page.schemaGraph || []
  };

  let out = templateHtml;

  // Etiqueta <base> para que rutas relativas (fotos/, manifest.json, sw.js) funcionen en cualquier subcarpeta
  out = out.replace(
    '<meta name="viewport" content="width=device-width, initial-scale=1.0" />',
    `<meta name="viewport" content="width=device-width, initial-scale=1.0" />\n  <base href="${baseHref}" />`
  );

  // Title, description y canonical únicos
  out = out.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(page.title)}</title>`);
  out = out.replace(
    /<meta name="description" content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapeHtml(page.description)}" />`
  );
  out = out.replace(
    /<link id="canonical-link" rel="canonical" href="[^"]*"\s*\/?>/i,
    `<link id="canonical-link" rel="canonical" href="${canonicalUrl}" />`
  );

  // Open Graph y Twitter Cards
  out = out.replace(
    /<meta property="og:title" content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escapeHtml(page.title)}" />`
  );
  out = out.replace(
    /<meta property="og:description" content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${escapeHtml(page.description)}" />`
  );
  out = out.replace(
    /<meta property="og:url" content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${canonicalUrl}" />`
  );
  out = out.replace(
    /<meta property="og:image" content="[^"]*"\s*\/?>/i,
    `<meta property="og:image" content="${ogImage}" />`
  );
  out = out.replace(
    /<meta name="twitter:title" content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${escapeHtml(page.title)}" />`
  );
  out = out.replace(
    /<meta name="twitter:description" content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${escapeHtml(page.description)}" />`
  );
  out = out.replace(
    /<meta name="twitter:image" content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:image" content="${ogImage}" />`
  );

  // JSON-LD estructurado
  out = out.replace(
    /<script type="application\/ld\+json">[\s\S]*?<\/script>/i,
    `<script type="application/ld+json">\n${JSON.stringify(jsonLdObj, null, 2)}\n  </script>`
  );

  // Prefijo de subruta en los enlaces estáticos si se publica bajo /descubre-orce-staging
  if (BASE_PATH) {
    out = out.replace(/href="\/(monumentos|actividades|fiestas|diccionario|gastronomia|recetas|info)\//g, `href="${BASE_PATH}/$1/`);
  }

  // Configuración inicial para que la app hidrate exactamente la ruta visitada (sin #)
  const initScript = `  <script>\n    window.ORCE_BASE_PATH = ${JSON.stringify(BASE_PATH)};\n    window.ORCE_INITIAL_ROUTE = ${JSON.stringify(page.route)};\n  </script>\n</head>`;
  out = out.replace('</head>', initScript);

  // Pre-renderizado semántico dentro del contenedor principal para rastreadores sin JS
  if (page.prerenderHtml) {
    const marker = '<div id="tab-monumentos" class="space-y-5"></div>';
    out = out.replace(
      marker,
      `<div id="tab-monumentos" class="space-y-5">${page.prerenderHtml}</div>`
    );
  }

  return out;
}

function writeRoutePage(templateHtml, page) {
  const html = buildPageHtml(templateHtml, page);
  const relDir = page.route === '/' ? '' : page.route.replace(/^\/+|\/+$/g, '');
  const targetDir = relDir ? path.join(DIST_DIR, relDir) : DIST_DIR;
  ensureDir(targetDir);
  fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf8');
}

function main() {
  if (!fs.existsSync(INDEX_PATH)) {
    throw new Error('No se encontró index.html en la raíz del repositorio.');
  }

  const templateHtml = fs.readFileSync(INDEX_PATH, 'utf8');
  const data = loadAppData(templateHtml);

  // Limpiar y recrear dist/
  fs.rmSync(DIST_DIR, { recursive: true, force: true });
  ensureDir(DIST_DIR);

  // Copiar recursos estáticos esenciales (incluido CNAME para conservar dominio propio)
  const staticAssets = [
    'fotos',
    'manifest.json',
    'sw.js',
    'icon-192.png',
    'icon-512.png',
    'CNAME'
  ];
  for (const item of staticAssets) copyIfExists(item);

  // Copiar verificaciones google*.html si existen
  for (const file of fs.readdirSync(ROOT_DIR)) {
    if (/^google[a-z0-9]+\.html$/i.test(file)) {
      copyIfExists(file);
    }
  }

  const pages = [];

  // 1. Portada
  pages.push({
    route: '/',
    priority: '1.0',
    changefreq: 'weekly',
    title: 'Descubre Orce · Guía Turística y Geoparque de Granada',
    description: 'Guía turística digital de Orce (Altiplano y Geoparque de Granada): monumentos, yacimientos prehistóricos, Fuencaliente, senderismo, fiestas, diccionario orcerino, gastronomía, recetas y servicios.',
    image: 'fotos/alcazaba.jpeg',
    schemaGraph: [
      {
        '@type': 'WebSite',
        name: 'Descubre Orce',
        url: `${SITE_URL}/`,
        inLanguage: ['es', 'fr', 'en']
      },
      {
        '@type': 'TouristDestination',
        name: 'Orce',
        description: 'Municipio del Altiplano y Geoparque de Granada con patrimonio medieval y yacimientos prehistóricos de referencia internacional.',
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Orce',
          addressRegion: 'Granada',
          addressCountry: 'ES'
        }
      }
    ],
    prerenderHtml: `
      <article class="sr-only">
        <h2>Qué ver y qué hacer en Orce (Geoparque de Granada)</h2>
        <p>Guía completa de monumentos, Prehistoria, Fuencaliente, rutas de senderismo, fiestas populares, diccionario orcerino, gastronomía, recetas tradicionales y servicios.</p>
      </article>`
  });

  // 2. Secciones principales
  const monLinks = data.MONUMENTOS_DATA.map(m => `<li><a href="${BASE_PATH}/monumentos/${m.slug}/">${escapeHtml(m.es.nombre)}</a> — ${escapeHtml(m.es.resumen)}</li>`).join('');
  pages.push({
    route: '/monumentos/',
    priority: '0.9',
    changefreq: 'monthly',
    title: 'Monumentos y Prehistoria de Orce · Descubre Orce',
    description: 'Qué ver en Orce: Alcazaba de las Siete Torres, Palacio de los Segura, Iglesia de Santa María, Fuente Nueva, Venta Micena, Cerro de la Virgen y Museo José Gibert.',
    image: 'fotos/alcazaba.jpeg',
    schemaGraph: [
      { '@type': 'CollectionPage', name: 'Monumentos y Prehistoria de Orce', url: `${SITE_URL}/monumentos/` },
      renderBreadcrumbJsonLd([{ name: 'Inicio', path: '/' }, { name: 'Monumentos y Prehistoria', path: '/monumentos/' }])
    ],
    prerenderHtml: `<article class="sr-only"><h2>Monumentos y Prehistoria de Orce</h2><ul>${monLinks}</ul></article>`
  });

  const routeItemsHtml = data.RUTAS_DATA.map(r => `<li><strong>${escapeHtml(r.es.nombre)}</strong> (${escapeHtml(r.distancia)} · ${escapeHtml(r.es.dificultad)}) — ${escapeHtml(r.es.descripcion)}</li>`).join('');
  pages.push({
    route: '/actividades/',
    priority: '0.9',
    changefreq: 'weekly',
    title: 'Actividades, Fuencaliente y Senderismo en Orce · Descubre Orce',
    description: 'Agenda cultural en vivo, baño termal en el Manantial de Fuencaliente, mirador de la Cruz de Rapamonteras y rutas de senderismo en Orce con Wikiloc y PDF.',
    image: 'fotos/fuencaliente.jpg',
    schemaGraph: [
      { '@type': 'CollectionPage', name: 'Actividades y Naturaleza en Orce', url: `${SITE_URL}/actividades/` },
      renderBreadcrumbJsonLd([{ name: 'Inicio', path: '/' }, { name: 'Actividades', path: '/actividades/' }])
    ],
    prerenderHtml: `<article class="sr-only"><h2>Actividades, Fuencaliente y Rutas en Orce</h2><ul>${routeItemsHtml}</ul></article>`
  });

  const fieLinks = data.FIESTAS_DATA.map(f => `<li><a href="${BASE_PATH}/fiestas/${f.slug}/">${escapeHtml(f.es.nombre)}</a> (${escapeHtml(f.es.fecha)}) — ${escapeHtml(f.es.resumen)}</li>`).join('');
  pages.push({
    route: '/fiestas/',
    priority: '0.9',
    changefreq: 'monthly',
    title: 'Fiestas y Tradiciones de Orce · Descubre Orce',
    description: 'San Antón y San Sebastián, Mercado Medieval, Ánimas Benditas, Santos Inocentes, Jueves Lardero, Romería de la Virgen de la Cabeza, Fiestas de Agosto y Feria Ecológica.',
    image: 'fotos/san-anton.jpg',
    schemaGraph: [
      { '@type': 'CollectionPage', name: 'Fiestas y Tradiciones de Orce', url: `${SITE_URL}/fiestas/` },
      renderBreadcrumbJsonLd([{ name: 'Inicio', path: '/' }, { name: 'Fiestas', path: '/fiestas/' }])
    ],
    prerenderHtml: `<article class="sr-only"><h2>Fiestas y Tradiciones de Orce</h2><ul>${fieLinks}</ul></article>`
  });

  const dictTermsHtml = data.DICCIONARIO_DATA.map(d => `<li><strong>${escapeHtml(d.palabra)}:</strong> ${escapeHtml(d.es.significado)}</li>`).join('');
  pages.push({
    route: '/diccionario/',
    priority: '0.9',
    changefreq: 'monthly',
    title: 'Diccionario Orcerino · Palabras y expresiones de Orce',
    description: 'Recopilación del vocabulario propio y expresiones tradicionales de Orce (Granada), con buscador, filtro alfabético y palabra del día.',
    image: 'fotos/alcazaba.jpeg',
    schemaGraph: [
      { '@type': 'DefinedTermSet', name: 'Diccionario Orcerino', url: `${SITE_URL}/diccionario/` },
      renderBreadcrumbJsonLd([{ name: 'Inicio', path: '/' }, { name: 'Diccionario Orcerino', path: '/diccionario/' }])
    ],
    prerenderHtml: `<article class="sr-only"><h2>Diccionario Orcerino</h2><ul>${dictTermsHtml}</ul></article>`
  });

  const restLinks = data.DIRECTORIO_DATA.restaurantes.map(r => `<li><a href="${BASE_PATH}/gastronomia/${r.slug}/">${escapeHtml(r.nombre)}</a> — ${escapeHtml(r.es)}</li>`).join('');
  pages.push({
    route: '/gastronomia/',
    priority: '0.9',
    changefreq: 'weekly',
    title: 'Dónde comer en Orce · Restaurantes y cartas digitales',
    description: 'Restaurantes y tapas en Orce con carta digital, teléfono directo, WhatsApp y mapa: El Rincón del Salero, Maricruz, La Alcazaba, La Plaza y Chiringuito Cañizo.',
    image: 'fotos/alcazaba.jpeg',
    schemaGraph: [
      { '@type': 'CollectionPage', name: 'Gastronomía y restaurantes en Orce', url: `${SITE_URL}/gastronomia/` },
      renderBreadcrumbJsonLd([{ name: 'Inicio', path: '/' }, { name: 'Gastronomía', path: '/gastronomia/' }])
    ],
    prerenderHtml: `<article class="sr-only"><h2>Restaurantes y cartas en Orce</h2><ul>${restLinks}</ul></article>`
  });

  const recLinks = data.RECETAS_DATA.map(r => `<li><a href="${BASE_PATH}/recetas/${r.slug}/">${escapeHtml(r.es.nombre)}</a> — ${escapeHtml(r.es.resumen)}</li>`).join('');
  pages.push({
    route: '/recetas/',
    priority: '0.8',
    changefreq: 'monthly',
    title: 'Recetas tradicionales de Orce y el Altiplano · Descubre Orce',
    description: 'Cocina típica de Orce: migas del Altiplano, gurullos con conejo, andrajos, remojón granadino, cordero segureño y crespillos. Próximamente videorrecetas.',
    image: 'fotos/alcazaba.jpeg',
    schemaGraph: [
      { '@type': 'CollectionPage', name: 'Recetas tradicionales de Orce', url: `${SITE_URL}/recetas/` },
      renderBreadcrumbJsonLd([{ name: 'Inicio', path: '/' }, { name: 'Gastronomía', path: '/gastronomia/' }, { name: 'Recetas', path: '/recetas/' }])
    ],
    prerenderHtml: `<article class="sr-only"><h2>Recetas tradicionales de Orce (Próximamente videorrecetas)</h2><ul>${recLinks}</ul></article>`
  });

  pages.push({
    route: '/info/',
    priority: '0.8',
    changefreq: 'monthly',
    title: 'Info Práctica de Orce · Alojamientos, Turismo y Servicios',
    description: 'Oficina de Turismo de Orce, alojamientos rurales y casas cueva, cafeterías, supermercados, carnicerías, farmacia, centro de salud, bancos y emergencias 112.',
    image: 'fotos/palacio-segura.jpeg',
    schemaGraph: [
      { '@type': 'WebPage', name: 'Info Práctica de Orce', url: `${SITE_URL}/info/` },
      renderBreadcrumbJsonLd([{ name: 'Inicio', path: '/' }, { name: 'Info Práctica', path: '/info/' }])
    ],
    prerenderHtml: `<article class="sr-only"><h2>Información práctica de Orce</h2><p>Oficina de Turismo, alojamientos locales, cafeterías, comercios de alimentación, servicios esenciales y teléfonos útiles.</p></article>`
  });

  // 3. Páginas individuales de Monumentos y Prehistoria
  for (const m of data.MONUMENTOS_DATA) {
    const route = `/monumentos/${m.slug}/`;
    pages.push({
      route,
      priority: '0.8',
      changefreq: 'monthly',
      title: `${m.es.nombre} (Orce) · Descubre Orce`,
      description: `${m.es.resumen} ${m.es.acceso}.`,
      image: m.foto,
      schemaGraph: [
        {
          '@type': 'TouristAttraction',
          name: m.es.nombre,
          description: m.es.historia,
          image: absoluteAssetUrl(m.foto),
          url: `${SITE_URL}${route}`,
          geo: m.coords ? { '@type': 'GeoCoordinates', latitude: m.coords[0], longitude: m.coords[1] } : undefined
        },
        renderBreadcrumbJsonLd([
          { name: 'Inicio', path: '/' },
          { name: 'Monumentos', path: '/monumentos/' },
          { name: m.es.nombre, path: route }
        ])
      ],
      prerenderHtml: `
        <article class="sr-only">
          <h2>${escapeHtml(m.es.nombre)}</h2>
          <p>${escapeHtml(m.es.epoca)}</p>
          <p>${escapeHtml(m.es.acceso)}</p>
          <p>${escapeHtml(m.es.historia)}</p>
          <p>${escapeHtml(m.es.curiosidad)}</p>
        </article>`
    });
  }

  // 4. Páginas individuales de Fiestas y Tradiciones
  for (const f of data.FIESTAS_DATA) {
    const route = `/fiestas/${f.slug}/`;
    pages.push({
      route,
      priority: '0.8',
      changefreq: 'monthly',
      title: `${f.es.nombre} · Fiestas de Orce`,
      description: `${f.es.resumen} Fecha habitual: ${f.es.fecha}.`,
      image: f.foto,
      schemaGraph: [
        {
          '@type': 'Event',
          name: f.es.nombre,
          description: f.es.historia,
          image: absoluteAssetUrl(f.foto),
          location: { '@type': 'Place', name: 'Orce, Granada' }
        },
        renderBreadcrumbJsonLd([
          { name: 'Inicio', path: '/' },
          { name: 'Fiestas', path: '/fiestas/' },
          { name: f.es.nombre, path: route }
        ])
      ],
      prerenderHtml: `
        <article class="sr-only">
          <h2>${escapeHtml(f.es.nombre)}</h2>
          <p>${escapeHtml(f.es.fecha)}</p>
          <p>${escapeHtml(f.es.historia)}</p>
          ${f.es.curiosidad ? `<p>${escapeHtml(f.es.curiosidad)}</p>` : ''}
        </article>`
    });
  }

  // 5. Páginas individuales de Recetas
  for (const r of data.RECETAS_DATA) {
    const route = `/recetas/${r.slug}/`;
    pages.push({
      route,
      priority: '0.7',
      changefreq: 'monthly',
      title: `${r.es.nombre} · Receta tradicional de Orce`,
      description: r.es.resumen,
      image: 'fotos/alcazaba.jpeg',
      schemaGraph: [
        {
          '@type': 'Recipe',
          name: r.es.nombre,
          description: r.es.resumen,
          recipeIngredient: r.es.ingredientes,
          recipeInstructions: r.es.pasos.map(step => ({ '@type': 'HowToStep', text: step }))
        },
        renderBreadcrumbJsonLd([
          { name: 'Inicio', path: '/' },
          { name: 'Recetas', path: '/recetas/' },
          { name: r.es.nombre, path: route }
        ])
      ],
      prerenderHtml: `
        <article class="sr-only">
          <h2>${escapeHtml(r.es.nombre)}</h2>
          <p>${escapeHtml(r.es.resumen)}</p>
          <ul>${r.es.ingredientes.map(i => `<li>${escapeHtml(i)}</li>`).join('')}</ul>
          <ol>${r.es.pasos.map(p => `<li>${escapeHtml(p)}</li>`).join('')}</ol>
        </article>`
    });
  }

  // 6. Páginas individuales de Restaurantes / Cartas QR
  for (const rest of data.DIRECTORIO_DATA.restaurantes) {
    const route = `/gastronomia/${rest.slug}/`;
    pages.push({
      route,
      priority: '0.8',
      changefreq: 'weekly',
      title: `${rest.nombre} · Carta digital y reservas en Orce`,
      description: `Consulta la carta digital, teléfono${rest.telDisplay ? ` (${rest.telDisplay})` : ''}, WhatsApp y ubicación de ${rest.nombre} en Orce.`,
      image: 'fotos/alcazaba.jpeg',
      schemaGraph: [
        {
          '@type': 'Restaurant',
          name: rest.nombre,
          telephone: rest.tel ? `+34${rest.tel}` : undefined,
          address: {
            '@type': 'PostalAddress',
            addressLocality: 'Orce',
            addressRegion: 'Granada',
            addressCountry: 'ES'
          },
          url: `${SITE_URL}${route}`
        },
        renderBreadcrumbJsonLd([
          { name: 'Inicio', path: '/' },
          { name: 'Gastronomía', path: '/gastronomia/' },
          { name: rest.nombre, path: route }
        ])
      ],
      prerenderHtml: `
        <article class="sr-only">
          <h2>${escapeHtml(rest.nombre)} · Carta digital</h2>
          <p>${escapeHtml(rest.es)}</p>
        </article>`
    });
  }

  // Escribir todas las páginas HTML
  for (const page of pages) {
    writeRoutePage(templateHtml, page);
  }

  // Generar sitemap.xml con todas las URLs limpias
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(p => `  <url>
    <loc>${SITE_URL}${p.route}</loc>
    <lastmod>${TODAY_ISO}</lastmod>
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority}</priority>
  </url>`).join('\n')}
</urlset>
`;
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf8');

  // Generar robots.txt
  const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;
  fs.writeFileSync(path.join(DIST_DIR, 'robots.txt'), robotsTxt, 'utf8');

  console.log(`✅ SEO build completado: ${pages.length} páginas limpias generadas para ${SITE_URL}`);
}

main();

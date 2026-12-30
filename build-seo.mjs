// =============================================================================
// DESCUBRE ORCE · GENERADOR AUTOMÁTICO DE RUTAS REALES Y SEO (build-seo.mjs)
// Compatible con la arquitectura modular (index.html + styles.css + datos.js + js/*.js)
// y con despliegue tanto en descubreorce.es como en descubre-orce-staging.
// =============================================================================

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT_DIR = process.cwd();
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const SITE_ORIGIN = 'https://descubreorce.es';
const IS_STAGING = /staging/i.test(process.env.GITHUB_REPOSITORY || '');
const TODAY = new Date().toISOString().slice(0, 10);

// Definición SEO de las 7 secciones reales (HTTP 200)
const SECTION_PAGES = [
  {
    slug: 'monumentos',
    title: 'Monumentos y Prehistoria en Orce · Descubre Orce',
    description: 'Qué ver en Orce (Granada): Alcazaba de las Siete Torres, Palacio de los Segura, Iglesia de Santa María, Museo José Gibert, yacimientos y ruta GPS.'
  },
  {
    slug: 'actividades',
    title: 'Qué hacer en Orce · Fuencaliente, Rutas y Agenda · Descubre Orce',
    description: 'Agenda cultural actualizada de Orce, Manantial y piscina de Fuencaliente, Cruz de Rapamonteras y rutas de senderismo con fichas en PDF.'
  },
  {
    slug: 'fiestas',
    title: 'Fiestas y Tradiciones de Orce · Descubre Orce',
    description: 'Descubre las fiestas populares de Orce: San Antón, Moros y Cristianos, Mercado Medieval, Ánimas Benditas, Inocentes y calendario festivo.'
  },
  {
    slug: 'diccionario',
    title: 'Diccionario Orcerino · Habla y expresiones de Orce · Descubre Orce',
    description: 'Explora el vocabulario tradicional de Orce con buscador A–Z, Palabra del Día y tarjetas listas para compartir en WhatsApp e Instagram Stories.'
  },
  {
    slug: 'gastronomia',
    title: 'Dónde comer en Orce · Restaurantes y Cartas · Descubre Orce',
    description: 'Guía de restaurantes y bares en Orce con cartas digitales actualizadas, fotos, ubicación en mapa, teléfono directo y WhatsApp.'
  },
  {
    slug: 'recetas',
    title: 'Recetas tradicionales de Orce · Descubre Orce',
    description: 'Videorrecetas y recetario tradicional de Orce y el Altiplano de Granada con fichas en PDF: cordero segureño, migas, andrajos y crespillos.'
  },
  {
    slug: 'info',
    title: 'Alojamientos, Oficina de Turismo y Servicios · Descubre Orce',
    description: 'Información práctica de Orce: Oficina de Turismo, alojamientos rurales, cafeterías, supermercados, carnicerías, farmacia, centro de salud y taxi.'
  }
];

// Archivos raíz que se copian tal cual a dist/
const ROOT_FILES = [
  'index.html',
  '404.html',
  'qr-cartas.html',
  'styles.css',
  'datos.js',
  'manifest.json',
  'sw.js',
  'icon-192.png',
  'icon-512.png',
  'favicon.ico'
];

// Carpetas que se copian completas a dist/ si existen
const STATIC_DIRS = ['js', 'fotos', 'pdfs', 'audio', 'audios'];

function escapeAttr(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function copyDirRecursive(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

/**
 * Extrae los restaurantes de datos.js de forma segura para generar una página HTML
 * real (/carta/<id>/index.html) para cada restaurante y sus códigos QR.
 */
function loadRestaurantesFromDatos(datosPath) {
  if (!fs.existsSync(datosPath)) return [];
  const code = fs.readFileSync(datosPath, 'utf8');
  const context = vm.createContext({
    console,
    window: {},
    document: { addEventListener: () => {}, getElementById: () => null },
    navigator: {},
    localStorage: { getItem: () => null, setItem: () => {} }
  });
  try {
    vm.runInContext(code, context, { filename: 'datos.js', timeout: 2000 });
    const list = vm.runInContext(
      `(() => {
        if (typeof RESTAURANTES_DATA !== 'undefined' && Array.isArray(RESTAURANTES_DATA)) return RESTAURANTES_DATA;
        if (typeof DIRECTORIO_DATA !== 'undefined' && DIRECTORIO_DATA && Array.isArray(DIRECTORIO_DATA.restaurantes)) return DIRECTORIO_DATA.restaurantes;
        return [];
      })()`,
      context
    );
    return Array.isArray(list) ? list : [];
  } catch (err) {
    console.warn('⚠️ No se pudo extraer la lista de restaurantes de datos.js:', err.message);
    return [];
  }
}

/**
 * Adapta index.html para una subcarpeta (/gastronomia/, /carta/salero/, etc.)
 * actualizando metadatos SEO/WhatsApp y ajustando rutas relativas según la profundidad.
 */
function buildSectionHtml(baseHtml, section, options = {}) {
  const depth = options.depth || 1;
  const assetPrefix = '../'.repeat(depth);
  const canonicalUrl = `${SITE_ORIGIN}/${section.slug}/`;
  const safeTitle = escapeAttr(section.title);
  const safeDesc = escapeAttr(section.description);
  const safeOgImage = options.ogImage ? escapeAttr(options.ogImage) : '';
  const robotsValue = IS_STAGING ? 'noindex, nofollow' : (options.robots || '');
  let html = baseHtml;

  // 1. Título y metadatos SEO / Open Graph / Twitter
  html = html.replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${safeTitle}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta name="description" content="${safeDesc}" />`
  );
  html = html.replace(
    /<link\s+id="canonical-link"\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    () => `<link id="canonical-link" rel="canonical" href="${canonicalUrl}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta property="og:title" content="${safeTitle}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta property="og:description" content="${safeDesc}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta property="og:url" content="${canonicalUrl}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta name="twitter:title" content="${safeTitle}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta name="twitter:description" content="${safeDesc}" />`
  );

  if (safeOgImage) {
    html = html.replace(
      /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
      () => `<meta property="og:image" content="${safeOgImage}" />`
    );
    html = html.replace(
      /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
      () => `<meta name="twitter:image" content="${safeOgImage}" />`
    );
  }

  // Control de indexación (noindex en staging y en páginas individuales de cartas QR)
  if (robotsValue) {
    html = html.replace(
      /<meta\s+id="robots-meta"\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
      () => `<meta id="robots-meta" name="robots" content="${robotsValue}" />`
    );
  }

  // 2. Ajustar rutas relativas de recursos según la profundidad de carpeta
  html = html.replace(/href="manifest\.json"/gi, () => `href="${assetPrefix}manifest.json"`);
  html = html.replace(/href="styles\.css"/gi, () => `href="${assetPrefix}styles.css"`);
  html = html.replace(/src="datos\.js"/gi, () => `src="${assetPrefix}datos.js"`);
  html = html.replace(/src="js\//gi, () => `src="${assetPrefix}js/`);

  return html;
}

function buildSitemapXml() {
  const urls = [
    { loc: `${SITE_ORIGIN}/`, priority: '1.0' },
    ...SECTION_PAGES.map((s) => ({ loc: `${SITE_ORIGIN}/${s.slug}/`, priority: '0.9' }))
  ];

  const itemsXml = urls
    .map(
      (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${u.priority}</priority>
  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${itemsXml}
</urlset>
`;
}

function buildRobotsTxt() {
  if (IS_STAGING) {
    return 'User-agent: *\nDisallow: /\n';
  }
  return `User-agent: *\nAllow: /\n\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`;
}

function main() {
  const indexPath = path.join(ROOT_DIR, 'index.html');
  if (!fs.existsSync(indexPath)) {
    throw new Error('No se encontró index.html en la raíz del proyecto.');
  }

  // Limpiar y recrear dist/
  fs.rmSync(DIST_DIR, { recursive: true, force: true });
  fs.mkdirSync(DIST_DIR, { recursive: true });

  // Copiar archivos raíz
  for (const file of ROOT_FILES) {
    const src = path.join(ROOT_DIR, file);
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, path.join(DIST_DIR, file));
    }
  }

  // Copiar CNAME solo en producción (nunca en staging)
  const cnamePath = path.join(ROOT_DIR, 'CNAME');
  if (!IS_STAGING && fs.existsSync(cnamePath)) {
    fs.copyFileSync(cnamePath, path.join(DIST_DIR, 'CNAME'));
  }

  // Copiar carpetas estáticas (js/, fotos/, pdfs/, etc.)
  for (const dir of STATIC_DIRS) {
    const srcDir = path.join(ROOT_DIR, dir);
    if (fs.existsSync(srcDir) && fs.statSync(srcDir).isDirectory()) {
      copyDirRecursive(srcDir, path.join(DIST_DIR, dir));
    }
  }

  // Aplicar noindex a la portada de staging si procede
  let baseHtml = fs.readFileSync(indexPath, 'utf8');
  if (IS_STAGING) {
    const stagingHomeHtml = baseHtml.replace(
      /<meta\s+id="robots-meta"\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
      () => '<meta id="robots-meta" name="robots" content="noindex, nofollow" />'
    );
    fs.writeFileSync(path.join(DIST_DIR, 'index.html'), stagingHomeHtml, 'utf8');
  }

  // Generar cada subpágina real /<slug>/index.html
  for (const section of SECTION_PAGES) {
    const sectionDir = path.join(DIST_DIR, section.slug);
    fs.mkdirSync(sectionDir, { recursive: true });
    const sectionHtml = buildSectionHtml(baseHtml, section, { depth: 1 });
    fs.writeFileSync(path.join(sectionDir, 'index.html'), sectionHtml, 'utf8');
  }

  // Generar una página propia HTTP 200 por cada restaurante (/carta/<id>/index.html) para códigos QR
  // (Se marcan con noindex, follow para que WhatsApp muestre vista previa sin diluir el SEO de /gastronomia/)
  const restaurantes = loadRestaurantesFromDatos(path.join(ROOT_DIR, 'datos.js'));
  let cartasCount = 0;
  for (const rest of restaurantes) {
    if (!rest || !rest.id || !rest.nombre) continue;
    const safeId = String(rest.id).trim();
    if (!safeId) continue;

    const restDir = path.join(DIST_DIR, 'carta', safeId);
    fs.mkdirSync(restDir, { recursive: true });

    const rawPhoto = (Array.isArray(rest.fotos) && rest.fotos[0]) || rest.foto || '';
    const ogImage = rawPhoto
      ? (/^https?:\/\//i.test(rawPhoto) ? rawPhoto : `${SITE_ORIGIN}/${String(rawPhoto).replace(/^\.?\//, '')}`)
      : '';

    const restHtml = buildSectionHtml(
      baseHtml,
      {
        slug: `carta/${encodeURIComponent(safeId)}`,
        title: `Carta · ${rest.nombre} · Descubre Orce`,
        description: `Consulta la carta digital actualizada de ${rest.nombre} en Orce (Granada): precios, categorías, ubicación, teléfono y WhatsApp.`
      },
      {
        depth: 2,
        ogImage,
        robots: 'noindex, follow'
      }
    );

    fs.writeFileSync(path.join(restDir, 'index.html'), restHtml, 'utf8');
    cartasCount++;
  }

  // Generar sitemap.xml y robots.txt
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), buildSitemapXml(), 'utf8');
  fs.writeFileSync(path.join(DIST_DIR, 'robots.txt'), buildRobotsTxt(), 'utf8');

  // Evitar procesamiento Jekyll en GitHub Pages
  fs.writeFileSync(path.join(DIST_DIR, '.nojekyll'), '', 'utf8');

  console.log(`✅ Build SEO completado (${IS_STAGING ? 'STAGING' : 'PRODUCCIÓN'}): portada + ${SECTION_PAGES.length} secciones reales + ${cartasCount} cartas QR + sitemap.xml`);
}

  // Generar sitemap.xml y robots.txt
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), buildSitemapXml(), 'utf8');
  fs.writeFileSync(path.join(DIST_DIR, 'robots.txt'), buildRobotsTxt(), 'utf8');

  // Evitar procesamiento Jekyll en GitHub Pages
  fs.writeFileSync(path.join(DIST_DIR, '.nojekyll'), '', 'utf8');

  console.log(`✅ Build SEO completado (${IS_STAGING ? 'STAGING' : 'PRODUCCIÓN'}): portada + ${SECTION_PAGES.length} secciones reales + sitemap.xml`);
}

try {
  main();
} catch (err) {
  console.error('❌ Error en build-seo.mjs:', err.message);
  process.exit(1);
}

// =============================================================================
// SUBPESTAÑAS DE TRADICIONES (FIESTAS / DICCIONARIO)
// =============================================================================
function setTradicionFilter(filter, updateUrl = false) {
  currentTradicionFilter = filter;
  const btnFiestas = document.getElementById('subtab-fiestas');
  const btnDict = document.getElementById('subtab-diccionario');
  const panelFiestas = document.getElementById('trad-panel-fiestas');
  const panelDict = document.getElementById('trad-panel-diccionario');

  if (!panelFiestas || !panelDict) {
    renderTradiciones();
    if (updateUrl) updateBrowserUrl(getRoutePath(filter));
    return;
  }

  if (filter === 'fiestas') {
    panelFiestas.classList.remove('hidden');
    panelDict.classList.add('hidden');
    if (btnFiestas) btnFiestas.className = 'px-3.5 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all bg-terracota text-white shadow-xs';
    if (btnDict) btnDict.className = 'px-3.5 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all bg-white text-stone-600 border border-stone-200';
  } else {
    panelFiestas.classList.add('hidden');
    panelDict.classList.remove('hidden');
    if (btnFiestas) btnFiestas.className = 'px-3.5 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all bg-white text-stone-600 border border-stone-200';
    if (btnDict) btnDict.className = 'px-3.5 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all bg-terracota text-white shadow-xs';
  }

  if (updateUrl) {
    updateBrowserUrl(getRoutePath(filter), getTabPageTitle('tradiciones'));
  }
}

// =============================================================================
// DICCIONARIO ORCERINO, PALABRA DEL DÍA Y STORIES DE INSTAGRAM
// =============================================================================
function getWordOfTheDay() {
  const n = diccionarioItems.length;
  if (n === 0) return null;

  const today = new Date();
  const utcDayNumber = Math.floor(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) / 86400000);
  const cycleIndex = Math.floor(utcDayNumber / n);
  const posInCycle = ((utcDayNumber % n) + n) % n;

  const indices = Array.from({ length: n }, (_, i) => i);
  let seed = (cycleIndex + 1) * 2654435761;
  for (let i = n - 1; i > 0; i--) {
    seed = (seed ^ (seed >>> 15)) * 2246822519;
    seed = (seed ^ (seed >>> 13)) * 3266489917;
    seed = (seed ^ (seed >>> 16)) >>> 0;
    const j = seed % (i + 1);
    const tmp = indices[i];
    indices[i] = indices[j];
    indices[j] = tmp;
  }

  return diccionarioItems[indices[posInCycle]];
}

function getWordShareText(wotd) {
  const t = UI_TEXTS[currentLang];
  const loc = wotd[currentLang] || wotd.es;
  const appUrl = getShareUrl('/diccionario/');
  return `✨ ${t.wordOfTheDay} · Descubre Orce\n\n«${wotd.palabra}»: ${loc.significado}\n\n📲 ${appUrl}`;
}

function shareWordWhatsApp() {
  const wotd = getWordOfTheDay();
  if (!wotd) return;
  window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(getWordShareText(wotd))}`, '_blank', 'noopener');
}

async function shareWordNative() {
  const wotd = getWordOfTheDay();
  if (!wotd) return;
  const t = UI_TEXTS[currentLang];
  const shareText = getWordShareText(wotd);
  const appUrl = getShareUrl('/diccionario/');

  if (navigator.share) {
    try {
      const result = await generateWordStoryBlob(wotd);
      if (result && navigator.canShare && navigator.canShare({ files: [result.file] })) {
        await navigator.share({
          files: [result.file],
          title: `${t.wordOfTheDay}: ${wotd.palabra}`,
          text: shareText
        });
        return;
      }
    } catch (e) {
      if (e && e.name === 'AbortError') return;
    }

    try {
      await navigator.share({
        title: `${t.wordOfTheDay}: ${wotd.palabra} · Descubre Orce`,
        text: shareText,
        url: appUrl
      });
      return;
    } catch (e) {
      if (e && e.name === 'AbortError') return;
    }
  }
  copyTextFallback(shareText, t.shareCopiedToast);
}

function wrapCanvasText(ctx, text, maxWidth) {
  const words = (text || '').split(/\s+/);
  const lines = [];
  let current = '';
  words.forEach(w => {
    const test = current ? `${current} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = w;
    } else {
      current = test;
    }
  });
  if (current) lines.push(current);
  return lines;
}

async function generateWordStoryBlob(wotd) {
  const t = UI_TEXTS[currentLang];
  const loc = wotd[currentLang] || wotd.es;

  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');

  function drawRoundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  const headerHeadline = currentLang === 'fr'
    ? '🗣️ PARLEZ-VOUS ORCERINO ?'
    : (currentLang === 'en' ? '🗣️ DO YOU SPEAK ORCERINO?' : '🗣️ ¿HABLAS ORCERINO?');
  const meaningLabel = currentLang === 'fr'
    ? 'SIGNIFIE :'
    : (currentLang === 'en' ? 'MEANS:' : 'SIGNIFICA:');
  const ctaQuestion = currentLang === 'fr'
    ? 'Vous utilisez ce mot au quotidien ?'
    : (currentLang === 'en' ? 'Do you use this expression?' : '¿La usas en tu día a día?');
  const ctaSub = currentLang === 'fr'
    ? 'Partagez-le et découvrez tout le vocabulaire d’Orce'
    : (currentLang === 'en' ? 'Share it and explore more local words from Orce' : 'Compártela y descubre más expresiones de Orce');

  const bgGrad = ctx.createLinearGradient(0, 0, 1080, 1920);
  bgGrad.addColorStop(0, '#4A5D4E');
  bgGrad.addColorStop(0.55, '#344237');
  bgGrad.addColorStop(1, '#262926');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1080, 1920);

  ctx.save();
  ctx.fillStyle = 'rgba(217, 155, 82, 0.22)';
  ctx.beginPath();
  ctx.arc(980, 210, 230, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(184, 93, 59, 0.25)';
  ctx.beginPath();
  ctx.arc(90, 1710, 260, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(217, 155, 82, 0.35)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(960, 260, 130, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(184, 93, 59, 0.4)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 1320);
  ctx.lineTo(190, 1210);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(890, 620);
  ctx.lineTo(1080, 510);
  ctx.stroke();

  const drawDiamond = (cx, cy, size, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx, cy - size);
    ctx.lineTo(cx + size, cy);
    ctx.lineTo(cx, cy + size);
    ctx.lineTo(cx - size, cy);
    ctx.closePath();
    ctx.fill();
  };
  drawDiamond(130, 340, 24, 'rgba(217, 155, 82, 0.7)');
  drawDiamond(955, 1180, 28, 'rgba(184, 93, 59, 0.75)');
  drawDiamond(175, 1140, 16, 'rgba(217, 155, 82, 0.5)');
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#F7F5F0';
  ctx.font = '700 26px Inter, sans-serif';
  ctx.fillText(`DESCUBRE ORCE  ·  ${t.wordOfTheDay.toUpperCase()}`, 540, 210);

  ctx.save();
  ctx.fillStyle = '#D99B52';
  drawRoundRect(110, 250, 860, 108, 54);
  ctx.fill();
  ctx.fillStyle = '#262926';
  ctx.font = '700 44px Inter, sans-serif';
  ctx.fillText(headerHeadline, 540, 319);
  ctx.restore();

  ctx.save();
  ctx.translate(540, 665);
  ctx.rotate(-0.028);

  ctx.fillStyle = '#B85D3B';
  drawRoundRect(-430, -172, 876, 368, 42);
  ctx.fill();

  ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 18;
  ctx.fillStyle = '#F7F5F0';
  drawRoundRect(-442, -186, 876, 368, 42);
  ctx.fill();
  ctx.shadowColor = 'transparent';

  ctx.fillStyle = '#4A5D4E';
  drawRoundRect(-396, -148, 300, 48, 24);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 20px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(t.subDiccionario.toUpperCase(), -246, -117);

  const initialLetter = getInitialLetter(wotd.palabra) || 'O';
  ctx.fillStyle = 'rgba(184, 93, 59, 0.16)';
  ctx.beginPath();
  ctx.arc(366, -124, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#B85D3B';
  ctx.font = '700 34px "Playfair Display", Georgia, serif';
  ctx.fillText(initialLetter, 366, -112);

  ctx.fillStyle = '#262926';
  ctx.textAlign = 'center';
  const wordLen = wotd.palabra.length;
  const wordFontSize = wordLen > 24 ? 62 : (wordLen > 15 ? 82 : 108);
  ctx.font = `700 ${wordFontSize}px "Playfair Display", Georgia, serif`;
  const titleLines = wrapCanvasText(ctx, wotd.palabra, 760).slice(0, 3);
  const titleLineHeight = wordFontSize * 1.1;
  let titleY = 25 - ((titleLines.length - 1) * titleLineHeight) / 2 + wordFontSize * 0.28;
  titleLines.forEach(line => {
    ctx.fillText(line, -4, titleY);
    titleY += titleLineHeight;
  });
  ctx.restore();

  const defX = 96;
  const defY = 955;
  const defW = 888;
  const defH = 400;

  ctx.fillStyle = '#FFFFFF';
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.22)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;
  drawRoundRect(defX, defY, defW, defH, 36);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = 'rgba(217, 155, 82, 0.65)';
  ctx.lineWidth = 3;
  drawRoundRect(defX, defY, defW, defH, 36);
  ctx.stroke();

  ctx.fillStyle = '#B85D3B';
  drawRoundRect(390, defY - 30, 300, 60, 30);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 24px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(meaningLabel, 540, defY + 9);

  ctx.fillStyle = '#262926';
  const defFontSize = loc.significado.length > 120 ? 37 : (loc.significado.length > 75 ? 43 : 48);
  const defLineHeight = defFontSize * 1.38;
  ctx.font = `600 ${defFontSize}px Inter, sans-serif`;
  const lines = wrapCanvasText(ctx, loc.significado, defW - 96).slice(0, 5);
  const defBlockHeight = lines.length * defLineHeight;
  let textY = defY + 25 + (defH - 25 - defBlockHeight) / 2 + defFontSize * 0.8;
  lines.forEach(line => {
    ctx.fillText(line, 540, textY);
    textY += defLineHeight;
  });

  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'italic 700 42px "Playfair Display", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(ctaQuestion, 540, 1515);

  ctx.fillStyle = 'rgba(247, 245, 240, 0.82)';
  ctx.font = '500 25px Inter, sans-serif';
  ctx.fillText(ctaSub, 540, 1572);
  ctx.restore();

  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.strokeStyle = 'rgba(217, 155, 82, 0.45)';
  ctx.lineWidth = 2;
  drawRoundRect(250, 1650, 580, 92, 46);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#F7F5F0';
  ctx.font = '700 32px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('descubreorce.es', 540, 1708);
  ctx.restore();

  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        resolve(null);
        return;
      }
      const slug = normalizeText(wotd.palabra).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'orce';
      const fileName = `palabra-del-dia-${slug}.png`;
      let file = null;
      try {
        file = new File([blob], fileName, { type: 'image/png' });
      } catch (e) {
        file = null;
      }
      resolve({ blob, file, fileName, dataUrl: canvas.toDataURL('image/png') });
    }, 'image/png');
  });
}

async function shareWordInstagramStory() {
  const wotd = getWordOfTheDay();
  if (!wotd) return;

  const t = getUiTexts();
  showToast(currentLang === 'fr'
    ? 'Création de l’image Story…'
    : (currentLang === 'en' ? 'Generating Story image…' : 'Preparando imagen para Story…'));

  try {
    const result = await generateWordStoryBlob(wotd);
    if (!result) {
      showToast('No se pudo generar la imagen');
      return;
    }

    if (result.file && navigator.share && navigator.canShare && navigator.canShare({ files: [result.file] })) {
      try {
        await navigator.share({
          files: [result.file],
          title: `${t.wordOfTheDay || 'Palabra del día'}: ${wotd.palabra}`
        });
        return;
      } catch (e) {
        if (e && e.name === 'AbortError') return;
      }
    }

    // Descarga directa como PNG para subir a Instagram Stories
    const link = document.createElement('a');
    link.href = result.dataUrl;
    link.download = result.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast(currentLang === 'fr'
      ? 'Image téléchargée pour votre Story'
      : (currentLang === 'en' ? 'Story image downloaded' : 'Imagen guardada para tu Story'));
  } catch (err) {
    showToast('No se pudo crear la tarjeta de Story');
  }
}

function updateDictSearch(value) {
  currentDictSearch = String(value || '');
  const listEl = document.getElementById('dict-list-container');
  if (listEl) {
    listEl.innerHTML = buildDictionaryListHtml();
  }
}

function selectDictLetter(letter) {
  currentDictLetter = letter || 'TODAS';
  const panel = document.getElementById('trad-panel-diccionario');
  if (panel) {
    panel.innerHTML = buildDiccionarioHtml();
  }
}

function buildDictionaryListHtml() {
  const q = normalizeText(currentDictSearch);
  const filtered = diccionarioItems.filter(item => {
    const loc = item[currentLang] || item.es || {};
    const def = loc.significado || item.definicion || '';
    const matchesLetter = currentDictLetter === 'TODAS' || getInitialLetter(item.palabra) === currentDictLetter;
    const matchesSearch = !q || normalizeText(item.palabra).includes(q) || normalizeText(def).includes(q);
    return matchesLetter && matchesSearch;
  });

  if (filtered.length === 0) {
    const emptyMsg = currentLang === 'fr'
      ? 'Aucun mot trouvé avec ce filtre.'
      : (currentLang === 'en' ? 'No words found for this filter.' : 'No se han encontrado palabras con ese filtro.');
    return `
      <div class="bg-white border border-stone-200/80 rounded-2xl p-6 text-center text-xs sm:text-sm text-stone-500">
        ${escapeHtml(emptyMsg)}
      </div>
    `;
  }

  return `
    <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
      ${filtered.map(item => {
        const loc = item[currentLang] || item.es || {};
        const def = loc.significado || item.definicion || '';
        const letter = getInitialLetter(item.palabra);
        return `
          <article class="bg-white border border-stone-200/80 rounded-2xl p-4 shadow-xs flex items-start gap-3">
            <span class="w-8 h-8 rounded-xl bg-terracota/10 text-terracota font-serif font-bold text-sm flex items-center justify-center shrink-0 mt-0.5">
              ${escapeHtml(letter)}
            </span>
            <div class="min-w-0 flex-1 space-y-1">
              <h4 class="font-serif font-bold text-base text-pizarra leading-snug">${escapeHtml(item.palabra)}</h4>
              <p class="text-xs sm:text-sm text-stone-600 leading-relaxed">${escapeHtml(def)}</p>
            </div>
          </article>
        `;
      }).join('')}
    </div>
  `;
}

function buildDiccionarioHtml() {
  const t = getUiTexts();
  const wotd = getWordOfTheDay();
  const wotdLoc = wotd ? (wotd[currentLang] || wotd.es || {}) : null;

  // Letras disponibles realmente en el diccionario
  const letterSet = new Set(diccionarioItems.map(item => getInitialLetter(item.palabra)));
  const availableLetters = Array.from(letterSet).sort((a, b) => a.localeCompare(b, 'es'));

  const lblSearch = currentLang === 'fr'
    ? 'Rechercher un mot ou une expression…'
    : (currentLang === 'en' ? 'Search a local word or expression…' : 'Buscar palabra o significado…');
  const lblAll = currentLang === 'fr' ? 'Toutes' : (currentLang === 'en' ? 'All' : 'Todas');
  const lblWordDay = t.wordOfTheDay || (currentLang === 'fr' ? 'Mot du jour' : (currentLang === 'en' ? 'Word of the day' : 'Palabra del día'));

  const wotdCardHtml = wotd ? `
    <div class="bg-gradient-to-br from-olivo via-[#3E5042] to-pizarra text-white rounded-3xl p-5 shadow-md space-y-3">
      <div class="flex items-center justify-between gap-2">
        <span class="px-2.5 py-1 rounded-full bg-ocre text-pizarra text-[10px] font-bold uppercase tracking-wider">
          ✨ ${escapeHtml(lblWordDay)}
        </span>
        <span class="text-[11px] text-stone-200 font-medium">${diccionarioItems.length} ${currentLang === 'fr' ? 'expressions' : (currentLang === 'en' ? 'entries' : 'expresiones')}</span>
      </div>

      <div class="space-y-1">
        <h3 class="font-serif font-bold text-2xl sm:text-3xl leading-tight">${escapeHtml(wotd.palabra)}</h3>
        <p class="text-xs sm:text-sm text-stone-100 leading-relaxed">${escapeHtml(wotdLoc.significado || '')}</p>
      </div>

      <div class="flex flex-wrap items-center gap-2 pt-1">
        <button type="button" onclick="shareWordInstagramStory()" class="px-3.5 py-2 rounded-xl bg-terracota hover:bg-amber-700 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs transition active:scale-95">
          <span>📸</span>
          <span>Story Instagram</span>
        </button>
        <button type="button" onclick="shareWordWhatsApp()" class="px-3.5 py-2 rounded-xl bg-emerald-600/90 hover:bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1.5 transition active:scale-95">
          <span>💬</span>
          <span>WhatsApp</span>
        </button>
        <button type="button" onclick="shareWordNative()" class="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold inline-flex items-center gap-1.5 transition active:scale-95">
          <span>🔗</span>
          <span>${currentLang === 'fr' ? 'Partager' : (currentLang === 'en' ? 'Share' : 'Compartir')}</span>
        </button>
      </div>
    </div>
  ` : '';

  return `
    <div class="space-y-4">
      ${wotdCardHtml}

      <!-- Buscador instantáneo -->
      <div class="relative">
        <input
          type="search"
          value="${escapeAttr(currentDictSearch)}"
          oninput="updateDictSearch(this.value)"
          placeholder="${escapeAttr(lblSearch)}"
          class="w-full h-11 pl-10 pr-4 rounded-2xl bg-white border border-stone-200 text-sm text-pizarra placeholder:text-stone-400 focus:outline-none focus:border-terracota shadow-xs"
        />
        <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400 pointer-events-none">🔍</span>
      </div>

      <!-- Selector A–Z -->
      <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        <button type="button" onclick="selectDictLetter('TODAS')" class="px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${currentDictLetter === 'TODAS' ? 'bg-terracota text-white shadow-xs' : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-50'}">
          ${escapeHtml(lblAll)}
        </button>
        ${availableLetters.map(letter => `
          <button type="button" onclick="selectDictLetter('${escapeAttr(letter)}')" class="w-8 h-8 rounded-xl text-xs font-bold shrink-0 transition ${currentDictLetter === letter ? 'bg-terracota text-white shadow-xs' : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-50'}">
            ${escapeHtml(letter)}
          </button>
        `).join('')}
      </div>

      <!-- Lista filtrada -->
      <div id="dict-list-container">
        ${buildDictionaryListHtml()}
      </div>
    </div>
  `;
}

// =============================================================================
// EXTRACCIÓN COMPLETA DE CONTENIDO DE CADA FIESTA (COMPATIBLE CON datos.js)
// =============================================================================

/**
 * Formatea un elemento de lista (texto con "Título: descripción" u objeto {titulo, texto}).
 */
function formatFiestaListItem(entry) {
  if (!entry) return '';
  if (typeof entry === 'string') {
    const text = entry.trim();
    if (!text) return '';
    const colonIdx = text.indexOf(':');
    if (colonIdx > 0 && colonIdx <= 65) {
      const head = text.slice(0, colonIdx).trim();
      const tail = text.slice(colonIdx + 1).trim();
      if (tail) {
        return `<strong class="text-pizarra font-semibold">${escapeHtml(head)}:</strong> ${escapeHtml(tail)}`;
      }
    }
    return escapeHtml(text);
  }
  if (typeof entry === 'object') {
    const head = String(entry.titulo || entry.nombre || entry.label || entry.clave || '').trim();
    const body = String(entry.texto || entry.descripcion || entry.detalle || entry.valor || '').trim();
    if (head && body) {
      return `<strong class="text-pizarra font-semibold">${escapeHtml(head)}:</strong> ${escapeHtml(body)}`;
    }
    return escapeHtml(head || body);
  }
  return escapeHtml(String(entry));
}

/**
 * Extrae todos los campos de texto y listas de una fiesta en el idioma activo
 * (con respaldo en español y en la raíz del objeto) para no omitir ningún contenido de datos.js.
 */
function extractFiestaContent(item) {
  const loc = item[currentLang] || item.es || {};
  const es = item.es || {};

  const pick = (...keys) => {
    for (const k of keys) {
      if (loc[k] !== undefined && loc[k] !== null && String(loc[k]).trim() !== '') return loc[k];
      if (es[k] !== undefined && es[k] !== null && String(es[k]).trim() !== '') return es[k];
      if (item[k] !== undefined && item[k] !== null && String(item[k]).trim() !== '') return item[k];
    }
    return '';
  };

  const titulo = String(pick('titulo', 'nombre')).trim();
  const fecha = String(pick('fecha', 'fechas', 'cuando')).trim();
  const subtitulo = String(pick('subtitulo', 'badge', 'etiqueta', 'categoria')).trim();
  const lugar = String(pick('lugar', 'ubicacion', 'donde')).trim();
  const resumen = String(pick('resumen', 'intro')).trim();

  // Recopilación ordenada de todos los párrafos principales sin duplicados
  const paragraphs = [];
  const seen = new Set();
  const pushParagraph = (val) => {
    if (!val) return;
    if (Array.isArray(val)) {
      val.forEach(pushParagraph);
      return;
    }
    const clean = String(val).trim();
    if (!clean) return;
    const norm = normalizeText(clean);
    if (!seen.has(norm)) {
      seen.add(norm);
      paragraphs.push(clean);
    }
  };

  const rawParrafos = loc.parrafos || es.parrafos || item.parrafos;
  const historia = pick('historia', 'relato', 'detalle', 'descripcion', 'texto', 'contenido');
  const p1 = pick('p1');
  const p2 = pick('p2');
  const p3 = pick('p3');

  if (resumen) pushParagraph(resumen);
  if (rawParrafos) pushParagraph(rawParrafos);
  if (p1) pushParagraph(p1);
  if (p2) pushParagraph(p2);
  if (p3) pushParagraph(p3);
  if (historia) pushParagraph(historia);

  // Recopilación de hitos, protagonistas o elementos clave (listas de datos.js)
  const listKeys = [
    'elementos', 'claves', 'destacados', 'hitos', 'protagonistas',
    'detalles', 'puntos', 'momentos', 'actos', 'tradiciones', 'lista', 'actividades', 'items'
  ];
  const listItems = [];
  for (const k of listKeys) {
    const rawList = loc[k] !== undefined ? loc[k] : (es[k] !== undefined ? es[k] : item[k]);
    if (Array.isArray(rawList) && rawList.length > 0) {
      rawList.forEach(entry => {
        const formatted = formatFiestaListItem(entry);
        if (formatted) listItems.push(formatted);
      });
    } else if (typeof rawList === 'string' && rawList.trim()) {
      rawList
        .split(/\r?\n|•/)
        .map(s => s.trim())
        .filter(Boolean)
        .forEach(entry => {
          const formatted = formatFiestaListItem(entry);
          if (formatted) listItems.push(formatted);
        });
    }
  }

  const curiosidad = String(pick('curiosidad', 'sabiasQue', 'nota')).trim();
  const consejo = String(pick('consejo', 'recomendacion', 'tip', 'infoPractica', 'practico')).trim();

  // Respaldo: capturar cualquier campo textual adicional del objeto localizado que no esté contemplado arriba
  const consumedKeys = new Set([
    'id', 'slug', 'foto', 'imagen', 'fotos', 'coords', 'mapsUrl', 'es', 'fr', 'en',
    'titulo', 'nombre', 'fecha', 'fechas', 'cuando', 'subtitulo', 'badge', 'etiqueta', 'categoria',
    'lugar', 'ubicacion', 'donde', 'resumen', 'intro', 'parrafos', 'p1', 'p2', 'p3',
    'historia', 'relato', 'detalle', 'descripcion', 'texto', 'contenido',
    'curiosidad', 'sabiasQue', 'nota', 'consejo', 'recomendacion', 'tip', 'infoPractica', 'practico',
    ...listKeys
  ]);

  Object.entries(loc).forEach(([k, val]) => {
    if (consumedKeys.has(k) || !val) return;
    if (typeof val === 'string' && val.trim()) {
      pushParagraph(val);
    } else if (Array.isArray(val) && val.length > 0) {
      val.forEach(entry => {
        const formatted = formatFiestaListItem(entry);
        if (formatted) listItems.push(formatted);
      });
    }
  });

  return {
    titulo,
    fecha,
    subtitulo,
    lugar,
    resumen: resumen || paragraphs[0] || '',
    paragraphs,
    listItems,
    curiosidad,
    consejo,
    fotoUrl: resolvePhotoPath(item.foto || item.imagen)
  };
}

// =============================================================================
// RENDERIZADO DE LA PESTAÑA TRADICIONES (FIESTAS + DICCIONARIO)
// =============================================================================

function renderTradiciones() {
  const container = document.getElementById('tab-tradiciones');
  if (!container) return;

  const t = getUiTexts();
  const fiestas = (typeof FIESTAS_DATA !== 'undefined' && Array.isArray(FIESTAS_DATA)) ? FIESTAS_DATA : [];
  const isFiestas = currentTradicionFilter !== 'diccionario';

  const title = t.tradicionesTitle || (currentLang === 'fr' ? 'Fêtes & Traditions' : (currentLang === 'en' ? 'Festivals & Traditions' : 'Fiestas y Tradiciones'));
  const subtitle = t.tradicionesSubtitle || (currentLang === 'fr'
    ? 'Célébrations populaires et vocabulaire traditionnel d’Orce.'
    : (currentLang === 'en'
      ? 'Popular celebrations and traditional local vocabulary of Orce.'
      : 'Celebraciones populares, historia viva y diccionario del habla orcerina.'));
  const lblFiestas = t.subFiestas || (currentLang === 'fr' ? 'Fêtes' : (currentLang === 'en' ? 'Festivals' : 'Fiestas'));
  const lblDict = t.subDiccionario || (currentLang === 'fr' ? 'Dictionnaire' : (currentLang === 'en' ? 'Dictionary' : 'Diccionario'));
  const lblVerMas = t.btnVerMas || (currentLang === 'fr' ? 'Voir détails' : (currentLang === 'en' ? 'Read more' : 'Ver historia'));

  const fiestasHtml = fiestas.map(item => {
    const info = extractFiestaContent(item);

    return `
      <article class="bg-white rounded-3xl border border-stone-200/80 shadow-xs overflow-hidden flex flex-col h-full transition hover:shadow-md">
        <div class="relative h-48 bg-gradient-to-br from-terracota to-amber-800 overflow-hidden cursor-pointer group" onclick="openFiestaModal('${escapeAttr(item.id)}')">
          ${info.fotoUrl ? `
            <img src="${escapeAttr(info.fotoUrl)}" alt="${escapeAttr(info.titulo)}" loading="lazy" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" onerror="this.style.display='none'" />
          ` : ''}
          <div class="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent"></div>
          ${info.fecha ? `<span class="absolute top-3 left-3 bg-white/95 text-terracota text-[10px] font-bold px-2.5 py-1 rounded-full shadow-xs">📅 ${escapeHtml(info.fecha)}</span>` : ''}
          <div class="absolute bottom-3 left-3.5 right-3.5 text-white space-y-0.5">
            ${info.subtitulo && info.subtitulo !== info.fecha ? `<p class="text-[11px] font-semibold tracking-wide photo-subtitle-soft truncate">${escapeHtml(info.subtitulo)}</p>` : ''}
            <h3 class="font-serif font-bold text-lg leading-snug photo-title-outline">${escapeHtml(info.titulo)}</h3>
          </div>
        </div>

        <div class="p-4 flex flex-col flex-1 gap-3">
          <p class="text-xs sm:text-sm text-stone-600 leading-relaxed">${escapeHtml(info.resumen)}</p>
          <div class="mt-auto pt-2 border-t border-stone-100">
            <button type="button" onclick="openFiestaModal('${escapeAttr(item.id)}')" class="w-full h-10 px-4 rounded-xl bg-terracota hover:bg-amber-800 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition">
              <span>🎉</span>
              <span>${escapeHtml(lblVerMas)}</span>
            </button>
          </div>
        </div>
      </article>
    `;
  }).join('');

  container.innerHTML = `
    <section class="space-y-4">
      <div class="space-y-1">
        <h2 class="font-serif font-bold text-2xl sm:text-3xl text-pizarra tracking-tight">${escapeHtml(title)}</h2>
        <p class="text-xs sm:text-sm text-stone-500 leading-relaxed">${escapeHtml(subtitle)}</p>
      </div>

      <!-- Selector Fiestas / Diccionario -->
      <div class="flex items-center gap-2">
        <button id="subtab-fiestas" type="button" onclick="setTradicionFilter('fiestas', true)" class="px-3.5 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all ${isFiestas ? 'bg-terracota text-white shadow-xs' : 'bg-white text-stone-600 border border-stone-200'}">
          🎉 ${escapeHtml(lblFiestas)} (${fiestas.length})
        </button>
        <button id="subtab-diccionario" type="button" onclick="setTradicionFilter('diccionario', true)" class="px-3.5 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all ${!isFiestas ? 'bg-terracota text-white shadow-xs' : 'bg-white text-stone-600 border border-stone-200'}">
          🗣️ ${escapeHtml(lblDict)} (${diccionarioItems.length})
        </button>
      </div>

      <!-- Panel Fiestas -->
      <div id="trad-panel-fiestas" class="${isFiestas ? '' : 'hidden'}">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          ${fiestasHtml}
        </div>
      </div>

      <!-- Panel Diccionario -->
      <div id="trad-panel-diccionario" class="${!isFiestas ? '' : 'hidden'}">
        ${buildDiccionarioHtml()}
      </div>
    </section>
  `;
}

// =============================================================================
// MODAL DETALLE DE FIESTA (CONTENIDO COMPLETO)
// =============================================================================

function openFiestaModal(id) {
  if (typeof FIESTAS_DATA === 'undefined' || !Array.isArray(FIESTAS_DATA)) return;
  const item = FIESTAS_DATA.find(f => f.id === id);
  if (!item) return;

  const info = extractFiestaContent(item);
  const lblShare = currentLang === 'fr' ? 'Partager' : (currentLang === 'en' ? 'Share' : 'Compartir');
  const lblClose = currentLang === 'fr' ? 'Fermer' : (currentLang === 'en' ? 'Close' : 'Cerrar');
  const lblClaves = currentLang === 'fr' ? 'Éléments et moments clés' : (currentLang === 'en' ? 'Key traditions & highlights' : 'Elementos y momentos clave');
  const lblCuriosidad = currentLang === 'fr' ? 'À savoir' : (currentLang === 'en' ? 'Did you know?' : '¿Sabías que...?');
  const lblConsejo = currentLang === 'fr' ? 'Conseil pratique' : (currentLang === 'en' ? 'Practical tip' : 'Consejo para el visitante');

  const paragraphsHtml = info.paragraphs.map(p => `
    <p class="text-sm text-stone-700 leading-relaxed whitespace-pre-line">${escapeHtml(p)}</p>
  `).join('');

  const listHtml = info.listItems.length > 0 ? `
    <div class="bg-piedra border border-stone-200/80 rounded-2xl p-4 space-y-2.5">
      <p class="text-[11px] font-bold uppercase tracking-wider text-olivo">🎭 ${escapeHtml(lblClaves)}</p>
      <ul class="space-y-2 text-xs sm:text-sm text-stone-700 leading-relaxed">
        ${info.listItems.map(liHtml => `
          <li class="flex items-start gap-2">
            <span class="text-terracota font-bold shrink-0 mt-0.5">•</span>
            <span class="flex-1">${liHtml}</span>
          </li>
        `).join('')}
      </ul>
    </div>
  ` : '';

  const html = `
    <div class="relative h-56 sm:h-64 bg-stone-900 shrink-0 overflow-hidden">
      ${info.fotoUrl ? `
        <img src="${escapeAttr(info.fotoUrl)}" alt="${escapeAttr(info.titulo)}" onclick="openPhotoLightbox(this)" class="w-full h-full object-cover cursor-zoom-in" onerror="this.style.display='none'" />
      ` : ''}
      <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent pointer-events-none"></div>
      <button type="button" onclick="closeDetailModal()" aria-label="Cerrar" class="absolute top-3 right-3 w-10 h-10 rounded-full bg-black/50 hover:bg-black/70 text-white flex items-center justify-center backdrop-blur-xs transition">
        ✕
      </button>
      <div class="absolute bottom-4 left-4 right-4 text-white pointer-events-none space-y-0.5">
        ${info.fecha ? `<p class="text-xs font-semibold uppercase tracking-wide photo-subtitle-soft">📅 ${escapeHtml(info.fecha)}</p>` : ''}
        <h3 class="font-serif font-bold text-xl sm:text-2xl leading-tight photo-title-outline">${escapeHtml(info.titulo)}</h3>
        ${info.lugar ? `<p class="text-xs font-medium photo-subtitle-soft pt-0.5">📍 ${escapeHtml(info.lugar)}</p>` : ''}
      </div>
    </div>

    <div class="p-5 overflow-y-auto flex-1 space-y-4">
      ${paragraphsHtml}

      ${listHtml}

      ${info.curiosidad ? `
        <div class="bg-amber-50/80 border border-amber-200/80 rounded-2xl p-3.5 space-y-1">
          <p class="text-[11px] font-bold uppercase tracking-wider text-terracota">✨ ${escapeHtml(lblCuriosidad)}</p>
          <p class="text-xs sm:text-sm text-stone-700 leading-relaxed whitespace-pre-line">${escapeHtml(info.curiosidad)}</p>
        </div>
      ` : ''}

      ${info.consejo ? `
        <div class="bg-olivo/10 border border-olivo/20 rounded-2xl p-3.5 space-y-1">
          <p class="text-[11px] font-bold uppercase tracking-wider text-olivo">💡 ${escapeHtml(lblConsejo)}</p>
          <p class="text-xs sm:text-sm text-stone-700 leading-relaxed whitespace-pre-line">${escapeHtml(info.consejo)}</p>
        </div>
      ` : ''}
    </div>

    <div class="p-4 border-t border-stone-200/80 bg-white grid grid-cols-2 gap-2.5 shrink-0 safe-bottom">
      <button type="button" onclick="shareDirectLink('#${escapeAttr(item.id)}', '${escapeAttr(info.titulo)} · Descubre Orce', '${escapeAttr(info.titulo)}')" class="h-11 px-4 rounded-2xl bg-terracota hover:bg-amber-800 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition">
        <span>🔗</span>
        <span>${escapeHtml(lblShare)}</span>
      </button>
      <button type="button" onclick="closeDetailModal()" class="h-11 px-4 rounded-2xl bg-stone-100 hover:bg-stone-200 text-pizarra text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition">
        <span>${escapeHtml(lblClose)}</span>
      </button>
    </div>
  `;

  openDetailModal(html);
}
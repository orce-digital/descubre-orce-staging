// =============================================================================
// DESCUBRE ORCE · MÓDULO ACTIVIDADES (js/actividades.js)
// Fuencaliente, Cruz de Rapamonteras, Rutas de Senderismo + PDF y Calendario.
// =============================================================================

let calendarViewDate = new Date();
let selectedCalendarDateKey = null; // null = no muestra eventos hasta pulsar un día

function toDateKey(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function changeCalendarMonth(delta) {
  calendarViewDate = new Date(calendarViewDate.getFullYear(), calendarViewDate.getMonth() + delta, 1);
  selectedCalendarDateKey = null;
  renderCalendarBlock();
}

function selectCalendarDay(dateKey) {
  selectedCalendarDateKey = (selectedCalendarDateKey === dateKey) ? null : dateKey;
  renderCalendarBlock();
}

function focusCalendarDate(dateKey) {
  const m = String(dateKey || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) {
    calendarViewDate = new Date(Number(m[1]), Number(m[2]) - 1, 1);
    selectedCalendarDateKey = dateKey;
    renderCalendarBlock();
  }
  const el = document.getElementById('agenda-section');
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// =============================================================================
// RENDERIZADO PRINCIPAL DE LA PESTAÑA ACTIVIDADES
// =============================================================================

function renderActividades() {
  const container = document.getElementById('tab-actividades');
  if (!container) return;

  const t = getUiTexts();
  const title = t.actividadesTitle || (currentLang === 'fr' ? 'Activités, Nature & Agenda' : (currentLang === 'en' ? 'Activities, Nature & Events' : 'Qué hacer, Naturaleza y Agenda'));
  const subtitle = t.actividadesSubtitle || (currentLang === 'fr'
    ? 'Source thermale de Fuencaliente, randonnées et agenda culturel d’Orce.'
    : (currentLang === 'en'
      ? 'Fuencaliente natural spring, hiking trails and Orce’s cultural calendar.'
      : 'Agenda cultural, Manantial de Fuencaliente, miradores y rutas de senderismo en Orce.'));
  const agendaTitle = currentLang === 'fr'
    ? 'Agenda Culturel'
    : (currentLang === 'en' ? 'Cultural Calendar' : 'Agenda Cultural');
  const agendaSubtitle = currentLang === 'fr'
    ? 'Appuyez sur une date surlignée pour voir les activités du jour.'
    : (currentLang === 'en'
      ? 'Tap any highlighted date to see that day’s activities.'
      : 'Pulsa en una fecha marcada para consultar las actividades del día.');

  const natureCardsHtml = buildNatureHighlightsHtml();
  const rutasHtml = buildRutasSenderismoHtml();

  container.innerHTML = `
    <section class="space-y-6">
      <div class="space-y-1">
        <h2 class="font-serif font-bold text-2xl sm:text-3xl text-pizarra tracking-tight">${escapeHtml(title)}</h2>
        <p class="text-xs sm:text-sm text-stone-500 leading-relaxed">${escapeHtml(subtitle)}</p>
      </div>

      <!-- Agenda Cultural Interactiva (Google Sheets) al principio -->
      <section id="agenda-section" class="space-y-3">
        <div class="flex items-center justify-between gap-2">
          <div>
            <h3 class="font-serif font-bold text-xl text-pizarra">📅 ${escapeHtml(agendaTitle)}</h3>
            <p class="text-xs text-stone-500">${escapeHtml(agendaSubtitle)}</p>
          </div>
        </div>
        <div id="agenda-calendar-container"></div>
      </section>

      <!-- Imprescindibles de Naturaleza: Fuencaliente y Cruz de Rapamonteras -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        ${natureCardsHtml}
      </div>

      <!-- Rutas de Senderismo con descarga en PDF -->
      ${rutasHtml}
    </section>
  `;

  renderCalendarBlock();
}

/**
 * Construye las tarjetas de Fuencaliente y Cruz de Rapamonteras.
 */
function buildNatureHighlightsHtml() {
  const items = [];
  if (typeof FUENCALIENTE_DATA !== 'undefined' && FUENCALIENTE_DATA) {
    items.push({ key: 'fuencaliente', data: FUENCALIENTE_DATA, icon: '💧' });
  }
  if (typeof RAPAMONTERAS_DATA !== 'undefined' && RAPAMONTERAS_DATA) {
    items.push({ key: 'rapamonteras', data: RAPAMONTERAS_DATA, icon: '⛰️' });
  }

  const lblMap = currentLang === 'fr' ? 'Comment y aller' : (currentLang === 'en' ? 'Directions' : 'Cómo llegar');

  return items.map(({ key, data, icon }) => {
    const loc = data[currentLang] || data.es || {};
    const titulo = loc.titulo || data.titulo || '';
    const badge = loc.badge || '';
    const desc = loc.descripcion || loc.resumen || '';
    const detalle = loc.detalle || loc.aviso || loc.consejo || '';
    const fotoUrl = resolvePhotoPath(data.foto || data.imagen);

    return `
      <article class="bg-white rounded-3xl border border-stone-200/80 shadow-xs overflow-hidden flex flex-col h-full">
        <div class="relative h-48 bg-gradient-to-br from-olivo to-pizarra overflow-hidden">
          ${fotoUrl ? `
            <img src="${escapeAttr(fotoUrl)}" alt="${escapeAttr(titulo)}" loading="lazy" onclick="openPhotoLightbox(this)" class="w-full h-full object-cover cursor-zoom-in" onerror="this.style.display='none'" />
          ` : ''}
          <div class="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent pointer-events-none"></div>
          ${badge ? `<span class="absolute top-3 left-3 bg-white/95 text-olivo text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-xs">${icon} ${escapeHtml(badge)}</span>` : ''}
          <h3 class="absolute bottom-3 left-3.5 right-3.5 font-serif font-bold text-lg sm:text-xl leading-snug pointer-events-none photo-title-outline">${escapeHtml(titulo)}</h3>
        </div>

        <div class="p-4 flex flex-col flex-1 gap-3">
          <p class="text-xs sm:text-sm text-stone-600 leading-relaxed">${escapeHtml(desc)}</p>
          ${detalle ? `<p class="text-xs text-olivo bg-olivo/10 border border-olivo/15 rounded-2xl p-3 leading-relaxed">${escapeHtml(detalle)}</p>` : ''}

          <div class="mt-auto pt-2">
            <button type="button" onclick="openNatureRoute('${key}')" class="w-full h-10 px-4 rounded-xl bg-olivo hover:bg-[#3a4a3e] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition">
              <span>📍</span>
              <span>${escapeHtml(lblMap)}</span>
            </button>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

function openNatureRoute(key) {
  const data = key === 'fuencaliente'
    ? (typeof FUENCALIENTE_DATA !== 'undefined' ? FUENCALIENTE_DATA : null)
    : (typeof RAPAMONTERAS_DATA !== 'undefined' ? RAPAMONTERAS_DATA : null);
  if (!data) return;
  const loc = data[currentLang] || data.es || {};
  openRouteMapModal({
    titulo: loc.titulo || data.titulo || 'Orce',
    coords: data.coords,
    mapsUrl: data.mapsUrl
  });
}

// =============================================================================
// RUTAS DE SENDERISMO Y GENERADOR DE PDF (jsPDF)
// =============================================================================

function buildRutasSenderismoHtml() {
  if (typeof RUTAS_DATA === 'undefined' || !Array.isArray(RUTAS_DATA) || RUTAS_DATA.length === 0) return '';

  const sectionTitle = currentLang === 'fr'
    ? '🥾 Sentiers de randonnée'
    : (currentLang === 'en' ? '🥾 Hiking Trails' : '🥾 Rutas de Senderismo');
  const lblPdf = currentLang === 'fr' ? 'Fiche PDF' : (currentLang === 'en' ? 'PDF Guide' : 'Descargar PDF');
  const lblWikiloc = 'Wikiloc';

  const cards = RUTAS_DATA.map((ruta, index) => {
    const loc = ruta[currentLang] || ruta.es || {};
    const titulo = loc.titulo || ruta.titulo || '';
    const desc = loc.descripcion || loc.resumen || '';
    const dificultad = loc.dificultad || ruta.dificultad || '';
    const wikiloc = ruta.wikilocUrl || ruta.wikiloc || ruta.url || '';
    const fotoUrl = resolvePhotoPath(ruta.foto || ruta.imagen);

    return `
      <article class="bg-white rounded-3xl border border-stone-200/80 overflow-hidden shadow-xs flex flex-col h-full">
        ${fotoUrl ? `
          <div class="h-40 bg-stone-100 overflow-hidden">
            <img src="${escapeAttr(fotoUrl)}" alt="${escapeAttr(titulo)}" loading="lazy" onclick="openPhotoLightbox(this)" class="w-full h-full object-cover cursor-zoom-in" onerror="this.style.display='none'" />
          </div>
        ` : ''}
        <div class="p-4 flex flex-col gap-3 flex-1">
          <div class="space-y-1">
            <div class="flex flex-wrap items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider">
              ${ruta.distancia ? `<span class="px-2 py-0.5 rounded-full bg-piedra text-pizarra border border-stone-200">📏 ${escapeHtml(ruta.distancia)}</span>` : ''}
              ${ruta.duracion ? `<span class="px-2 py-0.5 rounded-full bg-piedra text-pizarra border border-stone-200">⏱️ ${escapeHtml(ruta.duracion)}</span>` : ''}
              ${dificultad ? `<span class="px-2 py-0.5 rounded-full bg-terracota/10 text-terracota">⛰️ ${escapeHtml(dificultad)}</span>` : ''}
            </div>
            <h4 class="font-serif font-bold text-base sm:text-lg text-pizarra leading-snug pt-0.5">${escapeHtml(titulo)}</h4>
          </div>

          <p class="text-xs sm:text-sm text-stone-600 leading-relaxed flex-1">${escapeHtml(desc)}</p>

          <div class="grid ${wikiloc ? 'grid-cols-2' : 'grid-cols-1'} gap-2 pt-2 border-t border-stone-100">
            <button type="button" onclick="downloadRutaPdf(${index})" class="h-10 px-3 rounded-xl bg-terracota hover:bg-amber-800 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition">
              <span>📄</span>
              <span>${escapeHtml(lblPdf)}</span>
            </button>
            ${wikiloc ? `
              <a href="${escapeAttr(wikiloc)}" target="_blank" rel="noopener" class="h-10 px-3 rounded-xl bg-olivo/10 hover:bg-olivo/15 text-olivo border border-olivo/20 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition">
                <span>🧭</span>
                <span>${lblWikiloc}</span>
              </a>
            ` : ''}
          </div>
        </div>
      </article>
    `;
  }).join('');

  return `
    <section class="space-y-3">
      <h3 class="font-serif font-bold text-xl text-pizarra">${sectionTitle}</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        ${cards}
      </div>
    </section>
  `;
}

function downloadRutaPdf(index) {
  if (typeof RUTAS_DATA === 'undefined' || !RUTAS_DATA[index]) return;
  if (!window.jspdf || !window.jspdf.jsPDF) {
    showToast('Librería PDF no disponible sin conexión');
    return;
  }

  try {
    const ruta = RUTAS_DATA[index];
    // Los PDFs se generan en español manteniendo los topónimos originales
    const loc = ruta.es || ruta[currentLang] || {};
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });

    // Cabecera terracota
    doc.setFillColor(184, 93, 59);
    doc.rect(0, 0, 210, 34, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('DESCUBRE ORCE · GEOPARQUE DE GRANADA', 16, 13);
    doc.setFontSize(17);
    doc.text(String(loc.titulo || ruta.titulo || 'Ruta de Senderismo'), 16, 24);

    // Ficha técnica
    let y = 46;
    doc.setTextColor(38, 41, 38);
    doc.setFontSize(11);
    const meta = [
      ruta.distancia ? `Distancia: ${ruta.distancia}` : '',
      ruta.duracion ? `Duración: ${ruta.duracion}` : '',
      (loc.dificultad || ruta.dificultad) ? `Dificultad: ${loc.dificultad || ruta.dificultad}` : '',
      ruta.desnivel ? `Desnivel: ${ruta.desnivel}` : ''
    ].filter(Boolean).join('   |   ');

    if (meta) {
      doc.setFont('helvetica', 'bold');
      doc.text(meta, 16, y);
      y += 10;
    }

    // Descripción
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    const descLines = doc.splitTextToSize(String(loc.descripcion || loc.resumen || ''), 178);
    doc.text(descLines, 16, y);
    y += descLines.length * 6 + 8;

    // Puntos de interés o consejos si existen
    const extras = loc.puntos || loc.consejos || loc.detalle || '';
    if (extras) {
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(74, 93, 78);
      doc.text('Recomendaciones y puntos clave:', 16, y);
      y += 7;
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(38, 41, 38);
      const extraText = Array.isArray(extras) ? extras.map(p => `• ${p}`).join('\n') : String(extras);
      const extraLines = doc.splitTextToSize(extraText, 178);
      doc.text(extraLines, 16, y);
      y += extraLines.length * 6 + 8;
    }

    // Pie de página
    doc.setFontSize(9);
    doc.setTextColor(120, 113, 108);
    doc.text('Guía digital oficial: https://descubreorce.es · Lleva agua, calzado cómodo y respeta el entorno natural.', 16, 282);

    const safeName = normalizeText(loc.titulo || 'ruta-orce').replace(/[^a-z0-9]+/g, '-');
    doc.save(`descubre-orce-${safeName}.pdf`);
    showToast('Ficha PDF descargada');
  } catch (err) {
    showToast('No se pudo generar el PDF');
  }
}

// =============================================================================
// CALENDARIO INTERACTIVO (SOLO MUESTRA ACTIVIDADES AL PULSAR UNA FECHA)
// =============================================================================

function renderCalendarBlock() {
  const box = document.getElementById('agenda-calendar-container');
  if (!box) return;

  const year = calendarViewDate.getFullYear();
  const month = calendarViewDate.getMonth();
  const locale = currentLang === 'fr' ? 'fr-FR' : (currentLang === 'en' ? 'en-GB' : 'es-ES');
  const monthLabel = calendarViewDate.toLocaleDateString(locale, { month: 'long', year: 'numeric' });
  const dayNames = currentLang === 'fr'
    ? ['L', 'M', 'M', 'J', 'V', 'S', 'D']
    : (currentLang === 'en' ? ['M', 'T', 'W', 'T', 'F', 'S', 'S'] : ['L', 'M', 'X', 'J', 'V', 'S', 'D']);

  // Agrupar eventos por YYYY-MM-DD
  const eventsByDay = {};
  agendaEvents.forEach(ev => {
    if (!ev.dateObj) return;
    const key = toDateKey(ev.dateObj);
    if (!eventsByDay[key]) eventsByDay[key] = [];
    eventsByDay[key].push(ev);
  });

  const firstDay = new Date(year, month, 1);
  const startOffset = (firstDay.getDay() + 6) % 7; // Lunes = 0
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayKey = toDateKey(new Date());

  let cellsHtml = '';
  for (let i = 0; i < startOffset; i++) {
    cellsHtml += '<div class="h-10"></div>';
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dObj = new Date(year, month, day);
    const key = toDateKey(dObj);
    const hasEvents = Boolean(eventsByDay[key] && eventsByDay[key].length > 0);
    const isSelected = selectedCalendarDateKey === key;
    const isToday = todayKey === key;

    let cls = 'h-10 rounded-xl text-xs font-semibold flex flex-col items-center justify-center relative transition ';
    if (isSelected) {
      cls += 'bg-terracota text-white shadow-xs';
    } else if (hasEvents) {
      cls += 'bg-terracota/12 text-terracota font-bold hover:bg-terracota/20 cursor-pointer';
    } else if (isToday) {
      cls += 'bg-stone-100 text-pizarra border border-stone-300';
    } else {
      cls += 'text-stone-600 hover:bg-stone-50';
    }

    cellsHtml += `
      <button type="button" onclick="selectCalendarDay('${key}')" class="${cls}">
        <span>${day}</span>
        ${hasEvents ? `<span class="w-1.5 h-1.5 rounded-full mt-0.5 ${isSelected ? 'bg-white' : 'bg-terracota'}"></span>` : ''}
      </button>
    `;
  }

  // Panel de resultados SOLO cuando el usuario ha pulsado una fecha
  let detailHtml = '';
  if (selectedCalendarDateKey) {
    const dayEvents = eventsByDay[selectedCalendarDateKey] || [];
    if (dayEvents.length === 0) {
      detailHtml = `
        <div class="bg-piedra border border-stone-200/80 rounded-2xl p-4 text-center text-xs text-stone-500">
          ${currentLang === 'fr' ? 'Aucune activité programmée ce jour-là.' : (currentLang === 'en' ? 'No activities scheduled for this date.' : 'No hay actividades programadas para este día.')}
        </div>
      `;
    } else {
      detailHtml = `
        <div class="space-y-3">
          ${dayEvents.map(ev => {
            const evTitle = typeof getEventField === 'function' ? getEventField(ev, 'titulo') : ev.titulo;
            const evDesc = typeof getEventField === 'function' ? getEventField(ev, 'descripcion') : ev.descripcion;
            return `
            <article class="bg-white border border-stone-200/80 rounded-2xl p-4 shadow-xs space-y-2">
              <div class="flex items-start justify-between gap-2">
                <div class="space-y-0.5">
                  <div class="flex flex-wrap items-center gap-2 text-[11px] font-bold text-terracota">
                    <span>📅 ${formatEventDateShort(ev.dateObj)}</span>
                    ${ev.hora ? `<span>· 🕒 ${escapeHtml(ev.hora)}</span>` : ''}
                    ${ev.categoria ? `<span class="px-2 py-0.5 rounded-full bg-piedra text-stone-600">${escapeHtml(ev.categoria)}</span>` : ''}
                  </div>
                  <h4 class="font-serif font-bold text-base text-pizarra">${escapeHtml(evTitle)}</h4>
                </div>
              </div>
              ${ev.lugar ? `<p class="text-xs font-medium text-olivo">📍 ${escapeHtml(ev.lugar)}</p>` : ''}
              ${evDesc ? `<p class="text-xs sm:text-sm text-stone-600 leading-relaxed">${escapeHtml(evDesc)}</p>` : ''}
              ${ev.cartel ? `
                <div class="pt-1">
                  <button type="button" onclick="openPosterLightbox('${escapeAttr(ev.cartel)}', '${escapeAttr(evTitle)}')" class="px-3.5 py-2 rounded-xl bg-terracota/10 hover:bg-terracota/15 text-terracota text-xs font-bold inline-flex items-center gap-1.5 transition">
                    <span>🖼️</span>
                    <span>${currentLang === 'fr' ? 'Voir l’affiche' : (currentLang === 'en' ? 'View poster' : 'Ver cartel')}</span>
                  </button>
                </div>
              ` : ''}
            </article>
          `;
          }).join('')}
        </div>
      `;
    }
  } else {
    const promptMsg = !agendaLoaded
      ? 'Cargando agenda cultural…'
      : (currentLang === 'fr'
        ? 'Sélectionnez une date surlignée dans le calendrier pour consulter ses activités.'
        : (currentLang === 'en'
          ? 'Select a highlighted date on the calendar to view its activities.'
          : 'Pulsa en cualquier fecha marcada del calendario para ver las actividades de ese día.'));

    detailHtml = `
      <div class="bg-piedra/70 border border-dashed border-stone-300 rounded-2xl p-4 text-center text-xs text-stone-500">
        ${promptMsg}
      </div>
    `;
  }

  box.innerHTML = `
    <div class="bg-white rounded-3xl border border-stone-200/80 p-4 shadow-xs space-y-4">
      <div class="flex items-center justify-between gap-2">
        <button type="button" onclick="changeCalendarMonth(-1)" aria-label="Mes anterior" class="w-9 h-9 rounded-xl bg-stone-100 hover:bg-stone-200 text-pizarra font-bold flex items-center justify-center transition">←</button>
        <p class="font-serif font-bold text-base text-pizarra capitalize">${escapeHtml(monthLabel)}</p>
        <button type="button" onclick="changeCalendarMonth(1)" aria-label="Mes siguiente" class="w-9 h-9 rounded-xl bg-stone-100 hover:bg-stone-200 text-pizarra font-bold flex items-center justify-center transition">→</button>
      </div>

      <div class="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-stone-400">
        ${dayNames.map(d => `<div>${d}</div>`).join('')}
      </div>

      <div class="grid grid-cols-7 gap-1">
        ${cellsHtml}
      </div>

      ${detailHtml}
    </div>
  `;
}
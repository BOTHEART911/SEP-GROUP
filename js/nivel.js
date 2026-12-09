/* ============================================================
 * SEP GROUP — VISTA NIVEL DE INGLÉS (Fase 3 SEP · Entrega 5 · 17/08/2026)
 * © Oscar Polanía — Experto en Soluciones Digitales · +57 310 323 0712
 * Software propietario; cualquier modificación por terceros anula
 * la garantía de funcionamiento.
 * ------------------------------------------------------------
 * Qué es: la pantalla donde se registra el resultado del SET (SEP
 * English Test). Vive dentro de "Procesos" y solo entran
 * SUPERUSUARIO y DESARROLLADOR.
 *
 * Cómo funciona, igual que la vista Contador para que no haya que
 * aprender nada nuevo:
 *   · Resumen tocable arriba (los 5 estados) que filtra al tocarlo.
 *   · Pastillas de filtro (Estado · Nivel) con hoja inferior.
 *   · Buscador por nombre, documento, WhatsApp, N° o correo.
 *   · Tarjetas con la foto del estudiante (mientras no exista, el
 *     avatar genérico que ya usa la app) y su estado.
 *   · Vista EN VIVO: escucha /meta/nivel_rev en Firebase y, si no
 *     hay Firebase, sondea cada 12 s.
 *
 * FASE 3.3 · TANDA B (20/08/2026) — PAGO DE LA OFERTA. La tarjeta
 * muestra quién ya pagó la oferta de empleo (y cuándo se le validó), y
 * hay una CUARTA pastilla de filtro para ver de una a los que pagaron
 * o a los que faltan. El dato no vive en esta hoja: lo escribe el
 * contador en su vista y el backend lo lee de CONTADOR, así que aquí
 * no hay nada que marcar ni que guardar.
 *
 * ENTREGA 5 (17/08/2026) — se encendió todo lo que hasta ayer se
 * pintaba apagado:
 *   · El check "Aprobado" crea la hoja de vida en PDF y le reenvía al
 *     estudiante el mensaje de las ofertas de empleo.
 *   · Desmarcarlo no desmarca: abre la reapertura de bloques, para
 *     devolverle al estudiante solo lo que hay que corregir.
 *   · "Ver formulario" abre su formulario completo en solo lectura y
 *     "Ver HV" abre la hoja de vida sin salir de la app.
 * Todo eso vive en js/nivel-perfil.js (el módulo NPERFIL), que se
 * carga JUSTO DESPUÉS de este archivo. Aquí solo se le llama, y
 * siempre comprobando que exista: si el archivo no cargó, la
 * pantalla del puntaje sigue funcionando igual.
 *
 * Usa de app.js: apiGet, apiPost, showView, esc_, currentUser,
 * driveImg_, USR_FOTO_FALLBACK.
 * ============================================================ */

const NIVE = {
  registros: [], catalogo: null, actual: null, sheetKey: null,
  filtroEstado: '__ALL__', filtroNivel: '__ALL__',
  /* AJUSTE 3 (19/08/2026) */
  filtroInvitacion: '__ALL__',
  /* FASE 3.3 · tanda B (20/08/2026) — pago de la oferta de empleo. */
  filtroOferta: '__ALL__',
  /* 17/11/2026 (Javier, puntos 5 y 18) — etapa de la oferta. */
  filtroEtapa: '__ALL__',
  filtroTexto: '', cargado: false,
  /* FASE 4 · ENTREGA 5 — punto 2.3 (los retirados salen de la vista
     principal), 3.2 (filtro por Asesor de Procesos, solo Superadmin)
     y 3.4 (los cuatro indicadores del tablero, que funcionan como
     filtro). Los tres nacen apagados en cada entrada. */
  verRetirados: false,
  filtroAsesorProc: '__ALL__',
  filtroIndicador: ''
};

const NIVE_SIN_NIVEL = '— Sin puntaje —';

const NIVE_FILTROS = [
  { key: 'estado', allLabel: 'Todos los resultados', titulo: 'Filtrar por resultado', ic: '🏷️', color: '#263143' },
  { key: 'nivel',  allLabel: 'Todos los niveles',    titulo: 'Filtrar por nivel',     ic: '🗣️', color: '#0891b2' },
  /* AJUSTE 3 (19/08/2026) — pastilla propia de la invitación. */
  { key: 'invitacion', allLabel: 'Todas las invitaciones', titulo: 'Filtrar por invitación', ic: '✉️', color: '#7c3aed' },
  /* FASE 3.3 · tanda B (20/08/2026) — cuarta pastilla: quién pagó ya la
     oferta de empleo. El dato viene de la vista Contador (check "Pago
     oferta OK" + su comprobante), no de esta hoja. */
  { key: 'oferta', allLabel: 'Todos los pagos', titulo: 'Filtrar por pago de la oferta', ic: '💵', color: '#0f766e' },
  /* 17/11/2026 (Javier, puntos 5 y 18) — quién falta por aplicar al
     Sponsor y quién ya está Contratado. Mismos datos de siempre: la
     selección activa (OFERTAS_SELECCION) y el estado del participante. */
  { key: 'etapa', allLabel: 'Todas las etapas de oferta', titulo: 'Filtrar por etapa de la oferta', ic: '💼', color: '#1d4ed8' }
];

/* 17/11/2026 — valores de la pastilla de etapa. Pendiente aplicación =
   ya eligió oferta en SEP y no está marcada «Aplicada al Sponsor» (es
   justo a quien el botón le aplica). Contratado = estado actual. */
const NIVE_ETAPA = {
  PEND_APL:   { valor: 'PEND_APL',   label: 'Pendiente aplicación', ic: '📤', color: '#d97706' },
  CONTRATADO: { valor: 'CONTRATADO', label: 'Contratado',           ic: '🤝', color: '#15803d' }
};
function nivePendAplicacion_(r) {
  const s = r && r.seleccion;
  return !!(s && s.selId && s.estado === 'SELECCIONADA' && !s.aplicada && !r.retirado);
}
function niveEtapaDe_(r) {
  if (nivePendAplicacion_(r)) return 'PEND_APL';
  if (r && r.est === 'CONTRATADO') return 'CONTRATADO';
  return '';
}

/* FASE 4 · ENTREGA 5 · 3.2 — la quinta pastilla, solo para quien ve a
   todos. Un usuario de PROCESOS no la necesita: el servidor ya le
   manda únicamente los suyos. */
const NIVE_FILTRO_ASESOR = { key: 'asesorProc', allLabel: 'Todos los asesores',
  titulo: 'Filtrar por Asesor de Procesos', ic: '🧭', color: '#7c3aed' };
const NIVE_SIN_ASESOR = '— Sin asesor —';

function niveVeTodos_() { return !!(NIVE.catalogo?.permisos?.verTodos); }
function nivePuedeRetirar_() { return !!(NIVE.catalogo?.permisos?.retirar); }
/* FASE 4.1 · punto 5 — reactivar quedó SOLO en Superadmin (y DEV). A
   quien no puede no se le deja un botón muerto: se le dice a quién
   pedírselo. */
function nivePuedeReactivar_() { return !!(NIVE.catalogo?.permisos?.reactivar); }
function nivePuedeReasignar_() { return !!(NIVE.catalogo?.permisos?.reasignar); }
/* FASE 5.1 · D — Inactivo (Procesos y Superadmin). */
function nivePuedeInactivar_() { return !!(NIVE.catalogo?.permisos?.inactivar); }
function niveFiltrosVisibles_() {
  return niveVeTodos_() ? NIVE_FILTROS.concat([NIVE_FILTRO_ASESOR]) : NIVE_FILTROS;
}
function niveAsesorDe_(r) { return String(r.asesorProcesos || '').trim() || NIVE_SIN_ASESOR; }

/* La RAÍZ de la cascada. Aquí se aplican las tres capas nuevas antes
   que cualquier pastilla, para que todos los conteos cuadren solos:
   retirados sí/no (2.3), asesor (3.2) e indicador del tablero (3.4). */
/* 5.5-D — raíz de todos los conteos: retirados/activos + buscador. Así
   el número de cada pastilla, de cada opción y de los KPIs es lo que
   queda en pantalla. */
function niveRaiz_() {
  const base = NIVE.registros.filter(r => !!r.retirado === !!NIVE.verRetirados);
  const txt = niveNormBusq_(String(NIVE.filtroTexto || '').trim());
  if (!txt) return base;
  return base.filter(r =>
    niveNormBusq_(r.nombres + ' ' + r.apellidos).includes(txt) ||
    String(r.documento || '').includes(txt) ||
    String(r.whatsapp || '').includes(txt) ||
    String(r.n).includes(txt) ||
    niveNormBusq_(r.correo).includes(txt) ||
    (typeof NOPER !== 'undefined' && niveNormBusq_(NOPER.textoOferta(r)).includes(txt)));   // F7 · H12: también la oferta
}
function niveVisibles_() {
  let base = niveRaiz_();
  if (NIVE.filtroAsesorProc !== '__ALL__') {
    base = base.filter(r => MULTI.pasa(NIVE.filtroAsesorProc, v => niveAsesorDe_(r) === v));   // F7 · H3
  }
  if (NIVE.filtroIndicador && NIVE.filtroIndicador !== 'RETIRADOS') {
    base = base.filter(r => r.indicador === NIVE.filtroIndicador);
  }
  return base;
}

/* AJUSTE 3 — valores del filtro de invitación. */
const NIVE_INV = {
  SI: { valor: 'SI', label: 'Con invitación', ic: '✉️', color: '#7c3aed' },
  NO: { valor: 'NO', label: 'Sin invitación', ic: '📭', color: '#94a3b8' }
};

/* FASE 3.3 · tanda B — valores del filtro del pago de la oferta.
   "Pagada" es la pareja completa: el check Y el comprobante. Es la
   misma regla que le abre el formulario al estudiante, así que la
   pastilla dice exactamente quién ya puede llenarlo. */
const NIVE_OFE = {
  SI: { valor: 'SI', label: 'Oferta pagada',  ic: '💵', color: '#0f766e' },
  NO: { valor: 'NO', label: 'Sin pago de oferta', ic: '⏳', color: '#94a3b8' }
};

/* ============================================================
   ENTRADA
   ============================================================ */
/* FASE 3.1 — la puerta mira TODOS los roles del usuario, no solo el
   principal. Hasta hoy comparaba únicamente currentUser.rol, así que
   el rol PROCESOS (creado en la Entrega 1 de esta fase) llegaba al
   tile de Procesos y aquí se estrellaba, y un COMERCIAL+PROCESOS
   tampoco entraba. El backend ya los deja pasar (requireNivel_). */
function niveMisRoles_() {
  if (typeof misRoles_ === 'function') return misRoles_(currentUser) || [];
  const u = currentUser || {};
  const lista = (Array.isArray(u.roles) && u.roles.length) ? u.roles : [u.rol];
  return lista.map(r => String(r || '').toUpperCase()).filter(Boolean);
}
function nivePuedeEntrar_() {
  const mios = niveMisRoles_();
  return ['DESARROLLADOR', 'SUPERUSUARIO', 'PROCESOS'].some(r => mios.indexOf(r) >= 0);
}

async function abrirNivel_() {
  if (!nivePuedeEntrar_()) {
    Swal.fire({ icon: 'warning', title: 'Sin permiso', text: 'Solo SUPERUSUARIO o DESARROLLADOR entran a Participantes.' });
    return;
  }
  showView('nivel');
  if (!NIVE.cargado) await cargarNivel_();
  else { renderNiveFiltros_(); renderNiveCards_(); recargarNivel_(true); }
}

async function cargarNivel_() {
  try {
    const d = await apiGet('nivelInit', { usuarioId: currentUser.id }, { vista: 'nivel' });
    NIVE.catalogo  = d.catalogo;
    estPartCargar_(d.catalogo && d.catalogo.estadosPart);         // FASE 5.1 · D
    TEMP.set(d.temporadas); TEMP.montar('nivel');                  // FASE 5.1
    NIVE.todos     = d.registros || [];
    NIVE.firma     = JSON.stringify(NIVE.todos);                    // 19/10
    NIVE.registros = TEMP.filtrar(NIVE.todos);
    NIVE.cargado   = true;
    renderNiveFiltros_(); renderNiveCards_(); renderNiveResumen_();
  } catch (e) {
    if (esCorte_(e)) return;
    Swal.fire({ icon: 'error', title: 'No se pudo cargar', text: String(e.message || e) });
  }
}

/* FASE 5.1 — cambio de año: se recalcula lo visible, sin viajar. */
TEMP.alCambiar(() => {
  if (!NIVE.cargado || !NIVE.todos) return;
  NIVE.registros = TEMP.filtrar(NIVE.todos);
  try { renderNiveFiltros_(); renderNiveCards_(); renderNiveResumen_(); } catch (e) { console.error(e); }
});

async function recargarNivel_(silencioso) {
  try {
    const nuevos = await apiGet('listNivel', { usuarioId: currentUser.id }, { silent: !!silencioso, vista: 'nivel' });
    /* 19/10 — el refresco en vivo que trae lo mismo no repinta nada. */
    const firma = JSON.stringify(nuevos || []);
    if (silencioso && NIVE.firma === firma) return;
    NIVE.firma = firma;
    NIVE.todos = nuevos;
    NIVE.registros = TEMP.filtrar(NIVE.todos);                      // FASE 5.1
    renderNiveFiltros_(); renderNiveCards_(); renderNiveResumen_();
  } catch (e) {
    if (!silencioso && !esCorte_(e)) Swal.fire({ icon: 'error', title: 'No se pudo actualizar', text: String(e.message || e) });
  }
}

/* ============================================================
   FILTROS EN CASCADA (mismo motor que el Contador)
   ============================================================ */
function niveNivelDe_(r) { return String(r.nivel || '').trim() || NIVE_SIN_NIVEL; }

function niveValFiltro_(k) {
  if (k === 'asesorProc') return NIVE.filtroAsesorProc;   // ENTREGA 5 · 3.2
  if (k === 'estado') return NIVE.filtroEstado;
  if (k === 'nivel')  return NIVE.filtroNivel;
  if (k === 'oferta') return NIVE.filtroOferta;   // FASE 3.3 · tanda B
  if (k === 'etapa')  return NIVE.filtroEtapa;    // 17/11/2026
  return NIVE.filtroInvitacion;   // AJUSTE 3
}
/* FASE 7 · H3 (pliego 8.3) — cada pastilla admite VARIOS valores (O) y
   se combina con las demás (Y): ya no se borran en cascada. El valor es
   '__ALL__' o un arreglo; los conteos de cada hoja salen de todos los
   demás filtros puestos (niveFiltrada_). */
function niveSetFiltro_(k, v) {
  v = MULTI.norm(v) || '__ALL__';
  if (k === 'asesorProc') NIVE.filtroAsesorProc = v;
  else if (k === 'estado') NIVE.filtroEstado = v;
  else if (k === 'nivel') NIVE.filtroNivel = v;
  else if (k === 'invitacion') NIVE.filtroInvitacion = v;
  else if (k === 'oferta') NIVE.filtroOferta = v;
  else NIVE.filtroEtapa = v;
}
const NIVE_FX_VAL = {
  asesorProc: r => niveAsesorDe_(r), estado: r => r.estado, nivel: r => niveNivelDe_(r),
  invitacion: r => niveInvDe_(r), oferta: r => niveOfeDe_(r), etapa: r => niveEtapaDe_(r)
};
function niveFiltrada_(salvo) {
  let b = niveRaiz_();
  if (NIVE.filtroIndicador && NIVE.filtroIndicador !== 'RETIRADOS') b = b.filter(r => r.indicador === NIVE.filtroIndicador);
  Object.keys(NIVE_FX_VAL).forEach(k => {
    if (k === salvo) return;
    const v = MULTI.norm(niveValFiltro_(k)); if (!v) return;
    b = b.filter(r => v.indexOf(NIVE_FX_VAL[k](r)) >= 0);
  });
  return b;
}
function niveBaseEstado_() {
  const base = niveVisibles_();   // ENTREGA 5 — retirados · asesor · indicador
  return base.filter(r => MULTI.pasa(NIVE.filtroEstado, v => r.estado === v));
}
function niveBaseNivel_() {
  const b = niveBaseEstado_();
  return b.filter(r => MULTI.pasa(NIVE.filtroNivel, v => niveNivelDe_(r) === v));
}
/* AJUSTE 3 — última capa: con / sin invitación. */
function niveInvDe_(r) { return r && r.invitacion ? 'SI' : 'NO'; }
function niveBaseInvitacion_() {
  const b = niveBaseNivel_();
  return b.filter(r => MULTI.pasa(NIVE.filtroInvitacion, v => niveInvDe_(r) === v));
}
/* FASE 3.3 · tanda B — última capa: pagó / no pagó la oferta. */
function niveOfeDe_(r) { return r && r.pagoOferta ? 'SI' : 'NO'; }
function niveBaseOferta_() {
  const b = niveBaseInvitacion_();
  return b.filter(r => MULTI.pasa(NIVE.filtroOferta, v => niveOfeDe_(r) === v));
}
/* 17/11/2026 — última capa: etapa de la oferta. */
function niveBaseEtapa_() {
  const b = niveBaseOferta_();
  return b.filter(r => MULTI.pasa(NIVE.filtroEtapa, v => niveEtapaDe_(r) === v));
}
function niveEstadoDef_(clave) {
  return (NIVE.catalogo?.estados || []).find(e => e.clave === clave) ||
         { clave: clave, label: clave, color: '#6b7280', ic: '•' };
}

function niveOpciones_(key) {
  const c = {};
  if (key === 'invitacion') {
    /* AJUSTE 3 — siempre se muestran las dos, aunque una vaya en 0:
       así se ve de un vistazo cuántos faltan por invitar. */
    niveFiltrada_('invitacion').forEach(r => { const k = niveInvDe_(r); c[k] = (c[k] || 0) + 1; });
    return ['SI', 'NO'].map(k => ({
      valor: k, label: NIVE_INV[k].label, count: c[k] || 0, ic: NIVE_INV[k].ic
    }));
  }
  if (key === 'oferta') {
    /* FASE 3.3 · tanda B — igual que la de invitación: las dos siempre
       a la vista, aunque una vaya en cero. */
    niveFiltrada_('oferta').forEach(r => { const k = niveOfeDe_(r); c[k] = (c[k] || 0) + 1; });
    return ['SI', 'NO'].map(k => ({
      valor: k, label: NIVE_OFE[k].label, count: c[k] || 0, ic: NIVE_OFE[k].ic
    }));
  }
  if (key === 'etapa') {
    /* 17/11/2026 — las dos siempre a la vista, aunque vayan en cero. */
    niveFiltrada_('etapa').forEach(r => { const k = niveEtapaDe_(r); if (k) c[k] = (c[k] || 0) + 1; });
    return ['PEND_APL', 'CONTRATADO'].map(k => ({
      valor: k, label: NIVE_ETAPA[k].label, count: c[k] || 0, ic: NIVE_ETAPA[k].ic
    }));
  }
  if (key === 'asesorProc') {
    /* ENTREGA 5 · 3.2 — se cuenta sobre la lista sin el filtro de
       asesor puesto: si no, la pastilla solo se vería a sí misma. */
    niveFiltrada_('asesorProc')
      .forEach(r => { const k = niveAsesorDe_(r); c[k] = (c[k] || 0) + 1; });
    return Object.keys(c).sort((a, b) => a.localeCompare(b))
      .map(k => ({ valor: k, label: k, count: c[k], ic: '🧭' }));
  }
  if (key === 'estado') {
    niveFiltrada_('estado').forEach(r => { c[r.estado] = (c[r.estado] || 0) + 1; });
    return (NIVE.catalogo?.estados || []).filter(e => c[e.clave])
      .map(e => ({ valor: e.clave, label: e.label, count: c[e.clave], color: e.color }));
  }
  niveFiltrada_('nivel').forEach(r => { const k = niveNivelDe_(r); c[k] = (c[k] || 0) + 1; });
  /* Los niveles se listan en el orden de la escala (de menor a mayor
     puntaje), no alfabético: así se leen como una regla. */
  const orden = (NIVE.catalogo?.escala || []).map(e => e.nivel);
  return Object.keys(c).sort((a, b) => {
    const ia = orden.indexOf(a), ib = orden.indexOf(b);
    if (ia < 0 && ib < 0) return a.localeCompare(b);
    if (ia < 0) return 1;
    if (ib < 0) return -1;
    return ia - ib;
  }).map(k => ({ valor: k, label: k, count: c[k], ic: '🗣️' }));
}
function niveTotalFiltro_(k) { return niveFiltrada_(k).length; }        // F7 · H3: todos los demás filtros
function niveConteoPill_(k) { return niveFiltrada_(null).length; }        // F7 · H3: lo que queda en pantalla

function renderNiveFiltros_() {
  const cont = document.querySelector('#nive-filters'); if (!cont) return;
  cont.innerHTML = niveFiltrosVisibles_().map(nivePillHtml_).join('');
  niveFiltrosVisibles_().forEach(f =>
    document.querySelector('#nfp-' + f.key)?.addEventListener('click', () => abrirNiveSheet_(f.key)));
}
function nivePillHtml_(f) {
  const vals = MULTI.norm(niveValFiltro_(f.key));          // F7 · H3 — uno o varios
  const val = vals ? vals[0] : '__ALL__';
  const on = !!vals;
  let label = f.allLabel, color = f.color, ic = `<span class="fpill__ic">${f.ic}</span>`;
  if (on) {
    if (f.key === 'estado') {
      const e = niveEstadoDef_(val); label = e.label; color = e.color;
      ic = `<span class="fpill__dot"></span>`;
    } else if (f.key === 'invitacion') {                 // AJUSTE 3
      const d = NIVE_INV[val] || NIVE_INV.NO;
      label = d.label; color = d.color;
      ic = `<span class="fpill__ic">${d.ic}</span>`;
    } else if (f.key === 'oferta') {                     // FASE 3.3 · tanda B
      const d = NIVE_OFE[val] || NIVE_OFE.NO;
      label = d.label; color = d.color;
      ic = `<span class="fpill__ic">${d.ic}</span>`;
    } else if (f.key === 'etapa') {                      // 17/11/2026
      const d = NIVE_ETAPA[val] || NIVE_ETAPA.PEND_APL;
      label = d.label; color = d.color;
      ic = `<span class="fpill__ic">${d.ic}</span>`;
    } else label = val;
    if (vals.length > 1) { label += ' +' + (vals.length - 1); color = f.color; }
  }
  return `<button class="fpill ${on ? 'is-on' : ''}" id="nfp-${f.key}" style="--fp:${color}"
      title="${esc_(on ? vals.join(', ') : f.allLabel)}" aria-haspopup="dialog">
    ${ic}<span class="fpill__label">${esc_(label)}</span>
    <span class="fpill__count">${niveConteoPill_(f.key)}</span>
    <svg class="fpill__chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
  </button>`;
}

function abrirNiveSheet_(key) {
  const f = niveFiltrosVisibles_().find(x => x.key === key); if (!f) return;
  const sheet = document.querySelector('#nive-fsheet'), lista = document.querySelector('#nive-fsheet-list');
  if (!sheet || !lista) return;
  NIVE.sheetKey = key;
  /* F7 · H3 (pliego 8.3) — varios valores (js/multi.js). */
  const base = niveFiltrada_(key), de = NIVE_FX_VAL[key];
  MULTI.abrir({
    sheet, lista, tituloEl: '#nive-fsheet-title', titulo: f.titulo, todos: f.allLabel, ic: f.ic, total: base.length,
    opciones: niveOpciones_(key), sel: niveValFiltro_(key),
    contar: vals => vals ? base.filter(r => vals.indexOf(de(r)) >= 0).length : base.length,
    cerrar: cerrarNiveSheet_,
    alAplicar: vals => { niveSetFiltro_(key, vals); renderNiveFiltros_(); renderNiveCards_(); }
  });
}
function niveOptHtml_(o, sel, esAll) {
  const ic = o.color ? `<span class="fopt__dot" style="background:${o.color}"></span>`
                     : `<span class="fopt__ic">${o.ic || '•'}</span>`;
  return `<button class="fopt ${sel ? 'is-sel' : ''} ${esAll ? 'is-all' : ''}" data-valor="${esc_(o.valor)}">
    ${ic}<span class="fopt__label">${esc_(o.label)}</span>
    <span class="fopt__count">${o.count}</span><span class="fopt__check">✓</span></button>`;
}
function cerrarNiveSheet_() {
  const s = document.querySelector('#nive-fsheet'); if (!s) return;
  s.classList.add('hidden'); s.setAttribute('aria-hidden', 'true'); NIVE.sheetKey = null;
}
document.addEventListener('click', e => { if (e.target.closest('[data-nive-fsheet-close]')) cerrarNiveSheet_(); });

/* ============================================================
   RESUMEN SUPERIOR — los 5 estados, tocables
   ============================================================ */
function renderNiveResumen_() {
  const cont = document.querySelector('#nive-resumen'); if (!cont) return;
  const estados = NIVE.catalogo?.estados || [];
  const c = {};
  niveVisibles_().forEach(r => { c[r.estado] = (c[r.estado] || 0) + 1; });

  let html = estados.map(e => `<button class="conta-kpi" data-estado="${e.clave}" style="--k:${e.color}">
      <span class="conta-kpi__n">${c[e.clave] || 0}</span>
      <span class="conta-kpi__t">${e.ic} ${esc_(e.label)}</span></button>`).join('');

  /* Promedio del grupo: solo entre los que ya tienen puntaje. */
  const conP = niveVisibles_().filter(r => r.puntaje !== '' && r.puntaje !== null && r.puntaje !== undefined);
  if (conP.length) {
    const prom = conP.reduce((s, r) => s + Number(r.puntaje), 0) / conP.length;
    html += `<div class="conta-kpi" style="--k:#7c3aed">
      <span class="conta-kpi__n">${prom.toFixed(2)}</span>
      <span class="conta-kpi__t">📊 Puntaje promedio</span></div>`;
  }
  cont.innerHTML = html;

  cont.querySelectorAll('[data-estado]').forEach(b => b.addEventListener('click', () => {
    const ya = MULTI.norm(NIVE.filtroEstado);
    niveSetFiltro_('estado', (ya && ya.length === 1 && ya[0] === b.dataset.estado) ? '__ALL__' : [b.dataset.estado]);
    renderNiveFiltros_(); renderNiveCards_();
  }));

  renderNiveIndicadores_();
}

/* ============================================================
   FASE 4 · ENTREGA 5 · punto 3.4 — TABLERO DE PROCESOS
   ============================================================
   Cuatro indicadores rápidos que además son filtros: Sin oferta ·
   Entrevista pendiente · Entrevista agendada · Retirados. No hay uno
   de "Oferta seleccionada" a propósito (lo dice el plan): una oferta
   seleccionada o aplicada entra en "Entrevista pendiente".
   "Retirados" es el que cambia de lista; los otros tres filtran
   dentro de los activos. */
function renderNiveIndicadores_() {
  const cont = document.querySelector('#nive-proc'); if (!cont) return;
  const defs = NIVE.catalogo?.indicadores || [];
  if (!defs.length) { cont.innerHTML = ''; return; }

  const activos = NIVE.registros.filter(r => !r.retirado);
  const cuenta = {};
  activos.forEach(r => { if (r.indicador) cuenta[r.indicador] = (cuenta[r.indicador] || 0) + 1; });
  const retirados = NIVE.registros.filter(r => r.retirado).length;

  cont.innerHTML = defs.map(d => {
    const esRet = d.clave === 'RETIRADOS';
    const n = esRet ? retirados : (cuenta[d.clave] || 0);
    const on = esRet ? NIVE.verRetirados : (NIVE.filtroIndicador === d.clave);
    return `<button class="conta-kpi nive-ind${on ? ' is-on' : ''}" data-ind="${d.clave}" style="--k:${d.color}">
      <span class="conta-kpi__n">${n}</span>
      <span class="conta-kpi__t">${d.ic} ${esc_(d.label)}</span></button>`;
  }).join('');

  cont.querySelectorAll('[data-ind]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.ind;
    if (k === 'RETIRADOS') {
      NIVE.verRetirados = !NIVE.verRetirados;
      NIVE.filtroIndicador = '';
    } else {
      NIVE.filtroIndicador = (NIVE.filtroIndicador === k) ? '' : k;
      NIVE.verRetirados = false;
    }
    /* Cambiar de lista reinicia las pastillas: si no, se quedaría un
       filtro puesto sobre un grupo que ya no existe. */
    NIVE.filtroAsesorProc = '__ALL__'; NIVE.filtroEstado = '__ALL__';
    NIVE.filtroNivel = '__ALL__'; NIVE.filtroInvitacion = '__ALL__'; NIVE.filtroOferta = '__ALL__'; NIVE.filtroEtapa = '__ALL__';
    renderNiveResumen_(); renderNiveFiltros_(); renderNiveCards_();
  }));
}

/* ============================================================
   TARJETAS
   ============================================================ */
function niveNormBusq_(s) {
  return String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}
function nivePuntajeTexto_(v) {
  if (v === '' || v === null || v === undefined) return '';
  const n = Number(v); if (isNaN(n)) return '';
  return n.toFixed(2);
}
/* Foto del estudiante. Mientras la Entrega 4 no la suba, avatar
   genérico (lo pidió así el usuario: genérico, no iniciales). */
function niveFoto_(r) {
  const u = String(r.fotoUrl || '').trim();
  if (!u) return USR_FOTO_FALLBACK;
  return (typeof driveImg_ === 'function') ? driveImg_(u) : u;
}

function renderNiveCards_() {
  const cont = document.querySelector('#nive-cards'), vacio = document.querySelector('#nive-empty');
  if (!cont) return;
  /* 5.5-D — la cascada ya trae el buscador; se pinta por tandas
     (el índice i es el de la lista completa). 17/11: última capa = etapa. */
  const list = niveBaseEtapa_().slice().sort((a, b) => b.n - a.n);
  vacio?.classList.toggle('hidden', list.length > 0);
  tandaPintar_(cont, list, (r, i) => niveCardHtml_(r, i), (r, i) => {
    const card = document.querySelector('#nive-card-i' + i); if (!card) return;
    card.querySelector('[data-act="abrir"]')?.addEventListener('click', () => abrirModalNivel_(r));
    card.querySelector('[data-act="foto"]')?.addEventListener('click', () => abrirFotoNivel_(r));
    card.querySelector('[data-act="formulario"]')?.addEventListener('click', () => niveVerFormulario_(r));
    card.querySelector('[data-act="hv"]')?.addEventListener('click', () => niveVerHv_(r));
    card.querySelector('[data-act="documento"]')?.addEventListener('click', () => niveVerDocumento_(r));
    /* FASE 4 · ENTREGA 6 — los 10 documentos del participante (4.10) */
    card.querySelector('[data-act="docs"]')?.addEventListener('click', () => niveVerDocs_(r));
    /* AJUSTE 3 y 4 (19/08/2026) */
    card.querySelector('[data-act="invitacion"]')?.addEventListener('click', () =>
      (typeof NOPER !== 'undefined') ? NOPER.clicInvitacion(r) : niveInvitacion_(r));
    /* FASE 7 · H12 — pasaporte, CC, pruebas extra y reintento por canal */
    if (typeof NOPER !== 'undefined') NOPER.cablear(card, r);
    /* FASE 4.1 · punto 6 */
    card.querySelector('[data-act="curso"]')?.addEventListener('click', () => niveCurso_(r));
    /* 17/11/2026 (Javier, punto 18) */
    card.querySelector('[data-act="aplicada"]')?.addEventListener('click', e => niveAplicada_(r, e.currentTarget));
    card.querySelector('[data-act="eliminar"]')?.addEventListener('click', () => niveEliminar_(r));
    /* FASE 4 · ENTREGA 5 */
    card.querySelector('[data-act="retirar"]')?.addEventListener('click', () => niveRetirar_(r, true));
    card.querySelector('[data-act="reactivar"]')?.addEventListener('click', () => niveRetirar_(r, false));
    card.querySelector('[data-act="asesor"]')?.addEventListener('click', () => niveCambiarAsesor_(r));
    /* FASE 5.1 · D */
    card.querySelector('[data-act="inactivo"]')?.addEventListener('click', e => niveInactivo_(r, true, e.currentTarget));
    card.querySelector('[data-act="reactivarInactivo"]')?.addEventListener('click', e => niveInactivo_(r, false, e.currentTarget));
  });
}

/* ============================================================
   FASE 4 · ENTREGA 5 — RETIRAR / REACTIVAR / CAMBIAR ASESOR
   ============================================================
   Las mismas acciones de la vista Contador, desde la ficha de
   Procesos: quien trabaja al participante todos los días es quien se
   entera de que se retiró. El N° con el que viajan es el de la hoja
   CONTADOR (nContador), no el de NIVEL_INGLES: son consecutivos
   distintos y confundirlos retiraría al que no era. */
function niveNContador_(r) {
  return Number(r && r.nContador) || 0;
}

async function niveRetirar_(r, retirar) {
  const n = niveNContador_(r);
  if (!n) {
    Swal.fire({ icon: 'info', title: 'Sin ficha en Contador',
      text: 'Este estudiante no tiene fila en la vista Contador, así que no se puede retirar desde aquí.' });
    return;
  }
  const { value: motivo } = await Swal.fire({
    icon: retirar ? 'warning' : 'question',
    title: retirar ? 'Retirar participante' : 'Reactivar participante',
    html: retirar
      ? `<b>${esc_(r.nombres)} ${esc_(r.apellidos)}</b> sale de la vista principal y deja de recibir mensajes
         automáticos.<br><small>No se borra nada. Si tiene una oferta activa, se cancela y el cupo se libera.</small>`
      : `<b>${esc_(r.nombres)} ${esc_(r.apellidos)}</b> vuelve a las listas normales.
         <br><small>La oferta que tenía al retirarse no se le devuelve: vuelve a escoger desde cero.</small>`,
    input: 'textarea',
    inputLabel: retirar ? 'Motivo del retiro (obligatorio)' : 'Motivo de la reactivación (obligatorio)',
    showCancelButton: true, confirmButtonText: retirar ? 'Retirar' : 'Reactivar', cancelButtonText: 'Cancelar',
    inputValidator: v => (String(v || '').trim().length < 5) && 'Escribe el motivo (mínimo 5 caracteres).'
  });
  if (!motivo) return;
  try {
    const out = await apiPost(retirar ? 'retirarParticipante' : 'reactivarParticipante',
      { usuarioId: currentUser.id, n: n, motivo: motivo });
    await recargarNivel_(true);
    Swal.fire({ icon: 'success', title: retirar ? 'Participante retirado' : 'Participante reactivado',
      html: (retirar && out.oferta && out.oferta.habia)
        ? `Su oferta <b>${esc_(out.oferta.empleador || out.oferta.oferta)}</b> quedó cancelada y ${esc_(out.oferta.cupo)}.`
        : '' });
  } catch (e) {
    Swal.fire({ icon: 'error', title: 'No se pudo hacer', text: String(e.message || e) });
  }
}

/* FASE 5.1 · D — marcar/reactivar Inactivo desde la tarjeta. Viaja el
   N° de CONTADOR (nContador), igual que el retiro. Se parcha la fila en
   memoria (el mismo objeto de todas las temporadas) y se repinta. */
async function niveInactivo_(r, marcar, btn) {
  const n = niveNContador_(r);
  if (!n) return;
  const out = await estPartInactivo_(n, marcar, `${r.nombres} ${r.apellidos}`, btn);
  if (!out) return;
  (NIVE.todos || []).filter(x => niveNContador_(x) === n).forEach(x => estPartParcharInactivo_(x, out));
  if (!(NIVE.todos || []).includes(r)) estPartParcharInactivo_(r, out);
  renderNiveFiltros_(); renderNiveResumen_(); renderNiveCards_();
}

async function niveCambiarAsesor_(r) {
  const n = niveNContador_(r);
  if (!n) {
    Swal.fire({ icon: 'info', title: 'Sin ficha en Contador',
      text: 'El Asesor de Procesos se guarda en la ficha del Contador y este estudiante todavía no la tiene.' });
    return;
  }
  const lista = (NIVE.catalogo?.asesoresProcesos || []).filter(a => a.id !== r.asesorProcesosId);
  if (!lista.length) {
    Swal.fire({ icon: 'info', title: 'No hay a quién pasarlo',
      text: 'No hay otro usuario activo con rol PROCESOS, SUPERUSUARIO o DESARROLLADOR.' });
    return;
  }
  const opciones = {};
  lista.forEach(a => { opciones[a.id] = a.nombre; });
  const { value: elegido } = await Swal.fire({
    title: r.asesorProcesos ? 'Cambiar Asesor de Procesos' : 'Asignar Asesor de Procesos',
    html: `Asesor actual: <b>${esc_(r.asesorProcesos || '— sin asesor —')}</b>`,
    input: 'select', inputOptions: opciones, inputPlaceholder: 'Elige el asesor',
    showCancelButton: true, confirmButtonText: 'Continuar',
    inputValidator: v => !v && 'Elige el asesor.'
  });
  if (!elegido) return;
  const { value: motivo } = await Swal.fire({
    title: 'Motivo', input: 'textarea',
    inputPlaceholder: 'Opcional, pero queda en el historial…',
    showCancelButton: true, confirmButtonText: 'Guardar'
  });
  if (motivo === undefined) return;
  try {
    const out = await apiPost('asignarAsesorProcesos',
      { usuarioId: currentUser.id, n: n, asesorId: elegido, motivo: motivo || '' });
    await recargarNivel_(true);
    Swal.fire({ icon: 'success', title: 'Asesor guardado',
      html: `<b>${esc_(out.anterior || '—')}</b> → <b>${esc_(out.nuevo)}</b>` });
  } catch (e) {
    Swal.fire({ icon: 'error', title: 'No se pudo guardar', text: String(e.message || e) });
  }
}

/* ENTREGA 5 — puentes hacia NPERFIL (js/nivel-perfil.js). Se
   comprueba que el módulo exista para que un archivo que no cargó no
   deje la pantalla sin explicación. */
function niveHayPerfil_() { return (typeof NPERFIL !== 'undefined') && !!NPERFIL; }
function niveSinModulo_() {
  Swal.fire({
    icon: 'error', title: 'Falta una parte de la app',
    html: 'No se cargó <b>js/nivel-perfil.js</b>. Recarga la pantalla; si sigue igual, avísale al desarrollador.'
  });
}
function niveVerFormulario_(r) { niveHayPerfil_() ? NPERFIL.abrirFormulario(r) : niveSinModulo_(); }
function niveVerHv_(r)         { niveHayPerfil_() ? NPERFIL.verHv(r)         : niveSinModulo_(); }
/* FASE 3.1 · ajuste 7 — la copia del documento de identidad. */
function niveVerDocumento_(r)  { niveHayPerfil_() ? NPERFIL.verDocumento(r)  : niveSinModulo_(); }
function niveAprobarPerfil_(r) { niveHayPerfil_() ? NPERFIL.aprobar(r)       : niveSinModulo_(); }
function niveRegenerarHv_(r)   { niveHayPerfil_() ? NPERFIL.regenerar(r)     : niveSinModulo_(); }

/* FASE 4 · ENTREGA 6 — puente hacia NDOCS (js/nivel-docs.js), los 10
   documentos del participante con sus 5 estados (punto 4.10). */
function niveHayDocs_() { return (typeof NDOCS !== 'undefined') && !!NDOCS; }
function niveVerDocs_(r) {
  if (!niveHayDocs_()) {
    return Swal.fire({
      icon: 'error', title: 'Falta una parte de la app',
      html: 'No se cargó <b>js/nivel-docs.js</b>. Recarga la pantalla; si sigue igual, avísale al desarrollador.'
    });
  }
  NDOCS.abrir(r);
}

/* EDAD a partir de la fecha de nacimiento (AJUSTE 16/08/2026).
   Aquí la fecha llega como TEXTO dd/mm/yyyy —así queda guardada en
   NIVEL_INGLES—, no como ISO, así que hay que partirla a mano. Misma
   cuenta que contaEdad_ de la vista Contador: se compara el día de hoy
   con el cumpleaños. */
function niveEdad_(dmy) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(dmy || '').trim());
  if (!m) return '';
  const d = +m[1], mes = +m[2], a = +m[3];
  const f = new Date(a, mes - 1, d);
  if (f.getFullYear() !== a || f.getMonth() !== mes - 1 || f.getDate() !== d) return '';
  const hoy = new Date();
  let edad = hoy.getFullYear() - a;
  if (hoy.getMonth() < mes - 1 || (hoy.getMonth() === mes - 1 && hoy.getDate() < d)) edad--;
  return (edad >= 0 && edad < 120) ? edad : '';
}

function niveCardHtml_(r, i) {
  const p = nivePuntajeTexto_(r.puntaje);
  /* AJUSTE 3 (19/08/2026) — la tarjeta invitada va encerrada en su
     color propio (morado), sin tocar la franja del resultado. */
  return `<div class="com-card nive-card${r.invitacion ? ' nive-card--inv' : ''}${r.retirado ? ' nive-card--retirado' : ''}" id="nive-card-i${i}" data-n="${r.n}">
    <div class="com-card__stripe" style="background:${r.estadoColor}"></div>
    <div class="nive-card__top">
      <button type="button" class="nive-foto" data-act="foto" title="Ver la foto en grande">
        <img src="${esc_(niveFoto_(r))}" alt="Foto de ${esc_(r.nombres)}" loading="lazy"
             onerror="this.onerror=null;this.src='${USR_FOTO_FALLBACK}';" />
      </button>
      <div class="com-card__head">
        <h3 class="com-card__name">${esc_(r.nombres)} ${esc_(r.apellidos)}</h3>
        ${r.correo ? `<div class="com-card__email">📧 ${esc_(r.correo)}</div>` : ''}
        <div class="com-card__meta">
          ${r.documento ? `<span>🆔 ${esc_(r.documento)}</span>` : ''}
          <span>📱 ${esc_(r.whatsapp)}</span>
          ${r.nacimiento ? `<span>🎂 ${esc_(r.nacimiento)}${niveEdad_(r.nacimiento) !== '' ? ' · ' + niveEdad_(r.nacimiento) + ' años' : ''}</span>` : ''}
          ${procesoChipHtml_(r.proceso, r.retirado)}
        </div>
        ${estPartHtml_(r)}
        ${(typeof NOPER !== 'undefined') ? NOPER.fechasHtml(r) : ''}
      </div>
      <div class="com-card__tag">
        <span class="com-badge" style="background:${r.estadoColor}">${r.estadoIc} ${esc_(r.estadoLabel)}</span>
        <span class="com-card__id">N° ${r.n}</span>
      </div>
    </div>

    <div class="nive-res">
      ${p ? `<span class="nive-res__p">📊 <b>${p}</b><small>/9</small></span>
             <span class="nive-res__n">🗣️ ${esc_(r.nivel)}</span>
             ${r.nivelHv ? `<span class="nive-res__hv">🆔 ${esc_(r.nivelHv)}</span>`
                         : `<span class="nive-res__hv falta" title="Se elige al guardar el Puntaje SEA. Es el nivel que sale impreso en la hoja de vida.">🆔 sin nivel de HV</span>`}
             ${r.envios > 1 ? `<span class="nive-res__re">🔁 ${r.envios} envíos</span>` : ''}
             ${r.fechaPuntaje ? `<span class="nive-res__f">🕒 ${esc_(r.fechaPuntaje)}</span>` : ''}`
          : `<span class="nive-res__vacio">Sin Puntaje SEA registrado</span>`}
      ${niveFlagHtml_(r)}
      ${(typeof NOPER !== 'undefined') ? NOPER.invHtml(r) + NOPER.invalHtml(r) : niveInvHtml_(r)}
      ${niveCursoHtml_(r)}
      ${niveOfertaHtml_(r)}
      <span class="nive-res__form">📝 Formulario: ${esc_(r.formularioEstado)}</span>
      ${niveProcHtml_(r)}
      ${(typeof NOPER !== 'undefined') ? NOPER.extraHtml(r) : ''}
    </div>

    <div class="com-card__actions">
      <button class="act-btn act-editar" data-act="abrir">📊 Puntaje SEA</button>
      <button class="act-btn" data-act="formulario">📝 Ver formulario</button>
      ${(typeof NOPER !== 'undefined') ? NOPER.docsBtns(r) + NOPER.hvBtn(r)
        : `<button class="act-btn" data-act="documento" ${r.documentoUrl ? '' : 'disabled title="No tiene la copia del documento de identidad en su ficha."'}>📄 Documento</button>
      <button class="act-btn" data-act="hv" ${r.hvUrl ? '' : 'disabled title="Todavía no tiene hoja de vida: se crea al marcar Aprobado."'}>🆔 Ver HV</button>`}
      <button class="act-btn" data-act="docs">📁 Documentos</button>
      ${(typeof NOPER !== 'undefined') ? NOPER.invBtns(r) : `<button class="act-btn${r.invitacion ? ' act-btn--inv-on' : ''}" data-act="invitacion"
        title="${r.invitacion ? 'Quitar la marca de invitación' : 'Marcar como invitado'}">✉️ ${r.invitacion ? 'Invitado' : 'Invitación'}</button>`}
      ${r.cursoAplica ? `<button class="act-btn${r.curso ? ' act-btn--ok' : ''}" data-act="curso"
        title="${r.curso
          ? 'Quitar la confirmación del curso de inglés: volverá a no poder seleccionar ofertas.'
          : 'Confirmar que está haciendo el curso de inglés obligatorio. Sin esto puede VER las ofertas pero no seleccionarlas.'}">🗣️ ${r.curso ? 'Curso confirmado' : 'Confirmar curso'}</button>` : ''}
      ${nivePendAplicacion_(r) ? `<button class="act-btn act-btn--apl" data-act="aplicada"
        title="Marca que SEP ya aplicó a ${esc_(r.nombres)} con ${esc_(r.seleccion.sponsor || 'el Sponsor')}. Es el mismo botón de Ofertas de empleo → participantes.">📤 Aplicada al sponsor</button>` : ''}
      ${nivePuedeReasignar_() ? '<button class="act-btn" data-act="asesor">🧭 Asesor</button>' : ''}
      ${nivePuedeRetirar_()
          ? (r.retirado
              ? (nivePuedeReactivar_()
                  ? '<button class="act-btn" data-act="reactivar">♻️ Reactivar</button>'
                  : '<span class="act-nota" title="Antes de devolver a alguien al proceso, SEP revisa el caso.">♻️ Reactivar: solo un Superadministrador</span>')
              : '<button class="act-btn act-btn--rojo" data-act="retirar">🛑 Retirar</button>')
          : ''}
      ${(nivePuedeInactivar_() && !r.retirado && r.nContador)
          ? (r.inactivo
              ? '<button class="act-btn" data-act="reactivarInactivo" title="Vuelve al punto del proceso en el que estaba.">▶️ Reactivar proceso</button>'
              : '<button class="act-btn" data-act="inactivo" title="Dejó de responder. No es un retiro: no silencia ni libera la oferta.">💤 Inactivo</button>')
          : ''}
      ${nivePuedePurgar_() ? '<button class="act-btn act-btn--rojo" data-act="eliminar">🗑️ Eliminar</button>' : ''}
    </div>
  </div>`;
}

/* FASE 4 · ENTREGA 5 — lo que la tarjeta dice de Procesos: el asesor
   (3.2), el indicador del tablero (3.4) y, en rojo, el retiro (2.3).
   Los tres salen de CONTADOR y de OFERTAS_SELECCION: aquí no se
   guarda ninguno. */
function niveProcHtml_(r) {
  const partes = [];
  partes.push(r.asesorProcesos
    ? `<span class="nive-res__apr">🧭 ${esc_(r.asesorProcesos)}</span>`
    : `<span class="nive-res__apr falta" title="Se asigna al confirmar el comprobante de inscripción.">🧭 sin asesor</span>`);
  if (r.retirado) {
    partes.push(`<span class="nive-res__retiro">🛑 RETIRADO${r.retiroFecha ? ' · ' + esc_(r.retiroFecha) : ''}</span>`);
  } else {
    const def = (NIVE.catalogo?.indicadores || []).find(d => d.clave === r.indicador);
    if (def) partes.push(`<span class="nive-res__ind" style="--k:${def.color}">${def.ic} ${esc_(def.label)}</span>`);
    if (r.seleccion && r.seleccion.empleador) {
      partes.push(`<span class="nive-res__ofe">💼 ${esc_(r.seleccion.empleador)}</span>`);
    }
    /* 17/11/2026 (Javier, punto 7) — de la oferta elegida: lugar de
       trabajo (Ciudad, Estado) y posición. Lo vacío no se pinta. */
    if (r.seleccion) {
      const lugar = [r.seleccion.ciudad, r.seleccion.estadoUsa].filter(Boolean).join(', ');
      if (lugar) partes.push(`<span class="nive-res__ofe" title="Lugar de trabajo">📍 ${esc_(lugar)}</span>`);
      if (r.seleccion.posicion) partes.push(`<span class="nive-res__ofe" title="Posición de trabajo">🧑‍🍳 ${esc_(r.seleccion.posicion)}</span>`);
      if (r.seleccion.aplicada) partes.push(`<span class="nive-res__ofe nive-res__apl" title="Aplicada al Sponsor el ${esc_(r.seleccion.aplicada)}">✅ Aplicado al Sponsor</span>`);
      else if (nivePendAplicacion_(r)) partes.push(`<span class="nive-res__ofe nive-res__pend">⏳ Pendiente aplicación</span>`);
    }
  }
  return partes.join('');
}

/* FASE 4.1 · PUNTO 6 — el curso de inglés, en la franja de resultado.
   Solo se pinta a quien le aplica (ACEPTADO_CONDICION): a los demás
   no les dice nada y ensuciaría la tarjeta. En ámbar cuando falta,
   porque mientras falte esa persona NO puede seleccionar oferta. */
function niveCursoHtml_(r) {
  if (!r || !r.cursoAplica) return '';
  if (!r.curso) {
    return `<span class="nive-flag curso-no" title="Aceptado con condición: puede ver las ofertas pero no seleccionarlas hasta que SEP confirme el curso de inglés.">🗣️ Curso de inglés sin confirmar</span>`;
  }
  const quien = String(r.cursoPor || '').trim();
  const cuando = String(r.cursoFecha || '').trim();
  const detalle = (quien || 'Confirmado') + (cuando ? ' · ' + cuando : '');
  return `<span class="nive-flag curso-si" title="Curso de inglés confirmado por ${esc_(detalle)}">🗣️ Curso confirmado · ${esc_(detalle)}</span>`;
}

/* AJUSTE 3 — sello de la invitación dentro de la franja de resultado:
   quién la marcó y cuándo, sin abrir la tarjeta. */
function niveInvHtml_(r) {
  if (!r || !r.invitacion) return '';
  const quien = String(r.invitacionPor || '').trim();
  const cuando = String(r.invitacionFecha || '').trim();
  const detalle = (quien ? quien : 'Marcada') + (cuando ? ' · ' + cuando : '');
  return `<span class="nive-flag inv" title="Invitación marcada por ${esc_(detalle)}">✉️ Invitación · ${esc_(detalle)}</span>`;
}

/* FASE 3.3 · tanda B (20/08/2026) — el pago de la OFERTA DE EMPLEO,
   dentro de la misma franja de resultado. El dato lo pone el contador
   en su vista y aquí solo se muestra:
     · verde  → check "Pago oferta OK" Y comprobante: ya pagó y el
                formulario se le abrió;
     · ámbar  → solo el check, sin comprobante: NO pasa la puerta del
                formulario. Sin este aviso, la tarjeta diría "sin pago"
                y nadie sabría que lo que falta es subir el soporte.
   Sin nada de eso, no se pinta: la tarjeta queda como siempre. */
function niveOfertaHtml_(r) {
  if (!r) return '';
  if (r.pagoOferta) {
    const cuando = String(r.pagoOfertaFecha || '').trim();
    return `<span class="nive-flag pago" title="Pago de la oferta de empleo validado en la vista Contador${cuando ? ' el ' + esc_(cuando) : ''}. Ya tiene abierto el formulario.">💵 Oferta pagada${cuando ? ' · ' + esc_(cuando) : ''}</span>`;
  }
  if (r.pagoOfertaCheck && !r.pagoOfertaComprobante) {
    return `<span class="nive-flag pagofalta" title="En la vista Contador está marcado el check del pago de la oferta, pero falta subir el comprobante. Mientras falte, el estudiante NO puede entrar al formulario.">💵 Oferta sin comprobante</span>`;
  }
  return '';
}

/* ENTREGA 5 — marca del perfil dentro de la franja de resultado.
   Son dos avisos que el ADMIN tiene que ver sin abrir la tarjeta:
   a quién le reabrieron bloques y quién ya los corrigió y está
   esperando que le vuelvan a marcar Aprobado. */
function niveFlagHtml_(r) {
  const e = String(r && r.estadoPerfil || '').toUpperCase();
  if (e === 'REABIERTO') {
    return `<span class="nive-flag reab" title="${esc_(r.motivoReapertura || 'Bloques devueltos al estudiante para corregir')}">↩️ Bloques reabiertos</span>`;
  }
  if (e === 'CORREGIDO') {
    /* Si nunca llegó a tener hoja de vida, no hay nada que "re-aprobar":
       lo que falta es revisarlo (FASE 3.1 · ajuste 9, ahora se pueden
       reabrir bloques de un perfil que todavía no está aprobado). */
    return r.hvUrl
      ? `<span class="nive-flag corr" title="El estudiante ya corrigió: falta volver a marcar Aprobado.">✅ Corregido · falta reaprobar</span>`
      : `<span class="nive-flag corr" title="El estudiante ya corrigió lo que se le devolvió: falta revisarlo.">✅ Corregido · pendiente de revisión</span>`;
  }
  return '';
}

/* ============================================================
   AJUSTE 3 (19/08/2026) — INTERRUPTOR "INVITACIÓN"
   ============================================================
   Marca o desmarca la tarjeta. No manda ningún mensaje: solo deja
   escrito quién la marcó y cuándo. Lo pueden usar los mismos que
   entran a la vista (PROCESOS, SUPERUSUARIO y DESARROLLADOR), así
   que el botón no se esconde a nadie que ya esté aquí. */
async function niveInvitacion_(r) {
  const marcar = !r.invitacion;
  try {
    const out = await apiPost('nivelInvitacion', {
      usuarioId: currentUser.id, n: r.n, documento: r.documento, marcar: marcar
    });
    /* Se actualiza en memoria y se repinta: no hace falta ir por toda
       la lista otra vez. */
    if (out && out.registro) {
      /* FASE 5.1 — se parcha el MISMO objeto: así queda igual en la
         lista visible y en la de todas las temporadas. */
      const i = NIVE.registros.findIndex(x => x.n === r.n);
      if (i >= 0) Object.assign(NIVE.registros[i], out.registro);
    } else {
      r.invitacion = marcar;
    }
    renderNiveFiltros_(); renderNiveResumen_(); renderNiveCards_();
    Swal.fire({ icon: 'success', title: marcar ? 'Invitación marcada' : 'Invitación quitada',
      timer: 1100, showConfirmButton: false });
  } catch (e) {
    Swal.fire({ icon: 'error', title: 'No se pudo cambiar la invitación', text: String(e.message || e) });
  }
}

/* ============================================================
   17/11/2026 (Javier, punto 18) — «APLICADA AL SPONSOR» DESDE AQUÍ
   ============================================================
   La MISMA ruta del botón de Ofertas de empleo → participantes
   (marcarAplicadaSponsor): mismo estado, misma fecha, mismo historial.
   Escudo desde el primer toque; la fila se parcha en memoria y sale
   sola del filtro «Pendiente aplicación». Si el modal de Ofertas está
   abierto con esa oferta, se parcha también. */
let niveAplGuardando_ = false;
async function niveAplicada_(r, btn) {
  if (niveAplGuardando_ || !nivePendAplicacion_(r)) return;
  niveAplGuardando_ = true;
  if (btn) btn.disabled = true;
  try {
    const ok = await Swal.fire({
      icon: 'question', title: 'Aplicación con el Sponsor',
      text: 'Marca que SEP ya aplicó a ' + r.nombres + ' ' + r.apellidos + ' con ' + (r.seleccion.sponsor || 'el Sponsor') + '.',
      input: 'text', inputLabel: 'Nota (opcional)',
      showCancelButton: true, confirmButtonText: 'Marcar como aplicada', cancelButtonText: 'Cancelar'
    });
    if (!ok.isConfirmed) return;
    const d = await apiPost('marcarAplicadaSponsor', { usuarioId: currentUser.id, id: r.seleccion.selId, nota: ok.value || '' });
    const sel = d && d.seleccion;
    r.seleccion.estado = 'APLICADA';
    r.seleccion.aplicada = (sel && sel.aplicadaFecha) || new Date().toLocaleString('es-CO');
    try { if (typeof ofePartParchar_ === 'function' && sel && OFE.part && OFE.part.ofertaId === r.seleccion.ofertaId) ofePartParchar_(sel); } catch (e) { /* no-op */ }
    renderNiveFiltros_(); renderNiveCards_();
    Swal.fire({ icon: 'success', title: 'Aplicación registrada', timer: 1300, showConfirmButton: false });
  } catch (e) {
    Swal.fire({ icon: 'error', title: 'No se pudo guardar', text: String(e.message || e) });
  } finally {
    niveAplGuardando_ = false;
    if (btn && btn.isConnected) btn.disabled = false;
  }
}

/* ============================================================
   FASE 4.1 · PUNTO 6 (04/09/2026) — CURSO DE INGLÉS CONFIRMADO
   ============================================================
   Mismo interruptor que la invitación, pero este SÍ cambia lo que el
   participante puede hacer: sin él, quien quedó "aceptado con
   condición" ve las ofertas y no puede seleccionarlas. Por eso se
   confirma antes de marcarlo y se dice qué implica. */
async function niveCurso_(r) {
  const marcar = !r.curso;
  const ok = await Swal.fire({
    icon: 'question',
    title: marcar ? 'Confirmar el curso de inglés' : 'Quitar la confirmación',
    html: `<b>${esc_(r.nombres)} ${esc_(r.apellidos)}</b><br><small>${marcar
      ? 'Al confirmar que está haciendo el curso de inglés obligatorio, podrá <b>seleccionar</b> ofertas de empleo (si cumple lo demás).'
      : 'Al quitarlo dejará de poder seleccionar ofertas: solo podrá verlas.'}</small>`,
    showCancelButton: true,
    confirmButtonText: marcar ? 'Confirmar curso' : 'Quitar confirmación',
    cancelButtonText: 'Cancelar'
  });
  if (!ok.isConfirmed) return;
  try {
    const out = await apiPost('nivelCursoIngles', {
      usuarioId: currentUser.id, n: r.n, documento: r.documento, marcar: marcar
    });
    if (out && out.registro) {
      const i = NIVE.registros.findIndex(x => x.n === r.n);
      if (i >= 0) Object.assign(NIVE.registros[i], out.registro);   // FASE 5.1 — mismo objeto
    } else {
      r.curso = marcar;
    }
    renderNiveFiltros_(); renderNiveResumen_(); renderNiveCards_();
    Swal.fire({ icon: 'success', title: marcar ? 'Curso confirmado' : 'Confirmación quitada',
      timer: 1200, showConfirmButton: false });
  } catch (e) {
    Swal.fire({ icon: 'error', title: 'No se pudo cambiar el curso de inglés', text: String(e.message || e) });
  }
}

/* ============================================================
   AJUSTE 4 (19/08/2026) — ELIMINAR CON PURGA
   ============================================================
   Borra la fila de NIVEL_INGLES, la de FORMULARIO_SUMMER y los
   archivos de las dos (foto, hoja de vida, documento, pasaporte,
   certificados, antecedentes), de forma DEFINITIVA. No toca
   CONTADOR ni COMERCIAL: el estudiante sigue en el embudo.
   Se confirma escribiendo el DOCUMENTO del estudiante. */
function nivePuedePurgar_() {
  if (!currentUser) return false;
  if (currentUser.puedePurgar) return true;
  /* Respaldo por si el usuario tiene la sesión vieja en el navegador
     (sin el campo nuevo): se mira por rol. */
  const roles = niveMisRoles_();
  return ['DESARROLLADOR', 'SUPERUSUARIO', 'PROCESOS'].some(x => roles.indexOf(x) >= 0);
}

async function niveEliminar_(r) {
  if (!nivePuedePurgar_()) return;
  const doc = String(r.documento || '').trim();
  if (!doc) {
    Swal.fire({ icon: 'warning', title: 'Sin documento',
      html: 'Esta ficha no tiene número de documento, que es lo que se pide para confirmar el borrado.<br>' +
            'Digítalo primero en la vista Contador.' });
    return;
  }
  const avisos = [];
  if (r.hvUrl) avisos.push('ya tiene <b>hoja de vida generada</b>');
  if (r.aprobado) avisos.push('está <b>aprobado</b>');

  const res = await Swal.fire({
    icon: 'warning', title: 'Eliminar definitivamente',
    html: `Se borra a <b>${esc_(r.nombres + ' ' + r.apellidos)}</b> de <b>NIVEL DE INGLÉS</b>, ` +
          `su fila del <b>formulario</b> y <b>todos sus archivos</b> (foto, hoja de vida, documento, ` +
          `pasaporte, certificados y antecedentes).<br><br>` +
          (avisos.length ? `<small>⚠️ Ojo: este estudiante ${avisos.join(' y ')}.</small><br><br>` : '') +
          `<small>Los archivos <b>no van a la papelera</b>: se borran para siempre. ` +
          `El estudiante sigue en <b>Contador</b> y en <b>Comercial</b>.<br>` +
          `Escribe el documento <b>${esc_(doc)}</b> para confirmar.</small>`,
    input: 'text', inputPlaceholder: 'Documento del estudiante',
    showCancelButton: true, confirmButtonText: 'Eliminar', cancelButtonText: 'Cancelar',
    confirmButtonColor: '#dc2626', focusCancel: true,
    inputValidator: v => (String(v || '').replace(/[\s.]/g, '') === doc.replace(/[\s.]/g, '')
      ? undefined : 'Escribe el documento ' + doc)
  });
  if (!res.isConfirmed) return;

  try {
    const out = await apiPost('purgarNivel', {
      usuarioId: currentUser.id, n: r.n, documento: r.documento, confirmar: res.value
    });
    await recargarNivel_(true);
    const fallidos = (out.archivos && out.archivos.fallidos) ? out.archivos.fallidos.length : 0;
    Swal.fire({
      icon: fallidos ? 'warning' : 'success', title: 'Estudiante eliminado',
      html: `Se borró su fila${out.filas.formulario ? ', la de su formulario' : ''} y ` +
            `${out.archivos.borrados} archivo(s) de Drive.` +
            (fallidos ? `<br><small>${fallidos} archivo(s) no se pudieron borrar de Drive.</small>` : '')
    });
  } catch (e) {
    Swal.fire({ icon: 'error', title: 'No se pudo eliminar', text: String(e.message || e) });
  }
}

/* ============================================================
   FOTO CON ZOOM
   ============================================================
   Rueda del ratón, pellizco en móvil, botones y arrastre. Mientras
   no haya foto real se ve el avatar genérico (y el zoom funciona
   igual, así el día que llegue la foto no hay que tocar nada). */
const NIVEZ = { escala: 1, x: 0, y: 0, arrastra: false, x0: 0, y0: 0, d0: 0 };

/* 05/09/2026 — el visor deja de ser solo del estudiante: recibe título,
   foto y nota, así lo reutiliza el chip del usuario en la cabecera y las
   tarjetas de Usuarios sin inventar un segundo visor. La puerta de los
   estudiantes (abrirFotoNivel_) sigue igual. */
function abrirFotoZoom_(opts) {
  const o = opts || {};
  const ov = document.querySelector('#nive-foto-modal'); if (!ov) return;
  document.querySelector('#nive-foto-title').textContent = String(o.titulo || 'Foto');
  const img = document.querySelector('#nive-foto-img');
  img.onerror = function () { this.onerror = null; this.src = USR_FOTO_FALLBACK; };
  img.alt = String(o.alt || o.titulo || 'Foto');
  img.src = String(o.url || USR_FOTO_FALLBACK);
  document.querySelector('#nive-foto-nota').innerHTML = String(o.nota || '');
  niveZoomReset_();
  ov.classList.remove('hidden');
}
window.sepFotoZoom = abrirFotoZoom_;

function abrirFotoNivel_(r) {
  abrirFotoZoom_({
    titulo: (r.nombres + ' ' + r.apellidos).trim() + ' · N° ' + r.n,
    alt: 'Foto de ' + (r.nombres || ''),
    url: niveFoto_(r),
    nota: String(r.fotoUrl || '').trim()
      ? ''
      : 'Todavía no hay foto: el estudiante la sube en el <b>Bloque 14</b> de su formulario y aparece aquí en el acto.'
  });
}
function cerrarFotoNivel_() {
  document.querySelector('#nive-foto-modal')?.classList.add('hidden');
  const img = document.querySelector('#nive-foto-img'); if (img) img.src = '';
}
function niveZoomAplicar_() {
  const img = document.querySelector('#nive-foto-img'); if (!img) return;
  img.style.transform = `translate(${NIVEZ.x}px, ${NIVEZ.y}px) scale(${NIVEZ.escala})`;
  const et = document.querySelector('#nive-zoom-nivel');
  if (et) et.textContent = Math.round(NIVEZ.escala * 100) + ' %';
}
function niveZoom_(delta) {
  NIVEZ.escala = Math.min(6, Math.max(1, Math.round((NIVEZ.escala + delta) * 100) / 100));
  if (NIVEZ.escala === 1) { NIVEZ.x = 0; NIVEZ.y = 0; }
  niveZoomAplicar_();
}
function niveZoomReset_() { NIVEZ.escala = 1; NIVEZ.x = 0; NIVEZ.y = 0; niveZoomAplicar_(); }

/* ============================================================
   MODAL DEL PUNTAJE SEA
   ============================================================ */
/* Puntaje escrito → número con DOS decimales, exactamente como lo hace
   nivPuntaje_ en el backend. Sin este redondeo, un 4.499 se clasificaba
   aquí como "Limitado · No aceptado" y el servidor lo guardaba como
   4.50 "Básico · Aceptado con condición": la confirmación mostraría un
   resultado y al estudiante le llegaría otro. */
/* FASE 3.1 · ajuste 5 — las 4 opciones del "Nivel de Inglés HV".
   Vienen del backend (catálogo de nivelInit); el respaldo local es
   para que la pantalla no se quede sin lista si el backend todavía
   no está publicado. */
/* FASE 3.4 (21/08/2026) — las opciones pasaron a Capitalizado y ahora se
   administran en Configuración → Listas, así que las de verdad son las
   que manda el backend en el catálogo. Esto es solo el respaldo. */
const NIVE_HV_RESPALDO = ['Pre-Intermediate', 'Intermediate', 'Upper-Intermediate', 'Advanced'];
function niveOpcionesHv_() {
  const lista = NIVE.catalogo && NIVE.catalogo.nivelesHv;
  return (Array.isArray(lista) && lista.length) ? lista : NIVE_HV_RESPALDO;
}
/* Comparación del nivel guardado contra las opciones de la lista.
   FASE 3.4 — el select marcaba la opción con `===`: una ficha guardada
   como "INTERMEDIATE" contra la opción "Intermediate" abría el modal SIN
   nada seleccionado y el contador tenía que volver a elegir a ciegas.
   Se compara sin mayúsculas, tildes ni guiones, igual que el backend. */
function niveNormHv_(v) {
  return String(v == null ? '' : v)
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toUpperCase().replace(/[^A-Z0-9]/g, '');
}
function niveHvSeleccionado_(guardado, opcion) {
  const g = niveNormHv_(guardado);
  return !!g && g === niveNormHv_(opcion);
}

function nivePuntajeNum_(v) {
  if (v === '' || v === null || v === undefined) return '';
  const s = String(v).replace(',', '.').replace(/[^\d.\-]/g, '').trim();
  if (!/\d/.test(s)) return '';
  const n = Number(s);
  if (!isFinite(n)) return '';
  return Math.round(n * 100) / 100;
}

function niveNivelDePuntaje_(p) {
  const esc = NIVE.catalogo?.escala || [];
  const n = nivePuntajeNum_(p);
  if (n === '') return null;
  if (n < 0 || n > 9) return null;
  for (let i = 0; i < esc.length; i++) {
    const e = esc[i];
    const dentro = (i === esc.length - 1) ? (n >= e.min && n <= 9) : (n >= e.min && n < e.max);
    if (dentro) return e;
  }
  const previos = esc.filter(e => n >= e.min).sort((a, b) => b.min - a.min);
  return previos.length ? previos[0] : null;
}
function niveGrupoLabel_(grupo) {
  return niveEstadoDef_(grupo).label;
}

/* AJUSTE 25/08/2026 — rótulo del botón Guardar según el silencio. */
function niveRotuloGuardar_(silencio) {
  const b = document.querySelector('#nive-save');
  if (b) b.textContent = silencio ? 'Guardar sin enviar' : 'Guardar y enviar';
}

function abrirModalNivel_(r) {
  NIVE.actual = r;
  const p = nivePuntajeTexto_(r.puntaje);

  document.querySelector('#nive-modal-title').textContent = 'N° ' + r.n + ' · ' + r.nombres + ' ' + r.apellidos;
  document.querySelector('#nive-modal-sub').innerHTML =
    `<span class="com-badge" style="background:${r.estadoColor}">${r.estadoIc} ${esc_(r.estadoLabel)}</span>
     ${r.claveAcceso ? `<span class="conta-clave">🔑 ${esc_(r.claveAcceso)}</span>` : ''}`;

  document.querySelector('#nive-modal-body').innerHTML = `
    <div class="nive-ficha">
      <button type="button" class="nive-foto nive-foto--lg" id="nive-modal-foto" title="Ver la foto en grande">
        <img src="${esc_(niveFoto_(r))}" alt="Foto de ${esc_(r.nombres)}"
             onerror="this.onerror=null;this.src='${USR_FOTO_FALLBACK}';" />
      </button>
      <div class="nive-ficha__datos">
        <div><span>Documento</span><b>${esc_(r.documento || '—')}</b></div>
        <div><span>WhatsApp</span><b>${esc_(r.whatsapp || '—')}</b></div>
        <div><span>Correo</span><b>${esc_(r.correo || '—')}</b></div>
        <div><span>Nacimiento</span><b>${esc_(r.nacimiento || '—')}</b></div>
        <div class="full"><span>Dirección</span><b>${esc_(r.direccion || '—')}</b></div>
        <div><span>Migrado</span><b>${esc_(r.fechaMigracion || '—')}</b></div>
        <div><span>Formulario</span><b>${esc_(r.formularioEstado)}</b></div>
        <div class="full nive-ficha__doc">
          <button type="button" class="btn btn-ghost" id="nive-modal-doc"
            ${r.documentoUrl ? '' : 'disabled title="No tiene la copia del documento de identidad en su ficha."'}>📄 Ver documento de identidad</button>
        </div>
      </div>
    </div>

    <details class="conta-bloque" open>
      <summary>📊 Resultado del SET · SEP English Test</summary>
      <div class="form-grid">
        <div class="fld">
          <label>Puntaje SEA <small>(0.00 a 9.00)</small></label>
          <input id="nive-puntaje" type="text" inputmode="decimal" autocomplete="off"
                 value="${p}" placeholder="Ej.: 5.75" />
          <small class="conta-hint">Se acepta punto o coma. Dos decimales.</small>
        </div>
        <div class="fld">
          <label>Nivel de inglés <small>(automático)</small></label>
          <div class="nive-nivel-auto" id="nive-nivel-auto">—</div>
          <small class="conta-hint" id="nive-nivel-hint">El nivel y el mensaje salen de la escala de Configuración → Nivel y SEA.</small>
        </div>
        <div class="fld">
          <label>Nivel de Inglés HV <small>(obligatorio)</small></label>
          <select id="nive-nivelhv">
            <option value="">— Elige uno —</option>
            ${niveOpcionesHv_().map(o => `<option value="${esc_(o)}" ${niveHvSeleccionado_(r.nivelHv, o) ? 'selected' : ''}>${esc_(o)}</option>`).join('')}
          </select>
          <small class="conta-hint">Es el que se imprime en la <b>hoja de vida</b>. No es el automático de arriba.</small>
        </div>
        <div class="fld fld-full">
          <label class="conta-chk">
            <input type="checkbox" id="nive-silencio" />
            <span>🔕 Guardar en silencio</span></label>
          <small class="conta-hint">Guarda el <b>Puntaje SEA</b> y el <b>Nivel de Inglés HV</b>
            <b>sin enviar</b> WhatsApp ni correo, y no cuenta como envío. Sirve para montar
            resultados atrasados. No afecta el check <b>Aprobado</b>, que avisa por su cuenta.
            Nace apagado cada vez que se abre esta ficha.</small>
        </div>
        <div class="fld fld-full">
          <small class="conta-hint">
            ${r.envios ? `Ya se le envió el resultado <b>${r.envios}</b> ${r.envios === 1 ? 'vez' : 'veces'}${r.fechaPuntaje ? ' · última: <b>' + esc_(r.fechaPuntaje) + '</b>' : ''}.
                          Volver a guardar el puntaje <b>reenvía</b> el mensaje.`
                       : 'Al guardar se le envía al estudiante el mensaje que corresponda a su resultado, por WhatsApp y correo.'}
          </small>
        </div>
      </div>
    </details>

    ${(typeof NOPER !== 'undefined') ? NOPER.modalHtml(r) : ''}
    ${niveAprobacionHtml_(r)}`;

  /* El botón del pie es fijo en el HTML: su rótulo se pone aquí, y se
     devuelve a "Guardar y enviar" en CADA apertura, porque el check de
     silencio nace apagado siempre. */
  niveRotuloGuardar_(false);
  document.querySelector('#nive-silencio')?.addEventListener('change', e => {
    niveRotuloGuardar_(!!e.target.checked);
  });

  const inp = document.querySelector('#nive-puntaje');
  const repintar = () => niveRepintarNivel_(inp.value);
  inp.addEventListener('input', repintar);
  repintar();
  document.querySelector('#nive-modal-foto')?.addEventListener('click', () => abrirFotoNivel_(r));
  document.querySelector('#nive-modal-doc')?.addEventListener('click', () => niveVerDocumento_(r));
  niveCablearAprobacion_(r);
  if (typeof NOPER !== 'undefined') NOPER.cablearModal(r);   // F7 · H12

  document.querySelector('#modal-nivel').classList.remove('hidden');
  setTimeout(() => inp.focus(), 60);
}

/* ============================================================
   ENTREGA 5 — BLOQUE "APROBACIÓN DEL PERFIL"
   ============================================================
   El check ya no es decorativo: marcarlo crea la hoja de vida y le
   manda al estudiante el mensaje de las ofertas; desmarcarlo es
   siempre una REAPERTURA de bloques, nunca un simple "quitar la
   palomita". Por eso el evento de desmarcar no desmarca: abre la
   pantalla de reapertura y deja el check como estaba hasta que esa
   operación termine bien. */
function nivePuedeAprobar_() {
  return !!(NIVE.catalogo && NIVE.catalogo.permisos && NIVE.catalogo.permisos.aprobar);
}

function niveAprobacionHtml_(r) {
  const puede = nivePuedeAprobar_();
  const hay = !!r.hvUrl;
  const reabierto = String(r.estadoPerfil || '').toUpperCase() === 'REABIERTO';

  return `
    <details class="conta-bloque" ${r.aprobado || reabierto ? 'open' : ''}>
      <summary>✅ Aprobación del perfil</summary>
      <div class="form-grid">
        <div class="fld fld-full">
          <label class="conta-chk ${puede ? '' : 'bloqueado'}">
            <input type="checkbox" id="nive-aprobado" ${puede ? '' : 'disabled'} ${r.aprobado ? 'checked' : ''} />
            <span>Aprobado (crea la hoja de vida y avisa de las ofertas)</span></label>
          <small class="conta-hint">${puede
            ? 'Al marcarlo se crea la hoja de vida en PDF y se le reenvía al estudiante el mensaje de las ofertas de empleo. Para desmarcarlo hay que decirle qué bloques debe corregir.'
            : 'Tu rol no puede aprobar perfiles: solo SUPERUSUARIO y DESARROLLADOR.'}</small>

          ${niveFlagHtml_(r) ? `<div class="nive-aprob__marca">${niveFlagHtml_(r)}</div>` : ''}

          ${reabierto ? `<div class="nive-aprob__reab">
              <b>↩️ Bloques devueltos para corregir</b>
              <div class="nive-aprob__motivo">${esc_(r.motivoReapertura || '— sin motivo escrito —')}</div>
              ${r.fechaReapertura ? `<small class="conta-hint">Se le avisó el ${esc_(r.fechaReapertura)}.</small>` : ''}
            </div>` : ''}

          ${hay ? `<div class="nive-aprob__hv">🆔 Hoja de vida generada el <b>${esc_(r.fechaHv || '—')}</b>${
                    (Number(r.hvVersiones) > 1) ? ` · versión <b>${Number(r.hvVersiones)}</b>` : ''}</div>` : ''}

          <div class="nive-aprob__btns">
            <button type="button" class="btn btn-ghost" data-nive="formulario">📝 Ver formulario</button>
            <button type="button" class="btn btn-ghost" data-nive="hv" ${hay ? '' : 'disabled title="Todavía no tiene hoja de vida: se crea al marcar Aprobado."'}>🆔 Ver HV</button>
            <button type="button" class="btn btn-ghost" data-nive="regenerar" ${hay ? '' : 'disabled title="Todavía no hay hoja de vida que regenerar."'}>🔄 Regenerar HV</button>
            <button type="button" class="btn btn-ghost" data-nive="ofertas">💼 Ofertas</button>
          </div>
          <small class="conta-hint">Al regenerar, la hoja de vida se reemplaza <b>en el mismo enlace</b>: quien ya lo tenga verá la nueva y de la anterior <b>no queda copia</b>.</small>
        </div>
      </div>
    </details>`;
}

/* El cableado va SIEMPRE después del innerHTML del modal, y sobre
   elementos recién creados: no hay forma de que queden escuchas
   repetidas de una apertura anterior. */
function niveCablearAprobacion_(r) {
  document.querySelector('#nive-modal-body [data-nive="formulario"]')
    ?.addEventListener('click', () => niveVerFormulario_(r));
  document.querySelector('#nive-modal-body [data-nive="hv"]')
    ?.addEventListener('click', () => niveVerHv_(r));
  document.querySelector('#nive-modal-body [data-nive="regenerar"]')
    ?.addEventListener('click', () => niveRegenerarHv_(r));
  /* FASE 4 · ENTREGA 3 — el segundo camino del 1.26: asignar una
     oferta SIN salir de la ficha del participante. Va envuelto: si
     js/ofertas.js no cargó, el botón lo dice en vez de romper. */
  document.querySelector('#nive-modal-body [data-nive="ofertas"]')
    ?.addEventListener('click', () => {
      if (typeof abrirOfertasDeParticipante_ !== 'function') {
        Swal.fire({ icon: 'info', title: 'Ofertas',
          text: 'El módulo de ofertas de empleo no está disponible en esta pantalla.' });
        return;
      }
      abrirOfertasDeParticipante_(r.idRegistro || r.id, (r.nombres || '') + ' ' + (r.apellidos || ''));
    });

  const chk = document.querySelector('#nive-aprobado');
  if (!chk || chk.disabled) return;

  chk.addEventListener('change', async () => {
    if (!niveHayPerfil_()) { chk.checked = !!r.aprobado; niveSinModulo_(); return; }

    /* ── DE NO MARCADO A MARCADO: aprobar ── */
    if (chk.checked) {
      const destinos = [];
      if (r.whatsapp) destinos.push('WhatsApp <b>' + esc_(r.whatsapp) + '</b>');
      if (r.correo)   destinos.push('correo <b>' + esc_(r.correo) + '</b>');
      const conf = await Swal.fire({
        icon: 'question',
        title: r.aprobado ? '¿Volver a aprobar el perfil?' : '¿Aprobar el perfil?',
        html: `<div class="nive-conf">
            <div class="nive-conf__q"><b>${esc_(r.nombres + ' ' + r.apellidos)}</b> · N° ${r.n}</div>
            <div class="nive-conf__d">Al aprobar se hacen dos cosas de una vez:</div>
            <ul class="nive-conf__ul">
              <li>Se <b>crea su hoja de vida en PDF</b> con lo que llenó en el formulario y su foto.</li>
              <li>Se le envía el <b>mensaje de las ofertas de empleo</b>${destinos.length ? ' por ' + destinos.join(' y ') : ''}.</li>
            </ul>
            ${destinos.length ? '' : '<div class="nive-conf__re">No tiene WhatsApp ni correo: la hoja de vida se crea pero no sale mensaje.</div>'}
          </div>`,
        showCancelButton: true,
        confirmButtonText: 'Sí, aprobar y enviar',
        cancelButtonText: 'Cancelar',
        focusCancel: true
      });
      if (!conf.isConfirmed) { chk.checked = false; return; }
      const ok = await NPERFIL.aprobar(r);
      if (!ok) chk.checked = false;
      return;
    }

    /* ── DE MARCADO A NO MARCADO: reabrir bloques ──
       El check vuelve a su sitio y solo se queda desmarcado si la
       reapertura se completó de verdad. */
    chk.checked = true;
    const hecho = await NPERFIL.abrirReapertura(r);
    if (hecho) chk.checked = false;
  });
}

function niveRepintarNivel_(valor) {
  const caja = document.querySelector('#nive-nivel-auto');
  const hint = document.querySelector('#nive-nivel-hint');
  if (!caja) return;
  const crudo = String(valor || '').trim();
  if (!crudo) {
    caja.textContent = '—'; caja.style.background = '';
    if (hint) hint.textContent = 'Escribe el puntaje y el nivel sale solo.';
    return;
  }
  const n = nivePuntajeNum_(crudo);
  if (n === '' || n < 0 || n > 9) {
    caja.textContent = 'Fuera de rango'; caja.style.background = '#dc2626';
    if (hint) hint.textContent = 'El Puntaje SEA va de 0.00 a 9.00.';
    return;
  }
  const e = niveNivelDePuntaje_(n);
  if (!e) {
    caja.textContent = 'Sin nivel'; caja.style.background = '#dc2626';
    if (hint) hint.textContent = 'Ese puntaje no cae en ningún nivel: revisa la escala en Configuración.';
    return;
  }
  const def = niveEstadoDef_(e.grupo);
  caja.textContent = e.nivel;
  caja.style.background = def.color;
  if (hint) hint.innerHTML = 'Resultado: <b>' + esc_(def.label) + '</b> · rango ' + e.min + ' a ' + e.max + '.';
}

function cerrarModalNivel_() {
  document.querySelector('#modal-nivel')?.classList.add('hidden');
  NIVE.actual = null;
}

/* ── Guardar el puntaje, con confirmación previa ── */
async function guardarPuntajeNivel_() {
  const r = NIVE.actual; if (!r) return;
  const crudo = String(document.querySelector('#nive-puntaje')?.value || '').trim();
  if (!crudo) {
    Swal.fire({ icon: 'warning', title: 'Falta el puntaje', text: 'Escribe el Puntaje SEA (de 0.00 a 9.00).' });
    return;
  }
  const n = nivePuntajeNum_(crudo);
  if (n === '' || n < 0 || n > 9) {
    Swal.fire({ icon: 'warning', title: 'Puntaje fuera de rango', text: 'El Puntaje SEA va de 0.00 a 9.00.' });
    return;
  }
  const e = niveNivelDePuntaje_(n);
  if (!e) {
    Swal.fire({ icon: 'warning', title: 'Sin nivel', text: 'Ese puntaje no cae en ningún nivel. Revisa la escala en Configuración → Nivel y SEA.' });
    return;
  }

  /* FASE 3.1 · ajuste 5 — sin el Nivel de Inglés HV no se guarda (el
     backend lo exige igual; aquí se avisa antes de gastar el viaje). */
  const hv = String(document.querySelector('#nive-nivelhv')?.value || '').trim();
  if (!hv) {
    Swal.fire({
      icon: 'warning', title: 'Falta el Nivel de Inglés HV',
      html: 'Elige el nivel que va impreso en la <b>hoja de vida</b>.<br><small>Es distinto del nivel automático del puntaje.</small>'
    });
    document.querySelector('#nive-nivelhv')?.focus();
    return;
  }

  /* AJUSTE 25/08/2026 — "Guardar en silencio": mismo guardado, sin
     mensaje. La confirmación cambia entera, porque lo que se confirma
     es otra cosa (aquí no hay nada que no se pueda recoger). */
  const silencio = !!document.querySelector('#nive-silencio')?.checked;

  /* Confirmación previa: el usuario la pidió expresamente. Un
     puntaje mal digitado dispara un correo y un WhatsApp que no se
     pueden recoger. */
  const def = niveEstadoDef_(e.grupo);
  const destinos = [];
  if (r.whatsapp) destinos.push('WhatsApp <b>' + esc_(r.whatsapp) + '</b>');
  if (r.correo)   destinos.push('correo <b>' + esc_(r.correo) + '</b>');
  const res = await Swal.fire({
    title: silencio ? '¿Guardar sin enviar?'
                    : (r.envios ? '¿Volver a enviar el resultado?' : '¿Guardar y enviar el resultado?'),
    html: `<div class="nive-conf">
        <div class="nive-conf__q"><b>${esc_(r.nombres + ' ' + r.apellidos)}</b> · N° ${r.n}</div>
        <div class="nive-conf__p">Puntaje SEA <b>${n.toFixed(2)}</b> / 9</div>
        <div class="nive-conf__n" style="background:${def.color}">${esc_(e.nivel)} · ${esc_(def.label)}</div>
        <div class="nive-conf__hv">Nivel de Inglés HV: <b>${esc_(hv)}</b> <small>(el que sale en la hoja de vida)</small></div>
        <div class="nive-conf__d">${silencio
          ? '🔕 <b>No se envía ningún mensaje</b>: el estudiante no se entera de este resultado.'
          : (destinos.length
              ? 'Se le envía a ' + destinos.join(' y ') + '.'
              : '<span style="color:#dc2626">No tiene WhatsApp ni correo: el puntaje se guarda pero no sale mensaje.</span>')}</div>
        ${(!silencio && r.envios) ? `<div class="nive-conf__re">Ya se le había enviado ${r.envios} ${r.envios === 1 ? 'vez' : 'veces'}: este sería el envío ${r.envios + 1}.</div>` : ''}
      </div>`,
    showCancelButton: true,
    confirmButtonText: silencio ? 'Sí, guardar en silencio'
                                : (r.envios ? 'Sí, reenviar' : 'Sí, guardar y enviar'),
    cancelButtonText: 'Cancelar',
    focusCancel: true
  });
  if (!res.isConfirmed) return;

  try {
    const out = await apiPost('guardarPuntaje', {
      usuarioId: currentUser.id, n: r.n, documento: r.documento, puntaje: crudo, nivelHv: hv,
      silencio: silencio
    });
    cerrarModalNivel_();
    await recargarNivel_(true);
    const a = out.aviso || {};
    if (out.silencio) {
      /* Quedó todo guardado, pero el estudiante no se enteró. */
      Swal.fire({
        icon: 'success', title: 'Guardado en silencio',
        html: `<b>${esc_(out.nombres + ' ' + out.apellidos)}</b> quedó en <b>${esc_(out.nivel)}</b> (${esc_(out.estadoLabel)}),
               con Nivel de Inglés HV <b>${esc_(out.nivelHv)}</b>.<br>
               <b>No se envió ningún mensaje</b> y el conteo de envíos quedó igual.`
      });
    } else if (a.enviado) {
      const canal = a.canal === 'EMAIL' ? 'correo' : (a.canal === 'WHATSAPP' ? 'WhatsApp' : 'correo y WhatsApp');
      /* Si el mensaje llevaba el enlace del video guía y ese enlace no
         está configurado, el estudiante lo recibió en blanco. Mejor
         decirlo ahora que enterarse por él. */
      const faltaVideo = (out.grupo !== 'NO_ACEPTADO') && a.video === false;
      Swal.fire({
        icon: faltaVideo ? 'warning' : 'success',
        title: out.reenvio ? 'Resultado reenviado' : 'Resultado enviado',
        html: `<b>${esc_(out.nombres + ' ' + out.apellidos)}</b> quedó en <b>${esc_(out.nivel)}</b> (${esc_(out.estadoLabel)}).<br>
               Se le avisó por <b>${canal}</b>.` +
              (faltaVideo
                ? `<br><br><small>⚠️ El mensaje salió con el <b>Video Guía para el formulario</b> en blanco:
                   está sin llenar en Configuración → Programas → Summer.</small>`
                : '')
      });
    } else {
      Swal.fire({
        icon: 'warning', title: 'Puntaje guardado, pero sin aviso',
        html: `El puntaje quedó registrado, pero el mensaje no salió.<br><small>${esc_(a.motivo || '')}</small>`
      });
    }
  } catch (e2) {
    Swal.fire({ icon: 'error', title: 'No se pudo guardar', text: String(e2.message || e2) });
  }
}

/* ============================================================
   VISTA EN VIVO (mismo motor que el Contador)
   ============================================================
   El backend escribe un número en /meta/nivel_rev cada vez que
   cambia algo del proceso. Aquí se escucha SOLO ese número. Sin
   Firebase, sondeo cada 12 s. */
const FBNI = { ref: null, primed: false, refrescoTimer: null, pollTimer: null, cargando: false };

function niveOverlayAbierto_() {
  const abierto = sel => { const e = document.querySelector(sel); return !!e && !e.classList.contains('hidden'); };
  /* ENTREGA 5 — el visor de la hoja de vida, el formulario en solo
     lectura y la reapertura de bloques también son pantallas: si el
     refresco en vivo repinta mientras están abiertas, el usuario ve
     cómo se le mueve todo por debajo. */
  if (abierto('#modal-nivel') || abierto('#nive-foto-modal') || abierto('#nive-fsheet') ||
      abierto('#nive-visor')  || abierto('#modal-nform')     || abierto('#modal-nreab')) return true;
  return !!(window.Swal && Swal.isVisible && Swal.isVisible());
}
async function niveRefrescarVivo_() {
  if (document.hidden) return;
  if (FBNI.cargando) return;
  if (niveOverlayAbierto_()) {
    clearTimeout(FBNI.refrescoTimer);
    FBNI.refrescoTimer = setTimeout(niveRefrescarVivo_, 1500);
    return;
  }
  FBNI.cargando = true;
  try { await recargarNivel_(true); } catch (e) {} finally { FBNI.cargando = false; }
}
function niveAgendarRefresco_() {
  clearTimeout(FBNI.refrescoTimer);
  FBNI.refrescoTimer = setTimeout(niveRefrescarVivo_, 400);
}
function niveEscuchar_() {
  if (!window.firebase || !firebase.database) return false;
  niveDejarDeEscuchar_();
  FBNI.primed = false;
  FBNI.ref = firebase.database().ref('meta/nivel_rev');
  FBNI.ref.on('value',
    () => { if (!FBNI.primed) { FBNI.primed = true; return; } niveAgendarRefresco_(); },
    err => {
      console.warn('RT /meta/nivel_rev no disponible, uso sondeo:', err && err.message || err);
      niveDejarDeEscuchar_();
      niveIniciarSondeo_();
    });
  return true;
}
function niveDejarDeEscuchar_() {
  if (FBNI.ref) { try { FBNI.ref.off(); } catch (e) {} FBNI.ref = null; }
  clearTimeout(FBNI.refrescoTimer); FBNI.refrescoTimer = null;
}
function niveIniciarSondeo_() {
  niveDetenerSondeo_();
  FBNI.pollTimer = setInterval(niveRefrescarVivo_, 12000);
}
function niveDetenerSondeo_() {
  if (FBNI.pollTimer) { clearInterval(FBNI.pollTimer); FBNI.pollTimer = null; }
}
async function niveLiveOn_() {
  try {
    if (typeof fbAsegurarSesion_ === 'function') await fbAsegurarSesion_();
    niveDetenerSondeo_();
    if (!niveEscuchar_()) niveIniciarSondeo_();
  } catch (e) {
    console.warn('Nivel en vivo sin Firebase, uso sondeo cada 12 s:', e && e.message || e);
    niveIniciarSondeo_();
  }
}
function niveLiveOff_() { niveDejarDeEscuchar_(); niveDetenerSondeo_(); }

/* ============================================================
   EVENTOS FIJOS
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  document.querySelector('#nive-search')?.addEventListener('input', e => {
    NIVE.filtroTexto = e.target.value; renderNiveFiltros_(); renderNiveCards_(); renderNiveResumen_();
  });
  document.querySelector('#nive-refresh')?.addEventListener('click', () => recargarNivel_(false));
  document.querySelector('#nive-modal-close')?.addEventListener('click', cerrarModalNivel_);
  document.querySelector('#nive-cancel')?.addEventListener('click', cerrarModalNivel_);
  document.querySelector('#nive-save')?.addEventListener('click', guardarPuntajeNivel_);

  document.querySelector('#nive-foto-close')?.addEventListener('click', cerrarFotoNivel_);
  document.querySelector('#nive-foto-modal')?.addEventListener('click', e => {
    if (e.target && e.target.id === 'nive-foto-modal') cerrarFotoNivel_();
  });
  document.querySelector('#nive-zoom-mas')?.addEventListener('click', () => niveZoom_(0.25));
  document.querySelector('#nive-zoom-menos')?.addEventListener('click', () => niveZoom_(-0.25));
  document.querySelector('#nive-zoom-reset')?.addEventListener('click', niveZoomReset_);

  const marco = document.querySelector('#nive-foto-marco');
  if (marco) {
    marco.addEventListener('wheel', e => {
      e.preventDefault();
      niveZoom_(e.deltaY < 0 ? 0.2 : -0.2);
    }, { passive: false });
    marco.addEventListener('dblclick', () => (NIVEZ.escala > 1 ? niveZoomReset_() : niveZoom_(1)));
    marco.addEventListener('pointerdown', e => {
      if (NIVEZ.escala <= 1) return;
      NIVEZ.arrastra = true; NIVEZ.x0 = e.clientX - NIVEZ.x; NIVEZ.y0 = e.clientY - NIVEZ.y;
      try { marco.setPointerCapture(e.pointerId); } catch (_) {}
    });
    marco.addEventListener('pointermove', e => {
      if (!NIVEZ.arrastra) return;
      NIVEZ.x = e.clientX - NIVEZ.x0; NIVEZ.y = e.clientY - NIVEZ.y0;
      niveZoomAplicar_();
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev =>
      marco.addEventListener(ev, () => { NIVEZ.arrastra = false; }));
  }

  /* Tile de la vista Procesos. */
  document.querySelector('#proc-tile-nivel')?.addEventListener('click', abrirNivel_);
});

/* Puerta para las pruebas automatizadas (igual que window.__sep11). */
window.__sepNivel = {
  estado: NIVE,
  cards: renderNiveCards_,
  filtros: renderNiveFiltros_,
  resumen: renderNiveResumen_,
  nivelDe: niveNivelDePuntaje_,
  base: () => niveBaseNivel_(),
  /* ENTREGA 5 */
  cardHtml: niveCardHtml_,
  flagHtml: niveFlagHtml_,
  aprobacionHtml: niveAprobacionHtml_,
  puedeAprobar: nivePuedeAprobar_,
  abrirModal: abrirModalNivel_,
  cerrarModal: cerrarModalNivel_,
  overlayAbierto: niveOverlayAbierto_,
  perfil: () => (typeof NPERFIL !== 'undefined' ? NPERFIL : null)
};

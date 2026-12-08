/* =============================================================
 * SEP GROUP — ESTADÍSTICAS (Fase 5 · Subfase 5.4 · Entrega C)
 * © Oscar Polanía — Experto en Soluciones Digitales · +57 310 323 0712
 * Software propietario; cualquier modificación por terceros anula
 * la garantía de funcionamiento.
 * ------------------------------------------------------------
 * QUÉ ES (pliego 5.4.5 + respuesta 7 de Javier)
 *   Módulo principal visible para todos los roles. Lectura gerencial
 *   de la temporada: Reclutamiento, Pagos, Placement / Procesos, Visas
 *   y Especiales. Filtros: Programa, Año (selector único TEMP), Asesor,
 *   Sponsor y Mes de inscripción. Cada indicador con lista abre
 *   Seguimiento filtrado exactamente con esas personas.
 *   · COP y USD nunca se suman en una sola cifra.
 *   · Los valores ($) solo llegan del servidor a Contador, Superadmin y
 *     Desarrollador; los demás ven estados e hitos de pago sin valores.
 *   · Inscritos totales de la temporada ≠ Estado actual = Inscrito.
 *   · Los pagos cuentan desde el comprobante cargado (no esperan banco).
 *
 * RENDIMIENTO
 *   · NO tiene ruta propia: usa la MISMA carga de Seguimiento
 *     (seguimientoInit). Si Seguimiento ya cargó, pinta al instante sin
 *     viajar; si no, dispara esa misma carga (y Seguimiento la hereda).
 *   · Filtros y año son locales. Cálculo en una sola pasada.
 *   · Tiempos en window.__sepMed (estadisticasPintado).
 *
 * Usa de seguimiento.js: SEG, cargarSeguimiento_, segAbrirFiltrado_,
 * segHitos_, segTxt_, segNorm_, segMed_, SEG_SIN; de app.js: showView,
 * esc_; de temporada.js: TEMP.
 * ============================================================= */

const EST = { filtros: {}, ultimo: null, rango: { desde: '', hasta: '' } };   // 17/11 — rango de inscripción

const EST_MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto',
                   'septiembre', 'octubre', 'noviembre', 'diciembre'];
function estMesTxt_(ym) {
  const m = /^(\d{4})-(\d{2})$/.exec(ym || '');
  if (!m) return 'Sin fecha de inscripción';
  const t = EST_MESES[+m[2] - 1] || m[2];
  return t.charAt(0).toUpperCase() + t.slice(1) + ' ' + m[1];
}

/* Filtros (pliego 5.4.5). El Año es el selector TEMP de la cabecera. */
const EST_PILLS = [
  { k: 'prog', ic: '🎓', color: '#7c3aed', all: 'Programa', tit: 'Programa',
    v: r => segTxt_(r.prog) || SEG_SIN, lead: g => g.prog || SEG_SIN },
  { k: 'ase',  ic: '👤', color: '#2563eb', all: 'Asesor', tit: 'Asesor comercial',
    v: r => segTxt_(r.ase) || SEG_SIN, lead: g => g.ase || SEG_SIN },
  /* FASE 7 · H3 (pliego 8.1) — Sponsor (seleccionado o confirmado) y Sponsor confirmado. */
  { k: 'spo',  ic: '🏢', color: '#0d9488', all: 'Sponsor', tit: 'Sponsor (seleccionado o confirmado)',
    v: r => segTxt_(r.spS) || segTxt_(r.spo) || SEG_SIN, lead: null },
  { k: 'spc',  ic: '🤝', color: '#15803d', all: 'Sponsor confirmado', tit: 'Sponsor confirmado (contratado)',
    v: r => (typeof segSpoConf_ === 'function' ? segSpoConf_(r) : '') || 'Sin contratar', lead: null },
  { k: 'mes',  ic: '📅', color: '#b45309', all: 'Mes de inscripción', tit: 'Mes de inscripción',
    v: r => estMesTxt_(segTxt_(r.fins).slice(0, 7)), lead: g => estMesTxt_(g.ym) },
  /* 17/11/2026 (Javier, punto 13) — Asesor de Procesos, con «Sin asesor».
     Un lead aún no tiene asesor de Procesos: con este filtro → sin leads. */
  { k: 'asp',  ic: '🧭', color: '#6d28d9', all: 'Todos los asesores de Procesos', tit: 'Asesor de Procesos',
    v: r => segTxt_(r.aseP) || EST_SIN_ASESOR, lead: null },
  /* 17/11/2026 (Javier, punto 14) — Proceso: New y Repitente se suman. */
  { k: 'prc',  ic: '🔖', color: '#475569', all: 'Todos los procesos', tit: 'Proceso',
    v: r => segNorm_(r.pro), lead: null,
    ops: ['Aplazado', 'New', 'Repitente', 'New y Repitente'],   // el último suma también «sin proceso»
    /* 18/11/2026 (Javier) — «New y Repitente» incluye a quien no tiene
       Proceso diligenciado (vacío o «POR ASIGNAR»): sin el dato es uno de
       los dos; lo importante es separarlos de los Aplazados. */
    ok: (r, val) => { const p = segNorm_(r.pro); return val === 'New y Repitente' ? estNoAplazado_(p) : p === segNorm_(val); } }
];
const EST_SIN_ASESOR = 'Sin asesor';
function estNoAplazado_(p) { return p === 'new' || p === 'repitente' || p === '' || p === 'por asignar'; }
function estPillOk_(p, r, val) { return p.ok ? p.ok(r, val) : p.v(r) === val; }
/* F7 · H3 (8.3) — varios valores por filtro: pasa si cumple cualquiera. */
function estPillOkMulti_(p, r, vals) { return MULTI.pasa(vals, v => estPillOk_(p, r, v)); }
function estSinLead_() { return EST.filtros.spo !== undefined || EST.filtros.spc !== undefined; }
function estRangoOn_() { return typeof segRangoOn_ === 'function' && segRangoOn_(EST.rango); }
function estPill_(k) { return EST_PILLS.find(p => p.k === k); }

/* ============================================================
   ENTRADA — misma carga que Seguimiento
   ============================================================ */
function abrirEstadisticas_() {
  showView('estadisticas');                       // navegación primero
  if (SEG.cargado) { estPintar_(); return; }
  if (!SEG.cargando) cargarSeguimiento_();        // al llegar llama estAlCargar_
}
function estVisible_() {
  const v = document.querySelector('#view-estadisticas');
  return !!(v && v.classList.contains('active'));
}
/* Lo llama cargarSeguimiento_ cuando llega la carga. */
function estAlCargar_() { if (estVisible_()) estPintar_(); }
function estAlError_(msg) {
  const c = document.querySelector('#est-cuerpo');
  if (c && estVisible_()) c.innerHTML = `<div class="seg-err">No se pudo cargar: ${esc_(msg)}
    <button class="btn btn-ghost btn-sm" data-est-reintentar>Reintentar</button></div>`;
}
if (typeof TEMP !== 'undefined') TEMP.alCambiar(() => { if (SEG.cargado && estVisible_()) estPintar_(); });

/* ============================================================
   UNIVERSO Y FILTROS (locales)
   ============================================================ */
function estBase_(salvo) {
  let l = SEG.registros;
  EST_PILLS.forEach(p => {
    if (p.k === salvo) return;
    const vals = MULTI.norm(EST.filtros[p.k]);
    if (!vals) return;
    l = l.filter(r => estPillOkMulti_(p, r, vals));
  });
  if (salvo !== 'rango' && estRangoOn_()) l = l.filter(r => segFinsEnRango_(r, EST.rango));   // 17/11
  return l;
}
function estOpciones_(k) {
  const p = estPill_(k), c = {};
  if (p.ops) {                                           // 17/11 — opciones fijas (Proceso)
    const b = estBase_(k);
    return p.ops.map(v => ({ valor: v, count: b.filter(r => p.ok(r, v)).length }));
  }
  estBase_(k).forEach(r => { const v = p.v(r); c[v] = (c[v] || 0) + 1; });
  const ks = Object.keys(c);
  if (k === 'asp') {
    const ks2 = ks.filter(v => v !== EST_SIN_ASESOR).sort((a, b) => a.localeCompare(b)).concat([EST_SIN_ASESOR]);
    return ks2.map(v => ({ valor: v, count: c[v] || 0 }));
  }
  if (k === 'mes') {
    const llave = v => { const i = EST_MESES.findIndex(m => v.toLowerCase().startsWith(m)); const a = (/\d{4}/.exec(v) || ['0000'])[0]; return i < 0 ? '0' : a + String(i + 10); };
    ks.sort((a, b) => llave(b).localeCompare(llave(a)));
  } else ks.sort((a, b) => a.localeCompare(b));
  return ks.map(v => ({ valor: v, count: c[v] }));
}

/* Leads de COMERCIAL (agregado sin datos personales) con los mismos
   filtros. El Sponsor no aplica a un lead: con ese filtro → null. */
function estLeads_() {
  const L = SEG.catalogo && SEG.catalogo.leads;
  if (!L || !Array.isArray(L.g)) return null;
  if (estSinLead_()) return null;
  /* 17/11 — un lead no tiene asesor de Procesos ni Proceso, y su fecha es
     de ingreso (mes), no de inscripción: con esos filtros no aplica. */
  if (EST.filtros.asp !== undefined || EST.filtros.prc !== undefined || estRangoOn_()) return null;
  const anio = (typeof TEMP !== 'undefined' && !TEMP.esTodos()) ? TEMP.anio : null;
  let n = 0;
  L.g.forEach(x => {
    const g = { anio: L.dic.anio[x[0]] || '', prog: L.dic.prog[x[1]] || '', ase: L.dic.ase[x[2]] || '', ym: x[3] || '' };
    if (anio && g.anio && g.anio !== anio) return;
    for (const p of EST_PILLS) {
      const vals = MULTI.norm(EST.filtros[p.k]);
      if (!vals || !p.lead) continue;
      if (vals.indexOf(p.lead(g)) < 0) return;
    }
    n += x[4];
  });
  return n;
}

/* ============================================================
   CÁLCULO — una sola pasada sobre el universo filtrado
   ============================================================ */
const EST_VISA_HITOS = ['DS160_INT', 'SISTEMA_VISA', 'CITA', 'DS2019', 'DS160_REAL', 'SEVIS', 'ASESORIA', 'CARPETA'];

function estCalcular_(U) {
  const hs = segHitos_();
  const ix = {}; hs.forEach((h, i) => { ix[h.k] = i; });
  const h = (r, k) => (ix[k] === undefined ? '0' : ((r.h || '').charAt(ix[k]) || '0'));
  const L = {};                                   // clave → [n]
  const add = (k, r) => { (L[k] = L[k] || []).push(r.n); };
  const fin = { recCop: 0, recUsd: 0, penUsd: 0, conPrecio: 0, sinPrecio: 0, ins: 0, ofCop: 0, ofUsd: 0, totCop: 0, totUsd: 0 };
  let hayFin = false;

  U.forEach(r => {
    const est = r.est || '', ret = !!r.ret || est === 'RETIRADO';
    const pg = String(r.pg || '');
    const insc = pg ? pg.charAt(0) === '1' : h(r, 'INSCRITO') === '1';
    const ofe  = pg ? pg.charAt(1) === '1' : h(r, 'PAGO_OFERTA') === '1';
    const tot  = pg ? pg.charAt(2) === '1' : h(r, 'PAGO_TOTAL') === '1';

    /* Reclutamiento */
    if (insc) add('inscritos', r);
    if (est === 'INSCRITO') add('estInscrito', r);

    /* Pagos (desde comprobante cargado) */
    if (insc) add('pInsc', r);
    if (ofe) add('pOferta', r);
    if (tot) add('pTotal', r);
    if (insc && !tot && !ret) add('conSaldo', r);

    /* Valores: texto "ins,ofCOP,ofUSD,totCOP,totUSD,precioUSD" (ceros vacíos). */
    const val = typeof r.$ === 'string' ? r.$.split(',') : (Array.isArray(r.$) ? r.$ : null);
    if (val) {
      hayFin = true;
      const v = i => Number(val[i]) || 0;
      fin.ins += v(0); fin.ofCop += v(1); fin.ofUsd += v(2); fin.totCop += v(3); fin.totUsd += v(4);
      if (!ret && insc) {
        if (v(5) > 0) { fin.conPrecio++; if (!tot || v(4) < v(5)) fin.penUsd += Math.max(0, v(5) - v(4)); }
        else if (!tot) fin.sinPrecio++;
      }
    } else if (!ret && insc && !tot) fin.sinPrecio++;

    /* 17/11/2026 (Javier, puntos 15 y 16) — «pago de oferta confirmado» =
       comprobante cargado (la regla del estado Oferta pagada). */
    if (ofe && (est === 'FORMULARIO_COMPLETO' || est === 'OFERTA_PAGADA')) {
      add('pagoSinOferta', r);
      add(est === 'FORMULARIO_COMPLETO' ? 'sinOfeListo' : 'sinOfePend', r);
    }
    if (insc && !ofe && !ret && est !== 'INACTIVO') add('insSinOferta', r);

    /* Placement / Procesos (estado actual; hitos sin retirados)
       03/12/2026 (Javier) — sale «Placement pendiente» (era el mismo dato
       que «a) Formulario aprobado: pueden elegir»). Entra «Oferta
       elegida» = oferta pagada − pagaron y no han elegido, con su
       desglose c + d + e + f para que la suma cuadre a la vista. */
    const contr = !ret && h(r, 'CONTRATADO') === '1';
    if (est === 'OFERTA_ELEGIDA') add('ofertaElegida', r);
    if (ofe && est !== 'FORMULARIO_COMPLETO' && est !== 'OFERTA_PAGADA') {
      add('ofeElegidaTot', r);
      if (contr) add('contrOfe', r);
      else if (ret) add('retOfe', r);
      else if (est !== 'OFERTA_ELEGIDA') add('otraEtapaOfe', r);
    }
    if (contr) {
      add('contratados', r);
      add(h(r, 'DOCS_SPONSOR') === '1' ? 'spoOk' : 'spoPend', r);
      add(h(r, 'DS2019') === '1' ? 'ds2019Ok' : 'ds2019Pend', r);
    }

    /* Visas — FASE 7 · H3 (pliego 8.3): por HITO vigente, no por estado
       actual. La cita cuenta aunque aún no esté contratado (8.4: hito sin
       mover la fase); un Inactivo cuenta en el punto donde se quedó; los
       retirados solo cuentan en Retirados. */
    const op = est === 'INACTIVO' ? String(r.estPrev || '') : est;
    if (est === 'CONTRATADO') add(EST_VISA_HITOS.some(k => h(r, k) === '1' || h(r, k) === 'p') ? 'visaProc' : 'visaPend', r);
    if (!ret && h(r, 'CITA') === '1') add('visaAgendada', r);
    if (!ret && h(r, 'CARPETA') === '1') add('visaEntrevista', r);
    if (!ret && op === 'DOC_CONSULAR_LISTA') add('visaConsular', r);
    if (!ret && op === 'EMBAJADA') add('visaEmbajada', r);
    if (!ret && (op === 'VISA_APROBADA' || op === 'PROGRAMA_COMPLETADO')) add('visaAprobada', r);
    if (!ret && op === 'VISA_NEGADA') add('visaNegada', r);
    if (!ret && op === 'PROCESO_ADMIN') add('visaAdmin', r);
    if (!ret && op === 'VERIF_REDES') add('visaRedes', r);
    if (!ret && h(r, 'OFERTA') === '1') add('ofeVigente', r);

    /* Especiales */
    if (est === 'INACTIVO') add('inactivos', r);
    if (ret) add('retirados', r);
    const pro = segNorm_(r.pro);
    if (!ret && pro === 'repitente') add('repitentes', r);
    if (!ret && pro === 'aplazado') add('aplazados', r);
    if (est === 'PROGRAMA_COMPLETADO') add('completados', r);
    if (h(r, 'RIFA') === '1') add('rifa', r);
  });
  fin.recCop = fin.ins + fin.ofCop + fin.totCop;
  fin.recUsd = fin.ofUsd + fin.totUsd;
  return { L, fin: hayFin || (SEG.catalogo && SEG.catalogo.fin) ? fin : null, total: U.length };
}

/* ============================================================
   PINTADO
   ============================================================ */
const EST_SECC = [
  { k: 'rec', t: 'Reclutamiento', ic: '📣', color: '#2563eb', items: [
    { k: 'leads', l: 'Leads', d: 'Registros en Comercial' },
    { k: 'inscritos', l: 'Inscritos totales', d: 'De la temporada (con comprobante de inscripción)' },
    { k: 'conversion', l: 'Conversión Lead → Inscrito', d: 'Inscritos totales ÷ leads' },
    { k: 'estInscrito', l: 'Estado actual = Inscrito', d: 'Aún deben firmar contrato' }
  ] },
  { k: 'pag', t: 'Pagos', ic: '💳', color: '#16a34a', items: [
    { k: 'pInsc', l: 'Inscripción pagada', d: 'Comprobante cargado' },
    { k: 'pOferta', l: 'Oferta pagada', d: 'Comprobante cargado' },
    { k: 'pTotal', l: 'Programa completo', d: 'Pago total con comprobante' },
    { k: 'conSaldo', l: 'Participantes con saldo', d: 'Inscritos sin el pago total (sin retirados)' },
    { k: 'insSinOferta', l: 'Inscritos activos sin pago de oferta', d: 'Sin comprobante del pago de oferta (sin retirados ni inactivos)' }
  ] },
  { k: 'pla', t: 'Placement / Procesos', ic: '💼', color: '#7c3aed', items: [
    { k: 'pagoSinOferta', l: 'Pagaron la oferta y no han elegido', d: 'Total = a + b', sub: ['sinOfeListo', 'sinOfePend'] },
    { k: 'sinOfeListo', l: 'a) Formulario aprobado: pueden elegir', d: 'Pago de oferta confirmado' },
    { k: 'sinOfePend', l: 'b) Formulario por completar o aprobar', d: 'Pago de oferta confirmado' },
    { k: 'ofeElegidaTot', l: 'Oferta elegida', d: 'Oferta pagada − los que no han elegido · Total = c + d + e + f', sub: ['ofertaElegida', 'contratados', 'otraEtapaOfe', 'retOfe'] },
    { k: 'ofertaElegida', l: 'c) Esperando la entrevista', d: 'Estado actual: Oferta elegida' },
    { k: 'contratados', l: 'd) Contratados', d: 'Entrevista aprobada (sin retirados)' },
    { k: 'otraEtapaOfe', l: 'e) En otra etapa sin entrevista aprobada', d: 'Oferta pagada; hoy su estado ya es de visa (cita agendada)' },
    { k: 'retOfe', l: 'f) Retirados con oferta pagada', d: 'Pagaron la oferta y se retiraron' },
    { k: 'ofeVigente', l: 'Con oferta elegida vigente', d: 'Hito: incluye entrevista, contratación y visas mientras mantenga la oferta (sin retirados)' },
    { k: 'spoPend', l: 'Docs Sponsor pendientes', d: 'De los contratados' },
    { k: 'spoOk', l: 'Docs Sponsor completos', d: 'De los contratados' },
    { k: 'ds2019Pend', l: 'DS-2019 pendientes', d: 'De los contratados' },
    { k: 'ds2019Ok', l: 'DS-2019 recibidos', d: 'Documento aprobado' }
  ] },
  { k: 'vis', t: 'Visas', ic: '🛂', color: '#d97706', items: [
    { k: 'visaPend', l: 'Pendientes', d: 'Contratados sin ningún paso de visa' },
    { k: 'visaProc', l: 'En proceso', d: 'Contratados con pasos de visa en curso' },
    { k: 'visaAgendada', l: 'Cita agendada', d: 'Hito vigente (aunque aún no esté contratado)' },
    { k: 'visaConsular', l: 'Documentación consular lista', d: 'Esperando entregar la carpeta' },
    { k: 'visaEntrevista', l: 'Entrevista consular', d: 'Carpeta entregada (va o ya fue a la Embajada)' },
    { k: 'visaEmbajada', l: 'Embajada Americana', d: 'Esperando el resultado' },
    { k: 'visaAprobada', l: 'Visa aprobada', d: 'Incluye programas completados' },
    { k: 'visaNegada', l: 'Visa negada', d: 'Resultado consular' },
    { k: 'visaAdmin', l: 'Proceso administrativo', d: 'Resultado consular' },
    { k: 'visaRedes', l: 'Verificación de redes', d: 'Resultado consular' }
  ] },
  { k: 'esp', t: 'Especiales', ic: '⭐', color: '#be123c', items: [
    { k: 'inactivos', l: 'Inactivos', d: 'Dejaron de responder' },
    { k: 'retirados', l: 'Retirados', d: 'Salieron del programa' },
    { k: 'repitentes', l: 'Repitentes', d: 'Proceso = Repitente' },
    { k: 'aplazados', l: 'Aplazados', d: 'Proceso = Aplazado' },
    { k: 'completados', l: 'Programas completados', d: 'Estado actual' },
    { k: 'rifa', l: 'Elegibles para rifa', d: 'Vuelo cargado ≤ 72 h' }
  ] }
];

function estNum_(n) { return Number(n || 0).toLocaleString('es-CO'); }
function estDinero_(n, mon) {
  const v = Math.round(Number(n) || 0);
  return (mon === 'USD' ? 'US$ ' : '$ ') + v.toLocaleString('es-CO');
}

function estPintar_() {
  const t0 = Date.now();
  if (typeof TEMP !== 'undefined') TEMP.montar('estadisticas');
  estPintarPills_();
  const cuerpo = document.querySelector('#est-cuerpo'); if (!cuerpo) return;
  const U = estBase_(null);
  const C = estCalcular_(U);
  EST.ultimo = C;
  const leads = estLeads_();
  const n = k => (C.L[k] || []).length;
  const cnt = document.querySelector('#est-count');
  if (cnt) cnt.textContent = U.length + ' de ' + SEG.registros.length + ' participantes · ' +
    (typeof TEMP !== 'undefined' ? TEMP.etiqueta() : '');

  const valor = it => {
    if (it.k === 'leads') return leads === null ? null : leads;
    if (it.k === 'conversion') {
      if (leads === null || !leads) return null;
      return Math.round(n('inscritos') * 1000 / leads) / 10;
    }
    return n(it.k);
  };
  const tile = (it, sec) => {
    const v = valor(it);
    const lista = !(it.k === 'leads' || it.k === 'conversion');
    const pct = lista && C.total ? Math.round(n(it.k) * 100 / C.total) : 0;
    let num, nota = '';
    if (v === null) {
      num = '—';
      nota = estSinLead_() ? 'No aplica con filtro de Sponsor (un lead no tiene sponsor)'
        : (EST.filtros.asp !== undefined || EST.filtros.prc !== undefined) ? 'No aplica con Asesor de Procesos o Proceso (un lead aún no los tiene)'
        : estRangoOn_() ? 'No aplica con rango de inscripción (un lead no está inscrito)'
        : (SEG.catalogo && SEG.catalogo.leads ? 'Sin leads' : 'Actualiza el servidor para ver los leads');
    } else num = it.k === 'conversion' ? String(v).replace('.', ',') + ' %' : estNum_(v);
    /* 03/12/2026 — la suma c + d + e + f cuadra con «Oferta elegida»
       salvo contratados sin comprobante de oferta: se dice cuántos. */
    if (it.k === 'ofeElegidaTot' && n('contratados') > n('contrOfe')) {
      nota = it.d + ' (' + (n('contratados') - n('contrOfe')) + ' contratado(s) sin comprobante de oferta no entran aquí)';
    }
    const cuerpoT = `<span class="est-k__n">${num}</span>
        <span class="est-k__l">${esc_(it.l)}</span>
        <span class="est-k__d">${esc_(nota || it.d)}</span>
        ${lista ? `<span class="est-k__bar" aria-hidden="true"><i style="width:${pct}%"></i></span>` : ''}`;
    return lista && n(it.k)
      ? `<button class="est-k est-k--btn" style="--c:${sec.color}" data-est-ver="${it.k}" title="Ver estas ${n(it.k)} personas en Seguimiento">${cuerpoT}<span class="est-k__ir" aria-hidden="true">Ver en Seguimiento ›</span></button>`
      : `<div class="est-k ${lista ? 'is-cero' : 'est-k--info'}" style="--c:${sec.color}">${cuerpoT}</div>`;
  };

  let html = '';
  EST_SECC.forEach(sec => {
    html += `<section class="est-sec" style="--c:${sec.color}">
      <h2 class="est-sec__t"><span aria-hidden="true">${sec.ic}</span> ${esc_(sec.t)}</h2>
      <div class="est-grid">${sec.items.map(it => tile(it, sec)).join('')}</div>
      ${sec.k === 'pag' ? estFinHtml_(C) : ''}
      ${sec.k === 'vis' || sec.k === 'pla' ? '<p class="est-nota">Muestra el estado actual de cada persona (regla no acumulativa): nadie cuenta en dos estados.</p>' : ''}
    </section>`;
  });
  cuerpo.innerHTML = html;
  segMed_('estadisticasPintado', t0);
}

/* Valores: solo si el servidor los mandó (roles financieros). */
function estFinHtml_(C) {
  if (!C.fin) {
    return `<div class="est-fin est-fin--oculto">🔒 Los valores en pesos y dólares solo los ven Contador, Superadmin y Desarrollador. Aquí ves los hitos de pago.</div>`;
  }
  const f = C.fin;
  return `<div class="est-fin">
    <div class="est-mon">
      <h3>🇨🇴 Pesos (COP)</h3>
      <div class="est-mon__f"><span>Total recaudado</span><b>${estDinero_(f.recCop, 'COP')}</b></div>
      <div class="est-mon__s"><span>Inscripción</span><span>${estDinero_(f.ins, 'COP')}</span></div>
      <div class="est-mon__s"><span>Pago de oferta</span><span>${estDinero_(f.ofCop, 'COP')}</span></div>
      <div class="est-mon__s"><span>Programa completo</span><span>${estDinero_(f.totCop, 'COP')}</span></div>
      <div class="est-mon__f est-mon__f--pen"><span>Total pendiente</span><b>No se calcula</b></div>
      <small>No hay precio del programa en pesos: el saldo en COP no tiene contra qué restarse.</small>
    </div>
    <div class="est-mon">
      <h3>🇺🇸 Dólares (USD)</h3>
      <div class="est-mon__f"><span>Total recaudado</span><b>${estDinero_(f.recUsd, 'USD')}</b></div>
      <div class="est-mon__s"><span>Pago de oferta</span><span>${estDinero_(f.ofUsd, 'USD')}</span></div>
      <div class="est-mon__s"><span>Programa completo</span><span>${estDinero_(f.totUsd, 'USD')}</span></div>
      <div class="est-mon__f est-mon__f--pen"><span>Total pendiente</span><b>${estDinero_(f.penUsd, 'USD')}</b></div>
      <small>Precio del programa − pago total, en ${estNum_(f.conPrecio)} inscritos con precio digitado${f.sinPrecio ? ` · ${estNum_(f.sinPrecio)} con saldo sin precio digitado no entran` : ''}.</small>
    </div>
    <p class="est-nota">Valores digitados por el Contador; se cuentan desde que el comprobante está cargado. COP y USD nunca se suman entre sí.</p>
  </div>`;
}

function estPintarPills_() {
  const cont = document.querySelector('#est-filters'); if (!cont) return;
  const activos = Object.keys(EST.filtros).length + (estRangoOn_() ? 1 : 0);
  cont.innerHTML = EST_PILLS.map(f => {
    const val = EST.filtros[f.k], on = val !== undefined;
    return `<button class="fpill ${on ? 'is-on' : ''}" data-estp="${f.k}" style="--fp:${f.color}" aria-haspopup="dialog" title="${esc_(on ? f.tit + ': ' + MULTI.texto(val) : f.tit)}">
      <span class="fpill__ic">${f.ic}</span><span class="fpill__label">${esc_(MULTI.etiqueta(val, f.all))}</span>
      <span class="fpill__count">${estBase_(null).length}</span>
      <svg class="fpill__chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
    </button>`;
  }).join('') +
    /* 17/11/2026 (Javier, punto 17) — Desde / Hasta por fecha real de inscripción. */
    `<button class="fpill ${estRangoOn_() ? 'is-on' : ''}" data-est-rango style="--fp:#b45309" aria-haspopup="dialog" title="Fecha real de inscripción">
      <span class="fpill__ic">🗓️</span><span class="fpill__label">${esc_(typeof segRangoTxt_ === 'function' ? segRangoTxt_(EST.rango) : 'Fecha de inscripción')}</span>
      ${estRangoOn_() ? `<span class="fpill__count">${estBase_(null).length}</span>` : ''}
      <svg class="fpill__chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
    </button>` +
    (activos ? `<button class="fpill seg-limpiar" data-est-limpiar>✕ Limpiar filtros (${activos})</button>` : '');
}

function estAbrirSheet_(k) {
  const f = estPill_(k); if (!f) return;
  const sheet = document.querySelector('#est-fsheet'), lista = document.querySelector('#est-fsheet-list');
  if (!sheet || !lista) return;
  /* F7 · H3 (pliego 8.3) — varios valores por filtro (js/multi.js). */
  MULTI.abrir({
    sheet, lista, tituloEl: '#est-fsheet-title', titulo: 'Filtrar por ' + f.tit, todos: f.all, ic: f.ic, total: estBase_(k).length,
    opciones: estOpciones_(k).map(o => ({ valor: o.valor, label: o.valor, count: o.count })),
    sel: EST.filtros[k],
    contar: vals => { const prev = EST.filtros[k]; if (vals) EST.filtros[k] = vals; else delete EST.filtros[k]; const n = estBase_(null).length; if (prev === undefined) delete EST.filtros[k]; else EST.filtros[k] = prev; return n; },
    cerrar: estCerrarSheet_,
    alAplicar: vals => { if (vals) EST.filtros[k] = vals; else delete EST.filtros[k]; estPintar_(); }
  });
}
function estCerrarSheet_() {
  const s = document.querySelector('#est-fsheet'); if (!s) return;
  s.classList.add('hidden'); s.setAttribute('aria-hidden', 'true');
}

/* Indicador → Seguimiento filtrado con exactamente esas personas. */
function estVer_(k) {
  const C = EST.ultimo; if (!C) return;
  const ids = C.L[k] || []; if (!ids.length) return;
  let it = null; EST_SECC.some(s => (it = s.items.find(x => x.k === k)));
  const extra = EST_PILLS.filter(p => EST.filtros[p.k] !== undefined).map(p => MULTI.texto(EST.filtros[p.k]));
  if (estRangoOn_() && typeof segRangoTxt_ === 'function') extra.push(segRangoTxt_(EST.rango));
  segAbrirFiltrado_({}, { l: (it ? it.l : k) + (extra.length ? ' · ' + extra.join(' · ') : ''), ids: ids });
}

document.addEventListener('click', e => {
  const p = e.target.closest('[data-estp]');
  if (p) { estAbrirSheet_(p.dataset.estp); return; }
  if (e.target.closest('[data-est-limpiar]')) { EST.filtros = {}; EST.rango = { desde: '', hasta: '' }; estPintar_(); return; }
  if (e.target.closest('[data-est-rango]') && typeof segRangoSheet_ === 'function') {
    segRangoSheet_({ sheet: '#est-fsheet', lista: '#est-fsheet-list', titulo: '#est-fsheet-title' }, EST.rango,
      rg => estBase_('rango').filter(r => segFinsEnRango_(r, rg)).length,
      rg => { EST.rango = rg; estPintar_(); });
    return;
  }
  if (e.target.closest('[data-est-fsheet-close]')) { estCerrarSheet_(); return; }
  const v = e.target.closest('[data-est-ver]');
  if (v) { estVer_(v.dataset.estVer); return; }
  if (e.target.closest('[data-est-reintentar]') || e.target.closest('#est-refresh')) {
    if (typeof recargarSeguimiento_ === 'function') recargarSeguimiento_();
  }
});

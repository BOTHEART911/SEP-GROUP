/* ============================================================
 * SEP GROUP — FASE 7 · H9 · FINANCIAMIENTO INTRAX / WISE (09/12/2026)
 * © Oscar Polanía — Experto en Soluciones Digitales · +57 310 323 0712
 * Software propietario; cualquier modificación por terceros anula la
 * garantía de funcionamiento.
 * ------------------------------------------------------------
 * Pliego 3.1 a 3.3; respuestas 8, 9 y 11 de Javier. Maqueta aprobada
 * por Oss el 09/12/2026.
 *   · Expedientes (Procesos y Superusuario): indicadores por etapa que
 *     filtran, alerta de oferta fuera del plan, lista con los «por
 *     revisar» primero y la ficha: revisar cada PDF (Aprobado /
 *     Requiere corrección con observación, versiones), viabilidad
 *     (Aprobada / No aprobada, con documentación aprobada), los 4
 *     físicos (con los 4 queda formalizado) e historial.
 *   · Cuotas (Contador y Superusuario): las 5 cuotas con Pendiente /
 *     Pagada / Vencida, registrar el pago con comprobante y anular con
 *     motivo. El Contador no ve documentos de identidad ni certificados.
 *   · Un viaje para abrir (f7FinStaff); la ficha se pinta con lo que ya
 *     se sabe y se completa con f7FinFicha; cada escritura devuelve la
 *     ficha y parcha la fila en memoria.
 * ============================================================ */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  const esc = s => esc_(s);
  const ES = {
    SIN: ['Sin documentos', ''], BORRADOR: ['Borrador', ''], REVISION: ['Por revisar', 'rev'], CORRECCION: ['Requiere corrección', 'corr'],
    DOCS_OK: ['Viabilidad pendiente', 'viab'], VIABLE: ['Esperando físicos', 'viab'], NO_VIABLE: ['No viable', 'mal'], FORMALIZADO: ['Formalizado', 'ok']
  };
  const KPIS = [['sin', 'Sin documentos', ['SIN', 'BORRADOR']], ['rev', 'Documentos por revisar', ['REVISION']], ['corr', 'Requieren corrección', ['CORRECCION']],
    ['viab', 'Viabilidad pendiente', ['DOCS_OK']], ['fis', 'Esperando físicos', ['VIABLE']], ['form', 'Formalizados', ['FORMALIZADO']], ['no', 'No viable', ['NO_VIABLE']]];
  const DOC = { FALTA: ['Falta', 'mal'], CARGADO: ['Sin enviar', ''], PEND: ['Por revisar', 'rev'], OK: ['Aprobado', 'ok'], CORR: ['Requiere corrección', 'corr'] };
  const CU = { PENDIENTE: ['Pendiente', ''], PAGADA: ['Pagada', 'ok'], VENCIDA: ['Vencida', 'mal'], PREVISTA: ['Prevista', ''] };
  const HIST = { GARANTE: 'Datos del garante', SUBIO: 'Subió', ENVIO: 'Envió a revisión', APROBO: 'Aprobó', CORRECCION: 'Pidió corregir', VIABLE: 'Viabilidad aprobada',
    NO_VIABLE: 'Viabilidad no aprobada', FISICO: 'Recibió en físico', FISICO_QUITADO: 'Quitó el físico', FORMALIZADO: 'Formalizó', FORMALIZACION_QUITADA: 'Quitó la formalización',
    CUOTA: 'Registró', CUOTA_ANULADA: 'Anuló el pago' };
  const F = { d: null, tab: 'exp', kpi: 'rev', q: '', fuera: false, sel: '', fichas: {}, cargando: false, cu: 0, ce: '', pago: null };

  function chip(par) { return `<span class="f7f-chip${par && par[1] ? ' f7f-chip--' + par[1] : ''}">${esc(par ? par[0] : '')}</span>`; }
  function ord(f) { const m = /^(\d{2})\/(\d{2})\/(\d{4})(.*)$/.exec(String(f || '')); return m ? m[3] + '-' + m[2] + '-' + m[1] + m[4] : String(f || ''); }
  function dia(f) { return String(f || '').slice(0, 10); }
  function fechaIso(iso) { const p = String(iso || '').split('-'); return p.length < 3 ? iso || '' : p[2] + '/' + p[1] + '/' + p[0]; }
  function lista() { return (F.d && F.d.lista) || []; }
  function yo() { return (F.d && F.d.yo) || {}; }
  function usd(n) { return 'USD ' + Number(n || 0).toLocaleString('es-CO'); }

  /* ============================================================
     EXPEDIENTES
     ============================================================ */
  function kpis() {
    const l = lista();
    $('#f7f-kpis').innerHTML = KPIS.map(([k, t, es]) => {
      const n = l.filter(x => es.indexOf(x.es) >= 0).length;
      return `<button type="button" class="f7f-kpi f7f-kpi--${k}${F.kpi === k ? ' is-on' : ''}" data-kpi="${k}" aria-pressed="${F.kpi === k}"><b>${n}</b><span>${t}</span></button>`;
    }).join('');
    const fu = l.filter(x => x.fuera);
    $('#f7f-alerta').innerHTML = fu.length ? `<div class="f7f-alerta" role="note"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/></svg>
      <span><b>${fu.length} ${fu.length === 1 ? 'participante Financiado tiene' : 'participantes Financiados tienen'} una oferta fuera del plan</b> (${esc(Array.from(new Set(fu.map(x => x.sp))).join(', '))}). No se libera nada sola: revísalos y decide.</span>
      <button type="button" class="btn btn-ghost" id="f7f-ver-fuera" aria-pressed="${F.fuera}">${F.fuera ? 'Ver todos' : 'Ver ' + (fu.length === 1 ? 'el caso' : 'los ' + fu.length)}</button></div>` : '';
  }
  function filtrados() {
    const t = F.q.trim().toLowerCase(), k = KPIS.find(x => x[0] === F.kpi);
    let l = lista().filter(x => (F.fuera ? x.fuera : (!k || k[2].indexOf(x.es) >= 0)) && (!t || (x.no + ' ' + x.n + ' ' + (x.of || '') + ' ' + (x.ap || '')).toLowerCase().indexOf(t) >= 0));
    l = l.slice().sort((a, b) => (a.pf && b.pf) ? (a.pf < b.pf ? -1 : 1) : a.pf ? -1 : b.pf ? 1 : (ord(b.act) > ord(a.act) ? 1 : -1));
    return l;
  }
  function resumenDocs(x) {
    if (!x.dk) return '';
    const [ok, pe, co, fa, tot] = x.dk;
    if (x.es === 'SIN' || x.es === 'BORRADOR') return fa < tot ? (tot - fa) + ' de ' + tot + ' cargados' : 'Sin documentos';
    return pe ? pe + ' de ' + tot + ' por revisar' : co ? co + ' por corregir' : ok + ' de ' + tot + ' aprobados';
  }
  function pintarLista() {
    const l = filtrados(), k = KPIS.find(x => x[0] === F.kpi);
    $('#f7f-sub').textContent = F.fuera ? 'Oferta fuera del plan · ' + l.length : (k ? k[1] : 'Todos') + ' · ' + l.length + (F.kpi === 'rev' ? ' · el más antiguo primero' : '');
    $('#f7f-lista').innerHTML = l.length ? l.map(x => `<button type="button" class="f7f-fila${F.sel === x.id ? ' is-on' : ''}" data-id="${esc(x.id)}">
      <span class="f7f-fila-a"><b>${esc(x.no)}</b>${chip(ES[x.es])}</span>
      <span class="f7f-fila-s">N ${esc(x.n)}${x.of ? ' · ' + esc(x.sp) + ' · ' + esc(x.of) : ' · sin oferta'}${x.fuera ? ' · <b class="f7f-fuera">fuera del plan</b>' : ''}</span>
      <span class="f7f-fila-s">${esc(resumenDocs(x))}${x.ap ? ' · ' + esc(x.ap) : ''}${x.ret ? ' · retirado' : ''}</span></button>`).join('')
      : `<p class="muted">${lista().length ? 'Nada con ese filtro.' : 'No hay participantes con plan Financiado.'}</p>`;
  }
  function itemDe(id) { return lista().find(x => x.id === id); }
  function pintarFicha() {
    const caja = $('#f7f-det'), it = itemDe(F.sel);
    if (!it) { caja.innerHTML = '<p class="muted">Elige un participante para ver su expediente.</p>'; return; }
    const x = F.fichas[F.sel];
    const cab = `<div class="f7f-cab"><div><h2>${esc(it.no)}</h2><span class="muted">N ${esc(it.n)} · Plan Financiado${x && x.plan ? ' (' + esc(x.plan) + ')' : ''} · USD 2.400${it.ap ? ' · Procesos: ' + esc(it.ap) : ''}</span>
      <span class="muted">${it.of ? 'Oferta ' + esc(it.of) + ' (' + esc(it.sp) + ') · ' + (it.fuera ? '<b class="f7f-fuera">fuera del plan</b>' : 'permitida') : 'Sin oferta elegida'}</span></div>${chip(ES[it.es])}</div>`;
    if (!x) { caja.innerHTML = cab + '<span class="sep-sk sep-sk-field"></span>'.repeat(4); return; }
    caja.innerHTML = cab + hitos(x) + `<div class="f7f-ficha"><div class="f7f-ficha-a">${docsHtml(x)}</div><div class="f7f-ficha-b">${garanteHtml(x)}${viabHtml(x)}${fisHtml(x)}${cuotasMini(x)}</div></div>` + histHtml(x);
  }
  function hitos(x) {
    const [ok, , co, , tot] = x.dk;
    const h1 = x.es === 'SIN' || x.es === 'BORRADOR' ? 'Sin enviar' : (x.viab || x.es === 'DOCS_OK') ? 'Aprobada' : ok + ' de ' + tot + ' aprobados' + (co ? ' · ' + co + ' por corregir' : '');
    const h2 = x.viab ? (x.viab.e === 'OK' ? 'Aprobada · ' + dia(x.viab.f) : 'No aprobada · ' + dia(x.viab.f)) : x.es === 'DOCS_OK' ? 'Lista para decidir' : 'Espera la documentación';
    const h3 = x.form ? 'Formalizado · ' + dia(x.form.f) : x.viab && x.viab.e === 'OK' ? x.fis.filter(f => f.ok).length + ' de 4 físicos' : 'Espera la viabilidad';
    const act = x.form ? -1 : x.viab ? 2 : x.es === 'DOCS_OK' ? 1 : 0;
    return `<ol class="f7f-hitos">${[['1 · Documentación', h1], ['2 · Estudio de viabilidad', h2], ['3 · Formalización física', h3]].map((p, i) =>
      `<li class="${i === act ? 'is-act' : (i < act || act < 0) ? 'is-ok' : ''}"><span>${p[0]}</span><b>${esc(p[1])}</b></li>`).join('')}</ol>`;
  }
  function docsHtml(x) {
    const decidido = !!(x.viab && x.viab.e);
    return `<section class="f7n-card"><h2>Documentos</h2>${x.cond ? `<span class="muted">Garante ${x.cond === 'EMP' ? 'Empleado' + (x.renta ? ' · declara renta' : '') : 'Independiente' + (x.reg ? ' · actividad registrada' : '')}</span>` : '<span class="muted">El participante no ha dicho si el garante es Empleado o Independiente.</span>'}
      ${x.docs.map(d => {
        const ult = d.v.length ? d.v[d.v.length - 1] : null;
        const puede = !decidido && x.env && d.v.length && d.e !== 'OK';
        return `<div class="f7f-doc"><div class="f7f-doc-a"><b>${esc(d.n)}${d.ob ? '' : ' <span class="muted">(ya no se pide)</span>'}</b>${chip(DOC[d.e])}</div>
          <span class="muted">${ult ? 'v' + d.v.length + ' · subido el ' + esc(ult.f) + ' · ' + ult.kb + ' KB' : 'No se ha subido'}${d.e === 'OK' && d.por ? ' · aprobado por ' + esc(d.por) : ''}</span>
          ${d.e === 'CORR' ? `<span class="f7f-obs">Pediste: «${esc(d.o)}» · ${esc(d.fr)}</span>` : ''}
          ${d.e === 'PEND' && d.oa ? `<span class="muted">Antes: «${esc(d.oa)}»</span>` : ''}
          ${d.v.length ? `<div class="f7f-doc-b"><button type="button" class="btn btn-ghost" data-ver="${esc(d.k)}" data-i="${d.v.length - 1}">Ver PDF</button>
            ${d.v.length > 1 ? `<button type="button" class="btn btn-ghost" data-ver="${esc(d.k)}" data-i="${d.v.length - 2}">Versión anterior</button>` : ''}
            ${puede ? `<button type="button" class="btn btn-ghost f7f-si" data-rev="${esc(d.k)}" data-e="OK">Aprobar</button><button type="button" class="btn btn-ghost f7f-no" data-rev="${esc(d.k)}" data-e="CORR">Requiere corrección</button>` : ''}</div>` : ''}</div>`;
      }).join('')}
      ${!x.env ? '<p class="muted">El participante todavía no envía la documentación a revisión.</p>' : ''}</section>`;
  }
  function garanteHtml(x) {
    const g = x.g || {}, f = (k, t) => `<span class="muted">${t}</span><span>${esc(g[k] || '—')}</span>`;
    return `<section class="f7n-card"><h2>Garante</h2><div class="f7f-kv">${f('nombre', 'Nombre')}${f('documento', 'Cédula')}<span class="muted">Condición</span><span>${x.cond === 'EMP' ? 'Empleado' : x.cond === 'IND' ? 'Independiente' : '—'}</span>${f('actividad', 'Actividad')}${f('telefono', 'Teléfono')}${f('correo', 'Correo')}${f('direccion', 'Dirección')}</div></section>`;
  }
  function viabHtml(x) {
    const puede = !x.form && (x.es === 'DOCS_OK' || !!x.viab);
    const txt = x.viab ? (x.viab.e === 'OK' ? `Aprobada por ${esc(x.viab.por)} el ${esc(x.viab.f)}.` : `No aprobada por ${esc(x.viab.por)} el ${esc(x.viab.f)}: «${esc(x.viab.o)}».`)
      : 'Se habilita cuando todos los documentos estén aprobados. Documentación completa no es estudio aprobado.';
    return `<section class="f7n-card"><h2>Estudio de viabilidad</h2><span class="muted">${txt}</span>
      <div class="f7f-bts"><button type="button" class="btn ${x.viab && x.viab.e === 'OK' ? 'btn-primary' : 'btn-ghost'} f7f-si" data-viab="OK"${puede && !(x.viab && x.viab.e === 'OK') ? '' : ' disabled'}>Aprobar viabilidad</button>
      <button type="button" class="btn btn-ghost f7f-no" data-viab="NO"${puede && !(x.viab && x.viab.e === 'NO') ? '' : ' disabled'}>No aprobada</button></div></section>`;
  }
  function fisHtml(x) {
    const on = x.viab && x.viab.e === 'OK';
    return `<section class="f7n-card"><h2>Físicos recibidos</h2><span class="muted">${on ? 'Marca cada uno al recibirlo y verificarlo. Con los 4 queda «Financiamiento formalizado».' : 'Después de la viabilidad. No se reemplazan con firma digital ni PDF.'}</span>
      ${x.fis.map(f => `<label class="f7f-fis"><input type="checkbox" data-fis="${f.k}"${f.ok ? ' checked' : ''}${on ? '' : ' disabled'}/><span>${esc(f.n)}${f.ok ? `<small class="muted">${esc(f.por)} · ${esc(f.f)}</small>` : ''}</span></label>`).join('')}</section>`;
  }
  function cuotasMini(x) {
    if (!x.cuotas.length || x.cuotas[0].e === 'PREVISTA') return '';
    return `<section class="f7n-card"><h2>Cuotas</h2>${x.cuotas.map(c => `<div class="f7f-cu"><span>${c.n} · ${esc(fechaIso(c.f))}</span><b>${usd(c.usd)}</b>${chip(CU[c.e])}</div>`).join('')}
      ${yo().cuo ? '<button type="button" class="btn btn-ghost" id="f7f-ir-cuotas">Gestionar en Cuotas</button>' : ''}</section>`;
  }
  function histHtml(x) {
    if (!x.hist || !x.hist.length) return '';
    return `<details class="f7f-hist"><summary>Historial · ${x.hist.length}</summary>${x.hist.map(h => `<span>${esc(h.f)} · ${esc(h.por || '')} · ${esc(HIST[h.a] || h.a)}${h.d ? ' — ' + esc(h.d) : ''}</span>`).join('')}</details>`;
  }

  /* ---------- acciones de expedientes ---------- */
  async function abrirFicha(id) {
    F.sel = id; pintarLista(); pintarFicha();
    const caja = $('#f7f-det'); if (caja && window.innerWidth < 900) caja.scrollIntoView({ behavior: 'smooth', block: 'start' });
    try {
      const r = await apiGet('f7FinFicha', { usuarioId: currentUser.id, id }, { vista: 'financia' });
      F.fichas[id] = r.x; if (F.sel === id) pintarFicha();
    } catch (e) { if (!esCorte_(e) && F.sel === id) $('#f7f-det').insertAdjacentHTML('beforeend', `<div class="f7p-alerta">No se pudo abrir: ${esc(String(e.message || e))}</div>`); }
  }
  function aplicar(x) {
    F.fichas[x.id] = x;
    const it = itemDe(x.id);
    if (it) { it.es = x.es; if (x.dk) it.dk = x.dk; it.act = x.act; it.cu = x.cuotas.length && x.cuotas[0].e !== 'PREVISTA' ? x.cuotas.map(c => [c.n, c.f, c.usd, c.e, c.pf || '']) : undefined; it.pf = ''; }
    apiPost('f7AvCola', { usuarioId: currentUser.id }, { silent: true }).catch(() => {});
  }
  async function escribir(accion, body, titulo, btn) {
    if (btn) { btn.disabled = true; btn.setAttribute('aria-busy', 'true'); }
    try {
      const r = await apiPost(accion, Object.assign({ usuarioId: currentUser.id }, body), { avion: { titulo } });
      aplicar(r.x); pintarTodo(); return r.x;
    } catch (e) {
      pintarTodo(); Swal.fire({ icon: 'error', title: 'No se pudo guardar', text: String(e.message || e) }); return null;
    }
  }
  async function revisar(k, e, btn) {
    const x = F.fichas[F.sel]; const d = x && x.docs.find(y => y.k === k); if (!d) return;
    let o = '';
    if (e === 'CORR') {
      const q = await Swal.fire({ title: 'Requiere corrección', html: `<b>${esc(d.n)}</b><br><span style="color:var(--text-soft)">El participante recibe este texto por la campana y por correo.</span>`,
        input: 'textarea', inputPlaceholder: 'Ej.: Falta la cara de atrás', inputAttributes: { maxlength: 600 }, showCancelButton: true, confirmButtonText: 'Enviar', cancelButtonText: 'Volver',
        inputValidator: v => (!v || v.trim().length < 4) ? 'Escribe qué debe corregir.' : null });
      if (!q.isConfirmed) return; o = q.value.trim();
    }
    escribir('f7FinRevisar', { id: F.sel, k, e, o }, e === 'OK' ? 'Aprobando…' : 'Enviando la corrección…', btn);
  }
  async function viab(e, btn) {
    const it = itemDe(F.sel);
    const q = e === 'OK'
      ? await Swal.fire({ icon: 'question', title: 'Aprobar la viabilidad', text: 'Se crean las 5 cuotas y el participante recibe la lista de documentos que debe llevar en físico. No equivale a financiamiento formalizado.', showCancelButton: true, confirmButtonText: 'Aprobar', cancelButtonText: 'Volver' })
      : await Swal.fire({ title: 'No aprobada', html: `<b>${esc(it ? it.no : '')}</b>`, input: 'textarea', inputPlaceholder: 'Motivo (lo ve el participante)', inputAttributes: { maxlength: 600 }, showCancelButton: true, confirmButtonText: 'Guardar', cancelButtonText: 'Volver',
        inputValidator: v => (!v || v.trim().length < 4) ? 'Escribe el motivo.' : null });
    if (!q.isConfirmed) return;
    escribir('f7FinViab', { id: F.sel, e, o: e === 'NO' ? q.value.trim() : '' }, 'Guardando el estudio…', btn);
  }
  function fisico(inp) {
    const k = inp.getAttribute('data-fis'), ok = inp.checked;
    $$('#f7f-det [data-fis]').forEach(c => { c.disabled = true; });
    escribir('f7FinFisico', { id: F.sel, k, ok }, ok ? 'Guardando…' : 'Quitando…');
  }
  function ver(k, i) {
    const x = F.fichas[F.sel]; const d = x && x.docs.find(y => y.k === k);
    if (typeof SEPArchivo !== 'undefined') SEPArchivo.abrir((d ? d.n : 'Documento') + ' (v' + (+i + 1) + ')', () => apiPost('f7FinArchivo', { usuarioId: currentUser.id, id: F.sel, k, i: +i }, { silent: true }));
  }

  /* ============================================================
     CUOTAS
     ============================================================ */
  function conCuotas() { return lista().filter(x => x.cu && x.cu.length); }
  function pintarCuotas() {
    const l = conCuotas(), todas = [];
    l.forEach(x => x.cu.forEach(c => todas.push(c)));
    const n = e => todas.filter(c => c[3] === e).length;
    const porCobrar = todas.filter(c => c[3] !== 'PAGADA').reduce((a, c) => a + (+c[2] || 0), 0);
    $('#f7f-ckpis').innerHTML = [['Con cuotas', l.length, ''], ['Pendientes', n('PENDIENTE'), ''], ['Pagadas', n('PAGADA'), 'ok'], ['Vencidas', n('VENCIDA'), 'mal'], ['Por cobrar en EE. UU.', usd(porCobrar), '']]
      .map(([t, v, c]) => `<div class="f7f-kpi f7f-kpi--fijo${c ? ' f7f-kpi--' + c : ''}"><b>${v}</b><span>${t}</span></div>`).join('');
    const cfg = (F.d && F.d.cfg) || [];
    $('#f7f-cfil').innerHTML = `<span class="f7s-lbl">Cuota</span>` + [['0', 'Todas']].concat(cfg.map((c, i) => [String(i + 1), (i + 1) + ' · ' + fechaIso(c[0]).slice(0, 5)])).map(([v, t]) =>
      `<button type="button" class="f7u-pil${String(F.cu) === v ? ' is-on' : ''}" data-cu="${v}" aria-pressed="${String(F.cu) === v}">${esc(t)}</button>`).join('') +
      `<span class="f7s-lbl">Estado</span>` + [['', 'Todos'], ['PENDIENTE', 'Pendiente'], ['PAGADA', 'Pagada'], ['VENCIDA', 'Vencida']].map(([v, t]) =>
      `<button type="button" class="f7u-pil${F.ce === v ? ' is-on' : ''}" data-ce="${v}" aria-pressed="${F.ce === v}">${t}</button>`).join('');
    const vis = l.filter(x => x.cu.some(c => (!+F.cu || c[0] === +F.cu) && (!F.ce || c[3] === F.ce)));
    $('#f7f-clista').innerHTML = vis.length ? vis.map(x => {
      const pag = x.cu.filter(c => c[3] === 'PAGADA').length;
      return `<section class="f7n-card f7f-ccard"><div class="f7f-cab"><div><h2>${esc(x.no)}</h2><span class="muted">N ${esc(x.n)} · ${esc((ES[x.es] || [x.es])[0])}${x.sp ? ' · ' + esc(x.sp) : ''}</span></div>${chip([pag + ' de ' + x.cu.length + ' pagadas', pag === x.cu.length ? 'ok' : ''])}</div>
        <div class="f7f-cgrid">${x.cu.map(c => `<button type="button" class="f7f-q f7f-q--${c[3].toLowerCase()}${F.pago && F.pago.id === x.id && F.pago.n === c[0] ? ' is-on' : ''}" data-pid="${esc(x.id)}" data-pn="${c[0]}">
          <span class="muted">Cuota ${c[0]} · ${esc(fechaIso(c[1]).slice(0, 5))}</span><b>${usd(c[2])}</b>${chip(CU[c[3]])}${c[4] ? `<small class="muted">pagó el ${esc(fechaIso(c[4]).slice(0, 5))}</small>` : ''}</button>`).join('')}</div>
        ${F.pago && F.pago.id === x.id ? pagoHtml(x) : ''}</section>`;
    }).join('') : `<p class="muted">${l.length ? 'Nada con esos filtros.' : 'Todavía no hay cuotas: nacen al aprobar la viabilidad.'}</p>`;
  }
  function pagoHtml(x) {
    const c = x.cu.find(q => q[0] === F.pago.n); if (!c) return '';
    if (c[3] === 'PAGADA') {
      return `<div class="f7f-pago"><h3>Cuota ${c[0]} · pagada el ${esc(fechaIso(c[4]))}</h3><div class="f7f-bts">
        <button type="button" class="btn btn-ghost" data-comp="${c[0]}">Ver comprobante</button>
        <button type="button" class="btn btn-ghost f7f-no" data-anular="${c[0]}">Anular el pago</button>
        <button type="button" class="btn btn-ghost" data-cerrar="1">Cerrar</button></div></div>`;
    }
    const hoy = (F.d && F.d.hoy) || '';
    return `<form class="f7f-pago" id="f7f-pago" novalidate><h3>Registrar el pago · cuota ${c[0]} de ${esc(x.no)}</h3>
      <div class="f7f-pago-g"><label class="f7s-lbl">Fecha del pago${typeof RUEDA !== 'undefined' ? RUEDA.campo({ modo: 'fecha', valor: hoy, attrs: 'id="f7f-pf"', cls: 'f7f-in' }) : `<input id="f7f-pf" class="f7f-in" value="${esc(hoy)}" placeholder="aaaa-mm-dd">`}</label>
      <label class="f7s-lbl">Valor (USD)<input id="f7f-pu" class="f7f-in" inputmode="decimal" value="${esc(c[2])}"></label></div>
      <label class="f7s-lbl">Comprobante (PDF o foto, máx. 5 MB)<input id="f7f-pc" class="f7f-in" type="file" accept="application/pdf,image/jpeg,image/png"></label>
      <label class="f7s-lbl">Nota (opcional)<input id="f7f-pn" class="f7f-in" maxlength="300" placeholder="Ej.: pagó con 3 días de retraso"></label>
      <div class="f7f-bts"><button type="button" class="btn btn-ghost" data-cerrar="1">Cancelar</button><button type="submit" class="btn btn-primary" id="f7f-pok" disabled>Registrar pago</button></div>
      <small class="muted">Queda con quién y cuándo lo registró. Al participante le llega «Registramos tu cuota ${c[0]}».</small></form>`;
  }
  function leerComp(file) {
    return new Promise((ok, no) => {
      if (!file) return no(new Error('Adjunta el comprobante.'));
      if (file.size > 5 * 1024 * 1024) return no(new Error('El comprobante pesa más de 5 MB.'));
      if (!/^(application\/pdf|image\/jpeg|image\/png)$/.test(file.type)) return no(new Error('El comprobante debe ser un PDF o una foto (JPG o PNG).'));
      const rd = new FileReader(); rd.onload = () => ok({ b64: String(rd.result).split(',')[1], mime: file.type, nombre: file.name }); rd.onerror = () => no(new Error('No pudimos leer el archivo.')); rd.readAsDataURL(file);
    });
  }
  async function registrarPago(ev) {
    ev.preventDefault();
    const btn = $('#f7f-pok'); if (!btn || btn.disabled) return;
    btn.disabled = true; btn.setAttribute('aria-busy', 'true');
    try {
      const comp = await leerComp(($('#f7f-pc').files || [])[0]);
      const r = await apiPost('f7FinCuota', { usuarioId: currentUser.id, id: F.pago.id, n: F.pago.n, f: $('#f7f-pf').value, usd: $('#f7f-pu').value, nota: $('#f7f-pn').value.trim(), comp }, { avion: { titulo: 'Registrando el pago…' } });
      F.pago = null; aplicar(r.x); pintarTodo();
    } catch (e) { btn.disabled = false; btn.removeAttribute('aria-busy'); Swal.fire({ icon: 'error', title: 'No se pudo registrar', text: String(e.message || e) }); }
  }
  async function anular(n) {
    const q = await Swal.fire({ title: 'Anular el pago de la cuota ' + n, input: 'text', inputLabel: 'Motivo (queda en el historial)', inputAttributes: { maxlength: 300 }, showCancelButton: true, confirmButtonText: 'Anular', cancelButtonText: 'Volver',
      inputValidator: v => (!v || v.trim().length < 4) ? 'Escribe el motivo.' : null });
    if (!q.isConfirmed) return;
    try { const r = await apiPost('f7FinCuotaAnular', { usuarioId: currentUser.id, id: F.pago.id, n, motivo: q.value.trim() }, { avion: { titulo: 'Anulando…' } }); F.pago = null; aplicar(r.x); pintarTodo(); }
    catch (e) { Swal.fire({ icon: 'error', title: 'No se pudo anular', text: String(e.message || e) }); }
  }

  /* ============================================================
     VISTA
     ============================================================ */
  function pintarTabs() {
    const t = [];
    if (yo().proc) t.push(['exp', 'Expedientes · ' + lista().length]);
    if (yo().cuo || yo().proc) t.push(['cuo', 'Cuotas · ' + conCuotas().length]);
    if (!t.some(x => x[0] === F.tab)) F.tab = t.length ? t[0][0] : 'cuo';
    $('#f7f-tabs').innerHTML = t.map(([k, l]) => `<button type="button" class="f7u-pil${F.tab === k ? ' is-on' : ''}" data-tab="${k}" aria-pressed="${F.tab === k}">${l}</button>`).join('');
    $('#f7f-exp').hidden = F.tab !== 'exp'; $('#f7f-cuo').hidden = F.tab !== 'cuo';
  }
  function pintarTodo() {
    if (!F.d) return;
    pintarTabs();
    if (F.tab === 'exp') { kpis(); pintarLista(); pintarFicha(); } else pintarCuotas();
  }
  function esqueleto() {
    $('#f7f-tabs').innerHTML = ''; $('#f7f-exp').hidden = false; $('#f7f-cuo').hidden = true;
    $('#f7f-kpis').innerHTML = '<span class="sep-sk sep-sk-field"></span>'.repeat(4);
    $('#f7f-lista').innerHTML = '<span class="sep-sk sep-sk-field"></span>'.repeat(5); $('#f7f-det').innerHTML = '<span class="sep-sk sep-sk-field"></span>'.repeat(3);
  }
  async function cargar() {
    if (F.cargando) return; F.cargando = true;
    const t0 = performance.now();
    try {
      F.d = await apiGet('f7FinStaff', { usuarioId: currentUser.id }, { vista: 'financia' });
      if (typeof medAnotarFront_ === 'function') medAnotarFront_('pantalla:financia', performance.now() - t0, 0, '');
      const l = lista();
      /* Arranca donde hay trabajo: lo que espera revisión; si no hay, todos. */
      if (F.kpi === 'rev' && !l.some(x => x.es === 'REVISION')) F.kpi = '';
      if (F.sel && !itemDe(F.sel)) F.sel = '';
      pintarTodo();
      if (F.sel && F.tab === 'exp') abrirFicha(F.sel);
    } catch (e) {
      if (!esCorte_(e)) $('#f7f-lista').innerHTML = `<div class="f7p-alerta">No se pudo cargar: ${esc(String(e.message || e))}.</div>`;
    } finally { F.cargando = false; }
  }
  function abrir() {
    showView('financia');
    if (F.d) pintarTodo(); else esqueleto();
    cargar();
  }

  /* Un solo oyente por contenedor. */
  document.addEventListener('click', ev => {
    const v = ev.target.closest('#view-financia'); if (!v) return;
    const b = ev.target.closest('button');
    if (!b) return;
    if (b.dataset.tab) { F.tab = b.dataset.tab; F.pago = null; pintarTodo(); return; }
    if (b.dataset.kpi !== undefined && b.closest('#f7f-kpis')) { F.kpi = F.kpi === b.dataset.kpi ? '' : b.dataset.kpi; F.fuera = false; kpis(); pintarLista(); return; }
    if (b.id === 'f7f-ver-fuera') { F.fuera = !F.fuera; kpis(); pintarLista(); return; }
    if (b.dataset.id && b.closest('#f7f-lista')) { abrirFicha(b.dataset.id); return; }
    if (b.dataset.rev) { revisar(b.dataset.rev, b.dataset.e, b); return; }
    if (b.dataset.viab) { viab(b.dataset.viab, b); return; }
    if (b.dataset.ver) { ver(b.dataset.ver, b.dataset.i); return; }
    if (b.id === 'f7f-ir-cuotas') { F.tab = 'cuo'; pintarTodo(); return; }
    if (b.dataset.cu !== undefined) { F.cu = +b.dataset.cu; pintarCuotas(); return; }
    if (b.dataset.ce !== undefined) { F.ce = b.dataset.ce; pintarCuotas(); return; }
    if (b.dataset.pid) {
      if (!yo().cuo) return;
      F.pago = (F.pago && F.pago.id === b.dataset.pid && F.pago.n === +b.dataset.pn) ? null : { id: b.dataset.pid, n: +b.dataset.pn };
      pintarCuotas(); return;
    }
    if (b.dataset.cerrar) { F.pago = null; pintarCuotas(); return; }
    if (b.dataset.anular) { anular(+b.dataset.anular); return; }
    if (b.dataset.comp) {
      if (typeof SEPArchivo !== 'undefined') SEPArchivo.abrir('Comprobante cuota ' + b.dataset.comp, () => apiPost('f7FinArchivo', { usuarioId: currentUser.id, id: F.pago.id, n: +b.dataset.comp }, { silent: true }));
    }
  });
  document.addEventListener('change', ev => {
    const t = ev.target;
    if (t.matches && t.matches('#view-financia [data-fis]')) fisico(t);
    if (t.closest && t.closest('#f7f-pago')) { const ok = $('#f7f-pok'); if (ok) ok.disabled = !(($('#f7f-pc').files || []).length && $('#f7f-pf').value && +String($('#f7f-pu').value).replace(',', '.') > 0); }
  });
  document.addEventListener('input', ev => {
    const t = ev.target;
    if (t.id === 'f7f-q') { F.q = t.value; pintarLista(); }
    if (t.closest && t.closest('#f7f-pago')) { const ok = $('#f7f-pok'); if (ok) ok.disabled = !(($('#f7f-pc').files || []).length && $('#f7f-pf').value && +String($('#f7f-pu').value).replace(',', '.') > 0); }
  });
  document.addEventListener('submit', ev => { if (ev.target.id === 'f7f-pago') registrarPago(ev); });

  window.F7FIN = { abrir, _F: F, _pintar: pintarTodo };
})();

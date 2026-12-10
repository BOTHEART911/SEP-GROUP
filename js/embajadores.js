/* ============================================================
 * SEP GROUP — FASE 7 · H11 · EMBAJADORES SEP (09/12/2026)
 * © Oscar Polanía — Experto en Soluciones Digitales · +57 310 323 0712
 * Software propietario; cualquier modificación por terceros anula la
 * garantía de funcionamiento.
 * ------------------------------------------------------------
 * Pliego 5 (5.1–5.5); respuestas 12 y 13 de Javier y respuestas
 * adicionales 2 y 3 (07/12/2026). Maqueta aprobada por Oss el 09/12/2026.
 *   · Solo Superusuario y Desarrollador. Indicadores que filtran, la lista
 *     de embajadores con buscador y la ficha: avance al nivel, cada
 *     referido con sus requisitos (inscripción, contrato, oferta,
 *     contratación, pago total, visa), universidad (misma / otra / por
 *     validar), validar, no efectivo con motivo, reabrir, cambiar de
 *     embajador e historial.
 *   · Premio: aprobar (vuelo o bono; sale el certificado), autorizar la
 *     redención (Financiado: con pagos y proceso completos, o con motivo),
 *     registrar la entrega después del corte y reversar con motivo.
 *   · «Sin vincular»: inscritos que escribieron a mano quién los refirió;
 *     se vinculan a mano, con motivo.
 *   · Un viaje para abrir (f7EmbStaff); cada escritura devuelve las filas
 *     tocadas y se parchan en memoria (nada se recarga entero).
 * ============================================================ */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const esc = s => esc_(s);
  const ES = { EN: ['En proceso', 'viab'], POR: ['Por validar', 'corr'], EF: ['Efectivo', 'ok'], NO: ['No efectivo', 'mal'] };
  const REQ = [['INS', 'Inscripción pagada'], ['CTR', 'Contrato aceptado'], ['OFE', 'Oferta pagada'], ['SPO', 'Contratado por el sponsor'], ['TOT', 'Pagos en Colombia'], ['VIS', 'Resultado de visa']];
  const UNI = { MISMA: ['Misma universidad', 'ok'], OTRA: ['Otra universidad', 'viab'], PEND: ['Universidad por validar', 'corr'] };
  const PLAN = { ESS: 'Essential', PRE: 'Premium', DIA: 'Diamond', FIN: 'Financiado', SIN: 'Plan sin definir' };
  const PRE = { ALC: 'Alcanzado', APR: 'Aprobado', AUT: 'Autorizado para redención', ENT: 'Entregado' };
  const HIST = { VINCULO: 'Vínculo', VALIDAR: 'Validó como efectivo', NOEF: 'Marcó no efectivo', REABRIR: 'Reabrió', UNI: 'Universidad', CAMBIAR: 'Cambió de embajador' };
  const F = { d: null, kpi: '', chip: '', q: '', sel: '', modo: '', cargando: false, temp: '' };
  const IC = {
    hist: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    ok: '<path d="M20 6L9 17l-5-5"/>',
    no: '<circle cx="12" cy="12" r="9"/><path d="M8 8l8 8"/>',
    cambiar: '<path d="M17 3l4 4-4 4"/><path d="M3 7h18"/><path d="M7 21l-4-4 4-4"/><path d="M21 17H3"/>',
    reabrir: '<path d="M3 12a9 9 0 109-9 9.7 9.7 0 00-6.7 2.8L3 8"/><path d="M3 3v5h5"/>',
    link: '<path d="M10 14a5 5 0 007 0l3-3a5 5 0 00-7-7l-1 1"/><path d="M14 10a5 5 0 00-7 0l-3 3a5 5 0 007 7l1-1"/>',
    aviso: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>',
    xls: '<path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5M9 12l6 6M15 12l-6 6"/>'
  };
  const svg = (p, t) => `<svg width="${t || 18}" height="${t || 18}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const chip = par => `<span class="f7f-chip${par && par[1] ? ' f7f-chip--' + par[1] : ''}">${esc(par ? par[0] : '')}</span>`;
  const lista = () => (F.d && F.d.lista) || [];
  const fechaLarga = iso => { const p = String(iso || '').split('-'); const M = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']; return p.length < 3 ? '' : (+p[2]) + ' de ' + M[+p[1] - 1] + ' de ' + p[0]; };

  /* ============================================================
     INDICADORES Y LISTA
     ============================================================ */
  function kpisCalc() {
    const k = { emb: 0, refs: 0, EN: 0, POR: 0, EF: 0, NO: 0 };
    lista().forEach(l => { if (l.refs.length) k.emb++; k.refs += l.refs.length; ['EN', 'POR', 'EF', 'NO'].forEach(z => { k[z] += l.c[z] || 0; }); });
    return k;
  }
  function kpis() {
    const k = kpisCalc();
    const t = [['', 'Embajadores con referidos', k.emb, ''], ['refs', 'Referidos vinculados', k.refs, ''], ['EN', 'En proceso', k.EN, ''],
      ['POR', 'Por validar', k.POR, 'corr'], ['EF', 'Efectivos', k.EF, 'ok'], ['NO', 'No efectivos', k.NO, 'no']];
    $('#f7e-kpis').innerHTML = t.map(([id, l, n, c]) => `<button type="button" class="f7f-kpi${c ? ' f7f-kpi--' + c : ''}${F.kpi === id && id ? ' is-on' : ''}" data-kpi="${id}" aria-pressed="${F.kpi === id && !!id}"><b>${n}</b><span>${l}</span></button>`).join('');
    const sv = (F.d && F.d.sinV) || [];
    $('#f7e-alerta').innerHTML = sv.length ? `<div class="f7f-alerta" role="note">${svg(IC.aviso, 20)}
      <span><b>${sv.length} sin vincular</b>: inscritos que escribieron a mano quién los refirió, pero el nombre no coincide con certeza con otro inscrito. No suman hasta que los vincules tú, con motivo.</span>
      <button type="button" class="btn btn-ghost" data-sinv="1">${F.modo === 'sinv' ? 'Volver a la ficha' : 'Revisar y vincular'}</button></div>` : '';
  }
  function cuentan(l) { return l.niv && l.niv.sig ? l.niv.sig.cuentan : (l.niv && l.niv.nivel ? l.niv.nivel.t : 0); }
  function filtrados() {
    const q = F.q.trim().toLowerCase();
    return lista().filter(l => {
      if (q && (l.no + ' ' + l.cod + ' ' + l.n).toLowerCase().indexOf(q) < 0) return false;
      if (F.kpi === 'POR' && !l.c.POR) return false;
      if (F.kpi === 'EF' && !l.c.EF) return false;
      if (F.kpi === 'NO' && !l.c.NO) return false;
      if (F.kpi === 'EN' && !l.c.EN) return false;
      if (F.chip === 'prem' && !l.premio) return false;
      if (F.chip === 'uni' && !l.refs.some(r => r.uni === 'PEND' && r.e !== 'NO')) return false;
      return true;
    }).sort((a, b) => (b.c.POR - a.c.POR) || ((b.niv.ef || 0) - (a.niv.ef || 0)) || (b.refs.length - a.refs.length) || String(a.no).localeCompare(String(b.no), 'es'));
  }
  function pintarLista() {
    const l = filtrados(), todos = lista();
    const nPre = todos.filter(x => x.premio).length, nUni = todos.filter(x => x.refs.some(r => r.uni === 'PEND' && r.e !== 'NO')).length;
    $('#f7e-chips').innerHTML = [['', 'Todos', todos.length], ['prem', 'Con premio', nPre], ['uni', 'Universidad por validar', nUni]]
      .map(([k, t, n]) => `<button type="button" class="f7f-chip f7e-fchip${F.chip === k ? ' is-on' : ''}" data-chip="${k}" aria-pressed="${F.chip === k}">${t} ${n}</button>`).join('');
    $('#f7e-lista').innerHTML = l.length ? l.map(x => {
      const sig = x.niv.sig, nivel = x.niv.nivel;
      return `<button type="button" class="f7f-fila${F.sel === x.id ? ' is-on' : ''}" data-id="${esc(x.id)}">
        <span class="f7f-fila-a"><b>${esc(x.no)}</b>${x.c.POR ? chip(['Por validar ' + x.c.POR, 'corr']) : (x.premio ? chip([PRE[x.premio.e], 'ok']) : '')}</span>
        <span class="f7f-fila-s">N ${esc(x.n)} · ${esc(x.cod)} · ${esc(x.uni || 'sin universidad')}${x.ret ? ' · retirado' : ''}</span>
        <span class="f7f-fila-s">${x.refs.length} referido${x.refs.length === 1 ? '' : 's'} · ${x.niv.ef || 0} efectivo${x.niv.ef === 1 ? '' : 's'} · ${nivel ? 'Nivel ' + esc(nivel.n) : (sig ? cuentan(x) + ' de ' + sig.t + ' para ' + esc(sig.n) : '')}</span></button>`;
    }).join('') : `<p class="muted">${todos.length ? 'Nada con ese filtro.' : 'Todavía no hay embajadores con referidos en esta temporada.'}</p>`;
  }

  /* ============================================================
     FICHA
     ============================================================ */
  function pintarDetalle() {
    if (F.modo === 'sinv') return pintarSinV();
    const caja = $('#f7e-det'), x = lista().find(l => l.id === F.sel);
    if (!x) { caja.innerHTML = '<div class="f7n-card"><p class="muted">Elige un embajador para ver sus referidos, su avance y su premio.</p></div>'; return; }
    const sig = x.niv.sig, nivel = x.niv.nivel, meta = sig ? sig.t : (nivel ? nivel.t : 6), c = sig ? sig.cuentan : meta;
    const pct = Math.max(2, Math.min(100, Math.round(c / meta * 100)));
    const cab = `<div class="f7n-card f7f-cab"><div><h2>${esc(x.no)} · N ${esc(x.n)}</h2>
      <span class="muted">Código ${esc(x.cod)} · ${esc(x.uniTxt || 'Sin universidad')}${x.uni && x.uniTxt && x.uni !== x.uniTxt ? ' (' + esc(x.uni) + ')' : ''} · ${esc(PLAN[x.plan] || 'Plan sin definir')}${x.est ? ' · ' + esc(String(x.est).replace(/_/g, ' ').toLowerCase()) : ''}${x.ret ? ' · retirado' : ''}</span></div>
      ${chip([nivel ? 'Nivel ' + nivel.n : (sig ? sig.n + ': ' + c + ' de ' + sig.t : ''), nivel ? 'ok' : ''])}${x.niv.extra ? chip(['Bono acumulable USD ' + x.niv.extra, 'ok']) : ''}</div>`;
    const av = `<div class="f7n-card"><span class="f7e-k">${nivel && !sig ? 'Nivel más alto alcanzado' : 'Avance al nivel ' + esc(sig ? sig.n : '')}</span>
      <div class="f7e-barra" role="progressbar" aria-valuemin="0" aria-valuemax="${meta}" aria-valuenow="${c}" aria-label="Avance al nivel"><span style="width:${pct}%"></span></div>
      <span class="muted">Efectivos de la misma universidad + máximo 2 de otra para Silver (3 para Gold, 4 para Platinum). ${x.niv.misma} de la misma, ${x.niv.otra} de otra${x.niv.pend ? ', ' + x.niv.pend + ' con la universidad por validar (no suman)' : ''}.</span></div>`;
    const refs = `<div class="f7n-card"><h2>Referidos de la temporada ${esc(F.d.temp)}</h2>${x.refs.length ? x.refs.map(refHtml).join('') : '<p class="muted">Sin referidos.</p>'}</div>`;
    caja.innerHTML = cab + `<div class="f7f-ficha"><div class="f7f-ficha-a">${av}${refs}</div><div class="f7f-ficha-b">${premioHtml(x)}</div></div>`;
  }
  function refHtml(r) {
    const req = REQ.map(([k, l]) => `<span class="f7f-chip${r.req[k] ? ' f7f-chip--ok' : ''}">${r.req[k] ? svg(IC.ok, 12) + ' ' : ''}${l}</span>`).join('');
    const uni = `<div class="f7e-uni" role="group" aria-label="Universidad">${chip(UNI[r.uni])}${r.uniR ? '<span class="muted">' + esc(r.uniR) + '</span>' : ''}
      <button type="button" class="btn btn-ghost f7e-mini${r.uniM === 'MISMA' ? ' is-on' : ''}" data-op="UNI" data-v="MISMA" data-uid="${esc(r.uid)}" aria-pressed="${r.uniM === 'MISMA'}">Misma</button>
      <button type="button" class="btn btn-ghost f7e-mini${r.uniM === 'OTRA' ? ' is-on' : ''}" data-op="UNI" data-v="OTRA" data-uid="${esc(r.uid)}" aria-pressed="${r.uniM === 'OTRA'}">Otra</button>
      ${r.uniM ? `<button type="button" class="btn btn-ghost f7e-mini" data-op="UNI" data-v="" data-uid="${esc(r.uid)}">Automático</button>` : ''}</div>`;
    const bts = [
      r.e === 'POR' ? `<button type="button" class="btn btn-primary" data-op="VALIDAR" data-uid="${esc(r.uid)}">${svg(IC.ok, 16)} Validar como efectivo</button>` : '',
      !(r.man && r.man.e === 'NO') ? `<button type="button" class="btn btn-ghost" data-op="NOEF" data-uid="${esc(r.uid)}">${svg(IC.no, 16)} Marcar no efectivo</button>` : '',
      r.man && r.man.e ? `<button type="button" class="btn btn-ghost" data-op="REABRIR" data-uid="${esc(r.uid)}">${svg(IC.reabrir, 16)} Quitar la decisión de SEP</button>` : '',
      `<button type="button" class="btn btn-ghost" data-op="CAMBIAR" data-uid="${esc(r.uid)}">${svg(IC.cambiar, 16)} Cambiar embajador</button>`,
      `<button type="button" class="btn btn-ghost" data-hist="${esc(r.uid)}">${svg(IC.hist, 16)} Historial</button>`
    ].join('');
    return `<div class="f7e-ref"><div class="f7f-doc-a"><b>${esc(r.no)} · N ${esc(r.n || '—')}</b><span class="f7e-chs">${chip(ES[r.e])}${r.org === 'HISTORICO' ? chip(['del registro de Comercial', '']) : ''}</span></div>
      <span class="muted">${esc(r.prog || 'Programa sin dato')} · ${esc(r.orgL)} · desde ${esc(String(r.creado).slice(0, 10))}${r.fin ? ' · Financiado' : ''}${r.rf ? ' · Reembolso Flexible' : ''}</span>
      ${r.m ? `<span class="f7e-motivo">${esc(r.m)}${r.man && r.man.por ? ' · ' + esc(r.man.por) + ' · ' + esc(r.man.f) : ''}</span>` : ''}
      <div class="f7e-reqs">${req}</div>${uni}<div class="f7f-bts">${bts}</div></div>`;
  }
  /* 10/12/2026 — PDF oficial: premio por nivel (Platinum = vuelo + bono adicional),
     premios después del corte y redención frenada por referidos Financiados con cuotas pendientes. */
  const nivelDe = k => ((F.d && F.d.niveles) || []).find(L => L.k === k) || null;
  const opcTxt = (L, o) => !L || !L.v ? '' : (L.extra ? L.v + ' + bono adicional USD ' + L.extra : (o === 'BONO' ? 'Bono USD ' + L.bono : (o === 'VUELO' ? L.v : '')));
  function botonesAprobar(k) {
    const L = nivelDe(k); if (!L) return '';
    const ops = L.opc || ['VUELO', 'BONO'];
    return ops.map(o => `<button type="button" class="btn btn-primary" data-pre="APROBAR" data-opc="${o}" data-niv="${esc(L.k)}">${L.extra ? 'Aprobar vuelo + bono USD ' + L.extra : (o === 'VUELO' ? 'Aprobar con vuelo' : 'Aprobar con bono' + (L.bono ? ' USD ' + L.bono : ''))}</button>`).join('');
  }
  function premioHtml(x) {
    const p = x.premio, corte = F.d.corte, pasado = F.d.hoy > corte;
    const pasos = ['ALC', 'APR', 'AUT', 'ENT'], i = p ? pasos.indexOf(p.e) : -1;
    const finTxt = n => n === 1 ? '1 referido Financiado aún no termina sus cuotas' : n + ' referidos Financiados aún no terminan sus cuotas';
    const det = { ALC: p && p.e === 'ALC' && p.det ? p.det + '.' : 'Lo marca la app al llegar a 6, 10 o 15 efectivos.',
      APR: p && p.apr ? p.apr.por + ' · ' + p.apr.f + (p.det ? ' · ' + p.det : '') : 'Después del ' + fechaLarga(corte) + '. Sale el certificado.',
      AUT: p && p.aut ? p.aut.por + ' · ' + p.aut.f + (p.aut.forz ? ' · con motivo: ' + p.aut.m : '') : (x.finE ? 'Con los referidos Financiados al día en todas sus cuotas.' : 'Para redimir el premio.'),
      ENT: p && p.ent ? p.ent.f + ' · ' + p.ent.nota : 'Con soporte, después del ' + fechaLarga(corte) + '.' };
    const hitos = `<ol class="f7f-hitos f7e-pasos">${pasos.map((k, j) => `<li class="${j <= i ? 'is-ok' : (j === i + 1 ? 'is-act' : '')}"><b>${PRE[k]}</b><span>${esc(det[k])}</span></li>`).join('')}</ol>`;
    let acc = '';
    if (p && p.e === 'ALC') acc = pasado ? `<div class="f7f-bts">${botonesAprobar(p.nivel)}</div>` : `<span class="muted">El premio se aprueba después del ${esc(fechaLarga(corte))}, cuando SEP termine de validar referidos y niveles.</span>`;
    else if (p && p.e === 'APR') acc = `<div class="f7f-bts"><button type="button" class="btn btn-primary" data-pre="AUTORIZAR"${x.finPend ? ' disabled aria-disabled="true"' : ''}>Autorizar la redención</button>${p.cert ? '' : '<span class="muted">El certificado se está generando o no salió: si no aparece, apruébalo de nuevo.</span>'}</div>${x.finPend ? `<span class="f7e-motivo">${esc(finTxt(x.finPend))}: la redención espera a que las completen (PDF de Embajadores).</span>` : ''}${p.sube ? `<span class="f7e-motivo">Subió a ${esc((nivelDe(p.sube) || {}).n || p.sube)}: apruébalo de nuevo con el nivel nuevo.</span><div class="f7f-bts">${botonesAprobar(p.sube)}</div>` : ''}`;
    else if (p && p.e === 'AUT') acc = pasado ? `<div class="f7f-bts"><button type="button" class="btn btn-primary" data-pre="ENTREGAR">Registrar la entrega</button></div>` : `<span class="muted">La entrega se registra después del ${esc(fechaLarga(corte))}, cuando SEP termine la validación.</span>`;
    const rev = p && p.e !== 'ALC' ? `<button type="button" class="btn btn-ghost" data-pre="REVERSAR">Reversar un paso</button>` : '';
    return `<div class="f7n-card"><h2>Premio de la temporada</h2>${p ? '' : `<span class="muted">${x.niv.sig ? 'Le faltan ' + x.niv.sig.falta + ' efectivos para ' + esc(x.niv.sig.n) + '.' : ''}</span>`}${hitos}${acc}${rev ? '<div class="f7f-bts">' + rev + '</div>' : ''}</div>`;
  }
  function pintarSinV() {
    const sv = (F.d && F.d.sinV) || [], q = F.q.trim().toLowerCase();
    const l = sv.filter(z => !q || (z.no + ' ' + z.txt + ' ' + z.n).toLowerCase().indexOf(q) >= 0);
    $('#f7e-det').innerHTML = `<div class="f7n-card"><h2>Sin vincular (${sv.length})</h2>
      <span class="muted">Lo que escribieron a mano en «¿Quién te refirió?». Vincula solo si estás seguro de quién es: escribe el N o el código del embajador y el motivo.</span>
      <div class="f7e-sv">${l.map(z => `<div class="f7e-sv-f"><div><b>${esc(z.no)} · N ${esc(z.n)}</b>${z.ret ? ' ' + chip(['retirado', 'mal']) : ''}<span class="muted">Escribió: «${esc(z.txt)}»</span></div>
        <button type="button" class="btn btn-ghost" data-vinc="${esc(z.id)}">${svg(IC.link, 16)} Vincular</button></div>`).join('') || '<p class="muted">Nada con ese filtro.</p>'}</div></div>`;
  }
  function pintarTodo() { kpis(); pintarLista(); pintarDetalle(); }

  /* ============================================================
     ESCRITURAS
     ============================================================ */
  function aplicar(r) {
    (r.filas || []).forEach(f => {
      const i = lista().findIndex(l => l.id === f.id);
      if (f.refs.length || f.premio) { if (i >= 0) F.d.lista[i] = f; else F.d.lista.push(f); }
      else if (i >= 0) F.d.lista.splice(i, 1);
    });
    if (r.sinV) F.d.sinV = r.sinV;
    apiPost('f7AvCola', { usuarioId: currentUser.id }, { silent: true }).catch(() => {});
  }
  async function accion(body, titulo, btn) {
    if (btn) { btn.disabled = true; btn.setAttribute('aria-busy', 'true'); }
    try {
      const r = await apiPost('f7EmbAccion', Object.assign({ usuarioId: currentUser.id, temp: F.d.temp }, body), { avion: { titulo } });
      aplicar(r); pintarTodo(); return r;
    } catch (e) {
      if (btn) { btn.disabled = false; btn.removeAttribute('aria-busy'); }
      Swal.fire({ icon: 'error', title: 'No se pudo', text: String(e.message || e) });
    }
  }
  async function pedir(titulo, html, preConfirm) {
    const r = await Swal.fire({ title: titulo, html, showCancelButton: true, confirmButtonText: 'Guardar', cancelButtonText: 'Cancelar', focusConfirm: false, preConfirm });
    return r.isConfirmed ? r.value : null;
  }
  const campo = (id, l, ph, tipo) => `<label class="f7e-sw">${l}<${tipo === 'area' ? 'textarea' : 'input'} id="${id}" class="f7f-in"${tipo === 'date' ? ' type="date"' : ''} placeholder="${ph || ''}"${tipo === 'area' ? ' rows="3"></textarea>' : '>'}</label>`;
  async function opRef(btn) {
    const op = btn.dataset.op, uid = btn.dataset.uid;
    if (op === 'UNI') return accion({ op, uid, v: btn.dataset.v }, 'Guardando la universidad…', btn);
    if (op === 'VALIDAR') {
      const ok = await Swal.fire({ icon: 'question', title: 'Validar como efectivo', text: 'SEP verificó su proceso completo en Colombia (documentos, contratación, visa y pagos) sin exclusiones del programa.', showCancelButton: true, confirmButtonText: 'Validar', cancelButtonText: 'Cancelar' });
      if (ok.isConfirmed) accion({ op, uid }, 'Validando…', btn); return;
    }
    if (op === 'REABRIR') return accion({ op, uid }, 'Quitando la decisión…', btn);
    if (op === 'NOEF') {
      const m = await pedir('Marcar no efectivo', campo('f7e-m', 'Motivo', 'Ej.: duplicado, no cumple las condiciones del programa', 'area'),
        () => { const v = $('#f7e-m').value.trim(); if (v.length < 5) { Swal.showValidationMessage('Escribe el motivo.'); return false; } return v; });
      if (m) accion({ op, uid, m }, 'Guardando…', btn); return;
    }
    if (op === 'CAMBIAR') {
      const v = await pedir('Cambiar de embajador', campo('f7e-e', 'N o código del nuevo embajador', 'Ej.: N 99 o EDGAR7K2') + campo('f7e-m', 'Motivo', '', 'area'),
        () => { const e = $('#f7e-e').value.trim(), m = $('#f7e-m').value.trim(); if (!e) { Swal.showValidationMessage('Escribe el N o el código.'); return false; } if (m.length < 5) { Swal.showValidationMessage('Escribe el motivo.'); return false; } return { e, m }; });
      if (v) accion({ op, uid, emb: v.e, m: v.m }, 'Cambiando el embajador…', btn);
    }
  }
  async function vincular(btn) {
    const z = ((F.d && F.d.sinV) || []).find(x => x.id === btn.dataset.vinc); if (!z) return;
    const v = await pedir('Vincular a ' + z.no, `<p class="muted" style="text-align:left">Escribió: «${esc(z.txt)}»</p>` + campo('f7e-e', 'N o código del embajador', 'Ej.: N 99 o EDGAR7K2') + campo('f7e-m', 'Motivo', 'Ej.: confirmado con el participante por WhatsApp', 'area'),
      () => { const e = $('#f7e-e').value.trim(), m = $('#f7e-m').value.trim(); if (!e) { Swal.showValidationMessage('Escribe el N o el código.'); return false; } if (m.length < 5) { Swal.showValidationMessage('Escribe el motivo.'); return false; } return { e, m }; });
    if (v) accion({ op: 'VINCULAR', id: z.id, emb: v.e, m: v.m }, 'Vinculando…', btn);
  }
  async function premio(btn) {
    const op = 'PREMIO_' + btn.dataset.pre, emb = F.sel, x = lista().find(l => l.id === emb);
    if (op === 'PREMIO_APROBAR') {
      const L = nivelDe(btn.dataset.niv);
      const ok = await Swal.fire({ icon: 'question', title: 'Aprobar el premio ' + (L ? L.n : ''), text: (L ? opcTxt(L, btn.dataset.opc) + '. ' : '') + 'Se genera el certificado «Embajador SEP Colombia ' + F.d.temp + '» y se le avisa al embajador.', showCancelButton: true, confirmButtonText: 'Aprobar', cancelButtonText: 'Cancelar' });
      if (ok.isConfirmed) accion({ op, emb, opc: btn.dataset.opc }, 'Aprobando y generando el certificado…', btn); return;
    }
    if (op === 'PREMIO_AUTORIZAR') {
      /* PDF: con referidos Financiados sin terminar cuotas no se redime (el servidor también lo frena). */
      if (x && x.finPend) return;
      return accion({ op, emb }, 'Autorizando…', btn);
    }
    if (op === 'PREMIO_ENTREGAR') {
      const v = await pedir('Registrar la entrega', campo('f7e-f', 'Fecha de entrega', '', 'date') + campo('f7e-n', 'Qué se entregó (soporte)', 'Ej.: tiquete BOG–ORD reserva ABC123', 'area'),
        () => { const f = $('#f7e-f').value, n = $('#f7e-n').value.trim(); if (!f || n.length < 5) { Swal.showValidationMessage('Escribe la fecha y qué se entregó.'); return false; } return { f, n }; });
      if (v) accion({ op, emb, fecha: v.f, nota: v.n }, 'Registrando la entrega…', btn); return;
    }
    if (op === 'PREMIO_REVERSAR') {
      const m = await pedir('Reversar un paso del premio', campo('f7e-m', 'Motivo', '', 'area'),
        () => { const v = $('#f7e-m').value.trim(); if (v.length < 5) { Swal.showValidationMessage('Escribe el motivo.'); return false; } return v; });
      if (m) accion({ op, emb, m }, 'Reversando…', btn);
    }
  }
  async function historial(uid) {
    try {
      const r = await apiGet('f7EmbHist', { usuarioId: currentUser.id, uid }, { vista: 'embaj' });
      Swal.fire({ title: 'Historial', width: 640, confirmButtonText: 'Cerrar',
        html: `<ul class="f7e-hist">${r.hist.map(h => `<li><b>${esc(HIST[h.a] || h.a)}</b> · ${esc(h.f)} · ${esc(h.por)}${h.o ? ' · ' + esc(h.o) : ''}${h.antes !== undefined ? ' · antes: ' + esc(h.antes || '—') : ''}${h.v !== undefined ? ' · ahora: ' + esc(h.v || 'automático') : ''}${h.m ? '<br><span>' + esc(h.m) + '</span>' : ''}</li>`).join('')}</ul>` });
    } catch (e) { Swal.fire({ icon: 'error', title: 'No se pudo', text: String(e.message || e) }); }
  }
  function exportar() {
    if (!window.XLSXL) return;
    const filas = [];
    filtrados().forEach(x => x.refs.forEach(r => filas.push({ x, r })));
    XLSXL.descargar({ nombre: 'Embajadores SEP ' + F.d.temp, hoja: 'Embajadores', titulo: 'Embajadores SEP · temporada ' + F.d.temp,
      filtros: ['Corte: ' + F.d.corte], columnas: [
        { t: 'Embajador', v: o => o.x.no, ancho: 28 }, { t: 'N', v: o => o.x.n, ancho: 6 }, { t: 'Código', v: o => o.x.cod, ancho: 12 },
        { t: 'Universidad', v: o => o.x.uniTxt, ancho: 30 }, { t: 'Nivel', v: o => o.x.niv.nivel ? o.x.niv.nivel.n : '', ancho: 10 },
        { t: 'Premio', v: o => o.x.premio ? PRE[o.x.premio.e] : '', ancho: 14 },
        { t: 'Referido', v: o => o.r.no, ancho: 28 }, { t: 'N referido', v: o => o.r.n, ancho: 8 }, { t: 'Estado', v: o => ES[o.r.e][0], ancho: 14 },
        { t: 'Motivo', v: o => o.r.m, ancho: 30 }, { t: 'Universidad del referido', v: o => UNI[o.r.uni][0], ancho: 20 },
        { t: 'Origen', v: o => o.r.orgL, ancho: 20 }, { t: 'Programa', v: o => o.r.prog, ancho: 22 }
      ].concat(REQ.map(([k, l]) => ({ t: l, v: o => o.r.req[k] ? 'Sí' : 'No', ancho: 12 }))), filas });
  }

  /* ============================================================
     VISTA
     ============================================================ */
  function esqueleto() {
    $('#f7e-kpis').innerHTML = '<span class="sep-sk sep-sk-field"></span>'.repeat(4);
    $('#f7e-lista').innerHTML = '<span class="sep-sk sep-sk-field"></span>'.repeat(4);
    $('#f7e-det').innerHTML = '<span class="sep-sk sep-sk-field"></span>'.repeat(3);
  }
  async function cargar() {
    if (F.cargando) return; F.cargando = true;
    const t0 = performance.now();
    try {
      const p = { usuarioId: currentUser.id }; if (F.temp) p.temp = F.temp;
      F.d = await apiGet('f7EmbStaff', p, { vista: 'embaj' });
      if (typeof medAnotarFront_ === 'function') medAnotarFront_('pantalla:embaj', performance.now() - t0, 0, '');
      F.temp = F.d.temp;
      $('#f7e-sub').textContent = 'Temporada ' + F.d.temp + ' · el conteo cierra el ' + fechaLarga(F.d.corte) + ' · ' + (F.d.conCodigo || 0) + ' con código';
      $('#f7e-temp').innerHTML = F.d.temps.map(t => `<option value="${esc(t)}"${t === F.d.temp ? ' selected' : ''}>${esc(t)}</option>`).join('');
      if (F.sel && !lista().find(l => l.id === F.sel)) F.sel = '';
      if (!F.sel && !F.modo) { const pri = filtrados()[0]; if (pri) F.sel = pri.id; }
      pintarTodo();
    } catch (e) {
      if (!esCorte_(e)) $('#f7e-lista').innerHTML = `<div class="f7p-alerta">No se pudo cargar: ${esc(String(e.message || e))}.</div>`;
    } finally { F.cargando = false; }
  }
  function abrir() {
    showView('embaj');
    const x = $('#f7e-xls'); if (x) x.classList.toggle('hidden', !(window.XLSXL && XLSXL.puede()));
    if (F.d) pintarTodo(); else esqueleto();
    cargar();
  }

  document.addEventListener('click', ev => {
    const v = ev.target.closest('#view-embaj'); if (!v) return;
    const b = ev.target.closest('button'); if (!b) return;
    if (b.id === 'f7e-xls') return exportar();
    if (b.dataset.kpi !== undefined && b.closest('#f7e-kpis')) { F.kpi = F.kpi === b.dataset.kpi ? '' : b.dataset.kpi; F.modo = ''; kpis(); pintarLista(); pintarDetalle(); return; }
    if (b.dataset.chip !== undefined) { F.chip = b.dataset.chip; pintarLista(); return; }
    if (b.dataset.sinv) { F.modo = F.modo === 'sinv' ? '' : 'sinv'; kpis(); pintarDetalle(); return; }
    if (b.dataset.id && b.closest('#f7e-lista')) {
      F.sel = b.dataset.id; F.modo = ''; kpis(); pintarLista(); pintarDetalle();
      const caja = $('#f7e-det'); if (caja && window.innerWidth < 900) caja.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (b.dataset.op) { opRef(b); return; }
    if (b.dataset.pre) { premio(b); return; }
    if (b.dataset.hist) { historial(b.dataset.hist); return; }
    if (b.dataset.vinc) { vincular(b); return; }
  });
  document.addEventListener('input', ev => { if (ev.target.id === 'f7e-q') { F.q = ev.target.value; pintarLista(); if (F.modo === 'sinv') pintarSinV(); } });
  document.addEventListener('change', ev => { if (ev.target.id === 'f7e-temp') { F.temp = ev.target.value; F.sel = ''; F.d = null; esqueleto(); cargar(); } });

  window.F7EMB = { abrir, _F: F, _pintar: pintarTodo };
})();

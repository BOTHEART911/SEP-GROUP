/* ============================================================
 * SEP GROUP — FASE 7 · H10 · DEVOLUCIONES Y PAZ Y SALVO (09/12/2026)
 * © Oscar Polanía — Experto en Soluciones Digitales · +57 310 323 0712
 * Software propietario; cualquier modificación por terceros anula la
 * garantía de funcionamiento.
 * ------------------------------------------------------------
 * Pliego 4.1 y 4.2; respuestas 10 y 11 de Javier y respuestas adicionales
 * 4, 5 y 6 (07/12/2026). Maqueta aprobada por Oss el 09/12/2026.
 *   · Contador y Superusuario: indicadores por etapa que filtran, lista
 *     con la más antigua primero y la ficha: solicitud, documentos, la
 *     copia enviada a financiero@ (evidencia), los pagos que ya tiene el
 *     Contador (solo referencia), pedir información, la decisión con lo
 *     que autorizó Dirección (la app suma, no calcula), el paz y salvo
 *     (generar y verificar el firmado) e historial.
 *   · Programar y registrar el pago con comprobante: solo Superusuario.
 *   · Un viaje para abrir (f7DevStaff); la ficha se pinta con lo que ya
 *     se sabe y se completa con f7DevFicha; cada escritura devuelve la
 *     ficha y parcha la fila en memoria.
 * ============================================================ */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  const esc = s => esc_(s);
  const ES = {
    RECIBIDA: ['Recibida', ''], EN_REVISION: ['En revisión', 'rev'], INFO_PENDIENTE: ['Información pendiente', 'corr'],
    APROBADA: ['Aprobada', 'ok'], APROBADA_PARCIAL: ['Aprobada parcialmente', 'ok'], RECHAZADA: ['Rechazada', 'mal'],
    PEND_FIRMA: ['Esperando firma', 'viab'], FIRMA_REVISION: ['Firmado por verificar', 'rev'], FIRMADA: ['Paz y salvo verificado', 'ok'],
    PROGRAMADA: ['Programada', 'viab'], PAGADA: ['Pagada', 'ok']
  };
  const KPIS = [['rev', 'Por revisar', ['RECIBIDA', 'EN_REVISION']], ['info', 'Información pendiente', ['INFO_PENDIENTE']],
    ['pys', 'Paz y salvo por generar', ['APROBADA', 'APROBADA_PARCIAL']], ['firma', 'Firma', ['PEND_FIRMA', 'FIRMA_REVISION']],
    ['prog', 'Por programar', ['FIRMADA']], ['progd', 'Programadas', ['PROGRAMADA']], ['pag', 'Pagadas', ['PAGADA']], ['rech', 'Rechazadas', ['RECHAZADA']]];
  const MOT = { RETIRO: 'Retiro voluntario', VISA: 'Visa negada', RETRACTO: 'Derecho de retracto', OTRA: 'Otra causa' };
  const ENV = { COLA: ['En cola', 'rev'], ENVIADO: ['Enviado', 'ok'], ERROR: ['No salió · se reintenta', 'mal'], SILENCIO: ['En silencio · se reintenta', 'corr'] };
  const HIST = { RADICO: 'Radicó', ENVIO: 'Envío', REVISION: 'Revisión', PIDIO_INFO: 'Pidió información', RESPONDIO: 'Respondió', SUBIO: 'Subió',
    DECISION: 'Decisión', GENERO: 'Generó el paz y salvo', FIRMADO: 'Subió el firmado', VERIFICO: 'Verificó la firma', CORREGIR_FIRMA: 'Pidió corregir la firma',
    PROGRAMO: 'Programó', PAGO: 'Pago' };
  const F = { d: null, kpi: 'rev', q: '', sel: '', fichas: {}, cargando: false, dec: null };

  function chip(par) { return `<span class="f7f-chip${par && par[1] ? ' f7f-chip--' + par[1] : ''}">${esc(par ? par[0] : '')}</span>`; }
  function ord(f) { const m = /^(\d{2})\/(\d{2})\/(\d{4})(.*)$/.exec(String(f || '')); return m ? m[3] + '-' + m[2] + '-' + m[1] + m[4] : String(f || ''); }
  function dia(f) { return String(f || '').slice(0, 10); }
  function lista() { return (F.d && F.d.lista) || []; }
  function yo() { return (F.d && F.d.yo) || {}; }
  function miles(n, dec) {
    const v = Number(n) || 0;
    return v.toLocaleString('es-CO', { minimumFractionDigits: 0, maximumFractionDigits: dec ? 2 : 0 });
  }
  function num(v, dec) {
    let s = String(v == null ? '' : v).replace(/[^\d.,-]/g, '');
    if (!s) return 0;
    if (/[.,]\d{3}$/.test(s) && !/[.,]\d{1,2}$/.test(s)) s = s.replace(/[.,]/g, '');
    else s = s.replace(/[.,](?=.*[.,])/g, '').replace(',', '.');
    const n = Number(s) || 0;
    return dec ? Math.round(n * 100) / 100 : Math.round(n);
  }
  function hoyIso() { return (F.d && F.d.hoy) || new Date().toISOString().slice(0, 10); }

  /* ============================================================
     LISTA
     ============================================================ */
  function kpis() {
    const l = lista();
    $('#f7d-kpis').innerHTML = KPIS.map(([k, t, es]) => {
      const n = l.filter(x => es.indexOf(x.e) >= 0).length;
      return `<button type="button" class="f7f-kpi${F.kpi === k ? ' is-on' : ''}" data-kpi="${k}" aria-pressed="${F.kpi === k}"><b>${n}</b><span>${t}</span></button>`;
    }).join('');
    const err = l.filter(x => x.envErr);
    $('#f7d-alerta').innerHTML = err.length ? `<div class="f7f-alerta" role="note"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/></svg>
      <span><b>${err.length} ${err.length === 1 ? 'copia a financiero@ no ha salido' : 'copias a financiero@ no han salido'}</b>: se reintentan solas cada 30 minutos; también puedes reenviarlas desde la ficha.</span></div>` : '';
  }
  function filtrados() {
    const t = F.q.trim().toLowerCase(), k = KPIS.find(x => x[0] === F.kpi);
    let l = lista().filter(x => (!k || k[2].indexOf(x.e) >= 0) && (!t || (x.no + ' ' + x.n + ' ' + x.folio).toLowerCase().indexOf(t) >= 0));
    const viejoPrimero = F.kpi === 'rev' || F.kpi === 'firma' || F.kpi === 'prog';
    return l.slice().sort((a, b) => viejoPrimero ? (ord(a.rad) < ord(b.rad) ? -1 : 1) : (ord(b.act) > ord(a.act) ? 1 : -1));
  }
  function pintarLista() {
    const l = filtrados(), k = KPIS.find(x => x[0] === F.kpi);
    $('#f7d-sub').textContent = (k ? k[1] : 'Todas') + ' · ' + l.length + (F.kpi === 'rev' ? ' · la más antigua primero' : '');
    $('#f7d-lista').innerHTML = l.length ? l.map(x => `<button type="button" class="f7f-fila${F.sel === x.uid ? ' is-on' : ''}" data-id="${esc(x.uid)}">
      <span class="f7f-fila-a"><b>${esc(x.no)}</b>${chip(ES[x.e])}</span>
      <span class="f7f-fila-s">${esc(x.folio)} · N ${esc(x.n)} · ${esc(MOT[x.mot] || x.mot)}</span>
      <span class="f7f-fila-s">Radicada el ${esc(x.rad)}${x.env ? ' · correo ' + esc((ENV[x.env] || [x.env])[0].toLowerCase()) : ''}${x.ciclo ? ' · ' + esc(x.ciclo) : ''}</span></button>`).join('')
      : `<p class="muted">${lista().length ? 'Nada con ese filtro.' : 'Todavía no hay solicitudes de devolución.'}</p>`;
  }
  function itemDe(uid) { return lista().find(x => x.uid === uid); }

  /* ============================================================
     FICHA
     ============================================================ */
  function pintarFicha() {
    const caja = $('#f7d-det'), it = itemDe(F.sel);
    if (!it) { caja.innerHTML = '<p class="muted">Elige una solicitud para ver su expediente.</p>'; return; }
    const x = F.fichas[F.sel];
    const p = x && x.part;
    const cab = `<div class="f7n-card f7f-cab"><div><h2>${esc(it.no)} · ${esc(it.folio)}</h2>
      <span class="muted">N ${esc(it.n)}${p ? ' · Temporada ' + esc(p.anio) + (p.ret ? ' · Retirado el ' + esc(p.retF) + (p.retM ? ' (' + esc(p.retM) + ')' : '') : '') + (p.ap ? ' · Procesos: ' + esc(p.ap) : '') : ''}</span>
      ${p ? `<span class="muted">${p.acepta ? 'Contrato aceptado el ' + esc(p.acepta) : 'Sin fecha de aceptación del contrato'}${p.correo ? ' · ' + esc(p.correo) : ''}</span>` : ''}</div>${chip(ES[it.e])}</div>`;
    if (!x) { caja.innerHTML = cab + '<span class="sep-sk sep-sk-field"></span>'.repeat(5); return; }
    caja.innerHTML = cab + hitos(x) + `<div class="f7f-ficha"><div class="f7f-ficha-a">${solicitudHtml(x)}${docsHtml(x)}${envioHtml(x)}${pagosHtml(x)}${infoHtml(x)}</div>
      <div class="f7f-ficha-b">${decisionHtml(x)}${pysHtml(x)}${pagoHtml(x)}</div></div>` + histHtml(x);
  }
  function hitos(x) {
    const e = x.e;
    const paso = ['RECIBIDA', 'EN_REVISION', 'INFO_PENDIENTE'].indexOf(e) >= 0 ? 1 : ['APROBADA', 'APROBADA_PARCIAL', 'PEND_FIRMA', 'FIRMA_REVISION'].indexOf(e) >= 0 ? 2
      : e === 'FIRMADA' ? 3 : e === 'PROGRAMADA' ? 4 : e === 'PAGADA' ? 5 : e === 'RECHAZADA' ? -1 : 0;
    const t = [
      ['1 · Solicitud', 'Radicada' + (x.envio[0] && x.envio[0].e === 'ENVIADO' ? ' y enviada' : '')],
      ['2 · Decisión', x.dec ? (ES[x.dec.e] || [x.dec.e])[0] : e === 'INFO_PENDIENTE' ? 'Esperando información' : 'En revisión'],
      ['3 · Paz y salvo', e === 'FIRMADA' || paso > 3 ? 'Verificado' : e === 'FIRMA_REVISION' ? 'Firmado por verificar' : e === 'PEND_FIRMA' ? 'Esperando firma' : 'Después de aprobar'],
      ['4 · Programada', x.prog ? x.prog.l : 'Ciclo sugerido: ' + x.sug.l],
      ['5 · Pagada', x.pago ? 'El ' + x.pago.f : 'Con comprobante']
    ];
    return `<ol class="f7f-hitos f7d-hitos">${t.map((h, i) => {
      const n = i + 1, cls = paso < 0 ? (n === 2 ? 'is-mal' : n === 1 ? 'is-ok' : '') : n < paso || (paso === 5 && n === 5) ? 'is-ok' : n === paso ? 'is-act' : '';
      return `<li class="${cls}"><span>${h[0]}</span><b>${esc(paso < 0 && n === 2 ? 'Rechazada' : h[1])}</b></li>`;
    }).join('')}</ol>`;
  }
  function solicitudHtml(x) {
    const c = x.cuenta || {};
    const tit = c.yo ? 'El mismo participante' : esc(c.nombre) + ' · ' + esc(c.tdoc) + ' ' + esc(c.doc);
    return `<section class="f7n-card"><h2>Solicitud</h2><div class="f7f-kv">
      <span class="muted">Motivo</span><span>${esc(x.motl)}</span>
      <span class="muted">Documento</span><span>${esc(x.ident.tl || '')} ${esc(x.ident.num || '')}</span>
      <span class="muted">Cuenta</span><span>${esc(c.banco)} · ${c.tipo === 'COR' ? 'Corriente' : 'Ahorros'} · ${esc(c.num)}</span>
      <span class="muted">Titular</span><span>${tit}</span>
      <span class="muted">Radicada</span><span>${esc(x.rad)}</span></div>
      <p class="f7d-relato">${esc(x.relato).replace(/\n/g, '<br>')}</p></section>`;
  }
  function docsHtml(x) {
    const fila = d => {
      if (!d.v.length) {
        if (d.k === 'DS2019') return `<div class="f7f-doc"><div class="f7f-doc-a"><b>DS-2019</b>${chip(x.ds.req ? ['Falta', 'mal'] : ['No se pide', ''])}</div><span class="muted">${esc(x.ds.razon)}</span></div>`;
        return `<div class="f7f-doc"><div class="f7f-doc-a"><b>${esc(d.n)}</b>${chip(['Falta', 'mal'])}</div></div>`;
      }
      return d.v.map((v, i) => `<div class="f7f-doc"><div class="f7f-doc-a"><b>${esc(d.n)}${d.v.length > 1 ? ' ' + (i + 1) : ''}</b>${chip(['Recibido', 'ok'])}</div>
        <span class="muted">${esc(v.f)} · ${v.kb} KB${v.nm ? ' · ' + esc(v.nm) : ''}</span>
        <div class="f7f-doc-b"><button type="button" class="btn btn-ghost" data-ver="${esc(d.k)}" data-i="${i}">Ver PDF</button></div></div>`).join('');
    };
    return `<section class="f7n-card"><h2>Documentos</h2>${x.docs.map(fila).join('')}</section>`;
  }
  function envioHtml(x) {
    if (!x.envio.length) return '';
    return `<section class="f7n-card"><h2>Copia a ${esc(x.envio[0].to)}</h2>${x.envio.map((e, i) => `<div class="f7f-doc">
      <div class="f7f-doc-a"><b>${e.t === 'SOLICITUD' ? 'Solicitud' : 'Respuesta del participante'}</b>${chip(ENV[e.e] || [e.e])}</div>
      <div class="f7f-kv"><span class="muted">${e.e === 'ENVIADO' ? 'Enviada' : 'Creada'}</span><span>${esc(e.f || e.creado)}</span>
      <span class="muted">Asunto</span><span>${esc(e.asunto)}</span>
      <span class="muted">Adjuntos</span><span>${e.adj.length ? esc(e.adj.length + ' PDF') : esc(e.nAdj + ' PDF')}${e.fuera.length ? ' · no cupieron: ' + esc(e.fuera.join(', ')) : ''}</span>
      <span class="muted">Huella</span><span class="f7d-huella">${esc(String(e.hash).slice(0, 16))}…</span>
      ${e.err ? `<span class="muted">Último intento</span><span>${esc(e.err)} (${e.n})</span>` : ''}</div>
      <div class="f7f-bts"><button type="button" class="btn btn-ghost" data-cuerpo="${i}">Ver lo enviado</button>
      ${e.e !== 'ENVIADO' ? '<button type="button" class="btn btn-ghost" data-reenviar="1">Enviar ahora</button>' : ''}</div></div>`).join('')}</section>`;
  }
  function pagosHtml(x) {
    return `<section class="f7n-card"><h2>Pagos registrados en el Contador</h2><table class="f7d-tb"><thead><tr><th>Concepto</th><th>Valor</th><th>Fecha</th></tr></thead><tbody>
      ${x.pagos.map(p => `<tr><td>${esc(p.c)}</td><td>${esc(p.v)}</td><td>${esc(p.f || '—')}</td></tr>`).join('')}</tbody></table>
      <span class="muted">Solo de referencia. La app no calcula cuánto devolver: el valor lo decide Dirección.</span></section>`;
  }
  function infoHtml(x) {
    if (!x.info.length) return '';
    return `<section class="f7n-card"><h2>Información pedida</h2>${x.info.map(i => `<div class="f7f-doc">
      <span class="muted">${esc(i.f)} · ${esc(i.por)}</span><span>${esc(i.t)}</span>
      ${i.r ? `<span class="muted">Respondió el ${esc(i.r.f)}${i.r.adj && i.r.adj.length ? ' · ' + i.r.adj.length + ' soporte(s)' : ''}</span><span>${esc(i.r.t)}</span>` : '<span class="f7f-obs">Esperando la respuesta del participante.</span>'}</div>`).join('')}</section>`;
  }
  function puedeDecidir(x) { return ['RECIBIDA', 'EN_REVISION', 'INFO_PENDIENTE', 'APROBADA', 'APROBADA_PARCIAL', 'PEND_FIRMA', 'FIRMA_REVISION'].indexOf(x.e) >= 0; }
  function decisionHtml(x) {
    const ed = F.dec && F.dec.uid === x.uid;
    if (x.dec && !ed) {
      const d = x.dec;
      return `<section class="f7n-card"><h2>Decisión</h2><div class="f7f-doc-a">${chip(ES[d.e])}<span class="muted">${esc(d.por)} · ${esc(d.f)}</span></div>
        ${d.aut ? `<div class="f7f-kv"><span class="muted">Autorizó en Dirección</span><span>${esc(d.aut.n)} · ${esc(d.aut.f)}</span></div>` : ''}
        ${d.filas && d.filas.length ? `<table class="f7d-tb"><thead><tr><th>Concepto aprobado</th><th>USD</th><th>COP</th></tr></thead><tbody>
          ${d.filas.map(f => `<tr><td>${esc(f.c)}</td><td>${f.usd ? esc(miles(f.usd, 1)) : '—'}</td><td>${f.cop ? esc(miles(f.cop)) : '—'}</td></tr>`).join('')}
          <tr class="f7d-tot"><td>Devolución total</td><td>${d.tot.usd ? esc(miles(d.tot.usd, 1)) : '—'}</td><td>${d.tot.cop ? esc(miles(d.tot.cop)) : '—'}</td></tr></tbody></table>` : ''}
        <p class="f7d-relato">${esc(d.o)}</p>
        ${puedeDecidir(x) ? '<div class="f7f-bts"><button type="button" class="btn btn-ghost" data-dec-cambiar="1">Cambiar la decisión</button></div><span class="muted">Si la cambias, el paz y salvo generado queda sin efecto.</span>' : ''}</section>`;
    }
    if (!puedeDecidir(x)) return '';
    const f = ed ? F.dec : { uid: x.uid, e: '', aut: '', autF: hoyIso(), filas: [{ c: '', usd: '', cop: '' }], o: '' };
    if (!ed) F.dec = f;
    const tot = f.filas.reduce((a, r) => ({ usd: a.usd + num(r.usd, true), cop: a.cop + num(r.cop) }), { usd: 0, cop: 0 });
    const rech = f.e === 'RECHAZADA';
    return `<section class="f7n-card f7d-dec"><h2>Decisión y liquidación autorizada</h2>
      <div class="f7d-ops" role="group" aria-label="Decisión">${[['APROBADA', 'Aprobada'], ['APROBADA_PARCIAL', 'Aprobada parcialmente'], ['RECHAZADA', 'Rechazada']].map(([k, t]) =>
        `<button type="button" class="btn ${f.e === k ? 'btn-primary' : 'btn-ghost'}" data-dec-e="${k}" aria-pressed="${f.e === k}">${t}</button>`).join('')}</div>
      ${rech ? '' : `<div class="f7d-aut"><label class="f7s-lbl">Autorizó en Dirección<input class="f7f-in" data-dec="aut" maxlength="80" value="${esc(f.aut)}" placeholder="Nombre de quien autorizó"></label>
        <label class="f7s-lbl">Fecha de la autorización${typeof RUEDA !== 'undefined' ? RUEDA.campo({ modo: 'fecha', valor: f.autF, attrs: 'data-dec="autF"', cls: 'f7f-in' }) : `<input class="f7f-in" data-dec="autF" value="${esc(f.autF)}" placeholder="aaaa-mm-dd">`}</label></div>
      <table class="f7d-tb f7d-tb--ed"><thead><tr><th>Concepto aprobado</th><th>USD</th><th>COP</th><th><span class="sr-only">Quitar</span></th></tr></thead><tbody>
        ${f.filas.map((r, i) => `<tr><td><input class="f7f-in" data-fila="${i}" data-c="c" value="${esc(r.c)}" maxlength="120" aria-label="Concepto ${i + 1}"></td>
          <td><input class="f7f-in" data-fila="${i}" data-c="usd" value="${esc(r.usd)}" inputmode="decimal" aria-label="USD ${i + 1}"></td>
          <td><input class="f7f-in" data-fila="${i}" data-c="cop" value="${esc(r.cop)}" inputmode="numeric" aria-label="COP ${i + 1}"></td>
          <td>${f.filas.length > 1 ? `<button type="button" class="btn btn-ghost f7d-x" data-quitar="${i}" aria-label="Quitar el concepto ${i + 1}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>` : ''}</td></tr>`).join('')}
        <tr class="f7d-tot"><td>Devolución total (suma)</td><td id="f7d-tusd">${esc(miles(tot.usd, 1))}</td><td id="f7d-tcop">${esc(miles(tot.cop))}</td><td></td></tr></tbody></table>
      <button type="button" class="btn btn-ghost" data-agregar="1">Agregar concepto</button>`}
      <label class="f7s-lbl">Respuesta motivada (la ve el participante)<textarea class="f7f-in f7d-ta" data-dec="o" maxlength="2000" placeholder="Causal aplicada y deducciones según el contrato.">${esc(f.o)}</textarea></label>
      <div class="f7f-bts">${['RECIBIDA', 'EN_REVISION', 'INFO_PENDIENTE'].indexOf(x.e) >= 0 ? '<button type="button" class="btn btn-ghost" data-pedir="1">Pedir información</button>' : ''}
        ${x.dec ? '<button type="button" class="btn btn-ghost" data-dec-cancelar="1">Cancelar</button>' : ''}
        <button type="button" class="btn btn-primary f7d-crece" data-dec-guardar="1"${f.e ? '' : ' disabled'}>Guardar la decisión</button></div>
      <span class="muted">Queda quién la registró, quién autorizó en Dirección y la fecha. Aprobar no marca nada como pagado.</span></section>`;
  }
  function pysHtml(x) {
    if (!x.dec || x.dec.e === 'RECHAZADA') return '';
    const g = x.pys.gen.slice(-1)[0], s = x.pys.firm.slice(-1)[0], v = x.pys.ver;
    const puedeGen = ['APROBADA', 'APROBADA_PARCIAL', 'PEND_FIRMA', 'FIRMA_REVISION'].indexOf(x.e) >= 0;
    return `<section class="f7n-card"><h2>Paz y salvo</h2>
      <span class="muted">${g ? 'Generado el ' + esc(g.f) + ' por ' + esc(g.por) + (x.pys.gen.length > 1 ? ' (v' + x.pys.gen.length + ')' : '') : 'El participante lo descarga, lo firma como prefiera y lo sube; aquí lo verificas.'}</span>
      ${s ? `<div class="f7f-kv"><span class="muted">Firmado</span><span>Subido el ${esc(s.f)} · firmó el ${esc(s.ff)}</span>${v ? `<span class="muted">Verificación</span><span>${v.e === 'OK' ? 'Verificado por ' + esc(v.por) + ' el ' + esc(v.f) : 'Pediste corregir: «' + esc(v.o) + '»'}</span>` : ''}</div>` : ''}
      <div class="f7f-bts">
        ${g ? `<button type="button" class="btn btn-ghost" data-ver="PYS">Ver el generado</button>` : ''}
        ${s ? `<button type="button" class="btn btn-ghost" data-ver="FIRM">Ver el firmado</button>` : ''}
        ${puedeGen ? `<button type="button" class="btn ${g ? 'btn-ghost' : 'btn-primary'}" data-generar="1">${g ? 'Generar de nuevo' : 'Generar paz y salvo'}</button>` : ''}
        ${x.e === 'FIRMA_REVISION' ? '<button type="button" class="btn btn-primary f7f-si" data-verif="OK">Verificado</button><button type="button" class="btn btn-ghost f7f-no" data-verif="CORR">Pedir corregir</button>' : ''}
      </div>${g && x.e === 'PEND_FIRMA' ? '<span class="muted">Esperando el PDF firmado del participante.</span>' : ''}</section>`;
  }
  function ciclos(sug) {
    const m = /^(\d{4})-(\d{2})$/.exec(sug.k), y = m ? +m[1] : new Date().getFullYear();
    const l = [];
    for (let a = y - 1; a <= y + 1; a++) { l.push([a + '-03', 'Marzo ' + a]); l.push([a + '-09', 'Septiembre ' + a]); }
    return l;
  }
  function pagoHtml(x) {
    if (['FIRMADA', 'PROGRAMADA', 'PAGADA'].indexOf(x.e) < 0) {
      if (!x.dec || x.dec.e === 'RECHAZADA') return '';
      return `<section class="f7n-card"><h2>Pago · solo Superusuario</h2><div class="f7f-kv"><span class="muted">Ciclo sugerido</span><span>${esc(x.sug.l)}</span></div>
        <span class="muted">Se programa cuando el paz y salvo firmado está verificado. «Pagada» exige fecha, valor y comprobante.</span></section>`;
    }
    if (x.e === 'PAGADA') {
      return `<section class="f7n-card"><h2>Pago</h2><div class="f7f-kv"><span class="muted">Transferencia</span><span>${esc(x.pago.f)}${x.pago.cop ? ' · COP ' + esc(miles(x.pago.cop)) : ''}${x.pago.usd ? ' · USD ' + esc(miles(x.pago.usd, 1)) : ''}</span>
        <span class="muted">Registró</span><span>${esc(x.pago.por)} · ${esc(x.pago.reg)}</span>${x.pago.nota ? `<span class="muted">Nota</span><span>${esc(x.pago.nota)}</span>` : ''}</div>
        <div class="f7f-bts"><button type="button" class="btn btn-ghost" data-ver="COMP">Ver comprobante</button></div></section>`;
    }
    const sup = yo().sup;
    if (!sup) return `<section class="f7n-card"><h2>Pago · solo Superusuario</h2><div class="f7f-kv"><span class="muted">${x.prog ? 'Programada' : 'Ciclo sugerido'}</span><span>${esc(x.prog ? x.prog.l : x.sug.l)}</span></div>
      <span class="muted">El Superusuario programa y registra la transferencia.</span></section>`;
    const actual = x.prog ? x.prog.ciclo : x.sug.k;
    return `<section class="f7n-card f7d-dec"><h2>Pago · solo Superusuario</h2>
      <label class="f7s-lbl">Ciclo de pago (sugerido: ${esc(x.sug.l)})<select class="f7f-in" id="f7d-ciclo">${ciclos(x.sug).map(([k, t]) => `<option value="${k}"${k === actual ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
      <div class="f7f-bts"><button type="button" class="btn ${x.prog ? 'btn-ghost' : 'btn-primary'}" data-programar="1">${x.prog ? 'Cambiar el ciclo' : 'Programar el pago'}</button></div>
      ${x.prog ? `<form id="f7d-pago" class="f7f-pago" novalidate><h3>Registrar la transferencia</h3>
        <div class="f7f-pago-g"><label class="f7s-lbl">Fecha${typeof RUEDA !== 'undefined' ? RUEDA.campo({ modo: 'fecha', valor: hoyIso(), attrs: 'id="f7d-pf"', cls: 'f7f-in' }) : `<input id="f7d-pf" class="f7f-in" value="${esc(hoyIso())}">`}</label>
        <label class="f7s-lbl">Valor COP<input id="f7d-pcop" class="f7f-in" inputmode="numeric" value="${x.dec && x.dec.tot && x.dec.tot.cop ? esc(miles(x.dec.tot.cop)) : ''}"></label>
        <label class="f7s-lbl">Valor USD<input id="f7d-pusd" class="f7f-in" inputmode="decimal" value="${x.dec && x.dec.tot && x.dec.tot.usd ? esc(miles(x.dec.tot.usd, 1)) : ''}"></label></div>
        <label class="f7s-lbl">Comprobante (PDF o foto, máx. 5 MB)<input id="f7d-pc" class="f7f-in" type="file" accept="application/pdf,image/jpeg,image/png"></label>
        <label class="f7s-lbl">Nota (opcional)<input id="f7d-pn" class="f7f-in" maxlength="300"></label>
        <div class="f7f-bts"><button type="submit" class="btn btn-primary" id="f7d-pok" disabled>Registrar pago</button></div>
        <small class="muted">Solo así queda «Pagada». El participante ve el comprobante en la app.</small></form>` : ''}</section>`;
  }
  function histHtml(x) {
    if (!x.hist || !x.hist.length) return '';
    return `<details class="f7f-hist"><summary>Historial · ${x.hist.length}</summary>${x.hist.map(h => `<span>${esc(h.f)} · ${esc(h.por || '')} · ${esc(HIST[h.a] || h.a)}${h.d ? ' — ' + esc(h.d) : ''}</span>`).join('')}</details>`;
  }

  /* ============================================================
     ACCIONES
     ============================================================ */
  async function abrirFicha(uid) {
    F.sel = uid; F.dec = null; pintarLista(); pintarFicha();
    const caja = $('#f7d-det'); if (caja && window.innerWidth < 900) caja.scrollIntoView({ behavior: 'smooth', block: 'start' });
    try {
      const r = await apiGet('f7DevFicha', { usuarioId: currentUser.id, uid }, { vista: 'devol' });
      F.fichas[uid] = r.x; if (F.sel === uid) pintarFicha();
      /* Abrirla la pone «En revisión» (escritura aparte; la lectura no marca nada). */
      if (r.x.e === 'RECIBIDA') {
        apiPost('f7DevTomar', { usuarioId: currentUser.id, uid }, { silent: true }).then(t => { aplicar(t.x); pintarTodo(); }).catch(() => {});
      }
    } catch (e) { if (!esCorte_(e) && F.sel === uid) $('#f7d-det').insertAdjacentHTML('beforeend', `<div class="f7p-alerta">No se pudo abrir: ${esc(String(e.message || e))}</div>`); }
  }
  function aplicar(x) {
    F.fichas[x.uid] = x;
    const it = itemDe(x.uid);
    if (it) { it.e = x.e; it.act = x.act; it.env = x.envio[0] ? x.envio[0].e : ''; it.envErr = x.envio.some(e => e.e === 'ERROR' || e.e === 'SILENCIO') ? 1 : 0; it.ciclo = x.prog ? x.prog.l : ''; }
    apiPost('f7AvCola', { usuarioId: currentUser.id }, { silent: true }).catch(() => {});
  }
  async function escribir(accion, body, titulo, btn) {
    if (btn) { btn.disabled = true; btn.setAttribute('aria-busy', 'true'); }
    try {
      const r = await apiPost(accion, Object.assign({ usuarioId: currentUser.id, uid: F.sel }, body), { avion: { titulo } });
      F.dec = null; aplicar(r.x); pintarTodo(); return r.x;
    } catch (e) {
      if (btn) { btn.disabled = false; btn.removeAttribute('aria-busy'); }
      Swal.fire({ icon: 'error', title: 'No se pudo guardar', text: String(e.message || e) }); return null;
    }
  }
  function leerDec() {
    const f = F.dec; if (!f) return;
    $$('#f7d-det [data-dec]').forEach(i => { f[i.dataset.dec] = i.value; });
    $$('#f7d-det [data-fila]').forEach(i => { f.filas[+i.dataset.fila][i.dataset.c] = i.value; });
  }
  function totales() {
    const f = F.dec; if (!f) return;
    const tot = f.filas.reduce((a, r) => ({ usd: a.usd + num(r.usd, true), cop: a.cop + num(r.cop) }), { usd: 0, cop: 0 });
    const u = $('#f7d-tusd'), c = $('#f7d-tcop'); if (u) u.textContent = miles(tot.usd, 1); if (c) c.textContent = miles(tot.cop);
  }
  async function guardarDec(btn) {
    leerDec();
    const f = F.dec, x = F.fichas[F.sel];
    if (!f || !f.e) return;
    if (f.e !== 'RECHAZADA' && (!f.aut.trim() || !f.autF)) { Swal.fire({ icon: 'warning', title: 'Escribe quién autorizó en Dirección y la fecha' }); return; }
    if (String(f.o).trim().length < 10) { Swal.fire({ icon: 'warning', title: 'Escribe la respuesta motivada', text: 'La ve el participante.' }); return; }
    const filas = f.filas.filter(r => r.c || r.usd || r.cop);
    if (f.e !== 'RECHAZADA' && !filas.length) { Swal.fire({ icon: 'warning', title: 'Registra al menos un concepto aprobado por Dirección' }); return; }
    if (x.pys.gen.length) {
      const q = await Swal.fire({ icon: 'warning', title: 'Cambiar la decisión', text: 'El paz y salvo generado queda sin efecto y hay que generarlo de nuevo.', showCancelButton: true, confirmButtonText: 'Cambiar', cancelButtonText: 'Volver' });
      if (!q.isConfirmed) return;
    }
    escribir('f7DevDecidir', { e: f.e, aut: { n: f.aut, f: f.autF }, filas, o: f.o }, 'Guardando la decisión…', btn);
  }
  async function pedirInfo(btn) {
    const q = await Swal.fire({ title: 'Pedir información', html: '<span style="color:var(--text-soft)">El participante lo recibe por la campana y por correo, y responde en la app.</span>',
      input: 'textarea', inputPlaceholder: 'Ej.: Envía el comprobante del pago de la oferta', inputAttributes: { maxlength: 1500 }, showCancelButton: true, confirmButtonText: 'Enviar', cancelButtonText: 'Volver',
      inputValidator: v => (!v || v.trim().length < 5) ? 'Escribe qué necesitas.' : null });
    if (!q.isConfirmed) return;
    escribir('f7DevPedirInfo', { t: q.value.trim() }, 'Enviando la solicitud…', btn);
  }
  async function generar(btn) {
    const x = F.fichas[F.sel];
    if (x.pys.gen.length) {
      const q = await Swal.fire({ icon: 'question', title: 'Generar de nuevo', text: 'El paz y salvo anterior y el firmado que haya subido quedan sin efecto.', showCancelButton: true, confirmButtonText: 'Generar', cancelButtonText: 'Volver' });
      if (!q.isConfirmed) return;
    }
    escribir('f7DevGenerar', {}, 'Generando el paz y salvo…', btn);
  }
  async function verificar(e, btn) {
    let o = '';
    if (e === 'CORR') {
      const q = await Swal.fire({ title: 'Pedir corregir el firmado', input: 'textarea', inputPlaceholder: 'Ej.: Falta la firma en la última página', inputAttributes: { maxlength: 600 },
        showCancelButton: true, confirmButtonText: 'Enviar', cancelButtonText: 'Volver', inputValidator: v => (!v || v.trim().length < 4) ? 'Escribe qué debe corregir.' : null });
      if (!q.isConfirmed) return; o = q.value.trim();
    }
    escribir('f7DevVerificar', { e, o }, e === 'OK' ? 'Verificando…' : 'Enviando la corrección…', btn);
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
    const btn = $('#f7d-pok'); if (!btn || btn.disabled) return;
    btn.disabled = true; btn.setAttribute('aria-busy', 'true');
    try {
      const comp = await leerComp(($('#f7d-pc').files || [])[0]);
      const r = await apiPost('f7DevPagar', { usuarioId: currentUser.id, uid: F.sel, f: $('#f7d-pf').value, cop: $('#f7d-pcop').value, usd: $('#f7d-pusd').value, nota: $('#f7d-pn').value.trim(), comp }, { avion: { titulo: 'Registrando el pago…' } });
      aplicar(r.x); pintarTodo();
    } catch (e) { btn.disabled = false; btn.removeAttribute('aria-busy'); Swal.fire({ icon: 'error', title: 'No se pudo registrar', text: String(e.message || e) }); }
  }
  function pagoListo() {
    const ok = $('#f7d-pok'); if (!ok) return;
    ok.disabled = !(($('#f7d-pc').files || []).length && $('#f7d-pf').value && (num($('#f7d-pcop').value) > 0 || num($('#f7d-pusd').value, true) > 0));
  }
  function ver(k, i) {
    const nombres = { CARTA: 'Carta de solicitud', CERT: 'Certificado bancario', DS2019: 'DS-2019', OTRO: 'Otro soporte', INFO: 'Soporte de la respuesta', PYS: 'Paz y salvo', FIRM: 'Paz y salvo firmado', COMP: 'Comprobante' };
    const body = { usuarioId: currentUser.id, uid: F.sel, k };
    if (i !== undefined && i !== '') body.i = +i;
    if (typeof SEPArchivo !== 'undefined') SEPArchivo.abrir(nombres[k] || 'Documento', () => apiPost('f7DevArchivo', body, { silent: true }));
  }
  function verCuerpo(i) {
    const e = F.fichas[F.sel].envio[+i]; if (!e) return;
    Swal.fire({ title: e.asunto, html: `<div class="f7d-cuerpo">${esc(e.cuerpo).replace(/\*(.+?)\*/g, '<b>$1</b>').replace(/\n/g, '<br>')}</div>
      <p class="muted" style="margin-top:10px;font-size:12px">Para: ${esc(e.to)} · ${esc(e.f || e.creado)} · huella ${esc(e.hash)}</p>`, width: 720, confirmButtonText: 'Cerrar' });
  }

  /* ============================================================
     VISTA
     ============================================================ */
  function pintarTodo() {
    if (!F.d) return;
    kpis(); pintarLista(); pintarFicha();
  }
  function esqueleto() {
    $('#f7d-kpis').innerHTML = '<span class="sep-sk sep-sk-field"></span>'.repeat(4);
    $('#f7d-lista').innerHTML = '<span class="sep-sk sep-sk-field"></span>'.repeat(4); $('#f7d-det').innerHTML = '<span class="sep-sk sep-sk-field"></span>'.repeat(3);
  }
  async function cargar() {
    if (F.cargando) return; F.cargando = true;
    const t0 = performance.now();
    try {
      F.d = await apiGet('f7DevStaff', { usuarioId: currentUser.id }, { vista: 'devol' });
      if (typeof medAnotarFront_ === 'function') medAnotarFront_('pantalla:devol', performance.now() - t0, 0, '');
      /* Arranca donde hay trabajo: lo que espera a SEP; si no hay, todas. */
      const l = lista();
      if (F.kpi === 'rev' && !l.some(x => x.e === 'RECIBIDA' || x.e === 'EN_REVISION')) {
        const otro = ['firma', 'pys', 'prog'].find(k => l.some(x => KPIS.find(z => z[0] === k)[2].indexOf(x.e) >= 0));
        F.kpi = otro || '';
      }
      if (F.sel && !itemDe(F.sel)) F.sel = '';
      pintarTodo();
      if (F.sel) abrirFicha(F.sel);
    } catch (e) {
      if (!esCorte_(e)) $('#f7d-lista').innerHTML = `<div class="f7p-alerta">No se pudo cargar: ${esc(String(e.message || e))}.</div>`;
    } finally { F.cargando = false; }
  }
  function abrir() {
    showView('devol');
    if (F.d) pintarTodo(); else esqueleto();
    cargar();
  }

  /* Un solo oyente por contenedor. */
  document.addEventListener('click', ev => {
    const v = ev.target.closest('#view-devol'); if (!v) return;
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.kpi !== undefined && b.closest('#f7d-kpis')) { F.kpi = F.kpi === b.dataset.kpi ? '' : b.dataset.kpi; kpis(); pintarLista(); return; }
    if (b.dataset.id && b.closest('#f7d-lista')) { abrirFicha(b.dataset.id); return; }
    if (b.dataset.ver) { ver(b.dataset.ver, b.dataset.i); return; }
    if (b.dataset.cuerpo !== undefined) { verCuerpo(b.dataset.cuerpo); return; }
    if (b.dataset.reenviar) {
      b.disabled = true;
      apiPost('f7DevEnviar', { usuarioId: currentUser.id, uid: F.sel }, { avion: { titulo: 'Enviando la copia…' } })
        .then(() => apiGet('f7DevFicha', { usuarioId: currentUser.id, uid: F.sel })).then(r => { aplicar(r.x); pintarTodo(); })
        .catch(e => { b.disabled = false; Swal.fire({ icon: 'error', title: 'No se pudo enviar', text: String(e.message || e) }); });
      return;
    }
    if (b.dataset.decE) { leerDec(); F.dec.e = b.dataset.decE; pintarFicha(); return; }
    if (b.dataset.agregar) { leerDec(); F.dec.filas.push({ c: '', usd: '', cop: '' }); pintarFicha(); return; }
    if (b.dataset.quitar !== undefined) { leerDec(); F.dec.filas.splice(+b.dataset.quitar, 1); pintarFicha(); return; }
    if (b.dataset.decCambiar) {
      const x = F.fichas[F.sel], d = x.dec;
      F.dec = { uid: x.uid, e: d.e, aut: d.aut ? d.aut.n : '', autF: d.aut ? d.aut.f : hoyIso(), o: d.o,
        filas: d.filas && d.filas.length ? d.filas.map(r => ({ c: r.c, usd: r.usd ? String(r.usd) : '', cop: r.cop ? String(r.cop) : '' })) : [{ c: '', usd: '', cop: '' }] };
      pintarFicha(); return;
    }
    if (b.dataset.decCancelar) { F.dec = null; pintarFicha(); return; }
    if (b.dataset.decGuardar) { guardarDec(b); return; }
    if (b.dataset.pedir) { leerDec(); pedirInfo(b); return; }
    if (b.dataset.generar) { generar(b); return; }
    if (b.dataset.verif) { verificar(b.dataset.verif, b); return; }
    if (b.dataset.programar) { escribir('f7DevProgramar', { ciclo: $('#f7d-ciclo').value }, 'Programando el pago…', b); return; }
  });
  document.addEventListener('input', ev => {
    const t = ev.target;
    if (t.id === 'f7d-q') { F.q = t.value; pintarLista(); return; }
    if (t.closest && t.closest('#view-devol') && (t.dataset.fila !== undefined || t.dataset.dec)) { leerDec(); totales(); }
    if (t.closest && t.closest('#f7d-pago')) pagoListo();
  });
  document.addEventListener('change', ev => { const t = ev.target; if (t.closest && t.closest('#view-devol') && t.dataset.dec) leerDec(); if (t.closest && t.closest('#f7d-pago')) pagoListo(); });
  document.addEventListener('submit', ev => { if (ev.target.id === 'f7d-pago') registrarPago(ev); });

  window.F7DEV = { abrir, _F: F, _pintar: pintarTodo };
})();

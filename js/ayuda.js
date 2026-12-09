/* ============================================================
 * SEP GROUP — FASE 7 · H7 · CENTRO DE AYUDA (09/12/2026)
 * © Oscar Polanía — Experto en Soluciones Digitales · +57 310 323 0712
 * Software propietario; cualquier modificación por terceros anula la
 * garantía de funcionamiento.
 * ------------------------------------------------------------
 * Pliego 6.4 y 6.5; respuesta 14 de Javier. Maqueta aprobada el 09/12/2026.
 *   · Superusuario: todas las solicitudes (menos las quejas sobre sí
 *     mismo), indicadores que filtran, asignar, responder, pedir
 *     información, resolver, notas internas y trazabilidad.
 *     Calificaciones de todos, por asesor, y anular con motivo (nunca una
 *     propia).
 *   · Otros roles: solo lo que les asignaron y sus calificaciones.
 *   · Un viaje para abrir (f7AyudaStaff); cada acción parcha la fila en
 *     memoria. EN VIVO: si cambia el conteo en Firebase (/f7sop), la
 *     lista se pone al día de fondo. El tile muestra las «sin asignar».
 * ============================================================ */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  const esc = s => esc_(s);
  const ESTADOS = { RECIBIDO: ['Recibido', ''], GESTION: ['En gestión', 'ges'], ESPERA: ['Esperando al participante', 'esp'], RESUELTO: ['Resuelto', 'ok'] };
  const ACCIONES = { CREADA: 'Recibida desde la app', ASIGNADA: 'Asignada a', RESPONDIO: 'Respuesta', PIDE_INFO: 'SEP pidió información', RESUELTA: 'Resuelta', REABIERTA: 'Reabierta por el participante', NOTA: 'Nota interna' };
  const Y = { d: null, tab: 'sol', kpi: '', q: '', ti: '', re: '', sel: '', cargando: false, ref: null, firma: '', tileRef: null };

  function ms(f) { const m = /(\d{2})\/(\d{2})\/(\d{4})\s+(\d{2}):(\d{2})/.exec(String(f || '')); return m ? new Date(+m[3], +m[2] - 1, +m[1], +m[4], +m[5]).getTime() : 0; }
  function hora(f) {
    const t = ms(f); if (!t) return f || '';
    const d = new Date(t), hoy = new Date(), h = d.getHours(), mm = String(d.getMinutes()).padStart(2, '0');
    const hh = (h % 12 || 12) + ':' + mm + (h >= 12 ? ' p. m.' : ' a. m.');
    if (d.toDateString() === hoy.toDateString()) return 'Hoy · ' + hh;
    return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + ' · ' + hh;
  }
  function hace(f) {
    const t = ms(f); if (!t) return '';
    const m = Math.max(0, Math.round((Date.now() - t) / 60000));
    if (m < 60) return 'hace ' + m + ' min'; const h = Math.round(m / 60); if (h < 48) return 'hace ' + h + ' h'; return 'hace ' + Math.round(h / 24) + ' días';
  }
  function chip(e) { const x = ESTADOS[e] || [e, '']; return `<span class="f7y-chip${x[1] ? ' f7y-chip--' + x[1] : ''}">${esc(x[0])}</span>`; }
  function estrellas(n) { return `<span class="f7y-estr" aria-label="${n} de 5 estrellas">${'★'.repeat(n)}<span class="f7y-estr-off">${'★'.repeat(5 - n)}</span></span>`; }
  function sols() { return (Y.d && Y.d.sol) || []; }
  function tipoTxt(k) { return ((Y.d && Y.d.tipos) || {})[k] || k; }

  /* ---------- solicitudes ---------- */
  function kpis() {
    const l = sols(), d30 = Date.now() - 30 * 86400000;
    const pr = l.filter(s => s.pr).map(s => ms(s.pr) - ms(s.f)).filter(x => x > 0);
    const prom = pr.length ? pr.reduce((a, b) => a + b, 0) / pr.length / 3600000 : 0;
    const k = [
      ['sin', Y.d.sup ? 'Sin asignar' : 'Recibidas', l.filter(s => s.e === 'RECIBIDO').length],
      ['ges', 'En gestión', l.filter(s => s.e === 'GESTION').length],
      ['esp', 'Esperando al participante', l.filter(s => s.e === 'ESPERA').length],
      ['ok', 'Resueltas · 30 días', l.filter(s => s.e === 'RESUELTO' && ms(s.act) >= d30).length]
    ];
    $('#f7y-kpis').innerHTML = k.map(([id, t, n]) => `<button type="button" class="f7y-kpi${Y.kpi === id ? ' is-on' : ''}" data-kpi="${id}" aria-pressed="${Y.kpi === id}"><span>${t}</span><b>${n}</b></button>`).join('') +
      `<div class="f7y-kpi f7y-kpi--fijo"><span>Primera respuesta</span><b>${pr.length ? prom.toFixed(1).replace('.', ',') + ' h' : '—'}</b><small>promedio</small></div>`;
  }
  function filtradas() {
    const t = Y.q.trim().toLowerCase();
    const kp = { sin: 'RECIBIDO', ges: 'GESTION', esp: 'ESPERA', ok: 'RESUELTO' }[Y.kpi];
    return sols().filter(s => (!kp || s.e === kp) && (!Y.ti || s.ti === Y.ti) && (!Y.re || (Y.re === '-' ? !s.ai : s.ai === Y.re)) &&
      (!t || (s.id + ' ' + s.no + ' ' + s.as).toLowerCase().indexOf(t) >= 0));
  }
  function pintarLista() {
    const l = filtradas();
    $('#f7y-lista').innerHTML = l.length ? l.map(s => `<button type="button" class="f7y-fila${Y.sel === s.id ? ' is-on' : ''}" data-sol="${esc(s.id)}">
      <span class="f7y-fila-a"><b>${esc(s.id)}</b>${chip(s.e)}${s.si ? '<span class="f7y-chip f7y-chip--mal">Queja · confidencial</span>' : ''}${s.re ? `<span class="f7y-chip f7y-chip--esp">Reabierta ${s.re === 1 ? '1 vez' : s.re + ' veces'}</span>` : ''}</span>
      <span class="f7y-fila-t">${esc(s.as)}</span>
      <span class="f7y-fila-s">${esc(s.no)} · ${esc(tipoTxt(s.ti))}${s.an ? ' · ' + esc(s.an) : ''} · ${esc(hace(s.act))}${s.adj ? ' · con adjunto' : ''}</span></button>`).join('')
      : `<p class="muted">${sols().length ? 'Nada con esos filtros.' : 'Todavía no hay solicitudes.'}</p>`;
  }
  function pintarDetalle() {
    const s = sols().find(x => x.id === Y.sel), caja = $('#f7y-det');
    if (!s) { caja.innerHTML = '<p class="muted">Elige una solicitud para verla.</p>'; return; }
    const users = (Y.d.users || []).filter(u => u.id !== s.si);
    const asignar = Y.d.sup && s.e !== 'RESUELTO' ? `<div class="f7y-asig"><label class="f7s-lbl">Asignar a<select id="f7y-a">
        <option value="">Elige…</option>${users.map(u => `<option value="${esc(u.id)}"${u.id === s.ai ? ' selected' : ''}>${esc(u.n)}${u.r ? ' · ' + esc(u.r.charAt(0) + u.r.slice(1).toLowerCase()) : ''}${u.id === Y.d.yo ? ' (yo)' : ''}</option>`).join('')}</select></label>
        <button type="button" class="btn btn-primary" id="f7y-asignar" disabled>Asignar</button></div>` : '';
    const msgs = (s.msgs || []).map(m => `<div class="f7y-msg${m.de === 'P' ? '' : ' f7y-msg--sep'}${m.int ? ' f7y-msg--int' : ''}">
      <span class="f7y-msg-q">${m.int ? 'Nota interna · ' : ''}${esc(m.de === 'P' ? s.no : (m.n || 'SEP'))} · ${esc(hora(m.f))}</span>
      ${String(m.t || '').split(/\n+/).map(p => `<p>${esc(p)}</p>`).join('')}
      ${m.adj ? `<button type="button" class="f7y-adj" data-adj="${m.i}">Ver adjunto · ${esc(m.adj.n)}</button>` : ''}</div>`).join('');
    const abierta = s.e !== 'RESUELTO';
    caja.innerHTML = `<div class="f7y-det-cab"><h2>${esc(s.id)} · ${esc(s.as)}</h2>${chip(s.e)}</div>
      <div class="f7y-datos">
        <div><span>Participante</span><b>${esc(s.no)}</b></div><div><span>Tipo</span><b>${esc(tipoTxt(s.ti))}</b></div>
        <div><span>${s.si ? 'Señala a' : 'Responsable'}</span><b>${esc(s.si ? s.sn : (s.an || 'Sin asignar'))}</b></div><div><span>Recibida</span><b>${esc(hora(s.f))}</b></div>
      </div>
      ${s.si ? '<div class="f7y-conf">Queja sobre un asesor: la persona señalada no la ve y no se le puede asignar.</div>' : ''}
      ${asignar}<div class="f7y-msgs">${msgs}</div>
      ${abierta ? `<label class="f7s-lbl">Respuesta al participante<textarea id="f7y-t" rows="4" maxlength="3000" placeholder="Llega a su app, a la campana y por push."></textarea></label>
      <div class="f7y-botones"><button type="button" class="btn btn-primary" data-acc="responder" disabled>Responder</button>
        <button type="button" class="btn btn-ghost" data-acc="pedir" disabled>Pedir información</button>
        <button type="button" class="btn btn-ghost" data-acc="resolver" disabled>Responder y resolver</button></div>
      <small class="muted">Se encienden al escribir. «Pedir información» y «Resolver» también salen por correo.</small>` :
      `<p class="muted">Resuelta${s.cal ? ' · el participante calificó la atención con ' + s.cal + ' de 5' : ''}. Si el participante la reabre, vuelve a la lista.</p>`}
      <div class="f7y-nota"><label class="f7s-lbl">Nota interna (el participante no la ve)<input id="f7y-n" maxlength="1000" autocomplete="off"></label>
        <button type="button" class="btn btn-ghost" data-acc="nota" disabled>Guardar nota</button></div>
      <details class="f7y-traza"><summary>Trazabilidad</summary>${(s.hist || []).map(h => `<span>${esc(hora(h.f))} · ${esc(ACCIONES[h.a] || h.a)}${h.a2 ? ' ' + esc(h.a2) : ''} · ${esc(h.por || '')}</span>`).join('')}</details>`;
  }
  function pintarSolicitudes() {
    if (!Y.d) return;
    kpis();
    const sel = $('#f7y-re');
    const resp = {}; sols().forEach(s => { if (s.ai) resp[s.ai] = s.an; });
    sel.innerHTML = '<option value="">Todos</option>' + (Y.d.sup ? '<option value="-">Sin asignar</option>' : '') + Object.keys(resp).map(k => `<option value="${esc(k)}"${Y.re === k ? ' selected' : ''}>${esc(resp[k])}</option>`).join('');
    if (Y.re && Y.re !== '-' && !resp[Y.re]) Y.re = '';
    sel.value = Y.re;
    $('#f7y-ti').innerHTML = '<option value="">Todos</option>' + Object.keys(Y.d.tipos || {}).map(k => `<option value="${k}"${Y.ti === k ? ' selected' : ''}>${esc(Y.d.tipos[k])}</option>`).join('');
    pintarLista(); pintarDetalle();
  }

  /* ---------- calificaciones ---------- */
  function pintarCalificaciones() {
    if (!Y.d) return;
    const vig = (Y.d.cals || []).filter(c => c.es === 'VIGENTE');
    const ase = vig.filter(c => c.ar !== 'SOLICITUD'), sol = vig.filter(c => c.ar === 'SOLICITUD');
    const prom = l => l.length ? (l.reduce((a, c) => a + c.e, 0) / l.length).toFixed(1).replace('.', ',') : '—';
    const caja = $('#f7y-cal');
    let h = `<div class="f7y-kpis f7y-kpis--4">
      <div class="f7y-kpi f7y-kpi--fijo"><span>Calificaciones</span><b>${vig.length}</b><small>${ase.length} a asesores · ${sol.length} de solicitudes</small></div>
      ${Y.d.sup ? `<div class="f7y-kpi f7y-kpi--fijo"><span>Promedio de asesores</span><b>${prom(ase)} / 5</b><small>solo lo ve el Superusuario</small></div>` : ''}
      <div class="f7y-kpi f7y-kpi--fijo"><span>Con 1 o 2 estrellas</span><b>${vig.filter(c => c.e <= 2).length}</b><small>para seguimiento interno</small></div>
      <div class="f7y-kpi f7y-kpi--fijo"><span>Atención de solicitudes</span><b>${prom(sol)} / 5</b><small>no suma a la nota del asesor</small></div></div>`;
    if (Y.d.sup) {
      const por = {};
      ase.forEach(c => { const k = c.ai || c.an; (por[k] = por[k] || { n: c.an, ar: c.ar, l: [] }).l.push(c.e); });
      const filas = Object.keys(por).map(k => por[k]).sort((a, b) => b.l.length - a.l.length);
      h += `<section class="f7n-card"><h2>Por asesor</h2>${filas.length ? `<div class="f7y-tabla"><table><thead><tr><th>Asesor</th><th>Área</th><th>Calificaciones</th><th>Promedio</th></tr></thead><tbody>
        ${filas.map(f => `<tr><td><b>${esc(f.n)}</b></td><td>${esc(f.ar === 'COMERCIAL' ? 'Comercial' : 'Procesos')}</td><td>${f.l.length}</td><td>${(f.l.reduce((a, b) => a + b, 0) / f.l.length).toFixed(1).replace('.', ',')}</td></tr>`).join('')}
        </tbody></table></div>` : '<p class="muted">Todavía no hay calificaciones a asesores.</p>'}</section>`;
    }
    const lista = (Y.d.cals || []).slice(0, 80);
    h += `<section class="f7n-card"><h2>${Y.d.sup ? 'Últimas calificaciones' : 'Mis calificaciones'}</h2>${lista.length ? lista.map(c => `<div class="f7y-calf${c.es === 'ANULADA' ? ' is-anulada' : ''}">
        <div class="f7y-calf-x"><span class="f7y-calf-a"><b>${esc(c.sol ? 'Solicitud ' + c.sol + ' · ' + c.an : c.an)}</b>${estrellas(c.e)}${c.es === 'ANULADA' ? '<span class="f7y-chip">Anulada</span>' : ''}</span>
        ${c.c ? `<span>«${esc(c.c)}»</span>` : ''}<small class="muted">${c.no ? esc(c.no) + ' · ' : ''}${esc(hora(c.f))} · ${c.sol ? 'al cerrar la solicitud' : 'en cualquier momento'}${c.es === 'ANULADA' && c.am ? ' · anulada: ' + esc(c.am) : ''}</small></div>
        ${Y.d.sup && c.es !== 'ANULADA' && c.ai !== Y.d.yo ? `<button type="button" class="btn btn-ghost" data-anular="${esc(c.id)}">Anular con motivo</button>` : ''}</div>`).join('')
      : '<p class="muted">Todavía no hay calificaciones.</p>'}
      <small class="muted">Nadie edita ni borra una calificación. Solo el Superusuario la anula, con motivo; queda en la traza y sale del promedio.</small></section>`;
    caja.innerHTML = h;
  }
  function pintarTabs() {
    const n = sols().filter(s => s.e !== 'RESUELTO').length;
    $('#f7y-tabs').innerHTML = [['sol', (Y.d && Y.d.sup ? 'Solicitudes' : 'Mis solicitudes') + ' · ' + n], ['cal', Y.d && Y.d.sup ? 'Calificaciones' : 'Mis calificaciones']]
      .map(([k, l]) => `<button type="button" class="f7u-pil${Y.tab === k ? ' is-on' : ''}" data-tab="${k}" aria-pressed="${Y.tab === k}">${l}</button>`).join('');
    $('#f7y-sol').hidden = Y.tab !== 'sol'; $('#f7y-cal').hidden = Y.tab !== 'cal';
  }
  function pintarTodo() { pintarTabs(); if (Y.tab === 'sol') pintarSolicitudes(); else pintarCalificaciones(); }

  /* ---------- acciones ---------- */
  function parchar(sol) { const l = sols().filter(x => x.id !== sol.id); l.unshift(sol); Y.d.sol = l; }
  async function gestionar(acc, btn) {
    const s = sols().find(x => x.id === Y.sel); if (!s || btn.disabled) return;
    const body = { usuarioId: currentUser.id, id: s.id, acc: acc };
    if (acc === 'asignar') body.a = $('#f7y-a').value;
    else if (acc === 'nota') body.texto = $('#f7y-n').value.trim();
    else body.texto = ($('#f7y-t') || {}).value.trim();
    if (acc === 'resolver') {
      const q = await Swal.fire({ icon: 'question', title: '¿Resolver la solicitud?', text: 'El participante recibe la respuesta por la app y por correo, y puede calificar la atención o reabrirla.', showCancelButton: true, confirmButtonText: 'Resolver', cancelButtonText: 'Volver' });
      if (!q.isConfirmed) return;
    }
    $$('#f7y-det button').forEach(b => { b.disabled = true; }); btn.setAttribute('aria-busy', 'true');
    try {
      const d = await apiPost('f7SolGestionar', body, { avion: { titulo: { asignar: 'Asignando…', nota: 'Guardando la nota…', resolver: 'Resolviendo…' }[acc] || 'Enviando la respuesta…' } });
      parchar(d.sol); pintarTodo();
      if (acc !== 'nota') apiPost('f7AvCola', { usuarioId: currentUser.id }, { silent: true }).catch(() => {});
    } catch (e) { pintarDetalle(); Swal.fire({ icon: 'error', title: 'No se pudo', text: String(e.message || e) }); }
  }
  async function anular(id, btn) {
    const q = await Swal.fire({ title: 'Anular la calificación', input: 'text', inputLabel: 'Motivo (queda en la traza)', inputAttributes: { maxlength: 500 },
      showCancelButton: true, confirmButtonText: 'Anular', cancelButtonText: 'Volver', inputValidator: v => (!v || v.trim().length < 5) ? 'Escribe el motivo.' : null });
    if (!q.isConfirmed || btn.disabled) return;
    btn.disabled = true;
    try {
      const d = await apiPost('f7CalAnular', { usuarioId: currentUser.id, id: id, motivo: q.value.trim() }, { avion: { titulo: 'Anulando…' } });
      Y.d.cals = (Y.d.cals || []).map(c => c.id === id ? Object.assign({}, c, d.cal) : c);
      pintarCalificaciones();
    } catch (e) { btn.disabled = false; Swal.fire({ icon: 'error', title: 'No se pudo', text: String(e.message || e) }); }
  }
  function verAdjunto(i) {
    const s = sols().find(x => x.id === Y.sel); if (!s) return;
    const m = (s.msgs || []).find(x => String(x.i) === String(i));
    if (typeof SEPArchivo !== 'undefined') SEPArchivo.abrir((m && m.adj && m.adj.n) || 'Adjunto', () => apiPost('f7SolAdjunto', { usuarioId: currentUser.id, id: s.id, i: +i }, { silent: true }));
  }

  /* ---------- abrir y EN VIVO ---------- */
  function esqueleto() { $('#f7y-lista').innerHTML = '<span class="sep-sk sep-sk-field"></span>'.repeat(4); $('#f7y-det').innerHTML = '<span class="sep-sk sep-sk-field"></span>'.repeat(3); $('#f7y-kpis').innerHTML = ''; }
  async function cargar(silencio) {
    if (Y.cargando) return;
    Y.cargando = true;
    const t0 = performance.now();
    try {
      const d = await apiGet('f7AyudaStaff', { usuarioId: currentUser.id }, { vista: 'ayuda' });
      Y.d = d;
      if (!silencio && typeof medAnotarFront_ === 'function') medAnotarFront_('pantalla:ayuda', performance.now() - t0, 0, '');
      if (Y.sel && !sols().some(s => s.id === Y.sel)) Y.sel = '';
      pintarTodo();
    } catch (e) {
      if (!esCorte_(e) && !silencio) $('#f7y-lista').innerHTML = `<div class="f7p-alerta">No se pudo cargar: ${esc(String(e.message || e))}.</div>`;
    } finally { Y.cargando = false; }
  }
  async function vivo() {
    try {
      if (typeof fbAsegurarSesion_ !== 'function') return;
      await fbAsegurarSesion_();
      if (Y.ref) return;
      Y.ref = firebase.database().ref('f7sop');
      Y.ref.on('value', snap => {
        const v = snap.val() || {}, f = [v.rec, v.ges, v.esp, v.t].join('|');
        if (Y.firma && f !== Y.firma && $('#view-ayuda.active')) cargar(true);
        Y.firma = f;
      }, () => { Y.ref = null; });
    } catch (e) { /* sin tiempo real: la vista se pone al día al abrirla */ }
  }
  function apagarVivo() { try { if (Y.ref) Y.ref.off(); } catch (e) {} Y.ref = null; Y.firma = ''; }
  function abrir() {
    showView('ayuda');
    if (Y.d) pintarTodo(); else { pintarTabs0(); esqueleto(); }
    cargar(false);
    vivo();
  }
  function pintarTabs0() { $('#f7y-tabs').innerHTML = ''; $('#f7y-sol').hidden = false; $('#f7y-cal').hidden = true; }

  /* Tile del inicio: las «sin asignar» en vivo (solo Superusuario y Desarrollador). */
  async function tileVivo() {
    try {
      if (!tengoRol_('DESARROLLADOR', 'SUPERUSUARIO') || typeof fbAsegurarSesion_ !== 'function') return;
      await fbAsegurarSesion_();
      if (Y.tileRef) return;
      Y.tileRef = firebase.database().ref('f7sop');
      Y.tileRef.on('value', snap => {
        const v = snap.val() || {}, n = +v.rec || 0;
        const tile = document.querySelector('[data-tile="ayuda"]'); if (!tile) return;
        let b = tile.querySelector('.f7y-badge');
        if (!n) { if (b) b.remove(); return; }
        if (!b) { b = document.createElement('span'); b.className = 'f7y-badge'; tile.appendChild(b); }
        b.textContent = n > 99 ? '99+' : n; b.setAttribute('aria-label', n + ' sin asignar');
      }, () => { Y.tileRef = null; });
    } catch (e) {}
  }

  /* ---------- eventos ---------- */
  document.addEventListener('input', e => {
    const t = e.target; if (!t || !t.closest || !t.closest('#view-ayuda')) return;
    if (t.id === 'f7y-q') { Y.q = t.value; pintarLista(); return; }
    if (t.id === 'f7y-t') { const v = t.value.trim().length >= 2; $$('#f7y-det [data-acc="responder"], #f7y-det [data-acc="pedir"], #f7y-det [data-acc="resolver"]').forEach(b => { b.disabled = !v; }); }
    if (t.id === 'f7y-n') { const b = $('#f7y-det [data-acc="nota"]'); if (b) b.disabled = t.value.trim().length < 2; }
  });
  document.addEventListener('change', e => {
    const t = e.target; if (!t || !t.closest || !t.closest('#view-ayuda')) return;
    if (t.id === 'f7y-ti') { Y.ti = t.value; pintarLista(); }
    if (t.id === 'f7y-re') { Y.re = t.value; pintarLista(); }
    if (t.id === 'f7y-a') { const s = sols().find(x => x.id === Y.sel); $('#f7y-asignar').disabled = !t.value || (s && t.value === s.ai); }
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('button, a'); if (!b) return;
    if (b.matches('[data-abrir-ayuda]')) return abrir();
    if (!b.closest('#view-ayuda')) return;
    if (b.dataset.tab) { Y.tab = b.dataset.tab; pintarTodo(); return; }
    if (b.dataset.kpi) { Y.kpi = Y.kpi === b.dataset.kpi ? '' : b.dataset.kpi; kpis(); pintarLista(); return; }
    if (b.dataset.sol) { Y.sel = b.dataset.sol; pintarLista(); pintarDetalle(); if (window.innerWidth < 900) $('#f7y-det').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    if (b.id === 'f7y-asignar') return gestionar('asignar', b);
    if (b.dataset.acc) return gestionar(b.dataset.acc, b);
    if (b.dataset.adj !== undefined) return verAdjunto(b.dataset.adj);
    if (b.dataset.anular) return anular(b.dataset.anular, b);
  });
  function salir() {
    apagarVivo();
    try { if (Y.tileRef) Y.tileRef.off(); } catch (e) {}
    Y.tileRef = null; Y.d = null; Y.sel = ''; Y.kpi = ''; Y.q = ''; Y.ti = ''; Y.re = ''; Y.tab = 'sol';
  }
  window.F7AYUDA = { abrir: abrir, tileVivo: tileVivo, apagar: apagarVivo, salir: salir, _Y: Y };
})();

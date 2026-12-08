/* ============================================================
 * SEP GROUP — FASE 7 · H5 · UPGRADES Y ADD-ONS (Comercial)
 * © Oscar Polanía — Experto en Soluciones Digitales · +57 310 323 0712
 * Software propietario; cualquier modificación por terceros anula la
 * garantía de funcionamiento.
 * ------------------------------------------------------------
 * Pliego 2.7: acceso aparte del CRM de captación. Participantes activos
 * con su plan y servicios Pagado/Pendiente (sin montos ni documentos),
 * una oportunidad abierta por servicio, seis estados y «Venta aceptada»
 * que deja la tarea «Pendiente de registrar» en el Contador. Métricas
 * propias. Un viaje para abrir (f7Upgrades) y filtros locales.
 * ============================================================ */
(function () {
  'use strict';
  const U = { filas: [], ops: [], cargado: false, sel: null, f: { plan: 'SIN', est: '', q: '' } };
  const $ = s => document.querySelector(s);
  const esc = s => esc_(s);
  const EST = { PEND_CONTACTO: 'Pendiente de contactar', CONTACTADO: 'Contactado', INTERESADO: 'Interesado',
    NO_INTERESADO: 'No interesado', VENTA_ACEPTADA: 'Venta aceptada', NO_CONCRETADA: 'No concretada',
    REGISTRADA: 'Registrada por el Contador', RECHAZADA: 'Rechazada por el Contador' };
  const ABIERTOS = ['PEND_CONTACTO', 'CONTACTADO', 'INTERESADO', 'VENTA_ACEPTADA'];

  function opsDe(n) { return U.ops.filter(o => String(o.n) === String(n)); }
  function servicios(po, adds) {             // lo que se le puede ofrecer según su plan
    const L = [];
    if (po === 'SIN' || po === 'ESS') L.push('UP_PRE');
    if (po === 'SIN' || po === 'ESS' || po === 'PRE') L.push('UP_DIA');
    const inc = F7P.PLANES[po].inc;
    ['VCP', 'EMB', 'FLY', 'ING', 'RF', 'SEVIS'].forEach(k => {
      if (inc.indexOf(k) >= 0 || adds.indexOf(k) >= 0) return;
      if (k === 'RF' && po === 'FIN') return;
      L.push(k);
    });
    if (po === 'FIN') return L.filter(k => k !== 'UP_DIA');
    return L;
  }
  function metricas() {
    const ab = U.ops.filter(o => ABIERTOS.indexOf(o.est) >= 0).length;
    const acep = U.ops.filter(o => o.est === 'VENTA_ACEPTADA' || o.est === 'REGISTRADA').length;
    const contact = U.ops.filter(o => o.est !== 'PEND_CONTACTO').length;
    const reg = U.ops.filter(o => o.est === 'REGISTRADA').length;
    const conv = contact ? Math.round(acep * 100 / contact) : 0;
    const k = (n, t, s) => `<div class="f7s-kpi"><span class="f7s-kpi__n">${n}</span><span class="f7s-kpi__t">${t}</span><small>${s}</small></div>`;
    $('#f7u-kpis').innerHTML = k(ab, 'Oportunidades abiertas', 'una por servicio y participante') +
      k(acep, 'Ventas aceptadas', 'incluye las ya registradas') + k(conv + ' %', 'Conversión', 'aceptadas ÷ contactadas') +
      k(reg, 'Cobros verificados', 'registrados por el Contador');
  }
  function pintarFiltros() {
    const cuenta = {}; U.filas.forEach(f => { cuenta[f[2]] = (cuenta[f[2]] || 0) + 1; });
    const b = (v, t, act, dato) => `<button type="button" class="f7u-pil${act ? ' is-on' : ''}" data-${dato}="${v}" aria-pressed="${act}">${t}</button>`;
    $('#f7u-filtros').innerHTML =
      F7P.ORDEN.map(k => b(k, F7P.PLANES[k].n + ' · ' + (cuenta[k] || 0), U.f.plan === k, 'plan')).join('') +
      b('', 'Todos · ' + U.filas.length, !U.f.plan, 'plan') +
      `<label class="f7s-fil"><span>Oportunidad</span><select id="f7u-est"><option value="">Todas</option><option value="__sin"${U.f.est === '__sin' ? ' selected' : ''}>Sin oportunidad</option>${Object.keys(EST).map(e => `<option value="${e}"${U.f.est === e ? ' selected' : ''}>${EST[e]}</option>`).join('')}</select></label>
       <label class="f7s-fil f7s-fil--q"><span>Buscar</span><input type="search" id="f7u-q" value="${esc(U.f.q)}" placeholder="Nombre o N°" autocomplete="off"/></label>`;
    document.querySelectorAll('#f7u-filtros [data-plan]').forEach(x => x.addEventListener('click', () => { U.f.plan = x.dataset.plan; pintarFiltros(); pintar(); }));
    $('#f7u-est').addEventListener('change', e => { U.f.est = e.target.value; pintar(); });
    $('#f7u-q').addEventListener('input', e => { U.f.q = e.target.value; pintar(); });
  }
  function filtrados() {
    const q = U.f.q.toLowerCase().trim();
    return U.filas.filter(f => {
      if (U.f.plan && f[2] !== U.f.plan) return false;
      if (q && f[1].toLowerCase().indexOf(q) < 0 && String(f[0]) !== q) return false;
      if (U.f.est) {
        const ops = opsDe(f[0]);
        if (U.f.est === '__sin') return !ops.length;
        return ops.some(o => o.est === U.f.est);
      }
      return true;
    });
  }
  function filaHtml(f, i) {
    const ops = opsDe(f[0]).filter(o => ABIERTOS.indexOf(o.est) >= 0);
    const srv = (f[4] || []).slice(0, 4)
      .map(s => `<span class="f7u-srv">${esc(F7P.SRV[s[0]])} · ${s[1] ? 'Pagado' : 'Pendiente'}</span>`).join('');
    return `<div class="f7u-fila${U.sel === f ? ' is-sel' : ''}" data-i="${i}">
      <div class="f7u-fila__a"><b>${esc(f[1])}</b><small>N° ${f[0]}</small></div>
      <div class="f7u-fila__b">${F7P.chip(f[2], !!f[3], f[5] ? 'deseado ' + F7P.PLANES[f[5]].n : '')}${srv}</div>
      <div class="f7u-fila__c">${ops.length ? ops.map(o => `<span class="f7u-op f7u-op--${o.est.toLowerCase()}">${esc(F7P.nombreOp(o.k))} · ${esc(EST[o.est])}</span>`).join('') : '<span class="muted">Sin oportunidad</span>'}</div>
      <button type="button" class="btn btn-ghost" data-abrir="${i}">${ops.length ? 'Ver oportunidad' : 'Abrir oportunidad'}</button>
    </div>`;
  }
  function pintar() {
    const lista = filtrados(); U.vista = lista;
    $('#f7u-cuenta').textContent = lista.length.toLocaleString('es-CO') + ' participantes';
    const cont = $('#f7u-lista');
    if (!lista.length) { cont.innerHTML = '<p class="muted f7s-vacio">No hay participantes con estos filtros.</p>'; return; }
    tandaPintar_(cont, lista, filaHtml, (f, i) => {
      cont.querySelector(`[data-abrir="${i}"]`)?.addEventListener('click', () => abrir(U.vista[i]));
    });
  }

  function abrir(f, opSel) {
    U.sel = f;
    const ops = opsDe(f[0]);
    const abiertas = ops.filter(o => ABIERTOS.indexOf(o.est) >= 0);
    const adds = (f[4] || []).map(s => s[0]);
    const ofrecer = servicios(f[2], adds);
    const op = opSel && opSel.nueva ? null : (opSel || abiertas[0] || null);
    const p = $('#f7u-det'); p.hidden = false;
    const estado = op ? op.est : 'PEND_CONTACTO';
    const srvSel = op ? op.k : ofrecer.filter(k => !abiertas.some(o => o.k === k))[0] || '';
    const cerrada = op && op.est === 'VENTA_ACEPTADA';
    p.innerHTML = `
      <div class="f7s-det__cab"><div><h2>Oportunidad · ${esc(f[1])}</h2><p>${F7P.chip(f[2], !!f[3])} <span class="muted">N° ${f[0]}</span></p></div>
        <button type="button" class="btn btn-ghost f7s-cerrar" id="f7u-cerrar" aria-label="Cerrar oportunidad"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
      ${abiertas.length > 1 ? `<div class="f7u-tabs">${abiertas.map(o => `<button type="button" class="f7u-pil${o === op ? ' is-on' : ''}" data-op="${esc(o.id)}">${esc(F7P.nombreOp(o.k))}</button>`).join('')}<button type="button" class="f7u-pil" data-op="">Nueva</button></div>` : (abiertas.length ? '<div class="f7u-tabs"><button type="button" class="f7u-pil" data-op="">Nueva oportunidad</button></div>' : '')}
      <span class="f7s-lbl">Servicio</span>
      <div class="f7s-ejs f7u-wrap" role="group" aria-label="Servicio">${(op ? [op.k] : ofrecer.filter(k => !abiertas.some(o => o.k === k))).map(k => `<button type="button" class="f7s-ejb" data-k="${k}" aria-pressed="${k === srvSel}"${op ? ' disabled' : ''}>${esc(F7P.nombreOp(k))}</button>`).join('') || '<span class="muted">No hay nada que ofrecerle: ya tiene todo lo de su plan.</span>'}</div>
      <span class="f7s-lbl">Estado</span>
      <div class="f7s-ejs f7u-wrap" role="group" aria-label="Estado">${Object.keys(EST).slice(0, 6).map(e => `<button type="button" class="f7s-ejb" data-est="${e}" aria-pressed="${e === estado}"${cerrada ? ' disabled' : ''}>${EST[e]}</button>`).join('')}</div>
      <div class="f7u-fechas">
        <label class="f7s-lbl">Fecha de contacto<input type="date" id="f7u-fc" value="${esc(op ? op.fc : '')}"/></label>
        <label class="f7s-lbl">Próximo seguimiento<input type="date" id="f7u-px" value="${esc(op ? op.px : '')}"/></label>
      </div>
      <label class="f7s-lbl" for="f7u-nota">Nota</label><textarea id="f7u-nota" rows="3" maxlength="1000"></textarea>
      <small class="muted">«Venta aceptada» crea la tarea «Pendiente de registrar» en el Contador. Comercial no cobra ni cambia el plan.</small>
      <button type="button" class="btn btn-primary f7s-guardar" id="f7u-guardar"${cerrada ? ' disabled' : ''}>${cerrada ? 'Esperando al Contador' : 'Guardar oportunidad'}</button>
      ${op && (op.notas || []).length ? `<span class="f7s-lbl">Historial</span><div class="f7s-hist">${op.notas.slice().reverse().map(n => `<div class="f7s-h"><b>${esc(EST[n.e] || n.e)}</b><span>${esc(n.q)} · ${esc(n.f)}</span>${n.t ? `<p>${esc(n.t)}</p>` : ''}</div>`).join('')}</div>` : ''}
      ${ops.filter(o => ABIERTOS.indexOf(o.est) < 0).length ? `<span class="f7s-lbl">Cerradas</span><div class="f7s-hist">${ops.filter(o => ABIERTOS.indexOf(o.est) < 0).map(o => `<div class="f7s-h"><b>${esc(F7P.nombreOp(o.k))}</b><span>${esc(EST[o.est] || o.est)} · ${esc(o.act)}</span></div>`).join('')}</div>` : ''}`;
    const st = { k: srvSel, est: estado };
    p.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => { st.k = b.dataset.k; p.querySelectorAll('[data-k]').forEach(o => o.setAttribute('aria-pressed', String(o.dataset.k === st.k))); }));
    p.querySelectorAll('[data-est]').forEach(b => b.addEventListener('click', () => { st.est = b.dataset.est; p.querySelectorAll('[data-est]').forEach(o => o.setAttribute('aria-pressed', String(o.dataset.est === st.est))); }));
    p.querySelectorAll('[data-op]').forEach(b => b.addEventListener('click', () => {
      const o = U.ops.find(x => x.id === b.dataset.op);
      if (o) abrir(f, o); else abrirNueva(f);
    }));
    $('#f7u-cerrar').addEventListener('click', () => { p.hidden = true; U.sel = null; });
    $('#f7u-guardar').addEventListener('click', e => guardar(f, op, st, e.currentTarget));
    if (window.innerWidth < 900) p.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function abrirNueva(f) { abrir(f, { k: '', est: 'PEND_CONTACTO', nueva: true, notas: [] }); }

  async function guardar(f, op, st, btn) {
    if (btn.disabled) return;
    if (!st.k) { Swal.fire({ icon: 'warning', title: 'Elige el servicio' }); return; }
    btn.disabled = true; btn.setAttribute('aria-busy', 'true');
    try {
      const body = { usuarioId: currentUser.id, n: f[0], k: st.k, est: st.est, fc: $('#f7u-fc').value, px: $('#f7u-px').value, nota: $('#f7u-nota').value.trim() };
      if (op && op.id) body.id = op.id;
      const out = await apiPost('f7OpGuardar', body);
      const i = U.ops.findIndex(o => o.id === out.op.id);
      if (i >= 0) U.ops[i] = out.op; else U.ops.push(out.op);
      metricas(); pintar(); abrir(f, out.op);
      Swal.fire({ icon: 'success', title: st.est === 'VENTA_ACEPTADA' ? 'Venta enviada al Contador' : 'Oportunidad guardada', timer: 1300, showConfirmButton: false });
    } catch (e) {
      btn.disabled = false; btn.removeAttribute('aria-busy');
      Swal.fire({ icon: 'error', title: 'No se pudo guardar', text: String(e.message || e) });
    }
  }

  async function abrirVista() {
    showView('upgrades');
    if (U.cargado) { metricas(); pintarFiltros(); pintar(); }
    else { $('#f7u-kpis').innerHTML = '<span class="sep-sk sep-sk-kpi"></span>'.repeat(4); $('#f7u-lista').innerHTML = '<span class="sep-sk sep-sk-field"></span>'.repeat(6); }
    try {
      const d = await apiGet('f7Upgrades', { usuarioId: currentUser.id }, { vista: 'upgrades' });
      U.filas = d.filas || []; U.ops = d.ops || []; U.cargado = true;
      metricas(); pintarFiltros(); pintar();
    } catch (e) {
      if (esCorte_(e)) return;
      $('#f7u-lista').innerHTML = `<div class="f7p-alerta">No se pudo cargar: ${esc(String(e.message || e))}.</div>`;
    }
  }
  document.addEventListener('click', e => { if (e.target.closest('#com-upgrades-btn')) abrirVista(); });
  window.F7U = { abrir: abrirVista };
})();

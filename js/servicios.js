/* ============================================================
 * SEP GROUP — FASE 7 · H5 · SERVICIOS Y BENEFICIOS (Procesos)
 * © Oscar Polanía — Experto en Soluciones Digitales · +57 310 323 0712
 * Software propietario; cualquier modificación por terceros anula la
 * garantía de funcionamiento.
 * ------------------------------------------------------------
 * Pliego 2.5: una fila por prestación (incluida o add-on), pago
 * Pagado/Pendiente, cinco estados de ejecución, «Requiere atención» por
 * hito y «Pendiente de revisión» tras un cambio de plan. Un viaje para
 * abrir (f7Servicios, carga única por sesión y filtros locales); el
 * detalle se pinta con lo que ya se sabe y el historial llega después.
 * Guardar: botón ocupado + rid; se parcha la fila en memoria.
 * ============================================================ */
(function () {
  'use strict';
  const S = { filas: [], items: [], cargado: false, cargando: null, sel: null, yo: '', f: { srv: '', ase: '', plan: '', pago: '', ej: '', at: '', q: '' } };
  const $ = s => document.querySelector(s);
  const esc = s => esc_(s);

  function aplanar(d) {
    S.filas = d.filas || []; S.yo = d.yo || '';
    S.items = [];
    S.filas.forEach(f => (f[7] || []).forEach(s => S.items.push({
      n: f[0], nom: f[1], ase: f[2], po: f[3], pd: f[4], pp: f[5], ic: f[6], of: f[8],
      k: s[0], pg: !!s[1], ej: s[2], rev: !!s[3], at: s[4], eleg: s[5], fuera: !!s[6]
    })));
  }
  async function cargar(forzar) {
    if (S.cargado && !forzar) return;
    if (S.cargando) return S.cargando;
    S.cargando = (async () => {
      try {
        const d = await apiGet('f7Servicios', { usuarioId: currentUser.id }, { vista: 'servicios' });
        aplanar(d); S.cargado = true;
        if (!S.f.ase && S.filas.some(f => f[2] === S.yo)) S.f.ase = S.yo;
      } finally { S.cargando = null; }
    })();
    return S.cargando;
  }

  function filtrados() {
    const f = S.f, q = String(f.q || '').toLowerCase().trim();
    return S.items.filter(x =>
      (!f.srv || x.k === f.srv) && (!f.ase || (f.ase === '__sin' ? !x.ase : x.ase === f.ase)) &&
      (!f.plan || x.po === f.plan) && (!f.pago || (f.pago === 'pg') === x.pg) &&
      (!f.ej || String(x.ej) === f.ej) &&
      (!f.at || (f.at === 'at' ? !!x.at : f.at === 'rev' ? x.rev : x.at === f.at)) &&
      (!q || x.nom.toLowerCase().indexOf(q) >= 0 || String(x.n) === q));
  }

  function kpis() {
    const base = S.items.filter(x => !S.f.ase || (S.f.ase === '__sin' ? !x.ase : x.ase === S.f.ase));
    const at = base.filter(x => x.at), rev = base.filter(x => x.rev);
    const porAt = {}; at.forEach(x => { porAt[x.at] = (porAt[x.at] || 0) + 1; });
    const enProc = base.filter(x => x.ej === 3).length, comp = base.filter(x => x.ej === 4).length;
    const k = (id, n, t, s, on) => `<button type="button" class="f7s-kpi${on ? ' is-on' : ''}${id === 'at' && n ? ' f7s-kpi--at' : ''}" data-kpi="${id}" aria-pressed="${!!on}">
      <span class="f7s-kpi__n">${n.toLocaleString('es-CO')}</span><span class="f7s-kpi__t">${t}</span><small>${s}</small></button>`;
    $('#f7s-kpis').innerHTML =
      k('at', at.length, 'Requiere atención', Object.keys(porAt).map(a => (F7P.AT[a] || a) + ' ' + porAt[a]).join(' · ') || 'ningún hito vencido', S.f.at === 'at') +
      k('rev', rev.length, 'Pendiente de revisión', 'por cambio de plan o add-on', S.f.at === 'rev') +
      k('ej3', enProc, 'En proceso', 'con pago o excepción de inglés', S.f.ej === '3') +
      k('ej4', comp, 'Completado', 'con usuario, fecha y evidencia', S.f.ej === '4') +
      k('tot', base.length, 'Prestaciones', new Set(base.map(x => x.n)).size + ' participantes', false);
    document.querySelectorAll('#f7s-kpis [data-kpi]').forEach(b => b.addEventListener('click', () => {
      const id = b.dataset.kpi;
      if (id === 'at' || id === 'rev') S.f.at = S.f.at === id ? '' : id;
      else if (id === 'ej3' || id === 'ej4') S.f.ej = S.f.ej === id.slice(2) ? '' : id.slice(2);
      else { S.f.at = ''; S.f.ej = ''; }
      pintarFiltros(); pintar();
    }));
  }

  function opt(v, t, act) { return `<option value="${esc(v)}"${String(act) === String(v) ? ' selected' : ''}>${esc(t)}</option>`; }
  function pintarFiltros() {
    const ases = Array.from(new Set(S.filas.map(f => f[2]).filter(Boolean))).sort();
    $('#f7s-filtros').innerHTML = `
      <label class="f7s-fil"><span>Servicio</span><select data-f="srv">${opt('', 'Todos', S.f.srv)}${Object.keys(F7P.SRV).map(k => opt(k, F7P.SRV[k], S.f.srv)).join('')}</select></label>
      <label class="f7s-fil"><span>Asesor de Procesos</span><select data-f="ase">${opt('', 'Todos', S.f.ase)}${ases.map(a => opt(a, a, S.f.ase)).join('')}${opt('__sin', 'Sin asesor', S.f.ase)}</select></label>
      <label class="f7s-fil"><span>Plan</span><select data-f="plan">${opt('', 'Todos', S.f.plan)}${['ESS', 'PRE', 'DIA', 'FIN'].map(k => opt(k, F7P.PLANES[k].n, S.f.plan)).join('')}</select></label>
      <label class="f7s-fil"><span>Pago</span><select data-f="pago">${opt('', 'Todos', S.f.pago)}${opt('pg', 'Pagado', S.f.pago)}${opt('pe', 'Pendiente', S.f.pago)}</select></label>
      <label class="f7s-fil"><span>Ejecución</span><select data-f="ej">${opt('', 'Todas', S.f.ej)}${F7P.EJ.map((t, i) => opt(String(i), t, S.f.ej)).join('')}</select></label>
      <label class="f7s-fil"><span>Alerta</span><select data-f="at">${opt('', 'Todas', S.f.at)}${opt('at', 'Requiere atención', S.f.at)}${opt('rev', 'Pendiente de revisión', S.f.at)}${Object.keys(F7P.AT).map(a => opt(a, F7P.AT[a], S.f.at)).join('')}</select></label>
      <label class="f7s-fil f7s-fil--q"><span>Buscar</span><input type="search" data-f="q" value="${esc(S.f.q)}" placeholder="Nombre o N° de inscripción" autocomplete="off"/></label>
      ${(window.XLSXL && XLSXL.puede()) ? '<button type="button" class="btn btn-ghost f7s-xls" id="f7s-xls">Excel</button>' : ''}`;
    document.querySelectorAll('#f7s-filtros [data-f]').forEach(el => el.addEventListener(el.tagName === 'INPUT' ? 'input' : 'change', () => {
      S.f[el.dataset.f] = el.value; if (el.tagName !== 'INPUT') kpis(); pintar();
    }));
    $('#f7s-xls')?.addEventListener('click', excel);
  }

  function filaHtml(x, i) {
    const at = x.at ? `<span class="f7s-at" title="${esc(F7P.AT[x.at] || '')}">Requiere atención</span>` : '';
    const rev = x.rev ? '<span class="f7p-rev">Pendiente de revisión</span>' : '';
    const eleg = x.k === 'RF' ? `<small class="f7s-eleg">${x.eleg === 'ELEGIBLE' ? 'Elegible' : x.eleg === 'NO_ELEGIBLE' ? 'No elegible' : 'Elegibilidad por validar'}</small>` : '';
    return `<button type="button" class="f7s-fila${S.sel && S.sel.n === x.n && S.sel.k === x.k ? ' is-sel' : ''}" data-i="${i}">
      <span class="f7s-c f7s-c--nom"><b>${esc(x.nom)}</b><small>N° ${x.n}${x.ase ? ' · ' + esc(x.ase) : ' · sin asesor'}</small></span>
      <span class="f7s-c">${F7P.chip(x.po, !!x.ic)}</span>
      <span class="f7s-c f7s-c--srv">${esc(F7P.SRV[x.k])}${x.fuera ? ' <small>(salió del plan)</small>' : ''}${eleg}</span>
      <span class="f7s-c">${F7P.pagoChip(x.pg)}</span>
      <span class="f7s-c f7s-ej f7s-ej--${x.ej}">${F7P.EJ[x.ej]}</span>
      <span class="f7s-c f7s-c--al">${at}${rev}</span>
    </button>`;
  }
  function pintar() {
    const lista = filtrados();
    $('#f7s-cuenta').textContent = lista.length.toLocaleString('es-CO') + ' de ' + S.items.length.toLocaleString('es-CO') + ' prestaciones';
    const cont = $('#f7s-lista');
    if (!lista.length) { cont.innerHTML = '<p class="muted f7s-vacio">No hay prestaciones con estos filtros.</p>'; return; }
    S.vista = lista;
    if (typeof tandaPintar_ === 'function') tandaPintar_(cont, lista, filaHtml, (x, i) => {
      const b = cont.querySelector(`[data-i="${i}"]`); if (b) b.addEventListener('click', () => abrir(S.vista[i]));
    });
  }

  /* Detalle: cabecera al instante; historial de fondo. */
  async function abrir(x) {
    S.sel = x;
    document.querySelectorAll('#f7s-lista .f7s-fila').forEach(b => b.classList.toggle('is-sel', S.vista[+b.dataset.i] === x));
    const p = $('#f7s-det'); p.hidden = false;
    const puedeEj = (k) => k < 3 || x.pg || (x.k === 'ING' && x.of);
    p.innerHTML = `
      <div class="f7s-det__cab">
        <div><h2>${esc(x.nom)} · ${esc(F7P.SRV[x.k])}</h2>
          <p>${F7P.chip(x.po, !!x.ic)} ${F7P.pagoChip(x.pg)} <span class="muted">N° ${x.n}${x.ase ? ' · ' + esc(x.ase) : ''}</span></p></div>
        <button type="button" class="btn btn-ghost f7s-cerrar" id="f7s-cerrar" aria-label="Cerrar detalle">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      </div>
      ${x.fuera ? '<div class="f7p-alerta">Este servicio salió del plan. Revísalo (deja tu observación) y guarda para quitar la marca.</div>' : ''}
      ${x.rev && !x.fuera ? '<div class="f7p-alerta">Pendiente de revisión: el plan o los add-ons cambiaron. Revisa y guarda para quitar la marca.</div>' : ''}
      ${x.k === 'ING' && !x.pg && x.of ? '<div class="f7p-alerta f7p-alerta--info">Excepción del inglés: puede iniciar con la oferta de USD 500 confirmada aunque el servicio no esté pagado.</div>' : ''}
      ${x.at ? `<div class="f7p-alerta">Requiere atención: ${esc(F7P.AT[x.at] || '')}. Se apaga al pasar a Contactado.</div>` : ''}
      <span class="f7s-lbl">Ejecución</span>
      <div class="f7s-ejs" role="group" aria-label="Ejecución">${F7P.EJ.map((t, i) => `<button type="button" class="f7s-ejb" data-ej="${i}" aria-pressed="${i === x.ej}"${!puedeEj(i) && i !== x.ej ? ' disabled title="Necesita el pago total del servicio"' : ''}>${t}</button>`).join('')}</div>
      ${x.k === 'RF' ? `<span class="f7s-lbl">Elegibilidad de Reembolso Flexible</span>
        <div class="f7s-ejs" role="group" aria-label="Elegibilidad">${[['', 'Por validar'], ['ELEGIBLE', 'Elegible'], ['NO_ELEGIBLE', 'No elegible']].map(e => `<button type="button" class="f7s-ejb" data-eleg="${e[0]}" aria-pressed="${x.eleg === e[0]}">${e[1]}</button>`).join('')}</div>` : ''}
      <label class="f7s-lbl" for="f7s-obs">Observación o evidencia <small>(obligatoria para Completado)</small></label>
      <textarea id="f7s-obs" rows="3" maxlength="1500"></textarea>
      <button type="button" class="btn btn-primary f7s-guardar" id="f7s-guardar">Guardar</button>
      <span class="f7s-lbl">Historial</span>
      <div class="f7s-hist" id="f7s-hist"><span class="sep-sk sep-sk-field"></span><span class="sep-sk sep-sk-field"></span></div>`;
    const est = { ej: x.ej, eleg: x.eleg };
    p.querySelectorAll('[data-ej]').forEach(b => b.addEventListener('click', () => {
      est.ej = +b.dataset.ej; p.querySelectorAll('[data-ej]').forEach(o => o.setAttribute('aria-pressed', String(+o.dataset.ej === est.ej)));
    }));
    p.querySelectorAll('[data-eleg]').forEach(b => b.addEventListener('click', () => {
      est.eleg = b.dataset.eleg; p.querySelectorAll('[data-eleg]').forEach(o => o.setAttribute('aria-pressed', String(o.dataset.eleg === est.eleg)));
    }));
    $('#f7s-cerrar').addEventListener('click', () => { p.hidden = true; S.sel = null; document.querySelectorAll('#f7s-lista .is-sel').forEach(b => b.classList.remove('is-sel')); });
    $('#f7s-guardar').addEventListener('click', e => guardar(x, est, e.currentTarget));
    if (window.innerWidth < 900) p.scrollIntoView({ behavior: 'smooth', block: 'start' });
    try {
      const d = await apiGet('f7ServicioVer', { usuarioId: currentUser.id, n: x.n, k: x.k }, { vista: 'servicios' });
      if (S.sel !== x) return;
      $('#f7s-obs').value = d.obs || '';
      $('#f7s-hist').innerHTML = (d.hist || []).length ? d.hist.map(h => `<div class="f7s-h"><b>${esc(h.a || '')}</b><span>${esc(h.q || '')} · ${esc(h.f || '')}</span>${h.m ? `<p>${esc(h.m)}</p>` : ''}</div>`).join('')
        : '<span class="muted">Sin movimientos todavía.</span>';
    } catch (e) { if (!esCorte_(e)) $('#f7s-hist').innerHTML = '<span class="muted">No se pudo traer el historial.</span>'; }
  }

  async function guardar(x, est, btn) {
    if (btn.disabled) return;
    const obs = $('#f7s-obs').value.trim();
    if (est.ej === 4 && x.ej !== 4 && obs.length < 5) { Swal.fire({ icon: 'warning', title: 'Falta la evidencia', text: 'Para marcar Completado escribe la observación o evidencia.' }); return; }
    btn.disabled = true; btn.setAttribute('aria-busy', 'true');
    try {
      const out = await apiPost('f7ServicioGuardar', { usuarioId: currentUser.id, n: x.n, k: x.k, ej: F7P.EJK[est.ej], eleg: x.k === 'RF' ? est.eleg : undefined, obs: obs });
      const s = out.srv;
      Object.assign(x, { pg: !!s[1], ej: s[2], rev: !!s[3], at: s[4], eleg: s[5], fuera: !!s[6] });
      if (x.fuera && !x.rev) S.items = S.items.filter(y => y !== x);     // revisado y fuera del plan: sale de la lista
      kpis(); pintar();
      if (S.items.indexOf(x) >= 0) abrir(x); else { $('#f7s-det').hidden = true; S.sel = null; }
      Swal.fire({ icon: 'success', title: 'Guardado', timer: 1100, showConfirmButton: false });
    } catch (e) {
      btn.disabled = false; btn.removeAttribute('aria-busy');
      Swal.fire({ icon: 'error', title: 'No se pudo guardar', text: String(e.message || e) });
    }
  }

  async function excel() {
    const lista = filtrados();
    try {
      await XLSXL.descargar({
        nombre: 'Servicios y Beneficios', hoja: 'Servicios', titulo: 'Servicios y Beneficios',
        filtros: Object.keys(S.f).filter(k => S.f[k]).map(k => k + ': ' + S.f[k]),
        columnas: [
          { t: 'N°', v: x => x.n, ancho: 8 }, { t: 'Participante', v: x => x.nom, ancho: 32 },
          { t: 'Asesor de Procesos', v: x => x.ase, ancho: 24 }, { t: 'Plan', v: x => F7P.PLANES[x.po].n, ancho: 14 },
          { t: 'Servicio', v: x => F7P.SRV[x.k], ancho: 24 }, { t: 'Pago', v: x => x.pg ? 'Pagado' : 'Pendiente', ancho: 12 },
          { t: 'Ejecución', v: x => F7P.EJ[x.ej], ancho: 14 }, { t: 'Requiere atención', v: x => x.at ? (F7P.AT[x.at] || x.at) : '', ancho: 26 },
          { t: 'Pendiente de revisión', v: x => x.rev ? 'Sí' : '', ancho: 12 }, { t: 'Elegibilidad RF', v: x => x.k === 'RF' ? (x.eleg || 'Por validar') : '', ancho: 16 }
        ],
        filas: lista
      });
    } catch (e) { Swal.fire({ icon: 'error', title: 'No se pudo preparar el Excel', text: String(e.message || e) }); }
  }

  async function abrirVista() {
    showView('servicios');
    if (S.cargado) { kpis(); pintarFiltros(); pintar(); }
    else {
      $('#f7s-kpis').innerHTML = '<span class="sep-sk sep-sk-kpi"></span>'.repeat(5);
      $('#f7s-lista').innerHTML = '<span class="sep-sk sep-sk-field"></span>'.repeat(6);
    }
    try {
      await cargar(!S.cargado ? false : true);
      kpis(); pintarFiltros(); pintar();
    } catch (e) {
      if (esCorte_(e)) return;
      $('#f7s-lista').innerHTML = `<div class="f7p-alerta">No se pudo cargar: ${esc(String(e.message || e))}. <button type="button" class="btn btn-ghost" id="f7s-reint">Reintentar</button></div>`;
      $('#f7s-reint')?.addEventListener('click', abrirVista);
    }
  }

  document.addEventListener('click', e => {
    if (e.target.closest('#proc-tile-servicios')) abrirVista();
    if (e.target.closest('#f7s-recargar')) { S.cargado = false; abrirVista(); }
  });
  window.F7S = { abrir: abrirVista, _S: S };
})();

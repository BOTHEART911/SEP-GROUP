/* ============================================================
 * SEP GROUP — FASE 7 · H8 · ASESOR SEP 24/7: ENTRENAMIENTO (09/12/2026)
 * © Oscar Polanía — Experto en Soluciones Digitales · +57 310 323 0712
 * Software propietario; cualquier modificación por terceros anula la
 * garantía de funcionamiento.
 * ------------------------------------------------------------
 * Pliego 6.2 y 6.3; maqueta aprobada por Oss el 09/12/2026. Como la vista
 * ASISTENTE de ADMIN-FLANDES, para el Superusuario y el Desarrollador:
 *   · Preguntas pendientes: lo que el Asesor no supo, lo que los
 *     participantes pasaron a SEP y lo que marcaron «no me sirvió»,
 *     agrupado por parecido. Se responde con una respuesta oficial nueva,
 *     se enseña que ya la responde otra o se descarta. Las solicitudes que
 *     venían del Asesor se responden con el mismo texto.
 *   · Respuestas oficiales: la FAQ de SEP (hoja «FAQ SEP», solo lectura)
 *     más las versiones que SEP crea, corrige o desactiva aquí, con su
 *     historial. Publicar la lleva a todos los teléfonos.
 *   · ¿Les sirvió?: métricas y lo más preguntado.
 *   · Ajustes: idioma (español, inglés o ambos), voz, Gemini y encendido.
 * Un viaje para abrir (f7AsStaff, ~2 KB); la FAQ completa se lee de
 * Firebase (/f7faq) con la sesión del equipo. Cada acción parcha en memoria.
 * ============================================================ */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const esc = s => esc_(s);
  const A = { d: null, faq: null, tab: 'pend', sel: '', fsel: '', q: '', cat: '', est: 'act', acc: 'NUEVA', tema: '', tq: '', cargando: false, faqCargando: false };
  const NOMBRES = { 'X-SIGUIENTE': '¿Qué me toca hacer ahora?', 'X-DOCS': '¿Qué documento me falta?', 'X-DS2019': '¿Ya recibieron mi DS-2019?', 'X-SPONSOR': '¿Qué sponsor tengo?',
    'X-OFERTA': '¿Cuál es mi oferta?', 'X-ENTREVISTA': '¿Cuándo es mi entrevista?', 'X-VISA': '¿Cómo va mi visa?', 'X-CITAS': '¿Cuándo son mis citas de visa?', 'X-PAGOS': '¿Qué pagos me verificaron?',
    'X-ASESOR': '¿Quién es mi asesor?', 'X-CONTRATO': '¿Ya validaron mi contrato?', 'X-FORMULARIO': '¿Cómo va mi formulario?', 'X-SOLICITUD': '¿Cómo va mi solicitud?', 'X-PLAN': '¿Qué plan tengo?' };
  const VISTAS = { inicio: 'Inicio', documentos: 'Mis documentos', formulario: 'Formulario', ofertas: 'Ofertas', visa: 'Visa', miplan: 'Mi plan', ayuda: 'Centro de ayuda', avisos: 'Notificaciones', pagos: 'Mis pagos', contrato: 'Contrato' };

  function pct(a, b) { return b ? Math.round(100 * a / b) + ' %' : '—'; }
  function d() { return A.d || { pend: [], sug: [], ver: [], met: {}, top: [], cfg: {}, cats: [] }; }
  function faqLista() { return (A.faq && A.faq.it) || []; }
  function titulo(id) { if (NOMBRES[id]) return NOMBRES[id]; const f = faqLista().find(x => x[0] === id); return f ? id + ' · ' + f[1] : id; }
  function ver(id) { return d().ver.find(v => v.id === id); }

  /* ---------- indicadores ---------- */
  function kpis() {
    const m = d().met || {}, n = m.n || 0, solas = (m.faq || 0) + (m.exp || 0) + (m.app || 0), env = d().pend.filter(g => g.sol.length).length;
    $('#f7q-kpis').innerHTML =
      `<div class="f7y-kpi f7y-kpi--fijo"><span>Preguntas · 30 días</span><b>${n}</b><small>${m.gem || 0} con ayuda de Gemini</small></div>` +
      `<div class="f7y-kpi f7y-kpi--fijo"><span>Respondidas por el asesor</span><b>${pct(solas, n)}</b><small>${pct(m.faq || 0, n)} FAQ · ${pct(m.exp || 0, n)} expediente</small></div>` +
      `<button type="button" class="f7y-kpi${A.tab === 'pend' ? ' is-on' : ''}" data-f7q-tab="pend"><span>Enviadas a SEP</span><b>${env}</b><small>sin respuesta oficial todavía</small></button>` +
      `<div class="f7y-kpi f7y-kpi--fijo"><span>Les sirvió</span><b>${pct(m.si || 0, (m.si || 0) + (m.no || 0))}</b><small>${m.si || 0} sí · ${m.no || 0} no</small></div>` +
      `<div class="f7y-kpi f7y-kpi--fijo"><span>Fuera del programa</span><b>${m.fuera || 0}</b><small>«solo ayudo con tu proceso SEP»</small></div>`;
  }
  function pintarTabs() {
    const nP = d().pend.length + d().sug.length, nF = faqLista().length || '…';
    $('#f7q-tabs').innerHTML = [['pend', 'Preguntas pendientes · ' + nP], ['faq', 'Respuestas oficiales · ' + nF], ['uso', '¿Les sirvió?'], ['aj', 'Ajustes']]
      .map(([k, l]) => `<button type="button" class="f7u-pil${A.tab === k ? ' is-on' : ''}" data-f7q-tab="${k}" aria-pressed="${A.tab === k}">${l}</button>`).join('');
    ['pend', 'faq', 'uso', 'aj'].forEach(k => { $('#f7q-' + k).hidden = A.tab !== k; });
  }
  function pintarTodo() { kpis(); pintarTabs(); ({ pend: pintarPend, faq: pintarFaq, uso: pintarUso, aj: pintarAjustes })[A.tab](); }

  /* ---------- preguntas pendientes ---------- */
  function pendLista() {
    const g = d().pend.map(x => ({ k: 'g:' + x.g, x }));
    const s = d().sug.map(x => ({ k: 's:' + x.id, x, sug: 1 }));
    return g.concat(s);
  }
  function pintarPend() {
    const l = pendLista();
    if (!A.sel && l.length) A.sel = l[0].k;
    $('#f7q-plista').innerHTML = l.length ? l.map(it => {
      const x = it.x, on = it.k === A.sel;
      if (it.sug) return `<button type="button" class="f7y-fila${on ? ' is-on' : ''}" data-f7q-sel="${esc(it.k)}"><span class="f7y-fila-a"><span class="f7y-chip">Sugerida por el sistema</span></span>
        <span class="f7y-fila-t">${esc(x.id)} · ${esc(x.p)}</span><span class="f7y-fila-s">${esc(x.motivo)}</span></button>`;
      const chip = x.sol.length ? `<span class="f7y-chip f7y-chip--esp">Enviada a SEP · ${esc(x.sol[0])}</span>` : x.no ? `<span class="f7y-chip f7y-chip--mal">No les sirvió${x.tema ? ' · ' + esc(x.tema) : ''}</span>` : '<span class="f7y-chip">Sin respuesta</span>';
      return `<button type="button" class="f7y-fila${on ? ' is-on' : ''}" data-f7q-sel="${esc(it.k)}"><span class="f7y-fila-a">${chip}<span class="f7y-chip">${x.n} ${x.n === 1 ? 'vez' : 'veces'}</span></span>
        <span class="f7y-fila-t">${esc(x.q[0] || '')}</span><span class="f7y-fila-s">${esc(x.vistas.map(v => VISTAS[v] || v).join(', '))}${x.etapas.length ? ' · ' + esc(x.etapas.join(', ')) : ''} · ${esc(x.ult)}</span></button>`;
    }).join('') : '<p class="muted">No hay preguntas pendientes. Lo que el asesor no sepa responder aparecerá aquí.</p>';
    $('#f7q-plista').insertAdjacentHTML('beforeend', '<small class="muted">Solo se ve la pregunta, la vista y la etapa. El nombre del participante aparece únicamente si la pasó a SEP (en su solicitud).</small>');
    pintarEditor();
  }
  function pintarEditor() {
    const caja = $('#f7q-pdet'), it = pendLista().find(i => i.k === A.sel);
    if (!it) { caja.innerHTML = '<p class="muted">Elige una pregunta de la lista.</p>'; return; }
    if (it.sug) {
      caja.innerHTML = `<div class="f7y-det-cab"><h2>${esc(it.x.id)} · corregir</h2><span class="f7y-chip">Sugerida por el sistema</span></div>
        <p>${esc(it.x.motivo)} Revísala en Respuestas oficiales: puedes corregirla, guardarla como borrador o desactivarla.</p>
        <div class="f7n-botones"><button type="button" class="btn btn-primary" data-f7q-abrirfaq="${esc(it.x.id)}">Abrir ${esc(it.x.id)}</button></div>`;
      return;
    }
    const x = it.x, nueva = A.acc === 'NUEVA', existe = A.acc === 'EXISTE';
    const cats = (d().cats || []).map(c => `<option${c === 'General' ? ' selected' : ''}>${esc(c)}</option>`).join('');
    const tq = A.tq.trim().toLowerCase();
    const cands = existe ? faqLista().filter(f => !tq || (f[0] + ' ' + f[1]).toLowerCase().indexOf(tq) >= 0).slice(0, 8) : [];
    caja.innerHTML = `<div class="f7y-det-cab"><h2>Responder y enseñar</h2>${x.sol.length ? `<span class="f7y-chip f7y-chip--esp">${esc(x.sol.join(', '))} sigue abierta</span>` : ''}</div>
      <div class="f7q-asi"><span class="f7s-lbl">Así lo preguntaron (${x.n})</span><span>${x.q.map(q => '«' + esc(q) + '»').join(' · ')}</span></div>
      <div class="f7n-modo" role="radiogroup" aria-label="Qué hacer">
        ${[['NUEVA', 'Nueva respuesta oficial'], ['EXISTE', 'Ya la responde otra'], ['DESCARTAR', 'No es del programa']].map(([k, l]) => `<button type="button" class="f7n-chip${A.acc === k ? ' is-on' : ''}" role="radio" aria-checked="${A.acc === k}" data-f7q-acc="${k}">${l}</button>`).join('')}
      </div>
      ${nueva ? `<label class="f7s-lbl">Pregunta como la verá el participante<input id="f7q-p" type="text" maxlength="300" value="${esc(x.q[0] || '')}"></label>
        <label class="f7s-lbl">Respuesta oficial<textarea id="f7q-r" rows="6" maxlength="6000" placeholder="La redacta SEP"></textarea></label>
        <div class="f7q-dos"><label class="f7s-lbl">Categoría<select id="f7q-cat">${cats}</select></label>
        <label class="f7s-lbl">Otras formas de preguntarlo (una por línea)<textarea id="f7q-fr" rows="2"></textarea></label></div>` : ''}
      ${existe ? `<label class="f7s-lbl">Busca la respuesta oficial<input id="f7q-tq" type="search" autocomplete="off" placeholder="ID o palabras de la pregunta" value="${esc(A.tq)}"></label>
        <div class="f7q-cands" role="radiogroup" aria-label="Respuesta oficial">${cands.map(f => `<button type="button" class="f7y-fila${A.tema === f[0] ? ' is-on' : ''}" role="radio" aria-checked="${A.tema === f[0]}" data-f7q-tema="${esc(f[0])}"><span class="f7y-fila-t">${esc(f[0])} · ${esc(f[1])}</span><span class="f7y-fila-s">${esc(f[3])}</span></button>`).join('') || '<p class="muted">Sin coincidencias.</p>'}</div>
        <small class="muted">Las ${x.n} formas en que lo preguntaron se suman a esa respuesta: la próxima vez el asesor la encuentra solo.</small>` : ''}
      ${A.acc === 'DESCARTAR' ? '<p class="muted">Se quita de la lista. No cambia ninguna respuesta oficial.</p>' : ''}
      ${x.sol.length && A.acc !== 'DESCARTAR' ? `<label class="f7n-check"><input type="checkbox" id="f7q-sol" checked> Responder y resolver también ${esc(x.sol.join(', '))} con este texto</label>` : ''}
      <div class="f7n-botones"><button type="button" class="btn btn-primary" id="f7q-resolver" disabled>${nueva ? 'Publicar respuesta' : existe ? 'Enseñar y publicar' : 'Descartar'}</button></div>
      <small class="muted">Publicar la lleva a todos los teléfonos con la próxima versión de la FAQ. Queda en el historial con quién y cuándo.</small>`;
    validarPend();
  }
  function validarPend() {
    const b = $('#f7q-resolver'); if (!b) return;
    if (A.acc === 'NUEVA') b.disabled = !(($('#f7q-p') || {}).value || '').trim() || ((($('#f7q-r') || {}).value || '').trim().length < 10);
    else if (A.acc === 'EXISTE') b.disabled = !A.tema;
    else b.disabled = false;
  }
  async function resolver(btn) {
    const it = pendLista().find(i => i.k === A.sel); if (!it || btn.disabled) return;
    const x = it.x, body = { usuarioId: currentUser.id, ids: JSON.stringify(x.ids), acc: A.acc };
    if (A.acc === 'NUEVA') body.faq = JSON.stringify({ p: $('#f7q-p').value.trim(), r: $('#f7q-r').value.trim(), cat: $('#f7q-cat').value, fr: $('#f7q-fr').value });
    if (A.acc === 'EXISTE') body.tema = A.tema;
    if ($('#f7q-sol')) body.responderSol = $('#f7q-sol').checked;
    btn.disabled = true;
    try {
      const r = await apiPost('f7AsResolver', body, { avion: { titulo: A.acc === 'DESCARTAR' ? 'Descartando…' : 'Publicando la respuesta…' } });
      A.d.pend = A.d.pend.filter(g => g !== x); A.sel = ''; A.tema = ''; A.tq = ''; A.acc = 'NUEVA';
      if (r.id) { A.faq = null; cargarFaq(); }
      pintarTodo();
      if (typeof Swal !== 'undefined') Swal.fire({ icon: 'success', title: r.id ? 'Publicada ' + r.id : 'Descartada', text: r.sols && r.sols.length ? 'También se resolvió ' + r.sols.join(', ') + '.' : '', timer: 2000, showConfirmButton: false });
    } catch (e) { btn.disabled = false; if (!esCorte_(e)) Swal.fire({ icon: 'error', title: 'No se pudo guardar', text: String(e.message || e) }); }
  }

  /* ---------- respuestas oficiales ---------- */
  function filasFaq() {
    const pub = {}; faqLista().forEach(f => { pub[f[0]] = f; });
    const ids = Object.keys(pub); d().ver.forEach(v => { if (ids.indexOf(v.id) < 0) ids.push(v.id); });
    return ids.map(id => {
      const f = pub[id], v = ver(id);
      const estado = v ? (v.e === 'BORRADOR' ? 'borr' : (!v.activa ? 'des' : 'sep')) : 'ofi';
      return { id, p: v ? v.p : f[1], r: v ? v.r : f[2], cat: v ? v.cat : f[3], fr: v ? v.fr : (f[4] || ''), activa: v ? v.activa : true, estado, v };
    }).sort((a, b) => a.id < b.id ? -1 : 1);
  }
  const EST = { ofi: ['v1 · oficial', 'f7y-chip--ok', 'Activa'], sep: ['por SEP', 'f7y-chip--ok', 'Activa'], borr: ['borrador', '', 'Por publicar'], des: ['desactivada', 'f7y-chip--mal', 'Desactivada'] };
  function pintarFaq() {
    if (!A.faq) { $('#f7q-flista').innerHTML = '<span class="sep-sk sep-sk-field"></span>'.repeat(5); $('#f7q-fdet').innerHTML = ''; cargarFaq(); return; }
    const t = A.q.trim().toLowerCase();
    const cats = Array.from(new Set(filasFaq().map(f => f.cat).filter(Boolean))).sort();
    const sel = $('#f7q-fcat'); if (sel && sel.options.length <= 1) sel.innerHTML = '<option value="">Todas</option>' + cats.map(c => `<option>${esc(c)}</option>`).join('');
    const l = filasFaq().filter(f => (!t || (f.id + ' ' + f.p + ' ' + f.r).toLowerCase().indexOf(t) >= 0) && (!A.cat || f.cat === A.cat) &&
      (A.est === 'todas' || (A.est === 'act' && f.estado !== 'des' && f.estado !== 'borr') || (A.est === 'sep' && f.estado !== 'ofi') || A.est === f.estado));
    $('#f7q-flista').innerHTML = `<div class="f7q-tabla" role="table" aria-label="Respuestas oficiales"><div class="f7q-tr f7q-th" role="row"><span role="columnheader">ID</span><span role="columnheader">Pregunta</span><span role="columnheader">Categoría</span><span role="columnheader">Versión</span></div>` +
      l.slice(0, 250).map(f => `<button type="button" class="f7q-tr${A.fsel === f.id ? ' is-on' : ''}" role="row" data-f7q-faq="${esc(f.id)}"><b role="cell">${esc(f.id)}</b><span role="cell">${esc(f.p)}</span><span role="cell">${esc(f.cat)}</span><span role="cell"><span class="f7y-chip ${EST[f.estado][1]}">${f.v ? 'v' + f.v.ver + ' · ' : ''}${EST[f.estado][0]}</span></span></button>`).join('') +
      `</div><small class="muted">${l.length} de ${filasFaq().length} · «v1 · oficial» es la hoja FAQ SEP tal cual; las versiones de SEP se suman al publicar y la hoja oficial nunca se pisa.</small>`;
    pintarFaqEditor();
  }
  function pintarFaqEditor() {
    const caja = $('#f7q-fdet');
    if (!A.fsel) { caja.innerHTML = '<p class="muted">Elige una respuesta para corregirla, o crea una nueva.</p>'; return; }
    const nueva = A.fsel === '__nueva', f = nueva ? { id: '', p: '', r: '', cat: 'General', fr: '', activa: true, v: null } : filasFaq().find(x => x.id === A.fsel);
    if (!f) { caja.innerHTML = ''; return; }
    const cats = Array.from(new Set(filasFaq().map(x => x.cat).filter(Boolean))).sort();
    const hist = f.v ? f.v.hist.slice().sort((a, b) => a.v - b.v).map(h => `<li>v${h.v} · ${h.e === 'PUBLICADA' ? (h.a ? 'publicada' : 'desactivada') : 'borrador'} · ${esc(h.por)} · ${esc(h.f)}</li>`).join('') : '';
    const sigV = f.v ? f.v.ver + 1 : (nueva ? 1 : 2);
    caja.innerHTML = `<div class="f7y-det-cab"><h2>${nueva ? 'Nueva respuesta oficial' : esc(f.id) + ' · editar'}</h2>${f.v && f.v.e === 'BORRADOR' ? '<span class="f7y-chip">Borrador</span>' : ''}</div>
      <label class="f7s-lbl">Pregunta<input id="f7q-ep" type="text" maxlength="300" value="${esc(f.p)}"></label>
      <label class="f7s-lbl">Respuesta oficial<textarea id="f7q-er" rows="8" maxlength="6000">${esc(f.r)}</textarea></label>
      <div class="f7q-dos"><label class="f7s-lbl">Categoría<input id="f7q-ecat" type="text" list="f7q-cats" maxlength="60" value="${esc(f.cat)}"><datalist id="f7q-cats">${cats.map(c => `<option value="${esc(c)}">`).join('')}</datalist></label>
      <label class="f7s-lbl">Otras formas de preguntarlo (una por línea)<textarea id="f7q-efr" rows="3">${esc(f.fr)}</textarea></label></div>
      <label class="f7n-check"><input type="checkbox" id="f7q-eact"${f.activa ? ' checked' : ''}> Activa (el asesor la usa)</label>
      <div class="f7q-hist"><span class="f7s-lbl">Historial</span><ul>${!nueva && (!f.v || Math.min.apply(null, f.v.hist.map(h => h.v)) >= 2) ? '<li>v1 · hoja oficial FAQ SEP</li>' : ''}${hist}</ul></div>
      <div class="f7n-botones"><button type="button" class="btn btn-ghost" id="f7q-eborr" disabled>Guardar borrador</button><button type="button" class="btn btn-primary" id="f7q-epub" disabled>${nueva ? 'Publicar' : 'Publicar v' + sigV}</button></div>`;
    caja.dataset.orig = JSON.stringify([f.p, f.r, f.cat, f.fr, f.activa]);
  }
  function validarFaq() {
    const caja = $('#f7q-fdet'), p = $('#f7q-ep'); if (!p) return;
    const ahora = [p.value, $('#f7q-er').value, $('#f7q-ecat').value, $('#f7q-efr').value, $('#f7q-eact').checked];
    const cambio = JSON.stringify(ahora) !== caja.dataset.orig;
    const ok = cambio && p.value.trim() && (!ahora[4] || ahora[1].trim().length >= 10);
    $('#f7q-eborr').disabled = !ok; $('#f7q-epub').disabled = !ok;
  }
  async function guardarFaq(publicar, btn) {
    if (btn.disabled) return;
    const nueva = A.fsel === '__nueva';
    const body = { usuarioId: currentUser.id, id: nueva ? '' : A.fsel, p: $('#f7q-ep').value.trim(), r: $('#f7q-er').value.trim(), cat: $('#f7q-ecat').value.trim(), fr: $('#f7q-efr').value, activa: $('#f7q-eact').checked, publicar };
    btn.disabled = true;
    try {
      const r = await apiPost('f7AsFaqGuardar', body, { avion: { titulo: publicar ? 'Publicando…' : 'Guardando el borrador…' } });
      /* parche en memoria: la versión nueva y, si se publicó, la FAQ de nuevo (por versión) */
      const v = ver(r.id), h = { v: r.ver, e: publicar ? 'PUBLICADA' : 'BORRADOR', por: currentUser.nombre || '', f: 'ahora', a: body.activa };
      const nv = { id: r.id, ver: r.ver, p: body.p, r: body.r, cat: body.cat, fr: body.fr, activa: body.activa, e: h.e, por: h.por, f: h.f, hist: (v ? v.hist : []).concat([h]) };
      A.d.ver = A.d.ver.filter(x => x.id !== r.id).concat([nv]);
      if (publicar) { A.faq = null; await cargarFaq(); }
      A.d.sug = A.d.sug.filter(s => s.id !== r.id);
      A.fsel = r.id; pintarTodo();
    } catch (e) { btn.disabled = false; if (!esCorte_(e)) Swal.fire({ icon: 'error', title: 'No se pudo guardar', text: String(e.message || e) }); }
  }
  async function cargarFaq() {
    if (A.faqCargando) return A.faqCargando;
    A.faqCargando = (async () => {
      try {
        if (typeof fbAsegurarSesion_ !== 'function') throw new Error('sin firebase');
        await fbAsegurarSesion_();
        const s = await firebase.database().ref('f7faq').once('value'), x = s.val();
        if (!x || !x.it) throw new Error('vacía');
        A.faq = x;
      } catch (e) {
        /* respaldo: el servidor la manda (comprimida) cuando Firebase no está */
        try { const r = await apiGet('f7AsStaff', { usuarioId: currentUser.id, faq: 1 }, { vista: 'asesor' }); A.faq = { v: r.faqv, it: r.faq || [] }; } catch (e2) { A.faq = { v: '', it: [] }; }
      } finally { A.faqCargando = false; }
      if ($('#view-asesor.active')) { pintarTabs(); if (A.tab === 'faq') pintarFaq(); else if (A.tab === 'uso') pintarUso(); }
    })();
    return A.faqCargando;
  }

  /* ---------- ¿les sirvió? ---------- */
  function pintarUso() {
    const m = d().met || {}, top = d().top || [], no = d().pend.filter(g => g.no);
    $('#f7q-uso').innerHTML = `<section class="f7n-card"><h2>Lo más preguntado · 30 días</h2>
      ${top.length ? `<ol class="f7q-top">${top.map(([id, n]) => `<li><span>${esc(titulo(id))}</span><b>${n}</b></li>`).join('')}</ol>` : '<p class="muted">Todavía no hay preguntas en los últimos 30 días.</p>'}</section>
      <section class="f7n-card"><h2>No les sirvió</h2>
      ${no.length ? no.map(g => `<button type="button" class="f7y-fila" data-f7q-irpend="${esc('g:' + g.g)}"><span class="f7y-fila-t">${esc(g.q[0])}</span><span class="f7y-fila-s">${g.no} × no · respondió ${esc(titulo(g.tema))}</span></button>`).join('') : '<p class="muted">Ninguna respuesta marcada «no me sirvió» pendiente.</p>'}
      <small class="muted">${m.si || 0} veces «sí me sirvió» y ${m.no || 0} «no» en 30 días.</small></section>`;
  }

  /* ---------- ajustes ---------- */
  function pintarAjustes() {
    const c = d().cfg || {};
    $('#f7q-aj').innerHTML = `<section class="f7n-card"><h2>Ajustes del asistente</h2>
      <div class="f7q-ajg">
        <fieldset class="f7q-fs"><legend class="f7s-lbl">Idioma en la app del participante</legend>
          ${[['ES', 'Español'], ['EN', 'Inglés'], ['AMBOS', 'Ambos: el participante elige ES / EN']].map(([k, l]) => `<label class="f7n-check f7q-op"><input type="radio" name="f7q-idi" value="${k}"${c.idioma === k ? ' checked' : ''}> ${l}</label>`).join('')}
          <small class="muted">Las respuestas oficiales siguen en español; en inglés llevan la marca «Official answer from SEP (in Spanish)».</small></fieldset>
        <div class="f7q-fs"><span class="f7s-lbl">Asistente</span>
          <label class="f7n-check f7q-op"><input type="checkbox" id="f7q-on"${c.on !== false ? ' checked' : ''}> Asistente encendido en SEP-STUDENTS</label>
          <label class="f7n-check f7q-op"><input type="checkbox" id="f7q-voz"${c.voz !== false ? ' checked' : ''}> Leer la respuesta en voz si la pregunta fue dictada (voz del teléfono)</label>
          <label class="f7n-check f7q-op"><input type="checkbox" id="f7q-gem"${c.gem !== false ? ' checked' : ''}> Gemini elige la respuesta cuando hay duda</label>
          <small class="muted">${d().gem ? 'Llave de Gemini puesta.' : 'Falta la llave de Gemini: el Desarrollador la pega en Configuración › Avanzado › ASESOR_GEMINI_KEY. Sin ella el asistente responde solo con su buscador.'}</small></div>
        <div class="f7q-fs"><span class="f7s-lbl">Lo que el asesor puede leer del expediente (solo del propio participante)</span>
          <p class="f7q-txt">Fase e hitos · asesores asignados · oferta y sponsor (seleccionado o definitivo) · documentos pendientes y en corrección · entrevista y citas de visa · pagos verificados · solicitudes y su estado.</p>
          <small class="muted">Nunca confirma pagos, edita contratos, cambia estados, aprueba documentos, decide devoluciones ni muestra datos de otros.</small></div>
      </div>
      <div class="f7n-botones"><button type="button" class="btn btn-primary" id="f7q-ajg" disabled>Guardar ajustes</button></div></section>`;
    $('#f7q-aj').dataset.orig = JSON.stringify(leerAjustes());
  }
  function leerAjustes() { const i = document.querySelector('input[name="f7q-idi"]:checked'); return { idioma: i ? i.value : 'ES', on: !!($('#f7q-on') || {}).checked, voz: !!($('#f7q-voz') || {}).checked, gem: !!($('#f7q-gem') || {}).checked }; }
  async function guardarAjustes(btn) {
    if (btn.disabled) return; btn.disabled = true;
    try {
      const r = await apiPost('f7AsAjustes', Object.assign({ usuarioId: currentUser.id }, leerAjustes()), { avion: { titulo: 'Guardando los ajustes…' } });
      A.d.cfg = r.cfg; pintarAjustes();
      Swal.fire({ icon: 'success', title: 'Ajustes guardados', text: 'Los teléfonos los toman al abrir la app.', timer: 1800, showConfirmButton: false });
    } catch (e) { btn.disabled = false; if (!esCorte_(e)) Swal.fire({ icon: 'error', title: 'No se pudo guardar', text: String(e.message || e) }); }
  }

  /* ---------- abrir ---------- */
  function esqueleto() { $('#f7q-kpis').innerHTML = ''; $('#f7q-plista').innerHTML = '<span class="sep-sk sep-sk-field"></span>'.repeat(4); $('#f7q-pdet').innerHTML = '<span class="sep-sk sep-sk-field"></span>'.repeat(3); }
  async function cargar() {
    if (A.cargando) return; A.cargando = true;
    const t0 = performance.now();
    try {
      A.d = await apiGet('f7AsStaff', { usuarioId: currentUser.id }, { vista: 'asesor' });
      if (typeof medAnotarFront_ === 'function') medAnotarFront_('pantalla:asesor', performance.now() - t0, 0, '');
      if ($('#view-asesor.active')) pintarTodo();
    } catch (e) {
      if (!esCorte_(e)) $('#f7q-plista').innerHTML = `<div class="f7p-alerta">No se pudo cargar: ${esc(String(e.message || e))}.</div>`;
    } finally { A.cargando = false; }
  }
  function abrir() {
    showView('asesor');
    if (A.d) pintarTodo(); else { pintarTabs(); esqueleto(); }
    cargar(); cargarFaq();
  }

  /* ---------- eventos ---------- */
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !b.closest('#view-asesor')) return;
    if (b.dataset.f7qTab) { A.tab = b.dataset.f7qTab; pintarTodo(); return; }
    if (b.dataset.f7qSel) { A.sel = b.dataset.f7qSel; A.acc = 'NUEVA'; A.tema = ''; A.tq = ''; pintarPend(); if (innerWidth < 900) $('#f7q-pdet').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    if (b.dataset.f7qAcc) { A.acc = b.dataset.f7qAcc; pintarEditor(); return; }
    if (b.dataset.f7qTema) { A.tema = b.dataset.f7qTema; pintarEditor(); return; }
    if (b.id === 'f7q-resolver') return resolver(b);
    if (b.dataset.f7qAbrirfaq) { A.tab = 'faq'; A.fsel = b.dataset.f7qAbrirfaq; A.est = 'todas'; pintarTodo(); return; }
    if (b.dataset.f7qFaq) { A.fsel = b.dataset.f7qFaq; pintarFaq(); if (innerWidth < 900) $('#f7q-fdet').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    if (b.id === 'f7q-fnueva') { A.fsel = '__nueva'; pintarFaq(); return; }
    if (b.id === 'f7q-eborr') return guardarFaq(false, b);
    if (b.id === 'f7q-epub') return guardarFaq(true, b);
    if (b.dataset.f7qIrpend) { A.tab = 'pend'; A.sel = b.dataset.f7qIrpend; pintarTodo(); return; }
    if (b.id === 'f7q-ajg') return guardarAjustes(b);
  });
  document.addEventListener('input', e => {
    const t = e.target; if (!t || !t.closest || !t.closest('#view-asesor')) return;
    if (t.id === 'f7q-tq') { A.tq = t.value; const pos = t.selectionStart; pintarEditor(); const n = $('#f7q-tq'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } return; }
    if (t.id === 'f7q-fq') { A.q = t.value; const pos = t.selectionStart; pintarFaq(); const n = $('#f7q-fq'); n.focus(); n.setSelectionRange(pos, pos); return; }
    if (t.closest('#f7q-pdet')) return validarPend();
    if (t.closest('#f7q-fdet')) return validarFaq();
  });
  document.addEventListener('change', e => {
    const t = e.target; if (!t || !t.closest || !t.closest('#view-asesor')) return;
    if (t.id === 'f7q-fcat') { A.cat = t.value; pintarFaq(); return; }
    if (t.id === 'f7q-fest') { A.est = t.value; pintarFaq(); return; }
    if (t.closest('#f7q-fdet')) return validarFaq();
    if (t.closest('#f7q-aj')) { const b = $('#f7q-ajg'); if (b) b.disabled = JSON.stringify(leerAjustes()) === $('#f7q-aj').dataset.orig; }
  });
  document.addEventListener('click', e => { const b = e.target.closest('[data-abrir-asesor]'); if (b) abrir(); });
  function salir() { A.d = null; A.faq = null; A.sel = ''; A.fsel = ''; A.tab = 'pend'; }
  window.F7ASESOR = { abrir, salir, _A: A };
})();

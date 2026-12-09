/* ============================================================
 * SEP GROUP — FASE 7 · H6 · NOVEDADES SEP Y REGLAS DE AVISOS
 * © Oscar Polanía — Experto en Soluciones Digitales · +57 310 323 0712
 * Software propietario; cualquier modificación por terceros anula la
 * garantía de funcionamiento.
 * ------------------------------------------------------------
 * Pliego 7.1 y 7.2. Maqueta aprobada por Oss el 08/12/2026.
 *   · Solo Superusuario y Desarrollador.
 *   · Publicar: a todos los activos o por segmento (temporada, etapa,
 *     plan, sponsor seleccionado, sponsor confirmado, asesor de
 *     Procesos). O dentro de un filtro, Y entre filtros, contados en
 *     vivo y sin viaje (los datos llegan en f7NovInit).
 *   · Novedad crítica: además por correo (en cola, por tandas).
 *   · Historial con destinatarios y leídas; archivar la saca de la
 *     bandeja de todos.
 *   · Reglas de avisos: los 9 recordatorios por hito (prendido,
 *     frecuencia, correo) y los avisos por evento.
 * Un viaje para abrir (f7NovInit); si la copia de participantes tiene
 * más de 5 min, se refresca de fondo.
 * 09/12/2026 · mejora aprobada con H7:
 *   · Archivar es al instante: la marca va directo a Firebase (/f7narch)
 *     y la app de cada participante la esconde en vivo; la hoja y la
 *     traza se ponen al día de fondo. Sin las reglas de Firebase, como antes.
 *   · «Publicar», «Guardar borrador» y «Guardar las reglas» quedan
 *     apagados hasta que hay algo que guardar.
 * ============================================================ */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const esc = s => esc_(s);
  const MAX_MB = 8;
  const PLAN = { SIN: 'Sin definir', ESS: 'Essential', PRE: 'Premium', DIA: 'Diamond', FIN: 'Financiado' };
  const GRUPOS = [
    { k: 'an', l: 'Temporada', i: 8 }, { k: 'e', l: 'Etapa', i: 1 }, { k: 'pl', l: 'Plan', i: 3 },
    { k: 'ss', l: 'Sponsor seleccionado', i: 4 }, { k: 'sc', l: 'Sponsor confirmado', i: 5 }, { k: 'ap', l: 'Asesor de Procesos', i: 6 }
  ];
  const FREC = { 1: 'Diario', 2: 'Cada 2 días', 7: 'Semanal' };
  const N = { d: null, tab: 'pub', modo: 'seg', seg: {}, edit: null, pdf: null, quitarPdf: false, reglas: null, cargando: false, mas: {} };

  /* ---------- datos ---------- */
  function filas() { return (N.d && N.d.part) || []; }
  function val(p, g) { const v = p[g.i]; return (v === '' || v == null) ? '—' : String(v); }
  function etiqueta(g, v) {
    if (v === '—') return g.k === 'ap' ? 'Sin asesor' : (g.k === 'ss' || g.k === 'sc') ? 'Sin sponsor' : 'Sin dato';
    if (g.k === 'e') { const e = (N.d.est || []).find(x => x[0] === v); return e ? e[1] : v.replace(/_/g, ' ').toLowerCase().replace(/^./, c => c.toUpperCase()); }
    if (g.k === 'pl') return PLAN[v] || v;
    if (g.k === 'ap') { const p = filas().find(x => x[6] === v); return (p && p[7]) || v; }
    return v;
  }
  function pasa(p, salvo) {
    if (N.modo === 'todos') return true;
    return GRUPOS.every(g => {
      if (g.k === salvo) return true;
      const vs = N.seg[g.k]; if (!vs || !vs.length) return true;
      return vs.indexOf(val(p, g)) >= 0;
    });
  }
  function destinos() { return filas().filter(p => pasa(p)); }
  function segTxt() {
    if (N.modo === 'todos') return 'Todos los activos';
    const t = GRUPOS.filter(g => (N.seg[g.k] || []).length).map(g => g.l + ': ' + N.seg[g.k].map(v => etiqueta(g, v)).join(' o '));
    return t.length ? t.join(' · ') : 'Todos los activos';
  }

  /* ---------- pintado ---------- */
  function pintarTabs() {
    const nPub = (N.d.novs || []).length;
    $('#f7n-tabs').innerHTML = [['pub', 'Publicar'], ['his', 'Historial · ' + nPub], ['reg', 'Reglas de avisos']]
      .map(([k, l]) => `<button type="button" class="f7u-pil${N.tab === k ? ' is-on' : ''}" data-tab="${k}" aria-pressed="${N.tab === k}">${l}</button>`).join('');
    ['pub', 'his', 'reg'].forEach(k => { $('#f7n-' + k).hidden = N.tab !== k; });
  }
  function pintarSegmento() {
    const caja = $('#f7n-seg');
    if (N.modo === 'todos') { caja.hidden = true; } else {
      caja.hidden = false;
      caja.innerHTML = GRUPOS.map(g => {
        const cuenta = {};
        filas().forEach(p => { if (pasa(p, g.k)) { const v = val(p, g); cuenta[v] = (cuenta[v] || 0) + 1; } });
        let vals = Object.keys(cuenta);
        if (g.k === 'e') vals.sort((a, b) => ((N.d.est.find(x => x[0] === a) || [0, 0, 99])[2]) - ((N.d.est.find(x => x[0] === b) || [0, 0, 99])[2]));
        else vals.sort((a, b) => etiqueta(g, a).localeCompare(etiqueta(g, b), 'es'));
        (N.seg[g.k] || []).forEach(v => { if (vals.indexOf(v) < 0) { vals.push(v); cuenta[v] = 0; } });
        const tope = g.k === 'e' ? 14 : 7, muchos = vals.length > tope && !N.mas[g.k];
        const ver = muchos ? vals.slice(0, tope).concat((N.seg[g.k] || []).filter(v => vals.indexOf(v) >= tope)) : vals;
        return `<div class="f7n-grupo"><span class="f7n-glbl">${g.l}</span><div class="f7n-chips">` +
          ver.map(v => { const on = (N.seg[g.k] || []).indexOf(v) >= 0; return `<button type="button" class="f7n-chip${on ? ' is-on' : ''}" data-g="${g.k}" data-v="${esc(v)}" aria-pressed="${on}">${esc(etiqueta(g, v))} · ${cuenta[v]}</button>`; }).join('') +
          (muchos ? `<button type="button" class="f7n-chip f7n-mas" data-mas="${g.k}">Más (${vals.length - tope})…</button>` : '') + '</div></div>';
      }).join('') + '<small class="muted">Varios valores en un filtro suman (O); filtros distintos se cruzan (Y). Los mismos datos de Contador y Seguimiento.</small>';
    }
    const n = destinos().length;
    $('#f7n-cuenta').textContent = n;
    $('#f7n-cuenta-txt').textContent = segTxt() + '. Quedan fuera los retirados e inactivos.';
    const conPush = destinos().filter(p => p[9]).length;
    $('#f7n-cuenta-push').textContent = conPush ? conPush + ' con las notificaciones activas en su teléfono; los demás la ven en la app' + ($('#f7n-critica').checked ? ' y por correo.' : '.') : 'Todavía nadie del grupo activó las notificaciones: la ven al abrir la app' + ($('#f7n-critica').checked ? ' y por correo.' : '.');
    $('#f7n-publicar').textContent = 'Publicar a ' + n + (n === 1 ? ' participante' : ' participantes');
    botonesForm();
    document.querySelectorAll('#f7n-modo [data-modo]').forEach(b => { const on = b.dataset.modo === N.modo; b.classList.toggle('is-on', on); b.setAttribute('aria-checked', on); });
    $('#f7n-todos-n').textContent = filas().length;
  }
  function hayTexto() { return !!($('#f7n-titulo').value.trim() && $('#f7n-texto').value.trim()); }
  function botonesForm() {
    const ok = hayTexto();
    $('#f7n-publicar').disabled = !ok || !destinos().length;
    $('#f7n-borrador').disabled = !ok;
  }
  function reglasCambiaron() { return !!(N.reglas && N.d && JSON.stringify(N.reglas) !== JSON.stringify(N.d.reglas)); }
  function botonReglas() { const b = $('#f7n-reglas-guardar'); if (b) b.disabled = !reglasCambiaron(); }
  function pintarPrevia() {
    $('#f7n-prev-t').textContent = $('#f7n-titulo').value.trim() || 'Título de la novedad';
    const x = $('#f7n-texto').value.trim();
    $('#f7n-prev-c').textContent = x ? (x.length > 110 ? x.slice(0, 110) + '…' : x) : 'El texto aparece aquí.';
    $('#f7n-t-cont').textContent = $('#f7n-titulo').value.length + ' / 90';
    $('#f7n-x-cont').textContent = $('#f7n-texto').value.length + ' / 3000';
    if (N.d) botonesForm();
  }
  function estChip(n) {
    if (n.e === 'BORRADOR') return '<span class="f7n-tag">Borrador</span>';
    if (n.e === 'ARCHIVADA') return '<span class="f7n-tag">Archivada</span>';
    const hoy = new Date().toISOString().slice(0, 10);
    if (n.h && n.h < hoy) return '<span class="f7n-tag">Vencida</span>';
    return n.cr ? '<span class="f7n-tag f7n-tag--mal">Crítica · correo</span>' : '<span class="f7n-tag f7n-tag--ok">Vigente</span>';
  }
  function itemNov(n, corto) {
    const leidas = n.e === 'PUBLICADA' && n.le != null ? ' · leída por ' + n.le : '';
    return `<div class="f7n-item"><div class="f7n-item-a"><b>${esc(n.t)}</b>${estChip(n)}</div>
      <span class="f7n-item-s">${esc(n.st || '')} · ${n.n} ${n.e === 'BORRADOR' ? 'por ahora' : 'destinatarios'}${leidas}</span>
      ${corto ? '' : `<span class="f7n-item-s">${esc(n.f)} · ${esc(n.por)}${n.h ? ' · visible hasta ' + esc(n.h.split('-').reverse().join('/')) : ''}${n.pdf ? ' · con PDF' : ''}</span>
      <div class="f7n-item-b">${n.e === 'BORRADOR' ? `<button type="button" class="btn btn-ghost" data-editar="${esc(n.id)}">Editar y publicar</button>` : ''}
      ${n.pdf ? `<a class="btn btn-ghost" href="https://drive.google.com/file/d/${encodeURIComponent(n.pdf)}/view" target="_blank" rel="noopener">Ver PDF</a>` : ''}
      ${n.e === 'PUBLICADA' ? `<button type="button" class="btn btn-ghost" data-archivar="${esc(n.id)}">Archivar</button>` : ''}</div>`}</div>`;
  }
  function pintarHistorial() {
    const l = N.d.novs || [];
    $('#f7n-his').innerHTML = l.length ? '<div class="f7n-card">' + l.map(n => itemNov(n, false)).join('') + '</div>'
      : '<div class="f7n-card"><p class="muted">Todavía no hay novedades. La primera se publica desde «Publicar».</p></div>';
    const r = l.filter(n => n.e === 'PUBLICADA').slice(0, 3);
    $('#f7n-recientes').innerHTML = r.length ? r.map(n => itemNov(n, true)).join('') : '<p class="muted">Aún no hay novedades publicadas.</p>';
  }
  function interruptor(id, on, lbl) { return `<button type="button" class="f7n-sw${on ? ' is-on' : ''}" role="switch" aria-checked="${on}" aria-label="${esc(lbl)}" data-sw="${id}"><span></span></button>`; }
  function pintarReglas() {
    const R = N.reglas, m = N.d.met || {}, u = N.d.ult || {};
    const ult = k => u[k] ? esc(u[k].slice(0, 16)) : '—';
    $('#f7n-met').innerHTML = `
      <div class="f7n-kpi"><span>Con notificaciones activas</span><b>${m.conPush || 0}</b><small>de ${m.activos || 0} activos</small></div>
      <div class="f7n-kpi"><span>Avisos enviados hoy</span><b>${m.envHoy || 0}</b><small>bandeja y push</small></div>
      <div class="f7n-kpi"><span>Correos importantes hoy</span><b>${m.corHoy || 0}</b><small>dentro de la cuota diaria</small></div>
      <div class="f7n-kpi"><span>Horario de envío</span><b class="f7n-kpi-h">${esc(hora12(m.franja && m.franja[0]))} – ${esc(hora12(m.franja && m.franja[1]))}</b><small>Hora Colombia · la franja de Configuración</small></div>`;
    $('#f7n-rec').innerHTML = Object.keys(R.rec).map(n => {
      const r = R.rec[n];
      return `<div class="f7n-row"><b>${esc(r.l)}</b>
        <label class="f7n-sel"><span class="f7-oculto">Frecuencia de ${esc(r.l)}</span><select data-cada="${n}">${[1, 2, 7].map(c => `<option value="${c}"${+r.cada === c ? ' selected' : ''}>${FREC[c]}${c === r.fab ? ' (de fábrica)' : ''}</option>`).join('')}</select></label>
        <label class="f7n-cor"><input type="checkbox" data-corr="rec:${n}"${r.correo ? ' checked' : ''}> También por correo</label>
        <span class="f7n-ult">${ult('REC' + n)}</span>${interruptor('rec:' + n, r.on, r.l + ' activo')}</div>`;
    }).join('');
    $('#f7n-ev').innerHTML = Object.keys(R.ev).map(k => {
      const r = R.ev[k];
      return `<div class="f7n-row"><b>${esc(r.l)}</b><span class="f7n-sel muted">Al pasar</span>
        <label class="f7n-cor"><input type="checkbox" data-corr="ev:${k}"${r.correo ? ' checked' : ''}> También por correo</label>
        <span class="f7n-ult">${ult(k)}</span>${interruptor('ev:' + k, r.on, r.l + ' activo')}</div>`;
    }).join('');
  }
  function hora12(h) { const m = /^(\d{1,2}):(\d{2})/.exec(String(h || '')); if (!m) return h || '—'; const x = +m[1]; return (x % 12 || 12) + ':' + m[2] + (x >= 12 ? ' p. m.' : ' a. m.'); }
  function pdfUi() { $('#f7n-quitar-pdf').hidden = !(N.pdf || (N.edit && N.edit.pdf && !N.quitarPdf)); }
  function pintarTodo() { pintarTabs(); pintarSegmento(); pintarPrevia(); pintarHistorial(); pintarReglas(); pdfUi(); botonReglas(); }

  /* ---------- formulario ---------- */
  function limpiar(n) {
    N.edit = n || null; N.pdf = null; N.quitarPdf = false;
    $('#f7n-titulo').value = n ? n.t : ''; $('#f7n-texto').value = n ? n.x : '';
    $('#f7n-desde').value = n ? (n.d || '') : ''; $('#f7n-hasta').value = n ? (n.h || '') : '';
    $('#f7n-critica').checked = !!(n && n.cr);
    $('#f7n-pdf-txt').textContent = n && n.pdf ? 'Ya tiene PDF (' + (n.pdfn || 'adjunto') + '). Elige otro solo si cambia.' : 'Ningún PDF elegido';
    $('#f7n-pdf').value = '';
    N.seg = n && n.seg ? JSON.parse(JSON.stringify(n.seg)) : {};
    N.modo = Object.keys(N.seg).some(k => (N.seg[k] || []).length) ? 'seg' : (n ? 'todos' : 'seg');
    $('#f7n-form-tit').textContent = n ? 'Editar borrador' : 'Nueva novedad';
    pintarSegmento(); pintarPrevia(); pdfUi();
  }
  function leerPdf(file) {
    return new Promise((ok, mal) => {
      if (!file) return ok(null);
      if (!/pdf$/i.test(file.type) && !/\.pdf$/i.test(file.name)) return mal(new Error('El archivo debe ser PDF.'));
      if (file.size > MAX_MB * 1024 * 1024) return mal(new Error('El PDF pesa más de ' + MAX_MB + ' MB.'));
      const rd = new FileReader();
      rd.onload = () => ok({ b64: String(rd.result).split(',')[1], nombre: file.name });
      rd.onerror = () => mal(new Error('No se pudo leer el PDF.'));
      rd.readAsDataURL(file);
    });
  }
  async function guardar(publicar, btn) {
    if (btn.disabled) return;
    const body = { usuarioId: currentUser.id, titulo: $('#f7n-titulo').value.trim(), texto: $('#f7n-texto').value.trim(),
      desde: $('#f7n-desde').value, hasta: $('#f7n-hasta').value, critica: $('#f7n-critica').checked,
      seg: N.modo === 'todos' ? {} : N.seg, segTxt: segTxt(), publicar: publicar };
    if (N.edit) body.id = N.edit.id;
    if (N.pdf) body.pdf = N.pdf; else if (N.quitarPdf) body.quitarPdf = true;
    const falta = [];
    if (!body.titulo) falta.push('el título');
    if (!body.texto) falta.push('el texto');
    if (falta.length) { Swal.fire({ icon: 'warning', title: 'Falta información', text: 'Escribe ' + falta.join(' y ') + '.' }); return; }
    if (body.hasta && body.desde && body.hasta < body.desde) { Swal.fire({ icon: 'warning', title: 'Revisa las fechas', text: '«Visible hasta» no puede ser antes de «Visible desde».' }); return; }
    const n = destinos().length;
    if (publicar) {
      const q = await Swal.fire({ icon: 'question', title: '¿Publicar la novedad?',
        html: `Llega a <b>${n}</b> ${n === 1 ? 'participante' : 'participantes'} (${esc(segTxt())}).` + (body.critica ? '<br>También sale por correo.' : '') + '<br>Después solo se puede archivar.',
        showCancelButton: true, confirmButtonText: 'Publicar', cancelButtonText: 'Volver' });
      if (!q.isConfirmed) return;
    }
    btn.disabled = true; btn.setAttribute('aria-busy', 'true');
    try {
      const d = await apiPost('f7NovGuardar', body, { avion: { titulo: publicar ? 'Publicando la novedad…' : 'Guardando el borrador…' } });
      const l = (N.d.novs || []).filter(x => x.id !== d.nov.id); l.unshift(d.nov); N.d.novs = l;
      limpiar(null); pintarTabs(); pintarHistorial();
      if (publicar) apiPost('f7AvCola', { usuarioId: currentUser.id }, { silent: true }).catch(() => {});
      Swal.fire({ icon: 'success', title: publicar ? 'Novedad publicada' : 'Borrador guardado',
        text: publicar ? 'Ya está en la app de ' + d.destinos + (d.destinos === 1 ? ' participante.' : ' participantes.') + ' El push' + (body.critica ? ' y los correos salen' : ' sale') + ' en segundos.' : '', timer: 2600, showConfirmButton: false });
    } catch (e) {
      Swal.fire({ icon: 'error', title: 'No se pudo guardar', text: String(e.message || e) });
    } finally { btn.removeAttribute('aria-busy'); botonesForm(); }
  }
  async function archivar(id, btn) {
    const q = await Swal.fire({ icon: 'question', title: '¿Archivar la novedad?', text: 'Sale de la app de todos sus destinatarios. Queda en el historial.', showCancelButton: true, confirmButtonText: 'Archivar', cancelButtonText: 'Volver' });
    if (!q.isConfirmed || btn.disabled) return;
    btn.disabled = true;
    const antes = (N.d.novs || []).find(x => x.id === id);
    const poner = nv => { N.d.novs = (N.d.novs || []).map(x => x.id === id ? nv : x); pintarTabs(); pintarHistorial(); };
    /* 1) Directo a Firebase: sale de la app de todos al instante. */
    let directo = false;
    try {
      if (typeof fbAsegurarSesion_ === 'function') {
        await fbAsegurarSesion_();
        await firebase.database().ref('f7narch/' + id).set(Date.now());
        directo = true;
      }
    } catch (e) { directo = false; }
    const servidor = () => apiPost('f7NovArchivar', { usuarioId: currentUser.id, id: id }, directo ? { silent: true } : { avion: { titulo: 'Archivando…' } })
      .then(d => {
        N.d.novs = (N.d.novs || []).map(x => x.id === id ? Object.assign({}, x, d.nov, { n: x.n, le: x.le }) : x);
        pintarTabs(); pintarHistorial();
        apiPost('f7AvCola', { usuarioId: currentUser.id }, { silent: true }).catch(() => {});
      });
    if (directo) {
      /* 2) La hoja y la traza, de fondo; si fallan, se deshace. */
      poner(Object.assign({}, antes, { e: 'ARCHIVADA' }));
      servidor().catch(e => {
        try { firebase.database().ref('f7narch/' + id).remove(); } catch (_) {}
        poner(antes);
        Swal.fire({ icon: 'error', title: 'No se pudo archivar', text: String(e.message || e) });
      });
      return;
    }
    try { await servidor(); }
    catch (e) { btn.disabled = false; Swal.fire({ icon: 'error', title: 'No se pudo', text: String(e.message || e) }); }
  }
  async function guardarReglas(btn) {
    if (btn.disabled) return;
    btn.disabled = true; btn.setAttribute('aria-busy', 'true');
    try {
      const d = await apiPost('f7AvReglas', { usuarioId: currentUser.id, reglas: N.reglas }, { avion: { titulo: 'Guardando las reglas…' } });
      N.reglas = JSON.parse(JSON.stringify(d.reglas)); N.d.reglas = d.reglas; pintarReglas();
      Swal.fire({ icon: 'success', title: 'Reglas guardadas', timer: 1300, showConfirmButton: false });
    } catch (e) { Swal.fire({ icon: 'error', title: 'No se pudo guardar', text: String(e.message || e) }); }
    finally { btn.removeAttribute('aria-busy'); botonReglas(); }
  }

  /* ---------- abrir ---------- */
  function esqueleto() {
    $('#f7n-seg').innerHTML = '<span class="sep-sk sep-sk-field"></span>'.repeat(4);
    $('#f7n-his').innerHTML = $('#f7n-recientes').innerHTML = '<span class="sep-sk sep-sk-field"></span>'.repeat(3);
  }
  async function abrir() {
    showView('novedades');
    if (N.d) pintarTodo(); else { pintarTabs0(); esqueleto(); }
    if (N.cargando) return;
    N.cargando = true;
    const t0 = performance.now();
    try {
      const d = await apiGet('f7NovInit', { usuarioId: currentUser.id }, { vista: 'novedades' });
      N.d = d; N.reglas = JSON.parse(JSON.stringify(d.reglas));
      if (typeof medAnotarFront_ === 'function') medAnotarFront_('pantalla:novedades', performance.now() - t0, 0, '');
      pintarTodo();
      if ((d.edad || 0) > 300) {
        apiGet('f7NovInit', { usuarioId: currentUser.id, fresco: '1' }, { vista: 'novedades' })
          .then(f => { N.d.part = f.part; N.d.met = f.met; N.d.edad = f.edad; pintarSegmento(); pintarReglas(); }).catch(() => {});
      }
    } catch (e) {
      if (!esCorte_(e)) $('#f7n-seg').innerHTML = `<div class="f7p-alerta">No se pudo cargar: ${esc(String(e.message || e))}.</div>`;
    } finally { N.cargando = false; }
  }
  function pintarTabs0() { N.tab = N.tab || 'pub'; ['pub', 'his', 'reg'].forEach(k => { $('#f7n-' + k).hidden = N.tab !== k; }); }

  /* ---------- eventos ---------- */
  document.addEventListener('input', e => {
    if (e.target && (e.target.id === 'f7n-titulo' || e.target.id === 'f7n-texto')) pintarPrevia();
  });
  document.addEventListener('change', async e => {
    const t = e.target; if (!t) return;
    if (t.id === 'f7n-critica' && N.d) pintarSegmento();
    if (t.id === 'f7n-pdf') {
      try { N.pdf = await leerPdf(t.files[0]); $('#f7n-pdf-txt').textContent = N.pdf ? N.pdf.nombre : 'Ningún PDF elegido'; pdfUi(); }
      catch (err) { N.pdf = null; t.value = ''; Swal.fire({ icon: 'warning', title: 'PDF', text: String(err.message || err) }); }
    }
    if (t.dataset && t.dataset.cada && N.reglas) { N.reglas.rec[t.dataset.cada].cada = +t.value; botonReglas(); }
    if (t.dataset && t.dataset.corr && N.reglas) { const [a, k] = t.dataset.corr.split(':'); N.reglas[a][k].correo = t.checked; botonReglas(); }
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('button, a'); if (!b) return;
    if (b.closest('#view-novedades') == null && !b.matches('[data-abrir-novedades]')) return;
    if (b.matches('[data-abrir-novedades]')) return abrir();
    if (b.dataset.tab) { N.tab = b.dataset.tab; pintarTabs(); return; }
    if (b.dataset.modo) { N.modo = b.dataset.modo; pintarSegmento(); return; }
    if (b.dataset.mas) { N.mas[b.dataset.mas] = true; pintarSegmento(); return; }
    if (b.dataset.g) {
      const g = b.dataset.g, v = b.dataset.v, l = N.seg[g] = N.seg[g] || [];
      const i = l.indexOf(v); if (i >= 0) l.splice(i, 1); else l.push(v);
      pintarSegmento(); return;
    }
    if (b.id === 'f7n-publicar') return guardar(true, b);
    if (b.id === 'f7n-borrador') return guardar(false, b);
    if (b.id === 'f7n-limpiar') return limpiar(null);
    if (b.id === 'f7n-quitar-pdf') { N.pdf = null; N.quitarPdf = true; $('#f7n-pdf').value = ''; $('#f7n-pdf-txt').textContent = 'Sin PDF'; pdfUi(); return; }
    if (b.dataset.editar) { const n = (N.d.novs || []).find(x => x.id === b.dataset.editar); N.tab = 'pub'; pintarTabs(); limpiar(n); return; }
    if (b.dataset.archivar) return archivar(b.dataset.archivar, b);
    if (b.dataset.sw && N.reglas) {
      const [a, k] = b.dataset.sw.split(':'); N.reglas[a][k].on = !N.reglas[a][k].on;
      b.classList.toggle('is-on', N.reglas[a][k].on); b.setAttribute('aria-checked', N.reglas[a][k].on); botonReglas(); return;
    }
    if (b.id === 'f7n-reglas-guardar') return guardarReglas(b);
  });
  window.F7NOV = { abrir: abrir, _N: N };
})();
